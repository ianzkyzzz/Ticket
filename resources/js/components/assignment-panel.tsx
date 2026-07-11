import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Ticket } from '@/types/ticket';
import { useForm } from '@inertiajs/react';
import { toast } from 'sonner';

interface Option {
    id: number;
    name: string;
}

export function AssignmentPanel({ ticket, technicians, admins }: { ticket: Ticket; technicians: Option[]; admins: Option[] }) {
    const { data, setData, patch, processing } = useForm({
        main_technician_id: ticket.main_technician_id ? String(ticket.main_technician_id) : '',
        assisting_technician_ids: (ticket.assisting_technicians ?? []).map((t) => t.id),
        assigned_admin_id: ticket.assigned_admin_id ? String(ticket.assigned_admin_id) : '',
    });

    const toggleAssisting = (id: number) => {
        setData(
            'assisting_technician_ids',
            data.assisting_technician_ids.includes(id)
                ? data.assisting_technician_ids.filter((existing) => existing !== id)
                : [...data.assisting_technician_ids, id],
        );
    };

    const submit = () => {
        patch(route('tickets.assign', ticket.id), {
            preserveScroll: true,
            onSuccess: () => toast.success('Assignment updated'),
        });
    };

    return (
        <div className="space-y-4">
            <div className="grid gap-2">
                <Label>Main Technician</Label>
                <Select value={data.main_technician_id || 'none'} onValueChange={(v) => setData('main_technician_id', v === 'none' ? '' : v)}>
                    <SelectTrigger>
                        <SelectValue placeholder="Unassigned" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="none">Unassigned</SelectItem>
                        {technicians.map((t) => (
                            <SelectItem key={t.id} value={String(t.id)}>
                                {t.name}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            <div className="grid gap-2">
                <Label>Assisting Technicians</Label>
                <div className="space-y-2 rounded-md border p-3">
                    {technicians
                        .filter((t) => String(t.id) !== data.main_technician_id)
                        .map((t) => (
                            <label key={t.id} className="flex items-center gap-2 text-sm">
                                <Checkbox
                                    checked={data.assisting_technician_ids.includes(t.id)}
                                    onCheckedChange={() => toggleAssisting(t.id)}
                                />
                                {t.name}
                            </label>
                        ))}
                </div>
            </div>

            <div className="grid gap-2">
                <Label>Responsible Administrator</Label>
                <Select value={data.assigned_admin_id || 'none'} onValueChange={(v) => setData('assigned_admin_id', v === 'none' ? '' : v)}>
                    <SelectTrigger>
                        <SelectValue placeholder="Unassigned" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="none">Unassigned</SelectItem>
                        {admins.map((a) => (
                            <SelectItem key={a.id} value={String(a.id)}>
                                {a.name}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            <Button onClick={submit} disabled={processing} size="sm">
                Save Assignment
            </Button>
        </div>
    );
}
