import { createCrudHooks } from './useCrudResource';
import * as categoriesApi from '../api/categories';
import type { CategoryDto, CategoryRequest } from '../types';

const { useList, useItem, useCreate, useUpdate, useDelete } = createCrudHooks<CategoryDto, CategoryRequest>('categories', {
  list: () => categoriesApi.listCategories(),
  get: (id) => categoriesApi.getCategory(id),
  create: (data) => categoriesApi.createCategory(data),
  update: (id, data) => categoriesApi.updateCategory(id, data),
  remove: (id) => categoriesApi.deleteCategory(id),
});

export const useCategories = useList;
export const useCategory = useItem;
export const useCreateCategory = useCreate;
export const useUpdateCategory = useUpdate;
export const useDeleteCategory = useDelete;
