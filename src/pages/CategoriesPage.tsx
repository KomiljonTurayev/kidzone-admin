import { useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { useCategories, useDeleteCategory } from '../hooks/useCategories';
import QueryStateWrapper from '../components/QueryStateWrapper';
import CategoriesTable from '../components/CategoriesTable';
import DeleteCategoryDialog from '../components/DeleteCategoryDialog';

type CategoryToDelete = {
  id: string;
  name: string;
};

export default function CategoriesPage() {
  const [toDelete, setToDelete] = useState<CategoryToDelete | null>(null);
  const { data: categories, isLoading, error } = useCategories();
  const { mutate: deleteCategory } = useDeleteCategory();

  const handleDeleteConfirm = () => {
    if (!toDelete) return;
    deleteCategory(toDelete.id, {
      onSuccess: () => toast.success('Category deleted'),
      onError: () => toast.error('Failed to delete category'),
      onSettled: () => setToDelete(null),
    });
  };

  return (
    <>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold">Categories</h1>
          <Button asChild>
            <Link to="/categories/new">New Category</Link>
          </Button>
        </div>

        <QueryStateWrapper
          isLoading={isLoading}
          error={error}
          errorMessagePrefix="Failed to load categories"
        >
          <CategoriesTable
            categories={categories ?? []}
            onDelete={(id, name) => setToDelete({ id, name })}
          />
        </QueryStateWrapper>
      </div>

      <DeleteCategoryDialog
        open={!!toDelete}
        categoryName={toDelete?.name}
        onOpenChange={(open) => !open && setToDelete(null)}
        onConfirm={handleDeleteConfirm}
      />
    </>
  );
}
