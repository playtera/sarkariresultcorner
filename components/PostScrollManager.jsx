'use client';

import { useEffect } from 'react';

/**
 * PostScrollManager handles smooth, accurate in-page anchor scrolling
 * for Quick Navigation links on recruitment article pages.
 * 
 * Prevents default page-top jumping and accounts for the sticky header (min-h-[92px]).
 */
export default function PostScrollManager() {
  useEffect(() => {
    // Offset for sticky navigation header (92px + 16px buffer = 108px)
    const HEADER_OFFSET = 108;

    function scrollToElement(el) {
      if (!el) return false;
      const rect = el.getBoundingClientRect();
      const targetY = rect.top + window.pageYOffset - HEADER_OFFSET;

      window.scrollTo({
        top: Math.max(0, targetY),
        behavior: 'smooth'
      });
      return true;
    }

    function findTarget(rawId) {
      if (!rawId) return null;
      const decoded = decodeURIComponent(rawId);

      // Strategy 1: Direct ID lookup
      let el = document.getElementById(rawId) || document.getElementById(decoded);
      if (el) return el;

      // Strategy 2: Strip leading hyphens, variation selectors (\uFE0F) or spaces
      const cleanId = decoded.replace(/^[\s\uFE00-\uFE0F-]+/, '');
      el =
        document.getElementById(cleanId) ||
        document.getElementById(`-${cleanId}`) ||
        document.getElementById(`--${cleanId}`);
      if (el) return el;

      // Strategy 3: Attribute contains selector
      if (cleanId) {
        el = document.querySelector(`[id*="${cleanId}"]`);
        if (el) return el;
      }

      // Strategy 4: Fuzzy keyword match across article headings
      const headings = document.querySelectorAll('article h1, article h2, article h3, article h4');
      const searchWords = decoded
        .toLowerCase()
        .replace(/[\uFE00-\uFE0F]/g, '')
        .replace(/[^\w\u0900-\u097F]/g, ' ')
        .trim()
        .split(/\s+/)
        .filter(w => w.length > 2);

      if (searchWords.length > 0) {
        for (const h of headings) {
          const hText = (h.textContent || '')
            .toLowerCase()
            .replace(/[\uFE00-\uFE0F]/g, '')
            .replace(/[^\w\u0900-\u097F]/g, ' ');
          if (searchWords.every(w => hText.includes(w))) {
            return h;
          }
        }
      }

      return null;
    }

    // Handle initial hash on page load (e.g. direct link with #section)
    if (window.location.hash) {
      const hash = window.location.hash.slice(1);
      setTimeout(() => {
        const el = findTarget(hash);
        if (el) scrollToElement(el);
      }, 200);
    }

    // Intercept in-page anchor clicks
    function handleClick(e) {
      const anchor = e.target.closest('a[href^="#"]');
      if (!anchor) return;

      const href = anchor.getAttribute('href');
      if (!href) return;

      // Back to top
      if (href === '#' || href === '#top') {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        if (window.location.hash) {
          window.history.pushState(null, '', window.location.pathname);
        }
        return;
      }

      const targetId = href.slice(1);
      if (!targetId) return;

      const targetEl = findTarget(targetId);
      if (targetEl) {
        e.preventDefault();
        scrollToElement(targetEl);
        window.history.pushState(null, '', href);
      }
    }

    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, []);

  return null;
}
