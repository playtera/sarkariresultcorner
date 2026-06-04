import { client } from '../../../lib/sanity/client'
import { getPageMetadata, getPostSchemaData } from '../../../lib/sanity/seo'
import { PortableText } from '@portabletext/react'
import { urlFor } from '../../../lib/sanity/image'
import Image from 'next/image'
import PrintButton from '../../../components/PrintButton'
import * as cheerio from 'cheerio'
import { connection } from 'next/server'
import { notFound } from 'next/navigation'
import JobComments from '@/components/JobComments'

function getExamParamFromTitle(title) {
  const t = title.toLowerCase();
  if (t.includes('chsl')) return 'chsl';
  if (t.includes('cgl')) return 'cgl';
  if (t.includes('constable') || t.includes('gd')) return 'gd';
  if (t.includes('police')) return 'uppolice';
  if (t.includes('railway') || t.includes('ntpc') || t.includes('alp') || t.includes('rrb')) return 'rrb';
  return 'chsl';
}

function CutOffCTABanner({ title }) {
  const examKey = getExamParamFromTitle(title);
  return (
    <div className="card glass hover-glow" style={{
      margin: '20px',
      padding: '25px',
      borderRadius: '16px',
      border: '1px solid rgba(59, 130, 246, 0.3)',
      background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.08), rgba(37, 99, 235, 0.02))',
      display: 'flex',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: '20px'
    }}>
      <div style={{ flex: '1 1 300px', textAlign: 'left' }}>
        <h3 style={{ fontSize: '1.25rem', color: 'white', fontWeight: 800, margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
          🔮 Safe Score & Expected Cut-Off?
        </h3>
        <p style={{ fontSize: '0.9rem', color: 'var(--foreground-muted)', marginTop: '5px', lineHeight: 1.5, margin: 0, textAlign: 'left' }}>
          Apne expected raw marks enter karein aur dynamic shift difficulty normalisation ke sath safe score check karein!
        </p>
      </div>
      <a 
        href={`/sarkari-rank-predictor?exam=${examKey}`}
        className="hover-glow"
        style={{
          padding: '0.85rem 1.75rem',
          borderRadius: '999px',
          background: 'var(--primary)',
          color: 'white',
          fontWeight: 700,
          fontSize: '0.9rem',
          boxShadow: '0 4px 15px rgba(59, 130, 246, 0.3)',
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px'
        }}
      >
        Predict Safe Score Now →
      </a>
    </div>
  );
}



export async function generateMetadata({ params }) {
  const { slug } = await params
  try {
    const metadata = await getPageMetadata(slug)
    if (metadata) return metadata

    // 2. Fetch Scraped Data temporarily disabled for AdSense Review
    const post = null;

    const cleanSlug = slug.replace(/^\/+/, '').replace(/\/+$/, '');
    const titleFromSlug = post?.title || slug.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
    const shareImage = post?.featuredImage || 'https://sarkariresultcorner.com/og-image.jpg';

    return {
      title: `${titleFromSlug} - SarkariResultCorner | Vacancy, Eligibility & Result Details`,
      description: `Sarkari Result Corner: Get latest ${titleFromSlug} updates, vacancy details, eligibility, and direct application links. Verified government job portal 2026.`,
      keywords: `${titleFromSlug}, Sarkari Result, Govt Jobs 2026, ${titleFromSlug} Notification, Eligibility, Exam Date`,
      alternates: {
        canonical: `https://sarkariresultcorner.com/${cleanSlug}`,
      },
      openGraph: {
        title: `${titleFromSlug} - SarkariResultCorner | Vacancy, Eligibility & Result Details`,
        description: `Sarkari Result Corner: Get latest ${titleFromSlug} updates, vacancy details, eligibility, and direct application links.`,
        url: `https://sarkariresultcorner.com/${cleanSlug}`,
        type: 'article',
        siteName: 'SarkariResultCorner',
        images: [{ url: shareImage, width: 1200, height: 630 }],
      },
      twitter: {
        card: 'summary_large_image',
        title: `${titleFromSlug} - SarkariResultCorner | Vacancy, Eligibility & Result Details`,
        description: `Sarkari Result Corner: Get latest ${titleFromSlug} updates, vacancy details, eligibility, and direct application links.`,
        images: [shareImage],
      },
      robots: {
        index: true,
        follow: true,
        googleBot: {
          index: true,
          follow: true,
          'max-image-preview': 'large',
          'max-snippet': -1,
        }
      }
    }
  } catch (e) {
    const cleanSlug = typeof slug === 'string' ? slug.replace(/^\/+/, '').replace(/\/+$/, '') : '';
    return { 
      title: 'Notification Details - SarkariResultCorner | Latest Govt Jobs',
      alternates: {
        canonical: `https://sarkariresultcorner.com/${cleanSlug}`,
      }
    }
  }
}

// Helper to intelligently analyze and tag table content based on word density
function enhanceScrapedHtml(html, inlineLink, allLinks, trendingLinks, mainImageUrl, title) {
  if (!html) return html;
  try {
    const $ = cheerio.load(html, null, false); // Load as fragment

    // Inject centered main image after the first paragraph (if mainImageUrl is provided)
    if (mainImageUrl) {
      const imgHtml = `
        <div class="in-post-thumbnail" style="text-align: center; margin: 25px auto; width: 100%; max-width: 800px; padding: 0 15px;">
          <img 
            src="${mainImageUrl}" 
            alt="${title || 'Post Image'}" 
            style="max-width: 100%; height: auto; border-radius: 12px; border: 1px solid var(--border); box-shadow: var(--shadow-sm); display: inline-block;"
          />
        </div>
      `;
      const firstP = $('p').first();
      if (firstP.length > 0) {
        firstP.after(imgHtml);
      } else {
        $.root().prepend(imgHtml);
      }
    }

    // 0. Convert any scraped <h1> tags to <h2> to avoid multiple H1 tags on the page (SEO Best Practice)
    $('h1').each((_, el) => {
      const $el = $(el);
      const attrs = $el.attr() || {};
      const $h2 = $('<h2></h2>').html($el.html());
      for (const [key, val] of Object.entries(attrs)) {
        $h2.attr(key, val);
      }
      $el.replaceWith($h2);
    });

    // 1. Dynamic Contextual Keyword Linking (AdSense-Safe)
    const keywordMap = [
      { words: ['sarkari result', 'sarakari result', 'sarkariresult', 'sarakariresult'], link: '/' },
      { words: ['latest jobs'], link: '/latest-jobs' },
      { words: ['admit card'], link: '/admit-cards' },
      { words: ['result 2026'], link: '/sarkari-result-2026' }
    ];

    // Only link the very top recruitment boards to keep it clean
    const trendingTerms = ['ssc', 'upsc', 'railway', 'bank', 'navy', 'army'];
    if (allLinks && allLinks.length > 0) {
      trendingTerms.forEach(term => {
        const matchingPost = allLinks.find(p => p.title.toLowerCase().includes(term));
        if (matchingPost) keywordMap.push({ words: [term], link: matchingPost.link });
      });
    }

    $('p, td, .sarkari-short-info').each((_, container) => {
      // Create a set to track which keywords we've already linked in this specific container
      const linkedInThisBlock = new Set();

      $(container).contents().each((_, node) => {
        if (node.nodeType === 3) { // Text node
          let text = $(node).text();
          let replaced = false;

          // Sort keywordMap by word length (descending) to match "Sarkari Result" before "Result"
          const sortedMap = [...keywordMap].sort((a, b) => b.words[0].length - a.words[0].length);

          sortedMap.forEach(kw => {
            kw.words.forEach(word => {
              if (linkedInThisBlock.has(kw.link)) return; // Already linked this category in this block

              const regex = new RegExp(`\\b(${word})\\b`, 'i'); // Non-global: only first match

              // Verify we aren't already inside a link or heading
              const $parent = $(node).parent();
              const isInsideForbidden = $parent.closest('a, h1, h2, h3, h4, h5, h6, script, style').length > 0;

              if (!isInsideForbidden && text.match(regex)) {
                text = text.replace(regex, `<a href="${kw.link}" class="contextual-link">$1</a>`);
                replaced = true;
                linkedInThisBlock.add(kw.link); // Mark as linked
              }
            });
          });

          if (replaced) $(node).replaceWith(text);
        }
      });
    });

    // 0. Inject Inline Suggestion after the first table if provided
    if (inlineLink && inlineLink.length > 0) {
      const item = inlineLink[0];
      const suggestionHtml = `
        <div class="related-links-box">
          <h3 class="related-title">
            <span class="icon">📌</span> May Have You Like To This Jobs Also:
          </h3>
          <div class="links-grid">
            <a href="${item.link}" class="related-link-item">
              <span class="arrow">»</span>
              <span class="text">${item.title}</span>
            </a>
          </div>
        </div>
      `;

      const firstTable = $('.table-wrapper').first();
      if (firstTable.length > 0) {
        firstTable.after(suggestionHtml);
      } else {
        // Fallback if no table wrapper exists
        $('table').first().after(suggestionHtml);
      }
    }

    // 1. Remove common WordPress blocks and specific classes for related/latest posts
    $('.wp-block-latest-posts, .related-posts, .wp-block-latest-posts__list, .sharedaddy, .author-box').remove();

    // 2. Remove any headings or sections that contain "Latest Posts", "Related Posts", or social CTAs (Safe Removal)
    $('h2, h3, h4, p, div, strong, td, th, a').each((_, el) => {
      const text = $(el).text().trim().toLowerCase();
      const unwantedKeywords = [
        'latest posts',
        'related posts',
        'you may also like',
        'join our whatsapp channel',
        'join our telegram channel',
        'follow now'
      ];

      if (unwantedKeywords.some(keyword => text.includes(keyword))) {
        // NEVER remove table or elements inside a table cell
        if ($(el).closest('td, th, table').length > 0) {
          return; // Skip table cells entirely to preserve important dates, fees, and links
        }
        
        const $table = $(el).closest('table');
        if ($table.length > 0) $table.remove();
        else {
          const $container = $(el).closest('div, section, aside, ul, p');
          if ($container.length > 0) $container.remove();
          else $(el).remove();
        }
      }
    });

    // 3. TRANSFORM faq-data to structured format if it's just paragraphs
    $('.faq-data').each((_, faqDiv) => {
      const $faqDiv = $(faqDiv);
      
      // If the FAQ section already contains details tags, it is a modern interactive accordion. Skip transformation!
      if ($faqDiv.find('details').length > 0) {
        return;
      }

      const paragraphs = $faqDiv.find('p');
      let newHtml = '';
      let currentItem = null;

      paragraphs.each((_, p) => {
        const $p = $(p);
        const text = $p.text().trim();
        if (!text) return;

        if (text.match(/^(Question|Q):/i)) {
          if (currentItem) newHtml += currentItem + '</div>';
          currentItem = `<div class="faq-item"><h4 class="faq-question">${text.replace(/^(Question|Q):\s*/i, '')}</h4>`;
        } else if (text.match(/^(Answer|A):/i)) {
          if (currentItem) {
            currentItem += `<p class="faq-answer">${text.replace(/^(Answer|A):\s*/i, '')}</p>`;
          }
        } else if (currentItem) {
          currentItem += `<p class="faq-answer">${text}</p>`;
        }
      });

      if (currentItem) newHtml += currentItem + '</div>';
      if (newHtml) {
        $faqDiv.html(newHtml);
        $faqDiv.attr('style', ''); // Clear all forced inline styles
        $faqDiv.addClass('is-structured');
      }
    });

    // 4. SPECIAL FIX FOR "Important Question" and Q/A sections (Symmetry & Flattening)
    $('h2, h3, h4, div, strong, span').each((_, el) => {
      const $el = $(el);
      const text = $el.text().trim().toLowerCase();

      // Don't apply this centering logic to structured faq-data
      if ($el.hasClass('faq-data') || $el.closest('.faq-data').length > 0) return;

      // Target headings and specific Q&A markers
      if (text.includes('important question') || text.includes('faq') || text.match(/question:|answer:/i)) {
        // Find the block container (div, ul, or the element itself if it's a heading)
        const $block = $el.is('h2, h3, h4') ? $el : $el.closest('div, section, ul');

        if ($block.length > 0) {
          // Apply symmetric centering and flatten indentation only for this block/section
          $block.css({
            'text-align': 'center',
            'width': '100%',
            'margin-left': '0',
            'padding-left': '0'
          });

          // Flatten all children within this specific section to prevent staircase effect
          $block.find('div, p, ul, li, blockquote').css({
            'margin-left': '0',
            'padding-left': '0',
            'text-align': 'center',
            'list-style': 'none' // Remove default bullets to ensure symmetry
          });

          // If it's a heading, ensure it's centered and has no left margin
          if ($el.is('h2, h3, h4')) {
            $el.css({
              'text-align': 'center',
              'margin-left': 'auto',
              'margin-right': 'auto',
              'display': 'block'
            });
          }
        }
      }
    });

    $('tr').each((_, tr) => {
      const $tr = $(tr);
      const cells = $tr.find('td');
      const cellCount = cells.length;
      if (cellCount === 0) return;

      // Calculate word counts for each cell
      const wordCounts = cells.map((_, cell) => {
        const text = $(cell).text().trim();
        return text ? text.split(/\s+/).filter(w => w.length > 0).length : 0;
      }).get();

      const totalWords = wordCounts.reduce((a, b) => a + b, 0);
      const maxWords = Math.max(...wordCounts);

      // Tag the row with its cell count for CSS targeting
      $tr.addClass(`cell-count-${cellCount}`);

      cells.each((i, cell) => {
        const words = wordCounts[i];

        // Logic for "Heavy Content":
        // 1. If more than 25 words (roughly 2-3 lines)
        // 2. If it's significantly larger than the other cells in the same row
        const isSignificantlyLarger = cellCount > 1 && words > (totalWords - words) * 1.5 && words > 10;

        if (words > 25 || isSignificantlyLarger) {
          $(cell).addClass('content-heavy');
          $tr.addClass('has-heavy-content');
        }
      });
    });

    // 5. Inject "Plan B Alternatives" right before the FAQ section if trendingLinks is provided
    if (trendingLinks && trendingLinks.length > 0) {
      const planBLinks = trendingLinks.slice(0, 4);
      let planBHtml = `
        <div class="sarkari-planb-card" style="margin: 30px 0;">
          <h3 class="sarkari-planb-title"><span style="font-size: 1.2rem; margin-right: 5px;">🚀</span> Agar Select Na Hue toh Plan B?</h3>
          <p class="sarkari-planb-desc">
            Sarkari Result ki race me kabhi bhi sirf 1 vacancy ke bharose na baithein! Agar isme targeted score nahi banta, toh niche diye gaye <strong>Alternate Jobs</strong> ka syllabus lagbhag same hai, inki details zaroor check karein:
          </p>
          <div class="sarkari-planb-grid">
      `;

      planBLinks.forEach(item => {
        const cleanTitle = item.title.split(' - ')[0];
        planBHtml += `
          <a href="${item.link}" class="sarkari-planb-item">
            <span>🚀</span>
            <span style="overflow: hidden; text-overflow: ellipsis; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; text-align: left;">${cleanTitle}</span>
          </a>
        `;
      });

      planBHtml += `
          </div>
        </div>
      `;

      // Find the FAQ section container (.faq-data, or h3:contains("FAQ"), etc.)
      const faqSection = $('.faq-data, h3:contains("FAQ"), h3:contains("Frequently Asked Questions"), h2:contains("FAQ"), .visible-faq-section').first();
      if (faqSection.length > 0) {
        faqSection.before(planBHtml);
      } else {
        // Fallback: Append before the last child or after the last table
        const lastTable = $('table').last().closest('.table-wrapper');
        if (lastTable.length > 0) {
          lastTable.after(planBHtml);
        } else {
          $.root().append(planBHtml);
        }
      }
    }

    return $.html();
  } catch (e) {
    console.error("Error enhancing HTML:", e);
    return html;
  }
}

export default async function PostPage({ params }) {
  await connection();
  const { slug: rawSlug } = await params
  // Normalize slug: Remove %20 and spaces, convert to hyphens for matching source site
  const slug = decodeURIComponent(rawSlug).trim().toLowerCase().replace(/\s+/g, '-');

  // Prevent catching admin routes if for some reason they fall through
  if (slug === 'adminpost' || slug === 'admin') {
    return null; // Or you could return notFound() if you want to be stricter
  }

  // 1. TRY TO FETCH FROM SANITY (Priority 1)
  const query = `*[_type == "post" && lower(slug.current) == lower($slug)][0]`
  let post = await client.fetch(query, { slug })

  // 2. FALLBACK TO SCRAPED DATA (Cached) - Temporarily disabled for AdSense Review
  // if (!post) {
  //   const { getSlugScrapedData } = await import('../../../lib/data-fetcher');
  //   post = await getSlugScrapedData(slug);
  // }

  // 3. FETCH HOMEPAGE DATA FOR INTERNAL LINKING (AdSense Recommendation)
  const { getScrapedData } = await import('../../../lib/data-fetcher');
  const homepageData = await getScrapedData();
  // Flatten and filter current slug
  const allLinks = (homepageData || []).flatMap(cat => cat.items || []);
  const availableLinks = allLinks.filter(item => item.link && !item.link.includes(slug));

  // 1 high-impact link for the middle of the post
  const inlineLink = availableLinks.sort(() => 0.5 - Math.random()).slice(0, 1);
  // 8 trending links for the bottom
  const trendingLinks = availableLinks.sort(() => 0.5 - Math.random()).slice(0, 8);

  if (!post) {
    notFound();
  }

  // Parse rawPostJson if present
  if (post.rawPostJson) {
    try {
      const parsed = JSON.parse(post.rawPostJson.trim());
      if (parsed.postName) {
        post.title = parsed.postName;
      }
      if (parsed.contentHtml) {
        post.htmlBody = parsed.contentHtml;
      }
      if (parsed.toolkit) {
        post.toolkit = parsed.toolkit;
      }
    } catch (e) {
      console.error("Failed to parse rawPostJson in PostPage:", e);
    }
  }

  let mainImageUrl = null;
  if (post.mainImage) {
    try {
      mainImageUrl = urlFor(post.mainImage).width(800).url();
    } catch (err) {
      console.error("Failed to generate mainImageUrl:", err);
    }
  }

  // Transform HTML body to add smart layout classes and inject internal links
  if (post.htmlBody) {
    post.htmlBody = enhanceScrapedHtml(post.htmlBody, inlineLink, allLinks, trendingLinks, mainImageUrl, post.title);
  }

  if (post.isFromScraper) {
    return <ScrapedPostUI post={post} slug={slug} inlineLink={inlineLink} trendingLinks={trendingLinks} />;
  }

  // Fetch additional schema data for Sanity posts (author, dates)
  const schemaData = await getPostSchemaData(slug).catch(() => null);
  return <SanityPostUI post={post} slug={slug} schemaData={schemaData} inlineLink={inlineLink} trendingLinks={trendingLinks} />;
}

// ==========================================
// 1. UI FOR SCRAPED CONTENT (Real-time)
// ==========================================
function ScrapedPostUI({ post, slug, inlineLink, trendingLinks }) {
  const now = new Date().toISOString();
  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    "headline": post.title,
    "name": post.title,
    "description": `Latest updates and details for ${post.title} - eligibility, dates, and application links.`,
    "publisher": {
      "@type": "Organization",
      "name": "SarkariResultCorner",
      "logo": {
        "@type": "ImageObject",
        "url": "https://sarkariresultcorner.com/og-image.jpg"
      }
    },
    "datePublished": now,
    "dateModified": now,
    "mainEntityOfPage": {
      "@type": "WebPage",
      "@id": typeof window !== 'undefined' ? window.location.href : 'https://sarkariresultcorner.com'
    },
    "inLanguage": "en-IN",
    "keywords": "Sarkari Result, Government Jobs, Recruitment 2026, India"
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://sarkariresultcorner.com" },
      { "@type": "ListItem", "position": 2, "name": "Live Updates", "item": "https://sarkariresultcorner.com/latest-jobs" },
      { "@type": "ListItem", "position": 3, "name": post.title }
    ]
  };



  return (
    <div className="sarkari-wrapper">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />

      <div className="sarkari-card">
        {/* Main Header Title Box */}
        <header className="sarkari-title-box" style={{ background: 'var(--primary)' }}>
          <h1>{post.title}</h1>
        </header>

        <div style={{ textAlign: 'center', padding: '10px 0', borderBottom: '1px solid var(--border)', fontSize: '0.9rem' }}>
          <a href="/" style={{ color: 'var(--primary)', fontWeight: 'bold' }}>Home</a>
          <span style={{ margin: '0 8px', color: '#666' }}>»</span>
          <a href="/latest-jobs" style={{ color: 'var(--primary)' }}>Live Updates</a>
          <span style={{ margin: '0 8px', color: '#666' }}>»</span>
          <span style={{ color: '#666' }}>Details</span>
        </div>









        {/* Main Content Area (Scraped Tables) */}
        <div className="sarkari-content-area" style={{ padding: '0' }}>
          {post.htmlBody && (
            <div
              className="scraped-tables"
              dangerouslySetInnerHTML={{ __html: post.htmlBody }}
            />
          )}
        </div>

        {/* Safe Score Predictor Banner CTA */}
        <CutOffCTABanner title={post.title} />

        {/* Verified Comments Discussion Section */}
        <JobComments slug={slug} />

        {/* AdSense Compliance: Bottom Trending Section */}
        <TrendingSection links={trendingLinks} />



      </div>


    </div>
  );
}

// ==========================================
// 2. UI FOR SANITY CONTENT (Manual / CMS)
// ==========================================
function SanityPostUI({ post, slug, schemaData, inlineLink, trendingLinks }) {
  const publishedAt = schemaData?.publishedAt || post.publishedAt || post._createdAt || new Date().toISOString();
  const modifiedAt = schemaData?._updatedAt || post._updatedAt || publishedAt;
  const authorName = schemaData?.author || post.author || 'TeamSRC';
  const pageUrl = `https://sarkariresultcorner.com/${schemaData?.slug || post.slug?.current || ''}`;

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    "headline": post.title,
    "name": post.title,
    "description": schemaData?.seo?.description || post.seo?.description || `Get the latest updates, vacancy details, eligibility, and application links for ${post.title}.`,
    "image": post.mainImage ? [urlFor(post.mainImage).width(1200).height(630).url()] : ["https://sarkariresultcorner.com/og-image.jpg"],
    "datePublished": publishedAt,
    "dateModified": modifiedAt,
    "author": {
      "@type": "Person",
      "name": authorName,
      "worksFor": { "@type": "Organization", "name": "SarkariResultCorner", "url": "https://sarkariresultcorner.com" }
    },
    "publisher": {
      "@type": "Organization",
      "name": "SarkariResultCorner",
      "logo": { "@type": "ImageObject", "url": "https://sarkariresultcorner.com/og-image.jpg" }
    },
    "mainEntityOfPage": { "@type": "WebPage", "@id": pageUrl },
    "inLanguage": "en-IN",
    "keywords": schemaData?.seo?.keywords?.join(', ') || "Sarkari Result, Government Jobs, Recruitment 2026, India"
  };

  // JobPosting schema — enables Google Jobs rich results for recruitment posts
  const jobPostingSchema = {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    "title": post.title,
    "description": schemaData?.seo?.description || `Apply online for ${post.title}. Check eligibility, vacancy details, important dates, and application fee at SarkariResultCorner.com.`,
    "datePosted": publishedAt,
    "validThrough": (() => {
      // Default validThrough = 90 days from publishedAt
      const d = new Date(publishedAt);
      d.setDate(d.getDate() + 90);
      return d.toISOString();
    })(),
    "hiringOrganization": {
      "@type": "Organization",
      "name": "Government of India / State Governments",
      "sameAs": "https://india.gov.in"
    },
    "jobLocation": {
      "@type": "Place",
      "address": {
        "@type": "PostalAddress",
        "addressCountry": "IN",
        "addressLocality": "India"
      }
    },
    "employmentType": "FULL_TIME",
    "jobBenefits": "Government job with pension, job security, allowances as per 7th Pay Commission",
    "industry": "Government / Public Sector",
    "occupationalCategory": "Government Jobs",
    "url": pageUrl,
    "directApply": false,
    "applicantLocationRequirements": {
      "@type": "Country",
      "name": "India"
    }
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://sarkariresultcorner.com" },
      { "@type": "ListItem", "position": 2, "name": "Latest Jobs", "item": "https://sarkariresultcorner.com/latest-jobs" },
      { "@type": "ListItem", "position": 3, "name": post.title }
    ]
  };



  return (
    <div className="sarkari-wrapper">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jobPostingSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />

      <div className="sarkari-card">
        {/* Main Header Title Box */}
        <header className="sarkari-title-box" style={{ background: 'var(--primary)' }}>
          <h1>{post.title}</h1>
        </header>

        {/* Navigation Breadcrumbs */}
        <div style={{ textAlign: 'center', padding: '10px 0', borderBottom: '1px solid var(--border)', fontSize: '0.9rem' }}>
          <a href="/" style={{ color: 'var(--primary)', fontWeight: 'bold' }}>Home</a>
          <span style={{ margin: '0 8px', color: 'var(--foreground-soft)' }}>»</span>
          <span style={{ color: 'var(--foreground-muted)' }}>Latest Jobs</span>
          <span style={{ margin: '0 8px', color: 'var(--foreground-soft)' }}>»</span>
          <span style={{ color: 'var(--danger)', fontWeight: 'bold' }}>{post.title}</span>
        </div>






        {/* Short Information Section */}
        {post.body && (
          <div className="sarkari-short-info" style={{ padding: '20px', borderBottom: '1px solid var(--border)', color: 'var(--foreground)' }}>
            <strong>Short Information: </strong>
            <div style={{ display: 'inline', fontSize: '0.9rem', color: 'var(--foreground-muted)' }}>
              <PortableText value={post.body} />
            </div>
          </div>
        )}

        {/* Main Content Area (Tables / HTML) */}
        <div className="sarkari-content-area" style={{ padding: '5px' }}>
          {post.htmlBody && (
            <div className="scraped-tables" dangerouslySetInnerHTML={{ __html: post.htmlBody }} />
          )}

          {/* Safe Score Predictor Banner CTA */}
          <CutOffCTABanner title={post.title} />

          {/* Verified Comments Discussion Section */}
          <JobComments slug={slug} />

          {/* AdSense Compliance: Bottom Trending Section */}
          <TrendingSection links={trendingLinks} />
        </div>



      </div>
    </div>
  );
}

// ==========================================
// 3. INTERNAL LINKING COMPONENT (AdSense)
// ==========================================
function RelatedLinks({ links }) {
  if (!links || links.length === 0) return null;
  return (
    <div className="related-links-box">
      <h3 className="related-title">
        <span className="icon">📌</span> May Have You Like To This Jobs Also:
      </h3>
      <div className="links-grid">
        {links.map((item, idx) => (
          <a key={idx} href={item.link} className="related-link-item">
            <span className="arrow">»</span>
            <span className="text">{item.title}</span>
          </a>
        ))}
      </div>

    </div>
  );
}

// ==========================================
// 4. BOTTOM TRENDING SECTION (AdSense)
// ==========================================
function TrendingSection({ links }) {
  if (!links || links.length === 0) return null;
  return (
    <div className="trending-section">
      <div className="trending-header">
        <h3 className="trending-title">🔥 Trending Now: Latest Job Updates</h3>
        <p className="trending-subtitle">Check out these recently published government recruitment notifications.</p>
      </div>
      <div className="trending-grid">
        {links.map((item, idx) => (
          <a key={idx} href={item.link} className="trending-item">
            <span className="trending-icon">🚀</span>
            <span className="trending-text">{item.title}</span>
          </a>
        ))}
      </div>
    </div>
  );
}

