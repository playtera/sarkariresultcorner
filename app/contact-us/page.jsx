import React from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ContactClient from './ContactClient';

export const metadata = {
  title: 'Contact Us – SarkariResultCorner Support & Editorial Desk',
  description: 'Contact SarkariResultCorner for news corrections, recruitment updates, feedback, or advertising inquiries. We respond within 24-48 business hours.',
  keywords: 'Contact SarkariResultCorner, Support, Feedback, Editorial Desk',
  alternates: {
    canonical: 'https://sarkariresultcorner.com/contact-us'
  }
};

export default function ContactUsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Header />
      <main className="flex-grow container mx-auto px-4 py-8 max-w-5xl flex flex-col gap-8">
        <ContactClient />
      </main>
      <Footer />
    </div>
  );
}
