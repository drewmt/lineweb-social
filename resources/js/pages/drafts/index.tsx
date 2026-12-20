import { Head, Link, router, useForm } from '@inertiajs/react';
import {
    ArrowRight,
    BarChart3,
    CalendarClock,
    CircleAlert,
    FileText,
    Film,
    Image as ImageIcon,
    LockKeyhole,
    Plus,
    Search,
    Trash2,
} from 'lucide-react';
import { useState } from 'react';
import type { PostMedia } from '@/components/social/post-image';
import { SchedulePost } from '@/components/social/schedule-post';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';

type Draft = {
    id: number;
    body: string;
    updatedAt: string;
    editUrl: string;
    space: { name: string; slug: string; visibility: string };
    scheduledFor: string | null;
    scheduleVersion: number;
    scheduleIssue: string | null;
    media: PostMedia | null;
    mediaItems: PostMedia[];
    video: {
        status: 'pending' | 'processing' | 'ready' | 'failed';
        description: string;
        url: string | null;
        posterUrl: string | null;
    } | null;
    poll: {
        question: string;
        options: string[];
        duration: number | null;
    } | null;
};

type DraftsProps = {
    drafts: Draft[];
    limit: number;
    status?: string;
};

const updatedLabel = (value: string) =>
    new Intl.DateTimeFormat(undefined, {
        dateStyle: 'medium',
        timeStyle: 'short',
    }).format(new Date(value));

const reasons: Record<string, string> = {
    account: 'Your account needs review.',
    membership: 'You no longer belong to this Space. Choose another.',
    audience: 'The Space audience changed. Check who can see this.',
    video: 'Check the attached video before publishing.',
};

function ScheduledCard({ draft, time }: { draft: Draft; time: string }) {
    const form = useForm({
        version: draft.scheduleVersion,
        scheduled_for: time,
    });
    const change = (next: string | null) => {
        form.transform((data) => ({ ...data, scheduled_for: next }));
        form.patch(`/drafts/${draft.id}/schedule`, { preserveScroll: true });
    };
    const date = new Date(time);
    const thumb = draft.video?.posterUrl ?? draft.mediaItems[0]?.url;

    return (
        <article className="social-card flex min-w-0 flex-col overflow-hidden rounded-[1.5rem]">
            <div className="flex items-center gap-3 bg-linear-to-br from-primary/10 via-primary/5 to-mint/15 p-4 sm:px-5">
                <time
                    dateTime={time}
                    className="flex min-w-14 flex-col overflow-hidden rounded-xl border border-primary/15 bg-card text-center shadow-xs"
                >
                    <span className="bg-primary py-1 text-[0.65rem] font-black tracking-widest text-primary-foreground uppercase">
                        {date.toLocaleDateString(undefined, { month: 'short' })}
                    </span>
                    <span className="py-1 text-xl leading-6 font-black">
                        {date.getDate()}
                    </span>
                </time>
                <div className="min-w-0">
                    <p className="flex items-center gap-1.5 text-xs font-bold text-primary">
                        <CalendarClock className="size-4" aria-hidden />
                        Scheduled
                    </p>
                    <p className="mt-1 text-sm font-black sm:text-base">
                        {date.toLocaleString(undefined, {
                            weekday: 'long',
                            hour: 'numeric',
                            minute: '2-digit',
                            timeZoneName: 'short',
                        })}
                    </p>
                </div>
            </div>
            <div className="flex flex-1 flex-col p-4 sm:p-5">
                <div className="flex items-start gap-3">
                    <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-extrabold text-muted-foreground">
                            {draft.space.name} · {draft.space.visibility} Space
                        </p>
                        <p className="mt-2 line-clamp-4 leading-6 font-bold wrap-anywhere">
                            {draft.body}
                        </p>
                        {draft.poll && (
                            <p className="mt-2 text-sm font-semibold wrap-anywhere text-primary">
                                Poll · {draft.poll.question}
                            </p>
                        )}
                    </div>
                    {thumb && (
                        <img
                            className="size-16 rounded-xl object-cover"
                            src={thumb}
                            alt={
                                draft.video?.description ??
                                draft.mediaItems[0]?.alt ??
                                ''
                            }
                        />
                    )}
                </div>
                {form.errors.scheduled_for && (
                    <p className="mt-3 text-sm text-destructive" role="alert">
                        {form.errors.scheduled_for}
                    </p>
                )}
                <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-5">
                    <Button
                        type="button"
                        className="min-h-11 rounded-xl px-2"
                        variant="ghost"
                        disabled={form.processing}
                        onClick={() => change(null)}
                    >
                        Back to drafts
                    </Button>
                    <SchedulePost
                        current={time}
                        space={draft.space}
                        disabled={form.processing}
                        onConfirm={change}
                        error={form.errors.scheduled_for}
                    />
                </div>
            </div>
        </article>
    );
}

export default function Drafts({ drafts, limit, status }: DraftsProps) {
    const [deleting, setDeleting] = useState<Draft | null>(null);
    const [query, setQuery] = useState('');
    const [filter, setFilter] = useState('All');
    const counts = {
        All: drafts.length,
        Scheduled: drafts.filter((d) => d.scheduledFor).length,
        Drafts: drafts.filter((d) => !d.scheduledFor).length,
        'Needs review': drafts.filter((d) => d.scheduleIssue).length,
    };
    const visible = drafts
        .filter((d) => {
            if (
                (filter === 'Scheduled' && !d.scheduledFor) ||
                (filter === 'Drafts' && d.scheduledFor) ||
                (filter === 'Needs review' && !d.scheduleIssue)
            ) {
                return false;
            }

            return [
                d.body,
                d.space.name,
                d.poll?.question,
                d.video?.description,
            ]
                .join(' ')
                .toLowerCase()
                .includes(query.trim().toLowerCase());
        })
        .sort(
            (a, b) =>
                Number(!!b.scheduleIssue) - Number(!!a.scheduleIssue) ||
                (a.scheduledFor ?? '9999').localeCompare(
                    b.scheduledFor ?? '9999',
                ),
        );

    const deleteDraft = () => {
        if (!deleting) {
            return;
        }

        router.delete(`/drafts/${deleting.id}`, {
            preserveScroll: true,
            onFinish: () => setDeleting(null),
        });
    };

    return (
        <>
            <Head title="Drafts & schedule" />
            <main className="social-page max-w-6xl">
                <header>
                    <div className="flex flex-wrap items-end justify-between gap-4">
                        <div>
                            <p className="social-eyebrow">
                                <LockKeyhole
                                    className="size-3.5"
                                    aria-hidden="true"
                                />
                                Private workspace
                            </p>
                            <h1 className="mt-2 text-3xl font-black tracking-[-0.045em] sm:text-4xl">
                                Drafts &amp; schedule
                            </h1>
                            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
                                Plan your next posts. Move a scheduled post back
                                to drafts to edit it.
                            </p>
                        </div>
                        <Button asChild className="min-h-11 rounded-xl">
                            <Link href="/compose">
                                <Plus className="size-4" aria-hidden="true" />
                                New post
                            </Link>
                        </Button>
                    </div>
                </header>

                {status && (
                    <div
                        role="status"
                        className="mt-5 rounded-2xl border border-primary/20 bg-primary/8 px-4 py-3 text-sm font-bold"
                    >
                        {status}
                    </div>
                )}

                {drafts.length > 0 && (
                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                        <div
                            className="flex flex-wrap gap-1"
                            role="group"
                            aria-label="Filter by status"
                        >
                            {Object.entries(counts).map(([name, count]) =>
                                name !== 'Needs review' ||
                                count ||
                                filter === name ? (
                                    <button
                                        key={name}
                                        type="button"
                                        aria-pressed={filter === name}
                                        className="social-focus flex min-h-11 items-center gap-1.5 rounded-xl px-2.5 text-sm font-bold text-muted-foreground hover:bg-secondary aria-pressed:bg-primary aria-pressed:text-primary-foreground"
                                        onClick={() => setFilter(name)}
                                    >
                                        {name}
                                        <span className="text-xs tabular-nums">
                                            {count}
                                        </span>
                                    </button>
                                ) : null,
                            )}
                        </div>
                        <label className="flex min-h-11 w-full items-center gap-2 rounded-xl border bg-card px-3 focus-within:ring-2 focus-within:ring-primary sm:w-64">
                            <Search
                                className="size-4 text-muted-foreground"
                                aria-hidden
                            />
                            <input
                                type="search"
                                aria-label="Search drafts and scheduled posts"
                                placeholder="Search posts or Spaces"
                                className="w-full min-w-0 bg-transparent text-sm outline-none"
                                value={query}
                                onChange={(event) =>
                                    setQuery(event.target.value)
                                }
                            />
                        </label>
                    </div>
                )}

                {drafts.length === 0 ? (
                    <section className="social-card mt-4 rounded-[1.75rem] px-6 py-16 text-center">
                        <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-secondary text-primary">
                            <FileText className="size-6" aria-hidden="true" />
                        </span>
                        <h2 className="mt-4 text-xl font-black">
                            No unfinished posts.
                        </h2>
                        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
                            Start writing and save privately whenever you want
                            to return later.
                        </p>
                        <Button asChild className="mt-6 rounded-xl">
                            <Link href="/compose">Create your first post</Link>
                        </Button>
                    </section>
                ) : visible.length === 0 ? (
                    <div
                        className="social-card mt-4 rounded-3xl p-8 text-center"
                        role="status"
                    >
                        <p className="font-bold">No matching posts</p>
                        <Button
                            variant="link"
                            onClick={() => {
                                setFilter('All');
                                setQuery('');
                            }}
                        >
                            Show all posts
                        </Button>
                    </div>
                ) : (
                    <section
                        className="mt-4 grid gap-4 md:grid-cols-2"
                        aria-label="Saved drafts"
                    >
                        {visible.map((draft) =>
                            draft.scheduledFor ? (
                                <ScheduledCard
                                    key={`${draft.id}-${draft.scheduleVersion}`}
                                    draft={draft}
                                    time={draft.scheduledFor}
                                />
                            ) : (
                                <article
                                    key={draft.id}
                                    className="social-card social-card-interactive group flex min-w-0 flex-col overflow-hidden rounded-[1.5rem]"
                                >
                                    {draft.video?.posterUrl ? (
                                        <Link
                                            href={draft.editUrl}
                                            className="relative block aspect-[16/8] overflow-hidden bg-secondary"
                                        >
                                            <img
                                                src={draft.video.posterUrl}
                                                alt={draft.video.description}
                                                className="size-full object-cover"
                                            />
                                            <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-foreground/80 px-3 py-1.5 text-[0.68rem] font-extrabold text-background backdrop-blur">
                                                <Film
                                                    className="size-3.5"
                                                    aria-hidden="true"
                                                />
                                                Video draft
                                            </span>
                                        </Link>
                                    ) : draft.mediaItems.length > 0 &&
                                      draft.mediaItems[0] ? (
                                        <Link
                                            href={draft.editUrl}
                                            className="relative block aspect-[16/8] overflow-hidden bg-secondary"
                                        >
                                            <img
                                                src={draft.mediaItems[0].url}
                                                alt={draft.mediaItems[0].alt}
                                                className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.015]"
                                            />
                                            <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-foreground/80 px-3 py-1.5 text-[0.68rem] font-extrabold text-background backdrop-blur">
                                                <ImageIcon
                                                    className="size-3.5"
                                                    aria-hidden="true"
                                                />
                                                {draft.mediaItems.length === 1
                                                    ? 'Image draft'
                                                    : `${draft.mediaItems.length}-image gallery`}
                                            </span>
                                        </Link>
                                    ) : (
                                        <div className="h-2 bg-gradient-to-r from-primary via-primary/50 to-mint" />
                                    )}
                                    <div className="flex flex-1 flex-col p-5">
                                        {draft.scheduleIssue && (
                                            <p className="mb-3 flex items-start gap-2 rounded-xl bg-amber-500/10 p-3 text-sm font-medium text-amber-900 dark:text-amber-200">
                                                <CircleAlert
                                                    className="mt-0.5 size-4 shrink-0"
                                                    aria-hidden
                                                />
                                                Not published.{' '}
                                                {reasons[draft.scheduleIssue]}
                                            </p>
                                        )}
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="min-w-0">
                                                <p className="truncate text-xs font-extrabold tracking-[0.1em] text-primary uppercase">
                                                    {draft.space.name}
                                                </p>
                                                <p className="mt-1 text-xs font-semibold text-muted-foreground">
                                                    Updated{' '}
                                                    {updatedLabel(
                                                        draft.updatedAt,
                                                    )}
                                                </p>
                                            </div>
                                            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-secondary px-2.5 py-1 text-[0.65rem] font-extrabold text-muted-foreground">
                                                <LockKeyhole
                                                    className="size-3"
                                                    aria-hidden="true"
                                                />
                                                Private
                                            </span>
                                        </div>
                                        {draft.body !== '' && (
                                            <Link
                                                href={draft.editUrl}
                                                className="social-focus mt-4 line-clamp-4 rounded-lg text-base leading-7 font-semibold tracking-[-0.01em] wrap-anywhere hover:text-primary"
                                            >
                                                {draft.body}
                                            </Link>
                                        )}
                                        {draft.poll && (
                                            <Link
                                                href={draft.editUrl}
                                                className="social-focus mt-4 rounded-xl border border-primary/15 bg-primary/6 px-3.5 py-3 text-left transition-colors hover:bg-primary/10"
                                            >
                                                <span className="flex items-center gap-1.5 text-[0.66rem] font-extrabold tracking-[0.1em] text-primary uppercase">
                                                    <BarChart3
                                                        className="size-3.5"
                                                        aria-hidden="true"
                                                    />
                                                    Community poll
                                                </span>
                                                <span className="mt-1.5 line-clamp-2 block text-sm leading-5 font-extrabold">
                                                    {draft.poll.question}
                                                </span>
                                                <span className="mt-2 block text-xs font-semibold text-muted-foreground">
                                                    {draft.poll.options.length}{' '}
                                                    answers ·{' '}
                                                    {draft.poll.duration ===
                                                    null
                                                        ? 'No closing date'
                                                        : `${draft.poll.duration}-day close`}
                                                </span>
                                            </Link>
                                        )}
                                        {draft.video && (
                                            <p className="mt-4 inline-flex items-center gap-2 text-xs font-bold text-muted-foreground">
                                                <Film
                                                    className="size-4 text-primary"
                                                    aria-hidden="true"
                                                />
                                                Video{' '}
                                                {draft.video.status === 'ready'
                                                    ? 'ready to publish'
                                                    : draft.video.status}
                                            </p>
                                        )}
                                        <div className="mt-auto flex items-center justify-between gap-3 pt-5">
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                onClick={() =>
                                                    setDeleting(draft)
                                                }
                                                className="h-11 rounded-xl px-3 text-muted-foreground hover:text-destructive"
                                            >
                                                <Trash2
                                                    className="size-4"
                                                    aria-hidden="true"
                                                />
                                                Delete
                                            </Button>
                                            <Button
                                                asChild
                                                variant="outline"
                                                className="h-11 rounded-xl"
                                            >
                                                <Link href={draft.editUrl}>
                                                    Continue
                                                    <ArrowRight
                                                        className="size-4"
                                                        aria-hidden="true"
                                                    />
                                                </Link>
                                            </Button>
                                        </div>
                                    </div>
                                </article>
                            ),
                        )}
                    </section>
                )}
                <p className="mt-5 text-xs font-semibold text-muted-foreground">
                    {drafts.length} of {limit} private slots used · Times shown
                    in {Intl.DateTimeFormat().resolvedOptions().timeZone}
                </p>
            </main>

            <Dialog
                open={deleting !== null}
                onOpenChange={(open) => !open && setDeleting(null)}
            >
                <DialogContent className="rounded-[1.5rem] sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Delete this draft?</DialogTitle>
                        <DialogDescription>
                            Its text and private media will be permanently
                            removed. This cannot be undone.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <DialogClose asChild>
                            <Button type="button" variant="outline">
                                Keep draft
                            </Button>
                        </DialogClose>
                        <Button
                            type="button"
                            variant="destructive"
                            onClick={deleteDraft}
                        >
                            Delete draft
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}

Drafts.layout = {
    breadcrumbs: [{ title: 'Drafts', href: '/drafts' }],
};
