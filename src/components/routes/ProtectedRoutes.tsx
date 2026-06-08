import React from "react";
import { SupabaseProfile } from "../../services/supabase";

interface ProtectedRoutesProps {
  sessionUser: SupabaseProfile | null;
  featureName: string;
  children: React.ReactNode;
  fallback: React.ReactNode;
}

export function ProtectedRoutes({
  sessionUser,
  featureName,
  children,
  fallback,
}: ProtectedRoutesProps) {
  const hasAccess = !!sessionUser;
  return hasAccess ? <>{children}</> : <>{fallback}</>;
}
