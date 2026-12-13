import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    Bookmark,
    ChevronDown,
    Flag,
    Globe2,
    Hash,
    ImagePlus,
    LockKeyhole,
    MessageCircle,
    Pin,
    Plus,
    Share2,
    Send,
    Star,
    UserRoundCheck,
    UsersRound,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import InputError from '@/components/input-error';
import { AuthoredContentMenu } from '@/components/social/authored-content-menu';
import { AvatarMark } from '@/components/social/avatar-mark';
import { CommentThread } from '@/components/social/comment-thread';
import type { SocialComment } from '@/components/social/comment-thread';
import { CommunitySignal } from '@/components/social/community-signal';
import { FavoriteButton } from '@/components/social/favorite-button';
import { MentionText } from '@/components/social/mention-text';
import type {
    ContentMention,
    ContentTopic,
} from '@/components/social/mention-text';
import { PostGalleryEditor } from '@/components/social/post-gallery-editor';
import type { PendingGalleryImage } from '@/components/social/post-gallery-editor';
import { PostGallery } from '@/components/social/post-image';
import type { PostMedia } from '@/components/social/post-image';
import { PostPoll, PostPollEditor } from '@/components/social/post-poll';
import type {
    PostPollDraft,
    PostPollSummary,
} from '@/components/social/post-poll';
import { PostReactions } from '@/components/social/post-reactions';
import type {
    ReactionSummary,
    ReactionType,
} from '@/components/social/post-reactions';
import {
    PostShareAction,
    SharedPostPreview,
} from '@/components/social/post-share';
import type { SharedPost } from '@/components/social/post-share';
import type { PostVideoData } from '@/components/social/post-video';
import { PostVideo } from '@/components/social/post-video';
import {
    SavedCollectionAssignment,
    SavedLibraryControls,
    SavedLibraryPagination,
} from '@/components/social/saved-collections';
import type { SavedLibrary } from '@/components/social/saved-collections';
import { SpaceCover } from '@/components/social/space-cover';
import { SpaceEventsPreview } from '@/components/social/space-event-card';
import type { SpaceEventSummary } from '@/components/social/space-event-card';
import { Button } from '@/components/ui/button';
import { useClipboard } from '@/hooks/use-clipboard';
import type { Auth } from '@/types';

type Space = {
    name: string;
    slug: string;
    description: string | null;
    visibility: 'public' | 'private' | 'hidden';
    memberCount: number;
    isMember: boolean;
    isOwner: boolean;
    canManage: boolean;
};

export type FeedPost = {
    id: number;
    url: string;
    body: string;
    mentions: ContentMention[];
    topics: ContentTopic[];
    media: PostMedia | null;
    mediaItems: PostMedia[];
    video: PostVideoData | null;
    publishedAt: string | null;
    editedAt: string | null;
    isHighlighted: boolean;
    highlightedAt: string | null;
    canComment: boolean;
    canShare: boolean;
    canReport: boolean;
    canEdit: boolean;
    canDelete: boolean;
    hasReported: boolean;
    isSaved: boolean;
    savedCollectionIds?: number[];
    reactions: ReactionSummary;
    share: SharedPost | null;
    poll: PostPollSummary | null;
    commentsCount: number;
    comments: SocialComment[];
    author: { name: string; handle: string; profileVisible: boolean };
    space: { name: string; slug: string };
};

export type ReportReason = {
    value: string;
    label: string;
};

type FeedTopic = {
    name: string;
    url: string;
    visiblePostCount: number;
};

type FeedProps = {
    spaces: Space[];
    posts: FeedPost[];
    stories?: StorySummary[];
    highlights?: FeedPost[];
    events?: SpaceEventSummary[];
    reportReasons: ReportReason[];
    reactionTypes: ReactionType[];
    selectedSpace: string | null;
    selectedSpaceIsFavorite?: boolean;
    viewMode?: 'feed' | 'saved' | 'following' | 'favorites' | 'topic';
    savedLibrary?: SavedLibrary;
    topic?: FeedTopic;
    status?: string;
};

const timelineTabs = [
    { mode: 'feed', href: '/feed', label: 'Community' },
    { mode: 'following', href: '/following', label: 'Following' },
    { mode: 'favorites', href: '/favorites', label: 'Favorites' },
    { mode: 'my-feeds', href: '/my-feeds', label: 'My feeds' },
] as const;

const sourceTimelines = {
    following: {
        eyebrow: 'People you chose',
        title: 'Following',
        description:
            'Recent posts from people you follow — in chronological order.',
        emptyTitle: 'Your Following feed is ready.',
        emptyDescription:
            'Follow people from their profiles to see their visible posts here.',
        icon: UserRoundCheck,
    },
    favorites: {
        eyebrow: 'Your chosen sources',
        title: 'Favorites',
        description:
            'Recent posts from the people and spaces you marked as favorites, in chronological order.',
        emptyTitle: 'No favorite posts yet.',
        emptyDescription:
            'Select Favorite on a profile or space to see its visible posts here. Only you can see your favorites.',
        icon: Star,
    },
} as const;

type StorySummary = {
    id: number;
    url: string;
    body: string | null;
    background: 'ink' | 'ocean' | 'violet' | 'sunset' | 'mint';
    image: {
        url: string;
        alt: string;
        width: number;
        height: number;
    } | null;
    createdAt: string;
    expiresAt: string;
    canDelete: boolean;
    author: { name: string; handle: string; profileVisible: boolean };
    space: { name: string; slug: string };
};

const publishedLabel = (value: string | null) => {
    if (!value) {
        return 'Draft';
    }

    return new Intl.DateTimeFormat(undefined, {
        dateStyle: 'medium',
        timeStyle: 'short',
    }).format(new Date(value));
};

const FEED_PREVIEW_LENGTH = 280;
const MAX_SPACE_HIGHLIGHTS = 3;

const storyBackgrounds: Record<StorySummary['background'], string> = {
    ink: 'from-slate-950 via-slate-800 to-slate-950',
    ocean: 'from-cyan-500 via-blue-600 to-indigo-800',
    violet: 'from-fuchsia-500 via-violet-600 to-indigo-800',
    sunset: 'from-amber-400 via-orange-500 to-rose-600',
    mint: 'from-emerald-300 via-teal-500 to-cyan-700',
};

function StoryRail({
    stories,
    canCreate,
}: {
    stories: StorySummary[];
    canCreate: boolean;
}) {
    if (!canCreate && stories.length === 0) {
        return null;
    }

    return (
        <section className="mb-4 sm:mb-5" aria-labelledby="stories-title">
            <div className="mb-3 flex items-center justify-between px-1">
                <div>
                    <p className="text-[0.68rem] font-extrabold tracking-[0.16em] text-primary uppercase">
                        Here for 24 hours
                    </p>
                    <h2
                        id="stories-title"
                        className="mt-0.5 text-lg font-extrabold tracking-tight"
                    >
                        Community Stories
                    </h2>
                </div>
                <span className="text-xs font-semibold text-muted-foreground">
                    No viewer tracking
                </span>
            </div>
            <div className="-mx-3 flex snap-x scroll-px-4 [scrollbar-width:none] gap-2.5 overflow-x-auto px-4 pb-1 sm:mx-0 sm:scroll-px-0 sm:px-0 [&::-webkit-scrollbar]:hidden">
                {canCreate && (
                    <Link
                        href="/stories/create"
                        className="social-focus group flex w-[5.25rem] shrink-0 snap-start flex-col items-center"
                    >
                        <span className="flex h-[7.4rem] w-full items-center justify-center rounded-[1.45rem] border border-dashed border-primary/35 bg-primary/[0.055] text-primary transition-colors group-hover:bg-primary/10">
                            <span className="flex size-10 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm">
                                <Plus className="size-5" aria-hidden="true" />
                            </span>
                        </span>
                        <span className="mt-2 max-w-full truncate text-xs font-extrabold">
                            Your Story
                        </span>
                    </Link>
                )}
                {stories.map((story) => (
                    <Link
                        key={story.id}
                        href={story.url}
                        className="social-focus group flex w-[5.25rem] shrink-0 snap-start flex-col items-center"
                    >
                        <span
                            className={`relative h-[7.4rem] w-full overflow-hidden rounded-[1.45rem] bg-gradient-to-br ${storyBackgrounds[story.background]} ring-2 ring-primary/70 ring-offset-2 ring-offset-background`}
                        >
                            {story.image ? (
                                <img
                                    src={story.image.url}
                                    alt=""
                                    className="absolute inset-0 size-full object-cover transition-transform duration-300 group-hover:scale-[1.035]"
                                />
                            ) : (
                                <span className="absolute inset-0 flex items-center px-2.5 text-center text-[0.68rem] leading-4 font-extrabold text-white">
                                    <span className="line-clamp-4 w-full">
                                        {story.body}
                                    </span>
                                </span>
                            )}
                            <span className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-black/55 to-transparent" />
                            <AvatarMark
                                name={story.author.name}
                                className="absolute bottom-2 left-2 size-6 text-[0.55rem] ring-1 ring-white"
                            />
                        </span>
                        <span className="mt-2 max-w-full truncate text-xs font-extrabold">
                            {story.author.name}
                        </span>
                        <span className="max-w-full truncate text-[0.65rem] font-semibold text-muted-foreground">
                            {story.space.name}
                        </span>
                    </Link>
                ))}
            </div>
        </section>
    );
}

function SpacePulse({ spaces }: { spaces: Space[] }) {
    if (spaces.length === 0) {
        return null;
    }

    return (
        <section className="mb-4 sm:mb-5" aria-labelledby="space-pulse-title">
            <div className="mb-3 flex items-end justify-between px-1">
                <div>
                    <p className="text-[0.68rem] font-extrabold tracking-[0.16em] text-primary uppercase">
                        Space pulse
                    </p>
                    <h2
                        id="space-pulse-title"
                        className="mt-0.5 text-lg font-extrabold tracking-tight"
                    >
                        Drop into your circles
                    </h2>
                </div>
                <Link
                    href="/spaces"
                    className="social-focus rounded-full px-2 py-1 text-xs font-bold text-primary hover:bg-primary/8"
                >
                    Explore all
                </Link>
            </div>
            <div className="-mx-3 flex snap-x scroll-px-4 [scrollbar-width:none] gap-2.5 overflow-x-auto px-4 pb-1 sm:mx-0 sm:scroll-px-0 sm:px-0 [&::-webkit-scrollbar]:hidden">
                {spaces.slice(0, 8).map((space) => (
                    <Link
                        key={space.slug}
                        href={`/spaces/${space.slug}`}
                        className="social-card social-card-interactive social-focus group flex w-40 shrink-0 snap-start flex-col overflow-hidden rounded-[1.25rem] sm:w-44"
                    >
                        <div className="relative h-[4.75rem] shrink-0 overflow-hidden bg-secondary/70">
                            <SpaceCover
                                seed={space.slug}
                                className="absolute inset-0 transition-transform duration-300 group-hover:scale-[1.025]"
                            />
                        </div>
                        <div className="flex min-h-[4.5rem] flex-col px-3.5 py-3">
                            <span className="line-clamp-2 text-sm leading-5 font-extrabold tracking-[-0.01em]">
                                {space.name}
                            </span>
                            <span className="mt-1.5 text-[0.68rem] leading-4 font-semibold text-muted-foreground">
                                {space.memberCount.toLocaleString()}{' '}
                                {space.memberCount === 1 ? 'member' : 'members'}
                            </span>
                        </div>
                    </Link>
                ))}
            </div>
        </section>
    );
}

function Composer({ spaces }: { spaces: Space[] }) {
    const { auth } = usePage<{ auth: Auth }>().props;
    const [pendingMedia, setPendingMedia] = useState<PendingGalleryImage[]>([]);
    const previewUrls = useRef(new Set<string>());
    const { data, setData, post, processing, errors, reset } = useForm<{
        body: string;
        space: string;
        images: File[];
        image_alts: string[];
        poll_question: string;
        poll_options: string[];
        poll_duration: string;
    }>({
        body: '',
        space: spaces[0]?.slug ?? '',
        images: [],
        image_alts: [],
        poll_question: '',
        poll_options: [],
        poll_duration: '',
    });

    useEffect(
        () => () => {
            previewUrls.current.forEach((url) => URL.revokeObjectURL(url));
            previewUrls.current.clear();
        },
        [],
    );

    const syncPendingMedia = (items: PendingGalleryImage[]) => {
        setPendingMedia(items);
        setData(
            'images',
            items.map((item) => item.file),
        );
        setData(
            'image_alts',
            items.map((item) => item.alt),
        );
    };

    const addFiles = (files: File[]) => {
        const additions = files
            .slice(0, Math.max(0, 4 - pendingMedia.length))
            .map((file, index) => {
                const url = URL.createObjectURL(file);
                previewUrls.current.add(url);

                return {
                    key:
                        typeof crypto.randomUUID === 'function'
                            ? crypto.randomUUID()
                            : `${file.name}-${file.lastModified}-${index}`,
                    file,
                    url,
                    alt: '',
                };
            });

        if (additions.length > 0) {
            syncPendingMedia([...pendingMedia, ...additions]);
        }
    };

    const updatePendingAlt = (key: string, alt: string) => {
        syncPendingMedia(
            pendingMedia.map((item) =>
                item.key === key ? { ...item, alt } : item,
            ),
        );
    };

    const removePending = (key: string) => {
        const removed = pendingMedia.find((item) => item.key === key);

        if (removed) {
            URL.revokeObjectURL(removed.url);
            previewUrls.current.delete(removed.url);
        }

        syncPendingMedia(pendingMedia.filter((item) => item.key !== key));
    };

    const publish = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (!data.space) {
            return;
        }

        post(`/spaces/${encodeURIComponent(data.space)}/posts`, {
            preserveScroll: true,
            forceFormData: true,
            onSuccess: () => {
                pendingMedia.forEach((item) => URL.revokeObjectURL(item.url));
                previewUrls.current.clear();
                setPendingMedia([]);
                reset(
                    'body',
                    'images',
                    'image_alts',
                    'poll_question',
                    'poll_options',
                    'poll_duration',
                );
            },
        });
    };

    const galleryErrors = errors as Record<string, string>;
    const imageError = Object.entries(galleryErrors).find(
        ([key]) => key === 'image' || key.startsWith('images'),
    )?.[1];
    const altError = Object.entries(galleryErrors).find(([key]) =>
        key.startsWith('image_alts'),
    )?.[1];
    const poll =
        data.poll_question !== '' ||
        data.poll_options.length > 0 ||
        data.poll_duration !== ''
            ? {
                  question: data.poll_question,
                  options: data.poll_options,
                  duration: data.poll_duration,
              }
            : null;
    const updatePoll = (value: PostPollDraft | null) => {
        setData('poll_question', value?.question ?? '');
        setData('poll_options', value?.options ?? []);
        setData('poll_duration', value?.duration ?? '');
    };

    if (spaces.length === 0) {
        return null;
    }

    return (
        <form
            id="compose"
            onSubmit={publish}
            className="social-card scroll-mt-24 overflow-hidden rounded-[1.35rem] transition-[border-color,box-shadow] focus-within:border-primary/25 focus-within:shadow-[0_1px_2px_rgba(15,23,42,0.03),0_20px_42px_-30px_rgba(37,99,235,0.24)]"
        >
            <div className="flex items-center gap-3 px-4 pt-4 sm:px-5 sm:pt-5">
                <AvatarMark name={auth.user.name} className="size-11" />
                <div className="min-w-0 flex-1">
                    <p className="text-sm font-black tracking-[-0.015em]">
                        Share an update
                    </p>
                    <div className="mt-0.5 flex min-w-0 items-center gap-1.5 text-xs font-medium text-muted-foreground">
                        <span className="shrink-0">Posting to</span>
                        {spaces.length > 1 ? (
                            <label className="relative -my-2 flex min-h-11 min-w-0 items-center">
                                <span className="sr-only">Choose a space</span>
                                <select
                                    value={data.space}
                                    onChange={(event) =>
                                        setData('space', event.target.value)
                                    }
                                    className="social-focus h-8 max-w-44 appearance-none rounded-lg bg-secondary/65 py-1 pr-7 pl-2 text-xs font-extrabold text-foreground"
                                >
                                    {spaces.map((space) => (
                                        <option
                                            key={space.slug}
                                            value={space.slug}
                                        >
                                            {space.name}
                                        </option>
                                    ))}
                                </select>
                                <ChevronDown
                                    className="pointer-events-none absolute top-1/2 right-2 size-3.5 -translate-y-1/2 text-muted-foreground"
                                    aria-hidden="true"
                                />
                            </label>
                        ) : (
                            <span className="truncate font-extrabold text-foreground">
                                {spaces[0]?.name}
                            </span>
                        )}
                    </div>
                </div>
            </div>
            <div className="px-4 pt-1 sm:px-5">
                <textarea
                    name="body"
                    value={data.body}
                    onChange={(event) => setData('body', event.target.value)}
                    maxLength={2000}
                    rows={4}
                    placeholder="What is worth sharing today?"
                    className="min-h-28 w-full resize-y bg-transparent px-0 py-4 text-[1.02rem] leading-7 outline-none placeholder:text-muted-foreground/70"
                />
                <InputError className="pb-3" message={errors.body} />
            </div>
            <PostGalleryEditor
                existing={[]}
                pending={pendingMedia}
                onFiles={addFiles}
                onExistingAlt={() => undefined}
                onPendingAlt={updatePendingAlt}
                onRemoveExisting={() => undefined}
                onRemovePending={removePending}
                imageError={imageError}
                altError={altError}
                compact
            />
            <PostPollEditor
                value={poll}
                onChange={updatePoll}
                errors={galleryErrors}
                compact
            />
            <div className="flex items-center justify-between gap-3 border-t border-border/65 bg-secondary/28 px-4 py-3 sm:px-5">
                <div className="flex min-w-0 items-center gap-2">
                    <span className="truncate text-xs font-semibold text-muted-foreground">
                        {data.body.length.toLocaleString()} / 2,000
                    </span>
                    {pendingMedia.length > 0 && (
                        <span className="hidden text-xs font-semibold text-muted-foreground sm:inline">
                            · {pendingMedia.length} images
                        </span>
                    )}
                </div>
                <Button
                    type="submit"
                    disabled={
                        processing ||
                        (data.body.trim() === '' && poll === null) ||
                        pendingMedia.some((item) => item.alt.trim() === '')
                    }
                    className="h-11 rounded-xl px-5"
                >
                    <Send className="size-4" aria-hidden="true" />
                    Publish
                </Button>
            </div>
        </form>
    );
}

function MobileComposerLauncher({ spaces }: { spaces: Space[] }) {
    const { auth, draftSummary } = usePage<{
        auth: Auth;
        draftSummary: { count: number };
    }>().props;
    const selectedSpace = spaces[0]?.slug;
    const composeUrl = selectedSpace
        ? `/compose?space=${encodeURIComponent(selectedSpace)}`
        : '/compose';

    return (
        <div className="social-card overflow-hidden rounded-[1.35rem] sm:hidden">
            <Link
                href={composeUrl}
                className="social-focus flex min-h-20 items-center gap-3 px-4 py-4"
            >
                <AvatarMark name={auth.user.name} className="size-11" />
                <span className="flex min-h-12 min-w-0 flex-1 items-center rounded-full bg-secondary/70 px-4 text-sm font-semibold text-muted-foreground">
                    Share something with your community
                </span>
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full text-primary">
                    <ImagePlus className="size-5" aria-hidden="true" />
                </span>
            </Link>
            <div className="flex items-center justify-between gap-3 border-t border-border/65 bg-secondary/25 px-4 py-2.5">
                <span className="text-xs font-semibold text-muted-foreground">
                    Opens a focused, full-screen composer
                </span>
                <Link
                    href="/drafts"
                    className="social-focus rounded-full px-2.5 py-1.5 text-xs font-extrabold text-primary hover:bg-primary/8"
                >
                    {draftSummary.count > 0
                        ? `${draftSummary.count} ${draftSummary.count === 1 ? 'draft' : 'drafts'}`
                        : 'Drafts'}
                </Link>
            </div>
        </div>
    );
}

function SpaceHighlights({
    posts,
    canManage,
}: {
    posts: FeedPost[];
    canManage: boolean;
}) {
    if (posts.length === 0) {
        return canManage ? (
            <section
                className="social-card mb-4 flex items-start gap-3 rounded-[1.35rem] border-dashed p-4 sm:mb-5 sm:p-5"
                aria-labelledby="space-highlights-title"
            >
                <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                    <Pin className="size-5" aria-hidden="true" />
                </span>
                <div>
                    <h2
                        id="space-highlights-title"
                        className="font-extrabold tracking-tight"
                    >
                        Set the starting point
                    </h2>
                    <p className="mt-1 text-sm leading-6 text-muted-foreground">
                        Highlight up to three useful posts using the pin
                        controls in the timeline below.
                    </p>
                </div>
            </section>
        ) : null;
    }

    return (
        <section
            className="mb-4 sm:mb-5"
            aria-labelledby="space-highlights-title"
        >
            <div className="mb-3 flex items-end justify-between px-1">
                <div>
                    <p className="text-[0.68rem] font-extrabold tracking-[0.16em] text-primary uppercase">
                        Curated by the Space team
                    </p>
                    <h2
                        id="space-highlights-title"
                        className="mt-0.5 text-xl font-black tracking-[-0.025em]"
                    >
                        Start here
                    </h2>
                </div>
                <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-extrabold text-muted-foreground">
                    {posts.length} / {MAX_SPACE_HIGHLIGHTS}
                </span>
            </div>
            <div className="-mx-3 flex snap-x scroll-px-4 [scrollbar-width:none] gap-3 overflow-x-auto px-4 pb-1 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 [&::-webkit-scrollbar]:hidden">
                {posts.map((post, index) => (
                    <Link
                        key={post.id}
                        href={post.url}
                        className="social-card social-card-interactive social-focus group flex w-[82vw] max-w-[21rem] shrink-0 snap-start flex-col overflow-hidden rounded-[1.35rem] sm:w-auto"
                    >
                        {post.media ? (
                            <div className="relative h-32 overflow-hidden bg-secondary">
                                <img
                                    src={post.media.url}
                                    alt={post.media.alt}
                                    width={post.media.width}
                                    height={post.media.height}
                                    loading="lazy"
                                    decoding="async"
                                    className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.025]"
                                />
                                <span className="absolute top-3 left-3 inline-flex min-h-8 items-center gap-1.5 rounded-full bg-card/92 px-2.5 text-[0.68rem] font-extrabold text-foreground shadow-sm backdrop-blur">
                                    <Pin
                                        className="size-3.5 text-primary"
                                        aria-hidden="true"
                                    />
                                    Highlight {index + 1}
                                </span>
                            </div>
                        ) : (
                            <div className="flex h-20 items-center justify-between border-b border-border/60 bg-secondary/38 px-4">
                                <span className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                    <Pin
                                        className="size-4"
                                        aria-hidden="true"
                                    />
                                </span>
                                <span className="text-2xl font-black tracking-[-0.06em] text-muted-foreground/45">
                                    0{index + 1}
                                </span>
                            </div>
                        )}
                        <div className="flex min-h-36 flex-1 flex-col p-4">
                            <p className="line-clamp-3 text-sm leading-6 font-bold tracking-[-0.01em]">
                                {post.body}
                            </p>
                            <div className="mt-auto flex items-end justify-between gap-3 pt-4 text-xs font-semibold text-muted-foreground">
                                <span className="truncate">
                                    {post.author.name}
                                </span>
                                <span className="shrink-0">
                                    {post.commentsCount.toLocaleString()}{' '}
                                    {post.commentsCount === 1
                                        ? 'reply'
                                        : 'replies'}
                                </span>
                            </div>
                        </div>
                    </Link>
                ))}
            </div>
        </section>
    );
}

export function PostCard({
    item,
    reportReasons,
    reactionTypes,
    savedLibrary,
    highlightControls,
}: {
    item: FeedPost;
    reportReasons: ReportReason[];
    reactionTypes: ReactionType[];
    savedLibrary?: SavedLibrary;
    highlightControls?: {
        spaceSlug: string;
        limitReached: boolean;
    } | null;
}) {
    const [reporting, setReporting] = useState(false);
    const [copyFeedback, setCopyFeedback] = useState(false);
    const [copyTimer, setCopyTimer] = useState<number | null>(null);
    const [saving, setSaving] = useState(false);
    const [highlighting, setHighlighting] = useState(false);
    const [, copy] = useClipboard();
    const { data, setData, post, processing, errors, reset } = useForm({
        reason: '',
        details: '',
    });
    const hasLongBody = item.body.length > FEED_PREVIEW_LENGTH;
    const [expanded, setExpanded] = useState(false);
    const previewBody =
        hasLongBody && !expanded
            ? `${item.body.slice(0, FEED_PREVIEW_LENGTH)}…`
            : item.body;

    const submitReport = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        post(`/posts/${item.id}/reports`, {
            preserveScroll: true,
            onSuccess: () => {
                reset();
                setReporting(false);
            },
        });
    };

    const handleCopy = async () => {
        const copied = await copy(item.url);

        if (!copied) {
            setCopyFeedback(false);

            return;
        }

        if (copyTimer !== null) {
            window.clearTimeout(copyTimer);
        }

        setCopyFeedback(true);
        const timer = window.setTimeout(() => setCopyFeedback(false), 2000);
        setCopyTimer(timer);
    };

    const toggleSaved = () => {
        const url = `/posts/${item.id}/save`;
        const options = {
            preserveScroll: true,
            onStart: () => setSaving(true),
            onFinish: () => setSaving(false),
        };

        if (item.isSaved) {
            router.delete(url, options);

            return;
        }

        router.put(url, {}, options);
    };

    const toggleHighlight = () => {
        if (!highlightControls) {
            return;
        }

        const url = `/spaces/${encodeURIComponent(highlightControls.spaceSlug)}/posts/${item.id}/highlight`;
        const options = {
            preserveScroll: true,
            onStart: () => setHighlighting(true),
            onFinish: () => setHighlighting(false),
        };

        if (item.isHighlighted) {
            router.delete(url, options);

            return;
        }

        router.put(url, {}, options);
    };

    return (
        <article className="social-card rounded-[1.35rem] p-4 sm:p-5">
            <header className="flex flex-wrap items-start gap-3">
                <AvatarMark name={item.author.name} className="size-11" />
                <div className="min-w-0 flex-1">
                    <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5">
                        {item.author.profileVisible ? (
                            <Link
                                href={`/people/${item.author.handle}`}
                                className="truncate font-extrabold tracking-tight hover:underline"
                            >
                                {item.author.name}
                            </Link>
                        ) : (
                            <span className="truncate font-extrabold tracking-tight">
                                {item.author.name}
                            </span>
                        )}
                        <span
                            aria-hidden="true"
                            className="text-muted-foreground"
                        >
                            ·
                        </span>
                        <Link
                            href={`/spaces/${item.space.slug}`}
                            className="truncate text-sm font-bold text-primary hover:underline"
                        >
                            {item.space.name}
                        </Link>
                    </div>
                    <Link
                        href={item.url}
                        className="social-focus inline-flex rounded-md text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
                    >
                        <time dateTime={item.publishedAt ?? undefined}>
                            {publishedLabel(item.publishedAt)}
                        </time>
                        {item.editedAt && (
                            <span className="ml-1.5" aria-label="Edited post">
                                · Edited
                            </span>
                        )}
                        {item.isHighlighted && (
                            <span className="ml-1.5 inline-flex items-center gap-1 font-extrabold text-primary">
                                ·
                                <Pin className="size-3" aria-hidden="true" />
                                Highlighted
                            </span>
                        )}
                    </Link>
                </div>
                <div className="flex w-full flex-wrap items-center gap-1 border-t border-border/60 pt-2 sm:w-auto sm:shrink-0 sm:gap-2 sm:border-0 sm:pt-0">
                    <AuthoredContentMenu
                        body={item.body}
                        canEdit={item.canEdit}
                        canDelete={item.canDelete}
                        contentType="post"
                        updateUrl={`/posts/${item.id}`}
                        deleteUrl={`/posts/${item.id}`}
                        maxLength={2000}
                    />
                    {highlightControls && (
                        <button
                            type="button"
                            onClick={toggleHighlight}
                            disabled={
                                highlighting ||
                                (!item.isHighlighted &&
                                    highlightControls.limitReached)
                            }
                            aria-pressed={item.isHighlighted}
                            aria-label={
                                item.isHighlighted
                                    ? 'Remove from Space highlights'
                                    : 'Add to Space highlights'
                            }
                            title={
                                !item.isHighlighted &&
                                highlightControls.limitReached
                                    ? 'Remove a current highlight before adding another.'
                                    : item.isHighlighted
                                      ? 'Remove from Space highlights'
                                      : 'Add to Space highlights'
                            }
                            className={`social-focus inline-flex size-11 shrink-0 items-center justify-center rounded-xl text-xs font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-45 ${
                                item.isHighlighted
                                    ? 'bg-primary/10 text-primary hover:bg-primary/15'
                                    : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
                            }`}
                        >
                            <Pin
                                className={`size-3.5 ${item.isHighlighted ? 'fill-current' : ''}`}
                                aria-hidden="true"
                            />
                            <span className="sr-only">
                                {item.isHighlighted
                                    ? 'Remove from Space highlights'
                                    : 'Add to Space highlights'}
                            </span>
                        </button>
                    )}
                    <button
                        type="button"
                        onClick={toggleSaved}
                        disabled={saving}
                        aria-pressed={item.isSaved}
                        className={`social-focus inline-flex min-h-9 items-center gap-1.5 rounded-xl px-3 text-xs font-bold transition-colors disabled:opacity-60 ${
                            item.isSaved
                                ? 'bg-primary/10 text-primary hover:bg-primary/15'
                                : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
                        }`}
                    >
                        <Bookmark
                            className={`size-3.5 ${item.isSaved ? 'fill-current' : ''}`}
                            aria-hidden="true"
                        />
                        {item.isSaved ? 'Saved' : 'Save'}
                    </button>
                    {item.isSaved && savedLibrary && (
                        <SavedCollectionAssignment
                            library={savedLibrary}
                            postId={item.id}
                            selectedIds={item.savedCollectionIds ?? []}
                        />
                    )}
                    <button
                        type="button"
                        onClick={handleCopy}
                        aria-label="Copy post link"
                        className="social-focus inline-flex min-h-9 items-center gap-1.5 rounded-xl px-3 text-xs font-bold text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                    >
                        <Share2 className="size-3.5" aria-hidden="true" />
                        {copyFeedback ? 'Copied' : 'Copy link'}
                    </button>
                    <PostShareAction post={item} />
                    <Link
                        href={`${item.url}#conversation`}
                        className="social-focus inline-flex min-h-9 items-center gap-1.5 rounded-xl px-3 text-xs font-bold text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                    >
                        <MessageCircle
                            className="size-3.5"
                            aria-hidden="true"
                        />
                        {item.commentsCount > 0
                            ? `${item.commentsCount.toLocaleString()} ${item.commentsCount === 1 ? 'comment' : 'comments'}`
                            : 'Start conversation'}
                    </Link>
                    {item.hasReported ? (
                        <span className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-xl bg-secondary px-3 text-xs font-bold text-muted-foreground">
                            <Flag className="size-3.5" aria-hidden="true" />
                            Reported
                        </span>
                    ) : (
                        item.canReport && (
                            <button
                                type="button"
                                onClick={() => setReporting((open) => !open)}
                                aria-expanded={reporting}
                                className="social-focus inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-xl px-3 text-xs font-bold text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                            >
                                <Flag className="size-3.5" aria-hidden="true" />
                                Report
                            </button>
                        )
                    )}
                </div>
            </header>
            {item.body !== '' && (
                <p className="mt-4 text-[1.01rem] leading-7 whitespace-pre-wrap text-foreground/92 sm:text-[1.04rem] sm:leading-8">
                    <MentionText
                        body={previewBody}
                        mentions={item.mentions}
                        topics={item.topics}
                    />
                </p>
            )}
            {hasLongBody && (
                <button
                    type="button"
                    className="social-focus mt-2 inline-flex min-h-9 items-center rounded-lg px-3 text-xs font-bold text-muted-foreground transition-colors hover:bg-secondary/70"
                    onClick={() => setExpanded((open) => !open)}
                    aria-expanded={expanded}
                >
                    {expanded ? 'Show less' : 'Read more'}
                </button>
            )}
            {item.mediaItems.length > 0 && (
                <PostGallery media={item.mediaItems} className="mt-4" />
            )}
            {item.video && <PostVideo video={item.video} className="mt-4" />}
            <SharedPostPreview share={item.share} className="mt-4" />
            <PostPoll postId={item.id} poll={item.poll} />
            <PostReactions
                postId={item.id}
                reactions={item.reactions}
                reactionTypes={reactionTypes}
            />
            {reporting && (
                <form
                    onSubmit={submitReport}
                    className="mt-5 border-t pt-4"
                    aria-label="Report this post"
                >
                    <div className="flex flex-wrap items-end gap-3">
                        <label className="min-w-48 flex-1 text-sm font-bold">
                            What is the concern?
                            <select
                                value={data.reason}
                                onChange={(event) =>
                                    setData('reason', event.target.value)
                                }
                                required
                                className="social-inset social-focus mt-2 h-11 w-full px-3 text-sm font-semibold"
                            >
                                <option value="">Choose a reason</option>
                                {reportReasons.map((reason) => (
                                    <option
                                        key={reason.value}
                                        value={reason.value}
                                    >
                                        {reason.label}
                                    </option>
                                ))}
                            </select>
                        </label>
                        <p className="max-w-xs text-xs leading-5 text-muted-foreground">
                            Reports are private and visible only to Space
                            moderators.
                        </p>
                    </div>
                    <InputError className="mt-2" message={errors.reason} />
                    <label className="mt-3 block text-sm font-bold">
                        Details{' '}
                        <span className="font-medium text-muted-foreground">
                            {data.reason === 'other'
                                ? '(required)'
                                : '(optional)'}
                        </span>
                        <textarea
                            value={data.details}
                            onChange={(event) =>
                                setData('details', event.target.value)
                            }
                            required={data.reason === 'other'}
                            maxLength={750}
                            rows={3}
                            placeholder="Give moderators enough context to make a fair decision."
                            className="social-inset social-focus mt-2 w-full resize-y px-3.5 py-3 text-sm leading-6"
                        />
                    </label>
                    <InputError className="mt-2" message={errors.details} />
                    <div className="mt-3 flex flex-wrap justify-end gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => {
                                reset();
                                setReporting(false);
                            }}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            disabled={processing || data.reason === ''}
                        >
                            <Flag className="size-4" aria-hidden="true" />
                            Send report
                        </Button>
                    </div>
                </form>
            )}
            <CommentThread
                postId={item.id}
                postUrl={item.url}
                comments={item.comments}
                commentsCount={item.commentsCount}
                canComment={item.canComment}
                reportReasons={reportReasons}
            />
        </article>
    );
}

function FeedRail({
    spaces,
    selectedSpace,
}: {
    spaces: Space[];
    selectedSpace: string | null;
}) {
    return (
        <aside
            className="hidden space-y-4 xl:sticky xl:top-6 xl:block xl:self-start"
            aria-label="Community context"
        >
            <div className="social-card rounded-[1.35rem] p-4">
                <div className="flex items-center justify-between px-1">
                    <h2 className="font-extrabold tracking-tight">
                        Your spaces
                    </h2>
                    <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-extrabold">
                        {spaces.length}
                    </span>
                </div>
                <div className="mt-3 space-y-1.5">
                    {spaces.map((space) => (
                        <Link
                            key={space.slug}
                            href={`/spaces/${space.slug}`}
                            className={`social-focus flex items-center gap-3 rounded-2xl p-2.5 transition-colors ${selectedSpace === space.slug ? 'bg-primary/8' : 'hover:bg-secondary'}`}
                        >
                            <span className="h-10 w-12 shrink-0 overflow-hidden rounded-xl bg-primary/8">
                                <SpaceCover seed={space.slug} />
                            </span>
                            <span className="min-w-0 flex-1">
                                <span className="block truncate text-sm font-extrabold">
                                    {space.name}
                                </span>
                                <span className="block text-xs font-medium text-muted-foreground">
                                    {space.memberCount.toLocaleString()} members
                                </span>
                            </span>
                            {space.visibility === 'public' ? (
                                <Globe2
                                    className="size-3.5 text-muted-foreground"
                                    aria-label="Public space"
                                />
                            ) : (
                                <LockKeyhole
                                    className="size-3.5 text-muted-foreground"
                                    aria-label={`${space.visibility} space`}
                                />
                            )}
                        </Link>
                    ))}
                </div>
                <Link
                    href="/spaces"
                    className="social-focus mt-3 flex min-h-10 items-center justify-center gap-2 rounded-xl bg-secondary/55 px-3 py-2 text-sm font-extrabold text-primary transition-colors hover:bg-primary/10"
                >
                    Discover more{' '}
                    <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
            </div>

            <div className="social-card overflow-hidden rounded-[1.35rem] border-foreground bg-foreground p-5 text-background">
                <CommunitySignal className="text-mint" />
                <p className="mt-5 text-[0.68rem] font-extrabold tracking-[0.14em] text-mint uppercase">
                    Open by design
                </p>
                <p className="mt-2 text-xl font-black tracking-[-0.03em]">
                    The feed follows time, not attention.
                </p>
                <p className="mt-3 text-sm leading-6 text-background/65">
                    Communities keep control of their conversations, members,
                    and pace.
                </p>
            </div>
        </aside>
    );
}

function TopicHeader({ topic }: { topic: FeedTopic }) {
    return (
        <header className="social-card relative mb-5 overflow-hidden rounded-[1.55rem] border-foreground bg-foreground px-5 py-6 text-background sm:px-7 sm:py-8">
            <div
                className="pointer-events-none absolute -top-16 -right-10 size-48 rounded-full border-[2.25rem] border-white/[0.045]"
                aria-hidden="true"
            />
            <div className="relative flex items-start gap-4">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-mint text-ink shadow-[0_14px_28px_-18px_rgba(0,0,0,.8)] sm:size-14">
                    <Hash
                        className="size-6 sm:size-7"
                        strokeWidth={2.5}
                        aria-hidden="true"
                    />
                </span>
                <div className="min-w-0 flex-1">
                    <p className="text-[0.68rem] font-extrabold tracking-[0.15em] text-mint uppercase">
                        Topic trail
                    </p>
                    <h1 className="mt-1 text-3xl leading-none font-black tracking-[-0.055em] break-words sm:text-[2.65rem]">
                        #{topic.name}
                    </h1>
                    <p className="mt-3 max-w-xl text-sm leading-6 text-background/67">
                        {topic.visiblePostCount.toLocaleString()} visible{' '}
                        {topic.visiblePostCount === 1
                            ? 'conversation'
                            : 'conversations'}
                        , filtered for your current access and ordered by time.
                    </p>
                    <div className="mt-4 flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-white/[0.08] px-3 py-1.5 text-[0.68rem] font-extrabold text-background/80">
                            Chronological
                        </span>
                        <span className="rounded-full bg-white/[0.08] px-3 py-1.5 text-[0.68rem] font-extrabold text-background/80">
                            Access-aware
                        </span>
                        <Link
                            href="/search"
                            className="social-focus inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 text-xs font-extrabold text-mint transition-colors hover:bg-white/[0.07]"
                        >
                            Find another topic
                            <ArrowRight
                                className="size-3.5"
                                aria-hidden="true"
                            />
                        </Link>
                    </div>
                </div>
            </div>
        </header>
    );
}

export default function Feed({
    spaces,
    posts,
    stories = [],
    highlights = [],
    events = [],
    reportReasons,
    reactionTypes,
    selectedSpace,
    selectedSpaceIsFavorite = false,
    viewMode = 'feed',
    savedLibrary,
    topic,
    status,
}: FeedProps) {
    const { spaceWelcome } = usePage().flash;
    const savedView = viewMode === 'saved';
    const followingView = viewMode === 'following';
    const favoritesView = viewMode === 'favorites';
    const sourceTimeline =
        followingView || favoritesView ? sourceTimelines[viewMode] : null;
    const SourceIcon = sourceTimeline?.icon;
    const topicView = viewMode === 'topic' && topic !== undefined;
    const selected = spaces.find((space) => space.slug === selectedSpace);
    const postingSpaces = selected
        ? selected.isMember
            ? [selected]
            : []
        : spaces.filter((space) => space.isMember);

    const joinSelected = () =>
        selected &&
        router.post(`/spaces/${encodeURIComponent(selected.slug)}/membership`);
    const leaveSelected = () =>
        selected &&
        router.delete(
            `/spaces/${encodeURIComponent(selected.slug)}/membership`,
        );

    return (
        <>
            <Head
                title={
                    savedView
                        ? 'Saved posts'
                        : topicView
                          ? `#${topic.name}`
                          : (sourceTimeline?.title ?? selected?.name ?? 'Home')
                }
            />
            <main className="social-page">
                <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,44rem)_20rem] xl:justify-center">
                    <div className="min-w-0">
                        {topicView ? (
                            <TopicHeader topic={topic} />
                        ) : (
                            <header className="mb-4 px-1 sm:mb-5">
                                <div className="flex flex-wrap items-end justify-between gap-3">
                                    <div>
                                        <div className="flex items-center gap-2 text-xs font-extrabold tracking-[0.12em] text-primary uppercase">
                                            <CommunitySignal />
                                            {savedView
                                                ? 'Your private library'
                                                : (sourceTimeline?.eyebrow ??
                                                  (selected
                                                      ? 'Inside this space'
                                                      : 'Your social home'))}
                                        </div>
                                        <h1 className="mt-1 text-2xl font-black tracking-[-0.035em] sm:text-[2rem]">
                                            {savedView
                                                ? 'Saved posts'
                                                : (sourceTimeline?.title ??
                                                  selected?.name ??
                                                  'Good to see you.')}
                                        </h1>
                                        <p className="mt-1 max-w-xl text-sm leading-6 text-muted-foreground">
                                            {savedView
                                                ? 'A private reading list of posts you want to revisit. Group them into collections when you’re ready.'
                                                : (sourceTimeline?.description ??
                                                  selected?.description ??
                                                  'Fresh conversations from the communities you chose — always chronological.')}
                                        </p>
                                    </div>
                                    {selected && !savedView && (
                                        <div className="flex flex-wrap items-center gap-2">
                                            <FavoriteButton
                                                endpoint={`/spaces/${encodeURIComponent(selected.slug)}/favorite`}
                                                isFavorite={
                                                    selectedSpaceIsFavorite
                                                }
                                            />
                                            {selected.canManage && (
                                                <Button
                                                    asChild
                                                    variant="outline"
                                                >
                                                    <Link
                                                        href={`/spaces/${selected.slug}/manage`}
                                                    >
                                                        Manage
                                                    </Link>
                                                </Button>
                                            )}
                                            {!selected.isMember &&
                                                selected.visibility ===
                                                    'public' && (
                                                    <Button
                                                        onClick={joinSelected}
                                                    >
                                                        Join space
                                                    </Button>
                                                )}
                                            {selected.isMember &&
                                                !selected.isOwner && (
                                                    <Button
                                                        onClick={leaveSelected}
                                                        variant="outline"
                                                    >
                                                        Leave
                                                    </Button>
                                                )}
                                            <Link
                                                href="/feed"
                                                className="social-focus rounded-xl px-3 py-2 text-sm font-bold text-primary transition-colors hover:bg-primary/8"
                                            >
                                                Full feed
                                            </Link>
                                        </div>
                                    )}
                                </div>
                            </header>
                        )}

                        {savedView && savedLibrary && (
                            <SavedLibraryControls {...savedLibrary} />
                        )}

                        {!selected && !savedView && !topicView && (
                            <nav
                                className="mb-4 flex w-fit max-w-full flex-wrap rounded-2xl bg-secondary/70 p-1 sm:rounded-full"
                                aria-label="Choose timeline"
                            >
                                {timelineTabs.map(({ mode, href, label }) => (
                                    <Link
                                        key={mode}
                                        href={href}
                                        aria-current={
                                            viewMode === mode
                                                ? 'page'
                                                : undefined
                                        }
                                        className={`social-focus flex min-h-11 items-center rounded-full px-3 text-sm font-extrabold transition-colors sm:px-4 ${
                                            viewMode === mode
                                                ? 'bg-card text-foreground shadow-sm'
                                                : 'text-muted-foreground hover:text-foreground'
                                        }`}
                                    >
                                        {label}
                                    </Link>
                                ))}
                            </nav>
                        )}

                        {!selected &&
                            !savedView &&
                            !sourceTimeline &&
                            !topicView && (
                                <SpacePulse
                                    spaces={spaces.filter(
                                        (space) => space.isMember,
                                    )}
                                />
                            )}
                        {!savedView && !sourceTimeline && !topicView && (
                            <StoryRail
                                stories={stories}
                                canCreate={postingSpaces.length > 0}
                            />
                        )}
                        {selected && spaceWelcome && (
                            <section
                                aria-labelledby="space-welcome-title"
                                className="social-card mb-4 flex flex-col items-start gap-4 rounded-[1.35rem] border-primary/20 bg-primary/8 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
                            >
                                <div className="min-w-0">
                                    <h2
                                        id="space-welcome-title"
                                        className="text-lg font-extrabold break-words"
                                    >
                                        Welcome to {selected.name}
                                    </h2>
                                    <p className="mt-1 text-sm leading-6 text-muted-foreground">
                                        {spaceWelcome.action === 'highlight'
                                            ? 'Get to know the Space through a post highlighted by its team.'
                                            : 'Introduce yourself when you’re ready, or explore the Space below.'}
                                    </p>
                                </div>
                                <Button asChild className="w-full sm:w-auto">
                                    <Link href={spaceWelcome.url}>
                                        {spaceWelcome.action === 'highlight'
                                            ? 'Read the highlighted post'
                                            : 'Write your first post'}
                                        <ArrowRight
                                            className="size-4"
                                            aria-hidden="true"
                                        />
                                    </Link>
                                </Button>
                            </section>
                        )}
                        {status && (
                            <div
                                role="status"
                                className="mb-4 rounded-2xl border border-primary/20 bg-primary/8 px-4 py-3 text-sm font-bold"
                            >
                                {status}
                            </div>
                        )}
                        {selected && !savedView && !topicView && (
                            <>
                                <SpaceEventsPreview
                                    events={events}
                                    spaceSlug={selected.slug}
                                    canManage={selected.canManage}
                                />
                                <SpaceHighlights
                                    posts={highlights}
                                    canManage={selected.canManage}
                                />
                            </>
                        )}

                        <section
                            className="space-y-3 sm:space-y-4"
                            aria-label={
                                savedView
                                    ? 'Saved posts'
                                    : sourceTimeline
                                      ? `${sourceTimeline.title} feed`
                                      : topicView
                                        ? `Posts about ${topic.name}`
                                        : 'Community feed'
                            }
                        >
                            {!savedView && !sourceTimeline && !topicView && (
                                <>
                                    <MobileComposerLauncher
                                        spaces={postingSpaces}
                                    />
                                    <div className="hidden sm:block">
                                        <Composer spaces={postingSpaces} />
                                    </div>
                                </>
                            )}
                            {posts.length === 0 ? (
                                <div className="social-card rounded-[1.35rem] px-6 py-12 text-center">
                                    <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                                        {savedView ? (
                                            <Bookmark
                                                className="size-6"
                                                aria-hidden="true"
                                            />
                                        ) : SourceIcon ? (
                                            <SourceIcon
                                                className="size-6"
                                                aria-hidden="true"
                                            />
                                        ) : topicView ? (
                                            <Hash
                                                className="size-6"
                                                aria-hidden="true"
                                            />
                                        ) : (
                                            <UsersRound
                                                className="size-6"
                                                aria-hidden="true"
                                            />
                                        )}
                                    </div>
                                    <h2 className="mt-4 text-lg font-extrabold">
                                        {savedView
                                            ? savedLibrary?.pagination.previous
                                                ? 'No posts on this page.'
                                                : savedLibrary?.activeCollection
                                                  ? 'No posts in this collection yet.'
                                                  : 'Nothing saved yet.'
                                            : (sourceTimeline?.emptyTitle ??
                                              (topicView
                                                  ? `No visible posts for #${topic.name}.`
                                                  : 'The room is ready.'))}
                                    </h2>
                                    <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
                                        {savedView
                                            ? savedLibrary?.pagination.previous
                                                ? 'Go to the previous page to see more saved posts.'
                                                : savedLibrary?.activeCollection
                                                  ? 'In All saved, choose Collections on a post to add it here.'
                                                  : 'Use Save on any post to keep it here for later.'
                                            : (sourceTimeline?.emptyDescription ??
                                              (topicView
                                                  ? 'Posts may have been removed, moderated, or moved outside your current community access.'
                                                  : 'Be the first member to start a thoughtful conversation here.'))}
                                    </p>
                                    {followingView && (
                                        <Button
                                            asChild
                                            variant="outline"
                                            className="mt-5 rounded-full"
                                        >
                                            <Link href="/people">
                                                Discover people
                                            </Link>
                                        </Button>
                                    )}
                                    {favoritesView && (
                                        <div className="mt-5 flex flex-wrap justify-center gap-2">
                                            <Button
                                                asChild
                                                variant="outline"
                                                className="min-h-11 rounded-full"
                                            >
                                                <Link href="/people">
                                                    Discover people
                                                </Link>
                                            </Button>
                                            <Button
                                                asChild
                                                variant="outline"
                                                className="min-h-11 rounded-full"
                                            >
                                                <Link href="/spaces">
                                                    Browse spaces
                                                </Link>
                                            </Button>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                posts.map((item) => (
                                    <PostCard
                                        key={item.id}
                                        item={item}
                                        reportReasons={reportReasons}
                                        reactionTypes={reactionTypes}
                                        savedLibrary={savedLibrary}
                                        highlightControls={
                                            selected?.canManage
                                                ? {
                                                      spaceSlug: selected.slug,
                                                      limitReached:
                                                          highlights.length >=
                                                          MAX_SPACE_HIGHLIGHTS,
                                                  }
                                                : null
                                        }
                                    />
                                ))
                            )}
                        </section>
                        {savedView && savedLibrary && (
                            <SavedLibraryPagination
                                pagination={savedLibrary.pagination}
                            />
                        )}
                    </div>
                    <FeedRail spaces={spaces} selectedSpace={selectedSpace} />
                </div>
            </main>
        </>
    );
}

Feed.layout = {
    breadcrumbs: [{ title: 'Feed', href: '/feed' }],
};
