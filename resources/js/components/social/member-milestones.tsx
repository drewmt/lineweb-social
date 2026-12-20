import { Award, BadgeCheck, BookOpen, MessagesSquare } from 'lucide-react';

const tracks = [
    {
        key: 'solutions',
        title: 'Problem solver',
        description: 'Answers accepted on other members’ questions',
        icon: BadgeCheck,
        style: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
    },
    {
        key: 'resources',
        title: 'Curator',
        description: 'Resources shared in Space libraries',
        icon: BookOpen,
        style: 'bg-violet-500/10 text-violet-700 dark:text-violet-300',
    },
    {
        key: 'conversations',
        title: 'Conversation starter',
        description: 'Original posts with a reply from another member',
        icon: MessagesSquare,
        style: 'bg-sky-500/10 text-sky-700 dark:text-sky-300',
    },
] as const;

type Stats = Record<(typeof tracks)[number]['key'], number>;
const milestones = [1, 5, 10, 25, 50, 100];

export function MemberMilestones({
    stats,
    self,
}: {
    stats: Stats;
    self: boolean;
}) {
    const visible = tracks.filter((track) => self || stats[track.key] > 0);

    if (!visible.length) {
        return null;
    }

    return (
        <section
            className="social-card rounded-3xl p-4 sm:p-5"
            aria-labelledby="milestones-title"
        >
            <h2
                id="milestones-title"
                className="flex items-center gap-2 text-lg font-black tracking-tight"
            >
                <Award className="size-5 text-primary" aria-hidden />
                Community milestones
            </h2>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">
                {self
                    ? 'Your next milestones are private. Visitors only see contributions they can access.'
                    : 'Based on contributions visible to you.'}
            </p>
            <div className="mt-4 grid gap-2 sm:grid-cols-[repeat(auto-fit,minmax(10rem,1fr))]">
                {visible.map(
                    ({ key, title, description, icon: Icon, style }) => {
                        const count = stats[key];
                        const next = milestones.find(
                            (target) => target > count,
                        );

                        return (
                            <div
                                key={key}
                                className="flex min-w-0 flex-col gap-2 rounded-2xl border border-border/70 bg-secondary/30 p-3.5"
                            >
                                <div className="flex items-center justify-between gap-2">
                                    <span
                                        className={`grid size-10 place-items-center rounded-xl ${count ? style : 'bg-secondary text-muted-foreground'}`}
                                    >
                                        <Icon className="size-5" aria-hidden />
                                    </span>
                                    <span className="text-xl font-black tabular-nums">
                                        {count.toLocaleString()}
                                        {self && next && (
                                            <span className="text-xs font-semibold text-muted-foreground">
                                                {' '}
                                                / {next}
                                            </span>
                                        )}
                                    </span>
                                </div>
                                <h3 className="text-sm font-extrabold">
                                    {title}
                                </h3>
                                <p className="mb-auto text-xs leading-5 text-muted-foreground">
                                    {description}
                                </p>
                                {self &&
                                    (next ? (
                                        <div
                                            role="progressbar"
                                            aria-label={title}
                                            aria-valuemin={0}
                                            aria-valuemax={next}
                                            aria-valuenow={count}
                                            className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-border"
                                        >
                                            <div
                                                className="h-full rounded-full bg-primary"
                                                style={{
                                                    width: `${(count / next) * 100}%`,
                                                }}
                                            />
                                        </div>
                                    ) : (
                                        <span className="text-xs font-bold text-primary">
                                            100+ contributions
                                        </span>
                                    ))}
                            </div>
                        );
                    },
                )}
            </div>
        </section>
    );
}
