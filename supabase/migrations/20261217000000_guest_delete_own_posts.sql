-- Guests can delete the photos they uploaded themselves, and nothing else.
-- Guests aren't signed in: "who uploaded it" is the random id kept on their phone (posts.uploader_id),
-- which is never sent to other guests. A signed-in host is matched by their account instead.
-- Returns how many were removed and their storage keys, so the server can delete the files too.

CREATE OR REPLACE FUNCTION public.delete_my_posts(p_post_ids uuid[], p_viewer_id text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_viewer text := COALESCE(auth.uid()::text, NULLIF(trim(p_viewer_id), ''));
  v_keys text[];
  v_count int;
BEGIN
  IF v_viewer IS NULL OR p_post_ids IS NULL OR cardinality(p_post_ids) = 0 THEN
    RETURN jsonb_build_object('deleted', 0, 'keys', '[]'::jsonb);
  END IF;
  IF cardinality(p_post_ids) > 50 THEN
    RAISE EXCEPTION 'Too many photos at once';
  END IF;

  WITH gone AS (
    DELETE FROM posts p
    USING events e
    WHERE p.id = ANY (p_post_ids)
      AND e.id = p.event_id
      AND p.uploader_id IS NOT NULL
      AND p.uploader_id = v_viewer
      -- A guest can never pass the host's account id as their own
      AND (auth.uid() IS NOT NULL OR p.uploader_id <> e.owner_id::text)
    RETURNING p.storage_key
  )
  SELECT count(*)::int, COALESCE(array_agg(storage_key) FILTER (WHERE storage_key IS NOT NULL), ARRAY[]::text[])
  INTO v_count, v_keys FROM gone;
  RETURN jsonb_build_object('deleted', v_count, 'keys', to_jsonb(v_keys));
END;
$function$;

REVOKE ALL ON FUNCTION public.delete_my_posts(uuid[], text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.delete_my_posts(uuid[], text) TO anon, authenticated, service_role;
