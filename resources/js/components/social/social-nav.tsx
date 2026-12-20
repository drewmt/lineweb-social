import { Link, usePage } from '@inertiajs/react';
import {
    Bell,
    Bookmark,
    Compass,
    Feather,
    FileText,
    Film,
    Home,
    Moon,
    Sun,
    ListFilter,
    MessageCircle,
    Radar,
    Search,
    Settings2,
    UserRound,
    UserRoundCheck,
    UsersRound,
} from 'lucide-react';
import { AvatarMark } from '@/components/social/avatar-mark';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { UserMenuContent } from '@/components/user-menu-content';
import { useAppearance } from '@/hooks/use-appearance';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { cn } from '@/lib/utils';
import type { User } from '@/types';
import { SocialLogo } from './social-logo';

const sections = [
    {
        title: 'Community',
        items: [
            {
                title: 'Home',
                subtitle: 'Your timeline',
                href: '/feed',
                icon: Home,
            },
            {
                title: 'Spaces',
                subtitle: 'Your communities',
                href: '/spaces',
                icon: Compass,
            },
            {
                title: 'People',
                subtitle: 'Discover members',
                href: '/people',
                icon: UsersRound,
            },
            {
                title: 'Reels',
                subtitle: 'Videos from your spaces',
                href: '/reels',
                icon: Film,
            },
            {
                title: 'Messages',
                subtitle: 'Private conversations',
                href: '/messages',
                icon: MessageCircle,
            },
            {
                title: 'Notifications',
                subtitle: 'Updates that matter',
                href: '/notifications',
                icon: Bell,
            },
        ],
    },
    {
        title: 'Personal',
        items: [
            {
                title: 'Following',
                subtitle: 'People you chose',
                href: '/following',
                icon: UserRoundCheck,
            },
            {
                title: 'My feeds',
                subtitle: 'Your private timelines',
                href: '/my-feeds',
                icon: ListFilter,
            },
            {
                title: 'Saved',
                subtitle: 'Your private reading list',
                href: '/saved',
                icon: Bookmark,
            },
            {
                title: 'Drafts',
                subtitle: 'Drafts & schedule',
                href: '/drafts',
                icon: FileText,
            },
            {
                title: 'My radar',
                subtitle: 'Watched topics & threads',
                href: '/watching',
                icon: Radar,
            },
        ],
    },
] as const;

function UserButton({
    user,
    compact = false,
}: {
    user: User;
    compact?: boolean;
}) {
    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <button
                    type="button"
                    aria-label="Open account menu"
                    className={cn(
                        'social-focus group flex items-center text-left transition-[background-color,transform,border-color] active:translate-y-px',
                        compact
                            ? 'size-11 justify-center rounded-full'
                            : 'w-full gap-3 rounded-xl px-2 py-2 hover:bg-secondary',
                    )}
                >
                    <AvatarMark name={user.name} className="size-9" />
                    {!compact && (
                        <>
                            <span className="min-w-0 flex-1">
                                <span className="block truncate text-sm font-extrabold">
                                    {user.name}
                                </span>
                                <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                                    @{user.handle}
                                </span>
                            </span>
                            <Settings2
                                className="size-4 text-muted-foreground transition-transform group-hover:rotate-12"
                                aria-hidden="true"
                            />
                        </>
                    )}
                </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
                className="w-64 rounded-2xl p-2"
                align={compact ? 'end' : 'start'}
                side={compact ? 'bottom' : 'right'}
                sideOffset={12}
            >
                <UserMenuContent user={user} />
            </DropdownMenuContent>
        </DropdownMenu>
    );
}

function ThemeButton() {
    const { resolvedAppearance, updateAppearance } = useAppearance();
    const dark = resolvedAppearance === 'dark';
    const Icon = dark ? Sun : Moon;

    return (
        <button
            type="button"
            className="social-focus grid size-11 shrink-0 place-items-center rounded-full text-muted-foreground hover:bg-secondary"
            onClick={() => updateAppearance(dark ? 'light' : 'dark')}
            aria-label={dark ? 'Use light mode' : 'Use dark mode'}
        >
            <Icon className="size-5" aria-hidden="true" />
        </button>
    );
}

export function DesktopSocialNav() {
    const {
        auth,
        draftSummary,
        messageSummary,
        notificationSummary,
        videoEnabled,
    } = usePage().props;
    const { isCurrentOrParentUrl } = useCurrentUrl();

    return (
        <aside className="fixed inset-y-0 left-0 z-40 hidden w-(--rail) border-r bg-card px-4 py-4 lg:flex lg:flex-col">
            <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-1 py-1">
                <div className="flex items-center justify-between">
                    <SocialLogo className="pl-1" />
                    <ThemeButton />
                </div>

                <Link
                    href="/search"
                    aria-label="Search across your community"
                    className="social-focus mt-6 flex min-h-11 items-center gap-3 rounded-xl border border-border bg-background px-3 text-sm font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground aria-current:border-primary/40 aria-current:text-primary"
                    aria-current={
                        isCurrentOrParentUrl('/search') ? 'page' : undefined
                    }
                >
                    <Search className="size-4.5" aria-hidden />
                    Search
                </Link>
                <nav aria-label="Primary navigation">
                    {sections.map((section) => (
                        <div key={section.title} className="mt-6">
                            <p className="mb-2 px-3 text-[0.66rem] font-bold tracking-[0.14em] text-muted-foreground uppercase">
                                {section.title}
                            </p>
                            {section.items
                                .filter(
                                    (item) =>
                                        videoEnabled || item.href !== '/reels',
                                )
                                .map((item) => {
                                    const active = isCurrentOrParentUrl(
                                        item.href,
                                    );
                                    const Icon = item.icon;
                                    const badgeCount =
                                        item.href === '/notifications'
                                            ? notificationSummary.unreadCount
                                            : item.href === '/messages'
                                              ? messageSummary.unreadCount
                                              : item.href === '/drafts'
                                                ? draftSummary.count
                                                : 0;

                                    return (
                                        <Link
                                            key={item.href}
                                            href={item.href}
                                            prefetch
                                            aria-current={
                                                active ? 'page' : undefined
                                            }
                                            className={cn(
                                                'social-focus group relative flex min-h-11 items-center gap-3.5 rounded-xl px-3 transition-[color,background-color,transform] active:translate-y-px',
                                                active
                                                    ? 'bg-primary/[0.085] text-primary'
                                                    : 'text-foreground/80 hover:bg-secondary hover:text-foreground',
                                            )}
                                        >
                                            <Icon
                                                className="size-[1.15rem] shrink-0"
                                                strokeWidth={
                                                    active ? 2.25 : 1.8
                                                }
                                                aria-hidden
                                            />
                                            <span className="min-w-0 flex-1">
                                                <span
                                                    className={
                                                        active
                                                            ? 'block text-[0.94rem] font-bold'
                                                            : 'block text-[0.94rem] font-medium'
                                                    }
                                                >
                                                    {item.title}
                                                </span>
                                                <span className="sr-only">
                                                    {item.subtitle}
                                                </span>
                                            </span>
                                            {badgeCount > 0 && (
                                                <span
                                                    className={cn(
                                                        'flex min-w-6 items-center justify-center rounded-full px-1.5 py-1 text-[0.62rem] font-black tabular-nums',
                                                        item.href === '/drafts'
                                                            ? 'bg-secondary text-foreground'
                                                            : 'bg-primary text-primary-foreground',
                                                    )}
                                                >
                                                    {badgeCount > 99
                                                        ? '99+'
                                                        : badgeCount}
                                                </span>
                                            )}
                                        </Link>
                                    );
                                })}
                        </div>
                    ))}
                </nav>

                <Button
                    asChild
                    size="lg"
                    className="mt-5 min-h-11 w-full rounded-xl"
                >
                    <Link href="/compose">
                        <Feather className="size-4.5" aria-hidden="true" />
                        Share an update
                    </Link>
                </Button>
            </div>
            <div className="mt-4 border-t pt-3">
                {auth.user && <UserButton user={auth.user} />}
            </div>
        </aside>
    );
}

export function MobileSocialHeader() {
    const { auth, notificationSummary } = usePage().props;

    return (
        <header className="sticky top-0 z-40 flex h-15 items-center justify-between border-b border-border/65 bg-card/88 px-3 backdrop-blur-xl lg:hidden">
            <div className="flex items-center">
                <SocialLogo compact />
                <ThemeButton />
            </div>
            <span className="absolute left-1/2 hidden -translate-x-1/2 text-sm font-black tracking-[-0.025em] sm:block">
                Lineweb Social
            </span>
            {auth.user ? (
                <div className="flex items-center gap-1.5">
                    <Link
                        href="/search"
                        aria-label="Search"
                        className="social-focus flex size-11 items-center justify-center rounded-full bg-secondary text-primary transition-colors hover:bg-primary/10"
                    >
                        <Search className="size-5" aria-hidden="true" />
                    </Link>
                    <Link
                        href="/saved"
                        aria-label="Saved posts"
                        className="social-focus flex size-11 items-center justify-center rounded-full text-foreground transition-colors hover:bg-secondary"
                    >
                        <Bookmark className="size-5" aria-hidden="true" />
                    </Link>
                    <Link
                        href="/notifications"
                        aria-label={`Notifications${notificationSummary.unreadCount > 0 ? `, ${notificationSummary.unreadCount} unread` : ''}`}
                        className="social-focus relative flex size-11 items-center justify-center rounded-full text-foreground transition-colors hover:bg-secondary"
                    >
                        <Bell className="size-5" aria-hidden="true" />
                        {notificationSummary.unreadCount > 0 && (
                            <span className="absolute top-1.5 right-1.5 size-2.5 rounded-full bg-coral ring-2 ring-card" />
                        )}
                    </Link>
                    <UserButton user={auth.user} compact />
                </div>
            ) : (
                <Link
                    href="/login"
                    className="social-focus rounded-full px-3 py-2 text-sm font-extrabold"
                >
                    Log in
                </Link>
            )}
        </header>
    );
}

export function MobileSocialTabs() {
    const { auth, messageSummary, videoEnabled } = usePage().props;
    const { isCurrentOrParentUrl } = useCurrentUrl();
    const mobileItems = [
        { title: 'Home', href: '/feed', icon: Home },
        { title: 'Spaces', href: '/spaces', icon: Compass },
        { title: 'Post', href: '/compose', icon: Feather, primary: true },
        ...(videoEnabled
            ? [{ title: 'Reels', href: '/reels', icon: Film }]
            : []),
        {
            title: 'Messages',
            href: '/messages',
            icon: MessageCircle,
            unread: messageSummary.unreadCount,
        },
        ...(!videoEnabled
            ? [
                  {
                      title: 'Profile',
                      href: auth.user
                          ? `/people/${auth.user.handle}`
                          : '/login',
                      icon: UserRound,
                  },
              ]
            : []),
    ] as const;

    return (
        <nav
            className="fixed inset-x-0 bottom-0 z-50 border-t bg-card/95 px-2 pt-1.5 pb-[max(.5rem,env(safe-area-inset-bottom))] shadow-[0_-4px_20px_-12px_rgba(15,23,42,.12)] backdrop-blur-xl lg:hidden"
            aria-label="Mobile navigation"
        >
            <div className="mx-auto grid max-w-md grid-cols-5">
                {mobileItems.map((item) => {
                    const active = isCurrentOrParentUrl(
                        item.href.split('#')[0],
                    );
                    const primary = 'primary' in item && item.primary;
                    const Icon = item.icon;

                    return (
                        <Link
                            key={item.title}
                            href={item.href}
                            aria-current={
                                active && !primary ? 'page' : undefined
                            }
                            className="social-focus group flex min-h-12 flex-col items-center justify-center gap-1 rounded-xl text-[0.66rem] font-bold text-muted-foreground aria-current:text-primary"
                        >
                            <span
                                className={cn(
                                    'relative flex size-8 items-center justify-center rounded-xl transition-[transform,background-color,color] active:scale-90',
                                    primary
                                        ? '-mt-2 size-10 rounded-[0.9rem] bg-primary text-primary-foreground shadow-[0_12px_24px_-12px_color-mix(in_oklab,var(--primary)_90%,transparent)]'
                                        : active
                                          ? 'bg-primary/10 text-primary'
                                          : 'group-hover:bg-secondary',
                                )}
                            >
                                <Icon className="size-5" strokeWidth={2.2} />
                                {'unread' in item &&
                                    typeof item.unread === 'number' &&
                                    item.unread > 0 && (
                                        <span className="absolute top-0 right-0 size-2.5 rounded-full bg-coral ring-2 ring-card" />
                                    )}
                            </span>
                            {item.title}
                        </Link>
                    );
                })}
            </div>
        </nav>
    );
}
