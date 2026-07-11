import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { router } from '@inertiajs/react';
import { Bell } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';

interface NotificationData {
    ticket_id: number;
    ticket_number: string;
    subject: string;
    message: string;
    url: string;
}

interface AppNotification {
    id: string;
    data: NotificationData;
    read_at: string | null;
    created_at: string;
}

const POLL_INTERVAL = 20_000;

export function NotificationBell() {
    const [count, setCount] = useState(0);
    const [notifications, setNotifications] = useState<AppNotification[]>([]);
    const [open, setOpen] = useState(false);
    const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

    const fetchCount = useCallback(async () => {
        try {
            const res = await fetch(route('notifications.unread-count'), { headers: { Accept: 'application/json' } });
            if (res.ok) {
                const json = await res.json();
                setCount(json.count ?? 0);
            }
        } catch {
            // network error — silently ignore
        }
    }, []);

    const fetchNotifications = useCallback(async () => {
        try {
            const res = await fetch(route('notifications.index'), { headers: { Accept: 'application/json' } });
            if (res.ok) {
                const json = await res.json();
                setNotifications(json);
            }
        } catch {
            // silently ignore
        }
    }, []);

    useEffect(() => {
        fetchCount();
        timerRef.current = setInterval(fetchCount, POLL_INTERVAL);
        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
        };
    }, [fetchCount]);

    const handleOpen = (isOpen: boolean) => {
        setOpen(isOpen);
        if (isOpen) fetchNotifications();
    };

    const markRead = async (id: string, url: string) => {
        await fetch(route('notifications.read', id), { method: 'POST', headers: { 'X-XSRF-TOKEN': csrfToken(), Accept: 'application/json' } });
        setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read_at: new Date().toISOString() } : n)));
        setCount((c) => Math.max(0, c - 1));
        setOpen(false);
        router.visit(url);
    };

    const markAllRead = async () => {
        await fetch(route('notifications.read-all'), { method: 'POST', headers: { 'X-XSRF-TOKEN': csrfToken(), Accept: 'application/json' } });
        setNotifications((prev) => prev.map((n) => ({ ...n, read_at: n.read_at ?? new Date().toISOString() })));
        setCount(0);
    };

    return (
        <DropdownMenu open={open} onOpenChange={handleOpen}>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="relative">
                    <Bell className="h-5 w-5" />
                    {count > 0 && (
                        <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-white">
                            {count > 9 ? '9+' : count}
                        </span>
                    )}
                    <span className="sr-only">Notifications</span>
                </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end" className="w-80">
                <div className="flex items-center justify-between px-3 py-2">
                    <DropdownMenuLabel className="p-0">Notifications</DropdownMenuLabel>
                    {count > 0 && (
                        <button onClick={markAllRead} className="text-xs text-muted-foreground hover:text-foreground">
                            Mark all read
                        </button>
                    )}
                </div>
                <DropdownMenuSeparator />

                {notifications.length === 0 ? (
                    <div className="px-3 py-6 text-center text-sm text-muted-foreground">No notifications</div>
                ) : (
                    notifications.map((n) => (
                        <DropdownMenuItem
                            key={n.id}
                            className="flex cursor-pointer flex-col items-start gap-0.5 px-3 py-2"
                            onClick={() => markRead(n.id, n.data.url)}
                        >
                            <div className="flex w-full items-center gap-2">
                                {!n.read_at && <span className="h-2 w-2 shrink-0 rounded-full bg-primary" />}
                                <span className={`text-sm leading-snug ${!n.read_at ? 'font-medium' : ''}`}>{n.data.message}</span>
                            </div>
                            <span className="text-xs text-muted-foreground">{new Date(n.created_at).toLocaleString()}</span>
                        </DropdownMenuItem>
                    ))
                )}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}

function csrfToken(): string {
    const match = document.cookie.match(/(?:^|;\s*)XSRF-TOKEN=([^;]*)/);
    return match ? decodeURIComponent(match[1]) : '';
}
