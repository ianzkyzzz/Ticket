import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useForm } from '@inertiajs/react';
import { Paperclip } from 'lucide-react';
import { FormEventHandler, useRef } from 'react';
import { toast } from 'sonner';

export function CommentForm({
    ticketId,
    parentId,
    onDone,
    autoFocus,
}: {
    ticketId: number;
    parentId?: number;
    onDone?: () => void;
    autoFocus?: boolean;
}) {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const { data, setData, post, processing, errors, reset } = useForm<{
        body: string;
        parent_id: number | null;
        attachments: File[];
    }>({
        body: '',
        parent_id: parentId ?? null,
        attachments: [],
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();

        post(route('tickets.comments.store', ticketId), {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                reset();
                if (fileInputRef.current) fileInputRef.current.value = '';
                toast.success('Comment added');
                onDone?.();
            },
        });
    };

    return (
        <form onSubmit={submit} className="space-y-2">
            <Textarea
                value={data.body}
                onChange={(e) => setData('body', e.target.value)}
                placeholder={parentId ? 'Write a reply...' : 'Write a comment...'}
                rows={parentId ? 2 : 3}
                autoFocus={autoFocus}
                required
            />
            {errors.body && <p className="text-sm text-destructive">{errors.body}</p>}

            <div className="flex items-center justify-between gap-2">
                <label className="flex cursor-pointer items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
                    <Paperclip className="h-4 w-4" />
                    {data.attachments.length > 0 ? `${data.attachments.length} file(s)` : 'Attach files'}
                    <input
                        ref={fileInputRef}
                        type="file"
                        multiple
                        className="hidden"
                        onChange={(e) => setData('attachments', Array.from(e.target.files ?? []))}
                    />
                </label>
                <div className="flex gap-2">
                    {onDone && (
                        <Button type="button" variant="ghost" size="sm" onClick={onDone}>
                            Cancel
                        </Button>
                    )}
                    <Button type="submit" size="sm" disabled={processing}>
                        {parentId ? 'Reply' : 'Comment'}
                    </Button>
                </div>
            </div>
        </form>
    );
}
