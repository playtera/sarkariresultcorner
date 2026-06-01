import React from 'react';
import { Sparkles, FileText, CheckCircle, GraduationCap } from 'lucide-react';
import CategoryList from '@/components/CategoryList';
import { getScrapedData } from '@/lib/data-fetcher';
import { client } from '@/lib/sanity/client';
import { groq } from 'next-sanity';
import styles from './HomeDashboard.module.css';

// Set to true during the AdSense review period to hide scraped links and show only original Sanity content
const ADSENSE_REVIEW_MODE = true;

export default async function HomeDashboard() {
  let data = await getScrapedData();

  if (ADSENSE_REVIEW_MODE) {
    try {
      // Fetch all live posts from Sanity CMS
      const sanityPosts = await client.fetch(groq`*[_type == "post" && defined(slug.current) && !(_id in path('drafts.**')) && (publishedAt == null || publishedAt <= now())] {
        "slug": slug.current
      }`);
      const sanitySlugsSet = new Set(
        sanityPosts.map(p => (p.slug || '').trim().toLowerCase().replace(/^\/+/, '').replace(/\/+$/, ''))
      );

      // Filter scraped links to only show manual ones present in Sanity CMS
      data = data.map(category => {
        const filteredItems = (category.items || []).map(item => {
          const slug = (item.link || '').trim().toLowerCase().replace(/^\/+/, '').replace(/\/+$/, '');
          return {
            ...item,
            sanityExists: sanitySlugsSet.has(slug)
          };
        }).filter(item => item.sanityExists);

        return {
          ...category,
          items: filteredItems
        };
      }).filter(category => category.items.length > 0);
    } catch (err) {
      console.error("Failed to filter scraped links with Sanity data:", err);
    }
  }

  const getIconForCategory = (title) => {
    const t = title.toLowerCase();
    if (t.includes('job') || t.includes('latest')) return <FileText size={18} />;
    if (t.includes('admit card')) return <CheckCircle size={18} />;
    if (t.includes('result')) return <GraduationCap size={18} />;
    if (t.includes('answer key')) return <FileText size={18} />;
    return <Sparkles size={18} />;
  };

  const getColorForCategory = (title) => {
    const t = title.toLowerCase();
    if (t.includes('result')) return 'success';
    if (t.includes('admit card')) return 'warning';
    if (t.includes('answer key')) return 'info';
    if (t.includes('admission')) return 'primary';
    return 'primary';
  };

  const getLinkForCategory = (title) => {
    const t = title.toLowerCase().trim();
    if (t === 'latest jobs') return '/latest-jobs';
    if (t === 'result' || t === 'results') return '/sarkari-result-2026';
    if (t === 'admit card' || t === 'admit cards') return '/admit-cards';
    if (t === 'answer key') return '/answer-key';
    if (t === 'admission') return '/admission';
    return "/" + t.replace(/\s+/g, '-');
  };

  if (!data || data.length === 0) {
    return (
      <div className={styles.errorState}>
        <p>No updates available right now. Please check back soon.</p>
      </div>
    );
  }

  return (
    <div className={styles.dashboardWrapper}>
      <div className={styles.dashboardGrid}>
        {data.map((category, index) => (
          <CategoryList
            key={index}
            title={category.title}
            icon={getIconForCategory(category.title)}
            items={category.items.slice(0, 6)}
            viewMoreLink={getLinkForCategory(category.title)}
            color={getColorForCategory(category.title)}
          />
        ))}
      </div>
    </div>
  );
}

