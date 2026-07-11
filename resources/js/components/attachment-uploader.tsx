import { AttachmentList } from '@/components/attachment-list';
import { Button } from '@/components/ui/button';
import { TicketAttachment } from '@/types/ticket';
import { useForm } from '@inertiajs/react';
import { Upload } from 'lucide-react';
import { FormEventHandler, useRef } from 'react';
import { toast } from 'sonner';

export function AttachmentUploader({ ticketId, attachments }: { ticketId: number; attachments: TicketAttachment[] }) {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const { data, setData, post, processing, reset } = useForm<{ file: File | null }>({ file: null });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        if (!data.file) return;

        post(route('tickets.attachments.store', ticketId), {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                reset();
                if (fileInputRef.current) fileInputRef.current.value = '';
                toast.success('Attachment uploaded');
            },
        });
    };

    return (
        <div className="space-y-3">
            <AttachmentList attachments={attachments} downloadUrl={(a) => route('tickets.attachments.download', [ticketId, a.id])} />

            <form onSubmit={submit} className="flex items-center gap-2">
                <input
                    ref={fileInputRef}
                    type="file"
                    className="text-sm"
                    onChange={(e) => setData('file', e.target.files?.[0] ?? null)}
                />
                <Button type="submit" size="sm" variant="secondary" disabled={processing || !data.file}>
                    <Upload className="h-4 w-4" /> Upload
                </Button>
            </form>
        </div>
    );
}
