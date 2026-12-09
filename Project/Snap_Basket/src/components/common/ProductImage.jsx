import React, { useState } from 'react';
import { Leaf } from 'lucide-react';

export function ProductImage({ src, alt, className = '' }) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-emerald-50 via-green-50 to-teal-50 text-emerald-700 ${className}`}
      >
        <div className="h-12 w-12 rounded-full bg-emerald-100 flex items-center justify-center mb-1.5">
          <Leaf className="h-6 w-6 text-emerald-600" />
        </div>
        <span className="text-xs font-medium text-emerald-800/80 px-3 text-center line-clamp-2">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
