import React from 'react';
import { getMergedPosts } from '@/lib/postsData';
import ViewJobClient from './ViewJobClient';

export const metadata = {
  title: 'Quick Job Details & Official Links | SarkariResultCorner',
  description: 'Instant official links and quick recruitment details.',
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
    },
  },
};

export default function ViewJobPage() {
  const posts = getMergedPosts();
  return <ViewJobClient allPosts={posts} />;
}
