import * as cheerio from 'cheerio';
import { supabaseAdmin } from '@/lib/supabase';
import { sendNotification } from '@/lib/scraper-utils';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const isManual = searchParams.get('manual') === 'true';
  
  // Verify Cron authorization if running automatically
  const cronHeader = request.headers.get('x-vercel-cron');
  if (!isManual && !cronHeader && process.env.NODE_ENV === 'production') {
    return Response.json({ success: false, error: 'Unauthorized call' }, { status: 401 });
  }

  try {
    console.log("[Sitemap Cron] Starting daily sitemap sync...");

    // 1. Fetch both live sitemaps
    const [sitemap1Res, sitemap2Res] = await Promise.all([
      fetch('https://sarkariresult.com.cm/post-sitemap.xml', {
        headers: { 'User-Agent': 'Mozilla/5.0' },
        cache: 'no-store'
      }),
      fetch('https://sarkariresult.com.cm/post-sitemap2.xml', {
        headers: { 'User-Agent': 'Mozilla/5.0' },
        cache: 'no-store'
      })
    ]);

    if (!sitemap1Res.ok || !sitemap2Res.ok) {
      throw new Error(`Failed to fetch sitemaps. Status codes: Sitemap1=${sitemap1Res.status}, Sitemap2=${sitemap2Res.status}`);
    }

    const xml1 = await sitemap1Res.text();
    const xml2 = await sitemap2Res.text();

    const liveItems = [];
    const seenLocs = new Set();

    const parseXml = (xmlContent) => {
      const $ = cheerio.load(xmlContent, { xmlMode: true });
      $('url').each((i, el) => {
        const loc = $(el).find('loc').text().trim();
        const lastmod = $(el).find('lastmod').text().trim();
        
        if (loc && !seenLocs.has(loc)) {
          seenLocs.add(loc);
          
          // Count image:image children elements
          let imageCount = 0;
          $(el).children().each((_, child) => {
            if (child.name === 'image:image' || child.name === 'image') {
              imageCount++;
            }
          });
          
          // Fallback namespaces
          if (imageCount === 0) {
            imageCount = $(el).find('image\\:image').length || 0;
          }

          liveItems.push({
            url: loc,
            lastmod: lastmod ? new Date(lastmod).toISOString() : null,
            imageCount: imageCount
          });
        }
      });
    };

    parseXml(xml1);
    parseXml(xml2);

    console.log(`[Sitemap Cron] Fetched ${liveItems.length} items from live sitemaps.`);

    if (liveItems.length === 0) {
      return Response.json({ success: false, error: 'No items parsed from sitemaps' }, { status: 500 });
    }

    // 2. Fetch existing records from sitemap_tracker
    const { data: trackerData, error: trackerError } = await supabaseAdmin
      .from('sitemap_tracker')
      .select('url, last_mod, images_count');

    if (trackerError) {
      if (trackerError.code === '42P01' || (trackerError.message && trackerError.message.includes('Could not find the table'))) {
        return Response.json({
          success: false,
          code: 'TABLE_MISSING',
          error: 'The "sitemap_tracker" table does not exist in Supabase yet. Please run SQL setup.'
        }, { status: 404 });
      }
      throw trackerError;
    }

    const trackerMap = new Map();
    (trackerData || []).forEach(row => {
      trackerMap.set(row.url, {
        last_mod: row.last_mod ? new Date(row.last_mod).toISOString() : null,
        images_count: row.images_count || 0
      });
    });

    const isInitialSeed = trackerMap.size === 0;
    const newItems = [];
    const modifiedItems = [];

    // 3. Diff checking
    liveItems.forEach(item => {
      const tracked = trackerMap.get(item.url);
      
      if (!tracked) {
        // If sitemap_tracker is empty, do not treat it as a new item notification
        newItems.push(item);
      } else {
        const dateChanged = item.lastmod !== tracked.last_mod;
        const imagesChanged = item.imageCount !== tracked.images_count;
        
        if (dateChanged || imagesChanged) {
          modifiedItems.push({
            ...item,
            oldLastMod: tracked.last_mod,
            oldImageCount: tracked.images_count
          });
        }
      }
    });

    console.log(`[Sitemap Cron] Diff Result: New=${newItems.length}, Modified=${modifiedItems.length}, Seed=${isInitialSeed}`);

    // 4. Update Database
    const trackerUpserts = liveItems.map(item => ({
      url: item.url,
      images_count: item.imageCount,
      last_mod: item.lastmod,
      updated_at: new Date().toISOString()
    }));

    // Perform upsert in chunks of 500 to avoid request body size limits in Supabase
    const chunkSize = 500;
    for (let i = 0; i < trackerUpserts.length; i += chunkSize) {
      const chunk = trackerUpserts.slice(i, i + chunkSize);
      const { error: upsertError } = await supabaseAdmin
        .from('sitemap_tracker')
        .upsert(chunk, { onConflict: 'url' });
      
      if (upsertError) {
        throw new Error(`Failed to upsert sitemap_tracker: ${upsertError.message}`);
      }
    }

    // Log changes if NOT the initial seed run
    if (!isInitialSeed && (newItems.length > 0 || modifiedItems.length > 0)) {
      const changesInserts = [
        ...newItems.map(item => ({
          url: item.url,
          change_type: 'new',
          new_last_mod: item.lastmod,
          new_images_count: item.imageCount
        })),
        ...modifiedItems.map(item => ({
          url: item.url,
          change_type: 'modified',
          old_last_mod: item.oldLastMod,
          new_last_mod: item.lastmod,
          old_images_count: item.oldImageCount,
          new_images_count: item.imageCount
        }))
      ];

      for (let i = 0; i < changesInserts.length; i += chunkSize) {
        const chunk = changesInserts.slice(i, i + chunkSize);
        const { error: insertError } = await supabaseAdmin
          .from('sitemap_changes')
          .insert(chunk);
        
        if (insertError) {
          throw new Error(`Failed to insert sitemap_changes: ${insertError.message}`);
        }
      }

      // 5. Send Telegram Notifications
      const channelId = process.env.TELEGRAM_CHAT_ID || process.env.TELEGRAM_CHANNEL_ID;
      if (channelId) {
        let notificationMsg = `🔔 <b>Sitemap Monitor Alert</b>\n\n`;
        notificationMsg += `📊 <b>Summary:</b>\n`;
        notificationMsg += `• New Pages: <b>${newItems.length}</b>\n`;
        notificationMsg += `• Modified Pages: <b>${modifiedItems.length}</b>\n\n`;

        const totalChanges = newItems.length + modifiedItems.length;
        if (totalChanges <= 10) {
          // List details for small number of changes
          if (newItems.length > 0) {
            notificationMsg += `🆕 <b>New Pages:</b>\n`;
            newItems.forEach(item => {
              const slug = item.url.replace(/\/$/, '').split('/').pop() || '';
              const title = slug.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
              notificationMsg += `• <a href="${item.url}">${title}</a> (Images: ${item.imageCount})\n`;
            });
            notificationMsg += `\n`;
          }

          if (modifiedItems.length > 0) {
            notificationMsg += `✏️ <b>Modified Pages:</b>\n`;
            modifiedItems.forEach(item => {
              const slug = item.url.replace(/\/$/, '').split('/').pop() || '';
              const title = slug.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
              
              const dateOld = item.oldLastMod ? new Date(item.oldLastMod).toLocaleDateString('en-GB') : 'N/A';
              const dateNew = item.lastmod ? new Date(item.lastmod).toLocaleDateString('en-GB') : 'N/A';
              const dateStr = dateOld !== dateNew ? `${dateOld} ➔ ${dateNew}` : 'Same Day';
              
              notificationMsg += `• <a href="${item.url}">${title}</a>\n`;
              notificationMsg += `  └ Images: ${item.oldImageCount} ➔ ${item.imageCount} | Mod: ${dateStr}\n`;
            });
          }
        } else {
          // Summary view with link for large changes list
          notificationMsg += `📝 <i>Too many changes to list. Please view the dashboard details.</i>\n\n`;
        }

        const host = request.headers.get('host') || 'sarkariresultcorner.com';
        const protocol = request.headers.get('x-forwarded-proto') || 'https';
        notificationMsg += `🔗 <a href="${protocol}://${host}/adminpost">Open Admin Post Manager</a>`;

        await sendNotification(notificationMsg, channelId);
      }
    }

    return Response.json({
      success: true,
      seed: isInitialSeed,
      updates: newItems.length + modifiedItems.length,
      newCount: newItems.length,
      modifiedCount: modifiedItems.length
    });

  } catch (error) {
    console.error("[Sitemap Cron] Error:", error.message);
    return Response.json({ success: false, error: error.message }, { status: 500 });
  }
}
