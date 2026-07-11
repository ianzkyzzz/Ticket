import { AttachmentList } from '@/components/attachment-list';
import { CommentForm } from '@/components/comment-form';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useInitials } from '@/hooks/use-initials';
import { type SharedData } from '@/types';
import { TicketComment } from '@/types/ticket';
import { router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { toast } from 'sonner';

export function CommentItem({ comment, ticketId, depth = 0 }: { comment: TicketComment; ticketId: number; depth?: number }) {
    const { auth } = usePage<SharedData>().props;
    const getInitials = useInitials();
    const [replying, setReplying] = useState(false);
    const [editing, setEditing] = useState(false);
    const [editBody, setEditBody] = useState(comment.body);

    const isAuthor = comment.user?.id === auth.user.id;
    const canModerate = isAuthor || auth.user.role === 'admin';

    const saveEdit = () => {
        router.patch(
            route('comments.update', comment.id),
            { body: editBody },
            { preserveScroll: true, onSuccess: () => { setEditing(false); toast.success('Comment updated'); } },
        );
    };

    const destroy = () => {
        if (!confirm('Delete this comment?')) return;
        router.delete(route('comments.destroy', comment.id), {
            preserveScroll: true,
            onSuccess: () => toast.success('Comment deleted'),
        });
    };

    return (
        <div className={depth > 0 ? 'ml-10 border-l pl-4' : ''}>
            <div className="flex gap-3">
                <Avatar className="h-8 w-8">
                    <AvatarFallback className="text-xs">{getInitials(comment.user?.name ?? '?')}</AvatarFallback>
                </Avatar>
                <div className="flex-1 space-y-1">
                    <div className="flex items-center gap-2 text-sm">
                        <span className="font-medium">{comment.user?.name}</span>
                        <span className="text-xs text-muted-foreground">{new Date(comment.created_at).toLocaleString()}</span>
                        {comment.is_edited && <span className="text-xs text-muted-foreground">(edited)</span>}
                    </div>

                    {editing ? (
                        <div className="space-y-2">
                            <Textarea value={editBody} onChange={(e) => setEditBody(e.target.value)} rows={3} />
                            <div className="flex gap-2">
                                <Button size="sm" onClick={saveEdit}>
                                    Save
                                </Button>
                                <Button size="sm" variant="ghost" onClick={() => setEditing(false)}>
                                    Cancel
                                </Button>
                            </div>
                        </div>
                    ) : (
                        <p className="text-sm whitespace-pre-wrap">{comment.body}</p>
                    )}

                    {comment.attachments && comment.attachments.length > 0 && (
                        <AttachmentList
                            attachments={comment.attachments}
                            downloadUrl={(a) => route('comments.attachments.download', [comment.id, a.id])}
                        />
                    )}

                    {!editing && (
                        <div className="flex gap-3 text-xs text-muted-foreground">
                            <button className="hover:text-foreground" onClick={() => setReplying((v) => !v)}>
                                Reply
                            </button>
                            {canModerate && (
                                <button className="hover:text-foreground" onClick={() => setEditing(true)}>
                                    Edit
                                </button>
                            )}
                            {canModerate && (
                                <button className="hover:text-destructive" onClick={destroy}>
                                    Delete
                                </button>
                            )}
                        </div>
                    )}

                    {replying && (
                        <div className="pt-2">
                            <CommentForm ticketId={ticketId} parentId={comment.id} onDone={() => setReplying(false)} autoFocus />
                        </div>
                    )}

                    {(comment.replies ?? []).length > 0 && (
                        <div className="space-y-4 pt-3">
                            {(comment.replies ?? []).map((reply) => (
                                <CommentItem key={reply.id} comment={reply} ticketId={ticketId} depth={depth + 1} />
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
