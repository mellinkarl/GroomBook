import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import type { Role } from "../auth/types"
import type { JSX } from "react";

export function RequireAuth({ children }: { children: JSX.Element}) {
    const { user } = useAuth();
    const loc = useLocation();
    if (!user) return <Navigate to="/" state={{ from: loc }} replace />;
    return children;
}

export function RequireRole({ roles, children }: { roles: Role[]; children: JSX.Element }) {
  const { user } = useAuth();
  const loc = useLocation();
  if (!user) return <Navigate to="/" state={{ from: loc }} replace />;
  if (!roles.includes(user.role)) return <Navigate to="/" state={{ from: loc }} replace />;
  return children;
}