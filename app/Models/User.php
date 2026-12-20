<?php

namespace App\Models;

use App\Enums\PlatformRole;
use App\Enums\ProfileVisibility;
use App\Enums\UserRelationshipType;
use App\Media\VideoCleanup;
use Database\Factories\UserFactory;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Laravel\Fortify\Contracts\PasskeyUser;
use Laravel\Fortify\PasskeyAuthenticatable;
use Laravel\Fortify\TwoFactorAuthenticatable;
use Laravel\Sanctum\HasApiTokens;

/**
 * @property int $id
 * @property Carbon|null $feed_seen_at
 * @property int|null $feed_seen_id
 * @property string $name
 * @property string $handle
 * @property string|null $headline
 * @property string $cover_theme
 * @property string $email
 * @property string|null $bio
 * @property string|null $location
 * @property string|null $website_url
 * @property ProfileVisibility $profile_visibility
 * @property bool $is_discoverable
 * @property Carbon|null $onboarding_dismissed_at
 * @property PlatformRole $platform_role
 * @property Carbon|null $suspended_at
 * @property string|null $suspension_reference
 * @property string|null $suspension_reason
 * @property int|null $suspended_by
 * @property Carbon|null $email_verified_at
 * @property string $password
 * @property string|null $two_factor_secret
 * @property string|null $two_factor_recovery_codes
 * @property Carbon|null $two_factor_confirmed_at
 * @property string|null $remember_token
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read int $shared_space_count
 * @property-read NotificationPreference|null $notificationPreference
 * @property-read Collection<int, PlatformAppeal> $platformAppeals
 * @property-read Collection<int, ProfilePostHighlight> $profileHighlights
 */
#[Fillable([
    'name',
    'handle',
    'headline',
    'cover_theme',
    'email',
    'bio',
    'location',
    'website_url',
    'profile_visibility',
    'is_discoverable',
    'password',
])]
#[Hidden([
    'feed_seen_at',
    'feed_seen_id',
    'password',
    'two_factor_secret',
    'two_factor_recovery_codes',
    'remember_token',
    'suspension_reason',
    'suspension_reference',
    'suspended_by',
])]
class User extends Authenticatable implements MustVerifyEmail, PasskeyUser
{
    /** @use HasFactory<UserFactory> */
    use HasApiTokens, HasFactory, Notifiable, PasskeyAuthenticatable, TwoFactorAuthenticatable;

    /** @var list<string> */
    protected array $videoPathsToDelete = [];

    /** @var array<string, mixed> */
    protected $attributes = [
        'profile_visibility' => 'members',
        'is_discoverable' => true,
        'platform_role' => 'member',
    ];

    protected static function booted(): void
    {
        static::creating(function (User $user): void {
            if (blank($user->handle)) {
                $user->handle = static::availableHandle($user->name);
            }
        });

        static::deleting(function (User $user): void {
            $user->videoPathsToDelete = app(VideoCleanup::class)->forUser($user);
            Story::query()
                ->where('user_id', $user->getKey())
                ->orWhereHas('space', fn (Builder $spaces) => $spaces
                    ->where('owner_id', $user->getKey()))
                ->eachById(fn (Story $story): bool => $story->delete());

            PostMedia::query()
                ->whereHas('post', fn (Builder $posts) => $posts
                    ->where('user_id', $user->getKey())
                    ->orWhereHas('space', fn (Builder $spaces) => $spaces
                        ->where('owner_id', $user->getKey())))
                ->eachById(function (PostMedia $media): void {
                    $media->deleteStoredFile();
                });
            $user->notifications()->delete();
            $user->tokens()->delete();
        });

        static::deleted(function (User $user): void {
            app(VideoCleanup::class)->afterDeletion($user->videoPathsToDelete);
        });
    }

    public static function availableHandle(string $name): string
    {
        $base = Str::slug($name) ?: 'member';
        $base = Str::limit($base, 30, '');

        do {
            $handle = $base.'-'.Str::lower(Str::random(6));
        } while (static::query()->where('handle', $handle)->exists());

        return $handle;
    }

    /**
     * Spaces the user belongs to.
     *
     * @return BelongsToMany<Space, $this>
     */
    public function spaces(): BelongsToMany
    {
        return $this->belongsToMany(Space::class, 'space_members')
            ->withPivot('role')
            ->withTimestamps();
    }

    /**
     * Posts authored by the user.
     *
     * @return HasMany<Post, $this>
     */
    public function posts(): HasMany
    {
        return $this->hasMany(Post::class);
    }

    /** @return HasMany<Story, $this> */
    public function stories(): HasMany
    {
        return $this->hasMany(Story::class);
    }

    /** @return HasMany<ProfilePostHighlight, $this> */
    public function profileHighlights(): HasMany
    {
        return $this->hasMany(ProfilePostHighlight::class);
    }

    /** @return HasMany<SpaceEvent, $this> */
    public function createdSpaceEvents(): HasMany
    {
        return $this->hasMany(SpaceEvent::class, 'created_by');
    }

    /** @return HasMany<SpaceEventRsvp, $this> */
    public function spaceEventRsvps(): HasMany
    {
        return $this->hasMany(SpaceEventRsvp::class);
    }

    /** @return HasMany<PostSave, $this> */
    public function postSaves(): HasMany
    {
        return $this->hasMany(PostSave::class);
    }

    /** @return HasMany<Comment, $this> */
    public function comments(): HasMany
    {
        return $this->hasMany(Comment::class);
    }

    /** @return HasOne<NotificationPreference, $this> */
    public function notificationPreference(): HasOne
    {
        return $this->hasOne(NotificationPreference::class);
    }

    /** @return HasMany<PlatformAppeal, $this> */
    public function platformAppeals(): HasMany
    {
        return $this->hasMany(PlatformAppeal::class);
    }

    /** @return HasMany<PostReport, $this> */
    public function submittedPostReports(): HasMany
    {
        return $this->hasMany(PostReport::class, 'reporter_id');
    }

    /** @return HasMany<PostReport, $this> */
    public function reviewedPostReports(): HasMany
    {
        return $this->hasMany(PostReport::class, 'reviewed_by');
    }

    /** @return HasMany<CommentReport, $this> */
    public function submittedCommentReports(): HasMany
    {
        return $this->hasMany(CommentReport::class, 'reporter_id');
    }

    /** @return HasMany<CommentReport, $this> */
    public function reviewedCommentReports(): HasMany
    {
        return $this->hasMany(CommentReport::class, 'reviewed_by');
    }

    /** @return HasMany<SpaceInvitation, $this> */
    public function acceptedSpaceInvitations(): HasMany
    {
        return $this->hasMany(SpaceInvitation::class, 'accepted_by');
    }

    /** @return HasMany<SpaceInviteLink, $this> */
    public function createdSpaceInviteLinks(): HasMany
    {
        return $this->hasMany(SpaceInviteLink::class, 'created_by');
    }

    /** @return HasMany<UserRelationship, $this> */
    public function outgoingRelationships(): HasMany
    {
        return $this->hasMany(UserRelationship::class, 'actor_id');
    }

    /** @return HasMany<UserRelationship, $this> */
    public function incomingRelationships(): HasMany
    {
        return $this->hasMany(UserRelationship::class, 'target_id');
    }

    /** @return HasMany<UserFollow, $this> */
    public function outgoingFollows(): HasMany
    {
        return $this->hasMany(UserFollow::class, 'follower_id');
    }

    /** @return HasMany<UserFollow, $this> */
    public function incomingFollows(): HasMany
    {
        return $this->hasMany(UserFollow::class, 'followed_id');
    }

    /**
     * Profiles followed by this user.
     *
     * @return BelongsToMany<User, $this>
     */
    public function following(): BelongsToMany
    {
        return $this->belongsToMany(
            User::class,
            'user_follows',
            'follower_id',
            'followed_id',
        )->withTimestamps();
    }

    /**
     * Profiles following this user.
     *
     * @return BelongsToMany<User, $this>
     */
    public function followers(): BelongsToMany
    {
        return $this->belongsToMany(
            User::class,
            'user_follows',
            'followed_id',
            'follower_id',
        )->withTimestamps();
    }

    /**
     * Limit profiles to those the viewer may open directly.
     *
     * @param  Builder<User>  $query
     * @return Builder<User>
     */
    public function scopeVisibleTo(Builder $query, User $viewer): Builder
    {
        return $query
            ->where(function ($query) use ($viewer): void {
                $query
                    ->whereKey($viewer->getKey())
                    ->orWhere('profile_visibility', ProfileVisibility::Public)
                    ->orWhere(function ($query) use ($viewer): void {
                        $query
                            ->where('profile_visibility', ProfileVisibility::Members)
                            ->whereExists(function ($sharedSpaces) use ($viewer): void {
                                $sharedSpaces
                                    ->selectRaw('1')
                                    ->from('space_members as profile_spaces')
                                    ->join(
                                        'space_members as viewer_spaces',
                                        'viewer_spaces.space_id',
                                        '=',
                                        'profile_spaces.space_id',
                                    )
                                    ->whereColumn('profile_spaces.user_id', 'users.id')
                                    ->where('viewer_spaces.user_id', $viewer->getKey());
                            });
                    });
            })
            ->whereNotExists(function ($blocked) use ($viewer): void {
                $blocked
                    ->selectRaw('1')
                    ->from('user_relationships')
                    ->where('type', UserRelationshipType::Block)
                    ->where(function ($pair) use ($viewer): void {
                        $pair
                            ->where(function ($outgoing) use ($viewer): void {
                                $outgoing
                                    ->where('actor_id', $viewer->getKey())
                                    ->whereColumn('target_id', 'users.id');
                            })
                            ->orWhere(function ($incoming) use ($viewer): void {
                                $incoming
                                    ->whereColumn('actor_id', 'users.id')
                                    ->where('target_id', $viewer->getKey());
                            });
                    });
            });
    }

    /**
     * Limit profiles to people who opted into discovery and are visible.
     *
     * @param  Builder<User>  $query
     * @return Builder<User>
     */
    public function scopeDiscoverableBy(Builder $query, User $viewer): Builder
    {
        return $query
            ->where('is_discoverable', true)
            ->visibleTo($viewer);
    }

    public function sharesSpaceWith(User $viewer): bool
    {
        if ($this->is($viewer)) {
            return true;
        }

        return DB::table('space_members as profile_spaces')
            ->join('space_members as viewer_spaces', 'viewer_spaces.space_id', '=', 'profile_spaces.space_id')
            ->where('profile_spaces.user_id', $this->getKey())
            ->where('viewer_spaces.user_id', $viewer->getKey())
            ->exists();
    }

    public function hasMuted(User $target): bool
    {
        return $this->outgoingRelationships()
            ->whereBelongsTo($target, 'target')
            ->where('type', UserRelationshipType::Mute)
            ->exists();
    }

    public function hasBlocked(User $target): bool
    {
        return $this->outgoingRelationships()
            ->whereBelongsTo($target, 'target')
            ->where('type', UserRelationshipType::Block)
            ->exists();
    }

    public function isFollowing(User $profile): bool
    {
        return $this->outgoingFollows()
            ->whereBelongsTo($profile, 'followed')
            ->exists();
    }

    public function isBlockedWith(User $other): bool
    {
        return UserRelationship::query()
            ->where('type', UserRelationshipType::Block)
            ->where(function ($query) use ($other): void {
                $query
                    ->where(function ($outgoing) use ($other): void {
                        $outgoing
                            ->where('actor_id', $this->getKey())
                            ->where('target_id', $other->getKey());
                    })
                    ->orWhere(function ($incoming) use ($other): void {
                        $incoming
                            ->where('actor_id', $other->getKey())
                            ->where('target_id', $this->getKey());
                    });
            })
            ->exists();
    }

    public function isAdministrator(): bool
    {
        return $this->platform_role === PlatformRole::Administrator;
    }

    public function isSuspended(): bool
    {
        return $this->suspended_at !== null;
    }

    public function getRouteKeyName(): string
    {
        return 'handle';
    }

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'two_factor_confirmed_at' => 'datetime',
            'profile_visibility' => ProfileVisibility::class,
            'feed_seen_at' => 'immutable_datetime',
            'is_discoverable' => 'boolean',
            'onboarding_dismissed_at' => 'datetime',
            'platform_role' => PlatformRole::class,
            'suspended_at' => 'datetime',
        ];
    }
}
