
-- Remove old seeded admin (if it exists) and any other admin role assignments
DO $$
DECLARE
  old_admin_id uuid;
  new_admin_id uuid;
BEGIN
  -- Delete old admin user entirely (cascades to profiles, user_roles via FK on auth.users)
  SELECT id INTO old_admin_id FROM auth.users WHERE email = 'admin@votex.app';
  IF old_admin_id IS NOT NULL THEN
    DELETE FROM public.user_roles WHERE user_id = old_admin_id;
    DELETE FROM public.profiles WHERE id = old_admin_id;
    DELETE FROM auth.users WHERE id = old_admin_id;
  END IF;

  -- Check if new admin already exists
  SELECT id INTO new_admin_id FROM auth.users WHERE email = 'anusha@votex.app';

  IF new_admin_id IS NULL THEN
    new_admin_id := gen_random_uuid();
    INSERT INTO auth.users (
      instance_id, id, aud, role, email, encrypted_password,
      email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
      created_at, updated_at, confirmation_token, email_change, email_change_token_new, recovery_token
    ) VALUES (
      '00000000-0000-0000-0000-000000000000',
      new_admin_id,
      'authenticated',
      'authenticated',
      'anusha@votex.app',
      crypt('Anusha11@2005', gen_salt('bf')),
      now(),
      '{"provider":"email","providers":["email"]}'::jsonb,
      '{"name":"Anusha"}'::jsonb,
      now(), now(), '', '', '', ''
    );
    INSERT INTO auth.identities (id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at)
    VALUES (gen_random_uuid(), new_admin_id, jsonb_build_object('sub', new_admin_id::text, 'email', 'anusha@votex.app'), 'email', new_admin_id::text, now(), now(), now());
  ELSE
    UPDATE auth.users
    SET encrypted_password = crypt('Anusha11@2005', gen_salt('bf')),
        raw_user_meta_data = '{"name":"Anusha"}'::jsonb,
        email_confirmed_at = COALESCE(email_confirmed_at, now()),
        updated_at = now()
    WHERE id = new_admin_id;
  END IF;

  -- Ensure profile exists
  INSERT INTO public.profiles (id, name)
  VALUES (new_admin_id, 'Anusha')
  ON CONFLICT (id) DO UPDATE SET name = 'Anusha';

  -- Remove ALL existing admin role assignments, then grant only to Anusha
  DELETE FROM public.user_roles WHERE role = 'admin';
  INSERT INTO public.user_roles (user_id, role) VALUES (new_admin_id, 'admin');
END $$;
