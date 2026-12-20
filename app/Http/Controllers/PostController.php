<?php

namespace App\Http\Controllers;

use App\Community\ManageAuthoredContent;
use App\Community\PostConversation;
use App\Community\PublishPost;
use App\Community\Watchlist;
use App\Enums\PostReactionType;
use App\Enums\ReportReason;
use App\Http\Requests\StorePostRequest;
use App\Http\Requests\UpdatePostRequest;
use App\Models\Post;
use App\Models\Space;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class PostController extends Controller
{
    public function show(Request $request, Post $post, PostConversation $conversation, Watchlist $watches): Response
    {
        Gate::authorize('view', $post);

        /** @var User $user */
        $user = $request->user();

        return Inertia::render('posts/show', [
            ...$conversation->for($user, $post),
            'watching' => $watches->has($user, 'threads', $post->id),
            'canWatch' => $post->published_at !== null && $post->hidden_at === null && ! $user->hasMuted($post->author),
            'reportReasons' => ReportReason::options(),
            'reactionTypes' => PostReactionType::options(),
        ]);
    }

    public function store(
        StorePostRequest $request,
        Space $space,
        PublishPost $publisher,
    ): RedirectResponse {
        /** @var User $user */
        $user = $request->user();
        $publisher->publish(
            $user,
            $space,
            $request->string('body')->toString(),
            $request->galleryUploads(),
            $request->galleryAltTexts(),
            $request->pollDefinition(),
            $request->string('kind', 'post')->toString(),
        );

        return back()->with('status', 'Post published.');
    }

    public function update(
        UpdatePostRequest $request,
        Post $post,
        ManageAuthoredContent $content,
    ): RedirectResponse {
        /** @var User $user */
        $user = $request->user();
        $changed = $content->updatePost(
            $user,
            $post,
            $request->string('body')->toString(),
        );

        return back()->with('status', $changed ? 'Post updated.' : 'No changes to save.');
    }

    public function destroy(
        Request $request,
        Post $post,
        ManageAuthoredContent $content,
    ): RedirectResponse {
        Gate::authorize('delete', $post);
        /** @var User $user */
        $user = $request->user();
        $content->deletePost($user, $post);

        return redirect()->route('feed')->with('status', 'Post deleted.');
    }
}
