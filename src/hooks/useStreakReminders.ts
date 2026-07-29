import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  triggerStreakReminders,
  listStreakReminderRuns,
  deleteStreakReminderRun,
} from '../api/streakReminders';

export const useStreakReminderRuns = () =>
  useQuery({ queryKey: ['streak-reminder-runs'], queryFn: () => listStreakReminderRuns() });

export const useTriggerStreakReminders = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: triggerStreakReminders,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['streak-reminder-runs'] }),
  });
};

export const useDeleteStreakReminderRun = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteStreakReminderRun,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['streak-reminder-runs'] }),
  });
};
