import api from './axios';

export function createCrudApi<TDto, TRequest = TDto>(basePath: string) {
  return {
    list: () => api.get<TDto[]>(basePath),
    get: (id: string) => api.get<TDto>(`${basePath}/${id}`),
    create: (data: TRequest) => api.post<TDto>(basePath, data),
    update: (id: string, data: TRequest) => api.put<TDto>(`${basePath}/${id}`, data),
    remove: (id: string) => api.delete<void>(`${basePath}/${id}`),
  };
}
