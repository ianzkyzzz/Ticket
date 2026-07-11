import { CommentForm } from '@/components/comment-form';
import { CommentItem } from '@/components/comment-item';
import { Separator } from '@/components/ui/separator';
import { TicketComment } from '@/types/ticket';

export function CommentThread({ ticketId, comments }: { ticketId: number; comments: TicketComment[] }) {
    return (
        <div className="space-y-6">
            <CommentForm ticketId={ticketId} />

            {comments.length === 0 ? (
                <p className="text-sm text-muted-foreground">No comments yet.</p>
            ) : (
                <div className="space-y-6">
                    {comments.map((comment, index) => (
                        <div key={comment.id}>
                            {index > 0 && <Separator className="mb-6" />}
                            <CommentItem comment={comment} ticketId={ticketId} />
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
