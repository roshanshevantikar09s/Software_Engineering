import React from 'react';

export function Logo({ size = 'md', variant = 'dark', showTagline = false }) {
  const sizes = {
    sm: { box: 'h-8 w-8 rounded-xl', svg: 'h-4 w-4', text: 'text-lg', tag: 'text-[10px]' },
    md: { box: 'h-10 w-10 rounded-xl', svg: 'h-5 w-5', text: 'text-xl', tag: 'text-[10px]' },
    lg: { box: 'h-12 w-12 rounded-2xl', svg: 'h-6 w-6', text: 'text-2xl', tag: 'text-xs' },
  };
  const s = sizes[size] || sizes.md;

  return (
    <div className="inline-flex items-center gap-2.5 select-none group">
      <div
        className={`${s.box} bg-gradient-to-br from-emerald-500 via-emerald-600 to-green-700 flex items-center justify-center shadow-md shadow-emerald-600/20 ring-1 ring-emerald-400/30 transition-transform duration-300 group-hover:scale-105`}
      >
        <svg
          viewBox="0 0 28 28"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={`${s.svg} text-white`}
          aria-hidden="true"
        >
          {/* Basket handle & leaf snap motif */}
          <path
            d="M9.5 11.5L13 5.5M18.5 11.5L15 5.5"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <path
            d="M4.5 11.5H23.5L21.4 21.2C21.15 22.35 20.13 23.15 18.95 23.15H9.05C7.87 23.15 6.85 22.35 6.6 21.2L4.5 11.5Z"
            fill="currentColor"
            fillOpacity="0.18"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Fresh leaf / snap accent inside basket */}
          <path
            d="M11.5 18.2C11.5 15.6 13.7 14 16.7 14.3C16.5 17.2 14.5 19.1 11.5 18.2Z"
            fill="#A7F3D0"
          />
        </svg>
      </div>
      <div className="flex flex-col leading-none">
        <span
          className={`${s.text} font-extrabold tracking-tight font-display ${
            variant === 'light' ? 'text-white' : 'text-slate-900'
          }`}
        >
          Snap
          <span className={variant === 'light' ? 'text-emerald-300' : 'text-emerald-600'}>
            Basket
          </span>
        </span>
        {showTagline && (
          <span
            className={`${s.tag} font-medium tracking-wider uppercase mt-0.5 ${
              variant === 'light' ? 'text-emerald-200/80' : 'text-emerald-700/80'
            }`}
          >
            Fresh Market
          </span>
        )}
      </div>
    </div>
  );
}
