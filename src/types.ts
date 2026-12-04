export interface UserDto {
  uid: string;
  displayName: string;
  email: string;
  ageGroup: string;
  status: 'active' | 'banned';
  fcmToken: string | null;
  activityMonitoringConsent: boolean;
  createdAt: string | null;
  lastActiveAt: string | null;
}

export interface UserActivityDto {
  eventId: string;
  profileId: string;
  eventType: string;
  occurredAt: string | null;
  sessionId: string | null;
  gameId: string | null;
  durationSeconds: number | null;
  level: number | null;
  errorCode: string | null;
}

export interface UserActivityPageDto {
  events: UserActivityDto[];
  nextCursor: string | null;
}

export interface PagedUsersDto {
  users: UserDto[];
  total: number;
  page: number;
  size: number;
  bannedTotal: number;
}

export interface DailyStatsDto {
  date: string;
  dau: number;
  totalSessions: number;
  totalMinutes: number;
}

export interface GameStatsDto {
  gameId: string;
  gameName: string;
  playCount: number;
}

export interface LoginResponse {
  token: string;
  expiresAt: string;
}

export interface PushResponse {
  success: boolean;
  messageId: string;
}

export interface BannerDto {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  link: string;
  targetAgeGroup: string | null;
  active: boolean;
  startDate: string;
  endDate: string;
  order: number;
  createdAt: string | null;
}

export interface BannerRequest {
  title: string;
  description: string;
  imageUrl: string;
  link: string;
  targetAgeGroup: string | null;
  active: boolean;
  startDate: string;
  endDate: string;
  order: number;
}

export interface CategoryDto {
  id: string;
  name: string;
  iconUrl: string | null;
  order: number;
  createdAt: string;
}

export interface CategoryRequest {
  name: string;
  iconUrl: string | null;
  order: number;
}

export interface StreakReminderRunDto {
  id: string;
  ranAt: string;
  remindersSent: number;
}
