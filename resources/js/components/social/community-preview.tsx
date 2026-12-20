import {
    Bookmark,
    CalendarDays,
    Check,
    CircleCheck,
    MessageCircleQuestion,
    UsersRound,
} from 'lucide-react';
import { useState } from 'react';

const examples = [
    {
        title: 'Feed',
        icon: UsersRound,
        cover: 'makers-studio',
        space: 'Makers Circle',
        heading: 'What’s on your workbench?',
        text: 'We’re building a tiny wooden radio at the studio. Share a photo of your work in progress, even if it’s just a sketch.',
        action: 'Save post',
        active: 'Saved',
        actionIcon: Bookmark,
    },
    {
        title: 'Q&A',
        icon: MessageCircleQuestion,
        cover: 'open-source-meetup',
        space: 'Design Studio',
        heading: 'How do you test a new design?',
        text: 'We’ve got a prototype for our new app. How can we tell if people find it easy to use?',
        action: 'Show solution',
        active: 'Hide solution',
        actionIcon: CircleCheck,
        solution:
            'Give someone a task without explaining the interface. Watch where they pause and ask what they expected.',
    },
    {
        title: 'Events',
        icon: CalendarDays,
        cover: 'local-founders',
        space: 'Local meetups',
        heading: 'Open studio in Athens',
        text: 'Saturday at 10:00 · Join us for coffee, meet local makers and bring a project you’d like feedback on.',
        action: 'Mark as going',
        active: 'Going',
        actionIcon: Check,
    },
];

export default function CommunityPreview() {
    const [selected, setSelected] = useState(0);
    const [choices, setChoices] = useState(() => examples.map(() => false));
    const example = examples[selected];
    const active = choices[selected];

    return (
        <section
            id="demo"
            aria-label="Interactive community demo"
            tabIndex={-1}
            className="relative isolate mx-auto w-full max-w-[40rem] min-w-0 scroll-mt-6 outline-none lg:mr-0"
        >
            <div className="absolute inset-x-0 top-0 -z-10 ml-[6%] h-64 overflow-hidden rounded-[1.65rem] bg-muted sm:h-[24rem] sm:rounded-[2.4rem] lg:ml-[9%]">
                <img
                    src={`/images/space-covers/${example.cover}.webp`}
                    alt=""
                    fetchPriority="high"
                    className="size-full object-cover"
                />
                <div className="absolute inset-0 bg-linear-to-b from-black/35 via-transparent to-black/20" />
            </div>
            <div className="ml-[6%] flex justify-center px-2 pt-4 sm:pt-6 lg:ml-[9%]">
                <div
                    role="group"
                    aria-label="Demo views"
                    className="inline-flex items-center gap-0.5 rounded-full bg-[#101729]/80 p-1 text-white shadow-sm backdrop-blur-lg"
                >
                    {examples.map(({ title, icon: Icon }, index) => (
                        <button
                            type="button"
                            key={title}
                            aria-controls="demo-content"
                            aria-pressed={index === selected}
                            onClick={() => setSelected(index)}
                            className="social-focus flex min-h-10 items-center justify-center gap-1.5 rounded-full px-3 text-xs font-semibold transition-colors hover:bg-white/15 aria-pressed:bg-white aria-pressed:text-[#0b1835] sm:min-h-11 sm:px-5 sm:text-sm"
                        >
                            <Icon
                                className="hidden size-4 min-[360px]:block"
                                aria-hidden
                            />
                            {title}
                        </button>
                    ))}
                </div>
            </div>
            <article
                id="demo-content"
                className="mt-34 mr-[6%] rounded-3xl border border-border/70 bg-card p-5 shadow-[0_24px_70px_-24px_rgba(27,39,85,.26)] sm:mt-[13rem] sm:mr-[13%] sm:p-7"
            >
                <div aria-live="polite" aria-atomic="true">
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                        <p className="flex items-center gap-2 text-sm font-semibold">
                            <span className="grid size-8 place-items-center rounded-full bg-primary/10 text-primary">
                                <example.icon
                                    className="size-[1.05rem]"
                                    aria-hidden
                                />
                            </span>
                            {example.space}
                        </p>
                        <span className="text-xs text-muted-foreground">
                            Sample data
                        </span>
                    </div>
                    <h2 className="text-[1.35rem] leading-tight font-bold tracking-[-.035em] sm:text-[1.65rem]">
                        {example.heading}
                    </h2>
                    <p className="mt-2 text-[.9375rem] leading-6 text-muted-foreground sm:text-base">
                        {example.text}
                    </p>
                    {example.solution && active && (
                        <p className="mt-3 rounded-xl bg-secondary p-3 text-sm leading-6">
                            <strong>Solution: </strong>
                            {example.solution}
                        </p>
                    )}
                </div>
                <button
                    type="button"
                    aria-pressed={example.solution ? undefined : active}
                    aria-expanded={example.solution ? active : undefined}
                    onClick={() =>
                        setChoices((previous) =>
                            previous.map((choice, index) =>
                                index === selected ? !choice : choice,
                            ),
                        )
                    }
                    className="social-focus mt-4 inline-flex min-h-11 items-center gap-2 rounded-full bg-primary/10 px-4 text-sm font-semibold text-primary hover:bg-primary/15 aria-pressed:bg-primary aria-pressed:text-primary-foreground"
                >
                    <example.actionIcon className="size-4" aria-hidden />
                    {active ? example.active : example.action}
                </button>
            </article>
        </section>
    );
}
