import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { describe, it, expect, beforeEach } from 'vitest';
import PrivateRoute from '../components/PrivateRoute';
import { setToken, getToken } from '../lib/token';

function renderPrivateRoute() {
  return render(
    <MemoryRouter initialEntries={['/']}>
      <Routes>
        <Route element={<PrivateRoute />}>
          <Route path="/" element={<p>Protected content</p>} />
        </Route>
        <Route path="/login" element={<p>Login page</p>} />
      </Routes>
    </MemoryRouter>
  );
}

describe('PrivateRoute', () => {
  beforeEach(() => localStorage.clear());

  it('redirects to /login when there is no token', () => {
    renderPrivateRoute();
    expect(screen.getByText('Login page')).toBeInTheDocument();
  });

  it('renders the protected route when the token is valid', () => {
    setToken('abc123', new Date(Date.now() + 60_000).toISOString());
    renderPrivateRoute();
    expect(screen.getByText('Protected content')).toBeInTheDocument();
  });

  it('renders the protected route when the token has no expiry', () => {
    setToken('abc123');
    renderPrivateRoute();
    expect(screen.getByText('Protected content')).toBeInTheDocument();
  });

  it('redirects to /login and clears an expired token', () => {
    setToken('abc123', new Date(Date.now() - 60_000).toISOString());
    renderPrivateRoute();
    expect(screen.getByText('Login page')).toBeInTheDocument();
    expect(getToken()).toBeNull();
  });
});
