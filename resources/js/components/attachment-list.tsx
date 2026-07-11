import { TicketAttachment } from '@/types/ticket';
import { Paperclip } from 'lucide-react';

function formatSize(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function AttachmentList({ attachments, downloadUrl }: { attachments: TicketAttachment[]; downloadUrl: (attachment: TicketAttachment) => string }) {
    if (attachments.length === 0) return null;

    return (
        <ul className="space-y-1">
            {attachments.map((attachment) => (
                <li key={attachment.id}>
                    <a
                        href={downloadUrl(attachment)}
                        className="flex items-center gap-2 text-sm text-primary hover:underline"
                    >
                        <Paperclip className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">{attachment.file_name}</span>
                        <span className="shrink-0 text-xs text-muted-foreground">({formatSize(attachment.file_size)})</span>
                    </a>
                </li>
            ))}
        </ul>
    );
}
