import { router } from '@inertiajs/react';
import { BellPlus, BellRing } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

export function WatchButton({
    kind,
    id,
    active,
}: {
    kind: 'topics' | 'threads';
    id: number;
    active: boolean;
}) {
    const [busy, setBusy] = useState(false);
    const Icon = active ? BellRing : BellPlus;
    const label = kind === 'topics' ? 'topic' : 'thread';
    const toggle = () => {
        setBusy(true);
        router.visit(`/watching/${kind}/${id}`, {
            method: active ? 'delete' : 'put',
            preserveScroll: true,
            preserveState: true,
            onFinish: () => setBusy(false),
            onError: (errors) =>
                toast.error(
                    errors.watch || 'Could not change your watch list.',
                ),
            onSuccess: () => {
                if (active) {
                    toast.success(`Stopped watching this ${label}.`);
                } else {
                    toast.success(`Watching this ${label}.`, {
                        action: {
                            label: 'Open radar',
                            onClick: () => router.get('/watching'),
                        },
                    });
                }
            },
        });
    };

    return (
        <button
            type="button"
            onClick={toggle}
            disabled={busy}
            aria-pressed={active}
            aria-label={`${active ? 'Stop watching' : 'Watch'} ${label}`}
            className={`social-focus inline-flex min-h-10 items-center gap-1.5 rounded-xl px-3 text-xs font-bold disabled:opacity-60 ${kind === 'topics' ? 'bg-mint text-slate-950 hover:opacity-90' : active ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-secondary'}`}
        >
            <Icon className="size-4" aria-hidden />
            {active ? 'Watching' : `Watch ${label}`}
        </button>
    );
}
