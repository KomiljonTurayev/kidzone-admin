import { describe, it, expect, beforeEach } from 'vitest';
import { getToken, setToken, clearToken, isTokenExpired, hasValidToken } from '../lib/token';

describe('token', () => {
  beforeEach(() => localStorage.clear());

  it('returns null when no token stored', () => {
    expect(getToken()).toBeNull();
  });

  it('stores and retrieves token', () => {
    setToken('abc123');
    expect(getToken()).toBe('abc123');
  });

  it('clears stored token', () => {
    setToken('abc123');
    clearToken();
    expect(getToken()).toBeNull();
  });

  it('clears the stored expiry alongside the token', () => {
    setToken('abc123', new Date(Date.now() + 1000).toISOString());
    clearToken();
    expect(isTokenExpired()).toBe(false);
  });

  describe('isTokenExpired', () => {
    it('is false when no expiry was stored', () => {
      setToken('abc123');
      expect(isTokenExpired()).toBe(false);
    });

    it('is false when the expiry is in the future', () => {
      setToken('abc123', new Date(Date.now() + 60_000).toISOString());
      expect(isTokenExpired()).toBe(false);
    });

    it('is true when the expiry is in the past', () => {
      setToken('abc123', new Date(Date.now() - 60_000).toISOString());
      expect(isTokenExpired()).toBe(true);
    });
  });

  describe('hasValidToken', () => {
    it('is false when no token stored', () => {
      expect(hasValidToken()).toBe(false);
    });

    it('is true for a token with no expiry', () => {
      setToken('abc123');
      expect(hasValidToken()).toBe(true);
    });

    it('is false for an expired token', () => {
      setToken('abc123', new Date(Date.now() - 60_000).toISOString());
      expect(hasValidToken()).toBe(false);
    });
  });
});
