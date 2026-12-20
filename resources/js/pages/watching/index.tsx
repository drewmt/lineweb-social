import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowUpRight,
    BellOff,
    CheckCheck,
    Hash,
    LockKeyhole,
    MessageCircle,
    Radar,
    RefreshCw,
    Search,
} from 'lucide-react';
import { useState } from 'react';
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

type Watch = {
    kind: 'topics' | 'threads';
    id: number;
    title: string | null;
    url: string | null;
    count: number;
    available: boolean;
    latest: { id: number; at: string; url: string; excerpt: string } | null;
};

function Scope() {
    return (
        <svg
            viewBox="0 0 310 240"
            fill="none"
            className="pointer-events-none absolute -top-4 -right-32 h-72 text-mint opacity-30 sm:-right-6 sm:opacity-90"
            aria-hidden
        >
            <defs>
                <linearGradient id="sweep" x2="0" y2="1">
                    <stop stopColor="currentColor" stopOpacity=".5" />
                    <stop offset="1" stopColor="currentColor" stopOpacity="0" />
                </linearGradient>
            </defs>
            <g transform="translate(165 120)" stroke="currentColor">
                {[34, 68, 102, 136, 170].map((r) => (
                    <circle key={r} r={r} strokeOpacity=".22" />
                ))}
                <circle
                    r="116"
                    strokeWidth="5"
                    strokeDasharray="1 9"
                    opacity=".45"
                />
                <path d="M-180 0H180 M0-130V130" opacity=".2" />
                <path
                    d="M0 0 L95-97 A136 136 0 0 1 124 55Z"
                    stroke="none"
                    fill="url(#sweep)"
                />
                <path d="M0 0L95-97" />
                {[
                    [0, 0],
                    [54, -42],
                    [-24, 59],
                    [-89, -48],
                    [96, 34],
                ].map(([x, y]) => (
                    <g key={x} transform={`translate(${x} ${y})`}>
                        <circle r="12" fill="currentColor" opacity=".17" />
                        <circle r="4" fill="currentColor" />
                    </g>
                ))}
            </g>
        </svg>
    );
}

function WatchRow({ item }: { item: Watch }) {
    const [confirm, setConfirm] = useState(false);
    const [busy, setBusy] = useState(false);
    const topic = item.kind === 'topics';
    const Icon = topic ? Hash : MessageCircle;
    const url = `/watching/${item.kind}/${item.id}`;
    const action = (remove: boolean) => {
        setBusy(true);
        router.visit(url, {
            method: remove ? 'delete' : 'patch',
            data: remove ? {} : { through: item.latest?.id },
            preserveScroll: true,
            preserveState: true,
            onFinish: () => {
                setBusy(false);
                setConfirm(false);
            },
        });
    };

    return (
        <article className="social-card flex min-w-0 items-start gap-3 rounded-3xl p-4 sm:gap-4 sm:p-5">
            <span
                className={`hidden size-11 shrink-0 place-items-center rounded-2xl sm:grid ${topic ? 'bg-primary/10 text-primary' : 'bg-teal-500/10 text-teal-700 dark:text-teal-300'}`}
            >
                <Icon className="size-5" aria-hidden />
            </span>
            <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-muted-foreground">
                    <span className="tracking-wider uppercase">
                        {topic ? 'Topic' : 'Thread'}
                    </span>
                    {item.latest ? (
                        <>
                            <span className="rounded-full bg-primary px-2 py-0.5 text-primary-foreground">
                                {item.count} new
                            </span>
                            <time
                                dateTime={item.latest.at}
                                className="ml-auto font-medium"
                            >
                                {new Date(item.latest.at).toLocaleString(
                                    undefined,
                                    {
                                        month: 'short',
                                        day: 'numeric',
                                        hour: 'numeric',
                                        minute: '2-digit',
                                    },
                                )}
                            </time>
                        </>
                    ) : (
                        item.available && (
                            <span className="font-medium">· Caught up</span>
                        )
                    )}
                </div>
                <h2 className="mt-1 text-lg leading-6 font-extrabold tracking-tight wrap-anywhere">
                    {item.url ? (
                        <Link
                            className="social-focus rounded hover:text-primary"
                            href={item.url}
                        >
                            {item.title}
                        </Link>
                    ) : (
                        'No longer available'
                    )}
                </h2>
                {item.latest && (
                    <Link
                        href={item.latest.url}
                        className="social-focus mt-3 flex items-center gap-3 rounded-2xl bg-secondary/60 px-4 py-3 hover:bg-primary/10"
                    >
                        <div className="min-w-0 flex-1">
                            <p className="mb-1 text-xs font-bold text-primary">
                                Latest {topic ? 'post' : 'reply'}
                            </p>
                            <p className="line-clamp-3 text-sm leading-6 wrap-anywhere">
                                {item.latest.excerpt}
                            </p>
                        </div>
                        <ArrowUpRight
                            className="size-4 shrink-0 text-primary"
                            aria-hidden
                        />
                    </Link>
                )}
                <div className="mt-2 flex flex-wrap items-center justify-between gap-1">
                    {item.latest && (
                        <Button
                            variant="ghost"
                            className="min-h-10 rounded-xl px-2 text-xs text-primary"
                            disabled={busy}
                            onClick={() => action(false)}
                        >
                            <CheckCheck aria-hidden />
                            Mark caught up
                        </Button>
                    )}
                    <Button
                        onClick={() => setConfirm(true)}
                        variant="ghost"
                        className="min-h-10 rounded-xl px-2 text-xs text-muted-foreground"
                    >
                        <BellOff aria-hidden />
                        Stop watching
                    </Button>
                </div>
            </div>
            <Dialog open={confirm} onOpenChange={setConfirm}>
                <DialogContent className="rounded-3xl sm:max-w-sm">
                    <DialogHeader>
                        <DialogTitle>
                            Stop watching this {topic ? 'topic' : 'thread'}?
                        </DialogTitle>
                        <DialogDescription className="wrap-anywhere">
                            {item.title || 'This item'} will leave your radar.
                            This won’t change your saved posts or notifications.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <DialogClose asChild>
                            <Button variant="outline">Keep watching</Button>
                        </DialogClose>
                        <Button disabled={busy} onClick={() => action(true)}>
                            Stop watching
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </article>
    );
}

export default function Watching({ items }: { items: Watch[] }) {
    const [filter, setFilter] = useState('All');
    const [refreshing, setRefreshing] = useState(false);
    const [search, setSearch] = useState('');
    const updates = items.reduce((sum, item) => sum + item.count, 0);
    const visible = items.filter(
        (item) =>
            (filter === 'All' ||
                (filter === 'New'
                    ? item.count > 0
                    : item.kind === filter.toLowerCase())) &&
            [item.title, item.latest?.excerpt]
                .join(' ')
                .toLowerCase()
                .includes(search.toLowerCase().trim()),
    );

    return (
        <>
            <Head title="My radar" />
            <main className="social-page max-w-5xl">
                <header className="relative isolate overflow-hidden rounded-[1.75rem] bg-ink px-5 py-7 text-white sm:px-8 sm:py-9 dark:border dark:bg-card">
                    <Scope />
                    <div className="relative max-w-[25rem] sm:max-w-[60%]">
                        <p className="flex items-center gap-2 text-xs font-extrabold tracking-widest text-mint uppercase">
                            <LockKeyhole className="size-3.5" aria-hidden />
                            Only you
                        </p>
                        <h1 className="mt-2 text-4xl font-black tracking-[-0.05em] sm:text-5xl">
                            My radar
                        </h1>
                        <p className="mt-3 text-sm leading-6 text-white/80">
                            Watch a topic for new posts or a thread for replies.
                            Updates stay here, out of your email.
                        </p>
                        <div className="mt-5 flex flex-wrap items-center gap-3">
                            <span className="text-sm font-bold" role="status">
                                {updates} new · {items.length} watched
                            </span>
                            <button
                                className="social-focus flex min-h-10 items-center gap-2 rounded-xl bg-white/10 px-3 text-xs font-bold hover:bg-white/20"
                                disabled={refreshing}
                                onClick={() => {
                                    setRefreshing(true);
                                    router.reload({
                                        only: ['items'],
                                        onFinish: () => setRefreshing(false),
                                    });
                                }}
                            >
                                <RefreshCw
                                    className={`size-3.5 ${refreshing ? 'motion-safe:animate-spin' : ''}`}
                                    aria-hidden
                                />
                                Refresh
                            </button>
                        </div>
                    </div>
                </header>
                {items.length > 0 && (
                    <div className="my-5 flex flex-wrap items-center justify-between gap-3">
                        <div
                            className="flex flex-wrap gap-1"
                            role="group"
                            aria-label="Filter radar"
                        >
                            {['All', 'New', 'Topics', 'Threads'].map((name) => (
                                <button
                                    type="button"
                                    className="social-focus min-h-11 rounded-xl px-2.5 text-sm font-bold text-muted-foreground hover:bg-secondary aria-pressed:bg-primary aria-pressed:text-primary-foreground sm:px-4"
                                    aria-pressed={filter === name}
                                    key={name}
                                    onClick={() => setFilter(name)}
                                >
                                    {name}
                                </button>
                            ))}
                        </div>
                        <label className="flex min-h-11 w-full items-center gap-2 rounded-xl border bg-card px-3 focus-within:ring-2 focus-within:ring-primary sm:w-56">
                            <Search
                                className="size-4 text-muted-foreground"
                                aria-hidden
                            />
                            <input
                                type="search"
                                aria-label="Search radar"
                                placeholder="Search radar"
                                className="w-full min-w-0 bg-transparent text-sm outline-none"
                                value={search}
                                onChange={(event) =>
                                    setSearch(event.target.value)
                                }
                            />
                        </label>
                    </div>
                )}
                {visible.length > 0 ? (
                    <section
                        aria-label="Watched topics and threads"
                        className="grid gap-4"
                    >
                        {visible.map((item) => (
                            <WatchRow key={item.kind + item.id} item={item} />
                        ))}
                    </section>
                ) : (
                    <div className="social-card mt-5 flex flex-col items-center rounded-3xl p-8 text-center">
                        <Radar
                            className="mb-4 size-9 text-primary"
                            aria-hidden
                        />
                        {items.length === 0 ? (
                            <>
                                <h2 className="text-xl font-black">
                                    Choose your first topic
                                </h2>
                                <p className="mt-2 mb-5 max-w-sm text-sm text-muted-foreground">
                                    Open a hashtag and select Watch topic, or
                                    use Watch thread inside a post.
                                </p>
                                <Button asChild className="min-h-11 rounded-xl">
                                    <Link href="/search">Explore topics</Link>
                                </Button>
                            </>
                        ) : (
                            <>
                                <h2 className="text-lg font-bold">
                                    {filter === 'New' && !search
                                        ? 'You’re caught up'
                                        : 'No matches'}
                                </h2>
                                <Button
                                    variant="link"
                                    onClick={() => {
                                        setSearch('');
                                        setFilter('All');
                                    }}
                                >
                                    Show everything
                                </Button>
                            </>
                        )}
                    </div>
                )}
            </main>
        </>
    );
}
