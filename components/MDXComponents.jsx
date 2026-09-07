import React from 'react';
import Link from 'next/link';
import InteractiveQuiz from './InteractiveQuiz';
import AgeCalculator from './AgeCalculator';
import ImageResizer from './ImageResizer';
import BookmarkButton from './BookmarkButton';

export const mdxComponents = {
  // Custom Interactive Widgets
  InteractiveQuiz,
  Quiz: InteractiveQuiz,
  AgeCalculator,
  ImageResizer,
  BookmarkButton,

  // Custom styled HTML elements for Sarkari styling
  table: ({ children, ...props }) => (
    <div className="my-6 overflow-x-auto rounded-xl border border-border shadow-sm">
      <table className="w-full text-center border-collapse text-sm" {...props}>
        {children}
      </table>
    </div>
  ),
  thead: ({ children, ...props }) => (
    <thead className="bg-primary text-white font-bold" {...props}>
      {children}
    </thead>
  ),
  th: ({ children, ...props }) => (
    <th className="p-3 border-b border-border font-bold text-center text-xs uppercase tracking-wider" {...props}>
      {children}
    </th>
  ),
  tbody: ({ children, ...props }) => (
    <tbody className="divide-y divide-border/40" {...props}>
      {children}
    </tbody>
  ),
  tr: ({ children, ...props }) => (
    <tr className="hover:bg-card-light/40 transition-colors" {...props}>
      {children}
    </tr>
  ),
  td: ({ children, ...props }) => {
    let extraClass = "";
    const text = typeof children === 'string' ? children : '';
    if (text.includes('✅') || text.includes('🟢')) extraClass = "text-success font-semibold";
    if (text.includes('❌') || text.includes('🔴')) extraClass = "text-danger font-semibold";

    return (
      <td className={`p-3.5 border-r border-border/30 last:border-r-0 align-middle ${extraClass}`} {...props}>
        {children}
      </td>
    );
  },
  h1: ({ children, ...props }) => (
    <h1 className="text-2xl sm:text-3xl font-extrabold my-6 text-foreground font-outfit" {...props}>
      {children}
    </h1>
  ),
  h2: ({ children, ...props }) => {
    const text = typeof children === 'string' ? children : '';
    const slug = text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    return (
      <h2 id={slug} className="text-xl sm:text-2xl font-bold my-5 text-foreground relative pb-2 border-b border-border font-outfit" {...props}>
        {children}
      </h2>
    );
  },
  h3: ({ children, ...props }) => {
    const text = typeof children === 'string' ? children : '';
    const slug = text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    return (
      <h3 id={slug} className="text-lg sm:text-xl font-semibold my-4 text-primary font-outfit" {...props}>
        {children}
      </h3>
    );
  },
  p: ({ children, ...props }) => (
    <p className="my-3.5 text-foreground-muted leading-relaxed text-sm sm:text-base" {...props}>
      {children}
    </p>
  ),
  blockquote: ({ children, ...props }) => (
    <blockquote className="my-4 p-4 rounded-xl border border-primary/30 bg-primary/5 text-foreground-muted text-sm border-l-4 border-l-primary font-medium" {...props}>
      {children}
    </blockquote>
  ),
  details: ({ children, ...props }) => (
    <details className="my-3 p-3.5 rounded-xl border border-border bg-card/60 transition-all duration-200 open:pb-4" {...props}>
      {children}
    </details>
  ),
  summary: ({ children, ...props }) => (
    <summary className="font-bold text-sm text-primary cursor-pointer select-none py-1 hover:text-primary-hover transition-colors flex items-center gap-2" {...props}>
      {children}
    </summary>
  ),
  a: ({ href, children, ...props }) => {
    if (!href) return <span {...props}>{children}</span>;
    const isInternal = href.startsWith('/') || href.startsWith('#');
    if (isInternal) {
      return (
        <Link href={href} className="text-primary font-semibold hover:underline" {...props}>
          {children}
        </Link>
      );
    }
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className="text-primary font-semibold hover:underline inline-flex items-center gap-1" {...props}>
        {children}
      </a>
    );
  },
  ul: ({ children, ...props }) => (
    <ul className="list-disc pl-5 my-3.5 space-y-1.5 text-foreground-muted text-sm sm:text-base" {...props}>
      {children}
    </ul>
  ),
  ol: ({ children, ...props }) => (
    <ol className="list-decimal pl-5 my-3.5 space-y-1.5 text-foreground-muted text-sm sm:text-base" {...props}>
      {children}
    </ol>
  ),
  li: ({ children, ...props }) => (
    <li className="leading-relaxed" {...props}>
      {children}
    </li>
  )
};
