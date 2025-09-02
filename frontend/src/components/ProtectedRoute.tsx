import { Navigate } from 'react-router-dom';
import type { ReactNode } from 'react';

interface ProtectedRouteProps {
  children: ReactNode;
  token: string | null;
}

export function ProtectedRoute({ children, token }: ProtectedRouteProps) {
  if (!token) {
    return <Navigate to="/signin" replace />;
  }
  
  return <>{children}</>;
}
