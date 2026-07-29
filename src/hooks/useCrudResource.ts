import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

export interface CrudApi<TDto, TRequest> {
  list: () => Promise<TDto[]>;
  get: (id: string) => Promise<TDto>;
  create: (data: TRequest) => Promise<TDto>;
  update: (id: string, data: TRequest) => Promise<TDto>;
  remove: (id: string) => Promise<void>;
}

export function createCrudHooks<TDto, TRequest>(key: string, api: CrudApi<TDto, TRequest>) {
  const useList = () => useQuery({ queryKey: [key], queryFn: api.list });

  const useItem = (id: string) =>
    useQuery({ queryKey: [key, id], queryFn: () => api.get(id), enabled: !!id, staleTime: Infinity });

  const useCreate = () => {
    const qc = useQueryClient();
    return useMutation({
      mutationFn: (data: TRequest) => api.create(data),
      onSuccess: () => qc.invalidateQueries({ queryKey: [key] }),
    });
  };

  const useUpdate = () => {
    const qc = useQueryClient();
    return useMutation({
      mutationFn: ({ id, data }: { id: string; data: TRequest }) => api.update(id, data),
      onSuccess: () => qc.invalidateQueries({ queryKey: [key] }),
    });
  };

  const useDelete = () => {
    const qc = useQueryClient();
    return useMutation({
      mutationFn: (id: string) => api.remove(id),
      onSuccess: () => qc.invalidateQueries({ queryKey: [key] }),
    });
  };

  return { useList, useItem, useCreate, useUpdate, useDelete };
}
