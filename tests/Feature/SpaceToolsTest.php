<?php

namespace Tests\Feature;

use App\Models\Comment;
use App\Models\Post;
use App\Models\Space;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class SpaceToolsTest extends TestCase
{
    use RefreshDatabase;

    private const TOOLS = ['questions' => true, 'library' => true, 'theme' => 'sunset'];

    public function test_profile_milestones_exclude_self_replies_hidden_and_inaccessible_content(): void
    {
        $author = User::factory()->create(['profile_visibility' => 'public']);
        $viewer = User::factory()->create();
        $space = Space::factory()->private()->create(['library_enabled' => true]);
        $space->addMember($author);
        $space->addMember($viewer);
        $url = route('people.show', $author);
        $post = Post::factory()->for($space)->for($author, 'author')->create();
        Comment::factory()->for($post)->for($author, 'author')->create();
        Comment::factory()->for($post)->create(['hidden_at' => now()]);
        Post::factory()->for($space)->for($author, 'author')->create(['kind' => 'resource', 'published_at' => null]);
        $this->actingAs($viewer)->get($url)->assertInertia(fn (Assert $p) => $p
            ->where('stats.resources', 0)->where('stats.conversations', 0));
        Post::factory()->for($space)->for($author, 'author')->create(['kind' => 'resource']);
        Comment::factory()->count(2)->for($post)->for($viewer, 'author')->create();
        $this->get($url)->assertInertia(fn (Assert $p) => $p
            ->where('stats.resources', 1)->where('stats.conversations', 1));
        $space->forceFill(['library_enabled' => false])->save();
        $this->get($url)->assertInertia(fn (Assert $p) => $p->where('stats.resources', 0));
        $space->members()->detach($viewer);
        $this->get($url)->assertInertia(fn (Assert $p) => $p
            ->where('stats.resources', 0)->where('stats.conversations', 0));
    }

    public function test_profile_credit_for_answers_tracks_current_space_access(): void
    {
        $space = Space::factory()->hidden()->create();
        $author = User::factory()->create(['profile_visibility' => 'public']);
        $viewer = User::factory()->create();
        $space->addMember($author);
        $space->addMember($viewer);
        $this->actingAs($space->owner)->put("/spaces/{$space->slug}/tools", self::TOOLS);
        $this->post("/spaces/{$space->slug}/posts", ['body' => 'Why?', 'kind' => 'question']);
        $question = Post::query()->sole();
        $answer = Comment::factory()->for($question)->for($author, 'author')->create();
        $this->put("/posts/{$question->id}/solution", ['comment_id' => $answer->id])->assertRedirect();
        $profile = route('people.show', $author);
        $this->actingAs($viewer)->get($profile)->assertInertia(fn (Assert $page) => $page->where('stats.solutions', 1));
        $space->members()->detach($viewer);
        $this->get($profile)->assertInertia(fn (Assert $page) => $page->where('stats.solutions', 0));
    }

    public function test_only_owner_can_enable_tools_and_changes_are_audited(): void
    {
        $space = Space::factory()->create();
        $member = User::factory()->create();
        $space->addMember($member);
        $url = "/spaces/{$space->slug}/tools";

        $this->actingAs($member)->put($url, self::TOOLS)->assertForbidden();
        $this->post("/spaces/{$space->slug}/posts", ['body' => 'Why?', 'kind' => 'question'])->assertSessionHasErrors('kind');
        $this->actingAs($space->owner)->put($url, [...self::TOOLS, 'theme' => 'invalid'])->assertSessionHasErrors('theme');
        $this->put($url, self::TOOLS)->assertRedirect();
        $this->assertDatabaseHas('space_audit_logs', ['space_id' => $space->id, 'action' => 'tools.updated']);
        $this->get(route('spaces.manage', $space))->assertInertia(fn (Assert $page) => $page->where('tools.theme', 'sunset'));
        $this->actingAs($member)->get(route('spaces.show', $space))->assertInertia(fn (Assert $page) => $page
            ->where('tools.questions', true)->where('tools.library', true));
    }

    public function test_library_is_scoped_searchable_and_reversible(): void
    {
        $space = Space::factory()->create();
        $path = "/spaces/{$space->slug}";
        $this->actingAs($space->owner)->put("$path/tools", self::TOOLS)->assertRedirect();
        $this->post("$path/posts", ['body' => 'Type guide', 'kind' => 'resource'])->assertSessionHasNoErrors();
        $this->post("$path/posts", ['body' => 'Colour theory', 'kind' => 'resource'])->assertSessionHasNoErrors();
        $this->post("$path/posts", ['body' => 'Type notes'])->assertSessionHasNoErrors();
        $this->post("$path/posts", ['body' => 'Other', 'kind' => 'admin'])->assertSessionHasErrors('kind');
        $this->get("$path?tab=library&q=Type")->assertInertia(fn (Assert $page) => $page
            ->has('posts', 1)->where('posts.0.body', 'Type guide')->where('posts.0.kind', 'resource'));
        $this->put("$path/tools", [...self::TOOLS, 'library' => false]);
        $this->get("$path?tab=library")->assertNotFound();
        $this->get($path)->assertInertia(fn (Assert $page) => $page->has('posts', 3)->where('posts.1.kind', 'post'));
        $this->put("$path/tools", self::TOOLS);
        $this->get("$path?tab=library")->assertInertia(fn (Assert $page) => $page->has('posts', 2));
    }

    public function test_author_can_accept_a_visible_top_level_answer_and_reopen(): void
    {
        $space = Space::factory()->private()->create();
        $member = User::factory()->create();
        $space->addMember($member);
        $path = "/spaces/{$space->slug}";
        $this->actingAs($space->owner)->put("$path/tools", self::TOOLS)->assertRedirect();
        $this->actingAs($member)->post("$path/posts", ['body' => 'How?', 'kind' => 'question'])->assertSessionHasNoErrors();
        $post = Post::query()->sole();
        $answer = Comment::factory()->for($post)->create(['user_id' => $space->owner_id]);
        $url = "/posts/{$post->id}/solution";
        $this->actingAs(User::factory()->create())->get("$path?tab=questions")->assertForbidden();
        $this->put($url, ['comment_id' => $answer->id])->assertForbidden();
        $this->actingAs($member)->put($url, ['comment_id' => Comment::factory()->create()->id])->assertNotFound();
        $reply = Comment::factory()->replyingTo($answer)->create();
        $this->put($url, ['comment_id' => $reply->id])->assertNotFound();
        $this->put($url, ['comment_id' => $answer->id])->assertRedirect();
        $this->get("$path?tab=open")->assertInertia(fn (Assert $page) => $page->has('posts', 0));
        $this->get("$path?tab=solved")->assertInertia(fn (Assert $page) => $page->where('posts.0.solved', true));
        $this->get(route('posts.show', $post))->assertInertia(fn (Assert $page) => $page
            ->where('post.solution.id', $answer->id)->where('post.canResolve', true));
        $this->delete($url, ['comment_id' => $answer->id])->assertRedirect();
        $this->get("$path?tab=open")->assertInertia(fn (Assert $page) => $page->where('posts.0.solved', false));
    }

    public function test_changing_an_accepted_answer_removes_its_endorsement_but_saving_identical_text_does_not(): void
    {
        $space = Space::factory()->create(['questions_enabled' => true]);
        $member = User::factory()->create(['profile_visibility' => 'public']);
        $space->addMember($member);
        $question = Post::factory()->for($space)->create(['kind' => 'question', 'user_id' => $space->owner_id]);
        $answer = Comment::factory()->for($question)->for($member, 'author')->create(['body' => 'First version']);
        $this->actingAs($space->owner)->put("/posts/{$question->id}/solution", ['comment_id' => $answer->id])->assertRedirect();
        $edit = route('comments.update', $answer);
        $this->actingAs($member)->patch($edit, ['body' => 'First version'])->assertRedirect();
        $this->assertDatabaseHas('post_solutions', ['comment_id' => $answer->id]);
        $this->patch($edit, ['body' => 'Different advice'])->assertRedirect();
        $this->assertDatabaseMissing('post_solutions', ['comment_id' => $answer->id]);
        $this->actingAs($space->owner)->get(route('posts.show', $question))
            ->assertInertia(fn (Assert $page) => $page->where('post.solution', null));
        $this->get("/spaces/{$space->slug}?tab=open")->assertInertia(fn (Assert $page) => $page->has('posts', 1));
        $this->get(route('people.show', $member))->assertInertia(fn (Assert $page) => $page->where('stats.solutions', 0));
    }

    public function test_stale_reopen_and_replace_cannot_overwrite_a_newer_solution(): void
    {
        $space = Space::factory()->create(['questions_enabled' => true]);
        $member = User::factory()->create();
        $space->addMember($member);
        $question = Post::factory()->for($space)->create(['kind' => 'question', 'user_id' => $member->id]);
        [$first, $second, $third] = Comment::factory()->for($question)->count(3)->create();
        $url = "/posts/{$question->id}/solution";
        $this->actingAs($member)->put($url, ['comment_id' => $first->id])->assertRedirect();
        $this->actingAs($space->owner)->put($url, ['comment_id' => $second->id, 'previous_id' => $first->id])->assertRedirect();
        $this->actingAs($member)->delete($url, ['comment_id' => $first->id])->assertRedirect();
        $this->assertDatabaseHas('post_solutions', ['comment_id' => $second->id]);
        $this->put($url, ['comment_id' => $third->id, 'previous_id' => $first->id])->assertRedirect();
        $this->assertDatabaseHas('post_solutions', ['comment_id' => $second->id]);
        $this->delete($url)->assertSessionHasErrors('comment_id');
    }

    public function test_hidden_and_muted_answers_are_not_disclosed_even_in_filters(): void
    {
        $space = Space::factory()->create();
        $path = "/spaces/{$space->slug}";
        $this->actingAs($space->owner)->put("$path/tools", self::TOOLS)->assertRedirect();
        $this->post("$path/posts", ['body' => 'How?', 'kind' => 'question']);
        $post = Post::query()->sole();
        $answer = Comment::factory()->for($post)->create();
        $url = "/posts/{$post->id}/solution";
        $this->put($url, ['comment_id' => $answer->id])->assertRedirect();
        $this->actingAs(User::factory()->create())->post(route('people.mute', $answer->author));
        $this->get("$path?tab=solved")->assertInertia(fn (Assert $page) => $page->has('posts', 0));
        $this->get(route('posts.show', $post))->assertInertia(fn (Assert $page) => $page->where('post.solution', null));
        $answer->update(['hidden_at' => now()]);
        $this->actingAs($space->owner)->put($url, ['comment_id' => $answer->id])->assertNotFound();
        $this->get("$path?tab=solved")->assertInertia(fn (Assert $page) => $page->has('posts', 0));
    }
}
