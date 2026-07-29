import axios, { type AxiosError, type AxiosResponse } from 'axios';
import { getToken, isTokenExpired, clearToken } from '../lib/token';

// The response interceptor below unwraps `response.data` at runtime, so every
// request resolves with the payload itself rather than an AxiosResponse.
// These overrides make the types reflect that.
declare module 'axios' {
  interface AxiosInstance {
    get<T = unknown>(url: string, config?: AxiosRequestConfig): Promise<T>;
    delete<T = unknown>(url: string, config?: AxiosRequestConfig): Promise<T>;
    head<T = unknown>(url: string, config?: AxiosRequestConfig): Promise<T>;
    options<T = unknown>(url: string, config?: AxiosRequestConfig): Promise<T>;
    post<T = unknown>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T>;
    put<T = unknown>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T>;
    patch<T = unknown>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T>;
  }
}

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:8080',
});

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token && isTokenExpired() && !config.url?.includes('/auth/login')) {
    clearToken();
    window.location.href = '/login';
    return Promise.reject(new Error('Session expired'));
  }
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

const handleUnauthorized = (error: AxiosError) => {
  if (error.response?.status === 401 && !error.config?.url?.includes('/auth/login')) {
    clearToken();
    window.location.href = '/login';
  }
  return Promise.reject(error);
};

const unwrapData = <T>(response: AxiosResponse<T>) => response.data;

api.interceptors.response.use(
  unwrapData,
  handleUnauthorized
);

export default api;