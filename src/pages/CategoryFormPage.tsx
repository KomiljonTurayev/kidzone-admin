import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { useCategory, useCreateCategory, useUpdateCategory } from '../hooks/useCategories';
import type { CategoryDto, CategoryRequest } from '../types';

export default function CategoryFormPage() {
  const { id } = useParams<{ id: string }>();
  const isEdit = !!id;

  const { data: existing, isLoading, error } = useCategory(id ?? '');

  if (isEdit && isLoading) return <p className="text-muted-foreground">Loading…</p>;
  if (isEdit && (error || !existing)) return <p className="text-destructive">Category not found.</p>;

  return <CategoryForm key={id ?? 'new'} id={id} existing={existing} />;
}

function CategoryForm({ id, existing }: { id?: string; existing?: CategoryDto }) {
  const isEdit = !!id;
  const navigate = useNavigate();

  const { mutate: createCategory, isPending: creating } = useCreateCategory();
  const { mutate: updateCategory, isPending: updating } = useUpdateCategory();

  const [name, setName] = useState(existing?.name ?? '');
  const [iconUrl, setIconUrl] = useState(existing?.iconUrl ?? '');
  const [order, setOrder] = useState(existing?.order ?? 0);

  const buildRequest = (): CategoryRequest => ({
    name,
    iconUrl: iconUrl || null,
    order,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = buildRequest();
    if (isEdit) {
      updateCategory({ id: id!, data }, {
        onSuccess: () => { toast.success('Category updated'); navigate('/categories'); },
        onError: () => toast.error('Failed to update category'),
      });
    } else {
      createCategory(data, {
        onSuccess: () => { toast.success('Category created'); navigate('/categories'); },
        onError: () => toast.error('Failed to create category'),
      });
    }
  };

  const isPending = creating || updating;

  return (
    <div className="max-w-lg space-y-4">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate('/categories')}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <h1 className="text-2xl font-semibold">{isEdit ? 'Edit Category' : 'New Category'}</h1>
      </div>

      <Card>
        <CardHeader><CardTitle>{isEdit ? 'Edit Category' : 'Create Category'}</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1">
              <Label htmlFor="name">Name</Label>
              <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required />
            </div>
            <div className="space-y-1">
              <Label htmlFor="iconUrl">Icon URL</Label>
              <Input id="iconUrl" value={iconUrl} onChange={(e) => setIconUrl(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label htmlFor="order">Order</Label>
              <Input id="order" type="number" min={0} value={order} onChange={(e) => setOrder(Number(e.target.value))} required />
            </div>
            <Button type="submit" className="w-full" disabled={isPending}>
              {isPending ? 'Saving…' : isEdit ? 'Save Changes' : 'Create Category'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
