import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowRight,
    CalendarDays,
    ExternalLink,
    MapPin,
    MessageCircleMore,
    MessageCircle,
    Pin,
    PinOff,
    Settings,
    UsersRound,
} from 'lucide-react';
import { useState } from 'react';
import { AuthoredContentMenu } from '@/components/social/authored-content-menu';
import { AvatarMark } from '@/components/social/avatar-mark';
import { FavoriteButton } from '@/components/social/favorite-button';
import { Horizon } from '@/components/social/horizon';
import type { HorizonTheme } from '@/components/social/horizon';
import { MemberMilestones } from '@/components/social/member-milestones';
import { MentionText } from '@/components/social/mention-text';
import type {
    ContentMention,
    ContentTopic,
} from '@/components/social/mention-text';
import { PostGallery } from '@/components/social/post-image';
import type { PostMedia } from '@/components/social/post-image';
import { PostPoll } from '@/components/social/post-poll';
import type { PostPollSummary } from '@/components/social/post-poll';
import {
    PostShareAction,
    SharedPostPreview,
} from '@/components/social/post-share';
import type { SharedPost } from '@/components/social/post-share';
import type { PostVideoData } from '@/components/social/post-video';
import { PostVideo } from '@/components/social/post-video';
import { SpaceCover } from '@/components/social/space-cover';
import { Button } from '@/components/ui/button';
import { ProfileFollowButton } from './profile-follow-button';
import { ProfileSafetyActions } from './profile-safety-actions';

type Profile = {
    coverTheme: HorizonTheme;
    name: string;
    handle: string;
    headline: string | null;
    bio: string | null;
    location: string | null;
    websiteUrl: string | null;
    memberSince: string | null;
    isSelf: boolean;
    isMuted: boolean;
    isFollowing: boolean;
    isFavorite: boolean;
    canFollow: boolean;
    canMessage: boolean;
};

type ProfileStats = {
    resources: number;
    conversations: number;
    solutions: number;
    visibleSpaces: number;
    visiblePosts: number;
    followers: number;
    following: number;
};

type ProfileSpace = {
    name: string;
    slug: string;
    description: string | null;
    memberCount: number;
};

type ProfilePost = {
    id: number;
    url: string;
    body: string;
    mentions: ContentMention[];
    topics: ContentTopic[];
    media: PostMedia | null;
    mediaItems: PostMedia[];
    video: PostVideoData | null;
    poll: PostPollSummary | null;
    publishedAt: string | null;
    editedAt: string | null;
    share: SharedPost | null;
    canShare: boolean;
    canEdit: boolean;
    canDelete: boolean;
    isProfileHighlighted: boolean;
    canManageProfileHighlight: boolean;
    author: { name: string };
    space: { name: string; slug: string };
};

const monthYear = (value: string | null) =>
    value
        ? new Intl.DateTimeFormat(undefined, {
              month: 'long',
              year: 'numeric',
          }).format(new Date(value))
        : null;

const postDate = (value: string | null) =>
    value
        ? new Intl.DateTimeFormat(undefined, {
              dateStyle: 'medium',
              timeStyle: 'short',
          }).format(new Date(value))
        : 'Draft';

const websiteHost = (value: string) => {
    try {
        return new URL(value).hostname.replace(/^www\./, '');
    } catch {
        return value;
    }
};

function ProfileHighlightAction({
    handle,
    post,
    limitReached,
    compact = false,
}: {
    handle: string;
    post: ProfilePost;
    limitReached: boolean;
    compact?: boolean;
}) {
    const [processing, setProcessing] = useState(false);
    const unavailable = !post.isProfileHighlighted && limitReached;
    const endpoint = `/people/${encodeURIComponent(handle)}/posts/${post.id}/highlight`;
    const label = post.isProfileHighlighted
        ? 'Remove from profile highlights'
        : unavailable
          ? 'Remove a profile highlight before pinning another post'
          : 'Pin to profile highlights';

    const toggle = () => {
        const options = {
            preserveScroll: true,
            onStart: () => setProcessing(true),
            onFinish: () => setProcessing(false),
        };

        if (post.isProfileHighlighted) {
            router.delete(endpoint, options);

            return;
        }

        router.put(endpoint, {}, options);
    };

    return (
        <Button
            type="button"
            variant={post.isProfileHighlighted ? 'secondary' : 'ghost'}
            size={compact ? 'icon' : 'sm'}
            className={
                compact ? 'size-10 rounded-full' : 'rounded-full px-3 text-xs'
            }
            onClick={toggle}
            disabled={processing || unavailable}
            aria-label={label}
            aria-pressed={post.isProfileHighlighted}
            title={label}
        >
            {post.isProfileHighlighted ? (
                <PinOff className="size-4" aria-hidden="true" />
            ) : (
                <Pin className="size-4" aria-hidden="true" />
            )}
            {!compact &&
                (processing
                    ? 'Updating…'
                    : post.isProfileHighlighted
                      ? 'Unpin'
                      : 'Pin')}
        </Button>
    );
}

function ProfileHighlightCard({
    profile,
    post,
    limitReached,
}: {
    profile: Profile;
    post: ProfilePost;
    limitReached: boolean;
}) {
    const firstMedia = post.mediaItems[0];
    const preview = post.body || post.poll?.question || 'Shared a conversation';

    return (
        <article className="social-card group relative flex min-h-[19rem] snap-start flex-col overflow-hidden rounded-[1.45rem]">
            <Link
                href={post.url}
                className="social-focus relative block min-h-36 overflow-hidden bg-[linear-gradient(135deg,oklch(0.96_0.025_255),oklch(0.94_0.05_190))]"
                aria-label={`Open highlighted post from ${post.space.name}`}
            >
                {firstMedia ? (
                    <img
                        src={firstMedia.url}
                        alt={firstMedia.alt}
                        width={firstMedia.width}
                        height={firstMedia.height}
                        loading="lazy"
                        decoding="async"
                        className="absolute inset-0 size-full object-cover transition-transform duration-300 group-hover:scale-[1.025]"
                    />
                ) : (
                    <div className="absolute inset-0 flex items-end p-5">
                        <p className="line-clamp-4 text-[1.05rem] leading-7 font-black tracking-[-0.02em] text-foreground/88">
                            {preview}
                        </p>
                    </div>
                )}
                <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-card/92 px-3 py-1.5 text-[0.68rem] font-black tracking-[0.08em] text-primary uppercase shadow-sm backdrop-blur-md">
                    <Pin className="size-3.5" aria-hidden="true" />
                    Profile highlight
                </span>
            </Link>

            <div className="flex flex-1 flex-col p-4">
                {firstMedia && (
                    <p className="line-clamp-3 text-sm leading-6 font-bold text-foreground/88">
                        {preview}
                    </p>
                )}
                <div className="mt-auto flex items-end justify-between gap-3 pt-4">
                    <div className="min-w-0">
                        <Link
                            href={`/spaces/${post.space.slug}`}
                            className="social-focus block truncate rounded text-xs font-extrabold text-primary hover:underline"
                        >
                            {post.space.name}
                        </Link>
                        <Link
                            href={post.url}
                            className="social-focus mt-1 block rounded text-xs font-semibold text-muted-foreground hover:text-foreground"
                        >
                            <time dateTime={post.publishedAt ?? undefined}>
                                {postDate(post.publishedAt)}
                            </time>
                        </Link>
                    </div>
                    {profile.isSelf && post.canManageProfileHighlight && (
                        <ProfileHighlightAction
                            handle={profile.handle}
                            post={post}
                            limitReached={limitReached}
                            compact
                        />
                    )}
                </div>
            </div>
        </article>
    );
}

export default function ShowProfile({
    profile,
    stats,
    spaces,
    highlights,
    profileHighlightLimitReached,
    posts,
}: {
    profile: Profile;
    stats: ProfileStats;
    spaces: ProfileSpace[];
    highlights: ProfilePost[];
    profileHighlightLimitReached: boolean;
    posts: ProfilePost[];
}) {
    const joined = monthYear(profile.memberSince);

    return (
        <>
            <Head title={profile.name} />
            <main className="social-page max-w-[82rem]">
                <section
                    className="social-card overflow-hidden rounded-[1.8rem]"
                    aria-labelledby="profile-name"
                >
                    <div className="relative h-36 overflow-hidden bg-[linear-gradient(115deg,oklch(0.23_0.08_260),oklch(0.46_0.22_265)_58%,oklch(0.74_0.12_190))] sm:h-52">
                        <Horizon theme={profile.coverTheme} />
                        <p className="absolute top-5 left-5 max-w-[60%] truncate text-[clamp(1.3rem,4vw,3rem)] leading-none font-black tracking-[-0.04em] text-white/80 sm:left-8">
                            @{profile.handle}
                        </p>
                    </div>

                    <div className="relative px-5 pb-0 sm:px-8">
                        <div className="-mt-14 flex flex-wrap items-end justify-between gap-4 sm:-mt-16">
                            <AvatarMark
                                name={profile.name}
                                className="size-28 border-[5px] border-card text-2xl ring-0 sm:size-32 sm:text-3xl"
                            />
                            <div className="mb-2 flex max-w-full min-w-0 flex-wrap items-center gap-2">
                                {profile.isSelf ? (
                                    <Button
                                        asChild
                                        variant="outline"
                                        className="rounded-full bg-card px-5"
                                    >
                                        <Link href="/settings/profile">
                                            <Settings
                                                className="size-4"
                                                aria-hidden="true"
                                            />
                                            Edit profile
                                        </Link>
                                    </Button>
                                ) : (
                                    <>
                                        {profile.canFollow && (
                                            <ProfileFollowButton
                                                handle={profile.handle}
                                                isFollowing={
                                                    profile.isFollowing
                                                }
                                            />
                                        )}
                                        <FavoriteButton
                                            endpoint={`/people/${encodeURIComponent(profile.handle)}/favorite`}
                                            isFavorite={profile.isFavorite}
                                        />
                                        {profile.canMessage && (
                                            <Button
                                                asChild
                                                variant="outline"
                                                className="rounded-full bg-card px-3 sm:px-4"
                                            >
                                                <Link
                                                    href={`/messages/new/${profile.handle}`}
                                                    aria-label={`Message ${profile.name}`}
                                                >
                                                    <MessageCircleMore
                                                        className="size-4"
                                                        aria-hidden="true"
                                                    />
                                                    <span className="hidden sm:inline">
                                                        Message
                                                    </span>
                                                </Link>
                                            </Button>
                                        )}
                                        <ProfileSafetyActions
                                            handle={profile.handle}
                                            isMuted={profile.isMuted}
                                        />
                                    </>
                                )}
                            </div>
                        </div>

                        <div className="mt-5 max-w-3xl">
                            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                                <h1
                                    id="profile-name"
                                    className="text-3xl font-black tracking-[-0.045em] sm:text-[2.65rem]"
                                >
                                    {profile.name}
                                </h1>
                                <span className="text-sm font-extrabold text-primary">
                                    @{profile.handle}
                                </span>
                            </div>
                            {stats.solutions > 0 && (
                                <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1.5 text-xs font-extrabold text-emerald-800 dark:text-emerald-200">
                                    Community helper · {stats.solutions}{' '}
                                    accepted{' '}
                                    {stats.solutions === 1
                                        ? 'solution'
                                        : 'solutions'}
                                </span>
                            )}
                            {profile.headline && (
                                <p className="mt-2 text-lg font-bold tracking-[-0.015em] text-foreground/82 sm:text-xl">
                                    {profile.headline}
                                </p>
                            )}
                            {profile.bio && (
                                <p className="mt-4 max-w-2xl text-[0.98rem] leading-7 text-muted-foreground">
                                    {profile.bio}
                                </p>
                            )}
                        </div>

                        <dl className="mt-6 flex flex-wrap gap-x-8 gap-y-3 border-t border-border/65 py-5">
                            <div className="flex items-baseline gap-2">
                                <dt className="text-sm font-semibold text-muted-foreground">
                                    Followers
                                </dt>
                                <dd className="text-xl font-black tracking-tight">
                                    {stats.followers.toLocaleString()}
                                </dd>
                            </div>
                            <div className="flex items-baseline gap-2">
                                <dt className="text-sm font-semibold text-muted-foreground">
                                    Following
                                </dt>
                                <dd className="text-xl font-black tracking-tight">
                                    {stats.following.toLocaleString()}
                                </dd>
                            </div>
                            <div className="flex items-baseline gap-2">
                                <dt className="text-sm font-semibold text-muted-foreground">
                                    Visible posts
                                </dt>
                                <dd className="text-xl font-black tracking-tight">
                                    {stats.visiblePosts.toLocaleString()}
                                </dd>
                            </div>
                            <div className="flex items-baseline gap-2">
                                <dt className="text-sm font-semibold text-muted-foreground">
                                    Visible spaces
                                </dt>
                                <dd className="text-xl font-black tracking-tight">
                                    {stats.visibleSpaces.toLocaleString()}
                                </dd>
                            </div>
                        </dl>

                        <nav
                            className="flex gap-6 overflow-x-auto border-t border-border/65"
                            aria-label="Profile sections"
                        >
                            <a
                                href="#overview"
                                className="social-focus border-b-2 border-primary px-1 py-4 text-sm font-extrabold text-primary"
                            >
                                Overview
                            </a>
                            {(highlights.length > 0 || profile.isSelf) && (
                                <a
                                    href="#highlights"
                                    className="social-focus px-1 py-4 text-sm font-extrabold text-muted-foreground hover:text-foreground"
                                >
                                    Highlights
                                </a>
                            )}
                            <a
                                href="#activity"
                                className="social-focus px-1 py-4 text-sm font-extrabold text-muted-foreground hover:text-foreground"
                            >
                                Activity
                            </a>
                            <a
                                href="#spaces"
                                className="social-focus px-1 py-4 text-sm font-extrabold text-muted-foreground hover:text-foreground"
                            >
                                Spaces
                            </a>
                        </nav>
                    </div>
                </section>

                <div
                    id="overview"
                    className="mt-5 grid scroll-mt-24 items-start gap-5 lg:grid-cols-[20rem_minmax(0,1fr)]"
                >
                    <aside className="space-y-5 lg:sticky lg:top-5">
                        <section
                            className="social-card rounded-[1.45rem] p-5"
                            aria-labelledby="profile-about-title"
                        >
                            <p className="social-eyebrow">Profile</p>
                            <h2
                                id="profile-about-title"
                                className="mt-2 text-xl font-black tracking-[-0.03em]"
                            >
                                About {profile.name.split(' ')[0]}
                            </h2>
                            <dl className="mt-5 space-y-4 text-sm">
                                {profile.location && (
                                    <div className="flex items-start gap-3">
                                        <MapPin
                                            className="mt-0.5 size-4 shrink-0 text-primary"
                                            aria-hidden="true"
                                        />
                                        <div>
                                            <dt className="text-xs font-bold text-muted-foreground">
                                                Location
                                            </dt>
                                            <dd className="mt-0.5 font-extrabold">
                                                {profile.location}
                                            </dd>
                                        </div>
                                    </div>
                                )}
                                {profile.websiteUrl && (
                                    <div className="flex items-start gap-3">
                                        <ExternalLink
                                            className="mt-0.5 size-4 shrink-0 text-primary"
                                            aria-hidden="true"
                                        />
                                        <div className="min-w-0">
                                            <dt className="text-xs font-bold text-muted-foreground">
                                                On the web
                                            </dt>
                                            <dd className="mt-0.5 truncate">
                                                <a
                                                    href={profile.websiteUrl}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="social-focus rounded font-extrabold text-primary hover:underline"
                                                >
                                                    {websiteHost(
                                                        profile.websiteUrl,
                                                    )}
                                                </a>
                                            </dd>
                                        </div>
                                    </div>
                                )}
                                {joined && (
                                    <div className="flex items-start gap-3">
                                        <CalendarDays
                                            className="mt-0.5 size-4 shrink-0 text-primary"
                                            aria-hidden="true"
                                        />
                                        <div>
                                            <dt className="text-xs font-bold text-muted-foreground">
                                                Member since
                                            </dt>
                                            <dd className="mt-0.5 font-extrabold">
                                                {joined}
                                            </dd>
                                        </div>
                                    </div>
                                )}
                            </dl>
                            {!profile.location &&
                                !profile.websiteUrl &&
                                !joined && (
                                    <p className="mt-4 text-sm leading-6 text-muted-foreground">
                                        No additional profile details yet.
                                    </p>
                                )}
                        </section>

                        <section
                            id="spaces"
                            className="social-card scroll-mt-24 rounded-[1.45rem] p-4"
                            aria-labelledby="profile-spaces-title"
                        >
                            <div className="flex items-center justify-between gap-3 px-1">
                                <div className="flex items-center gap-2">
                                    <UsersRound
                                        className="size-4 text-primary"
                                        aria-hidden="true"
                                    />
                                    <h2
                                        id="profile-spaces-title"
                                        className="font-extrabold tracking-tight"
                                    >
                                        Spaces
                                    </h2>
                                </div>
                                <span className="text-xs font-bold text-muted-foreground">
                                    Visible to you
                                </span>
                            </div>
                            {spaces.length === 0 ? (
                                <p className="mt-4 px-1 text-sm leading-6 text-muted-foreground">
                                    No public or shared Spaces are visible to
                                    you.
                                </p>
                            ) : (
                                <div className="mt-3 space-y-2">
                                    {spaces.map((space) => (
                                        <Link
                                            key={space.slug}
                                            href={`/spaces/${space.slug}`}
                                            className="social-focus group flex items-center gap-3 rounded-2xl p-2 transition-colors hover:bg-secondary/70"
                                        >
                                            <span className="h-12 w-14 shrink-0 overflow-hidden rounded-xl bg-primary/8">
                                                <SpaceCover seed={space.slug} />
                                            </span>
                                            <span className="min-w-0 flex-1">
                                                <span className="block truncate text-sm font-extrabold">
                                                    {space.name}
                                                </span>
                                                <span className="block text-xs text-muted-foreground">
                                                    {space.memberCount.toLocaleString()}{' '}
                                                    {space.memberCount === 1
                                                        ? 'member'
                                                        : 'members'}
                                                </span>
                                            </span>
                                            <ArrowRight
                                                className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5"
                                                aria-hidden="true"
                                            />
                                        </Link>
                                    ))}
                                </div>
                            )}
                        </section>
                    </aside>

                    <div className="min-w-0 space-y-8">
                        <MemberMilestones stats={stats} self={profile.isSelf} />
                        {(highlights.length > 0 || profile.isSelf) && (
                            <section
                                id="highlights"
                                className="scroll-mt-24"
                                aria-labelledby="profile-highlights-title"
                            >
                                <div className="mb-3 flex items-end justify-between px-1">
                                    <div>
                                        <p className="social-eyebrow">
                                            Profile highlights
                                        </p>
                                        <h2
                                            id="profile-highlights-title"
                                            className="mt-1 text-2xl font-black tracking-[-0.035em]"
                                        >
                                            Start here
                                        </h2>
                                    </div>
                                    <span className="text-xs font-bold text-muted-foreground">
                                        {highlights.length} / 3
                                    </span>
                                </div>

                                {highlights.length === 0 ? (
                                    <div className="social-card rounded-[1.45rem] border-dashed px-6 py-8 sm:flex sm:items-center sm:justify-between sm:gap-6">
                                        <div>
                                            <p className="font-extrabold">
                                                Shape the first impression of
                                                your profile.
                                            </p>
                                            <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
                                                Use the pin action on any of
                                                your recent posts to feature up
                                                to three conversations here.
                                            </p>
                                        </div>
                                        <span className="mt-5 inline-flex size-12 shrink-0 items-center justify-center rounded-2xl bg-primary/9 text-primary sm:mt-0">
                                            <Pin
                                                className="size-5"
                                                aria-hidden="true"
                                            />
                                        </span>
                                    </div>
                                ) : (
                                    <div className="-mx-4 flex snap-x snap-mandatory [scrollbar-width:none] gap-3 overflow-x-auto px-4 pb-2 md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0 md:pb-0 [&::-webkit-scrollbar]:hidden">
                                        {highlights.map((post) => (
                                            <div
                                                key={post.id}
                                                className="w-[82vw] max-w-[22rem] shrink-0 md:w-auto md:max-w-none"
                                            >
                                                <ProfileHighlightCard
                                                    profile={profile}
                                                    post={post}
                                                    limitReached={
                                                        profileHighlightLimitReached
                                                    }
                                                />
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </section>
                        )}

                        <section
                            id="activity"
                            className="scroll-mt-24"
                            aria-labelledby="profile-posts-title"
                        >
                            <div className="mb-3 flex items-end justify-between px-1">
                                <div>
                                    <p className="social-eyebrow">
                                        Recent activity
                                    </p>
                                    <h2
                                        id="profile-posts-title"
                                        className="mt-1 text-2xl font-black tracking-[-0.035em]"
                                    >
                                        Conversations
                                    </h2>
                                </div>
                                <MessageCircle
                                    className="size-5 text-muted-foreground"
                                    aria-hidden="true"
                                />
                            </div>
                            {posts.length === 0 ? (
                                <div className="social-card rounded-[1.45rem] px-6 py-14 text-center">
                                    <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-primary/8 text-primary">
                                        <MessageCircle
                                            className="size-5"
                                            aria-hidden="true"
                                        />
                                    </span>
                                    <p className="mt-4 font-extrabold">
                                        Nothing visible here yet.
                                    </p>
                                    <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
                                        Posts appear only when you can also view
                                        the Space where they were shared.
                                    </p>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {posts.map((post) => (
                                        <article
                                            key={post.id}
                                            className="social-card rounded-[1.45rem] p-4 sm:p-5"
                                        >
                                            <header className="flex items-start gap-3">
                                                <AvatarMark
                                                    name={profile.name}
                                                    className="size-10"
                                                />
                                                <div className="min-w-0 flex-1">
                                                    <p className="truncate text-sm font-extrabold">
                                                        {profile.name}
                                                    </p>
                                                    <div className="flex flex-wrap items-center gap-x-1.5 text-xs font-semibold text-muted-foreground">
                                                        <Link
                                                            href={`/spaces/${post.space.slug}`}
                                                            className="text-primary hover:underline"
                                                        >
                                                            {post.space.name}
                                                        </Link>
                                                        <span aria-hidden="true">
                                                            ·
                                                        </span>
                                                        <Link
                                                            href={post.url}
                                                            className="social-focus rounded-md hover:text-foreground"
                                                        >
                                                            <time
                                                                dateTime={
                                                                    post.publishedAt ??
                                                                    undefined
                                                                }
                                                            >
                                                                {postDate(
                                                                    post.publishedAt,
                                                                )}
                                                            </time>
                                                        </Link>
                                                        {post.editedAt && (
                                                            <>
                                                                <span aria-hidden="true">
                                                                    ·
                                                                </span>
                                                                <span>
                                                                    Edited
                                                                </span>
                                                            </>
                                                        )}
                                                    </div>
                                                </div>
                                                <AuthoredContentMenu
                                                    body={post.body}
                                                    canEdit={post.canEdit}
                                                    canDelete={post.canDelete}
                                                    contentType="post"
                                                    updateUrl={`/posts/${post.id}`}
                                                    deleteUrl={`/posts/${post.id}`}
                                                    maxLength={2000}
                                                    compact
                                                />
                                                {profile.isSelf &&
                                                    post.canManageProfileHighlight && (
                                                        <ProfileHighlightAction
                                                            handle={
                                                                profile.handle
                                                            }
                                                            post={post}
                                                            limitReached={
                                                                profileHighlightLimitReached
                                                            }
                                                            compact
                                                        />
                                                    )}
                                                <PostShareAction
                                                    post={post}
                                                    compact
                                                />
                                            </header>
                                            {post.body !== '' && (
                                                <p className="mt-4 text-[1.01rem] leading-7 whitespace-pre-wrap text-foreground/90">
                                                    <MentionText
                                                        body={post.body}
                                                        mentions={post.mentions}
                                                        topics={post.topics}
                                                    />
                                                </p>
                                            )}
                                            {post.mediaItems.length > 0 && (
                                                <PostGallery
                                                    media={post.mediaItems}
                                                    className="mt-4"
                                                />
                                            )}
                                            {post.video && (
                                                <PostVideo
                                                    video={post.video}
                                                    className="mt-4"
                                                />
                                            )}
                                            <SharedPostPreview
                                                share={post.share}
                                                className="mt-4"
                                            />
                                            <PostPoll
                                                postId={post.id}
                                                poll={post.poll}
                                            />
                                        </article>
                                    ))}
                                </div>
                            )}
                        </section>
                    </div>
                </div>
            </main>
        </>
    );
}

ShowProfile.layout = { breadcrumbs: [{ title: 'People', href: '/people' }] };
