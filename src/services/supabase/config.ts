import { createClient, SupabaseClient } from "@supabase/supabase-js";

// Page level environment variables lookup
let baseSupabaseUrl = (import.meta as any).env.VITE_SUPABASE_URL || "";
if (baseSupabaseUrl.endsWith("/rest/v1/")) {
  baseSupabaseUrl = baseSupabaseUrl.slice(0, -9);
} else if (baseSupabaseUrl.endsWith("/rest/v1")) {
  baseSupabaseUrl = baseSupabaseUrl.slice(0, -8);
}
export const supabaseUrl = baseSupabaseUrl;
export const supabaseAnonKey = (import.meta as any).env.VITE_SUPABASE_ANON_KEY || "";

export const hasRealSupabaseConfigured = !!(
  supabaseUrl &&
  supabaseAnonKey &&
  supabaseUrl.trim() !== "" &&
  !supabaseUrl.toLowerCase().includes("your_supabase_url") &&
  supabaseAnonKey.trim() !== "" &&
  !supabaseAnonKey.toLowerCase().includes("your_supabase_anon_key") &&
  (supabaseUrl.startsWith("http://") || supabaseUrl.startsWith("https://"))
);

export interface SupabaseProfile {
  id: string;
  email: string;
  nome_completo: string;
  tipo_usuario: "comum" | "premium" | "administrador de frota" | "motorista de frota";
  empresa_id?: string | null;
  reputacao: "Bronze" | "Prata" | "Ouro";
  is_active: boolean;
  placa_veiculo?: string | null;
  created_at?: string;
}

let supabaseInstance: SupabaseClient | null = null;
if (hasRealSupabaseConfigured) {
  try {
    supabaseInstance = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      }
    });
    console.log("[SUPABASE CONFIG] Connected to remote Supabase database instance.");
  } catch (err) {
    console.error("[SUPABASE CONFIG] Error initializing remote client:", err);
  }
}

export const supabase = supabaseInstance;

// =========================================================
// LOCAL FALLBACK STORAGE KEYS & SEEDS
// =========================================================
export const LOCAL_PROFILES_KEY = "rota_livre_supabase_profiles";
export const LOCAL_CURRENT_SESSION_KEY = "rota_livre_supabase_session";
export const LOCAL_PASSWORDS_KEY = "rota_livre_supabase_passwords";

export const SEED_PROFILES: SupabaseProfile[] = [
  {
    id: "uuid-seed-admin",
    email: "admin@rotalivre.com",
    nome_completo: "Administrador Corporativo",
    tipo_usuario: "administrador de frota",
    reputacao: "Ouro",
    is_active: true,
    placa_veiculo: null,
  },
  {
    id: "uuid-seed-motorista",
    email: "motorista@rotalivre.com",
    nome_completo: "Pedro Oliveira",
    tipo_usuario: "motorista de frota",
    empresa_id: "uuid-seed-admin",
    reputacao: "Prata",
    is_active: true,
    placa_veiculo: "PRO-2428",
  },
  {
    id: "uuid-seed-carlinhos",
    email: "carlinhos@rotalivre.com",
    nome_completo: "Carlos Eduardo da Silva",
    tipo_usuario: "motorista de frota",
    empresa_id: "uuid-seed-admin",
    reputacao: "Bronze",
    is_active: true,
    placa_veiculo: "ROX-5454",
  },
];

export const getLocalProfiles = (): SupabaseProfile[] => {
  const saved = localStorage.getItem(LOCAL_PROFILES_KEY);
  if (!saved) {
    localStorage.setItem(LOCAL_PROFILES_KEY, JSON.stringify(SEED_PROFILES));
    return SEED_PROFILES;
  }
  return JSON.parse(saved);
};

export const saveLocalProfiles = (profiles: SupabaseProfile[]) => {
  localStorage.setItem(LOCAL_PROFILES_KEY, JSON.stringify(profiles));
};

export const getLocalPasswords = (): Record<string, string> => {
  const saved = localStorage.getItem(LOCAL_PASSWORDS_KEY);
  if (!saved) {
    const initialPwds = {
      "admin@rotalivre.com": "admin123",
      "motorista@rotalivre.com": "rota123",
      "carlinhos@rotalivre.com": "carlos123",
    };
    localStorage.setItem(LOCAL_PASSWORDS_KEY, JSON.stringify(initialPwds));
    return initialPwds;
  }
  return JSON.parse(saved);
};

export const saveLocalPassword = (email: string, pass: string) => {
  const pwds = getLocalPasswords();
  pwds[email.toLowerCase().trim()] = pass;
  localStorage.setItem(LOCAL_PASSWORDS_KEY, JSON.stringify(pwds));
};
