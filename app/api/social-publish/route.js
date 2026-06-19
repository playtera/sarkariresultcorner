import { google } from 'googleapis';
import { Readable } from 'stream';
import { supabaseAdmin } from '@/lib/supabase';


async function uploadToYouTube(videoBuffer, fileName, fileType, ytMetadata, scheduledTime) {
  const clientId = process.env.YOUTUBE_CLIENT_ID;
  const clientSecret = process.env.YOUTUBE_CLIENT_SECRET;
  const refreshToken = process.env.YOUTUBE_REFRESH_TOKEN;

  if (!clientId || !clientSecret || !refreshToken) {
    return { success: false, error: 'YouTube API credentials are not fully configured in environment variables.' };
  }

  try {
    const oauth2Client = new google.auth.OAuth2(
      clientId,
      clientSecret,
      'https://developers.google.com/oauthplayground'
    );
    
    oauth2Client.setCredentials({
      refresh_token: refreshToken
    });
    
    const youtube = google.youtube({
      version: 'v3',
      auth: oauth2Client
    });
    
    // Convert buffer to readable stream for chunked upload
    const videoStream = new Readable();
    videoStream.push(videoBuffer);
    videoStream.push(null);
    
    console.log(`[YouTube Uploader] Initiating upload for file: ${fileName} (${videoBuffer.length} bytes)...`);
    
    // Build status object depending on scheduling
    const status = {
      selfDeclaredMadeForKids: false
    };
    
    if (scheduledTime) {
      status.privacyStatus = 'private';
      status.publishAt = scheduledTime; // ISO-8601 string format
      console.log(`[YouTube Uploader] Video is scheduled to publish at: ${scheduledTime}`);
    } else {
      status.privacyStatus = 'public';
    }

    const res = await youtube.videos.insert({
      part: 'snippet,status',
      requestBody: {
        snippet: {
          title: ytMetadata.title || 'Sarkari Job Recruitment Update',
          description: ytMetadata.description || 'Nayi vacancy ki complete details video me dekhein. Official details, timeline aur apply links hamari site par available hain!',
          tags: ytMetadata.tags || ['sarkarijob', 'jobrecruitment', 'onlineform'],
          categoryId: '27' // Education category
        },
        status: status
      },
      media: {
        body: videoStream,
        mimeType: fileType || 'video/mp4'
      }
    });
    
    console.log(`[YouTube Uploader] Video uploaded successfully! Video ID: ${res.data.id}`);
    return {
      success: true,
      id: res.data.id,
      link: `https://youtube.com/watch?v=${res.data.id}`
    };
  } catch (err) {
    console.error(`[YouTube Uploader] Error:`, err.message || err);
    return { success: false, error: err.message || 'Unknown error occurred during YouTube upload.' };
  }
}

async function getPageAccessToken(token, pId) {
  try {
    const url = `https://graph.facebook.com/v19.0/me/accounts?access_token=${token}`;
    const res = await fetch(url);
    if (!res.ok) {
      return token; // If already a page token, this fails and we return it directly
    }
    const data = await res.json();
    if (data.data && Array.isArray(data.data)) {
      const pageAccount = data.data.find(acc => acc.id === pId);
      if (pageAccount && pageAccount.access_token) {
        console.log(`[Facebook Access Token] Successfully resolved Page Access Token from User Access Token.`);
        return pageAccount.access_token;
      }
    }
    return token;
  } catch (err) {
    console.error(`[Facebook Access Token] Error resolving page token:`, err.message || err);
    return token;
  }
}

async function uploadToFacebookReel(videoBuffer, fileName, fileType, fbMetadata) {
  const pageId = process.env.FACEBOOK_PAGE_ID;
  const configuredToken = process.env.FACEBOOK_PAGE_ACCESS_TOKEN;

  if (!pageId || !configuredToken) {
    return { success: false, error: 'Facebook Page ID or Page Access Token is not configured in environment variables.' };
  }

  try {
    // Dynamically resolve correct Page Access Token in case configuredToken is a User Access Token
    const accessToken = await getPageAccessToken(configuredToken, pageId);

    console.log(`[Facebook Reels Uploader] Step 1: Initializing Reels upload session for Page ${pageId}...`);
    const initUrl = `https://graph.facebook.com/v19.0/${pageId}/video_reels`;
    const initRes = await fetch(initUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        access_token: accessToken,
        upload_phase: 'start'
      })
    });
    
    const initData = await initRes.json();
    
    if (!initRes.ok) {
      throw new Error(initData.error?.message || 'Failed to initialize Facebook Reel upload session.');
    }
    
    const videoId = initData.video_id;
    const uploadUrl = initData.upload_url;
    console.log(`[Facebook Reels Uploader] Session initialized. Video ID: ${videoId}`);

    console.log(`[Facebook Reels Uploader] Step 2: Uploading video binary data (${(videoBuffer.length / (1024 * 1024)).toFixed(2)} MB)...`);
    const uploadRes = await fetch(uploadUrl, {
      method: 'POST',
      headers: {
        'Authorization': `OAuth ${accessToken}`,
        'Content-Type': 'application/octet-stream',
        'offset': '0',
        'file_size': videoBuffer.length.toString(),
        'Content-Length': videoBuffer.length.toString()
      },
      body: videoBuffer
    });
    
    const uploadData = await uploadRes.json();
    
    if (!uploadRes.ok) {
      throw new Error(uploadData.error?.message || 'Failed to upload video binary to Facebook Reels.');
    }
    
    console.log(`[Facebook Reels Uploader] Binary upload completed successfully.`);

    console.log(`[Facebook Reels Uploader] Step 3: Finalizing and publishing Reel...`);
    const publishUrl = `https://graph.facebook.com/v19.0/${pageId}/video_reels`;
    const publishRes = await fetch(publishUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        access_token: accessToken,
        upload_phase: 'finish',
        video_state: 'PUBLISHED',
        video_id: videoId,
        title: fbMetadata.title || 'Recruitment Update',
        description: fbMetadata.description || 'Apply online now! Check complete details on our portal.'
      })
    });
    
    const publishData = await publishRes.json();
    
    if (!publishRes.ok) {
      throw new Error(publishData.error?.message || 'Failed to finalize Facebook Reel publishing.');
    }
    
    console.log(`[Facebook Reels Uploader] Reel published successfully!`);
    return {
      success: true,
      id: videoId,
      link: `https://facebook.com/watch/?v=${videoId}`
    };
  } catch (err) {
    console.error(`[Facebook Reels Uploader] Error:`, err.message || err);
    return { success: false, error: err.message || 'Unknown error occurred during Facebook Reels upload.' };
  }
}


async function uploadToInstagramReel(videoBuffer, fileName, fileType, igMetadata, existingPublicUrl = null) {
  const pageId = process.env.FACEBOOK_PAGE_ID;
  const configuredToken = process.env.FACEBOOK_PAGE_ACCESS_TOKEN;

  if (!pageId || !configuredToken) {
    return { success: false, error: 'Facebook Page ID or Page Access Token is not configured.' };
  }

  let tempFilepath = null;

  try {
    const accessToken = await getPageAccessToken(configuredToken, pageId);
    
    // Step 0: Resolve Instagram Business Account ID dynamically
    console.log(`[Instagram Reels Uploader] Querying linked Instagram Account for Page ${pageId}...`);
    const pageDetailsUrl = `https://graph.facebook.com/v19.0/${pageId}?fields=instagram_business_account&access_token=${accessToken}`;
    const pageDetailsRes = await fetch(pageDetailsUrl);
    const pageDetails = await pageDetailsRes.json();
    
    const igUserId = pageDetails?.instagram_business_account?.id;
    if (!igUserId) {
      throw new Error('No linked Instagram Business Account found for this Facebook Page.');
    }
    console.log(`[Instagram Reels Uploader] Found Instagram Business ID: ${igUserId}`);

    let publicUrl = existingPublicUrl;

    if (!publicUrl) {
      // Step 1: Upload video to Supabase Storage temporarily to get public URL
      tempFilepath = `temp-reels-${Date.now()}-${Math.random().toString(36).substring(2, 7)}.mp4`;
      console.log(`[Instagram Reels Uploader] Uploading temporary video to Supabase bucket 'temp-video-shares' as '${tempFilepath}'...`);
      const { error: uploadError } = await supabaseAdmin.storage
        .from('temp-video-shares')
        .upload(tempFilepath, videoBuffer, {
          contentType: fileType || 'video/mp4',
          upsert: true
        });

      if (uploadError) {
        throw new Error(`Supabase video upload failed: ${uploadError.message}`);
      }

      const { data: urlData } = supabaseAdmin.storage
        .from('temp-video-shares')
        .getPublicUrl(tempFilepath);
      publicUrl = urlData.publicUrl;
      console.log(`[Instagram Reels Uploader] Video uploaded to Supabase. Public URL: ${publicUrl}`);
    } else {
      console.log(`[Instagram Reels Uploader] Using existing public URL: ${publicUrl}`);
    }

    // Step 2: Create Container using video_url
    console.log(`[Instagram Reels Uploader] Step 2: Creating Reels container via Graph API...`);
    const initUrl = `https://graph.facebook.com/v19.0/${igUserId}/media`;
    const initParams = {
      access_token: accessToken,
      media_type: 'REELS',
      video_url: publicUrl,
      caption: igMetadata.description || igMetadata.caption || 'New Recruitment Update! Check details.'
    };

    if (igMetadata.collaborators && Array.isArray(igMetadata.collaborators) && igMetadata.collaborators.length > 0) {
      initParams.collaborators = JSON.stringify(igMetadata.collaborators);
      console.log(`[Instagram Reels Uploader] Inviting collaborators: ${initParams.collaborators}`);
    }

    const params = new URLSearchParams(initParams);

    const initRes = await fetch(`${initUrl}?${params.toString()}`, {
      method: 'POST'
    });
    
    const initData = await initRes.json();
    if (!initRes.ok) {
      throw new Error(initData.error?.message || 'Failed to initialize Instagram Reels container.');
    }
    
    const containerId = initData.id;
    console.log(`[Instagram Reels Uploader] Container created. ID: ${containerId}`);

    // Step 3: Polling for Container status until FINISHED
    console.log(`[Instagram Reels Uploader] Step 3: Polling status for Container ${containerId}...`);
    const statusUrl = `https://graph.facebook.com/v19.0/${containerId}?fields=status_code&access_token=${accessToken}`;
    let isFinished = false;
    let attempts = 0;
    
    while (!isFinished && attempts < 30) {
      attempts++;
      console.log(`[Instagram Reels Uploader] Polling attempt ${attempts}...`);
      await new Promise(resolve => setTimeout(resolve, 5000)); // Wait 5 seconds
      
      const statusRes = await fetch(statusUrl);
      const statusData = await statusRes.json();
      
      if (statusData.status_code === 'FINISHED') {
        isFinished = true;
        console.log(`[Instagram Reels Uploader] Container processing status: FINISHED`);
      } else if (statusData.status_code === 'ERROR') {
        throw new Error(statusData.status_code_reason || 'Instagram video processing failed.');
      }
    }
    
    if (!isFinished) {
      throw new Error('Video processing on Instagram servers timed out.');
    }

    // Step 4: Publish Reel with retry logic for transient errors
    console.log(`[Instagram Reels Uploader] Step 4: Publishing Reel with retry logic...`);
    const publishUrl = `https://graph.facebook.com/v19.0/${igUserId}/media_publish`;
    let publishData = null;
    let publishSuccess = false;
    let publishAttempts = 0;
    
    while (!publishSuccess && publishAttempts < 4) {
      publishAttempts++;
      console.log(`[Instagram Reels Uploader] Publishing attempt ${publishAttempts}...`);
      const publishRes = await fetch(publishUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          access_token: accessToken,
          creation_id: containerId
        })
      });
      
      publishData = await publishRes.json();
      
      if (publishRes.ok && publishData.id) {
        publishSuccess = true;
        console.log(`[Instagram Reels Uploader] Instagram Reel published successfully! Reel ID: ${publishData.id}`);
      } else {
        const errCode = publishData.error?.code;
        const errType = publishData.error?.type;
        const errMsg = publishData.error?.message;
        console.log(`[Instagram Reels Uploader] Publish failed with code ${errCode} (${errType}): ${errMsg}`);
        
        if (errMsg && (errMsg.includes("already been published") || errMsg.includes("Already Published"))) {
          console.log("[Instagram Reels Uploader] Reel was already successfully published despite the error!");
          publishSuccess = true;
          publishData = { id: containerId }; // Fallback container ID if exact post ID is missing
        } else if (publishData.error?.is_transient || errCode === 2 || errCode === 2207001) {
          console.log("[Instagram Reels Uploader] Transient error. Waiting 10 seconds before retrying...");
          await new Promise(resolve => setTimeout(resolve, 10000));
        } else {
          console.log("[Instagram Reels Uploader] Non-retriable error encountered. Aborting publish retries.");
          break;
        }
      }
    }

    if (!publishSuccess) {
      throw new Error(publishData?.error?.message || 'Failed to publish media to Instagram after multiple attempts.');
    }
    
    return {
      success: true,
      id: publishData.id,
      link: `https://instagram.com/reel/${publishData.id}`
    };
  } catch (err) {
    console.error(`[Instagram Reels Uploader] Error:`, err.message || err);
    return { success: false, error: err.message || 'Unknown error occurred during Instagram Reels upload.' };
  } finally {
    if (tempFilepath) {
      try {
        console.log(`[Instagram Reels Uploader] Cleaning up temporary file from Supabase storage: ${tempFilepath}...`);
        await supabaseAdmin.storage
          .from('temp-video-shares')
          .remove([tempFilepath]);
        console.log(`[Instagram Reels Uploader] Cleaned up temporary file successfully.`);
      } catch (cleanupErr) {
        console.error(`[Instagram Reels Uploader] Failed to delete temporary storage file:`, cleanupErr.message || cleanupErr);
      }
    }
  }
}

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const fileName = searchParams.get('fileName') || 'video.mp4';
    
    // Generate a unique path for the video
    const tempFilepath = `temp-reels-${Date.now()}-${Math.random().toString(36).substring(2, 7)}.mp4`;
    
    console.log(`[Social Publish API] Generating signed upload URL for: ${tempFilepath}...`);
    
    const { data, error } = await supabaseAdmin.storage
      .from('temp-video-shares')
      .createSignedUploadUrl(tempFilepath);
      
    if (error) {
      console.error('[Social Publish API] Error generating signed upload URL:', error);
      return Response.json({ success: false, error: error.message }, { status: 500 });
    }
    
    return Response.json({
      success: true,
      signedUrl: data.signedUrl,
      token: data.token,
      path: data.path,
      filepath: tempFilepath
    });
  } catch (err) {
    console.error('[Social Publish API] GET Handler Error:', err.message || err);
    return Response.json({ success: false, error: err.message || 'Internal server error.' }, { status: 500 });
  }
}

export async function POST(req) {
  let uploadedPathToDelete = null;
  try {
    const formData = await req.formData();
    const video = formData.get('video');
    const videoPath = formData.get('videoPath');
    const metadataStr = formData.get('metadata');
    const slug = formData.get('slug');
    const scheduledTime = formData.get('scheduledTime'); // Read scheduledTime parameter if present
    
    const metadata = JSON.parse(metadataStr || '{}');
    
    let buffer;
    let fileType = 'video/mp4';
    let fileName = 'video.mp4';
    let publicUrl = null;

    if (videoPath) {
      console.log(`[Social Publish API] Processing videoPath from storage: ${videoPath}`);
      uploadedPathToDelete = videoPath;
      
      const { data, error } = await supabaseAdmin.storage
        .from('temp-video-shares')
        .download(videoPath);
        
      if (error) {
        throw new Error(`Failed to download video from Supabase storage: ${error.message}`);
      }
      
      const arrayBuffer = await data.arrayBuffer();
      buffer = Buffer.from(arrayBuffer);
      fileType = data.type || 'video/mp4';
      fileName = videoPath.split('/').pop() || 'video.mp4';

      const { data: urlData } = supabaseAdmin.storage
        .from('temp-video-shares')
        .getPublicUrl(videoPath);
      publicUrl = urlData.publicUrl;
      console.log(`[Social Publish API] Resolved public URL: ${publicUrl}`);
    } else if (video) {
      console.log(`[Social Publish API] Video upload received via request body. Size: ${(video.size / (1024 * 1024)).toFixed(2)} MB`);
      const arrayBuffer = await video.arrayBuffer();
      buffer = Buffer.from(arrayBuffer);
      fileType = video.type;
      fileName = video.name;
    } else {
      return Response.json({ success: false, error: 'No video file or path provided.' }, { status: 400 });
    }
    
    console.log(`[Social Publish API] Video size for processing: ${(buffer.length / (1024 * 1024)).toFixed(2)} MB`);

    // Execute posts in parallel using Promise.allSettled for maximum fault tolerance
    const [ytResult, fbResult, igResult] = await Promise.all([
      uploadToYouTube(buffer, fileName, fileType, metadata.youtube || {}, scheduledTime || null),
      uploadToFacebookReel(buffer, fileName, fileType, metadata.facebook || {}),
      uploadToInstagramReel(buffer, fileName, fileType, metadata.instagram || {}, publicUrl)
    ]);

    let dbUpdated = false;
    let dbErrorMsg = null;

    if (slug && (ytResult.success || fbResult.success || igResult.success)) {
      try {
        const cleanSlug = slug.startsWith('/') ? slug.slice(1) : slug;
        const trimmedSlug = cleanSlug.trim();
        
        // Try to fetch existing share details to merge or just build the updates
        let existing = null;
        try {
          const { data } = await supabaseAdmin
            .from('social_shares')
            .select('*')
            .eq('slug', trimmedSlug)
            .single();
          existing = data;
        } catch (e) {
          // Row might not exist, ignore
        }

        const updateData = {
          slug: trimmedSlug,
          youtube_link: ytResult.success ? ytResult.link : (existing?.youtube_link || null),
          facebook_link: fbResult.success ? fbResult.link : (existing?.facebook_link || null),
          instagram_link: igResult.success ? igResult.link : (existing?.instagram_link || null),
          shared_at: new Date().toISOString()
        };

        const { error: dbError } = await supabaseAdmin
          .from('social_shares')
          .upsert([updateData]);

        if (dbError) {
          console.error('[Social Publish API] Supabase upsert error:', dbError.message);
          dbErrorMsg = dbError.message;
        } else {
          console.log(`[Social Publish API] Logged social share for: ${trimmedSlug}`);
          dbUpdated = true;
        }
      } catch (dbErr) {
        console.error('[Social Publish API] DB log exception:', dbErr.message);
        dbErrorMsg = dbErr.message;
      }
    }

    return Response.json({
      success: true,
      youtube: ytResult,
      facebook: fbResult,
      instagram: igResult,
      dbUpdated,
      dbError: dbErrorMsg
    });
  } catch (err) {
    console.error('[Social Publish API] Handler Error:', err.message || err);
    return Response.json({ success: false, error: err.message || 'Internal server error.' }, { status: 500 });
  } finally {
    if (uploadedPathToDelete) {
      try {
        console.log(`[Social Publish API] Cleaning up uploaded file from storage: ${uploadedPathToDelete}...`);
        await supabaseAdmin.storage
          .from('temp-video-shares')
          .remove([uploadedPathToDelete]);
        console.log(`[Social Publish API] Cleaned up uploaded file successfully.`);
      } catch (cleanupErr) {
        console.error(`[Social Publish API] Failed to delete uploaded storage file:`, cleanupErr.message || cleanupErr);
      }
    }
  }
}
