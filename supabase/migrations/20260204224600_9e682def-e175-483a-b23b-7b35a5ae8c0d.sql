
-- Adicionar campo is_superadmin na tabela profiles
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS is_superadmin boolean NOT NULL DEFAULT false;

-- Criar função para verificar se usuário é superadmin
CREATE OR REPLACE FUNCTION public.is_superadmin(_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(
    (SELECT is_superadmin FROM public.profiles WHERE user_id = _user_id LIMIT 1),
    false
  )
$$;

-- Política para superadmins verem todas as empresas
DROP POLICY IF EXISTS "Superadmins can view all companies" ON companies;
CREATE POLICY "Superadmins can view all companies"
ON companies FOR SELECT
TO authenticated
USING (is_superadmin(auth.uid()));

-- Política para superadmins gerenciarem todas as empresas
DROP POLICY IF EXISTS "Superadmins can manage all companies" ON companies;
CREATE POLICY "Superadmins can manage all companies"
ON companies FOR ALL
TO authenticated
USING (is_superadmin(auth.uid()));

-- Política para superadmins verem todos os perfis
DROP POLICY IF EXISTS "Superadmins can view all profiles" ON profiles;
CREATE POLICY "Superadmins can view all profiles"
ON profiles FOR SELECT
TO authenticated
USING (is_superadmin(auth.uid()));

-- Política para superadmins verem todos os user_roles
DROP POLICY IF EXISTS "Superadmins can view all roles" ON user_roles;
CREATE POLICY "Superadmins can view all roles"
ON user_roles FOR SELECT
TO authenticated
USING (is_superadmin(auth.uid()));

-- Política para superadmins gerenciarem todos os user_roles  
DROP POLICY IF EXISTS "Superadmins can manage all roles" ON user_roles;
CREATE POLICY "Superadmins can manage all roles"
ON user_roles FOR ALL
TO authenticated
USING (is_superadmin(auth.uid()));

-- Marcar o usuário atual como superadmin (para testes)
UPDATE profiles SET is_superadmin = true 
WHERE user_id = 'c731def3-65a1-4bc9-9070-fafd71a96d5d';
