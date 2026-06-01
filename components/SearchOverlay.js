'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { X, Search, Mic } from 'lucide-react';

const SearchOverlay = ({ isOpen, onClose, searchQuery, setSearchQuery, onSearch }) => {
  const router = useRouter();
  const [isListening, setIsListening] = useState(false);

  if (!isOpen) return null;

  const handleVoiceSearch = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Voice search is not supported on this browser. Please use Google Chrome.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'hi-IN'; // Optimised for Hindi/Hinglish speech!
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    setIsListening(true);
    recognition.start();

    recognition.onresult = (event) => {
      const speechText = event.results[0][0].transcript;
      setSearchQuery(speechText);
      setIsListening(false);
      
      // Auto-trigger search redirect
      router.push(`/search?q=${encodeURIComponent(speechText)}`);
      onClose();
    };

    recognition.onerror = (event) => {
      console.error("Speech Recognition Error:", event.error);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };
  };

  return (
    <div className={`search-overlay ${isOpen ? 'show' : ''}`} onClick={onClose}>
      <div className="search-container" onClick={(e) => e.stopPropagation()}>
        <div className="search-header">
          <h3>Search Sarkari Results</h3>
          <button className="close-search" onClick={onClose} aria-label="Close search">
            <X size={24} />
          </button>
        </div>
        <form className="search-form" onSubmit={onSearch}>
          <div className="search-input-wrapper" style={{ display: 'flex', alignItems: 'center', position: 'relative' }}>
            <Search className="search-icon-inner" size={24} />
            <input 
              type="text" 
              placeholder={isListening ? "Listening... Boliyen (e.g. UP Police admit card)..." : "Search jobs, results, admit cards..."} 
              autoFocus
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ paddingRight: '60px' }}
            />
            
            {/* Mic trigger inside search bar */}
            <button 
              type="button" 
              onClick={handleVoiceSearch} 
              style={{
                position: 'absolute',
                right: '110px',
                background: isListening ? 'rgba(239, 68, 68, 0.15)' : 'rgba(59, 130, 246, 0.1)',
                border: 'none',
                width: '38px',
                height: '38px',
                borderRadius: '999px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: isListening ? 'var(--danger)' : 'var(--primary)',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                boxShadow: isListening ? '0 0 10px rgba(239, 68, 68, 0.4)' : 'none'
              }}
              title="Bol kar search karein (Hindi/English)"
            >
              <Mic size={18} className={isListening ? 'animate-pulse' : ''} />
            </button>

            <button type="submit" className="search-submit-btn">Search</button>
          </div>
        </form>
        <div className="search-quick-links">
          <span>Quick Links:</span>
          <Link href="/latest-jobs" onClick={onClose}>Latest Jobs</Link>
          <Link href="/sarkari-result-2026" onClick={onClose}>Results</Link>
          <Link href="/admit-cards" onClick={onClose}>Admit Cards</Link>
          <Link href="/sarkari-rank-predictor" onClick={onClose} style={{ color: 'var(--success)', fontWeight: 'bold' }}>Safe Score Predictor 🔮</Link>
        </div>
      </div>
      
      <style jsx global>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(1.1); }
        }
        .animate-pulse {
          animation: pulse 1.5s infinite;
        }
      `}</style>
    </div>
  );
};

export default SearchOverlay;
