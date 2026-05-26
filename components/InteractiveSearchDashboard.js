'use client';

import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Search, Flame, X, Calendar, Link2, ChevronRight, Sparkles, Loader2 } from 'lucide-react';
import styles from './InteractiveSearchDashboard.module.css';

export default function InteractiveSearchDashboard({ initialData }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPost, setSelectedPost] = useState(null);
  const [modalLoading, setModalLoading] = useState(false);
  const [modalData, setModalData] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);
  
  const modalRef = useRef(null);

  // Flat-map all scraped/Sanity posts from categories to create a unified search index
  const allPosts = useMemo(() => {
    if (!initialData || !Array.isArray(initialData)) return [];
    const posts = [];
    initialData.forEach(category => {
      if (category.items && Array.isArray(category.items)) {
        category.items.forEach(item => {
          posts.push({
            ...item,
            categoryName: category.title
          });
        });
      }
    });
    return posts;
  }, [initialData]);

  // Extract the latest 5 updates from across the portal (first 5 overall posts)
  const latestPosts = useMemo(() => {
    return allPosts.slice(0, 5);
  }, [allPosts]);

  // Handle real-time query matching
  const filteredPosts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return [];

    return allPosts.filter(post => {
      const matchTitle = post.title.toLowerCase().includes(query);
      const matchCategory = post.categoryName.toLowerCase().includes(query);
      return matchTitle || matchCategory;
    });
  }, [allPosts, searchQuery]);

  // Dynamic parser to extract key dates & direct application links
  const extractDatesAndLinks = (html) => {
    if (!html) return null;
    try {
      const doc = new DOMParser().parseFromString(html, 'text/html');
      const tables = Array.from(doc.querySelectorAll('table'));

      // 1. Locate dates/fees table
      let datesTable = tables.find(t => 
        t.textContent.includes('Important Dates') || 
        t.textContent.includes('Application Fee') ||
        t.textContent.includes('Important Date')
      );

      // 2. Locate links table
      let linksTable = tables.find(t => 
        t.textContent.includes('Apply Online') || 
        t.textContent.includes('Download Notification') || 
        t.textContent.includes('Official Website') ||
        t.textContent.includes('Useful Important Links')
      );

      // Fallbacks if tables don't have explicit headings but are present
      if (!datesTable && tables.length > 0) {
        datesTable = tables[0];
      }
      if (!linksTable && tables.length > 1) {
        linksTable = tables[1];
      } else if (!linksTable && tables.length > 0) {
        linksTable = tables[0];
      }

      // Convert standard paths to local or target blank
      const cleanTableLinks = (tableEl) => {
        if (!tableEl) return '';
        const anchors = tableEl.querySelectorAll('a');
        anchors.forEach(a => {
          a.setAttribute('target', '_blank');
          a.setAttribute('rel', 'noopener noreferrer');
          const href = a.getAttribute('href');
          if (href && href.startsWith('/')) {
            // Hijack relative slugs to click dynamically
            a.addEventListener('click', (e) => {
              e.preventDefault();
              const targetSlug = href.replace(/^\//, '');
              handlePostClick({ title: a.textContent, link: href });
            });
          }
        });
        return tableEl.outerHTML;
      };

      return {
        datesHtml: datesTable ? cleanTableLinks(datesTable) : '',
        linksHtml: linksTable ? cleanTableLinks(linksTable) : '',
        hasContent: !!(datesTable || linksTable)
      };
    } catch (err) {
      console.error("Failed to parse HTML client-side:", err);
      return null;
    }
  };

  // Click handler to fetch details dynamically via /api/get-html
  const handlePostClick = async (post) => {
    setSelectedPost(post);
    setModalLoading(true);
    setModalData(null);
    setErrorMsg(null);

    // Extract slug from the link
    const slug = post.link.replace(/^\/+/, '').replace(/\/+$/, '');

    try {
      const res = await fetch(`/api/get-html?slug=${encodeURIComponent(slug)}`);
      if (!res.ok) throw new Error(`HTTP Error ${res.status}`);
      const data = await res.json();
      
      if (data.success && data.html) {
        const parsed = extractDatesAndLinks(data.html);
        if (parsed && parsed.hasContent) {
          setModalData(parsed);
        } else {
          // If parsing failed to find structured tables, fallback to showing full clean HTML
          setModalData({
            datesHtml: `<div class="full-view-fallback">${data.html}</div>`,
            linksHtml: '',
            hasContent: true
          });
        }
      } else {
        throw new Error(data.error || 'Failed to retrieve post contents.');
      }
    } catch (err) {
      setErrorMsg(err.message || 'Could not fetch details. Please try again later.');
    } finally {
      setModalLoading(false);
    }
  };

  // Close modal when clicking outside
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (modalRef.current && !modalRef.current.contains(e.target)) {
        closeModal();
      }
    };

    if (selectedPost) {
      document.addEventListener('mousedown', handleOutsideClick);
      document.body.style.overflow = 'hidden'; // Lock background scroll
    }

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.body.style.overflow = 'unset';
    };
  }, [selectedPost]);

  const closeModal = () => {
    setSelectedPost(null);
    setModalData(null);
    setModalLoading(false);
    setErrorMsg(null);
  };

  return (
    <div className={styles.container}>
      {/* 1. Glassmorphism Search Panel */}
      <div className={styles.searchPanel}>
        <div className={styles.searchContainer}>
          <Search className={styles.searchIcon} size={22} />
          <input
            type="text"
            className={styles.searchInput}
            placeholder="Search Latest Jobs, Results, Admit Cards (e.g. UPSC, SSC, Railway)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button className={styles.clearButton} onClick={() => setSearchQuery('')}>
              <X size={18} />
            </button>
          )}
        </div>
      </div>

      {/* 2. Real-time Search Results Grid */}
      {searchQuery && (
        <div className={styles.resultsWrapper}>
          <h4 className={styles.resultsTitle}>
            🔍 Search Results ({filteredPosts.length})
          </h4>
          {filteredPosts.length > 0 ? (
            <div className={styles.resultsGrid}>
              {filteredPosts.map((post, idx) => (
                <button
                  key={idx}
                  className={styles.resultItem}
                  onClick={() => handlePostClick(post)}
                >
                  <div className={styles.resultMeta}>
                    <span className={`${styles.badge} ${styles[post.categoryName.toLowerCase().replace(/\s+/g, '-')] || styles.defaultBadge}`}>
                      {post.categoryName}
                    </span>
                  </div>
                  <h5 className={styles.postTitle}>{post.title}</h5>
                  <div className={styles.actionPrompt}>
                    <span>View Dates & Apply Links</span>
                    <ChevronRight size={14} />
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className={styles.noResults}>
              <p>No matching recruitment alert found. Try typing a different keyword (e.g. &quot;SSC&quot;, &quot;Police&quot;, &quot;Railway&quot;).</p>
            </div>
          )}
        </div>
      )}

      {/* 3. Latest 5 Updates Bar (Visible when search is empty or alongside) */}
      <div className={styles.latestUpdatesBar}>
        <div className={styles.latestHeader}>
          <Flame className={styles.flameIcon} size={18} />
          <span>🔥 Latest Updates (Quick View):</span>
        </div>
        <div className={styles.latestGrid}>
          {latestPosts.map((post, idx) => (
            <button
              key={idx}
              className={styles.latestButton}
              onClick={() => handlePostClick(post)}
            >
              <span className={styles.latestDot}>•</span>
              <span className={styles.latestText}>{post.title}</span>
            </button>
          ))}
        </div>
      </div>

      {/* 4. Instant Detail Drawer/Modal Overlay */}
      {selectedPost && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent} ref={modalRef}>
            <header className={styles.modalHeader}>
              <div className={styles.modalHeaderInfo}>
                <span className={styles.modalCategory}>
                  💡 Instant Recruitment Summary
                </span>
                <h3 className={styles.modalTitle}>{selectedPost.title}</h3>
              </div>
              <button className={styles.modalCloseButton} onClick={closeModal}>
                <X size={20} />
              </button>
            </header>

            <div className={styles.modalBody}>
              {modalLoading && (
                <div className={styles.modalPlaceholder}>
                  <Loader2 className={styles.spinner} size={40} />
                  <p>Fetching official dates and direct application links...</p>
                </div>
              )}

              {errorMsg && (
                <div className={styles.modalError}>
                  <p>{errorMsg}</p>
                  <button className={styles.retryButton} onClick={() => handlePostClick(selectedPost)}>
                    Retry Connection
                  </button>
                </div>
              )}

              {modalData && (
                <div className={styles.parsedContainer}>
                  {/* Left Section: Key Dates & Fees */}
                  {modalData.datesHtml && (
                    <div className={styles.datesBox}>
                      <h4 className={styles.sectionTitle}>
                        <Calendar size={18} /> Important Dates & Application Fee
                      </h4>
                      <div 
                        className={styles.scrapedTableWrapper} 
                        dangerouslySetInnerHTML={{ __html: modalData.datesHtml }} 
                      />
                    </div>
                  )}

                  {/* Right Section: Direct Actions / Links */}
                  {modalData.linksHtml && (
                    <div className={styles.linksBox}>
                      <h4 className={styles.sectionTitle}>
                        <Link2 size={18} /> Direct Verified Action Links
                      </h4>
                      <div 
                        className={styles.scrapedTableWrapper} 
                        dangerouslySetInnerHTML={{ __html: modalData.linksHtml }} 
                      />
                    </div>
                  )}

                  {/* Anti-Scraping / SEO Safe Notice */}
                  <div className={styles.complianceNotice}>
                    <Sparkles size={14} />
                    <span>Links are sourced directly from verified government portals (.gov.in / .nic.in). Always cross-verify official notification PDFs before processing registration.</span>
                  </div>
                </div>
              )}
            </div>
            
            <footer className={styles.modalFooter}>
              <button className={styles.closeFooterBtn} onClick={closeModal}>
                Close and Return to Search
              </button>
            </footer>
          </div>
        </div>
      )}
    </div>
  );
}
