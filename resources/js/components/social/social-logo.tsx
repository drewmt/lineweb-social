import { Link } from '@inertiajs/react';
import { Wordmark } from '@/components/social/wordmark';
import { cn } from '@/lib/utils';

type SocialLogoProps = {
    compact?: boolean;
    className?: string;
};

export function SocialLogo({ compact = false, className }: SocialLogoProps) {
    return (
        <Link
            href="/feed"
            prefetch
            aria-label="Lineweb Social home"
            className={cn(
                'social-focus inline-flex items-center gap-2.5 rounded-xl',
                className,
            )}
        >
            <Wordmark compact={compact} />
        </Link>
    );
}
