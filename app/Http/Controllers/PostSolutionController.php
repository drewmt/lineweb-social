<?php

namespace App\Http\Controllers;

use App\Community\VisibleCommentQuery;
use App\Models\Post;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;

class PostSolutionController extends Controller
{
    public function __invoke(Request $request, Post $post, VisibleCommentQuery $visible): RedirectResponse
    {
        /** @var User $viewer */
        $viewer = $request->user();
        $remove = $request->isMethod('delete');

        $changed = DB::transaction(function () use ($post, $request, $viewer, $visible, $remove): bool {
            $question = Post::query()->lockForUpdate()->findOrFail($post->id);
            Gate::authorize('resolveQuestion', $question);
            $request->validate([
                'comment_id' => ['required', 'integer', 'min:1'],
                'previous_id' => ['nullable', 'integer', 'min:1'],
            ]);

            if ($remove) {
                return DB::table('post_solutions')->where('post_id', $question->id)
                    ->where('comment_id', $request->integer('comment_id'))->delete() === 1;
            }

            $answer = $visible->forPost($viewer, $question)
                ->whereNull('parent_id')
                ->whereKey($request->integer('comment_id'))
                ->lockForUpdate()
                ->firstOrFail();

            $accepted = $visible->solutions($viewer)->whereBelongsTo($question)->first();
            if (($accepted->id ?? 0) !== $request->integer('previous_id')) {
                return false;
            }

            return DB::table('post_solutions')->updateOrInsert(
                ['post_id' => $question->id],
                ['comment_id' => $answer->id],
            );
        });

        return back()->with('status', $changed
            ? ($remove ? 'Question reopened.' : 'Solution accepted.')
            : 'The solution changed. Review the current answer before trying again.');
    }
}
