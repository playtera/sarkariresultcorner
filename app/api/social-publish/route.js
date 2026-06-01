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

async function uploadToFacebookVideo(videoBuffer, fileName, fileType, fbMetadata) {
  const pageId = process.env.FACEBOOK_PAGE_ID;
  const accessToken = process.env.FACEBOOK_PAGE_ACCESS_TOKEN;

  if (!pageId || !accessToken) {
    return { success: false, error: 'Facebook Page ID or Page Access Token is not configured in environment variables.' };
  }

  try {
    const fbUrl = `https://graph.facebook.com/v19.0/${pageId}/videos`;
    
    // Create native form data for Graph API
    const formData = new FormData();
    const fileBlob = new Blob([videoBuffer], { type: fileType || 'video/mp4' });
    
    formData.append('source', fileBlob, fileName || 'video.mp4');
    formData.append('title', fbMetadata.title || 'Recruitment Update');
    formData.append('description', fbMetadata.description || 'Apply online now! Check complete details on our portal.');
    formData.append('access_token', accessToken);
    
    console.log(`[Facebook Uploader] Initiating video upload to Page ${pageId}...`);
    const res = await fetch(fbUrl, {
      method: 'POST',
      body: formData
    });
    
    const resData = await res.json();
    
    if (!res.ok) {
      throw new Error(resData.error?.message || 'Failed to post video to Facebook.');
    }
    
    console.log(`[Facebook Uploader] Video uploaded successfully! Video ID: ${resData.id}`);
    return {
      success: true,
      id: resData.id,
      link: `https://facebook.com/${pageId}/videos/${resData.id}`
    };
  } catch (err) {
    console.error(`[Facebook Uploader] Error:`, err.message || err);
    return { success: false, error: err.message || 'Unknown error occurred during Facebook video upload.' };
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
      uploadToFacebookVideo(buffer, video.name, video.type, metadata.facebook || {})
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
