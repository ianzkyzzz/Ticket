import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, router, useForm } from '@inertiajs/react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

interface Cat { id: number; name: string; description: string | null; tickets_count: number; }
type FormFields = { name: string; description: string };
const breadcrumbs: BreadcrumbItem[] = [{ title: 'Categories', href: '/categories' }];

export default function CategoriesIndex({ categories }: { categories: Cat[] }) {
    const [editCat, setEditCat] = useState<Cat | null>(null);
    const [showCreate, setShowCreate] = useState(false);

    const createForm = useForm<FormFields>({ name: '', description: '' });
    const editForm = useForm<FormFields>({ name: '', description: '' });

    const openEdit = (c: Cat) => { setEditCat(c); editForm.setData({ name: c.name, description: c.description ?? '' }); };

    const submitCreate = () => {
        createForm.post(route('categories.store'), {
            onSuccess: () => { setShowCreate(false); createForm.reset(); toast.success('Category created'); },
        });
    };

    const submitEdit = () => {
        if (!editCat) return;
        editForm.patch(route('categories.update', editCat.id), {
            onSuccess: () => { setEditCat(null); toast.success('Category updated'); },
        });
    };

    const destroy = (id: number) => {
        if (!confirm('Delete this category?')) return;
        router.delete(route('categories.destroy', id), {
            preserveScroll: true,
            onSuccess: () => toast.success('Category deleted'),
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Categories" />
            <div className="flex flex-1 flex-col gap-4 p-6">
                <div className="flex items-center justify-between">
                    <h1 className="text-xl font-semibold">Categories</h1>
                    <Button size="sm" onClick={() => { createForm.reset(); setShowCreate(true); }}>
                        <Plus className="mr-1 h-4 w-4" />Add Category
                    </Button>
                </div>

                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Name</TableHead>
                            <TableHead>Description</TableHead>
                            <TableHead>Tickets</TableHead>
                            <TableHead className="w-20" />
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {categories.map((c) => (
                            <TableRow key={c.id}>
                                <TableCell className="font-medium">{c.name}</TableCell>
                                <TableCell className="text-muted-foreground">{c.description ?? '—'}</TableCell>
                                <TableCell>{c.tickets_count}</TableCell>
                                <TableCell>
                                    <div className="flex gap-1">
                                        <Button size="icon" variant="ghost" onClick={() => openEdit(c)}><Pencil className="h-4 w-4" /></Button>
                                        <Button size="icon" variant="ghost" className="text-destructive" onClick={() => destroy(c.id)}><Trash2 className="h-4 w-4" /></Button>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>

            <Dialog open={showCreate} onOpenChange={setShowCreate}>
                <DialogContent>
                    <DialogHeader><DialogTitle>Add Category</DialogTitle></DialogHeader>
                    <CategoryForm form={createForm} />
                    <DialogFooter>
                        <Button variant="ghost" onClick={() => setShowCreate(false)}>Cancel</Button>
                        <Button onClick={submitCreate} disabled={createForm.processing}>Create</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog open={!!editCat} onOpenChange={(o) => !o && setEditCat(null)}>
                <DialogContent>
                    <DialogHeader><DialogTitle>Edit Category</DialogTitle></DialogHeader>
                    <CategoryForm form={editForm} />
                    <DialogFooter>
                        <Button variant="ghost" onClick={() => setEditCat(null)}>Cancel</Button>
                        <Button onClick={submitEdit} disabled={editForm.processing}>Save</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}

function CategoryForm({ form }: { form: ReturnType<typeof useForm<FormFields>> }) {
    return (
        <div className="space-y-4">
            <div className="space-y-1">
                <Label>Name</Label>
                <Input value={form.data.name} onChange={(e) => form.setData('name', e.target.value)} />
                {form.errors.name && <p className="text-xs text-destructive">{form.errors.name}</p>}
            </div>
            <div className="space-y-1">
                <Label>Description</Label>
                <Textarea value={form.data.description} onChange={(e) => form.setData('description', e.target.value)} rows={2} />
                {form.errors.description && <p className="text-xs text-destructive">{form.errors.description}</p>}
            </div>
        </div>
    );
}
