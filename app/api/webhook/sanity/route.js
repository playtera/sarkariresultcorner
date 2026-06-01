import { writeClient } from '../../../../lib/sanity/write-client';
import { getSimplifiedHtml, sendNotification } from '../../../../lib/scraper-utils';
import { supabaseAdmin } from '../../../../lib/supabase';
import * as cheerio from 'cheerio';

export async function POST(req) {
  try {
    const body = await req.json();
    const { _id, slug, status, title, tracking, sourceSlug, sourceLink } = body;

    // Sync source slug to Supabase if present
    const rawSource = sourceSlug || sourceLink;
    if (rawSource) {
      // Robust slug extraction: handles when slug is a string (e.g. from projection "slug": slug.current)
      // or when it is a full object. Falls back to _id.
      const dbId = (typeof slug === 'string' ? slug : slug?.current) || _id;
      // Clean slug in case they pasted the full link instead of just the slug
      const cleanSourceSlug = rawSource.replace('https://sarkariresult.com.cm/', '').replace(/^\//, '').trim();
      
      const { error: dbError } = await supabaseAdmin
        .from('post_source_links')
        .upsert({
          id: cleanSourceSlug, // ID must strictly be the original source slug for reliable admin dashboard publish checks!
          source_link: cleanSourceSlug
        });

      if (dbError) {
        console.error('[Sanity Webhook] Supabase sync error:', dbError.message);
      } else {
        console.log(`[Sanity Webhook] Successfully synced sourceLink "${cleanSourceSlug}" for post "${dbId}" to Supabase.`);
      }
    }

    // ⛔ SILENCE RULE: If automation is already active, don't send the "New Post" alert again
    if (tracking?.enabled && tracking?.lastScrapedLinks) {
       return Response.json({ success: true, message: 'Already active' });
    }

    await sendNotification(`🚀 <b>New Post Live!</b>\n\n<b>Title:</b> ${title || 'Untitled'}\n<b>Status:</b> ${status}`);
    
    // Clean source slug for automation
    const cleanSourceSlug = rawSource ? rawSource.replace('https://sarkariresult.com.cm/', '').replace(/^\//, '').trim() : '';

    if (status === 'pending') {
      const activeSourceSlug = cleanSourceSlug || (tracking?.sourceSlug ? tracking.sourceSlug.replace('https://sarkariresult.com.cm/', '').replace(/^\//, '').trim() : '');
      if (activeSourceSlug) {
        const targetUrl = `https://sarkariresult.com.cm/${activeSourceSlug}`;
        const response = await fetch(targetUrl, { headers: { 'User-Agent': 'Mozilla/5.0' } });
        if (response.ok) {
          const html = await response.text();
          const $ = cheerio.load(html);
          const contentHtml = $('.entry-content').html() || $('article').html() || $('body').html();
          const linksOnly = getSimplifiedHtml(contentHtml);
          if (linksOnly) {
            await writeClient.patch(_id).set({
              'tracking.enabled': true,
              'tracking.lastScrapedLinks': linksOnly,
              'tracking.sourceSlug': activeSourceSlug,
              'tracking.checkCount': 0
            }).commit();
            await sendNotification(`🛡️ <b>Automation Active</b> for /${activeSourceSlug}`);
          }
        } else {
          console.error(`[Sanity Webhook] Failed to fetch target url: ${targetUrl}`);
        }
      } else {
        console.warn(`[Sanity Webhook] Post is pending but no activeSourceSlug was provided for automation.`);
      }
    }
    return Response.json({ success: true });
  } catch (err) {
    return Response.json({ success: false, error: err.message }, { status: 500 });
  }
}
