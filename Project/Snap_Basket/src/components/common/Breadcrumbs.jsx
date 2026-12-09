import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';

export function Breadcrumbs({ items }) {
  return (
    <nav aria-label="Breadcrumb" className="flex items-center flex-wrap gap-1.5 text-xs sm:text-sm text-slate-500 mb-6">
      <Link to="/" className="inline-flex items-center gap-1 hover:text-emerald-700 transition-colors">
        <Home className="h-3.5 w-3.5" />
        <span>Home</span>
      </Link>
      {items.map((item, idx) => (
        <React.Fragment key={item.label}>
          <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
          {item.to && idx !== items.length - 1 ? (
            <Link to={item.to} className="hover:text-emerald-700 transition-colors">
              {item.label}
            </Link>
          ) : (
            <span className="font-semibold text-slate-800">{item.label}</span>
          )}
        </React.Fragment>
      ))}
    </nav>
  );
}
