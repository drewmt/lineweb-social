<?php

namespace App\Http\Controllers;

use App\Community\PostConversation;
use App\Community\VisiblePostQuery;
use App\Community\Watchlist;
use App\Models\Comment;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class WatchingController extends Controller
{
    public function index(Request $request, Watchlist $watches): Response
    {
        /** @var User $viewer */
        $viewer = $request->user();

        return Inertia::render('watching/index', ['items' => $watches->items($viewer)]);
    }

    public function update(Request $request, Watchlist $watches, string $kind, int $source): RedirectResponse
    {
        /** @var User $viewer */
        $viewer = $request->user();
        if ($request->isMethod('patch')) {
            $request->validate(['through' => ['required', 'integer', 'min:1']]);
            $watches->markSeen($viewer, $kind, $source, $request->integer('through'));
        } elseif ($request->isMethod('delete')) {
            $watches->remove($viewer, $kind, $source);
        } else {
            $watches->subscribe($viewer, $kind, $source);
        }

        return back();
    }

    public function reply(Request $request, Comment $comment, VisiblePostQuery $posts, PostConversation $conversation): RedirectResponse
    {
        /** @var User $viewer */
        $viewer = $request->user();
        abort_unless($posts->forSearch($viewer)->whereKey($comment->post_id)->exists(), 404);
        $url = $conversation->urlForComment($viewer, $comment);
        abort_if($url === null, 404);

        return redirect()->to($url);
    }
}
