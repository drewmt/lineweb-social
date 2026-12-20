import AppLogoIcon from '@/components/app-logo-icon';
import { cn } from '@/lib/utils';

export function Wordmark({
    compact = false,
    inverse = false,
}: {
    compact?: boolean;
    inverse?: boolean;
}) {
    return (
        <>
            <span
                className={cn(
                    'grid size-10 shrink-0 place-items-center rounded-[0.85rem] shadow-[inset_0_1px_1px_#ffffff54]',
                    inverse
                        ? 'bg-white text-[#264fdb]'
                        : 'bg-linear-to-br from-[#4d73ff] to-[#183ac0] text-white',
                )}
            >
                <AppLogoIcon className="size-8" />
            </span>
            {!compact && (
                <span className="text-[1.13rem] leading-none font-bold tracking-[-0.045em] whitespace-nowrap">
                    Lineweb{' '}
                    <span className={inverse ? 'text-white' : 'text-primary'}>
                        Social
                    </span>
                </span>
            )}
        </>
    );
}
