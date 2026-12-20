<?php

namespace App\Http\Controllers;

use App\Community\CommunityBriefing;
use App\Community\CommunityFeed;
use App\Community\SpaceEventProjection;
use App\Community\StoryProjection;
use App\Enums\PostReactionType;
use App\Enums\ReportReason;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class FeedController extends Controller
{
    public function seen(Request $request, CommunityBriefing $briefing): RedirectResponse
    {
        $request->validate(['through' => ['required', 'integer', 'min:1']]);
        /** @var User $user */
        $user = $request->user();
        $briefing->markSeen($user, $request->integer('through'));

        return to_route('feed')->with('status', 'You’re caught up.');
    }

    public function __invoke(Request $request, CommunityFeed $feed, StoryProjection $stories, CommunityBriefing $briefing, SpaceEventProjection $events): Response
    {
        /** @var User $user */
        $user = $request->user();

        $catchUp = $request->query('view') === 'catch-up';
        $agenda = $events->agenda($user);

        return Inertia::render('feed/index', [
            'briefing' => $briefing->for($user),
            'agenda' => $agenda,
            'myAgenda' => count($agenda) === SpaceEventProjection::AGENDA_LIMIT
                ? $events->agenda($user, rsvpsOnly: true)
                : array_values(array_filter($agenda, fn (array $event): bool => $event['viewerStatus'] !== null)),
            'catchUp' => $catchUp,
            'spaces' => $feed->spaces($user),
            ...($catchUp ? $feed->catchUp($user, $briefing) : ['posts' => $feed->posts($user)]),
            'stories' => $stories->active($user),
            'reportReasons' => ReportReason::options(),
            'reactionTypes' => PostReactionType::options(),
            'selectedSpace' => null,
        ]);
    }
}
