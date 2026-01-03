import { Navigate } from "react-router-dom";
import { ReactNode } from "react";
import { useAuth } from "../../hooks/useAuth";

import type { UserRole } from "@/services/authService";

interface RequireRoleProps {
  allowed: UserRole[]; 
  children: ReactNode;
}

export function RequireRole({ allowed, children }: RequireRoleProps) {
  const { user, loading } = useAuth();

  if (loading) return <div>Chargement...</div>;

  if (!user) return <Navigate to="/login" replace />;

  if (!allowed.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}
