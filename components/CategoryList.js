import React from 'react';
import Link from 'next/link';
import { LayoutGrid, ListFilter, ArrowRight } from 'lucide-react';
import JobCard from './JobCard';

const CategoryList = ({ title, icon, items, viewMoreLink, color = 'primary', isFullWidth = false, hideMeta = false }) => {
  return (
    <section className={`category-section ${color}`} style={{ width: '100%', height: 'auto' }}>
      <div className="category-header">
        <div className="category-info">
          <span className="category-icon">{icon}</span>
          <h3 className="category-title">{title}</h3>
        </div>
        <Link href={viewMoreLink} className="view-more">
          View All <ArrowRight size={14} />
        </Link>
      </div>
      
      <div 
        className="category-items"
        style={isFullWidth ? {
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 420px), 1fr))',
          gap: '0.75rem',
          minHeight: 'auto'
        } : {}}
      >
        {items.map((item, index) => (
          <JobCard 
            key={index}
            {...item}
            hideMeta={hideMeta}
          />
        ))}
      </div>
    </section>
  );
};

export default CategoryList;
