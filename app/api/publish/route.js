import { supabaseAdmin } from '@/lib/supabase';

export async function GET(request) {
  try {
    const url = new URL(request.url);
    const slug = url.searchParams.get('slug');

    if (slug) {
      const cleanSlug = slug.startsWith('/') ? slug.slice(1) : slug;
      const trimmedSlug = cleanSlug.trim();
      
      // Check in posts tracking table first
      const { data, error } = await supabaseAdmin
        .from('posts')
        .select('*')
        .eq('slug', trimmedSlug)
        .single();

      if (error && error.code !== 'PGRST116' && error.code !== '42P01') {
        console.error(`[API GET posts] Supabase Error:`, error);
        return Response.json({ success: false, error: error.message }, { status: 500 });
      }

      // Also query social shares
      let socialShare = null;
      try {
        const { data: shareData } = await supabaseAdmin
          .from('social_shares')
          .select('*')
          .eq('slug', trimmedSlug)
          .single();
        socialShare = shareData;
      } catch (err) {
        // Safe fallback if table doesn't exist
      }

      if (data) {
        return Response.json({ success: true, exists: true, post: data, socialShare });
      }

      // Fallback: check standard tables
      const fullUrl = `https://sarkariresult.com.cm/${trimmedSlug}`;
      const [res, admit, ans, adm] = await Promise.all([
        supabaseAdmin.from('results').select('link').eq('link', fullUrl),
        supabaseAdmin.from('admit_cards').select('link').eq('link', fullUrl),
        supabaseAdmin.from('answer_keys').select('link').eq('link', fullUrl),
        supabaseAdmin.from('admissions').select('link').eq('link', fullUrl)
      ]);

      const exists = (res.data && res.data.length > 0) || 
                     (admit.data && admit.data.length > 0) || 
                     (ans.data && ans.data.length > 0) ||
                     (adm.data && adm.data.length > 0);

      return Response.json({
        success: true,
        exists: exists,
        post: exists ? { slug: trimmedSlug, published: true } : null,
        socialShare
      });
    }

    // Helper function to safely fetch from posts table even if it doesn't exist yet
    const fetchPostsSafely = async () => {
      try {
        const { data, error } = await supabaseAdmin.from('posts').select('slug, published, category');
        if (error) return [];
        return data || [];
      } catch (err) {
        return [];
      }
    };

    // Helper function to safely fetch from post_source_links table even if it doesn't exist yet
    const fetchSourceLinksSafely = async () => {
      try {
        const { data, error } = await supabaseAdmin.from('post_source_links').select('id, source_slug');
        if (error) return [];
        return data || [];
      } catch (err) {
        return [];
      }
    };

    // Helper function to safely fetch from social_shares table even if it doesn't exist yet
    const fetchSocialSharesSafely = async () => {
      try {
        const { data, error } = await supabaseAdmin.from('social_shares').select('*');
        if (error) return [];
        return data || [];
      } catch (err) {
        return [];
      }
    };

    // Fetch from all production tables in parallel server-side (RLS bypassed safely)
    const [resultsRes, admitCardsRes, answerKeysRes, admissionsRes, postsData, sourceLinksData, socialSharesData] = await Promise.all([
      supabaseAdmin.from('results').select('link'),
      supabaseAdmin.from('admit_cards').select('link'),
      supabaseAdmin.from('answer_keys').select('link'),
      supabaseAdmin.from('admissions').select('link'),
      fetchPostsSafely(),
      fetchSourceLinksSafely(),
      fetchSocialSharesSafely()
    ]);

    const publishedSlugs = new Set();
    const admitCardSlugs = new Set();
    const answerKeySlugs = new Set();
    const resultSlugs = new Set();
    const admissionSlugs = new Set();
    const postSlugs = new Set();

    const processLinks = (rows, categorySet) => {
      if (!rows) return;
      rows.forEach(item => {
        if (item.link) {
          const clean = item.link.replace('https://sarkariresult.com.cm/', '').replace(/^\//, '').trim();
          if (clean) {
            categorySet.add(clean);
            publishedSlugs.add(clean);
          }
        }
      });
    };

    processLinks(admitCardsRes.data, admitCardSlugs);
    processLinks(answerKeysRes.data, answerKeySlugs);
    processLinks(resultsRes.data, resultSlugs);
    processLinks(admissionsRes.data, admissionSlugs);

    if (Array.isArray(postsData)) {
      postsData.forEach(item => {
        if (item.slug && item.published) {
          const clean = item.slug.replace(/^\//, '').trim();
          if (clean) {
            publishedSlugs.add(clean);
            const cat = (item.category || '').toLowerCase().trim();
            const lowerClean = clean.toLowerCase();
            
            // Try explicit category first
            if (cat.includes('admit') || cat === 'admit_card') {
              admitCardSlugs.add(clean);
            } else if (cat.includes('answer') || cat === 'answer_key') {
              answerKeySlugs.add(clean);
            } else if (cat.includes('result')) {
              resultSlugs.add(clean);
            } else if (cat.includes('admission') || cat === 'admission') {
              admissionSlugs.add(clean);
            } else if (cat.includes('job') || cat === 'post' || cat.includes('latest')) {
              postSlugs.add(clean);
            } else {
              // Fallback to text inference from slug name
              if (lowerClean.includes('admit') || lowerClean.includes('card') || lowerClean.includes('hall') || lowerClean.includes('ticket')) {
                admitCardSlugs.add(clean);
              } else if (lowerClean.includes('answer') || lowerClean.includes('key')) {
                answerKeySlugs.add(clean);
              } else if (lowerClean.includes('result')) {
                resultSlugs.add(clean);
              } else if (lowerClean.includes('admission') || lowerClean.includes('counseling') || lowerClean.includes('josaa') || lowerClean.includes('cuet')) {
                admissionSlugs.add(clean);
              } else {
                postSlugs.add(clean); // Fallback is standard Posts/Jobs!
              }
            }
          }
        }
      });
    }

    if (Array.isArray(sourceLinksData)) {
      sourceLinksData.forEach(item => {
        if (item.id) {
          const clean = item.id.replace(/^\//, '').trim();
          if (clean) {
            publishedSlugs.add(clean);
            // Infer category from slug text
            const lowerClean = clean.toLowerCase();
            if (lowerClean.includes('admit') || lowerClean.includes('card') || lowerClean.includes('hall') || lowerClean.includes('ticket')) {
              admitCardSlugs.add(clean);
            } else if (lowerClean.includes('answer') || lowerClean.includes('key')) {
              answerKeySlugs.add(clean);
            } else if (lowerClean.includes('result')) {
              resultSlugs.add(clean);
            } else if (lowerClean.includes('admission') || lowerClean.includes('counseling') || lowerClean.includes('josaa') || lowerClean.includes('cuet')) {
              admissionSlugs.add(clean);
            } else {
              postSlugs.add(clean); // Default fallback is standard Posts/Jobs
            }
          }
        }
      });
    }

    return Response.json({
      success: true,
      publishedSlugs: Array.from(publishedSlugs),
      admitCardSlugs: Array.from(admitCardSlugs),
      answerKeySlugs: Array.from(answerKeySlugs),
      resultSlugs: Array.from(resultSlugs),
      admissionSlugs: Array.from(admissionSlugs),
      postSlugs: Array.from(postSlugs),
      socialShares: socialSharesData || []
    });

  } catch (err) {
    console.error('[API GET posts] Route Error:', err.message);
    return Response.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { slug, title, category, published, sanity_slug, supabase_id } = body;

    if (!slug || !title) {
      return Response.json({ success: false, error: 'Slug and title are required' }, { status: 400 });
    }

    const cleanSlug = slug.startsWith('/') ? slug.slice(1) : slug;

    const newPost = {
      slug: cleanSlug,
      title: title.trim(),
      category: category || 'job',
      published: published !== undefined ? !!published : true,
      published_at: new Date().toISOString(),
      sanity_slug: sanity_slug || null,
      supabase_id: supabase_id || null
    };

    // Upsert into "posts" table
    const { data, error } = await supabaseAdmin
      .from('posts')
      .upsert([newPost])
      .select();

    if (error) {
      if (error.code === '42P01') {
        return Response.json({
          success: false,
          code: 'TABLE_MISSING',
          error: 'The "posts" table does not exist in Supabase yet. Please run the SQL migration script in your Supabase SQL Editor.'
        }, { status: 404 });
      }
      console.error(`[API POST posts] Supabase Error:`, error);
      return Response.json({ success: false, error: error.message }, { status: 500 });
    }

    return Response.json({ success: true, post: data[0] });

  } catch (err) {
    console.error('[API POST posts] Route Error:', err.message);
    return Response.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const url = new URL(request.url);
    const slug = url.searchParams.get('slug');

    if (!slug) {
      return Response.json({ success: false, error: 'Slug is required' }, { status: 400 });
    }

    const cleanSlug = slug.startsWith('/') ? slug.slice(1) : slug;

    const { error } = await supabaseAdmin
      .from('posts')
      .delete()
      .eq('slug', cleanSlug);

    if (error) {
      console.error(`[API DELETE posts] Supabase Error:`, error);
      return Response.json({ success: false, error: error.message }, { status: 500 });
    }

    return Response.json({ success: true });

  } catch (err) {
    console.error('[API DELETE posts] Route Error:', err.message);
    return Response.json({ success: false, error: err.message }, { status: 500 });
  }
}
