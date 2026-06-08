import {
  supabase,
  hasRealSupabaseConfigured,
  SupabaseProfile,
  getLocalProfiles,
  getLocalPasswords,
  LOCAL_CURRENT_SESSION_KEY,
  saveLocalProfiles,
  saveLocalPassword
} from "./config";

export const supabaseAuthService = {
  /**
   * Login with email and password
   */
  async login(emailTxt: string, passwordTxt: string): Promise<{ user: SupabaseProfile | null; token: string; error: string | null }> {
    const email = emailTxt.toLowerCase().trim();
    const pwd = passwordTxt;

    // A. REMOTE MODE WITH ACTUAL SUPABASE CONTRACT
    if (hasRealSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password: pwd,
        });

        if (error) throw error;
        
        if (data.user) {
          // Fetch associated user profile
          const { data: profile, error: pError } = await supabase
            .from("profiles")
            .select("*")
            .eq("id", data.user.id)
            .single();

          if (pError) {
            console.warn("[SUPABASE] Auth succeeded but profile fetch failed, using fallback user mapping:", pError);
            const userMapped: SupabaseProfile = {
              id: data.user.id,
              email: data.user.email || email,
              nome_completo: data.user.user_metadata?.nome_completo || email.split("@")[0],
              tipo_usuario: (data.user.user_metadata?.tipo_usuario as any) || "comum",
              reputacao: "Bronze",
              is_active: true,
              placa_veiculo: null,
            };
            return { user: userMapped, token: data.session?.access_token || "mocked-token-success", error: null };
          }
          
          if (!profile.is_active) {
            await supabase.auth.signOut();
            return { user: null, token: "", error: "Sua conta foi desativada pelo administrador corporativo da frota." };
          }

          return { user: profile as SupabaseProfile, token: data.session?.access_token || "", error: null };
        }
      } catch (err: any) {
        console.error("[SUPABASE LOGIN ERROR]", err);
        return { user: null, token: "", error: err.message || "Erro desconhecido na autenticação remota." };
      }
    }

    // B. HIGH FIDELITY LOCAL WORKSPACE MODE
    const profiles = getLocalProfiles();
    const passwords = getLocalPasswords();
    const normalizedEmail = email.toLowerCase().trim();

    const matchedProfile = profiles.find((p) => p.email.toLowerCase().trim() === normalizedEmail);
    if (!matchedProfile || passwords[normalizedEmail] !== pwd) {
      return {
        user: null,
        token: "",
        error: "Credenciais de e-mail ou senha incorretas no Rota Livre. Tente motorista@rotalivre.com (pwd: rota123) ou crie sua nova conta."
      };
    }

    if (!matchedProfile.is_active) {
      return {
        user: null,
        token: "",
        error: "Sua conta de motorista foi temporariamente suspensa pelo administrador master da sua frota comercial."
      };
    }

    // Persist session locally
    localStorage.setItem(LOCAL_CURRENT_SESSION_KEY, JSON.stringify(matchedProfile));
    return {
      user: matchedProfile,
      token: `localjwt-cryptographic-token-for-${matchedProfile.id}`,
      error: null
    };
  },

  /**
   * Register a new user account (Sign Up)
   */
  async signUp(
    emailTxt: string,
    passwordTxt: string,
    nomeCompleto: string,
    tipoUsuario: "comum" | "premium" | "administrador de frota" | "motorista de frota" = "comum",
    empresaId?: string | null
  ): Promise<{ user: SupabaseProfile | null; token?: string; error: string | null }> {
    const email = emailTxt.toLowerCase().trim();
    const pwd = passwordTxt;

    if (pwd.length < 6) {
      return { user: null, error: "A senha deve conter no mínimo 6 caracteres por segurança." };
    }

    // A. REMOTE MODE WITH SUPABASE CLIENT
    if (hasRealSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase.auth.signUp({
          email,
          password: pwd,
          options: {
            data: {
              nome_completo: nomeCompleto,
              tipo_usuario: tipoUsuario,
            }
          }
        });

        if (error) throw error;

        if (data.user) {
          // Construct profile record
          const profileData: SupabaseProfile = {
            id: data.user.id,
            email,
            nome_completo: nomeCompleto,
            tipo_usuario: tipoUsuario,
            empresa_id: empresaId || null,
            reputacao: "Bronze",
            is_active: true,
            placa_veiculo: null,
          };

          // Try checking if profile creation is handled in Supabase trigger or insert manually 
          const { error: insertError } = await supabase
            .from("profiles")
            .insert(profileData);

          if (insertError) {
            console.warn("[SUPABASE SIGNUP] Profile insert directly error (it might be safe if already handled by DB Trigger):", insertError);
          }

          // Return session token if populated by auth signup
          const signupToken = data.session?.access_token || `localjwt-cryptographic-token-for-${profileData.email}`;

          return { user: profileData, token: signupToken, error: null };
        }
      } catch (err: any) {
        console.error("[SUPABASE SIGNUP ERROR]", err);
        return { user: null, error: err.message || "Erro ao criar conta no Supabase." };
      }
    }

    // B. HIGH FIDELITY LOCAL WORKSPACE MODE
    const profiles = getLocalProfiles();
    const normalizedEmail = email.toLowerCase().trim();

    if (profiles.some((p) => p.email.toLowerCase().trim() === normalizedEmail)) {
      return { user: null, error: `Já existe um condutor ativo correspondente ao e-mail ${email}.` };
    }

    const newProfile: SupabaseProfile = {
      id: `uuid-local-user-${Date.now()}`,
      email: normalizedEmail,
      nome_completo: nomeCompleto,
      tipo_usuario: tipoUsuario,
      empresa_id: empresaId || null,
      reputacao: tipoUsuario === "administrador de frota" ? "Ouro" : "Bronze",
      is_active: true,
      placa_veiculo: null,
    };

    const nextProfiles = [...profiles, newProfile];
    saveLocalProfiles(nextProfiles);
    saveLocalPassword(normalizedEmail, pwd);

    // Auto log in if it's normal user
    localStorage.setItem(LOCAL_CURRENT_SESSION_KEY, JSON.stringify(newProfile));

    const simulatedToken = `localjwt-cryptographic-token-for-${newProfile.email}`;

    return { user: newProfile, token: simulatedToken, error: null };
  },

  /**
   * Reset / Recover user password requests
   */
  async requestPasswordRecovery(emailTxt: string): Promise<{ success: boolean; error: string | null }> {
    const email = emailTxt.toLowerCase().trim();
    if (hasRealSupabaseConfigured && supabase) {
      try {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: window.location.origin,
        });
        if (error) throw error;
        return { success: true, error: null };
      } catch (err: any) {
        return { success: false, error: err.message };
      }
    }

    // Local Storage Mock
    const profiles = getLocalProfiles();
    const found = profiles.some((p) => p.email.toLowerCase().trim() === email);
    if (!found) {
      return { success: false, error: "Nenhuma conta cadastrada com este endereço de e-mail no Rota Livre." };
    }

    return { success: true, error: null };
  },

  /**
   * Log out from application
   */
  async logout(): Promise<{ success: boolean; error: string | null }> {
    if (hasRealSupabaseConfigured && supabase) {
      try {
        const { error } = await supabase.auth.signOut();
        if (error) throw error;
        return { success: true, error: null };
      } catch (err: any) {
        return { success: false, error: err.message };
      }
    }

    localStorage.removeItem(LOCAL_CURRENT_SESSION_KEY);
    return { success: true, error: null };
  },

  /**
   * Get current persistent login session
   */
  async getCurrentSessionUser(): Promise<SupabaseProfile | null> {
    if (hasRealSupabaseConfigured && supabase) {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
          const { data: profile } = await supabase
            .from("profiles")
            .select("*")
            .eq("id", session.user.id)
            .single();

          if (profile) return profile as SupabaseProfile;

          return {
            id: session.user.id,
            email: session.user.email || "",
            nome_completo: session.user.user_metadata?.nome_completo || "",
            tipo_usuario: session.user.user_metadata?.tipo_usuario || "comum",
            reputacao: "Bronze",
            is_active: true,
          };
        }
      } catch (err) {
        console.warn("[SUPABASE SESSION CHECK ERROR]", err);
      }
    }

    // Local mode check
    const saved = localStorage.getItem(LOCAL_CURRENT_SESSION_KEY);
    if (saved) {
      try {
        const currentProfile = JSON.parse(saved) as SupabaseProfile;
        const freshProfiles = getLocalProfiles();
        const activeInstance = freshProfiles.find(p => p.id === currentProfile.id);
        if (activeInstance && activeInstance.is_active) {
          return activeInstance;
        } else {
          localStorage.removeItem(LOCAL_CURRENT_SESSION_KEY);
          return null;
        }
      } catch {
        return null;
      }
    }
    return null;
  }
};
