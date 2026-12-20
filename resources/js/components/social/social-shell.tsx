import type { PropsWithChildren } from 'react';
import {
    DesktopSocialNav,
    MobileSocialHeader,
    MobileSocialTabs,
} from './social-nav';

export function SocialShell({ children }: PropsWithChildren) {
    return (
        <div className="min-h-dvh bg-background text-foreground [--rail:16rem] 2xl:[--rail:17rem]">
            <DesktopSocialNav />
            <MobileSocialHeader />
            <div className="relative min-h-dvh pb-28 lg:pb-0 lg:pl-(--rail)">
                {children}
            </div>
            <MobileSocialTabs />
        </div>
    );
}
