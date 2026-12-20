import { Head, Link, router, useForm } from '@inertiajs/react';
import {
    ArrowLeft,
    ArrowDown,
    Flag,
    FlagOff,
    LockKeyhole,
    MessageCircle,
    Send,
    ShieldCheck,
    UsersRound,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import InputError from '@/components/input-error';
import { MessageReportDialog } from '@/components/messages/message-report-dialog';
import type {
    MessageReportReason,
    ReportableMessage,
} from '@/components/messages/message-report-dialog';
import { AvatarMark } from '@/components/social/avatar-mark';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useConversationActivity } from './use-conversation-activity';

type Person = {
    name: string;
    handle: string;
};

type ConversationSummary = {
    id: number;
    url: string;
    other: Person;
    lastMessage: {
        body: string | null;
        createdAt: string | null;
        isOwn: boolean;
    };
    unread: boolean;
};

type ThreadMessage = {
    id: number;
    body: string;
    createdAt: string | null;
    isOwn: boolean;
    canReport: boolean;
    hasReported: boolean;
    reportUrl: string | null;
};

type ActiveThread = {
    id: number;
    other: Person;
    canSend: boolean;
    hasUnread: boolean;
    historyLimited: boolean;
    messages: ThreadMessage[];
};

type MessagesProps = {
    conversations: ConversationSummary[];
    active: ActiveThread | null;
    composeTarget: Person | null;
    reportReasons: MessageReportReason[];
    status?: string;
};

const timestamp = (value: string | null) =>
    value
        ? new Intl.DateTimeFormat(undefined, {
              dateStyle: 'medium',
              timeStyle: 'short',
          }).format(new Date(value))
        : '';

export default function Messages({
    conversations,
    active,
    composeTarget,
    reportReasons,
    status,
}: MessagesProps) {
    const showingThread = active !== null || composeTarget !== null;

    return (
        <>
            <Head title="Messages" />
            <main className="social-page max-w-[82rem]">
                <header
                    className={cn(
                        'social-page-heading',
                        showingThread && 'hidden lg:block',
                    )}
                >
                    <p className="social-eyebrow">
                        <MessageCircle className="size-3.5" />
                        Private conversations
                    </p>
                    <h1 className="mt-2 text-3xl font-black tracking-[-0.04em] sm:text-4xl">
                        Messages
                    </h1>
                </header>

                {status && (
                    <div
                        role="status"
                        className={
                            status === 'Message sent.'
                                ? 'sr-only'
                                : 'mt-5 rounded-2xl border border-primary/20 bg-primary/8 px-4 py-3 text-sm font-bold'
                        }
                    >
                        {status}
                    </div>
                )}

                <div className="grid min-h-96 overflow-hidden rounded-[1.6rem] border border-border/80 bg-card shadow-[0_24px_70px_-48px_rgba(15,23,42,.48)] lg:mt-5 lg:grid-cols-[22rem_minmax(0,1fr)]">
                    <section
                        className={cn(
                            'min-w-0 border-border/75 lg:border-r',
                            showingThread && 'hidden lg:block',
                        )}
                        aria-labelledby="conversation-list-title"
                    >
                        <div className="border-b border-border/75 px-5 py-5">
                            <h2
                                id="conversation-list-title"
                                className="font-black tracking-tight"
                            >
                                Inbox
                            </h2>
                            <p className="mt-1 text-xs font-semibold text-muted-foreground">
                                Your 50 most recent conversations
                            </p>
                        </div>

                        {conversations.length === 0 ? (
                            <div className="px-6 py-16 text-center">
                                <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-primary/8 text-primary">
                                    <MessageCircle
                                        className="size-6"
                                        aria-hidden="true"
                                    />
                                </span>
                                <h3 className="mt-4 font-black">
                                    No conversations yet.
                                </h3>
                                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                                    Open a visible member profile to start a
                                    private conversation.
                                </p>
                                <Button
                                    asChild
                                    variant="outline"
                                    className="mt-5 rounded-xl"
                                >
                                    <Link href="/people">
                                        <UsersRound
                                            className="size-4"
                                            aria-hidden="true"
                                        />
                                        Browse people
                                    </Link>
                                </Button>
                            </div>
                        ) : (
                            <ul className="divide-y divide-border/70 lg:max-h-[calc(100dvh-20rem)] lg:overflow-y-auto">
                                {conversations.map((conversation) => (
                                    <ConversationRow
                                        key={conversation.id}
                                        conversation={conversation}
                                        active={active?.id === conversation.id}
                                    />
                                ))}
                            </ul>
                        )}
                    </section>

                    {active ? (
                        <ConversationThread
                            key={active.id}
                            thread={active}
                            reportReasons={reportReasons}
                        />
                    ) : composeTarget ? (
                        <NewConversation
                            key={composeTarget.handle}
                            target={composeTarget}
                        />
                    ) : (
                        <section className="hidden min-w-0 items-center justify-center p-8 text-center lg:flex">
                            <div className="max-w-sm">
                                <span className="mx-auto flex size-16 items-center justify-center rounded-[1.4rem] bg-secondary text-primary">
                                    <MessageCircle
                                        className="size-7"
                                        aria-hidden="true"
                                    />
                                </span>
                                <h2 className="mt-5 text-xl font-black tracking-tight">
                                    Choose a conversation
                                </h2>
                                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                                    Messages stay between the two participants.
                                    Blocking stops new messages while preserving
                                    existing history.
                                </p>
                            </div>
                        </section>
                    )}
                </div>

                <div className="mt-4 flex items-start gap-3 rounded-2xl border border-border/75 bg-card/70 px-4 py-3 text-xs leading-5 text-muted-foreground">
                    <ShieldCheck
                        className="mt-0.5 size-4 shrink-0 text-primary"
                        aria-hidden="true"
                    />
                    <p>
                        Access is participant-only and protected by account
                        blocks. Messages are not end-to-end encrypted; server
                        operators retain normal database access.
                    </p>
                </div>
            </main>
        </>
    );
}

function ConversationRow({
    conversation,
    active,
}: {
    conversation: ConversationSummary;
    active: boolean;
}) {
    return (
        <li>
            <Link
                href={conversation.url}
                className={cn(
                    'social-focus relative flex min-h-20 items-center gap-3 px-4 py-3 transition-colors hover:bg-secondary/60',
                    active && 'bg-primary/[0.07]',
                )}
            >
                <AvatarMark
                    name={conversation.other.name}
                    className="size-11"
                />
                <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-3">
                        <span className="truncate text-sm font-extrabold">
                            {conversation.other.name}
                        </span>
                        <span className="shrink-0 text-[0.65rem] font-semibold text-muted-foreground">
                            {timestamp(
                                conversation.lastMessage.createdAt,
                            ).replace(/, \d{1,2}:\d{2}.*/, '')}
                        </span>
                    </span>
                    <span
                        className={cn(
                            'mt-1 block truncate text-xs',
                            conversation.unread
                                ? 'font-extrabold text-foreground'
                                : 'font-medium text-muted-foreground',
                        )}
                    >
                        {conversation.lastMessage.isOwn ? 'You: ' : ''}
                        {conversation.lastMessage.body}
                    </span>
                </span>
                {conversation.unread && (
                    <span
                        className="size-2.5 shrink-0 rounded-full bg-coral"
                        aria-label="Unread messages"
                    />
                )}
            </Link>
        </li>
    );
}

function ConversationThread({
    thread,
    reportReasons,
}: {
    thread: ActiveThread;
    reportReasons: MessageReportReason[];
}) {
    const [selectedMessage, setSelectedMessage] =
        useState<ReportableMessage | null>(null);
    const last = thread.messages.at(-1);
    const live = useConversationActivity(
        thread.id,
        last?.id ?? null,
        thread.canSend,
    );
    const log = useRef<HTMLDivElement>(null);
    const [atEnd, setAtEnd] = useState(true);
    const lastId = last?.id;
    useEffect(() => {
        if (!thread.hasUnread || !lastId || !atEnd) {
            return;
        }

        const read = () => {
            if (document.hidden) {
                return;
            }

            document.removeEventListener('visibilitychange', read);
            router.post(
                `/messages/${thread.id}/read`,
                { through: lastId },
                {
                    preserveScroll: true,
                    preserveState: true,
                    showProgress: false,
                    only: ['active', 'conversations', 'messageSummary'],
                },
            );
        };
        document.addEventListener('visibilitychange', read);
        read();

        return () => document.removeEventListener('visibilitychange', read);
    }, [thread.hasUnread, thread.id, lastId, atEnd]);

    const previous = useRef<number | undefined>(undefined);
    const jump = () => {
        if (log.current) {
            log.current.scrollTop = log.current.scrollHeight;
        }
    };

    useEffect(() => {
        if (previous.current !== last?.id && (atEnd || last?.isOwn)) {
            jump();
        }

        previous.current = last?.id;
    }, [last?.id, last?.isOwn, atEnd]);

    return (
        <>
            <section
                className="flex h-[calc(100dvh-12rem)] min-h-96 min-w-0 flex-col lg:h-[calc(100dvh-14rem)]"
                aria-label="Conversation"
            >
                <div className="flex min-h-[4.75rem] items-center gap-3 border-b border-border/75 px-4 py-3 sm:px-5">
                    <Link
                        href="/messages"
                        aria-label="Back to inbox"
                        className="social-focus flex size-10 shrink-0 items-center justify-center rounded-xl hover:bg-secondary lg:hidden"
                    >
                        <ArrowLeft className="size-5" aria-hidden="true" />
                    </Link>
                    <AvatarMark name={thread.other.name} className="size-10" />
                    <div className="min-w-0 flex-1">
                        <Link
                            href={`/people/${thread.other.handle}`}
                            className="block truncate font-black hover:underline"
                        >
                            {thread.other.name}
                        </Link>
                        <p
                            role="status"
                            className={cn(
                                'truncate text-xs font-semibold text-muted-foreground',
                                live.activity && 'text-primary',
                            )}
                        >
                            {live.offline
                                ? 'Reconnecting…'
                                : live.activity === 'typing'
                                  ? 'Typing…'
                                  : live.activity === 'here'
                                    ? 'In this chat'
                                    : '@' + thread.other.handle}
                        </p>
                    </div>
                    <LockKeyhole
                        className="size-4 text-muted-foreground"
                        aria-label="Participant-only conversation"
                    />
                </div>

                <div
                    ref={log}
                    role="log"
                    aria-label="Messages"
                    tabIndex={0}
                    onScroll={({ currentTarget: node }) =>
                        setAtEnd(
                            node.scrollHeight -
                                node.clientHeight -
                                node.scrollTop <
                                36,
                        )
                    }
                    className="social-focus flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto overscroll-contain bg-secondary/35 px-3 py-5 sm:px-6"
                >
                    {thread.historyLimited && (
                        <p className="text-center text-xs font-semibold text-muted-foreground">
                            Showing the 50 most recent messages.
                        </p>
                    )}
                    {thread.messages.map((message) => (
                        <div
                            key={message.id}
                            className={cn(
                                'flex',
                                message.isOwn ? 'justify-end' : 'justify-start',
                            )}
                        >
                            <div
                                className={cn(
                                    'max-w-[86%] rounded-[1.25rem] px-4 py-3 sm:max-w-[70%]',
                                    message.isOwn
                                        ? 'rounded-br-md bg-primary text-primary-foreground'
                                        : 'rounded-bl-md border border-border/75 bg-card',
                                )}
                            >
                                <p className="text-sm leading-6 wrap-anywhere whitespace-pre-wrap">
                                    {message.body}
                                </p>
                                <div
                                    className={cn(
                                        'mt-1.5 flex min-h-10 items-center gap-2',
                                        message.isOwn
                                            ? 'justify-end'
                                            : 'justify-between',
                                    )}
                                >
                                    <time
                                        dateTime={
                                            message.createdAt ?? undefined
                                        }
                                        className={cn(
                                            'text-[0.62rem] font-semibold',
                                            message.isOwn
                                                ? 'text-primary-foreground/65'
                                                : 'text-muted-foreground',
                                        )}
                                    >
                                        {timestamp(message.createdAt)}
                                    </time>
                                    {!message.isOwn &&
                                        (message.hasReported ? (
                                            <span className="inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2 text-[0.68rem] font-extrabold text-muted-foreground">
                                                <FlagOff
                                                    className="size-3.5"
                                                    aria-hidden="true"
                                                />
                                                Reported
                                            </span>
                                        ) : message.canReport &&
                                          message.reportUrl ? (
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setSelectedMessage({
                                                        id: message.id,
                                                        body: message.body,
                                                        reportUrl:
                                                            message.reportUrl!,
                                                    })
                                                }
                                                className="social-focus inline-flex min-h-10 items-center gap-1.5 rounded-lg px-2 text-[0.68rem] font-extrabold text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                                            >
                                                <Flag
                                                    className="size-3.5"
                                                    aria-hidden="true"
                                                />
                                                Report
                                            </button>
                                        ) : null)}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {!atEnd && (
                    <button
                        className="social-focus flex min-h-10 items-center justify-center gap-1 bg-primary/10 text-xs font-bold text-primary"
                        onClick={jump}
                    >
                        <ArrowDown className="size-4" /> Jump to latest
                    </button>
                )}
                {thread.canSend ? (
                    <MessageComposer
                        action={`/messages/${thread.id}`}
                        live={live}
                    />
                ) : (
                    <div className="border-t border-border/75 px-5 py-4">
                        <p className="rounded-xl bg-secondary px-4 py-3 text-center text-sm font-bold text-muted-foreground">
                            New messages are unavailable because one participant
                            blocked the other.
                        </p>
                    </div>
                )}
            </section>

            <MessageReportDialog
                message={selectedMessage}
                reasons={reportReasons}
                open={selectedMessage !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setSelectedMessage(null);
                    }
                }}
            />
        </>
    );
}

function NewConversation({ target }: { target: Person }) {
    return (
        <section
            className="flex min-w-0 flex-col"
            aria-label="New conversation"
        >
            <div className="flex min-h-[4.75rem] items-center gap-3 border-b border-border/75 px-4 py-3 sm:px-5">
                <Link
                    href="/messages"
                    aria-label="Back to inbox"
                    className="social-focus flex size-10 shrink-0 items-center justify-center rounded-xl hover:bg-secondary lg:hidden"
                >
                    <ArrowLeft className="size-5" aria-hidden="true" />
                </Link>
                <AvatarMark name={target.name} className="size-10" />
                <div className="min-w-0">
                    <p className="truncate font-black">{target.name}</p>
                    <p className="truncate text-xs font-semibold text-muted-foreground">
                        New private conversation
                    </p>
                </div>
            </div>
            <div className="flex min-h-[25rem] flex-1 items-center justify-center bg-background/45 p-6 text-center">
                <div className="max-w-sm">
                    <MessageCircle className="mx-auto size-9 text-primary" />
                    <h2 className="mt-4 text-xl font-black">
                        Start with a useful message.
                    </h2>
                    <p className="mt-2 text-sm leading-6 text-muted-foreground">
                        The conversation is created only when you send. A block
                        in either direction prevents delivery.
                    </p>
                </div>
            </div>
            <MessageComposer action={`/messages/new/${target.handle}`} />
        </section>
    );
}

function MessageComposer({
    action,
    live,
}: {
    action: string;
    live?: ReturnType<typeof useConversationActivity>;
}) {
    const { data, setData, post, processing, errors, reset } = useForm({
        body: '',
    });

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        post(action, {
            preserveScroll: true,
            onSuccess: () => {
                live?.typing(false);
                reset('body');
            },
        });
    };

    return (
        <form
            onSubmit={submit}
            className="border-t border-border/75 bg-card px-3 pt-3 pb-1 sm:px-5"
        >
            <div className="flex items-end gap-2">
                <label className="min-w-0 flex-1">
                    <span className="sr-only">Message</span>
                    <textarea
                        value={data.body}
                        onChange={(event) => {
                            setData('body', event.target.value);

                            if (live?.share) {
                                live.typing(!!event.target.value.trim());
                            }
                        }}
                        onBlur={() => live?.typing(false)}
                        placeholder="Write a message…"
                        maxLength={2000}
                        rows={2}
                        required
                        className="social-inset social-focus min-h-12 w-full resize-none px-4 py-3 text-sm leading-6"
                    />
                </label>
                <Button
                    type="submit"
                    size="icon"
                    disabled={processing || data.body.trim() === ''}
                    aria-label="Send message"
                    className="size-12 shrink-0 rounded-xl"
                >
                    <Send className="size-4.5" aria-hidden="true" />
                </Button>
            </div>
            <InputError message={errors.body} />
            <div className="flex items-center justify-between gap-2 px-1">
                {live && (
                    <label className="flex min-h-11 cursor-pointer items-center gap-2 text-xs font-semibold text-muted-foreground">
                        <input
                            type="checkbox"
                            className="size-4 shrink-0 accent-primary"
                            checked={live.share}
                            onChange={(event) =>
                                live.setShare(event.target.checked)
                            }
                        />
                        Share presence and typing in this chat
                    </label>
                )}
                <span className="ml-auto text-[0.65rem] font-semibold text-muted-foreground">
                    {data.body.length.toLocaleString()} / 2,000
                </span>
            </div>
        </form>
    );
}

Messages.layout = { breadcrumbs: [{ title: 'Messages', href: '/messages' }] };
