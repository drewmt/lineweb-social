import { cn } from '@/lib/utils';

const initials = (name: string) =>
    name
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0])
        .join('')
        .toUpperCase();

export function AvatarMark({
    name,
    className,
}: {
    name: string;
    className?: string;
}) {
    const index = Array.from(name).reduce(
        (hash, character) => (hash * 31 + character.charCodeAt(0)) >>> 0,
        0,
    );
    const colors = [
        '#5946af',
        '#206797',
        '#176754',
        '#974b32',
        '#304dc0',
        '#954264',
    ];

    return (
        <span
            className={cn(
                'flex shrink-0 items-center justify-center rounded-full text-xs font-extrabold text-white ring-2 ring-card',
                className,
            )}
            style={{
                backgroundColor: colors[index % colors.length],
            }}
            aria-hidden="true"
        >
            {initials(name)}
        </span>
    );
}
