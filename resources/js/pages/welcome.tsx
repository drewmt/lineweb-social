import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    ArrowUpRight,
    MessageCircle,
    Play,
    ShieldCheck,
    UsersRound,
} from 'lucide-react';
import CommunityPreview from '@/components/social/community-preview';
import PublicBrand from '@/components/social/public-brand';
import type { User } from '@/types';

const repository = 'https://github.com/drewmt/lineweb-social';
const features = [
    {
        icon: UsersRound,
        title: 'Find your circle',
        body: 'Join a Space for a shared interest, follow people you know and see their updates in chronological order.',
    },
    {
        icon: MessageCircle,
        title: 'Keep good ideas close',
        body: 'Turn a question into a shared answer, save a useful post or add a resource for the next person who joins.',
    },
    {
        icon: ShieldCheck,
        title: 'Set your own boundaries',
        body: 'Choose who sees your posts, block unwanted contact and report concerns to your community’s moderators.',
    },
];

export default function Welcome() {
    const { auth } = usePage<{ auth: { user: User | null } }>().props;
    const primaryHref = auth.user ? '/feed' : '/register';

    return (
        <>
            <Head title="A home for your community">
                <meta
                    name="description"
                    content="Lineweb Social is an open source, self-hosted community platform built with Laravel. Share updates, answer questions and plan events in your own Spaces."
                />
            </Head>
            <div className="min-h-screen overflow-clip bg-card text-foreground">
                <header className="mx-auto flex max-w-[86rem] items-center justify-between gap-2 px-4 py-4 sm:px-8 sm:py-6 lg:px-12">
                    <PublicBrand className="max-[370px]:gap-1.5 max-[370px]:[&>span:last-child]:text-base" />
                    <nav
                        className="hidden items-center gap-8 text-sm font-semibold text-muted-foreground lg:flex"
                        aria-label="Main navigation"
                    >
                        <a
                            href="#platform"
                            className="social-focus rounded-md py-2 hover:text-primary"
                        >
                            Platform
                        </a>
                        <a
                            href="#principles"
                            className="social-focus rounded-md py-2 hover:text-primary"
                        >
                            Why open
                        </a>
                        <a
                            href={repository}
                            className="social-focus flex items-center gap-1 rounded-md py-2 hover:text-primary"
                        >
                            GitHub{' '}
                            <ArrowUpRight className="size-4" aria-hidden />
                        </a>
                    </nav>
                    <div className="flex items-center gap-3 text-sm font-semibold sm:gap-6">
                        {!auth.user && (
                            <Link
                                href="/login"
                                className="social-focus rounded-md py-3 hover:text-primary"
                            >
                                Log in
                            </Link>
                        )}
                        <Link
                            href={primaryHref}
                            className="social-focus inline-flex min-h-11 items-center gap-3 rounded-full bg-foreground px-4 text-background transition-opacity hover:opacity-85 sm:px-5"
                        >
                            {auth.user ? (
                                'Open feed'
                            ) : (
                                <span>
                                    Join
                                    <span className="hidden min-[380px]:inline">
                                        {' '}
                                        now
                                    </span>
                                </span>
                            )}
                            <ArrowRight
                                className="hidden size-4 sm:block"
                                aria-hidden
                            />
                        </Link>
                    </div>
                </header>
                <main>
                    <section className="relative mx-auto grid max-w-[86rem] gap-10 px-5 pt-9 pb-16 sm:px-8 sm:pt-14 sm:pb-24 lg:grid-cols-[minmax(0,.94fr)_minmax(0,1.06fr)] lg:items-center lg:gap-8 lg:px-12 lg:pt-16 lg:pb-28 xl:pt-20">
                        <div className="relative mx-auto max-w-[40rem] lg:mx-0">
                            <p className="mb-5 flex items-center gap-3 text-[.65rem] font-semibold tracking-[.13em] text-primary uppercase min-[360px]:text-xs sm:mb-7">
                                <span className="h-0.5 w-7 bg-current" />
                                Open source social platform
                            </p>
                            <h1 className="text-[clamp(2.8rem,13.4vw,5.75rem)] leading-[.99] font-bold tracking-[-.046em] [word-spacing:.035em] lg:text-[clamp(4rem,6.65vw,5.95rem)]">
                                A home for <br />
                                <span className="relative inline-block text-primary">
                                    your people.
                                    <svg
                                        aria-hidden
                                        className="pointer-events-none absolute top-[111%] right-[4%] w-[53%] fill-current"
                                        viewBox="0 0 280 19"
                                    >
                                        <path d="M2 14C67 -1 195 -6 277 11C280 12 280 14 275 14C185 7 88 10 5 18C0 18 -1 15 2 14Z" />
                                    </svg>
                                </span>
                            </h1>
                            <p className="mt-9 max-w-[26em] text-[1.05rem] leading-[1.6] text-muted-foreground sm:mt-12 sm:text-xl">
                                Share what you’re making, ask for a hand and
                                plan your next meetup. Keep it all in a
                                community you control.
                            </p>
                            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3 text-sm font-semibold sm:mt-9 sm:gap-x-8 sm:text-base">
                                <Link
                                    href={primaryHref}
                                    className="social-focus inline-flex min-h-12 items-center gap-2 rounded-full bg-primary px-5 text-primary-foreground shadow-[0_8px_20px_-10px_var(--primary)] transition-opacity hover:opacity-90 sm:min-h-14 sm:gap-4 sm:px-7"
                                >
                                    {auth.user ? 'Go to feed' : 'Get started'}{' '}
                                    <ArrowRight
                                        className="size-[1.1em]"
                                        aria-hidden
                                    />
                                </Link>
                                <a
                                    href="#demo"
                                    className="social-focus inline-flex min-h-12 items-center gap-2 rounded-lg hover:text-primary"
                                >
                                    <Play
                                        className="size-4 fill-current"
                                        aria-hidden
                                    />
                                    Try the demo
                                </a>
                            </div>
                        </div>
                        <div className="relative">
                            <svg
                                viewBox="0 0 600 480"
                                className="pointer-events-none absolute -top-[8%] -left-[3%] w-[115%] fill-none stroke-primary/15"
                                aria-hidden
                            >
                                {[0, 1, 2, 3, 4, 5].map((i) => (
                                    <path
                                        key={i}
                                        transform={`translate(${i * 7} ${i * 5})`}
                                        d="M45 245C-41 47 211 93 335 192S573 471 482 419C372 359 523 294 575 262S616 120 522 40"
                                        strokeWidth="1.5"
                                    />
                                ))}
                            </svg>
                            <CommunityPreview />
                        </div>
                    </section>
                    <section id="platform" className="bg-background">
                        <div className="mx-auto max-w-[86rem] px-5 py-14 sm:px-8 sm:py-20 lg:px-12">
                            <h2 className="text-4xl font-bold tracking-[-.05em] text-balance sm:text-5xl">
                                Life inside a Space
                            </h2>
                            <div className="mt-10 grid gap-9 md:grid-cols-3 lg:gap-16">
                                {features.map(({ icon: Icon, title, body }) => (
                                    <article key={title}>
                                        <Icon
                                            className="mb-4 size-7 text-primary"
                                            aria-hidden
                                        />
                                        <h3 className="text-xl font-semibold tracking-tight">
                                            {title}
                                        </h3>
                                        <p className="mt-2 max-w-md leading-7 text-muted-foreground">
                                            {body}
                                        </p>
                                    </article>
                                ))}
                            </div>
                        </div>
                    </section>
                    <section
                        id="principles"
                        className="mx-auto flex max-w-[86rem] flex-col items-start justify-between gap-8 px-5 py-14 sm:px-8 sm:py-20 lg:flex-row lg:items-center lg:px-12"
                    >
                        <div className="max-w-2xl">
                            <h2 className="text-4xl font-bold tracking-[-.05em] text-balance sm:text-5xl">
                                Your community, your rules.
                            </h2>
                            <p className="mt-5 text-lg leading-7 text-muted-foreground">
                                Lineweb Social runs on your own server. Read the
                                Laravel source, adapt it to your community and
                                decide how you handle member data.
                            </p>
                        </div>
                        <a
                            href={repository}
                            className="social-focus inline-flex min-h-12 items-center gap-3 rounded-full border border-border px-6 font-semibold hover:bg-secondary"
                        >
                            Explore on GitHub{' '}
                            <ArrowUpRight className="size-5" aria-hidden />
                        </a>
                    </section>
                </main>
                <footer className="mx-auto flex max-w-[86rem] flex-wrap items-center justify-between gap-4 border-t px-5 py-8 sm:px-8 lg:px-12">
                    <PublicBrand />
                    <span className="text-sm text-muted-foreground">
                        Open source · GPL-3.0-or-later
                    </span>
                </footer>
            </div>
        </>
    );
}
