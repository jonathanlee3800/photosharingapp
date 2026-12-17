import { NextRequest, NextResponse } from 'next/server';
import { DeleteObjectsCommand } from '@aws-sdk/client-s3';
import { createClient } from '@/lib/supabase/server';
import { getR2Client, isR2Configured, R2_BUCKET } from '@/lib/r2';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * A guest deletes photos they uploaded themselves. The database decides what is theirs
 * (delete_my_posts only removes rows whose uploader id matches) and hands back those files' keys,
 * so storage is only ever cleaned up for photos that really were theirs.
 */
export async function POST(req: NextRequest) {
  let body: { postIds?: unknown; viewerId?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }
  const postIds = Array.isArray(body.postIds)
    ? body.postIds.filter((id): id is string => typeof id === 'string' && UUID_RE.test(id)).slice(0, 50)
    : [];
  const viewerId = typeof body.viewerId === 'string' ? body.viewerId.slice(0, 64) : '';
  if (postIds.length === 0 || !viewerId) {
    return NextResponse.json({ error: 'Nothing to delete' }, { status: 400 });
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc('delete_my_posts', {
    p_post_ids: postIds,
    p_viewer_id: viewerId,
  });
  if (error) {
    console.warn('delete_my_posts error:', error);
    return NextResponse.json({ error: 'Could not delete' }, { status: 500 });
  }

  const keys = (data as { keys?: unknown } | null)?.keys;
  const deleted = Number((data as { deleted?: unknown } | null)?.deleted) || 0;
  const storageKeys = (Array.isArray(keys) ? keys : []).filter((k): k is string => typeof k === 'string' && k.length > 0);
  if (storageKeys.length > 0 && isR2Configured()) {
    try {
      await getR2Client().send(
        new DeleteObjectsCommand({
          Bucket: R2_BUCKET,
          Delete: { Objects: storageKeys.map((Key) => ({ Key })), Quiet: true },
        })
      );
    } catch (e) {
      // The photo is already gone from the app; a leftover file is only storage, so don't fail
      console.warn('delete-my-posts R2 error:', e);
    }
  }

  return NextResponse.json({ deleted });
}
