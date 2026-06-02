import { supabase, supabaseAdmin } from '@/lib/supabase';
import { sendNotificationWithButtons } from '@/lib/scraper-utils';

// Helper to map category to its corresponding Supabase table
function getSupabaseTable(category) {
  if (category === 'admit-card') return 'admit_cards';
  if (category === 'answer-key') return 'answer_keys';
  if (category === 'admission') return 'admissions';
  return 'results';
}

// Helper to check if a date is Today or Yesterday in IST (UTC+5:30)
function getISTDayStatus(dateString) {
  const dateObj = new Date(dateString);
  
  // Convert to IST offset strings
  const options = { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' };
  
  const formatter = new Intl.DateTimeFormat('en-IN', options);
  const [{ value: d1 }, , { value: m1 }, , { value: y1 }] = formatter.formatToParts(new Date());
  const [{ value: d2 }, , { value: m2 }, , { value: y2 }] = formatter.formatToParts(dateObj);
  
  const todayStr = `${y1}-${m1}-${d1}`;
  const itemStr = `${y2}-${m2}-${d2}`;
  
  // Calculate Yesterday in IST
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const [{ value: dy }, , { value: my }, , { value: yy }] = formatter.formatToParts(yesterday);
  const yesterdayStr = `${yy}-${my}-${dy}`;
  
  if (itemStr === todayStr) return 'today';
  if (itemStr === yesterdayStr) return 'yesterday';
  return 'older';
}

// Format date into human-readable Indian date string, e.g. "28 May 2026"
function formatISTDate(dateString) {
  const dateObj = new Date(dateString);
  return dateObj.toLocaleDateString('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
}

export async function GET(request) {
  try {
    const url = new URL(request.url);
    const linkParam = url.searchParams.get('link');
    const category = url.searchParams.get('category') || 'result';
    const targetTable = getSupabaseTable(category);

    if (linkParam) {
      const { data, error } = await supabaseAdmin
        .from(targetTable)
        .select('*')
        .eq('link', linkParam.trim());

      if (error) {
        console.error(`[API GET ${targetTable} Link Check] Supabase Error:`, error);
        throw error;
      }
      return Response.json({
        success: true,
        exists: data && data.length > 0,
        result: data && data.length > 0 ? data[0] : null
      });
    }

    // Fetch all records sorted by release date descending
    const { data: results, error } = await supabaseAdmin
      .from(targetTable)
      .select('*')
      .order('date', { ascending: false });

    if (error) {
      console.error(`[API GET ${targetTable}] Supabase Error:`, error);
      throw error;
    }

    const todayISTString = new Date().toLocaleDateString('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: 'numeric',
      month: 'long'
    });

    // Grouping
    const grouped = {
      today: [],
      yesterday: [],
      older: {} // keyed by formatted date
    };
    
    const upcoming = [];
    let todayCount = 0;
    let sscCount = 0;
    let rrbCount = 0;

    (results || []).forEach(item => {
      // Parse dates safely
      const formattedTime = new Date(item.date).toLocaleTimeString('en-US', {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      });
      
      const enrichedItem = {
        ...item,
        formattedTime,
        formattedDate: formatISTDate(item.date)
      };

      if (item.is_upcoming) {
        upcoming.push(enrichedItem);
        return;
      }

      const status = getISTDayStatus(item.date);
      
      if (status === 'today') {
        grouped.today.push(enrichedItem);
        todayCount++;
        if (item.department === 'ssc') sscCount++;
        if (item.department === 'rrb') rrbCount++;
      } else if (status === 'yesterday') {
        grouped.yesterday.push(enrichedItem);
      } else {
        const dateKey = formatISTDate(item.date);
        if (!grouped.older[dateKey]) {
          grouped.older[dateKey] = [];
        }
        grouped.older[dateKey].push(enrichedItem);
      }
    });

    // Dynamic Intro Box Generation (100 words text block)
    let introBoxText = '';
    const deptStr = sscCount > 0 && rrbCount > 0 ? 'SSC aur Railway' : sscCount > 0 ? 'SSC' : rrbCount > 0 ? 'Railway' : '';
    
    if (category === 'admit-card') {
      if (todayCount > 0) {
        const highlightText = deptStr ? `jisme ${deptStr} ke important call letters include hain` : 'various government recruitment departments ke';
        introBoxText = `Aaj ${todayISTString} 2026 ko SarkariResultCorner.com par total ${todayCount} new exam admit cards aur call letters release ho chuke hain, ${highlightText}. Candidate niche diye gaye live card lists me apne region/zone wise hall ticket direct buttons par click karke secure download kar sakte hain. Last Date ke paas server slow ho jata hai, isliye pehle hi print kar lein aur notification verify kar lein.`;
      } else {
        introBoxText = `Aaj ${todayISTString} 2026 ko abhi tak koi naya exam hall ticket / call letter announce nahi kiya gaya hai, lekin SSC aur RRB ke important selection tests ke updates expected hain. Candidates niche diye gaye group wise dates sections me pehle se declared active admit cards check aur download kar sakte hain, jahan direct regional download link aur hall ticket active hain.`;
      }
    } else if (category === 'answer-key') {
      if (todayCount > 0) {
        const highlightText = deptStr ? `jisme ${deptStr} ke response sheets updates hain` : 'various exams ke response sheets';
        introBoxText = `Aaj ${todayISTString} 2026 ko SarkariResultCorner.com par total ${todayCount} new exam official answer keys aur response sheets publish ho chuki hain, ${highlightText}. Apne scorecard assessment aur correct answers checking ke liye candidate niche diye gaye live answer key links par direct click karke objection file aur answers sheets verify kar sakte hain.`;
      } else {
        introBoxText = `Aaj ${todayISTString} 2026 ko koi naya exam answer key ya response sheet update nahi hua hai. Candidate niche chronological order me pichle days ke declared active answer keys and exam sheets checking list check kar sakte hain, jahan answer objection and direct pdf link active hain.`;
      }
    } else if (category === 'admission') {
      if (todayCount > 0) {
        const highlightText = deptStr ? `jisme ${deptStr} counseling ke details shamil hain` : 'various universities aur colleges ke';
        introBoxText = `Aaj ${todayISTString} 2026 ko SarkariResultCorner.com par total ${todayCount} new university entrance exams, application forms, counseling schedules aur admission updates release ho chuke hain, ${highlightText}. Candidate niche live admission list me direct buttons par click karke portal links aur lists verify kar sakte hain.`;
      } else {
        introBoxText = `Aaj ${todayISTString} 2026 ko abhi tak koi naya admission portal update announce nahi kiya gaya hai. Candidate niche active admission entries verify kar sakte hain jahan engineering, medical aur state university admissions and direct admission portals active hain.`;
      }
    } else {
      // Default (Result)
      if (todayCount > 0) {
        const dStr = deptStr ? `${deptStr} ke key results` : 'various departments ke results';
        introBoxText = `Aaj ${todayISTString} 2026 ko SarkariResultCorner.com par total ${todayCount} new results out ho chuke hain, jisme ${dStr} declare kiye gaye hain. Sabhi candidates niche diye gaye live result list me apne exam ka name search karke direct blue links ya zone badges par click kar sakte hain. score verification aur cut-off checking ke liye official PDF link active ho chuke hain.`;
      } else {
        introBoxText = `Aaj ${todayISTString} 2026 ko abhi tak koi naya result declare nahi hua hai, lekin SSC aur Railway ke scorecards aur final merit lists expected hain. Candidates niche chronological date sections me pichle dinon ke declared results active direct link ke sath updates verify kar sakte hain.`;
      }
    }

    return Response.json({
      success: true,
      todayCount,
      introBoxText,
      lastUpdated: results && results.length > 0 ? new Date(results[0].created_at).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }) : new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
      grouped,
      upcoming
    });

  } catch (err) {
    console.error('[API GET Results] Route Error:', err.message);
    return Response.json({ success: false, error: err.message }, { status: 500 });
  }
}



export async function POST(request) {
  try {
    const body = await request.json();
    const { title, link, isUpcoming, date, links, category } = body;

    if (!title || !link) {
      return Response.json({ success: false, error: 'Title and link are required' }, { status: 400 });
    }

    const targetTable = getSupabaseTable(category || 'result');

    // Infer department from title
    const t = title.toLowerCase();
    let department = 'other';
    if (t.includes('ssc') || t.includes('staff selection')) {
      department = 'ssc';
    } else if (t.includes('rrb') || t.includes('railway')) {
      department = 'rrb';
    }

    const trimmedLink = link.trim();
    const newResult = {
      id: trimmedLink, // Set id strictly equal to the URL link!
      title: title.trim(),
      link: trimmedLink,
      is_upcoming: !!isUpcoming,
      department,
      links: Array.isArray(links) ? links : [], // Save the JSONB links array directly!
      date: date ? new Date(date).toISOString() : new Date().toISOString()
    };

    // Check if record with this link already exists
    const { data: existing, error: checkError } = await supabaseAdmin
      .from(targetTable)
      .select('*')
      .eq('link', trimmedLink);

    if (checkError) {
      console.error(`[API POST ${targetTable}] Supabase Check Error:`, checkError);
      return Response.json({ success: false, error: checkError.message }, { status: 500 });
    }

    let resultData;
    if (existing && existing.length > 0) {
      // Update existing record
      const { data: updateData, error: updateError } = await supabaseAdmin
        .from(targetTable)
        .update(newResult)
        .eq('link', trimmedLink)
        .select();

      if (updateError) {
        console.error(`[API POST ${targetTable}] Supabase Update Error:`, updateError);
        return Response.json({ success: false, error: updateError.message }, { status: 500 });
      }
      resultData = updateData[0];
    } else {
      // Insert new record
      const { data: insertData, error: insertError } = await supabaseAdmin
        .from(targetTable)
        .insert([newResult])
        .select();

      if (insertError) {
        console.error(`[API POST ${targetTable}] Supabase Insertion Error:`, insertError);
        return Response.json({ success: false, error: insertError.message }, { status: 500 });
      }
      resultData = insertData[0];
    }

    // Send Telegram Notification with single search query button
    try {
      // 1. Resolve Category Paths and Button Text
      let catPath = '/sarkari-result-2026';
      let btnText = '👉 Check Result Here 👈';
      
      const cat = (category || '').toLowerCase().trim();
      if (cat === 'admit-card') {
        catPath = '/admit-cards';
        btnText = '👉 Download Admit Card 👈';
      } else if (cat === 'answer-key') {
        catPath = '/answer-key';
        btnText = '👉 Check Answer Key 👈';
      } else if (cat === 'admission') {
        catPath = '/admission';
        btnText = '👉 Admission Details 👈';
      }
      
      // 2. Resolve hostname origin (e.g. localhost testing vs production)
      let origin = 'https://sarkariresultcorner.com';
      try {
        const host = request.headers.get('host');
        if (host && (host.includes('localhost') || host.includes('127.0.0.1'))) {
          origin = `http://${host}`;
        }
      } catch (err) {
        // Fallback to production
      }
      
      // 3. Build dynamic button target URL
      const encodedTitle = encodeURIComponent(title.trim());
      const searchUrl = `${origin}${catPath}?s=${encodedTitle}`;
      
      const message = `🔔 <b>${title.trim()}</b>`;
      const buttons = [{ text: btnText, url: searchUrl }];
      
      // Trigger Telegram notification asynchronously
      sendNotificationWithButtons(message, buttons).catch(tgErr => {
        console.error('[API POST Results] Telegram send error:', tgErr.message);
      });
    } catch (tgEx) {
      console.error('[API POST Results] Telegram trigger exception:', tgEx.message);
    }

    return Response.json({ success: true, result: resultData });

  } catch (err) {
    console.error('[API POST Results] Route Error:', err.message);
    return Response.json({ success: false, error: err.message }, { status: 500 });
  }
}
