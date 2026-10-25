import React from 'react';
import Link from 'next/link';
import InteractiveQuiz from './InteractiveQuiz';
import AgeCalculator from './AgeCalculator';
import ImageResizer from './ImageResizer';
import BookmarkButton from './BookmarkButton';

// Helper to recursively extract pure text from React nodes / children
function getNodeText(node) {
  if (node == null) return '';
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(getNodeText).join('');
  if (node && node.props && node.props.children) return getNodeText(node.props.children);
  return '';
}

// Generates primary ID and alias anchor IDs for Markdown headings
function getHeadingSlugs(children) {
  const text = getNodeText(children).replace(/\r/g, '').trim();
  if (!text) return { primaryId: '', aliases: [] };

  const slugs = new Set();

  const addVariants = (s) => {
    if (!s) return;
    const clean = s.replace(/^-+|-+$/g, '');
    if (clean) {
      slugs.add(clean);
      slugs.add(`-${clean}`);
      slugs.add(`--${clean}`);
      slugs.add(`\uFE0F-${clean}`);
      slugs.add(`\uFE0F--${clean}`);
    }
    slugs.add(s);
  };

  const textWithDashes = text
    .replace(/[\u2013\u2014]/g, '--')
    .replace(/\s*&\s*/g, '--');

  const gfm = text
    .toLowerCase()
    .replace(/[\uFE00-\uFE0F]/g, '')
    .replace(/[^\w\s\u0900-\u097F-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
  addVariants(gfm);

  const dashExpanded = textWithDashes
    .toLowerCase()
    .replace(/[\uFE00-\uFE0F]/g, '')
    .replace(/[^\w\s\u0900-\u097F-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-{3,}/g, '--');
  addVariants(dashExpanded);

  if (text.includes('\uFE0F')) {
    const withFe0f = textWithDashes
      .toLowerCase()
      .replace(/[^\w\s\u0900-\u097F\uFE0F-]/g, '')
      .trim()
      .replace(/\s+/g, '-')
      .replace(/-{3,}/g, '--');
    addVariants(withFe0f);
  }

  const allSlugs = Array.from(slugs).filter(Boolean);
  const primaryId = gfm.replace(/^-+|-+$/g, '') || allSlugs[0] || '';
  const aliases = allSlugs.filter(s => s !== primaryId);

  return { primaryId, aliases };
}

export const mdxComponents = {
  // Custom Interactive Widgets
  InteractiveQuiz,
  Quiz: InteractiveQuiz,
  AgeCalculator,
  ImageResizer,
  BookmarkButton,

  // Minimal Clean Tables (Subtle Slate/Card Headers, Crisp Borders)
  table: ({ children, ...props }) => (
    <div className="my-6 overflow-x-auto rounded-xl border border-border bg-card shadow-sm">
      <table className="w-full text-left border-collapse text-sm" {...props}>
        {children}
      </table>
    </div>
  ),
  thead: ({ children, ...props }) => (
    <thead className="bg-card-light/70 text-foreground font-semibold border-b border-border" {...props}>
      {children}
    </thead>
  ),
  th: ({ children, ...props }) => (
    <th className="py-3 px-4 text-xs font-bold uppercase tracking-wider text-foreground-muted border-r border-border/30 last:border-r-0 text-center" {...props}>
      {children}
    </th>
  ),
  tbody: ({ children, ...props }) => (
    <tbody className="divide-y divide-border/30" {...props}>
      {children}
    </tbody>
  ),
  tr: ({ children, ...props }) => (
    <tr className="hover:bg-card-light/30 transition-colors" {...props}>
      {children}
    </tr>
  ),
  td: ({ children, ...props }) => {
    let extraClass = "";
    const text = typeof children === 'string' ? children : '';
    if (text.includes('✅') || text.includes('🟢')) extraClass = "text-success font-semibold";
    if (text.includes('❌') || text.includes('🔴')) extraClass = "text-danger font-semibold";

    return (
      <td className={`py-3 px-4 border-r border-border/20 last:border-r-0 text-center align-middle text-foreground-muted ${extraClass}`} {...props}>
        {children}
      </td>
    );
  },

  // Minimal Clean Headings with exact slug anchors
  h1: ({ children, ...props }) => (
    <h1 className="scroll-mt-28 text-2xl sm:text-3xl font-extrabold my-6 text-foreground font-outfit" {...props}>
      {children}
    </h1>
  ),
  h2: ({ children, ...props }) => {
    const { primaryId, aliases } = getHeadingSlugs(children);
    return (
      <h2
        id={primaryId || undefined}
        className="scroll-mt-28 text-xl sm:text-2xl font-bold mt-8 mb-3 text-foreground flex items-center gap-2 font-outfit relative"
        {...props}
      >
        {aliases.map((alias) => (
          <span
            key={alias}
            id={alias}
            className="absolute -top-28 pointer-events-none invisible"
            aria-hidden="true"
          />
        ))}
        {children}
      </h2>
    );
  },
  h3: ({ children, ...props }) => {
    const { primaryId, aliases } = getHeadingSlugs(children);
    return (
      <h3
        id={primaryId || undefined}
        className="scroll-mt-28 text-lg font-semibold mt-6 mb-2 text-primary font-outfit relative"
        {...props}
      >
        {aliases.map((alias) => (
          <span
            key={alias}
            id={alias}
            className="absolute -top-28 pointer-events-none invisible"
            aria-hidden="true"
          />
        ))}
        {children}
      </h3>
    );
  },

  // Clean Typography
  p: ({ children, ...props }) => (
    <p className="my-3 text-foreground-muted leading-relaxed text-sm sm:text-base" {...props}>
      {children}
    </p>
  ),
  blockquote: ({ children, ...props }) => (
    <blockquote className="my-4 p-4 rounded-xl border-l-4 border-primary bg-card-light/40 text-foreground-muted text-sm" {...props}>
      {children}
    </blockquote>
  ),

  // Clean Accordion / Details
  details: ({ children, ...props }) => (
    <details className="my-3 p-3.5 rounded-xl border border-border bg-card/60 transition-all open:pb-4" {...props}>
      {children}
    </details>
  ),
  summary: ({ children, ...props }) => (
    <summary className="font-semibold text-sm text-primary cursor-pointer select-none py-1 hover:text-primary-hover transition-colors" {...props}>
      {children}
    </summary>
  ),

  // Smart Link handling: Back to Top rendered as a subtle pill
  a: ({ href, children, ...props }) => {
    if (!href) return <span {...props}>{children}</span>;

    const strChild = typeof children === 'string' ? children : '';
    if (strChild.includes('Back to top') || strChild.includes('Back to Top')) {
      return (
        <span className="flex justify-end my-2">
          <a
            href={href || '#'}
            className="inline-flex items-center gap-1 px-3 py-1 text-xs font-medium text-foreground-soft hover:text-primary hover:bg-card-light/60 border border-border rounded-full transition-all"
            {...props}
          >
            {children}
          </a>
        </span>
      );
    }

    // In-page hash anchors: use native <a> with smooth scroll, NOT Next.js Link
    if (href.startsWith('#')) {
      return (
        <a href={href} className="text-primary font-medium hover:underline cursor-pointer" {...props}>
          {children}
        </a>
      );
    }

    // Internal site page route: use Next.js Link
    if (href.startsWith('/')) {
      return (
        <Link href={href} className="text-primary font-medium hover:underline" {...props}>
          {children}
        </Link>
      );
    }
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className="text-primary font-medium hover:underline" {...props}>
        {children}
      </a>
    );
  },

  // Clean Standard Bullets (No diamond polygon shapes)
  ul: ({ children, ...props }) => (
    <ul className="list-disc pl-5 my-3.5 space-y-2 text-foreground-muted text-sm sm:text-base leading-relaxed" {...props}>
      {children}
    </ul>
  ),
  ol: ({ children, ...props }) => (
    <ol className="list-decimal pl-5 my-3.5 space-y-2 text-foreground-muted text-sm sm:text-base leading-relaxed" {...props}>
      {children}
    </ol>
  ),
  li: ({ children, ...props }) => (
    <li className="pl-1 leading-relaxed" {...props}>
      {children}
    </li>
  )
};
