
-- Corrigir política de INSERT em profiles para permitir criação inicial
-- O problema é que o usuário precisa criar seu perfil antes de ter company_id

-- Atualizar política de INSERT para ser mais permissiva (o usuário pode criar seu próprio perfil)
DROP POLICY IF EXISTS "Users can insert their own profile" ON profiles;

CREATE POLICY "Users can insert their own profile"
ON profiles FOR INSERT
TO authenticated
WITH CHECK (user_id = auth.uid());

-- Corrigir política de SELECT para permitir ver próprio perfil mesmo sem company
DROP POLICY IF EXISTS "Users can view profiles in their company" ON profiles;

CREATE POLICY "Users can view own profile or company profiles"
ON profiles FOR SELECT
TO authenticated
USING (
  user_id = auth.uid() 
  OR company_id = get_user_company_id(auth.uid())
);
