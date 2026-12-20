<?php

namespace App\Console\Commands;

use App\Community\Topics\SyncPostTopics;
use App\Events\PostPublished;
use App\Models\Post;
use App\Models\PostVideo;
use App\Models\Space;
use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Throwable;

class PublishDuePosts extends Command
{
    protected $signature = 'posts:publish-due';

    protected $description = 'Publish scheduled posts after checking the author and audience again';

    public function handle(SyncPostTopics $topics): int
    {
        $due = Post::query()->where('scheduled_for', '<=', now())
            ->whereNull('published_at')->whereNull('hidden_at')
            ->orderBy('scheduled_for')->orderBy('id')->limit(100)->get(['id', 'user_id']);
        $counts = [];
        $result = self::SUCCESS;
        foreach ($due as $candidate) {
            $count = $counts[$candidate->user_id] ?? 0;
            if ($count >= 10) {
                continue;
            }
            try {
                $post = DB::transaction(fn () => $this->publish($candidate->id, $topics), 3);
                if ($post !== null) {
                    $counts[$candidate->user_id] = $count + 1;
                    PostPublished::dispatch($post);
                }
            } catch (Throwable $exception) {
                report($exception);
                $result = self::FAILURE;
            }
        }

        return $result;
    }

    private function publish(int $id, SyncPostTopics $topics): ?Post
    {
        $post = Post::query()->lockForUpdate()->find($id);
        if (! $post || ! $post->scheduled_for || $post->scheduled_for->isFuture() || $post->published_at || $post->hidden_at) {
            return null;
        }
        $author = User::query()->lockForUpdate()->findOrFail($post->user_id);
        $space = Space::query()->lockForUpdate()->findOrFail($post->space_id);
        $membership = DB::table('space_members')->where('user_id', $author->id)->where('space_id', $space->id)->lockForUpdate()->first();
        $video = $post->video()->lockForUpdate()->first();
        $issue = match (true) {
            $author->isSuspended() || ! $author->hasVerifiedEmail() => 'account',
            $space->visibility->value !== $post->schedule_visibility => 'audience',
            ! $membership || ! $author->can('createPost', $space) => 'membership',
            $video && ($video->status !== PostVideo::STATUS_READY || config('media.video.enabled') !== true) => 'video',
            default => null,
        };
        $now = now();
        $post->forceFill([
            'scheduled_for' => null,
            'schedule_visibility' => null,
            'schedule_issue' => $issue,
            'published_at' => $issue === null ? $now : null,
        ])->save();
        if ($issue !== null) {
            return null;
        }
        $poll = $post->poll;
        if ($poll && $poll->closes_after_days !== null) {
            $poll->update(['closes_at' => $now->copy()->addDays($poll->closes_after_days)]);
        }
        $topics->sync($post);

        return $post;
    }
}
