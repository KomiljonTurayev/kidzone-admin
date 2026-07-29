const KEY = 'kidzone_admin_token';
const EXPIRES_AT_KEY = 'kidzone_admin_token_expires_at';

export const getToken = (): string | null => localStorage.getItem(KEY);

export const setToken = (token: string, expiresAt?: string): void => {
  localStorage.setItem(KEY, token);
  if (expiresAt) {
    localStorage.setItem(EXPIRES_AT_KEY, expiresAt);
  } else {
    localStorage.removeItem(EXPIRES_AT_KEY);
  }
};

export const clearToken = (): void => {
  localStorage.removeItem(KEY);
  localStorage.removeItem(EXPIRES_AT_KEY);
};

// No expiresAt on record means we can't tell it's expired, so treat it as valid.
export const isTokenExpired = (): boolean => {
  const expiresAt = localStorage.getItem(EXPIRES_AT_KEY);
  return expiresAt !== null && Date.parse(expiresAt) <= Date.now();
};

export const hasValidToken = (): boolean => getToken() !== null && !isTokenExpired();
