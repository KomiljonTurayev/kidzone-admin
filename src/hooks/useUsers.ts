import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { listUsers, getUser, getUserActivity, deleteUser, banUser, unbanUser } from '../api/users';

const usersListKey = (page: number) => ['users', 'list', page] as const;
const usersDetailKey = (uid: string) => ['users', 'detail', uid] as const;

export const useUsers = (page: number) =>
  useQuery({ queryKey: usersListKey(page), queryFn: () => listUsers(page) });

export const useUser = (uid: string) =>
  useQuery({ queryKey: usersDetailKey(uid), queryFn: () => getUser(uid), enabled: !!uid });

export const useUserActivity = (uid: string, cursor: string | null) =>
  useQuery({
    queryKey: ['users', 'activity', uid, cursor],
    queryFn: () => getUserActivity(uid, cursor ?? undefined),
    enabled: !!uid,
    refetchInterval: cursor ? false : 30_000,
    refetchIntervalInBackground: false,
  });

export const useDeleteUser = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteUser,
    onSuccess: (_data, uid) => {
      qc.invalidateQueries({ queryKey: ['users', 'list'] });
      qc.removeQueries({ queryKey: usersDetailKey(uid) });
    },
  });
};

export const useBanUser = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: banUser,
    onSuccess: (updated) => {
      qc.invalidateQueries({ queryKey: ['users', 'list'] });
      qc.setQueryData(usersDetailKey(updated.uid), updated);
    },
  });
};

export const useUnbanUser = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: unbanUser,
    onSuccess: (updated) => {
      qc.invalidateQueries({ queryKey: ['users', 'list'] });
      qc.setQueryData(usersDetailKey(updated.uid), updated);
    },
  });
};
