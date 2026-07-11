import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { statusMeta } from '@/lib/ticket-meta';
import { TicketStatus } from '@/types/ticket';

export function StatusBadge({ status, className }: { status: TicketStatus; className?: string }) {
    const meta = statusMeta[status];

    return (
        <Badge variant="outline" className={cn('border-transparent font-medium', meta.color, className)}>
            {meta.label}
        </Badge>
    );
}
