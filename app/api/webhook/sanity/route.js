import { writeClient } from '../../../../lib/sanity/write-client';
import { getSimplifiedHtml, sendNotification } from '../../../../lib/scraper-utils';
import { supabaseAdmin } from '../../../../lib/supabase';
import * as cheerio from 'cheerio';

async function postToFacebook(title, slug, id) {
  const pageId = process.env.FACEBOOK_PAGE_ID;
  const accessToken = process.env.FACEBOOK_PAGE_ACCESS_TOKEN;

  if (!pageId || !accessToken) {
    console.warn('[Facebook Auto-Post] Skipping Facebook post: FACEBOOK_PAGE_ID or FACEBOOK_PAGE_ACCESS_TOKEN not configured.');
    return;
  }

  if (id && id.startsWith('drafts.')) {
    console.log('[Facebook Auto-Post] Skipping Facebook post for draft document.');
    return;
  }

  try {
    // Fetch high-res image URL and fresh status from Sanity using writeClient
    const post = await writeClient.fetch(
      `*[_id == $id][0] {
        title,
        status,
        "imageUrl": mainImage.asset->url
      }`,
      { id }
    );

    const postTitle = post?.title || title || 'New Recruitment Update';
    const postStatus = post?.status || 'published';
    const cleanSlug = typeof slug === 'string' ? slug : slug?.current;
    
    // Construct the direct apply link on our site
    const liveLink = `https://sarkariresultcorner.com/${cleanSlug || ''}`;

    // Premium Caption with professional Hinglish and emojis
    const statusEmoji = postStatus === 'pending' ? '⏳' : '🚀';
    const statusText = postStatus === 'pending' 
      ? 'Coming Soon / Inactive Link (Update Jald Hi Aayega!)' 
      : 'Active / Apply Online Link Live! ✓';

    const message = `${statusEmoji} NEW RECRUITMENT UPDATE LIVE! ${statusEmoji}\n\n` +
      `📌 Title: ${postTitle}\n` +
      `👉 Status: ${statusText}\n\n` +
      `🔗 Official Details & Direct Apply Link:\n` +
      `${liveLink}\n\n` +
      `Sabhi Govt Job Updates sabse pehle paane ke liye hamare page ko Like aur Follow karein! 👍`;

    const imageUrl = post?.imageUrl;

    if (imageUrl) {
      console.log(`[Facebook Auto-Post] Attempting to publish Photo Post to Page ${pageId} with image: ${imageUrl}`);
      // Post image with caption using /photos endpoint
      const fbPhotoUrl = `https://graph.facebook.com/v19.0/${pageId}/photos`;
      const response = await fetch(fbPhotoUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: imageUrl,
          caption: message,
          access_token: accessToken
        })
      });

      const resData = await response.json();
      if (!response.ok) {
        throw new Error(resData.error?.message || 'Unknown error');
      }
      console.log(`[Facebook Auto-Post] Photo post successfully published! ID: ${resData.id || resData.post_id}`);
    } else {
      console.log(`[Facebook Auto-Post] No thumbnail/mainImage found, falling back to standard Link Post.`);
      // Fallback to link post using /feed endpoint
      const fbFeedUrl = `https://graph.facebook.com/v19.0/${pageId}/feed`;
      const response = await fetch(fbFeedUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: message,
          link: liveLink,
          access_token: accessToken
        })
      });

      const resData = await response.json();
      if (!response.ok) {
        throw new Error(resData.error?.message || 'Unknown error');
      }
      console.log(`[Facebook Auto-Post] Link post successfully published! ID: ${resData.id}`);
    }
  } catch (error) {
    console.error('[Facebook Auto-Post] Error posting to Facebook:', error.message || error);
  }
}

async function postToWhatsApp(title, slug, id) {
  const apiUrl = process.env.WHATSAPP_API_URL || 'https://gate.whapi.cloud/messages';
  const token = process.env.WHATSAPP_API_TOKEN;
  const channelId = process.env.WHATSAPP_CHANNEL_ID;

  if (!token || !channelId) {
    console.warn('[WhatsApp Auto-Post] Skipping WhatsApp post: WHATSAPP_API_TOKEN or WHATSAPP_CHANNEL_ID not configured.');
    return;
  }

  if (id && id.startsWith('drafts.')) {
    console.log('[WhatsApp Auto-Post] Skipping WhatsApp post for draft document.');
    return;
  }

  try {
    // Fetch high-res image URL and fresh status from Sanity using writeClient
    const post = await writeClient.fetch(
      `*[_id == $id][0] {
        title,
        status,
        "imageUrl": mainImage.asset->url
      }`,
      { id }
    );

    const postTitle = post?.title || title || 'New Recruitment Update';
    const postStatus = post?.status || 'published';
    const cleanSlug = typeof slug === 'string' ? slug : slug?.current;
    
    // Construct the direct apply link on our site
    const liveLink = `https://sarkariresultcorner.com/${cleanSlug || ''}`;

    // Premium Caption with professional Hinglish and emojis for WhatsApp (using * for bold)
    const statusEmoji = postStatus === 'pending' ? '⏳' : '🚀';
    const statusText = postStatus === 'pending' 
      ? 'Coming Soon / Inactive Link (Update Jald Hi Aayega!)' 
      : 'Active / Apply Online Link Live! ✓';

    const message = `${statusEmoji} *NEW RECRUITMENT UPDATE LIVE!* ${statusEmoji}\n\n` +
      `📌 *Title:* ${postTitle}\n` +
      `👉 *Status:* ${statusText}\n\n` +
      `🔗 *Official Details & Direct Apply Link:*\n` +
      `${liveLink}\n\n` +
      `Sabhi Govt Job Updates sabse pehle paane ke liye hamare channel ko Join karein! 📣`;

    const imageUrl = post?.imageUrl;

    // Detect if we are using Whapi.cloud endpoint by checking URL or default
    const isWhapi = apiUrl.includes('whapi.cloud') || !process.env.WHATSAPP_API_URL;
    
    if (isWhapi) {
      // Whapi.cloud endpoint structures
      let whapiEndpoint = `${apiUrl}/text`;
      let payload = {
        to: channelId.includes('@newsletter') ? channelId : `${channelId}@newsletter`,
        body: message
      };

      if (imageUrl) {
        whapiEndpoint = `${apiUrl}/image`;
        payload = {
          to: channelId.includes('@newsletter') ? channelId : `${channelId}@newsletter`,
          media: imageUrl,
          caption: message
        };
      }

      console.log(`[WhatsApp Auto-Post] Sending to Whapi: ${whapiEndpoint}`);
      const response = await fetch(whapiEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      const resData = await response.json();
      if (!response.ok) {
        throw new Error(resData.error?.message || JSON.stringify(resData) || 'Whapi request failed');
      }
      console.log(`[WhatsApp Auto-Post] Successfully posted to WhatsApp Channel via Whapi! ID: ${resData.message?.id || resData.id || 'N/A'}`);
    } else {
      // Generic/custom gateway endpoint: POST to custom URL
      console.log(`[WhatsApp Auto-Post] Sending to Custom Gateway: ${apiUrl}`);
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          channel_id: channelId,
          message: message,
          image: imageUrl
        })
      });

      const resData = await response.json();
      if (!response.ok) {
        throw new Error(JSON.stringify(resData) || 'Custom gateway request failed');
      }
      console.log(`[WhatsApp Auto-Post] Successfully posted to WhatsApp Channel via Custom Gateway!`);
    }
  } catch (error) {
    console.error('[WhatsApp Auto-Post] Error posting to WhatsApp:', error.message || error);
  }
}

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
          id: cleanSourceSlug, // Stores the clean source slug as ID
          source_slug: dbId     // Stores the main post slug (backend slug)
        });

      if (dbError) {
        console.error('[Sanity Webhook] Supabase sync error:', dbError.message);
      } else {
        console.log(`[Sanity Webhook] Successfully synced sourceLink "${cleanSourceSlug}" for post "${dbId}" to Supabase.`);
      }
    }

    // ⛔ SILENCE RULE: If already notified or automation is active, don't send notifications again
    if (tracking?.telegramNotified || tracking?.facebookPosted || tracking?.whatsappPosted || (tracking?.enabled && tracking?.lastScrapedLinks)) {
       return Response.json({ success: true, message: 'Already notified / active' });
    }

    await sendNotification(`🚀 <b>New Post Live!</b>\n\n<b>Title:</b> ${title || 'Untitled'}\n<b>Status:</b> ${status}`);

    // Auto-post to Facebook Page
    await postToFacebook(title, slug, _id);

    // Auto-post to WhatsApp Channel
    await postToWhatsApp(title, slug, _id);

    // Mark as notified in Sanity to prevent duplicate alerts on future edits
    try {
      await writeClient.patch(_id).set({
        'tracking.telegramNotified': true,
        'tracking.facebookPosted': true,
        'tracking.whatsappPosted': true
      }).commit();
      console.log(`[Sanity Webhook] Successfully marked post ${_id} as notified in Sanity.`);
    } catch (patchErr) {
      console.error(`[Sanity Webhook] Failed to patch notified status in Sanity:`, patchErr.message);
    }
    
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
