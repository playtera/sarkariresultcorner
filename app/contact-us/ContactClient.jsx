'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Mail, Send, MapPin, Clock, MessageSquare, CheckCircle2, ChevronRight } from 'lucide-react';

export default function ContactClient() {
  const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) return;
    setSubmitted(true);
  };

  return (
    <div className="flex flex-col gap-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-xs text-foreground-soft select-none">
        <Link href="/" className="hover:text-primary transition-colors">Home</Link>
        <ChevronRight size={12} />
        <span className="text-foreground font-semibold">Contact Us</span>
      </nav>

      {/* Hero Header */}
      <header className="glass p-6 md:p-8 rounded-2xl border border-border relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-tr from-primary/5 via-transparent to-info/5 pointer-events-none" />
        <div className="relative z-10">
          <span className="inline-flex items-center gap-1.5 bg-primary/10 text-primary text-xs font-bold px-3 py-1 rounded-full mb-3">
            <MessageSquare size={14} /> Get in Touch
          </span>
          <h1 className="text-2xl md:text-3xl font-extrabold text-foreground tracking-tight font-outfit mb-2">
            Contact SarkariResultCorner Team
          </h1>
          <p className="text-sm text-foreground-muted max-w-2xl leading-relaxed">
            Have questions regarding an ongoing recruitment notice, spotted an error, or need help with our tools? Reach out to our editorial and technical support team.
          </p>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Contact Information Cards */}
        <div className="flex flex-col gap-4">
          <div className="p-5 rounded-2xl border border-border bg-card shadow-sm flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center flex-shrink-0">
              <Mail size={20} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-foreground mb-1">Official Email</h3>
              <a href="mailto:support@sarkariresultcorner.com" className="text-xs text-primary font-semibold hover:underline">
                support@sarkariresultcorner.com
              </a>
              <p className="text-[11px] text-foreground-soft mt-1">For general inquiries, copyright notices & corrections.</p>
            </div>
          </div>

          <div className="p-5 rounded-2xl border border-border bg-card shadow-sm flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-success/10 text-success flex items-center justify-center flex-shrink-0">
              <Clock size={20} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-foreground mb-1">Response Time</h3>
              <p className="text-xs text-foreground font-semibold">24 to 48 Hours</p>
              <p className="text-[11px] text-foreground-soft mt-1">Our support team operates Monday to Saturday.</p>
            </div>
          </div>

          <div className="p-5 rounded-2xl border border-border bg-card shadow-sm flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-info/10 text-info flex items-center justify-center flex-shrink-0">
              <Send size={20} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-foreground mb-1">Telegram Community</h3>
              <a
                href="https://t.me/sarkariresult_corner"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-info font-semibold hover:underline"
              >
                @sarkariresult_corner
              </a>
              <p className="text-[11px] text-foreground-soft mt-1">Join for instant alerts and broadcast updates.</p>
            </div>
          </div>

          <div className="p-5 rounded-2xl border border-border bg-card shadow-sm flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-warning/10 text-warning flex items-center justify-center flex-shrink-0">
              <MapPin size={20} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-foreground mb-1">Location</h3>
              <p className="text-xs text-foreground">New Delhi / Prayagraj (UP), India</p>
              <p className="text-[11px] text-foreground-soft mt-1">Educational newsroom & digital publication.</p>
            </div>
          </div>
        </div>

        {/* Contact Form */}
        <div className="lg:col-span-2 p-6 md:p-8 rounded-2xl border border-border bg-card shadow-sm flex flex-col justify-between">
          {submitted ? (
            <div className="py-16 text-center flex flex-col items-center justify-center gap-3 select-none">
              <div className="w-14 h-14 rounded-full bg-success/10 text-success flex items-center justify-center mb-1">
                <CheckCircle2 size={32} />
              </div>
              <h3 className="text-lg font-bold text-foreground">Thank You for Contacting Us!</h3>
              <p className="text-xs text-foreground-muted max-w-sm">
                Your message has been received. Our editorial and support team will get back to you at <strong>{formData.email}</strong> within 24-48 business hours.
              </p>
              <button
                onClick={() => {
                  setSubmitted(false);
                  setFormData({ name: '', email: '', subject: '', message: '' });
                }}
                className="mt-3 text-xs text-primary font-bold hover:underline"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-4 select-none">
              <h2 className="text-base font-bold text-foreground mb-1">Send Us a Direct Message</h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-foreground">Your Full Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Rahul Sharma"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full bg-card-light border border-border rounded-xl px-3.5 py-2.5 text-xs text-foreground focus:outline-none focus:border-primary placeholder-foreground-soft"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-foreground">Email Address *</label>
                  <input
                    type="email"
                    required
                    placeholder="e.g. rahul@example.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full bg-card-light border border-border rounded-xl px-3.5 py-2.5 text-xs text-foreground focus:outline-none focus:border-primary placeholder-foreground-soft"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-foreground">Subject / Concern</label>
                <input
                  type="text"
                  placeholder="e.g. Correction in SSC CHSL post or Ad inquiry"
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  className="w-full bg-card-light border border-border rounded-xl px-3.5 py-2.5 text-xs text-foreground focus:outline-none focus:border-primary placeholder-foreground-soft"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-foreground">Detailed Message *</label>
                <textarea
                  required
                  rows={5}
                  placeholder="Please describe your query or feedback in detail..."
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  className="w-full bg-card-light border border-border rounded-xl p-3.5 text-xs text-foreground focus:outline-none focus:border-primary placeholder-foreground-soft resize-none"
                />
              </div>

              <button
                type="submit"
                className="bg-primary hover:bg-primary-hover text-white font-bold text-xs py-3 px-6 rounded-xl transition-all shadow-md flex items-center justify-center gap-2 mt-2 w-max"
              >
                <Send size={14} /> Submit Message
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
