<?php

namespace Tests\Feature;

use App\Models\Comment;
use App\Models\Post;
use App\Models\Space;
use App\Models\Topic;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class WatchingTest extends TestCase
{
    use RefreshDatabase;

    private User $viewer;

    private Space $space;

    private Post $post;

    private Topic $topic;

    protected function setUp(): void
    {
        parent::setUp();
        $this->freezeSecond();
        $this->viewer = User::factory()->create();
        $this->space = Space::factory()->private()->create();
        $this->space->addMember($this->viewer);
        $this->post = Post::factory()->for($this->space)->create(['body' => 'Private plans']);
        $this->topic = Topic::create(['name' => 'meetup']);
        $this->post->topics()->attach($this->topic);
        $this->actingAs($this->viewer);
    }

    public function test_private_topics_and_threads_require_access_and_hide_activity_after_removal(): void
    {
        $urls = ["/watching/topics/{$this->topic->id}", "/watching/threads/{$this->post->id}"];
        $other = User::factory()->create();
        foreach ($urls as $url) {
            $this->actingAs($other)->put($url)->assertNotFound();
            $this->actingAs($this->viewer)->put($url)->assertRedirect();
        }
        $this->actingAs($other)->get('/watching')->assertInertia(fn (Assert $p) => $p->has('items', 0));
        $reply = Comment::factory()->for($this->post)->create(['body' => 'Sensitive reply']);
        $this->space->members()->detach($this->viewer);
        $this->actingAs($this->viewer)->get('/watching')->assertDontSee('Sensitive reply')->assertDontSee('Private plans')
            ->assertDontSee('meetup')->assertInertia(fn (Assert $p) => $p->where('items.0.available', false)->where('items.1.available', false));
        $this->get("/watching/replies/{$reply->id}")->assertNotFound();
        foreach ($urls as $url) {
            $this->delete($url)->assertRedirect();
        }
        $this->get('/watching')->assertInertia(fn (Assert $p) => $p->has('items', 0));
    }

    public function test_muted_threads_cannot_be_subscribed_to_and_have_no_watch_action(): void
    {
        $this->post(route('people.mute', $this->post->author))->assertRedirect();
        $this->get(route('posts.show', $this->post))->assertInertia(fn (Assert $p) => $p->where('canWatch', false));
        $this->put("/watching/threads/{$this->post->id}")->assertNotFound();
        $this->assertDatabaseCount('post_watches', 0);
    }

    public function test_only_new_visible_posts_count_and_repeat_subscription_does_not_reset_cursor(): void
    {
        $url = "/watching/topics/{$this->topic->id}";
        $this->put($url)->assertRedirect();
        $author = User::factory()->create();
        $this->post(route('people.mute', $author))->assertRedirect();
        foreach ([['user_id' => $author->id], ['user_id' => $this->viewer->id], ['hidden_at' => now()], ['published_at' => null], ['body' => 'Next workshop']] as $fields) {
            $update = Post::factory()->for($this->space)->create($fields);
            $update->topics()->attach($this->topic);
        }
        $this->put($url)->assertRedirect();
        $this->get('/watching')->assertInertia(fn (Assert $p) => $p->has('items', 1)->where('items.0.count', 1)
            ->where('items.0.latest.excerpt', 'Next workshop')->where('items.0.latest.url', route('posts.show', $update)));
        $this->get('/topics/meetup')->assertInertia(fn (Assert $p) => $p->where('topic.watching', true));
        $this->patch($url, ['through' => $update->id])->assertRedirect();
        $this->get('/watching')->assertInertia(fn (Assert $p) => $p->where('items.0.count', 0)->where('items.0.latest', null));
    }

    public function test_same_second_reply_cursor_never_clears_a_later_reply_and_rechecks_blocks(): void
    {
        $url = "/watching/threads/{$this->post->id}";
        Comment::factory()->for($this->post)->create();
        $this->put($url)->assertRedirect();
        $first = Comment::factory()->for($this->post)->create();
        $latest = Comment::factory()->for($this->post)->create();
        Comment::factory()->for($this->post)->create(['user_id' => $this->viewer->id]);
        Comment::factory()->for($this->post)->create(['hidden_at' => now()]);
        $this->get('/watching')->assertInertia(fn (Assert $p) => $p->where('items.0.count', 2));
        $this->patch($url, ['through' => $first->id])->assertRedirect();
        $this->get('/watching')->assertInertia(fn (Assert $p) => $p->where('items.0.count', 1)->where('items.0.latest.id', $latest->id));
        $this->get("/watching/replies/{$latest->id}")->assertRedirect(route('posts.show', $this->post).'#comment-'.$latest->id);
        $this->actingAs($latest->author)->post(route('people.block', $this->viewer))->assertRedirect();
        $this->actingAs($this->viewer)->get('/watching')->assertInertia(fn (Assert $p) => $p->where('items.0.count', 0));
        $this->get("/watching/replies/{$latest->id}")->assertNotFound();
    }
}
