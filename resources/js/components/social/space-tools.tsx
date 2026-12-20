import { Link, useForm } from '@inertiajs/react';
import {
    BadgeCheck,
    BookOpen,
    CircleHelp,
    Search,
    Settings2,
    X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CoverPicker } from './horizon';
import type { HorizonTheme } from './horizon';

export type SpaceTools = {
    questions: boolean;
    library: boolean;
    theme: HorizonTheme;
};
export type SpaceActivity = {
    posts: number;
    authors: number;
    comments: number;
};
export type PostKind = 'post' | 'question' | 'resource';

export function ToolSettings({
    slug,
    tools,
    activity,
    owner,
}: {
    slug: string;
    tools: SpaceTools;
    activity: SpaceActivity;
    owner: boolean;
}) {
    const {
        data,
        setData,
        put,
        processing,
        isDirty,
        errors,
        recentlySuccessful,
    } = useForm(tools);

    return (
        <section className="social-card mb-5 grid gap-5 rounded-3xl p-5 sm:p-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
            <div>
                <h2 className="flex items-center gap-2 text-xl font-black tracking-tight">
                    <Settings2
                        className="size-5 text-primary"
                        aria-hidden="true"
                    />
                    Space tools
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                    {owner
                        ? 'Turning a tool off keeps existing posts in the timeline.'
                        : 'Only the owner can change these settings.'}
                </p>
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        put('/spaces/' + slug + '/tools', {
                            preserveScroll: true,
                        });
                    }}
                >
                    <fieldset
                        disabled={!owner || processing}
                        className="my-4 grid min-w-0 gap-3 sm:grid-cols-2"
                    >
                        {(['questions', 'library'] as const).map((tool) => {
                            const questions = tool === 'questions';
                            const Icon = questions ? CircleHelp : BookOpen;

                            return (
                                <label
                                    key={tool}
                                    className="flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition-colors has-checked:border-primary/45 has-checked:bg-primary/5"
                                >
                                    <Icon
                                        className="mt-0.5 size-5 shrink-0 text-primary"
                                        aria-hidden="true"
                                    />
                                    <span className="flex-1">
                                        <span className="block text-sm font-bold">
                                            {questions
                                                ? 'Questions & answers'
                                                : 'Resource library'}
                                        </span>
                                        <span className="mt-1 block text-xs leading-5 text-muted-foreground">
                                            {questions
                                                ? 'Ask the group and mark a reply as the solution.'
                                                : 'Collect useful posts and guides in a searchable channel.'}
                                        </span>
                                    </span>
                                    <input
                                        type="checkbox"
                                        className="size-5 accent-primary"
                                        checked={data[tool]}
                                        onChange={(e) =>
                                            setData(tool, e.target.checked)
                                        }
                                    />
                                </label>
                            );
                        })}
                    </fieldset>
                    <CoverPicker
                        name="theme"
                        value={data.theme}
                        disabled={!owner || processing}
                        onChange={(theme) => setData('theme', theme)}
                    />
                    {owner && (
                        <div className="mt-5 flex items-center gap-3">
                            <Button
                                className="min-h-11 rounded-xl"
                                disabled={!isDirty || processing}
                            >
                                Save space tools
                            </Button>
                            {recentlySuccessful && (
                                <span
                                    role="status"
                                    className="text-sm font-bold text-primary"
                                >
                                    Saved
                                </span>
                            )}
                        </div>
                    )}
                    {Object.values(errors).map((message) => (
                        <p
                            key={message}
                            role="alert"
                            className="mt-2 text-sm text-destructive"
                        >
                            {message}
                        </p>
                    ))}
                </form>
            </div>
            <div className="rounded-2xl bg-secondary/60 p-5">
                <h3 className="font-bold">Last 7 days</h3>
                <dl className="mt-3 divide-y">
                    {[
                        ['Posts', activity.posts],
                        ['Post authors', activity.authors],
                        ['Comments', activity.comments],
                    ].map(([label, count]) => (
                        <div
                            key={label}
                            className="flex items-center justify-between py-3"
                        >
                            <dt className="text-sm">{label}</dt>
                            <dd className="text-2xl font-bold tabular-nums">
                                {count}
                            </dd>
                        </div>
                    ))}
                </dl>
                <p className="mt-3 text-xs leading-5 text-muted-foreground">
                    Based on conversations visible to you. Muted, blocked and
                    hidden content is excluded.
                </p>
            </div>
        </section>
    );
}

export function SpaceChannels({
    slug,
    tools,
    tab,
    search,
}: {
    slug: string;
    tools: SpaceTools;
    tab: string;
    search: string;
}) {
    const path = '/spaces/' + slug;
    const inQuestions = ['questions', 'open', 'solved'].includes(tab);
    const tabs = [
        ['all', 'Timeline'],
        ...(tools.questions ? [['questions', 'Q&A']] : []),
        ...(tools.library ? [['library', 'Library']] : []),
    ];

    return (
        <div className="mb-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <nav
                    aria-label="Space channels"
                    className="flex flex-wrap gap-1 rounded-full bg-secondary/80 p-1"
                >
                    {tabs.map(([key, label]) => (
                        <Link
                            className="social-focus flex min-h-10 items-center rounded-full px-3 text-sm font-bold text-muted-foreground aria-[current=page]:bg-card aria-[current=page]:text-foreground aria-[current=page]:shadow-sm"
                            key={key}
                            href={key === 'all' ? path : path + '?tab=' + key}
                            aria-current={
                                key === tab ||
                                (key === 'questions' && inQuestions)
                                    ? 'page'
                                    : undefined
                            }
                        >
                            {label}
                        </Link>
                    ))}
                </nav>
                <form
                    key={tab + ':' + search}
                    action={path}
                    method="get"
                    className="social-input-surface flex min-h-11 min-w-0 flex-1 basis-full items-center px-3 sm:max-w-60 sm:basis-52"
                >
                    <input type="hidden" name="tab" value={tab} />
                    <input
                        className="min-w-0 flex-1 text-base outline-none sm:text-sm"
                        type="search"
                        defaultValue={search}
                        name="q"
                        maxLength={100}
                        aria-label="Search this channel"
                        placeholder="Search this channel"
                    />
                    {search && (
                        <Link
                            href={path + '?tab=' + tab}
                            aria-label="Clear search"
                            className="social-focus p-2"
                        >
                            <X className="size-4" />
                        </Link>
                    )}
                    <button
                        aria-label="Search channel"
                        className="social-focus p-2"
                    >
                        <Search className="size-4 text-muted-foreground" />
                    </button>
                </form>
            </div>
            {inQuestions && (
                <nav aria-label="Question status" className="flex gap-2">
                    {[
                        ['questions', 'All questions'],
                        ['open', 'Open'],
                        ['solved', 'Solved'],
                    ].map(([key, label]) => (
                        <Link
                            key={key}
                            href={
                                path +
                                '?tab=' +
                                key +
                                (search
                                    ? '&q=' + encodeURIComponent(search)
                                    : '')
                            }
                            aria-current={tab === key ? 'page' : undefined}
                            className="social-focus flex min-h-10 items-center rounded-xl px-3 text-sm font-bold text-muted-foreground aria-[current=page]:bg-primary/10 aria-[current=page]:text-primary"
                        >
                            {label}
                        </Link>
                    ))}
                </nav>
            )}
        </div>
    );
}

export function KindLabel({
    kind,
    solved,
}: {
    kind?: PostKind;
    solved?: boolean;
}) {
    if (!kind || kind === 'post') {
        return null;
    }

    const Icon =
        kind === 'resource' ? BookOpen : solved ? BadgeCheck : CircleHelp;

    return (
        <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1.5 text-xs font-extrabold text-primary">
            <Icon className="size-4" aria-hidden="true" />
            {kind === 'resource'
                ? 'Resource'
                : solved
                  ? 'Solved'
                  : 'Open question'}
        </span>
    );
}
