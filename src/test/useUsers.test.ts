import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createElement } from 'react';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import * as usersApi from '../api/users';
import { useUsers, useUser, useUserActivity, useDeleteUser, useBanUser, useUnbanUser } from '../hooks/useUsers';
import type { PagedUsersDto, UserActivityPageDto, UserDto } from '../types';

const mockUser: UserDto = {
  uid: 'u1',
  displayName: 'Jane',
  email: 'jane@example.com',
  ageGroup: '6-8',
  status: 'active',
  fcmToken: null,
  activityMonitoringConsent: false,
  createdAt: '2026-01-01T00:00:00Z',
  lastActiveAt: '2026-01-02T00:00:00Z',
};

const mockPage: PagedUsersDto = { users: [mockUser], total: 1, page: 0, size: 20, bannedTotal: 0 };

function createWrapper() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const wrapper = ({ children }: { children: React.ReactNode }) =>
    createElement(QueryClientProvider, { client: qc }, children);
  return { qc, wrapper };
}

describe('useUsers', () => {
  beforeEach(() => vi.restoreAllMocks());

  it('returns a page of users from the API', async () => {
    vi.spyOn(usersApi, 'listUsers').mockResolvedValue(mockPage);
    const { wrapper } = createWrapper();
    const { result } = renderHook(() => useUsers(0), { wrapper });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual(mockPage);
  });
});

describe('useUser', () => {
  beforeEach(() => vi.restoreAllMocks());

  it('fetches a single user by uid', async () => {
    vi.spyOn(usersApi, 'getUser').mockResolvedValue(mockUser);
    const { wrapper } = createWrapper();
    const { result } = renderHook(() => useUser('u1'), { wrapper });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual(mockUser);
  });

  it('does not fetch when uid is empty', () => {
    const spy = vi.spyOn(usersApi, 'getUser');
    const { wrapper } = createWrapper();
    renderHook(() => useUser(''), { wrapper });
    expect(spy).not.toHaveBeenCalled();
  });
});

describe('useUserActivity', () => {
  beforeEach(() => vi.restoreAllMocks());

  it('fetches the requested activity page by cursor', async () => {
    const activityPage: UserActivityPageDto = { events: [], nextCursor: null };
    const spy = vi.spyOn(usersApi, 'getUserActivity').mockResolvedValue(activityPage);
    const { wrapper } = createWrapper();
    const { result } = renderHook(() => useUserActivity('u1', 'event-1'), { wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(spy).toHaveBeenCalledWith('u1', 'event-1');
    expect(result.current.data).toEqual(activityPage);
  });
});

describe('useDeleteUser', () => {
  beforeEach(() => vi.restoreAllMocks());

  it('removes the cached detail entry for the deleted user', async () => {
    vi.spyOn(usersApi, 'deleteUser').mockResolvedValue(undefined);
    const { qc, wrapper } = createWrapper();
    qc.setQueryData(['users', 'detail', 'u1'], mockUser);

    const { result } = renderHook(() => useDeleteUser(), { wrapper });
    result.current.mutate('u1');

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(qc.getQueryData(['users', 'detail', 'u1'])).toBeUndefined();
  });
});

describe('useBanUser', () => {
  beforeEach(() => vi.restoreAllMocks());

  it('writes the banned user into the detail cache', async () => {
    const banned: UserDto = { ...mockUser, status: 'banned' };
    vi.spyOn(usersApi, 'banUser').mockResolvedValue(banned);
    const { qc, wrapper } = createWrapper();

    const { result } = renderHook(() => useBanUser(), { wrapper });
    result.current.mutate('u1');

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(qc.getQueryData(['users', 'detail', 'u1'])).toEqual(banned);
  });
});

describe('useUnbanUser', () => {
  beforeEach(() => vi.restoreAllMocks());

  it('writes the unbanned user into the detail cache', async () => {
    const active: UserDto = { ...mockUser, status: 'active' };
    vi.spyOn(usersApi, 'unbanUser').mockResolvedValue(active);
    const { qc, wrapper } = createWrapper();

    const { result } = renderHook(() => useUnbanUser(), { wrapper });
    result.current.mutate('u1');

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(qc.getQueryData(['users', 'detail', 'u1'])).toEqual(active);
  });
});
