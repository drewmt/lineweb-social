<?php

namespace App\Http\Controllers;

use App\Community\PrivateMessaging;
use App\Enums\ReportReason;
use App\Http\Requests\SendDirectMessageRequest;
use App\Models\Conversation;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class MessageController extends Controller
{
    public function activity(Request $request, Conversation $conversation): JsonResponse
    {
        Gate::authorize('view', $conversation);
        /** @var User $viewer */
        $viewer = $request->user();
        $canSend = $viewer->can('send', $conversation);
        $prefix = 'conversation:'.$conversation->id.':activity:';
        if ($request->isMethod('post')) {
            $state = $request->validate(['state' => ['required', 'string', 'in:here,typing,leave']])['state'];
            if ($state === 'leave') {
                Cache::forget($prefix.$viewer->id);
            } else {
                abort_unless($canSend, 403);
                Cache::put($prefix.$viewer->id, [$state, $conversation->last_message_id], 8);
            }
        }

        $signal = $canSend ? Cache::get($prefix.$conversation->otherParticipant($viewer)->id) : null;

        return response()->json([
            'canSend' => $canSend,
            'latest' => $conversation->last_message_id,
            'activity' => is_array($signal) && $signal[1] === $conversation->last_message_id ? $signal[0] : null,
        ])->header('Cache-Control', 'no-store, private');
    }

    public function index(Request $request, PrivateMessaging $messages): Response
    {
        /** @var User $viewer */
        $viewer = $request->user();

        return Inertia::render('messages/index', [
            'conversations' => $messages->inboxFor($viewer),
            'active' => null,
            'composeTarget' => null,
            'reportReasons' => ReportReason::options(),
        ]);
    }

    public function compose(
        Request $request,
        User $profile,
        PrivateMessaging $messages,
    ): Response {
        /** @var User $viewer */
        $viewer = $request->user();
        Gate::forUser($viewer)->authorize('message', $profile);

        return Inertia::render('messages/index', [
            'conversations' => $messages->inboxFor($viewer),
            'active' => null,
            'composeTarget' => [
                'name' => $profile->name,
                'handle' => $profile->handle,
            ],
            'reportReasons' => ReportReason::options(),
        ]);
    }

    public function start(
        SendDirectMessageRequest $request,
        User $profile,
        PrivateMessaging $messages,
    ): RedirectResponse {
        /** @var User $viewer */
        $viewer = $request->user();
        $conversation = $messages->start(
            $viewer,
            $profile,
            $request->string('body')->toString(),
        );

        return redirect()
            ->route('messages.show', $conversation)
            ->with('status', 'Message sent.');
    }

    public function show(
        Request $request,
        Conversation $conversation,
        PrivateMessaging $messages,
    ): Response {
        /** @var User $viewer */
        $viewer = $request->user();

        return Inertia::render('messages/index', [
            'conversations' => $messages->inboxFor($viewer),
            'active' => $messages->threadFor($viewer, $conversation),
            'composeTarget' => null,
            'reportReasons' => ReportReason::options(),
        ]);
    }

    public function store(
        SendDirectMessageRequest $request,
        Conversation $conversation,
        PrivateMessaging $messages,
    ): RedirectResponse {
        /** @var User $viewer */
        $viewer = $request->user();
        $messages->send(
            $viewer,
            $conversation,
            $request->string('body')->toString(),
        );

        return back()->with('status', 'Message sent.');
    }

    public function read(
        Request $request,
        Conversation $conversation,
        PrivateMessaging $messages,
    ): RedirectResponse {
        /** @var User $viewer */
        $viewer = $request->user();
        $request->validate(['through' => ['sometimes', 'integer', 'min:1']]);
        $messages->markRead($viewer, $conversation, $request->has('through') ? $request->integer('through') : null);

        return back();
    }
}
