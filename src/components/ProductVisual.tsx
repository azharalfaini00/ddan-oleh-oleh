import React, { useState } from 'react';
import { Product } from '../types';

interface ProductVisualProps {
  product: Product;
  className?: string;
}

export const ProductVisual: React.FC<ProductVisualProps> = ({
  product,
  className = 'w-full h-full',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (product.imageUrl && !imgFailed) {
    return (
      <img
        src={product.imageUrl}
        alt={product.name}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`${className} object-cover transition-transform duration-200 group-hover:scale-[1.02]`}
      />
    );
  }

  if (product.visualTheme === 'zamzam_pack') {
    return (
      <div
        className={`${className} flex flex-col items-center justify-center bg-[#F3EFE8] p-6 text-center select-none`}
      >
        <svg
          viewBox="0 0 220 150"
          className="w-40 h-28 mb-2"
          aria-hidden="true"
        >
          <rect x="26" y="36" width="168" height="92" rx="12" fill="#FFFFFF" stroke="#D6CFC2" strokeWidth="2" />
          <path d="M26 62 H194" stroke="#E7E0D3" strokeWidth="1.5" />
          {[54, 92, 130, 166].map((cx, i) => (
            <g key={i}>
              <rect x={cx - 11} y="18" width="22" height="18" rx="4" fill="#14532D" />
              <rect x={cx - 14} y="34" width="28" height="78" rx="8" fill="#EBF5F0" stroke="#14532D" strokeWidth="1.5" />
              <path
                d={`M${cx} 58 C${cx - 6} 68, ${cx - 6} 76, ${cx} 79 C${cx + 6} 76, ${cx + 6} 68, ${cx} 58 Z`}
                fill="#0F766E"
              />
            </g>
          ))}
        </svg>
        <span className="font-display text-base font-semibold text-[#1C1917]">
          Kemasan 6 Botol Segel
        </span>
        <span className="text-xs text-[#57534E] mt-0.5">
          Air Zam-zam Murni · Siap Bagikan
        </span>
      </div>
    );
  }

  if (product.visualTheme === 'medjool') {
    return (
      <div
        className={`${className} flex flex-col items-center justify-center bg-[#F4EFE6] p-6 text-center select-none`}
      >
        <svg
          viewBox="0 0 220 150"
          className="w-40 h-28 mb-2"
          aria-hidden="true"
        >
          <ellipse cx="110" cy="108" rx="78" ry="22" fill="#E6DEC8" />
          <path d="M36 96 Q110 132 184 96 L172 118 Q110 140 48 118 Z" fill="#8C6D46" />
          <ellipse cx="82" cy="84" rx="26" ry="16" transform="rotate(-14 82 84)" fill="#4A2511" />
          <ellipse cx="128" cy="82" rx="28" ry="17" transform="rotate(12 128 82)" fill="#3B1D0E" />
          <ellipse cx="106" cy="68" rx="27" ry="16" transform="rotate(-4 106 68)" fill="#5C2E14" />
          <path d="M88 66 Q106 62 122 68" stroke="#8B5A2B" strokeWidth="1.5" fill="none" />
        </svg>
        <span className="font-display text-base font-semibold text-[#1C1917]">
          Kurma Medjool Jumbo
        </span>
        <span className="text-xs text-[#57534E] mt-0.5">
          Ukuran Besar · Daging Tebal Lembut
        </span>
      </div>
    );
  }

  return (
    <div
      className={`${className} flex flex-col items-center justify-center bg-[#F3EFE8] p-6 text-center select-none`}
    >
      <svg
        viewBox="0 0 220 150"
        className="w-40 h-28 mb-2"
        aria-hidden="true"
      >
        <rect x="42" y="30" width="136" height="92" rx="14" fill="#FFFFFF" stroke="#D6CFC2" strokeWidth="2" />
        <path d="M110 46 L124 68 L110 90 L96 68 Z" fill="#14532D" opacity="0.14" />
        <ellipse cx="92" cy="78" rx="20" ry="12" fill="#8B4513" />
        <ellipse cx="124" cy="76" rx="21" ry="13" fill="#A0522D" />
        <ellipse cx="108" cy="64" rx="19" ry="12" fill="#6E350F" />
        <path d="M66 104 H154" stroke="#D6CFC2" strokeWidth="2" />
      </svg>
      <span className="font-display text-base font-semibold text-[#1C1917] line-clamp-1">
        {product.name}
      </span>
      <span className="text-xs text-[#57534E] mt-0.5">
        {product.unit} · {product.origin}
      </span>
    </div>
  );
};
