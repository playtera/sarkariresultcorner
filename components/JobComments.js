'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Send, CheckCircle2, MessageCircle, User, Sparkles, LogIn } from 'lucide-react';

export default function JobComments({ slug }) {
  const [comments, setComments] = useState([]);
  const [newCommentText, setNewCommentText] = useState('');
  const [profile, setProfile] = useState(null);
  const [isApplied, setIsApplied] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 1. Load profile & check if they clicked "Apply" on this job
  useEffect(() => {
    const savedProfile = localStorage.getItem('src_user_profile');
    if (savedProfile) {
      setProfile(JSON.parse(savedProfile));
    }

    const clickedApply = localStorage.getItem(`src_applied_${slug}`);
    if (clickedApply) {
      setIsApplied(true);
    }

    const fetchComments = async () => {
      try {
        const res = await fetch(`/api/comments?slug=${encodeURIComponent(slug)}`);
        const data = await res.json();
        if (data.success) {
          setComments(data.comments || []);
        }
      } catch (e) {
        console.error("Failed to load comments:", e);
      }
    };

    // Set up click listener on the entire page to track if they click any outbound links (apply links)
    const handleOutboundClick = (e) => {
      const anchor = e.target.closest('a');
      if (anchor) {
        const href = anchor.getAttribute('href');
        const text = anchor.textContent.toLowerCase();
        
        // If they click apply online, official notification, or registration links
        if (href && (href.startsWith('http') || text.includes('apply') || text.includes('online') || text.includes('registration'))) {
          localStorage.setItem(`src_applied_${slug}`, 'true');
          setIsApplied(true);
        }
      }
    };

    document.addEventListener('click', handleOutboundClick);
    fetchComments();

    return () => document.removeEventListener('click', handleOutboundClick);
  }, [slug]);

  const handlePostComment = async (e) => {
    e.preventDefault();
    if (!newCommentText.trim() || !profile) return;

    setIsSubmitting(true);

    try {
      const res = await fetch('/api/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slug,
          userName: profile.name,
          userMobile: profile.mobile || '',
          text: newCommentText.trim(),
          isVerified: isApplied // True if they clicked any apply link
        })
      });

      const data = await res.json();
      if (data.success) {
        setComments([...comments, data.comment]);
        setNewCommentText('');
      }
    } catch (err) {
      console.error("Failed to post comment:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="card glass" style={{ margin: '2rem', padding: '2rem', borderRadius: '1.25rem', border: '1px solid var(--border)' }}>
      <h3 style={{ fontSize: '1.35rem', color: 'white', fontWeight: 800, marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <MessageCircle size={22} color="var(--primary)" /> Aspirants Discussion Board ({comments.length})
      </h3>

      {/* Discussion List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', marginBottom: '2rem', maxHeight: '400px', overflowY: 'auto', paddingRight: '5px' }}>
        {comments.map((comment, index) => (
          <div key={index} className="comment-card" style={{ padding: '1.25rem', background: 'rgba(255,255,255,0.02)', borderRadius: '1rem', border: '1px solid var(--border-light)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px', marginBottom: '0.5rem' }}>
              
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ width: '28px', height: '28px', borderRadius: '999px', background: 'rgba(59, 130, 246, 0.1)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifySelf: 'center', justifyContent: 'center' }}>
                  <User size={14} />
                </div>
                <strong style={{ fontSize: '0.95rem', color: 'white' }}>{comment.userName}</strong>
                
                {comment.isVerified && (
                  <span className="badge" style={{ background: 'rgba(16, 185, 129, 0.1)', color: 'var(--success)', fontSize: '0.7rem', fontWeight: 800, padding: '0.2rem 0.6rem', borderRadius: '999px', display: 'inline-flex', alignItems: 'center', gap: '3px', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
                    <CheckCircle2 size={10} /> Verified Aspirant
                  </span>
                )}
              </div>

              <span style={{ fontSize: '0.75rem', color: 'var(--foreground-soft)' }}>
                {new Date(comment.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
            
            <p style={{ fontSize: '0.9rem', color: 'var(--foreground-muted)', lineHeight: 1.5, margin: 0, paddingLeft: '36px' }}>
              {comment.text}
            </p>
          </div>
        ))}

        {comments.length === 0 && (
          <div style={{ textAlign: 'center', padding: '2rem 1rem', color: 'var(--foreground-soft)', fontSize: '0.9rem' }}>
            No comments yet. Be the first to ask a query or share an update!
          </div>
        )}
      </div>

      {/* Input box section */}
      {profile ? (
        <form onSubmit={handlePostComment} style={{ borderTop: '1px solid var(--border)', paddingTop: '1.5rem' }}>
          
          {isApplied && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', color: 'var(--success)', marginBottom: '0.75rem', fontWeight: 700 }}>
              <CheckCircle2 size={14} /> Aapne apply link click kiya hai! Aapka comment ✓ Verified Aspirant badge ke sath post hoga.
            </div>
          )}

          <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
            <textarea
              value={newCommentText}
              onChange={(e) => setNewCommentText(e.target.value)}
              placeholder="Sarkari exam se related query ya update share karein..."
              required
              rows={2}
              style={{ flex: 1, padding: '1rem', borderRadius: '0.75rem', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)', color: 'white', outline: 'none', resize: 'none', fontSize: '0.95rem' }}
            />
            <button 
              type="submit" 
              disabled={isSubmitting || !newCommentText.trim()}
              style={{
                padding: '1rem',
                borderRadius: '0.75rem',
                background: 'var(--primary)',
                color: 'white',
                border: 'none',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 12px rgba(59,130,246,0.3)',
                height: '52px',
                width: '52px'
              }}
            >
              <Send size={18} />
            </button>
          </div>
        </form>
      ) : (
        <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1.5rem', textAlign: 'center' }}>
          <p style={{ fontSize: '0.9rem', color: 'var(--foreground-muted)', marginBottom: '1rem' }}>
            Comment post karne ke liye homepage par profile set karein ya apna login complete karein.
          </p>
          <Link 
            href="/"
            style={{ 
              display: 'inline-flex', 
              alignItems: 'center', 
              gap: '8px', 
              padding: '0.75rem 1.5rem', 
              background: 'rgba(255,255,255,0.03)', 
              border: '1px solid var(--border)', 
              color: 'white', 
              borderRadius: '999px',
              fontWeight: 700,
              fontSize: '0.85rem'
            }}
          >
            <LogIn size={14} /> Go to Homepage to Set Profile
          </Link>
        </div>
      )}
    </div>
  );
}
