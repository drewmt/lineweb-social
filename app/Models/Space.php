<?php

namespace App\Models;

use App\Enums\SpaceRole;
use App\Enums\SpaceVisibility;
use App\Media\VideoCleanup;
use Database\Factories\SpaceFactory;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * @property int $id
 * @property int $owner_id
 * @property string $name
 * @property string $slug
 * @property string|null $description
 * @property SpaceVisibility $visibility
 * @property bool $questions_enabled
 * @property bool $library_enabled
 * @property string $theme
 * @property-read bool $is_member
 * @property-read string|null $current_role
 * @property-read int $members_count
 */
class Space extends Model
{
    /** @use HasFactory<SpaceFactory> */
    use HasFactory;

    /** @var list<string> */
    protected array $videoPathsToDelete = [];

    protected static function booted(): void
    {
        static::created(function (Space $space): void {
            $space->members()->syncWithoutDetaching([
                $space->owner_id => ['role' => SpaceRole::Owner->value],
            ]);
        });

        static::deleting(function (Space $space): void {
            $space->videoPathsToDelete = app(VideoCleanup::class)->forSpace($space);
            Story::query()
                ->where('space_id', $space->getKey())
                ->eachById(fn (Story $story): bool => $story->delete());

            PostMedia::query()
                ->whereHas('post', fn (Builder $posts) => $posts
                    ->where('space_id', $space->getKey()))
                ->eachById(function (PostMedia $media): void {
                    $media->deleteStoredFile();
                });
        });

        static::deleted(function (Space $space): void {
            app(VideoCleanup::class)->afterDeletion($space->videoPathsToDelete);
        });
    }

    protected $fillable = [
        'owner_id',
        'name',
        'slug',
        'description',
        'visibility',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'visibility' => SpaceVisibility::class,
            'questions_enabled' => 'boolean',
            'library_enabled' => 'boolean',
        ];
    }

    /** @return array{questions: bool, library: bool, theme: string} */
    public function tools(): array
    {
        return [
            'questions' => $this->questions_enabled ?? false,
            'library' => $this->library_enabled ?? false,
            'theme' => $this->theme ?? 'ocean',
        ];
    }

    /** @return list<string> */
    public function postKinds(): array
    {
        return ['post', ...($this->questions_enabled ? ['question'] : []), ...($this->library_enabled ? ['resource'] : [])];
    }

    /** @return BelongsTo<User, $this> */
    public function owner(): BelongsTo
    {
        return $this->belongsTo(User::class, 'owner_id');
    }

    /** @return BelongsToMany<User, $this> */
    public function members(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'space_members')
            ->withPivot('role')
            ->withTimestamps();
    }

    /** @return HasMany<Post, $this> */
    public function posts(): HasMany
    {
        return $this->hasMany(Post::class);
    }

    /** @return HasMany<Story, $this> */
    public function stories(): HasMany
    {
        return $this->hasMany(Story::class);
    }

    /** @return HasMany<SpaceInvitation, $this> */
    public function invitations(): HasMany
    {
        return $this->hasMany(SpaceInvitation::class);
    }

    /** @return HasMany<SpaceInviteLink, $this> */
    public function inviteLinks(): HasMany
    {
        return $this->hasMany(SpaceInviteLink::class);
    }

    /** @return HasMany<SpaceAuditLog, $this> */
    public function auditLogs(): HasMany
    {
        return $this->hasMany(SpaceAuditLog::class);
    }

    /** @return HasMany<SpacePostHighlight, $this> */
    public function highlights(): HasMany
    {
        return $this->hasMany(SpacePostHighlight::class);
    }

    /** @return HasMany<SpaceEvent, $this> */
    public function events(): HasMany
    {
        return $this->hasMany(SpaceEvent::class);
    }

    /** @return HasMany<PostReport, $this> */
    public function postReports(): HasMany
    {
        return $this->hasMany(PostReport::class);
    }

    /** @return HasMany<CommentReport, $this> */
    public function commentReports(): HasMany
    {
        return $this->hasMany(CommentReport::class);
    }

    /**
     * Limit a query to spaces a user is allowed to discover.
     *
     * @param  Builder<Space>  $query
     * @return Builder<Space>
     */
    public function scopeDiscoverableBy(Builder $query, User $user): Builder
    {
        return $query->where(function (Builder $query) use ($user): void {
            $query
                ->where('visibility', SpaceVisibility::Public)
                ->orWhereHas('members', fn (Builder $members) => $members->whereKey($user->getKey()));
        });
    }

    public function hasMember(User $user): bool
    {
        if ($this->relationLoaded('members')) {
            return $this->members->contains($user);
        }

        return $this->members()->whereKey($user->getKey())->exists();
    }

    public function addMember(User $user, SpaceRole $role = SpaceRole::Member): void
    {
        $this->members()->syncWithoutDetaching([
            $user->getKey() => ['role' => $role->value],
        ]);
    }

    public function roleFor(User $user): ?SpaceRole
    {
        if ($this->relationLoaded('members')) {
            $member = $this->members->first(
                fn (User $member): bool => $member->getKey() === $user->getKey(),
            );
            $pivot = $member?->getRelation('pivot');
            $role = $pivot instanceof Model ? $pivot->getAttribute('role') : null;

            return is_string($role) ? SpaceRole::tryFrom($role) : null;
        }

        $role = $this->members()
            ->whereKey($user->getKey())
            ->value('space_members.role');

        return is_string($role) ? SpaceRole::tryFrom($role) : null;
    }

    public function getRouteKeyName(): string
    {
        return 'slug';
    }
}
