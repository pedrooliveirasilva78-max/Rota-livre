import React from "react";
import { SupabaseProfile } from "../../services/supabase";

interface AuthRoutesProps {
  sessionUser: SupabaseProfile | null;
  onOpenAuthModal: (reason: string) => void;
  handleLogout: () => void;
}

export function AuthRoutes({
  sessionUser,
  onOpenAuthModal,
  handleLogout,
}: AuthRoutesProps) {
  // This component manages global authorization gates and session state overlays if required.
  return null;
}
