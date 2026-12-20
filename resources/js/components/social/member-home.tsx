import { Link, router, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    CalendarDays,
    CheckCheck,
    ChevronDown,
    Download,
} from 'lucide-react';
import { useState } from 'react';
import { Horizon } from './horizon';
import { eventTimeLabel } from './space-event-card';
import type { SpaceEventSummary } from './space-event-card';

export type Briefing = {
    count: number;
    through: number | null;
    recent: { author: string; space: string; url: string; excerpt: string }[];
};

export function HomeCover({
    briefing,
    catchUp,
}: {
    briefing: Briefing;
    catchUp: boolean;
}) {
    const { auth } = usePage().props;
    const [busy, setBusy] = useState(false);
    const name = auth.user?.name.trim().split(/\s+/)[0];
    const { count, through } = briefing;
    const mark = () => {
        setBusy(true);
        router.put(
            '/feed/seen',
            { through },
            { onFinish: () => setBusy(false) },
        );
    };

    return (
        <header className="relative isolate overflow-hidden rounded-[1.25rem] bg-slate-950 text-white shadow-sm">
            <Horizon theme={auth.user?.cover_theme} />
            <div className="relative flex min-h-36 flex-col items-start justify-center bg-linear-to-r from-[#0c173e]/90 via-[#0c173e]/50 to-transparent p-4 sm:min-h-44 sm:via-[#0c173e]/30 sm:p-6">
                <h1 className="max-w-[85%] text-2xl leading-tight font-bold tracking-[-.035em] wrap-anywhere sm:max-w-[66%] sm:text-[2rem]">
                    {catchUp
                        ? 'While you were away'
                        : name
                          ? 'Hello, ' + name
                          : 'Welcome back.'}
                </h1>
                <p className="mt-1 max-w-[80%] text-[0.82rem] font-medium text-white sm:text-sm">
                    {count
                        ? count.toLocaleString() +
                          ' new ' +
                          (count === 1 ? 'post' : 'posts') +
                          ' in the last 7 days'
                        : 'You’re up to date in your spaces.'}
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-2 sm:mt-4">
                    <Link
                        href={
                            catchUp
                                ? '/feed'
                                : count
                                  ? '/feed?view=catch-up'
                                  : '/spaces'
                        }
                        className="social-focus inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-white px-3 text-[0.82rem] font-bold text-slate-950 transition hover:bg-cyan-100 sm:px-4"
                    >
                        {catchUp
                            ? 'All posts'
                            : count
                              ? 'Catch up'
                              : 'Explore spaces'}{' '}
                        <ArrowRight className="size-4" aria-hidden="true" />
                    </Link>
                    {through !== null && (
                        <button
                            className="social-focus flex min-h-11 items-center gap-1.5 rounded-xl border border-white/25 bg-slate-950/45 px-2.5 text-xs font-semibold hover:bg-slate-950/70 disabled:opacity-65"
                            disabled={busy}
                            onClick={mark}
                        >
                            <CheckCheck className="size-4" aria-hidden="true" />{' '}
                            {busy ? 'Marking…' : 'Mark all seen'}
                        </button>
                    )}
                </div>
            </div>
        </header>
    );
}

export function Agenda({
    events,
    rsvps,
    compact = false,
}: {
    events: SpaceEventSummary[];
    rsvps: SpaceEventSummary[];
    compact?: boolean;
}) {
    const [expanded, setExpanded] = useState(false);
    const [mine, setMine] = useState(false);
    const filtered = mine ? rsvps : events;

    if (!events.length) {
        return null;
    }

    const panel = (
        <>
            <div className="flex items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 text-lg font-bold tracking-tight">
                    <CalendarDays
                        className="size-4 text-primary"
                        aria-hidden="true"
                    />{' '}
                    Up next
                </h2>
                <button
                    type="button"
                    className="social-focus min-h-10 rounded-full px-3 text-xs font-bold text-muted-foreground hover:bg-secondary aria-pressed:bg-primary/10 aria-pressed:text-primary"
                    aria-pressed={mine}
                    onClick={() => setMine(!mine)}
                >
                    My RSVPs
                </button>
            </div>
            {filtered.length === 0 && (
                <p className="py-3 text-sm text-muted-foreground">
                    No RSVPs among these upcoming events.
                </p>
            )}
            <ul className="divide-y divide-border/60">
                {filtered.slice(0, expanded ? undefined : 3).map((event) => {
                    const date = new Date(event.startsAt);
                    const part = (format: Intl.DateTimeFormatOptions) =>
                        new Intl.DateTimeFormat(undefined, {
                            timeZone: event.timezone,
                            ...format,
                        }).format(date);

                    return (
                        <li
                            key={event.id}
                            className="flex items-center gap-1 py-3 last:pb-1"
                        >
                            <Link
                                className="social-focus group flex min-w-0 flex-1 items-center gap-3 rounded-xl"
                                href={event.url}
                            >
                                <span className="flex w-12 shrink-0 flex-col items-center rounded-xl border bg-background py-1.5 text-foreground">
                                    <span className="text-[.63rem] font-bold tracking-wider text-primary uppercase">
                                        {part({ month: 'short' })}
                                    </span>
                                    <span className="text-xl leading-tight font-bold">
                                        {part({ day: 'numeric' })}
                                    </span>
                                </span>
                                <span className="min-w-0">
                                    <span className="block truncate text-sm font-extrabold group-hover:text-primary">
                                        {event.title}
                                    </span>
                                    <span className="block truncate text-xs text-muted-foreground">
                                        {event.space.name}
                                    </span>
                                    <time
                                        className="block text-xs text-muted-foreground"
                                        dateTime={event.startsAt}
                                        title={eventTimeLabel(event)}
                                    >
                                        {part({
                                            hour: 'numeric',
                                            minute: '2-digit',
                                            timeZoneName: 'short',
                                        })}
                                    </time>
                                </span>
                            </Link>
                            <a
                                className="social-focus grid size-10 shrink-0 place-items-center rounded-full text-muted-foreground hover:bg-secondary hover:text-primary"
                                href={'/events/' + event.id + '/calendar'}
                                title="Download calendar reminder"
                                aria-label={
                                    'Download calendar reminder for ' +
                                    event.title
                                }
                            >
                                <Download className="size-4" />
                            </a>
                        </li>
                    );
                })}
            </ul>
            {filtered.length > 3 && (
                <button
                    className="social-focus mt-2 min-h-10 w-full rounded-xl bg-secondary text-xs font-bold"
                    onClick={() => setExpanded(!expanded)}
                    aria-expanded={expanded}
                >
                    {expanded ? 'Show fewer' : 'Show all ' + filtered.length}
                </button>
            )}
        </>
    );

    return compact ? (
        <details className="group/agenda mt-1 mb-1 px-1 open:mb-3 open:rounded-2xl open:border open:bg-card open:px-3 open:pb-3 xl:hidden">
            <summary className="social-focus flex min-h-11 cursor-pointer items-center gap-2 rounded-xl text-[0.82rem] font-semibold text-muted-foreground">
                <CalendarDays
                    className="size-4 text-primary"
                    aria-hidden="true"
                />
                Upcoming events ({events.length})
                <ChevronDown
                    className="ml-auto size-4 transition-transform group-open/agenda:rotate-180"
                    aria-hidden="true"
                />
            </summary>
            {panel}
        </details>
    ) : (
        <section className="social-card rounded-[1.15rem] p-5">{panel}</section>
    );
}
