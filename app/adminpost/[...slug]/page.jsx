import React from 'react';

export async function generateStaticParams() {
  return [{ slug: ['default'] }];
}

export default function AdminPostDetail({ params }) {
  return (
    <div style={{ padding: '2rem' }}>
      <h1>Admin Post Detail</h1>
      <p>Slug route active.</p>
    </div>
  );
}
