import api from './axios';
import type { StreakReminderRunDto } from '../types';

export const triggerStreakReminders = () =>
  api.post<StreakReminderRunDto>('/admin/streak-reminders/trigger');

export const listStreakReminderRuns = (limit = 20) =>
  api.get<StreakReminderRunDto[]>('/admin/streak-reminders/runs', { params: { limit } });

export const deleteStreakReminderRun = (id: string) =>
  api.delete(`/admin/streak-reminders/runs/${id}`);
