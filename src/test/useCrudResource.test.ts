import { renderHook, waitFor, act } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createElement } from 'react';
import { vi, describe, it, expect } from 'vitest';
import { createCrudHooks, type CrudApi } from '../hooks/useCrudResource';

interface Widget {
  id: string;
  name: string;
}

function createWrapper() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const wrapper = ({ children }: { children: React.ReactNode }) =>
    createElement(QueryClientProvider, { client: qc }, children);
  return { qc, wrapper };
}

function createMockApi(overrides: Partial<CrudApi<Widget, Widget>> = {}): CrudApi<Widget, Widget> {
  return {
    list: vi.fn().mockRejectedValue(new Error('list not mocked')),
    get: vi.fn().mockRejectedValue(new Error('get not mocked')),
    create: vi.fn().mockRejectedValue(new Error('create not mocked')),
    update: vi.fn().mockRejectedValue(new Error('update not mocked')),
    remove: vi.fn().mockRejectedValue(new Error('remove not mocked')),
    ...overrides,
  };
}

const widget: Widget = { id: 'w1', name: 'Widget 1' };

describe('createCrudHooks: useList', () => {
  it('fetches the collection under the given key', async () => {
    const api = createMockApi({ list: vi.fn().mockResolvedValue([widget]) });
    const { useList } = createCrudHooks<Widget, Widget>('widgets', api);
    const { wrapper } = createWrapper();

    const { result } = renderHook(() => useList(), { wrapper });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data).toEqual([widget]);
    expect(api.list).toHaveBeenCalledTimes(1);
  });
});

describe('createCrudHooks: useItem', () => {
  it('fetches a single item by id', async () => {
    const api = createMockApi({ get: vi.fn().mockResolvedValue(widget) });
    const { useItem } = createCrudHooks<Widget, Widget>('widgets', api);
    const { wrapper } = createWrapper();

    const { result } = renderHook(() => useItem('w1'), { wrapper });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data).toEqual(widget);
    expect(api.get).toHaveBeenCalledWith('w1');
  });

  it('does not fetch when id is empty', () => {
    const api = createMockApi();
    const { useItem } = createCrudHooks<Widget, Widget>('widgets', api);
    const { wrapper } = createWrapper();

    renderHook(() => useItem(''), { wrapper });
    expect(api.get).not.toHaveBeenCalled();
  });
});

describe('createCrudHooks: useCreate/useUpdate/useDelete', () => {
  it('useCreate calls create and invalidates the list query on success', async () => {
    const api = createMockApi({ create: vi.fn().mockResolvedValue(widget) });
    const { useCreate } = createCrudHooks<Widget, Widget>('widgets', api);
    const { qc, wrapper } = createWrapper();
    const invalidateSpy = vi.spyOn(qc, 'invalidateQueries');

    const { result } = renderHook(() => useCreate(), { wrapper });
    act(() => result.current.mutate(widget));
    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(api.create).toHaveBeenCalledWith(widget);
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: ['widgets'] });
  });

  it('useUpdate calls update with id and data', async () => {
    const api = createMockApi({ update: vi.fn().mockResolvedValue(widget) });
    const { useUpdate } = createCrudHooks<Widget, Widget>('widgets', api);
    const { wrapper } = createWrapper();

    const { result } = renderHook(() => useUpdate(), { wrapper });
    act(() => result.current.mutate({ id: 'w1', data: widget }));
    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(api.update).toHaveBeenCalledWith('w1', widget);
  });

  it('useDelete calls remove with the given id', async () => {
    const api = createMockApi({ remove: vi.fn().mockResolvedValue(undefined) });
    const { useDelete } = createCrudHooks<Widget, Widget>('widgets', api);
    const { wrapper } = createWrapper();

    const { result } = renderHook(() => useDelete(), { wrapper });
    act(() => result.current.mutate('w1'));
    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(api.remove).toHaveBeenCalledWith('w1');
  });
});
