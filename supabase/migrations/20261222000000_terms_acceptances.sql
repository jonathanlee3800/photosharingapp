-- A record of every time a host accepted the Terms of Service and Privacy Policy.
-- One row per host per version: rows are never changed or deleted by the app, so the history is kept.
-- Only the account, the version and the time are stored (no IP address or other personal data).

CREATE TABLE IF NOT EXISTS public.terms_acceptances (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  terms_version text NOT NULL CHECK (length(terms_version) BETWEEN 1 AND 32),
  accepted_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, terms_version)
);

ALTER TABLE public.terms_acceptances ENABLE ROW LEVEL SECURITY;

-- A host can see their own acceptances (to know whether they've accepted the current version)
DROP POLICY IF EXISTS "Hosts read their own acceptances" ON public.terms_acceptances;
CREATE POLICY "Hosts read their own acceptances" ON public.terms_acceptances
  FOR SELECT TO authenticated
  USING (user_id = auth.uid());

-- A host can record their own acceptance, stamped with the server's time
DROP POLICY IF EXISTS "Hosts record their own acceptance" ON public.terms_acceptances;
CREATE POLICY "Hosts record their own acceptance" ON public.terms_acceptances
  FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

-- No update or delete policies: nobody can change or remove a record through the app.
-- The time always comes from the server, never from the browser.
CREATE OR REPLACE FUNCTION public.terms_acceptances_server_time()
RETURNS trigger
LANGUAGE plpgsql
AS $function$
BEGIN
  NEW.accepted_at := now();
  RETURN NEW;
END;
$function$;

DROP TRIGGER IF EXISTS terms_acceptances_server_time ON public.terms_acceptances;
CREATE TRIGGER terms_acceptances_server_time
  BEFORE INSERT ON public.terms_acceptances
  FOR EACH ROW EXECUTE FUNCTION public.terms_acceptances_server_time();

REVOKE ALL ON public.terms_acceptances FROM anon;
GRANT SELECT, INSERT ON public.terms_acceptances TO authenticated;
