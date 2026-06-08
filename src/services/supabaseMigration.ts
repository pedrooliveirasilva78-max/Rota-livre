// =========================================================
// SCRIPT DE MIGRACAO SQL PARA O SUPABASE (ROTA LIVRE - ENTERPRISE V3)
// =========================================================
export const SUPABASE_SQL_MIGRATION = `-- =========================================================
-- SCRIPT DE MIGRACAO SQL PARA O SUPABASE (ROTA LIVRE - ENTERPRISE V3)
-- =========================================================
-- Rode este script no painel SQL Editor do seu projeto Supabase para configurar
-- automaticamente as tabelas, tipos, triggers, RLS isolando corporações e dados.

-- 1. TABELA DE perfis (profiles) - USUÁRIOS, COLABORADORES E MOTORISTAS
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  nome_completo TEXT NOT NULL,
  tipo_usuario TEXT CHECK (tipo_usuario IN ('comum', 'premium', 'administrador de frota', 'motorista de frota')) DEFAULT 'comum',
  empresa_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  reputacao TEXT CHECK (reputacao IN ('Bronze', 'Prata', 'Ouro')) DEFAULT 'Bronze',
  reputation_score INTEGER NOT NULL DEFAULT 5,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  placa_veiculo TEXT DEFAULT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- 2. TABELA DE EMPRESAS (companies)
CREATE TABLE IF NOT EXISTS public.companies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  cnpj TEXT UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.companies ENABLE ROW LEVEL SECURITY;

-- 3. TABELA DE VEÍCULOS DA FROTA (fleet_vehicles)
CREATE TABLE IF NOT EXISTS public.fleet_vehicles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  nome TEXT NOT NULL,
  placa TEXT NOT NULL UNIQUE,
  tipo TEXT NOT NULL,
  peso_max DOUBLE PRECISION NOT NULL DEFAULT 0.0,
  cargo_type TEXT NOT NULL DEFAULT 'Normal',
  ano TEXT NOT NULL,
  altura DOUBLE PRECISION DEFAULT 0.0,
  comprimento DOUBLE PRECISION DEFAULT 0.0,
  tipo_caminhao TEXT,
  lat DOUBLE PRECISION NOT NULL,
  lng DOUBLE PRECISION NOT NULL,
  status TEXT CHECK (status IN ('Parado', 'Em Rota', 'Manutenção', 'Disponível')) DEFAULT 'Disponível',
  velocidade INTEGER DEFAULT 0,
  assigned_driver_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.fleet_vehicles ENABLE ROW LEVEL SECURITY;

-- 4. TABELA DE MEMBROS E MOTORISTAS SEGUROS (fleet_members)
CREATE TABLE IF NOT EXISTS public.fleet_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  driver_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  status TEXT DEFAULT 'Disponível',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.fleet_members ENABLE ROW LEVEL SECURITY;

-- 5. TABELA DE ASSINATURAS PREMIUM (subscriptions)
CREATE TABLE IF NOT EXISTS public.subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  plan_id TEXT NOT NULL,
  status TEXT NOT NULL,
  current_period_end TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;

-- 6. TABELA DE INCIDENTES COLABORATIVOS (incidents)
CREATE TABLE IF NOT EXISTS public.incidents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lat DOUBLE PRECISION NOT NULL,
  lng DOUBLE PRECISION NOT NULL,
  category TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  is_truck_complaint BOOLEAN NOT NULL DEFAULT FALSE,
  reporter TEXT,
  reporter_level TEXT DEFAULT 'Bronze',
  votes INTEGER DEFAULT 0,
  downvotes INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.incidents ENABLE ROW LEVEL SECURITY;

-- =========================================================
-- REGRAS E DIRETRIZES DE SEGURANÇA ROW LEVEL SECURITY (RLS)
-- =========================================================

-- POLICIES: PROFILES (Isolamento de Motoristas / Empresas)
CREATE POLICY "Leitura de Perfis Conectados" ON public.profiles
  FOR SELECT USING (
    auth.uid() = id                                              -- O próprio usuário lê seu perfil
    OR auth.uid() = empresa_id                                    -- O administrador de frota vê o motorista da sua frota
    OR empresa_id = (SELECT empresa_id FROM public.profiles WHERE id = auth.uid()) -- Motoristas vêem companheiros de frota
  );

CREATE POLICY "Usuários editam seu próprio perfil" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Empresa gerencia motoristas contratados" ON public.profiles
  FOR ALL USING (auth.uid() = empresa_id);

-- POLICIES: FLEET VEHICLES (Proteção contra desvio de informações)
CREATE POLICY "Visualização de veículos por membros permitidos" ON public.fleet_vehicles
  FOR SELECT USING (
    company_id = auth.uid()                                      -- Admin vê seus próprios veículos
    OR company_id = (SELECT empresa_id FROM public.profiles WHERE id = auth.uid()) -- Motorista vê veículos da frota a qual pertence
  );

CREATE POLICY "Escrita de veículos exclusiva para admins de frota" ON public.fleet_vehicles
  FOR ALL USING (company_id = auth.uid());

-- POLICIES: INCIDENTS (Crowdsourced)
CREATE POLICY "Todos podem ler alertas válidos" ON public.incidents
  FOR SELECT USING (downvotes < 3 OR votes - downvotes >= -2);   -- Filtro automático anti-spam

CREATE POLICY "Qualquer condutor autenticado reporta alertas" ON public.incidents
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Qualquer condutor vota ou reporta spam" ON public.incidents
  FOR UPDATE USING (auth.role() = 'authenticated');

-- Trigger automático de criação de perfil ao gerar nova autenticação no Supabase Auth signup
CREATE OR REPLACE FUNCTION public.handle_new_user_profile()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, nome_completo, tipo_usuario, is_active, reputacao, reputation_score)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'nome_completo', NEW.email),
    COALESCE(NEW.raw_user_meta_data->>'tipo_usuario', 'comum'),
    TRUE,
    CASE WHEN COALESCE(NEW.raw_user_meta_data->>'tipo_usuario', 'comum') = 'administrador de frota' THEN 'Ouro' ELSE 'Bronze' END,
    5
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_supabase_user_signup
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user_profile();
`;
