-- Private photos: visible to the hosts and to the guest who uploaded them, hidden from everyone else.
-- Guests aren't signed in, so "who uploaded it" is the random id their phone already uses for voting.
-- That id is never sent to other guests; each photo only says whether it is the viewer's own (is_mine).

ALTER TABLE public.posts ADD COLUMN IF NOT EXISTS uploader_id text;
ALTER TABLE public.posts DROP CONSTRAINT IF EXISTS posts_uploader_id_length;
ALTER TABLE public.posts ADD CONSTRAINT posts_uploader_id_length CHECK (uploader_id IS NULL OR length(uploader_id) <= 64);

-- The guest photo list, now with the viewer's own private photos. Old callers that don't pass a
-- viewer id get exactly what they got before (public photos only).
DROP FUNCTION IF EXISTS public.get_event_posts(uuid);
CREATE OR REPLACE FUNCTION public.get_event_posts(p_event_id uuid, p_viewer_id text DEFAULT NULL)
RETURNS jsonb
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  WITH ev AS (
    SELECT e.voting_prompt_id,
           (e.voting_open AND (e.voting_ends_at IS NULL OR now() < e.voting_ends_at)) AS round_live
    FROM events e WHERE e.id = p_event_id
  ),
  viewer AS (
    SELECT COALESCE(auth.uid()::text, NULLIF(trim(p_viewer_id), '')) AS id
  )
  SELECT jsonb_build_object(
    'votes_hidden', COALESCE((SELECT round_live FROM ev), false),
    'posts', COALESCE((
      SELECT jsonb_agg(
        post_public_json(p) || jsonb_build_object(
          'file_url', p.file_url,
          'votes_count', CASE WHEN ev.round_live AND p.category_tag = ev.voting_prompt_id THEN 0 ELSE p.votes_count END,
          'is_mine', viewer.id IS NOT NULL AND p.uploader_id = viewer.id
        )
        ORDER BY p.created_at DESC
      )
      FROM posts p CROSS JOIN ev CROSS JOIN viewer
      WHERE p.event_id = p_event_id
        AND (NOT p.is_private OR (viewer.id IS NOT NULL AND p.uploader_id = viewer.id))
    ), '[]'::jsonb)
  )
$function$;

REVOKE ALL ON FUNCTION public.get_event_posts(uuid, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_event_posts(uuid, text) TO anon, authenticated, service_role;
