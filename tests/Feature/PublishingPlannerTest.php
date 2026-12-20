<?php

namespace Tests\Feature;

use App\Enums\SpaceVisibility;
use App\Events\PostPublished;
use App\Models\Post;
use App\Models\PostVideo;
use App\Models\Space;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Event;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class PublishingPlannerTest extends TestCase
{
    use RefreshDatabase;

    private User $author;

    private Space $space;

    protected function setUp(): void
    {
        parent::setUp();
        $this->freezeSecond();
        $this->author = User::factory()->create();
        $this->space = Space::factory()->private()->for($this->author, 'owner')->create();
        $this->actingAs($this->author);
        Event::fake([PostPublished::class]);
    }

    /** @return array<string,string> */
    private function plan(): array
    {
        return [
            'space' => $this->space->slug, 'body' => 'Friday #meetup',
            'intent' => 'schedule', 'audience' => 'private',
            'scheduled_for' => now()->addHour()->toIso8601ZuluString(),
        ];
    }

    public function test_private_until_due_then_publishes_once_and_starts_the_poll_clock(): void
    {
        $this->post('/drafts', $this->plan() + [
            'poll_question' => 'Coming?', 'poll_options' => ['Yes', 'No'], 'poll_duration' => 3,
        ])->assertRedirect('/drafts');
        $post = Post::sole();
        $this->get('/drafts')->assertInertia(fn (Assert $p) => $p
            ->where('drafts.0.scheduledFor', $this->plan()['scheduled_for']));
        $this->artisan('posts:publish-due')->assertSuccessful();
        $this->assertNull($post->fresh()?->published_at);
        $this->assertNull($post->poll?->closes_at);
        $this->assertDatabaseCount('topics', 0);
        Event::assertNotDispatched(PostPublished::class);
        $this->travel(61)->minutes();
        $this->artisan('posts:publish-due')->assertSuccessful();
        $this->artisan('posts:publish-due')->assertSuccessful();
        $post->refresh();
        $this->assertTrue(now()->equalTo($post->published_at));
        $this->assertNull($post->scheduled_for);
        $this->assertTrue(now()->addDays(3)->equalTo($post->poll?->closes_at));
        $this->assertSame('meetup', $post->topics()->sole()->name);
        Event::assertDispatchedTimes(PostPublished::class, 1);
    }

    public function test_rescheduling_is_private_versioned_and_cancellation_preserves_content(): void
    {
        $this->post('/drafts', $this->plan())->assertRedirect('/drafts');
        $post = Post::sole();
        $url = "/drafts/{$post->id}/schedule";
        $cancel = ['version' => 1, 'scheduled_for' => null];
        $this->actingAs(User::factory()->create())->patch($url, $cancel)->assertForbidden();
        $this->actingAs($this->author)->patch("/drafts/{$post->id}", $this->plan())->assertForbidden();
        $this->patch($url, ['version' => 1, 'scheduled_for' => now()->addHours(2)->toIso8601ZuluString()])->assertSessionHasNoErrors();
        $this->patch($url, $cancel)->assertSessionHasErrors('scheduled_for');
        $this->travel(70)->minutes();
        $this->artisan('posts:publish-due')->assertSuccessful();
        $this->assertNull($post->fresh()?->published_at);
        $this->patch($url, ['version' => 2, 'scheduled_for' => null])->assertSessionHasNoErrors();
        $this->travel(1)->day();
        $this->artisan('posts:publish-due')->assertSuccessful();
        $this->assertNull($post->refresh()->scheduled_for);
        $this->assertSame('Friday #meetup', $post->body);
        $this->get("/drafts/{$post->id}/edit")->assertOk();
        Event::assertNotDispatched(PostPublished::class);
    }

    public function test_invalid_or_stale_schedule_cannot_fall_back_to_a_public_post(): void
    {
        foreach (['tomorrow', null, now()->subMinute()->toIso8601ZuluString(), now()->addYear()->toIso8601ZuluString()] as $when) {
            $this->post('/drafts', [...$this->plan(), 'scheduled_for' => $when])->assertSessionHasErrors('scheduled_for');
        }
        $this->post('/drafts', [...$this->plan(), 'audience' => 'public'])->assertSessionHasErrors('audience');
        $this->assertDatabaseCount('posts', 0);
    }

    public function test_video_must_be_ready_on_scheduling_and_still_enabled_when_due(): void
    {
        config(['media.video.enabled' => true]);
        $post = Post::factory()->for($this->space)->for($this->author, 'author')->create(['published_at' => null]);
        $video = $post->video()->create(['space_id' => $this->space->id, 'status' => PostVideo::STATUS_PROCESSING, 'description' => 'Opening scene']);
        $this->patch("/drafts/{$post->id}", $this->plan())->assertSessionHasErrors('video');
        $video->update(['status' => PostVideo::STATUS_READY]);
        $this->patch("/drafts/{$post->id}", $this->plan())->assertRedirect('/drafts');
        $this->post("/drafts/{$post->id}/publish", $this->plan())->assertForbidden();
        config(['media.video.enabled' => false]);
        $this->travel(61)->minutes();
        $this->artisan('posts:publish-due')->assertSuccessful();
        $this->assertSame('video', $post->refresh()->schedule_issue);
        $this->assertNull($post->published_at);
        Event::assertNotDispatched(PostPublished::class);
    }

    public function test_audience_change_membership_loss_and_suspension_return_to_drafts(): void
    {
        foreach (['audience', 'membership', 'account'] as $reason) {
            $this->post('/drafts', $this->plan())->assertRedirect('/drafts');
            $post = Post::latest('id')->firstOrFail();
            match ($reason) {
                'audience' => $this->space->update(['visibility' => SpaceVisibility::Public]),
                'membership' => $this->space->members()->detach($this->author),
                'account' => $this->author->forceFill(['suspended_at' => now()])->save(),
            };
            $this->travel(61)->minutes();
            $this->artisan('posts:publish-due')->assertSuccessful();
            $this->assertNull($post->refresh()->published_at);
            $this->assertNull($post->scheduled_for);
            $this->assertSame($reason, $post->schedule_issue);
            $this->space->update(['visibility' => SpaceVisibility::Private]);
            $this->space->addMember($this->author);
        }
        Event::assertNotDispatched(PostPublished::class);
    }
}
