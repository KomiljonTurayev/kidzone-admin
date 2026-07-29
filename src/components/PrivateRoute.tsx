import { Navigate, Outlet } from 'react-router-dom';
import { getToken, hasValidToken, clearToken } from '../lib/token';

export default function PrivateRoute() {
  const valid = hasValidToken();
  if (!valid && getToken()) clearToken();
  return valid ? <Outlet /> : <Navigate to="/login" replace />;
}
