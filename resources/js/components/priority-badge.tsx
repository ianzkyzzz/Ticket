import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { priorityMeta } from '@/lib/ticket-meta';
import { TicketPriority } from '@/types/ticket';

export function PriorityBadge({ priority, className }: { priority: TicketPriority; className?: string }) {
    const meta = priorityMeta[priority];

    return (
        <Badge variant="outline" className={cn('border-transparent font-medium', meta.color, className)}>
            {meta.label}
        </Badge>
    );
}
