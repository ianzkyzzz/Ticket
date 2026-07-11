import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, router, useForm } from '@inertiajs/react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

interface Dept { id: number; name: string; slug: string; users_count: number; tickets_count: number; }
type FormFields = { name: string };
const breadcrumbs: BreadcrumbItem[] = [{ title: 'Departments', href: '/departments' }];

export default function DepartmentsIndex({ departments }: { departments: Dept[] }) {
    const [editDept, setEditDept] = useState<Dept | null>(null);
    const [showCreate, setShowCreate] = useState(false);

    const createForm = useForm<FormFields>({ name: '' });
    const editForm = useForm<FormFields>({ name: '' });

    const openEdit = (d: Dept) => { setEditDept(d); editForm.setData({ name: d.name }); };

    const submitCreate = () => {
        createForm.post(route('departments.store'), {
            onSuccess: () => { setShowCreate(false); createForm.reset(); toast.success('Department created'); },
        });
    };

    const submitEdit = () => {
        if (!editDept) return;
        editForm.patch(route('departments.update', editDept.id), {
            onSuccess: () => { setEditDept(null); toast.success('Department updated'); },
        });
    };

    const destroy = (id: number) => {
        if (!confirm('Delete this department?')) return;
        router.delete(route('departments.destroy', id), {
            preserveScroll: true,
            onSuccess: () => toast.success('Department deleted'),
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Departments" />
            <div className="flex flex-1 flex-col gap-4 p-6">
                <div className="flex items-center justify-between">
                    <h1 className="text-xl font-semibold">Departments</h1>
                    <Button size="sm" onClick={() => { createForm.reset(); setShowCreate(true); }}>
                        <Plus className="mr-1 h-4 w-4" />Add Department
                    </Button>
                </div>

                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Name</TableHead>
                            <TableHead>Slug</TableHead>
                            <TableHead>Users</TableHead>
                            <TableHead>Tickets</TableHead>
                            <TableHead className="w-20" />
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {departments.map((d) => (
                            <TableRow key={d.id}>
                                <TableCell className="font-medium">{d.name}</TableCell>
                                <TableCell className="font-mono text-xs text-muted-foreground">{d.slug}</TableCell>
                                <TableCell>{d.users_count}</TableCell>
                                <TableCell>{d.tickets_count}</TableCell>
                                <TableCell>
                                    <div className="flex gap-1">
                                        <Button size="icon" variant="ghost" onClick={() => openEdit(d)}><Pencil className="h-4 w-4" /></Button>
                                        <Button size="icon" variant="ghost" className="text-destructive" onClick={() => destroy(d.id)}><Trash2 className="h-4 w-4" /></Button>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>

            <Dialog open={showCreate} onOpenChange={setShowCreate}>
                <DialogContent>
                    <DialogHeader><DialogTitle>Add Department</DialogTitle></DialogHeader>
                    <div className="space-y-1">
                        <Label>Name</Label>
                        <Input value={createForm.data.name} onChange={(e) => createForm.setData('name', e.target.value)} />
                        {createForm.errors.name && <p className="text-xs text-destructive">{createForm.errors.name}</p>}
                    </div>
                    <DialogFooter>
                        <Button variant="ghost" onClick={() => setShowCreate(false)}>Cancel</Button>
                        <Button onClick={submitCreate} disabled={createForm.processing}>Create</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog open={!!editDept} onOpenChange={(o) => !o && setEditDept(null)}>
                <DialogContent>
                    <DialogHeader><DialogTitle>Edit Department</DialogTitle></DialogHeader>
                    <div className="space-y-1">
                        <Label>Name</Label>
                        <Input value={editForm.data.name} onChange={(e) => editForm.setData('name', e.target.value)} />
                        {editForm.errors.name && <p className="text-xs text-destructive">{editForm.errors.name}</p>}
                    </div>
                    <DialogFooter>
                        <Button variant="ghost" onClick={() => setEditDept(null)}>Cancel</Button>
                        <Button onClick={submitEdit} disabled={editForm.processing}>Save</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
