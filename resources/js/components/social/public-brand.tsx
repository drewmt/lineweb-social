import { Link } from '@inertiajs/react';
import { Wordmark } from '@/components/social/wordmark';
import { cn } from '@/lib/utils';

type PublicBrandProps = {
    className?: string;
    inverse?: boolean;
};

export default function PublicBrand({
    className,
    inverse = false,
}: PublicBrandProps) {
    return (
        <Link
            href="/"
            className={cn(
                'social-focus inline-flex items-center gap-2.5 rounded-xl',
                className,
            )}
            aria-label="Lineweb Social home"
        >
            <Wordmark inverse={inverse} />
        </Link>
    );
}
