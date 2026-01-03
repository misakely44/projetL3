import { Navigate, Outlet } from "react-router-dom";

type Props = {
  isAuthenticated: boolean;
  allowedRoles?: string[];
  userRole?: string;
  redirectTo?: string;
};

export default function ProtectedRoute({
  isAuthenticated,
  allowedRoles,
  userRole,
  redirectTo = "/login",
}: Props) {
  // ✅ pas connecté → redirection
  if (!isAuthenticated) return <Navigate to={redirectTo} replace />;

  // ✅ rôle non autorisé
  if (allowedRoles && userRole && !allowedRoles.includes(userRole)) {
    return <Navigate to="/forbidden" replace />;
  }

  // ✅ accès OK → affiche les routes enfants
  return <Outlet />;
}
