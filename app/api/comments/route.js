import dbConnect from '@/lib/db';
import Comment from '@/models/Comment';

export async function GET(request) {
  try {
    await dbConnect();
    const { searchParams } = new URL(request.url);
    const slug = searchParams.get('slug');

    if (!slug) {
      return Response.json({ success: false, error: 'Slug parameter is required' }, { status: 400 });
    }

    const comments = await Comment.find({ slug }).sort({ createdAt: 1 });
    return Response.json({ success: true, comments });

  } catch (error) {
    console.error('[Comments API GET] Error:', error.message);
    return Response.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    await dbConnect();
    const body = await request.json();
    const { slug, userName, userMobile, text, isVerified } = body;

    if (!slug || !userName || !text) {
      return Response.json({ success: false, error: 'Slug, name, and comment text are required' }, { status: 400 });
    }

    const newComment = await Comment.create({
      slug,
      userName: userName.trim(),
      userMobile: userMobile ? userMobile.trim() : '',
      text: text.trim(),
      isVerified: !!isVerified
    });

    return Response.json({ success: true, comment: newComment });

  } catch (error) {
    console.error('[Comments API POST] Error:', error.message);
    return Response.json({ success: false, error: error.message }, { status: 500 });
  }
}
