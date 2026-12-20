import { CalendarClock, CalendarDays, Clock3, Sunrise } from 'lucide-react';
import { useState } from 'react';
import { localInstants, localTime } from '@/components/social/schedule-time';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';

type Props = {
    space: { name: string; visibility: string };
    current?: string;
    disabled: boolean;
    error?: string;
    onConfirm: (utc: string) => void;
};

function preset(days: number) {
    const date = new Date();

    if (days === 0) {
        return new Date(date.getTime() + 3600000);
    }

    date.setDate(date.getDate() + days);
    date.setHours(9, 0, 0, 0);

    return date;
}

export function SchedulePost({
    space,
    current,
    onConfirm,
    disabled,
    error,
}: Props) {
    const [open, setOpen] = useState(false);
    const [value, setValue] = useState('');
    const [now, setNow] = useState(0);
    const [offset, setOffset] = useState<number | null>(null);
    const options = localInstants(value);
    const date =
        options.length === 1
            ? options[0]
            : options.find((option) => option.getTimezoneOffset() === offset);
    const valid =
        date && date.getTime() > now && date.getTime() <= now + 90 * 86400000;
    const select = (instant: Date) => {
        setValue(localTime(instant));
        setOffset(instant.getTimezoneOffset());
    };
    const label = current ? 'Reschedule' : 'Schedule for later';

    return (
        <Dialog
            open={open}
            onOpenChange={(next) => {
                if (next) {
                    setNow(Date.now());
                    select(current ? new Date(current) : preset(1));
                }

                setOpen(next);
            }}
        >
            <DialogTrigger asChild>
                <Button
                    type="button"
                    disabled={disabled}
                    variant={current ? 'outline' : 'ghost'}
                    className="min-h-11 rounded-xl text-primary"
                >
                    <CalendarClock className="size-4" aria-hidden />
                    {label}
                </Button>
            </DialogTrigger>
            <DialogContent className="max-h-[90dvh] gap-5 overflow-y-auto rounded-3xl p-4 sm:max-w-md sm:p-6">
                <DialogHeader className="text-left">
                    <span className="mb-1 grid size-11 place-items-center rounded-2xl bg-primary/10 text-primary">
                        <CalendarDays className="size-5" aria-hidden />
                    </span>
                    <DialogTitle className="text-2xl font-black tracking-tight">
                        {label}
                    </DialogTitle>
                    <DialogDescription>
                        Publish to{' '}
                        <strong className="wrap-anywhere text-foreground">
                            {space.name}
                        </strong>{' '}
                        · {space.visibility} Space. Only you can see this until
                        then.
                    </DialogDescription>
                </DialogHeader>
                <div className="flex flex-wrap gap-2">
                    {[
                        { label: 'In 1 hour', days: 0, icon: Clock3 },
                        { label: 'Tomorrow, 9 AM', days: 1, icon: Sunrise },
                        { label: 'In a week', days: 7, icon: CalendarDays },
                    ].map(({ label, days, icon: Icon }) => (
                        <button
                            className="social-focus flex min-h-10 items-center gap-1.5 rounded-xl border px-2.5 text-xs font-bold hover:bg-secondary"
                            type="button"
                            key={days}
                            onClick={() => select(preset(days))}
                        >
                            <Icon
                                className="size-3.5 text-primary"
                                aria-hidden
                            />
                            {label}
                        </button>
                    ))}
                </div>
                <label className="grid min-w-0 gap-2 text-sm font-bold">
                    Date and time
                    <input
                        type="datetime-local"
                        value={value}
                        onChange={(e) => {
                            setValue(e.target.value);
                            setOffset(null);
                        }}
                        className="social-focus min-h-12 w-full min-w-0 rounded-xl border bg-card px-3 text-base dark:scheme-dark"
                    />
                </label>
                {options.length > 1 && (
                    <fieldset>
                        <legend className="text-sm font-bold">
                            This time occurs twice. Which one?
                        </legend>
                        {options.map((option, index) => (
                            <label
                                key={option.getTime()}
                                className="flex min-h-11 items-center gap-2 text-sm"
                            >
                                <input
                                    type="radio"
                                    name="occurrence"
                                    checked={date === option}
                                    onChange={() => select(option)}
                                />
                                {index === 0 ? 'First' : 'Second'} ·{' '}
                                {option.toLocaleTimeString(undefined, {
                                    hour: 'numeric',
                                    minute: '2-digit',
                                    timeZoneName: 'shortOffset',
                                })}
                            </label>
                        ))}
                    </fieldset>
                )}
                <div
                    aria-live="polite"
                    className="rounded-2xl bg-secondary/60 p-4 text-sm"
                >
                    <div className="font-bold">
                        {valid
                            ? date.toLocaleString(undefined, {
                                  weekday: 'long',
                                  month: 'short',
                                  day: 'numeric',
                                  hour: 'numeric',
                                  minute: '2-digit',
                                  timeZoneName: 'short',
                              })
                            : value && options.length === 0
                              ? 'This local time does not exist. Choose another time.'
                              : options.length > 1 && !date
                                ? 'Choose the first or second occurrence.'
                                : 'Choose a future time within 90 days.'}
                    </div>
                    <div className="mt-1 text-xs text-muted-foreground">
                        Local time ·{' '}
                        {Intl.DateTimeFormat().resolvedOptions().timeZone}
                    </div>
                </div>
                {error && (
                    <p role="alert" className="text-sm text-destructive">
                        {error}
                    </p>
                )}
                <Button
                    type="button"
                    disabled={
                        !valid ||
                        disabled ||
                        date.getTime() === new Date(current ?? '').getTime()
                    }
                    className="min-h-12 rounded-xl"
                    onClick={() => {
                        if (!date || date.getTime() <= Date.now()) {
                            setNow(Date.now());

                            return;
                        }

                        onConfirm(date.toISOString().replace('.000Z', 'Z'));
                    }}
                >
                    {current ? 'Update schedule' : 'Schedule post'}
                </Button>
            </DialogContent>
        </Dialog>
    );
}
