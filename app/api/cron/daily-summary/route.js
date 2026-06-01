import { client } from '@/lib/sanity/client';
import { writeClient } from '@/lib/sanity/write-client';
import { sendNotification, getSimplifiedHtml } from '@/lib/scraper-utils';
import * as cheerio from 'cheerio';

export async function GET(request) {
  const channelId = '-1003985356532';

  try {
    // === SYNC EXISTING PENDING POSTS FOR LINK UPDATES ===
    console.log("[Master Cron] Checking existing pending posts for updates...");
    const pendingQuery = `*[_type == "post" && status == "pending" && tracking.enabled != false] {
      _id, title, "slug": slug.current, tracking, sourceSlug
    }`;
    const pendingPosts = await client.fetch(pendingQuery);

    for (const post of pendingPosts) {
      const rawSource = post.sourceSlug || post.tracking?.sourceSlug || post.slug || '';
      const cleanSourceSlug = rawSource.replace('https://sarkariresult.com.cm/', '').replace(/^\//, '').trim();
      const targetUrl = `https://sarkariresult.com.cm/${cleanSourceSlug}`;
      try {
        const response = await fetch(targetUrl, { headers: { 'User-Agent': 'Mozilla/5.0' } });
        if (!response.ok) continue;
        const html = await response.text();
        const $ = cheerio.load(html);
        const contentHtml = $('.entry-content').html() || $('article').html() || $('body').html();
        const currentLinks = getSimplifiedHtml(contentHtml);
        const lastLinks = post.tracking?.lastScrapedLinks || '';

        if (!lastLinks && currentLinks) {
          // Initialize baseline links fingerprint on first run
          await writeClient.patch(post._id).set({
            'tracking.lastScrapedLinks': currentLinks,
            'tracking.updateAvailable': false,
            'tracking.checkCount': 1,
            'tracking.sourceSlug': cleanSourceSlug
          }).commit();
          console.log(`[Master Cron] Initialized baseline links for: ${post.slug}`);
        } else if (lastLinks && currentLinks && currentLinks.trim() !== lastLinks.trim()) {
          // Trigger Notification & Flag Post Update Available
          await sendNotification(`🚨 <b>NEW UPDATE ACTIVE!</b>\n\n<b>Post:</b> ${post.title}\n🔗 https://sarkariresultcorner.com/${post.slug}\n\n<i>New active links have been detected on the source site! Please update the post in Sanity Studio.</i>`, channelId);
          await writeClient.patch(post._id).set({
            'tracking.lastScrapedLinks': currentLinks,
            'tracking.updateAvailable': true,
            'tracking.checkCount': (post.tracking?.checkCount || 0) + 1
          }).commit();
          console.log(`[Master Cron] New links detected for: ${post.slug}. Flagged in Sanity.`);
        }
      } catch (err) { console.error(`Error syncing ${post.slug}:`, err.message); }
    }

    return Response.json({ success: true, message: `Pending posts checked. Checked ${pendingPosts.length} posts.` });

  } catch (error) {
    console.error("[Master Cron] Error:", error.message);
    return Response.json({ success: false, error: error.message }, { status: 500 });
  }
}
