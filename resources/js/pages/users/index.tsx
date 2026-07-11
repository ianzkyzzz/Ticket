import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, router, useForm } from '@inertiajs/react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

interface Department { id: number; name: string; }
interface UserRow {
    id: number; name: string; email: string; role: string;
    department: string | null; created_at: string;
}
interface Paginated<T> { data: T[]; current_page: number; last_page: number; per_page: number; total: number; }

const ROLES = ['admin', 'technician', 'employee'] as const;
const breadcrumbs: BreadcrumbItem[] = [{ title: 'Users', href: '/users' }];

type FormFields = {
    name: string; email: string; role: string;
    department_id: string; password: string;
};

export default function UsersIndex({ users, departments }: { users: Paginated<UserRow>; departments: Department[] }) {
    const [editUser, setEditUser] = useState<UserRow | null>(null);
    const [showCreate, setShowCreate] = useState(false);

    const createForm = useForm<FormFields>({ name: '', email: '', role: 'employee', department_id: '', password: '' });
    const editForm = useForm<FormFields>({ name: '', email: '', role: 'employee', department_id: '', password: '' });

    const openCreate = () => { createForm.reset(); setShowCreate(true); };
    const openEdit = (u: UserRow) => {
        setEditUser(u);
        editForm.setData({ name: u.name, email: u.email, role: u.role, department_id: '', password: '' });
    };

    const submitCreate = () => {
        createForm.post(route('users.store'), {
            onSuccess: () => { setShowCreate(false); toast.success('User created'); },
        });
    };

    const submitEdit = () => {
        if (!editUser) return;
        editForm.patch(route('users.update', editUser.id), {
            onSuccess: () => { setEditUser(null); toast.success('User updated'); },
        });
    };

    const destroy = (id: number) => {
        if (!confirm('Delete this user?')) return;
        router.delete(route('users.destroy', id), {
            preserveScroll: true,
            onSuccess: () => toast.success('User deleted'),
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Users" />
            <div className="flex flex-1 flex-col gap-4 p-6">
                <div className="flex items-center justify-between">
                    <h1 className="text-xl font-semibold">Users</h1>
                    <Button size="sm" onClick={openCreate}><Plus className="mr-1 h-4 w-4" />Add User</Button>
                </div>

                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Name</TableHead>
                            <TableHead>Email</TableHead>
                            <TableHead>Role</TableHead>
                            <TableHead>Department</TableHead>
                            <TableHead>Joined</TableHead>
                            <TableHead className="w-20" />
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {users.data.map((u) => (
                            <TableRow key={u.id}>
                                <TableCell className="font-medium">{u.name}</TableCell>
                                <TableCell>{u.email}</TableCell>
                                <TableCell className="capitalize">{u.role}</TableCell>
                                <TableCell>{u.department ?? '—'}</TableCell>
                                <TableCell>{u.created_at}</TableCell>
                                <TableCell>
                                    <div className="flex gap-1">
                                        <Button size="icon" variant="ghost" onClick={() => openEdit(u)}><Pencil className="h-4 w-4" /></Button>
                                        <Button size="icon" variant="ghost" className="text-destructive" onClick={() => destroy(u.id)}><Trash2 className="h-4 w-4" /></Button>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>

            {/* Create Dialog */}
            <Dialog open={showCreate} onOpenChange={setShowCreate}>
                <DialogContent>
                    <DialogHeader><DialogTitle>Add User</DialogTitle></DialogHeader>
                    <UserForm form={createForm} departments={departments} />
                    <DialogFooter>
                        <Button variant="ghost" onClick={() => setShowCreate(false)}>Cancel</Button>
                        <Button onClick={submitCreate} disabled={createForm.processing}>Create</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Edit Dialog */}
            <Dialog open={!!editUser} onOpenChange={(o) => !o && setEditUser(null)}>
                <DialogContent>
                    <DialogHeader><DialogTitle>Edit User</DialogTitle></DialogHeader>
                    <UserForm form={editForm} departments={departments} isEdit />
                    <DialogFooter>
                        <Button variant="ghost" onClick={() => setEditUser(null)}>Cancel</Button>
                        <Button onClick={submitEdit} disabled={editForm.processing}>Save</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}

function UserForm({ form, departments, isEdit = false }: { form: ReturnType<typeof useForm<FormFields>>; departments: Department[]; isEdit?: boolean }) {
    return (
        <div className="space-y-4">
            <div className="space-y-1">
                <Label>Name</Label>
                <Input value={form.data.name} onChange={(e) => form.setData('name', e.target.value)} />
                {form.errors.name && <p className="text-xs text-destructive">{form.errors.name}</p>}
            </div>
            <div className="space-y-1">
                <Label>Email</Label>
                <Input type="email" value={form.data.email} onChange={(e) => form.setData('email', e.target.value)} />
                {form.errors.email && <p className="text-xs text-destructive">{form.errors.email}</p>}
            </div>
            <div className="space-y-1">
                <Label>Role</Label>
                <Select value={form.data.role} onValueChange={(v) => form.setData('role', v)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                        {ROLES.map((r) => <SelectItem key={r} value={r} className="capitalize">{r}</SelectItem>)}
                    </SelectContent>
                </Select>
            </div>
            <div className="space-y-1">
                <Label>Department</Label>
                <Select value={form.data.department_id} onValueChange={(v) => form.setData('department_id', v)}>
                    <SelectTrigger><SelectValue placeholder="None" /></SelectTrigger>
                    <SelectContent>
                        {departments.map((d) => <SelectItem key={d.id} value={String(d.id)}>{d.name}</SelectItem>)}
                    </SelectContent>
                </Select>
            </div>
            <div className="space-y-1">
                <Label>{isEdit ? 'New Password (leave blank to keep)' : 'Password'}</Label>
                <Input type="password" value={form.data.password} onChange={(e) => form.setData('password', e.target.value)} />
                {form.errors.password && <p className="text-xs text-destructive">{form.errors.password}</p>}
            </div>
        </div>
    );
}
