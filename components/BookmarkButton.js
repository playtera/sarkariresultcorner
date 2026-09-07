'use client';

import React, { useEffect, useState } from 'react';
import { Bookmark, BookmarkCheck } from 'lucide-react';

export default function BookmarkButton({ slug }) {
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem('saved_jobs') || '[]');
    setIsSaved(saved.includes(slug));
  }, [slug]);

  const toggleBookmark = () => {
    const saved = JSON.parse(localStorage.getItem('saved_jobs') || '[]');
    let updated;
    if (saved.includes(slug)) {
      updated = saved.filter(s => s !== slug);
      setIsSaved(false);
    } else {
      updated = [...saved, slug];
      setIsSaved(true);
    }
    localStorage.setItem('saved_jobs', JSON.stringify(updated));
    // Trigger custom events to notify headers/counters
    window.dispatchEvent(new Event('bookmark-updated'));
  };

  return (
    <button
      onClick={toggleBookmark}
      className={`flex items-center gap-1.5 font-semibold text-xs py-2.5 px-4 rounded-xl shadow-sm transition-all hover:scale-[1.02] ${
        isSaved 
          ? 'bg-primary text-white hover:bg-primary-hover' 
          : 'bg-card border border-border text-foreground-muted hover:text-primary hover:border-primary/40'
      }`}
    >
      {isSaved ? (
        <>
          <BookmarkCheck size={14} /> Saved in Calendar
        </>
      ) : (
        <>
          <Bookmark size={14} /> Save to Tracker
        </>
      )}
    </button>
  );
}
