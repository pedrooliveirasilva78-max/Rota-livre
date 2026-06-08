import React, { useEffect } from "react";
import { supabaseAuthService, SupabaseProfile } from "../../services/supabase";

interface StartupServicesProps {
  setSessionUser: (user: SupabaseProfile | null) => void;
  setUserName: (name: string) => void;
  setIsUnlockedPremium: (unlocked: boolean) => void;
  children?: React.ReactNode;
}

export function StartupServices({
  setSessionUser,
  setUserName,
  setIsUnlockedPremium,
  children,
}: StartupServicesProps) {
  useEffect(() => {
    const handleSyncSession = async () => {
      try {
        const user = await supabaseAuthService.getCurrentSessionUser();
        if (user) {
          setSessionUser(user);
          setUserName(user.nome_completo);
          // Unlock professional transport operator controls for Enterprise profiles
          if (user.tipo_usuario === "administrador de frota" || user.tipo_usuario === "premium") {
            setIsUnlockedPremium(true);
          } else {
            setIsUnlockedPremium(false);
          }
        } else {
          setUserName("Visitante (Guest Mode)");
          setIsUnlockedPremium(false);
        }
      } catch (err) {
        console.error("[STARTUP SECURITY ERROR] Sync session failed:", err);
      }
    };
    handleSyncSession();
  }, [setSessionUser, setUserName, setIsUnlockedPremium]);

  return <>{children}</>;
}
