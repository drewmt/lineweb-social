import { http, router } from '@inertiajs/react';
import { useCallback, useEffect, useRef, useState } from 'react';

type Activity = 'here' | 'typing' | null;
type Pulse = { latest: number | null; canSend: boolean; activity: Activity };

function request(id: number, state?: Activity | 'leave', signal?: AbortSignal) {
    return http.getClient().request({
        url: '/messages/' + id + '/activity',
        method: state ? 'post' : 'get',
        headers: { Accept: 'application/json' },
        data: state ? { state } : undefined,
        signal,
    });
}

export function useConversationActivity(
    id: number,
    latest: number | null,
    canSend: boolean,
) {
    const [share, setShare] = useState(false);
    const [activity, setActivity] = useState<Activity>(null);
    const [offline, setOffline] = useState(false);
    const typingUntil = useRef(0);

    const typing = useCallback((active: boolean) => {
        typingUntil.current = active ? Date.now() + 3500 : 0;
    }, []);

    useEffect(() => {
        const controller = new AbortController();
        const { signal } = controller;
        let timer: number | undefined;
        let pending = false;
        let refreshing = false;
        let delay = 3000;

        const check = async () => {
            if (signal.aborted || document.hidden || pending) {
                return;
            }

            window.clearTimeout(timer);
            pending = true;
            const state =
                share && canSend
                    ? typingUntil.current > Date.now()
                        ? 'typing'
                        : 'here'
                    : null;

            try {
                const response = await request(id, state, signal);

                if (signal.aborted || document.hidden) {
                    return;
                }

                const pulse: Pulse = JSON.parse(response.data);
                setActivity(pulse.activity);
                setOffline(false);
                delay = 3000;

                if (
                    !refreshing &&
                    (pulse.latest !== latest || pulse.canSend !== canSend)
                ) {
                    refreshing = true;
                    router.reload({
                        only: ['active', 'conversations', 'messageSummary'],
                        showProgress: false,
                        onFinish: () => {
                            refreshing = false;
                        },
                    });
                }
            } catch {
                if (signal.aborted) {
                    return;
                }

                setActivity(null);
                setOffline(true);
                delay = Math.min(delay * 2, 30000);

                // A block can revoke permission to share while the thread is open.
                if (share) {
                    setShare(false);
                }
            } finally {
                pending = false;

                if (!signal.aborted && !document.hidden) {
                    timer = window.setTimeout(check, delay);
                }
            }
        };
        const visibility = () => {
            if (document.hidden) {
                window.clearTimeout(timer);
                typingUntil.current = 0;
                setActivity(null);
            } else {
                void check();
            }
        };
        document.addEventListener('visibilitychange', visibility);
        void check();

        return () => {
            controller.abort();
            window.clearTimeout(timer);
            document.removeEventListener('visibilitychange', visibility);
        };
    }, [id, latest, canSend, share]);

    useEffect(() => {
        if (!share) {
            return;
        }

        return () => {
            // The short expiry also handles closed tabs and lost connections.
            void request(id, 'leave').catch(() => {});
        };
    }, [id, share]);

    return { share, setShare, activity, offline, typing };
}
