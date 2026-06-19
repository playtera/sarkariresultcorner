import { supabaseAdmin } from '@/lib/supabase';

export async function GET(request) {
  try {
    const { data, error } = await supabaseAdmin
      .from('sitemap_changes')
      .select('*')
      .eq('acknowledged', false)
      .order('detected_at', { ascending: false });

    if (error) {
      if (error.code === '42P01' || (error.message && error.message.includes('Could not find the table'))) {
        return Response.json({
          success: false,
          code: 'TABLE_MISSING',
          error: 'The "sitemap_changes" table does not exist in Supabase yet.'
        }, { status: 404 });
      }
      throw error;
    }

    return Response.json({ success: true, changes: data || [] });
  } catch (err) {
    console.error('[API GET sitemap-changes] Error:', err.message);
    return Response.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { ids, acknowledgeAll } = body;

    let query = supabaseAdmin
      .from('sitemap_changes')
      .update({ acknowledged: true });

    if (acknowledgeAll) {
      // Acknowledge all unacknowledged changes
      query = query.eq('acknowledged', false);
    } else if (Array.isArray(ids) && ids.length > 0) {
      query = query.in('id', ids);
    } else {
      return Response.json({ success: false, error: 'No IDs or acknowledgeAll flag provided' }, { status: 400 });
    }

    const { error } = await query;

    if (error) {
      if (error.code === '42P01' || (error.message && error.message.includes('Could not find the table'))) {
        return Response.json({
          success: false,
          code: 'TABLE_MISSING',
          error: 'The "sitemap_changes" table does not exist in Supabase yet.'
        }, { status: 404 });
      }
      throw error;
    }

    return Response.json({ success: true });
  } catch (err) {
    console.error('[API POST sitemap-changes] Error:', err.message);
    return Response.json({ success: false, error: err.message }, { status: 500 });
  }
}
