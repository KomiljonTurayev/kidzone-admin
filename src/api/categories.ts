import { createCrudApi } from './crud';
import type { CategoryDto, CategoryRequest } from '../types';

const crud = createCrudApi<CategoryDto, CategoryRequest>('/admin/categories');

export const listCategories = crud.list;
export const getCategory = crud.get;
export const createCategory = crud.create;
export const updateCategory = crud.update;
export const deleteCategory = crud.remove;
