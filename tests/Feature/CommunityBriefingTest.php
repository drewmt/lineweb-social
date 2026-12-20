<?php

namespace Tests\Feature;

use App\Models\Comment;
use App\Models\Post;
use App\Models\Space;
use App\Models\SpaceEvent;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class CommunityBriefingTest extends TestCase
{
    use RefreshDatabase;

    public function test_briefing_is_personal_and_only_marks_the_snapshot_seen(): void
    {
        $this->freezeTime();
        $space = Space::factory()->hidden()->create();
        $member = User::factory()->create();
        $space->addMember($member);
        $visible = Post::factory()->for($space)->create();
        Post::factory()->for($space)->create(['user_id' => $member->id]);
        Post::factory()->for($space)->create(['hidden_at' => now()]);
        Post::factory()->for($space)->create(['published_at' => now()->subDays(9)]);
        $muted = Post::factory()->for($space)->create();
        $outside = Post::factory()->create();
        $this->actingAs($member)->post(route('people.mute', $muted->author));
        $this->get('/feed')->assertInertia(fn (Assert $page) => $page->where('briefing.count', 1)
            ->where('briefing.through', $visible->id)->where('briefing.recent.0.url', route('posts.show', $visible)));
        $this->put('/feed/seen', ['through' => $outside->id])->assertNotFound();
        $later = Post::factory()->for($space)->create();
        $this->put('/feed/seen', ['through' => $visible->id])->assertRedirect();
        $this->assertDatabaseHas('users', ['id' => $member->id, 'feed_seen_id' => $visible->id]);
        $this->actingAs($member->refresh())->get('/feed?view=catch-up')->assertInertia(fn (Assert $page) => $page
            ->where('briefing.count', 1)->has('posts', 1)->where('posts.0.id', $later->id));
        $this->put('/feed/seen', ['through' => $later->id]);
        $this->put('/feed/seen', ['through' => $visible->id]);
        $this->actingAs($member->refresh())->get('/feed')->assertInertia(fn (Assert $page) => $page->where('briefing.count', 0));
        $space->members()->detach($member);
        $this->put('/feed/seen', ['through' => $later->id])->assertNotFound();
    }

    public function test_agenda_excludes_cancelled_events_and_the_calendar_respects_membership(): void
    {
        $space = Space::factory()->private()->create();
        $event = SpaceEvent::factory()->for($space)->create(['title' => "Meet, us;\r\nATTENDEE:abc"]);
        SpaceEvent::factory()->for($space)->cancelled()->create();
        SpaceEvent::factory()->create();
        $this->actingAs($space->owner)->get('/feed')->assertInertia(fn (Assert $page) => $page
            ->has('agenda', 1)->where('agenda.0.id', $event->id));
        $url = "/events/{$event->id}/calendar";
        $ics = $this->get($url)->assertOk()->assertDownload("event-{$event->id}.ics")->getContent();
        $this->assertIsString($ics);
        $this->assertStringContainsString('SUMMARY:Meet\, us\;\nATTENDEE:abc', $ics);
        $this->assertStringContainsString('DTSTART:'.$event->starts_at->utc()->format('Ymd\THis\Z'), $ics);
        $this->assertStringContainsString('TRIGGER:-PT15M', $ics);
        $this->actingAs(User::factory()->create())->get($url)->assertForbidden();
        $event->update(['cancelled_at' => now()]);
        $this->actingAs($space->owner)->get($url)->assertNotFound();
    }

    public function test_my_rsvps_can_find_an_event_after_the_first_twelve_upcoming_events(): void
    {
        $space = Space::factory()->create();
        SpaceEvent::factory()->for($space)->count(12)->create([
            'starts_at' => now()->addDay(), 'ends_at' => now()->addDay()->addHour(),
        ]);
        $later = SpaceEvent::factory()->for($space)->create();
        $later->rsvps()->create(['user_id' => $space->owner_id, 'status' => 'going']);
        $this->actingAs($space->owner)->get('/feed')->assertInertia(fn (Assert $page) => $page
            ->has('agenda', 12)->has('myAgenda', 1)->where('myAgenda.0.id', $later->id));
    }

    public function test_manager_metrics_exclude_hidden_content_and_other_spaces(): void
    {
        $space = Space::factory()->create();
        $post = Post::factory()->for($space)->create();
        Comment::factory()->for($post)->create();
        Comment::factory()->for($post)->create(['hidden_at' => now()]);
        Post::factory()->for($space)->create(['hidden_at' => now()]);
        Post::factory()->for($space)->create(['published_at' => now()->subDays(10)]);
        Post::factory()->create();
        $this->actingAs($space->owner)->get(route('spaces.manage', $space))->assertInertia(fn (Assert $page) => $page
            ->where('activity.posts', 1)->where('activity.comments', 1)->where('activity.authors', 1));
        $this->actingAs(User::factory()->create())->get(route('spaces.manage', $space))->assertForbidden();
    }
}
