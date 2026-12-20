<?php

namespace App\Community;

use App\Models\Comment;
use App\Models\Topic;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Database\Query\Builder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

final class Watchlist
{
    public function __construct(private readonly VisiblePostQuery $posts, private readonly VisibleCommentQuery $comments) {}

    private function watches(User $user, string $kind): Builder
    {
        return DB::table($kind === 'topics' ? 'topic_watches' : 'post_watches')->where('user_id', $user->id);
    }

    private function column(string $kind): string
    {
        return $kind === 'topics' ? 'topic_id' : 'post_id';
    }

    public function has(User $user, string $kind, int $source): bool
    {
        return $this->watches($user, $kind)->where($this->column($kind), $source)->exists();
    }

    public function subscribe(User $user, string $kind, int $source): void
    {
        $topics = $kind === 'topics';
        $visible = $this->posts->forSearch($user);
        if ($topics) {
            $visible->whereIn('posts.id', DB::table('post_topic')->select('post_id')->where('topic_id', $source));
        } else {
            $visible->whereKey($source);
        }
        abort_unless($visible->exists(), 404);
        DB::transaction(function () use ($user, $kind, $source, $topics): void {
            User::query()->lockForUpdate()->findOrFail($user->id);
            if ($this->has($user, $kind, $source)) {
                return;
            }
            if ($this->watches($user, $kind)->count() >= 50) {
                throw ValidationException::withMessages(['watch' => 'You can watch 50 topics and 50 threads. Stop watching one first.']);
            }
            $now = now();
            $existing = $topics ? DB::table('posts') : DB::table('comments')->where('post_id', $source);
            $this->watches($user, $kind)->insert([
                'user_id' => $user->id, $this->column($kind) => $source,
                'created_at' => $now, 'seen_at' => $now,
                'seen_id' => (int) $existing->where('published_at', $now)->max('id'),
            ]);
        });
    }

    public function remove(User $user, string $kind, int $source): void
    {
        $this->watches($user, $kind)->where($this->column($kind), $source)->delete();
    }

    // Always apply current visibility to both the conversation and the reply.
    // Keep only cursors, never a second copy of members' private content.
    private function unread(User $user, string $kind): Builder
    {
        $visible = $this->posts->forSearch($user);
        if ($kind === 'topics') {
            $events = $visible->join('post_topic', 'post_topic.post_id', '=', 'posts.id')
                ->select(['post_topic.topic_id as source', 'posts.id', 'posts.user_id', 'posts.published_at', 'posts.body']);
        } else {
            $events = $this->comments->apply($user, Comment::query())
                ->whereIn('post_id', $visible->select('posts.id'))
                ->select(['post_id as source', 'id', 'user_id', 'published_at', 'body']);
        }

        return DB::query()->fromSub($events, 'activity')
            ->joinSub($this->watches($user, $kind), 'watch', 'watch.'.$this->column($kind), '=', 'activity.source')
            ->where('activity.user_id', '!=', $user->id)
            ->where(fn (Builder $newer) => $newer->whereColumn('activity.published_at', '>', 'watch.seen_at')
                ->orWhere(fn (Builder $same) => $same->whereColumn('activity.published_at', 'watch.seen_at')
                    ->whereColumn('activity.id', '>', 'watch.seen_id')));
    }

    public function markSeen(User $user, string $kind, int $source, int $through): void
    {
        DB::transaction(function () use ($user, $kind, $source, $through): void {
            $watch = $this->watches($user, $kind)->where($this->column($kind), $source);
            (clone $watch)->lockForUpdate()->firstOrFail();
            $activity = $this->unread($user, $kind)->where('activity.source', $source)
                ->where('activity.id', $through)->first(['activity.published_at']);
            if ($activity) {
                $watch->update(['seen_at' => $activity->published_at, 'seen_id' => $through]);
            }
        });
    }

    public function count(User $user): int
    {
        return $this->unread($user, 'topics')->count() + $this->unread($user, 'threads')->count();
    }

    /** @return list<array<string,mixed>> */
    public function items(User $user): array
    {
        $items = [];
        foreach (['topics', 'threads'] as $kind) {
            $ids = $this->watches($user, $kind)->orderByDesc('created_at')->pluck($this->column($kind));
            if ($ids->isEmpty()) {
                continue;
            }
            $visible = $this->posts->forSearch($user);
            $topics = $kind === 'topics';
            $sources = $topics
                ? Topic::query()->whereKey($ids->all())->whereIn('id', DB::table('post_topic')->select('topic_id')
                    ->whereIn('post_id', $visible->select('posts.id')))->get()->keyBy('id')
                : $visible->withoutEagerLoads()->whereKey($ids->all())->get(['id', 'body'])->keyBy('id');

            // One row per source, even on a busy thread. No per-watch lookups.
            $ranked = $this->unread($user, $kind)->select('activity.*')
                ->selectRaw('count(*) over (partition by activity.source) as unread_count')
                ->selectRaw('row_number() over (partition by activity.source order by activity.published_at desc, activity.id desc) as position_in_source');
            $updates = DB::query()->fromSub($ranked, 'ranked')->where('position_in_source', 1)->get()->keyBy('source');

            foreach ($ids as $id) {
                $source = $sources->get($id);
                $update = $source ? $updates->get($id) : null;
                $items[] = [
                    'id' => $id, 'kind' => $kind, 'available' => $source !== null,
                    'title' => $source === null ? null : ($source instanceof Topic ? '#'.$source->name : (Str::limit($source->body, 100) ?: 'Community post')),
                    'url' => $source === null ? null : route($topics ? 'topics.show' : 'posts.show', $source),
                    'count' => (int) ($update->unread_count ?? 0),
                    'latest' => $update ? [
                        'id' => $update->id,
                        'excerpt' => Str::limit($update->body, 155) ?: 'View post',
                        'at' => CarbonImmutable::parse($update->published_at)->toIso8601String(),
                        'url' => route($topics ? 'posts.show' : 'watching.reply', $update->id),
                    ] : null,
                ];
            }
        }
        usort($items, static fn (array $a, array $b): int => ($b['latest']['at'] ?? '') <=> ($a['latest']['at'] ?? ''));

        return $items;
    }
}
