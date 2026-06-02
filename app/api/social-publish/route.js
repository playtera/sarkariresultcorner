import { google } from 'googleapis';
import { Readable } from 'stream';


async function uploadToYouTube(videoBuffer, fileName, fileType, ytMetadata) {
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
    const res = await youtube.videos.insert({
      part: 'snippet,status',
      requestBody: {
        snippet: {
          title: ytMetadata.title || 'Sarkari Job Recruitment Update',
          description: ytMetadata.description || 'Nayi vacancy ki complete details video me dekhein. Official details, timeline aur apply links hamari site par available hain!',
          tags: ytMetadata.tags || ['sarkarijob', 'jobrecruitment', 'onlineform'],
          categoryId: '27' // Education category
        },
        status: {
          privacyStatus: 'public',
          selfDeclaredMadeForKids: false
        }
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
        'file_size': videoBuffer.length.toString()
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

export async function POST(req) {
  try {
    const formData = await req.formData();
    const video = formData.get('video');
    const metadataStr = formData.get('metadata');
    
    if (!video) {
      return Response.json({ success: false, error: 'No video file provided.' }, { status: 400 });
    }
    
    const metadata = JSON.parse(metadataStr || '{}');
    
    // Extract file bytes
    const arrayBuffer = await video.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    
    console.log(`[Social Publish API] Video upload received. Size: ${(buffer.length / (1024 * 1024)).toFixed(2)} MB`);

    // Execute posts in parallel using Promise.allSettled for maximum fault tolerance
    const [ytResult, fbResult] = await Promise.all([
      uploadToYouTube(buffer, video.name, video.type, metadata.youtube || {}),
      uploadToFacebookReel(buffer, video.name, video.type, metadata.facebook || {})
    ]);

    return Response.json({
      success: true,
      youtube: ytResult,
      facebook: fbResult
    });
  } catch (err) {
    console.error('[Social Publish API] Handler Error:', err.message || err);
    return Response.json({ success: false, error: err.message || 'Internal server error.' }, { status: 500 });
  }
}
