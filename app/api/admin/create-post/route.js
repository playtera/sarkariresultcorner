import { writeClient } from '@/lib/sanity/write-client';
import { supabaseAdmin } from '@/lib/supabase';

export async function POST(request) {
  try {
    const body = await request.json();
    const { title, slug, htmlBody, category, rawPostJson } = body;

    if (!title || !slug) {
      return Response.json({ success: false, error: 'Title and slug are required' }, { status: 400 });
    }

    // Clean slug for Sanity
    const cleanSlug = slug.startsWith('/') ? slug.slice(1) : slug;

    // Check if post already exists
    const query = `*[_type == "post" && slug.current == $slug][0]`;
    const existing = await writeClient.fetch(query, { slug: cleanSlug });

    let finalTitle = title;
    if (rawPostJson) {
      try {
        const parsed = JSON.parse(rawPostJson.trim());
        if (parsed.postName) finalTitle = parsed.postName;
      } catch (e) {
        console.error('[API create-post] Failed to parse rawPostJson:', e.message);
      }
    }

    const doc = {
      _type: 'post',
      title: finalTitle,
      slug: {
        _type: 'slug',
        current: cleanSlug,
      },
      sourceSlug: cleanSlug,
      htmlBody: htmlBody,
      rawPostJson: rawPostJson || undefined,
      status: 'published',
      publishedAt: new Date().toISOString(),
      tracking: {
        enabled: true,
        sourceSlug: cleanSlug,
      }
    };

    let result;
    if (existing) {
      // Update existing
      result = await writeClient.patch(existing._id).set(doc).commit();
    } else {
      // Create new
      result = await writeClient.create(doc);
    }

    // Double-layer protection: also upsert into Supabase post_source_links directly from admin panel!
    try {
      const sourceSlugVal = (body.sourceSlug || body.source_slug || body.sourceLink || body.source_link || cleanSlug).replace('https://sarkariresult.com.cm/', '').replace(/^\//, '').trim();
      const { error: dbError } = await supabaseAdmin
        .from('post_source_links')
        .upsert({
          id: sourceSlugVal,      // Stores the clean source slug as ID
          source_slug: cleanSlug   // Stores the main post slug (backend slug)
        });
      if (dbError) {
        console.error('[API create-post] Supabase source link upsert error:', dbError.message);
      } else {
        console.log(`[API create-post] Successfully synced sourceSlug directly to Supabase for ${cleanSlug}.`);
      }
    } catch (dbErr) {
      console.error('[API create-post] Supabase upsert exception:', dbErr.message);
    }

    return Response.json({
      success: true,
      id: result._id,
      action: existing ? 'updated' : 'created'
    });
  } catch (error) {
    console.error('[API create-post] Error:', error);
    return Response.json({
      success: false,
      error: error.message || 'Failed to create post in Sanity'
    }, { status: 500 });
  }
}
