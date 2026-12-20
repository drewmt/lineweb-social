import { Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import PublicBrand from '@/components/social/public-brand';
import { home } from '@/routes';
import type { AuthLayoutProps } from '@/types';

export default function AuthSimpleLayout({
    children,
    title,
    description,
    eyebrow = 'Your community, your rules',
}: AuthLayoutProps) {
    return (
        <main className="min-h-svh bg-card text-foreground lg:grid lg:grid-cols-[minmax(0,1.02fr)_minmax(29rem,1fr)]">
            <section className="relative m-5 mr-0 hidden min-h-[calc(100svh-2.5rem)] flex-col justify-between overflow-hidden rounded-[1.75rem] bg-[#0b1835] p-10 text-white lg:flex xl:p-14">
                <img
                    src="/images/people-community.webp"
                    alt=""
                    className="absolute inset-0 size-full object-cover object-[58%_center]"
                />
                <div className="absolute inset-0 bg-linear-to-b from-[#08142b]/80 via-[#08142b]/5 via-35% to-[#08142b]/95" />
                <PublicBrand inverse className="relative self-start" />
                <div className="relative mt-44 max-w-[32rem]">
                    <p className="mb-5 flex items-center gap-3 text-xs font-semibold tracking-[.13em] uppercase">
                        <span className="h-px w-8 bg-white/70" />
                        Lineweb Social
                    </p>
                    <h2 className="max-w-[9em] text-[clamp(2.8rem,4.7vw,5rem)] leading-[1.03] font-bold tracking-[-0.05em] text-balance">
                        Good things happen together.
                    </h2>
                    <p className="mt-5 max-w-sm text-lg leading-7 text-white/90">
                        Meet people in your Spaces, share what you’re working on
                        and learn from each other.
                    </p>
                </div>
            </section>
            <section className="flex min-h-svh min-w-0 flex-col px-5 py-5 sm:px-8 sm:py-7 lg:px-12 xl:px-20">
                <div className="flex items-center justify-between gap-2 lg:justify-end">
                    <PublicBrand className="lg:hidden" />
                    <Link
                        href={home()}
                        className="social-focus inline-flex min-h-10 items-center gap-2 rounded-full px-3 text-xs font-extrabold text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground sm:text-sm"
                    >
                        <ArrowLeft className="size-4" aria-hidden="true" />
                        <span className="hidden min-[380px]:inline">
                            Back to home
                        </span>
                        <span className="min-[380px]:hidden">Home</span>
                    </Link>
                </div>

                <div className="mx-auto flex w-full max-w-[26rem] flex-1 flex-col justify-center py-8 sm:py-10">
                    <div className="mb-8">
                        <p className="text-[0.68rem] font-extrabold tracking-[0.16em] text-primary uppercase">
                            {eyebrow}
                        </p>
                        <h1 className="mt-2 text-[2rem] leading-[1.1] font-bold tracking-[-0.04em] text-balance sm:text-[2.45rem]">
                            {title}
                        </h1>
                        {description && (
                            <p className="mt-3 max-w-md text-[0.95rem] leading-6 text-muted-foreground">
                                {description}
                            </p>
                        )}
                    </div>

                    <div>{children}</div>
                </div>

                <p className="text-center text-xs text-muted-foreground">
                    Lineweb Social{' '}
                    <span className="mx-1.5" aria-hidden>
                        ·
                    </span>{' '}
                    Open source community platform
                </p>
            </section>
        </main>
    );
}
