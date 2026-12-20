<?php

namespace App\Community;

use App\Community\Mentions\MentionProjection;
use App\Community\Polls\PostPollProjection;
use App\Enums\ReportStatus;
use App\Enums\SpaceRole;
use App\Enums\UserRelationshipType;
use App\Models\Comment;
use App\Models\CommentReport;
use App\Models\Post;
use App\Models\PostReport;
use App\Models\Space;
use App\Models\SpacePostHighlight;
use App\Models\Topic;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;

/** @phpstan-type FeedPost array<string, mixed>&array{id: int, url: string} */
final class CommunityFeed
{
    public function __construct(
        private readonly PostMediaView $media,
        private readonly PostVideoView $videos,
        private readonly PostReactionProjection $reactions,
        private readonly MentionProjection $mentions,
        private readonly CommentReplyProjection $replyContexts,
        private readonly PostShareProjection $shares,
        private readonly VisiblePostQuery $visiblePosts,
        private readonly VisibleCommentQuery $visibleComments,
        private readonly PostPollProjection $polls,
    ) {}

    /**
     * @return list<array{name: string, slug: string, description: string|null, visibility: 'public'|'private'|'hidden', memberCount: int, isMember: bool, isOwner: bool, canManage: bool}>
     */
    public function spaces(User $user): array
    {
        return array_values(Space::query()
            ->discoverableBy($user)
            ->addSelect([
                'current_role' => DB::table('space_members')
                    ->select('role')
                    ->whereColumn('space_members.space_id', 'spaces.id')
                    ->where('space_members.user_id', $user->getKey())
                    ->limit(1),
            ])
            ->withExists(['members as is_member' => fn (Builder $query) => $query->whereKey($user->getKey())])
            ->withCount('members')
            ->orderBy('name')
            ->get()
            ->map(fn (Space $space): array => [
                'name' => $space->name,
                'slug' => $space->slug,
                'description' => $space->description,
                'visibility' => $space->visibility->value,
                'memberCount' => $space->members_count,
                'isMember' => $space->is_member,
                'isOwner' => $space->owner_id === $user->getKey(),
                'canManage' => in_array(
                    is_string($space->current_role) ? SpaceRole::tryFrom($space->current_role) : null,
                    [SpaceRole::Owner, SpaceRole::Moderator],
                    true,
                ),
            ])
            ->all());
    }

    /**
     * @param  array{people: list<int>, spaces: list<int>, topics: list<int>}|null  $personalSources
     * @return list<FeedPost>
     */
    public function posts(
        User $user,
        ?Space $space = null,
        bool $followingOnly = false,
        ?Topic $topic = null,
        bool $highlightedOnly = false,
        bool $favoritesOnly = false,
        ?array $personalSources = null,
    ): array {
        $query = $this->postQuery($user, $space, $followingOnly, $favoritesOnly);

        if ($highlightedOnly) {
            $query
                ->join('space_post_highlights', 'space_post_highlights.post_id', '=', 'posts.id')
                ->addSelect('posts.*')
                ->orderByDesc('space_post_highlights.created_at')
                ->orderByDesc('space_post_highlights.id');
        } else {
            $query->latest('posts.published_at')->latest('posts.id');
        }

        if ($topic instanceof Topic) {
            $query->whereHas(
                'topics',
                fn (Builder $topics): Builder => $topics->whereKey($topic->getKey()),
            );
        }

        if ($personalSources !== null) {
            PersonalFeedSources::restrictPosts($query, $user, $personalSources);
        }

        return $this->project($user, $query->limit($highlightedOnly ? 3 : 30)->get());
    }

    /** @return array{posts: list<FeedPost>, spacePages: array{previous: ?string, next: ?string}} */
    public function catchUp(User $user, CommunityBriefing $briefing): array
    {
        return $this->page($user, $this->postQuery($user)->whereIn('posts.id', $briefing->unread($user)->select('posts.id')));
    }

    /** @return array{posts: list<FeedPost>, spacePages: array{previous: ?string, next: ?string}} */
    public function spacePage(User $user, Space $space, string $tab, string $search): array
    {
        $query = $this->postQuery($user, $space);
        if ($tab === 'library' && $space->library_enabled) {
            $query->where('posts.kind', 'resource');
        } elseif (in_array($tab, ['questions', 'open', 'solved'], true) && $space->questions_enabled) {
            $query->where('posts.kind', 'question');
            if ($tab !== 'questions') {
                $query->whereIn('posts.id', $this->visibleComments->solutions($user)->select('post_id'), 'and', $tab === 'open');
            }
        } else {
            abort_unless($tab === 'all', 404);
        }

        if ($search !== '') {
            $query->where('posts.body', 'like', '%'.$search.'%');
        }

        return $this->page($user, $query);
    }

    /**
     * @param  Builder<Post>  $query
     * @return array{posts: list<FeedPost>, spacePages: array{previous: ?string, next: ?string}}
     */
    private function page(User $user, Builder $query): array
    {
        $page = $query->latest('posts.published_at')->latest('posts.id')->simplePaginate(30)->withQueryString();

        return [
            'posts' => $this->project($user, $page->getCollection()),
            'spacePages' => ['previous' => $page->previousPageUrl(), 'next' => $page->nextPageUrl()],
        ];
    }

    /**
     * @return array{posts: list<FeedPost>, pagination: array{page: int, previous: ?string, next: ?string}}
     */
    public function savedPage(User $user, ?int $collectionId): array
    {
        $query = $this->postQuery($user)
            ->join('post_saves', function ($join) use ($user): void {
                $join
                    ->on('post_saves.post_id', '=', 'posts.id')
                    ->where('post_saves.user_id', $user->getKey());
            })
            ->addSelect('posts.*');

        if ($collectionId !== null) {
            $query->whereIn('posts.id', DB::table('saved_collection_posts')
                ->where('user_id', $user->getKey())
                ->where('collection_id', $collectionId)
                ->select('post_id'));
        }

        $saved = $query
            ->orderByDesc('post_saves.created_at')
            ->orderByDesc('post_saves.id')
            ->simplePaginate(30);

        return [
            'posts' => $this->project($user, $saved->getCollection()),
            'pagination' => [
                'page' => $saved->currentPage(),
                'previous' => $saved->previousPageUrl(),
                'next' => $saved->nextPageUrl(),
            ],
        ];
    }

    /** @return Builder<Post> */
    private function postQuery(
        User $user,
        ?Space $space = null,
        bool $followingOnly = false,
        bool $favoritesOnly = false,
    ): Builder {
        $hiddenCommentActorIds = DB::table('user_relationships')
            ->select('target_id')
            ->where('actor_id', $user->getKey())
            ->whereIn('type', [
                UserRelationshipType::Mute->value,
                UserRelationshipType::Block->value,
            ]);
        $blockingCommentActorIds = DB::table('user_relationships')
            ->select('actor_id')
            ->where('target_id', $user->getKey())
            ->where('type', UserRelationshipType::Block->value);
        $visibleComments = fn ($comments) => $comments
            ->whereNotNull('published_at')
            ->whereNull('hidden_at')
            ->whereNotIn('user_id', clone $hiddenCommentActorIds)
            ->whereNotIn('user_id', clone $blockingCommentActorIds);

        return $this->visiblePosts
            ->forFeed($user, $space, $followingOnly, $favoritesOnly)
            ->with([
                'comments' => fn ($comments) => $visibleComments($comments)
                    ->with('author:id,name,handle')
                    ->latest('published_at')
                    ->latest('id')
                    ->limit(6),
            ])
            ->withCount(['comments as comments_count' => $visibleComments])
            ->withExists([
                'saves as is_saved' => fn ($saves) => $saves
                    ->where('user_id', $user->getKey()),
            ]);
    }

    /**
     * @param  Collection<int, Post>  $posts
     * @return list<FeedPost>
     */
    private function project(User $user, Collection $posts): array
    {
        $reactionProjection = $this->reactions->forPosts($posts, $user);
        $questions = $posts->filter(fn (Post $post): bool => $post->displayKind() === 'question');
        $solved = $questions->isEmpty() ? [] : $this->visibleComments->solutions($user)
            ->whereIn('post_id', $questions->modelKeys())->pluck('post_id')->all();
        $shareProjection = $this->shares->forPosts($posts, $user);
        $pollProjection = $this->polls->forPosts($posts, $user);

        $comments = $posts->flatMap(fn (Post $post) => $post->comments);
        $replyContexts = $this->replyContexts->for($user, $comments);
        $resolvedMentions = $this->mentions->resolve(
            $user,
            $posts->pluck('body')->merge($comments->pluck('body')),
        );
        $visibleAuthorIds = User::query()
            ->visibleTo($user)
            ->whereKey($posts->pluck('user_id')->merge($comments->pluck('user_id'))->unique())
            ->pluck('id')
            ->all();

        $reportedPostIds = PostReport::query()
            ->where('reporter_id', $user->getKey())
            ->whereIn('post_id', $posts->modelKeys())
            ->pluck('post_id')
            ->all();

        $reportedCommentIds = CommentReport::query()
            ->where('reporter_id', $user->getKey())
            ->whereIn('comment_id', $comments->pluck('id')->all())
            ->pluck('comment_id')
            ->all();

        $activeStatuses = [
            ReportStatus::Open->value,
            ReportStatus::Reviewing->value,
        ];
        $lockedPostIds = PostReport::query()
            ->whereIn('post_id', $posts->modelKeys())
            ->whereIn('status', $activeStatuses)
            ->pluck('post_id')
            ->all();
        $lockedCommentIds = CommentReport::query()
            ->whereIn('comment_id', $comments->pluck('id')->all())
            ->whereIn('status', $activeStatuses)
            ->pluck('comment_id')
            ->all();

        $memberSpaceIds = DB::table('space_members')
            ->where('user_id', $user->getKey())
            ->pluck('space_id')
            ->all();

        return array_values($posts
            ->map(fn (Post $post): array => [
                'id' => $post->id,
                'url' => route('posts.show', $post),
                'kind' => $post->displayKind(),
                'solved' => in_array($post->id, $solved, true),
                'body' => $post->body,
                'mentions' => $this->mentions->forBody($post->body, $resolvedMentions),
                'topics' => $post->topics
                    ->map(fn (Topic $topic): array => [
                        'name' => $topic->name,
                        'url' => route('topics.show', $topic),
                    ])
                    ->values()
                    ->all(),
                'media' => $this->media->for($post),
                'mediaItems' => $this->media->galleryFor($post),
                'video' => $this->videos->for($post, $user),
                'publishedAt' => $post->published_at?->toIso8601String(),
                'editedAt' => $post->edited_at?->toIso8601String(),
                'isHighlighted' => $post->highlight instanceof SpacePostHighlight,
                'highlightedAt' => $post->highlight?->created_at->toIso8601String(),
                'isSaved' => (bool) $post->is_saved,
                'reactions' => $reactionProjection[$post->getKey()],
                'share' => $shareProjection[$post->getKey()] ?? null,
                'poll' => $pollProjection[$post->getKey()] ?? null,
                'canComment' => in_array($post->space_id, $memberSpaceIds, true),
                'canShare' => ! isset($pollProjection[$post->getKey()])
                    && $user->can('share', $post),
                'canReport' => $post->user_id !== $user->getKey(),
                'canEdit' => $post->user_id === $user->getKey()
                    && ! isset($pollProjection[$post->getKey()])
                    && ! in_array($post->getKey(), $lockedPostIds, true),
                'canDelete' => ! isset($pollProjection[$post->getKey()])
                    && $post->user_id === $user->getKey()
                    && ! in_array($post->getKey(), $lockedPostIds, true),
                'hasReported' => in_array($post->getKey(), $reportedPostIds, true),
                'commentsCount' => (int) $post->comments_count,
                'comments' => array_values($post->comments
                    ->reverse()
                    ->map(fn (Comment $comment): array => [
                        'id' => $comment->getKey(),
                        'body' => $comment->body,
                        'mentions' => $this->mentions->forBody($comment->body, $resolvedMentions),
                        'publishedAt' => $comment->published_at->toIso8601String(),
                        'editedAt' => $comment->edited_at?->toIso8601String(),
                        'isReply' => $comment->parent_id !== null,
                        'replyTo' => $comment->parent_id !== null
                            ? ($replyContexts[$comment->getKey()] ?? null)
                            : null,
                        'canReport' => $comment->user_id !== $user->getKey(),
                        'canEdit' => $comment->user_id === $user->getKey()
                            && ! in_array($comment->getKey(), $lockedCommentIds, true),
                        'canDelete' => $comment->user_id === $user->getKey()
                            && ! in_array($comment->getKey(), $lockedCommentIds, true),
                        'hasReported' => in_array($comment->getKey(), $reportedCommentIds, true),
                        'author' => [
                            'name' => $comment->author->name,
                            'handle' => $comment->author->handle,
                            'profileVisible' => in_array($comment->user_id, $visibleAuthorIds, true),
                        ],
                    ])
                    ->all()),
                'author' => [
                    'name' => $post->author->name,
                    'handle' => $post->author->handle,
                    'profileVisible' => in_array($post->user_id, $visibleAuthorIds, true),
                ],
                'space' => [
                    'name' => $post->space->name,
                    'slug' => $post->space->slug,
                ],
            ])
            ->all());
    }
}
