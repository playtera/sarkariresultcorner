'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Mic, X, Sparkles, Send, Bot, User, Volume2, VolumeX, MessageSquare, Search, Languages } from 'lucide-react';

export default function VoiceSearchSticky() {
  const router = useRouter();
  const [isVisible, setIsVisible] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  
  // Conversational Assistant Overlay States
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [voiceLang, setVoiceLang] = useState('hi-IN'); // 'hi-IN' for Hindi, 'en-IN' for English/Hinglish
  const [messages, setMessages] = useState([
    { role: 'assistant', text: 'Namaskar Dost! Main hoon **Sarkari AI Mitra 🤖**. Aap mujhse bol kar ya type karke syllabus, latest job alerts, or exam eligibility ke baare me pooch sakte hain.\n\n*Aap bolna start karne ke liye mic icon tap karein!*' }
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isSpeechEnabled, setIsSpeechEnabled] = useState(true);

  const messagesEndRef = useRef(null);

  // Scroll visibility threshold - show after scrolling down slightly on desktop, immediately on mobile
  useEffect(() => {
    const handleScroll = () => {
      if (window.innerWidth <= 768) {
        setIsVisible(true);
      } else {
        setIsVisible(window.scrollY > 150);
      }
    };

    const handleResize = () => {
      const mobile = window.innerWidth <= 768;
      setIsMobile(mobile);
      if (mobile) {
        setIsVisible(true);
      } else {
        setIsVisible(window.scrollY > 150);
      }
    };

    window.addEventListener('scroll', handleScroll);
    window.addEventListener('resize', handleResize);
    
    // Initial check
    handleResize();

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  // Auto-scroll chat to bottom
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isTyping]);

  const handleVoiceListen = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Voice search is not supported on this browser. Please use Google Chrome.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = voiceLang; // Dynamically uses 'hi-IN' or 'en-IN'
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.continuous = false; // Single utterance mode

    setIsListening(true);
    recognition.start();

    let voiceSent = false;

    recognition.onresult = (event) => {
      if (voiceSent) return; // Prevent duplicate triggers!

      let speechText = '';
      for (let i = 0; i < event.results.length; i++) {
        speechText += event.results[i][0].transcript;
      }

      if (speechText.trim()) {
        voiceSent = true;
        setIsListening(false);
        try { recognition.stop(); } catch (e) {}
        handleSendMessage(speechText);
      }
    };

    recognition.onerror = (event) => {
      console.error(event.error);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };
  };

  const handleSendMessage = async (textToSend) => {
    const text = textToSend || inputText;
    if (!text.trim()) return;

    // 1. Add User message
    const userMsg = { role: 'user', text: text.trim() };
    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setIsTyping(true);

    try {
      // 2. Fetch response from Gemini API
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text.trim() })
      });
      const data = await res.json();
      
      setIsTyping(false);

      if (data.success && data.reply) {
        const botReply = { role: 'assistant', text: data.reply };
        setMessages(prev => [...prev, botReply]);
        
        // 3. Optional: Read out loud (Speech Synthesis TTS)
        if (isSpeechEnabled) {
          speakResponse(data.reply);
        }
      } else {
        throw new Error(data.error || 'Failed to connect');
      }

    } catch (err) {
      setIsTyping(false);
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        text: 'Sorry Dost! Server connectivity me thodi issue aa gayi hai. Please check ki aapka network stable hai ya `.env.local` me API Key sahi hai.' 
      }]);
    }
  };

  // Browser TTS engine to speak response back in Hindi/English
  const speakResponse = (text) => {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      // Cancel previous speaking first
      window.speechSynthesis.cancel();
      
      // Clean markdown tags for clear speech
      const cleanText = text.replace(/\*\*|\*|#|`/g, '').substring(0, 160); // Say first 160 chars to keep it brief
      const utterance = new SpeechSynthesisUtterance(cleanText);
      
      // Try to find a Hindi voice if available
      const voices = window.speechSynthesis.getVoices();
      const hindiVoice = voices.find(v => v.lang.includes('hi') || v.lang.includes('IN'));
      if (hindiVoice) utterance.voice = hindiVoice;
      
      utterance.rate = 0.95; // Slightly slower for better clarity
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleCloseChat = () => {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setIsChatOpen(false);
  };

  // Basic markdown bold/link formatter for beautiful JSX chat replies
  const formatMessageText = (text) => {
    if (!text) return '';
    // Format bold text **word** -> <strong>word</strong>
    let formatted = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    // Format single asterisks *word* -> <em>word</em>
    formatted = formatted.replace(/\*(.*?)\*/g, '<em>$1</em>');
    // Format newlines to line breaks
    return formatted.split('\n').map((line, i) => (
      <span key={i} dangerouslySetInnerHTML={{ __html: line }} style={{ display: 'block', minHeight: '1.2em' }} />
    ));
  };

  if (!isVisible && !isChatOpen) return null;

  return (
    <>
      {/* 1. Bottom Sticky AI Floating Pill */}
      {isVisible && !isChatOpen && (
        <button 
          onClick={() => setIsChatOpen(true)}
          className="voice-sticky-pill shadow-lg hover-glow animate-bounce-slow"
          style={{
            position: 'fixed',
            bottom: isMobile ? '20px' : '24px',
            right: isMobile ? '20px' : '24px',
            zIndex: 9999,
            background: 'linear-gradient(135deg, var(--primary) 0%, #a855f7 100%)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            backdropFilter: 'blur(12px)',
            borderRadius: '999px',
            padding: '12px 24px',
            color: 'white',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            fontWeight: 800,
            fontSize: '0.95rem',
            cursor: 'pointer',
            boxShadow: '0 8px 32px rgba(124, 58, 237, 0.4)',
            transition: 'all 0.3s ease'
          }}
        >
          <Bot size={20} className="ai-icon-pulse" />
          <span>Ask AI Mitra 🤖🎙️</span>
        </button>
      )}

      {/* 2. Conversational Glassmorphic Chat Dashboard Overlay */}
      {isChatOpen && (
        <div 
          className="chat-overlay show"
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(10, 10, 15, 0.75)',
            backdropFilter: 'blur(16px)',
            zIndex: 100000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: isMobile ? '0' : '1rem'
          }}
        >
          <div 
            className="chat-card glass"
            style={{
              width: '100%',
              maxWidth: '600px',
              height: isMobile ? '100%' : '650px',
              borderRadius: isMobile ? '0' : '1.5rem',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              background: '#0f172a',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
              boxShadow: '0 20px 50px rgba(0,0,0,0.5)',
              position: 'relative'
            }}
          >
            {/* Header bar */}
            <header 
              style={{
                padding: '1.25rem 1.5rem',
                borderBottom: '1px solid var(--border)',
                background: 'rgba(255,255,255,0.02)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ width: '38px', height: '38px', borderRadius: '999px', background: 'linear-gradient(135deg, var(--primary) 0%, #a855f7 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
                  <Bot size={20} />
                </div>
                <div>
                  <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'white', margin: 0, display: 'flex', alignItems: 'center', gap: '5px' }}>
                    Sarkari AI Mitra <span style={{ fontSize: '0.75rem', background: 'rgba(16, 185, 129, 0.15)', color: 'var(--success)', padding: '0.1rem 0.5rem', borderRadius: '4px' }}>Active</span>
                  </h3>
                  <p style={{ fontSize: '0.75rem', color: 'var(--foreground-soft)', margin: 0 }}>Google Gemini Powered Career Assistant</p>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                {/* Voice speech output toggle */}
                <button 
                  onClick={() => {
                    if (isSpeechEnabled && typeof window !== 'undefined') window.speechSynthesis.cancel();
                    setIsSpeechEnabled(!isSpeechEnabled);
                  }}
                  style={{ color: 'var(--foreground-muted)', padding: '0.5rem', background: 'none', border: 'none', cursor: 'pointer' }}
                  title={isSpeechEnabled ? "Mute AI Voice" : "Enable AI Voice"}
                >
                  {isSpeechEnabled ? <Volume2 size={20} color="var(--primary)" /> : <VolumeX size={20} />}
                </button>
                <button 
                  onClick={handleCloseChat}
                  style={{ color: 'var(--foreground-soft)', padding: '0.5rem', background: 'none', border: 'none', cursor: 'pointer' }}
                >
                  <X size={24} />
                </button>
              </div>
            </header>

            {/* Chat Messages Log */}
            <div 
              style={{
                flex: 1,
                padding: '1.5rem',
                overflowY: 'auto',
                display: 'flex',
                flexDirection: 'column',
                gap: '1.25rem',
                background: 'radial-gradient(circle at bottom right, rgba(124, 58, 237, 0.05), transparent 40%)'
              }}
            >
              {messages.map((msg, idx) => (
                <div 
                  key={idx}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '10px',
                    alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                    maxWidth: '85%',
                    flexDirection: msg.role === 'user' ? 'row-reverse' : 'row'
                  }}
                >
                  <div 
                    style={{
                      width: '30px',
                      height: '30px',
                      borderRadius: '999px',
                      background: msg.role === 'user' ? 'rgba(59, 130, 246, 0.1)' : 'rgba(124, 58, 237, 0.1)',
                      color: msg.role === 'user' ? 'var(--primary)' : '#c084fc',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0
                    }}
                  >
                    {msg.role === 'user' ? <User size={14} /> : <Bot size={14} />}
                  </div>
                  
                  <div 
                    style={{
                      padding: '1rem',
                      borderRadius: '1.1rem',
                      background: msg.role === 'user' ? 'var(--primary)' : 'rgba(255, 255, 255, 0.03)',
                      color: msg.role === 'user' ? 'white' : 'var(--foreground-muted)',
                      border: msg.role === 'user' ? 'none' : '1px solid var(--border-light)',
                      fontSize: '0.9rem',
                      lineHeight: 1.6,
                      textAlign: 'left'
                    }}
                  >
                    {formatMessageText(msg.text)}
                  </div>
                </div>
              ))}

              {/* Typing indicator */}
              {isTyping && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', alignSelf: 'flex-start' }}>
                  <div style={{ width: '30px', height: '30px', borderRadius: '999px', background: 'rgba(124, 58, 237, 0.1)', color: '#c084fc', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Bot size={14} />
                  </div>
                  <div className="typing-indicator" style={{ padding: '0.85rem 1.25rem', borderRadius: '1.1rem', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-light)', display: 'flex', gap: '5px' }}>
                    <span className="dot" style={{ width: '6px', height: '6px', background: '#c084fc', borderRadius: '999px', animation: 'typingDot 1.4s infinite' }} />
                    <span className="dot" style={{ width: '6px', height: '6px', background: '#c084fc', borderRadius: '999px', animation: 'typingDot 1.4s infinite 0.2s' }} />
                    <span className="dot" style={{ width: '6px', height: '6px', background: '#c084fc', borderRadius: '999px', animation: 'typingDot 1.4s infinite 0.4s' }} />
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Pulsing microphone panel during voice recording */}
            {isListening && (
              <div style={{ padding: '1rem', background: 'rgba(239, 68, 68, 0.1)', borderTop: '1px solid rgba(239, 68, 68, 0.2)', borderBottom: '1px solid rgba(239, 68, 68, 0.2)', display: 'flex', alignItems: 'center', justifySelf: 'center', justifyContent: 'center', gap: '12px', color: 'white', fontWeight: 700, fontSize: '0.9rem', animation: 'voicePulseOverlay 2s infinite' }}>
                <span className="dot pulse-red" style={{ width: '10px', height: '10px', background: 'var(--danger)', borderRadius: '999px', display: 'inline-block' }} />
                <span>Listening ({voiceLang === 'hi-IN' ? 'Hindi / हिंदी' : 'English / Hinglish'})... Speak now!</span>
              </div>
            )}

            {/* Input Bar Form */}
            <footer 
              style={{
                padding: '1.25rem',
                borderTop: '1px solid var(--border)',
                background: 'rgba(255,255,255,0.01)',
                display: 'flex',
                gap: '10px',
                alignItems: 'center'
              }}
            >
              {/* Mic Icon for speech-to-text input inside chat */}
              <button 
                type="button"
                onClick={handleVoiceListen}
                disabled={isTyping}
                style={{
                  width: '46px',
                  height: '46px',
                  borderRadius: '999px',
                  background: isListening ? 'rgba(239, 68, 68, 0.15)' : 'rgba(124, 58, 237, 0.1)',
                  border: 'none',
                  color: isListening ? 'var(--danger)' : '#c084fc',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  boxShadow: isListening ? '0 0 10px rgba(239, 68, 68, 0.4)' : 'none',
                  transition: 'all 0.3s ease'
                }}
                title="Apni query bol kar batayein"
              >
                <Mic size={20} className={isListening ? 'animate-pulse' : ''} />
              </button>

              {/* Dynamic Voice Language Toggle Button */}
              <button
                type="button"
                onClick={() => setVoiceLang(prev => prev === 'hi-IN' ? 'en-IN' : 'hi-IN')}
                style={{
                  padding: '0.4rem 0.8rem',
                  borderRadius: '999px',
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid var(--border)',
                  color: 'white',
                  fontSize: '0.75rem',
                  fontWeight: 800,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  transition: 'all 0.2s ease',
                  whiteSpace: 'nowrap'
                }}
                title="Click to switch speech language"
              >
                <Languages size={14} color="var(--primary)" />
                <span>{voiceLang === 'hi-IN' ? '🗣️ Hindi' : '🗣️ Hinglish / Eng'}</span>
              </button>

              <form 
                onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }}
                style={{ flex: 1, display: 'flex', gap: '10px' }}
              >
                <input 
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder={isListening ? "Sun raha hoon... boliyen..." : "AI Mitra se kuch bhi poochhein..."}
                  disabled={isTyping || isListening}
                  style={{
                    flex: 1,
                    padding: '0.85rem 1.25rem',
                    borderRadius: '999px',
                    background: 'rgba(255,255,255,0.03)',
                    border: '1px solid var(--border)',
                    color: 'white',
                    outline: 'none',
                    fontSize: '0.9rem'
                  }}
                />
                
                <button 
                  type="submit"
                  disabled={isTyping || isListening || !inputText.trim()}
                  style={{
                    width: '46px',
                    height: '46px',
                    borderRadius: '999px',
                    background: 'var(--primary)',
                    color: 'white',
                    border: 'none',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    boxShadow: '0 4px 12px rgba(59,130,246,0.3)'
                  }}
                >
                  <Send size={16} />
                </button>
              </form>
            </footer>
          </div>
        </div>
      )}

      <style jsx global>{`
        @keyframes voicePulseOverlay {
          0%, 100% { background: rgba(239, 68, 68, 0.1); }
          50% { background: rgba(239, 68, 68, 0.25); }
        }
        @keyframes typingDot {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-4px); }
        }
        @keyframes voicePulse {
          0% { transform: scale(1); opacity: 1; }
          100% { transform: scale(1.5); opacity: 0; }
        }
        @keyframes bounceSlow {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-6px); }
        }
        .animate-bounce-slow {
          animation: bounceSlow 3s infinite ease-in-out;
        }
        .pulse-red {
          animation: pulseRed 1s infinite alternate;
        }
        @keyframes pulseRed {
          0% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.7); }
          100% { box-shadow: 0 0 0 10px rgba(239, 68, 68, 0); }
        }
      `}</style>
    </>
  );
}
