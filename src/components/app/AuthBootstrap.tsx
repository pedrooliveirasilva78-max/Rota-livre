import React from "react";
import SupabaseAuthModal from "../SupabaseAuthModal";
import { SupabaseProfile } from "../../services/supabase";

interface AuthBootstrapProps {
  showAuthModal: boolean;
  setShowAuthModal: (open: boolean) => void;
  authModalReason: string;
  setSessionUser: (user: SupabaseProfile | null) => void;
  setUserName: (name: string) => void;
  setCommunityToast: (toast: string | null) => void;
  setIsUnlockedPremium: (unlocked: boolean) => void;
  pendingPlanUpgrade: any;
  setPendingPlanUpgrade: (plan: any) => void;
  handleUpgradePlan: (planId: any) => void;
}

export function AuthBootstrap({
  showAuthModal,
  setShowAuthModal,
  authModalReason,
  setSessionUser,
  setUserName,
  setCommunityToast,
  setIsUnlockedPremium,
  pendingPlanUpgrade,
  setPendingPlanUpgrade,
  handleUpgradePlan,
}: AuthBootstrapProps) {
  return (
    <SupabaseAuthModal
      isOpen={showAuthModal}
      onClose={() => setShowAuthModal(false)}
      actionReason={authModalReason}
      onAuthComplete={(user) => {
        setSessionUser(user);
        setUserName(user.nome_completo);
        setCommunityToast(`🚚 Bem-vindo de volta, ${user.nome_completo}! Conta sincronizada.`);
        
        if (user.tipo_usuario === "administrador de frota" || user.tipo_usuario === "premium") {
          setIsUnlockedPremium(true);
          if (pendingPlanUpgrade) {
            handleUpgradePlan(pendingPlanUpgrade);
            setPendingPlanUpgrade(null);
          }
        } else {
          setIsUnlockedPremium(false);
        }
      }}
    />
  );
}
