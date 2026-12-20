<?php

namespace App\Community;

use App\Models\Comment;
use App\Models\Post;
use App\Models\Space;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

final class CommunityBriefing
{
    public function __construct(private readonly VisiblePostQuery $visible, private readonly VisibleCommentQuery $comments) {}

    /** @return Builder<Post> */
    private function recent(User $user): Builder
    {
        return $this->visible->forSearch($user)
            ->whereIn('posts.space_id', DB::table('space_members')->select('space_id')->where('user_id', $user->id))
            ->where('posts.user_id', '!=', $user->id)
            ->whereBetween('posts.published_at', [now()->subDays(7), now()]);
    }

    /** @return Builder<Post> */
    public function unread(User $user): Builder
    {
        $query = $this->recent($user);
        if ($user->feed_seen_at !== null) {
            $query->where(fn (Builder $after) => $after
                ->where('posts.published_at', '>', $user->feed_seen_at)
                ->orWhere(fn (Builder $same) => $same->where('posts.published_at', $user->feed_seen_at)
                    ->where('posts.id', '>', $user->feed_seen_id)));
        }

        return $query;
    }

    /** @return array{through: ?int, count: int, recent: list<array<string,mixed>>} */
    public function for(User $user): array
    {
        $query = $this->unread($user);
        $recent = (clone $query)->latest('posts.published_at')->latest('posts.id')->limit(3)->get();

        return [
            'through' => $recent->first()?->id,
            'count' => $query->count(),
            'recent' => array_values($recent->map(fn (Post $post): array => [
                'url' => route('posts.show', $post),
                'space' => $post->space->name,
                'author' => $post->author->name,
                'excerpt' => Str::limit($post->body, 90) ?: 'View post',
            ])->all()),
        ];
    }

    public function markSeen(User $user, int $through): void
    {
        $post = $this->recent($user)->whereKey($through)->firstOrFail();
        User::query()->whereKey($user->id)->where(fn (Builder $older) => $older
            ->whereNull('feed_seen_at')
            ->orWhere('feed_seen_at', '<', $post->published_at)
            ->orWhere(fn (Builder $same) => $same->where('feed_seen_at', $post->published_at)
                ->where('feed_seen_id', '<', $post->id)))
            ->update(['feed_seen_at' => $post->published_at, 'feed_seen_id' => $post->id]);
    }

    /** @return array{posts:int, authors:int, comments:int} */
    public function activity(User $viewer, Space $space): array
    {
        $week = [now()->subDays(7), now()];
        $visible = $this->visible->forSearch($viewer)->whereBelongsTo($space);
        $posts = (clone $visible)->whereBetween('posts.published_at', $week);

        return [
            'posts' => (clone $posts)->count(),
            'authors' => $posts->distinct()->count('posts.user_id'),
            'comments' => $this->comments->apply($viewer, Comment::query())
                ->whereBetween('comments.published_at', $week)
                ->whereIn('post_id', $visible->select('posts.id'))->count(),
        ];
    }
}
