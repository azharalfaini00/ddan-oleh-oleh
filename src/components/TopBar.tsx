import React from 'react';
import { ShoppingBag } from 'lucide-react';
import { AppView } from '../types';

interface TopBarProps {
  currentView: AppView;
  activeCategoryFilter: string;
  cartTotalQuantity: number;
  pendingOrdersCount: number;
  onNavigateStore: (categoryId?: string) => void;
  onNavigateOrders: () => void;
  onNavigateAdmin: () => void;
  onOpenCart: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  currentView,
  activeCategoryFilter,
  cartTotalQuantity,
  pendingOrdersCount,
  onNavigateStore,
  onNavigateOrders,
  onNavigateAdmin,
  onOpenCart,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-[#FAF8F5]/95 backdrop-blur-sm border-b border-[#E5E0D8]">
      <div className="max-w-[1280px] mx-auto flex items-center justify-between gap-8 px-5 sm:px-8 py-4">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#beranda"
          onClick={(e) => {
            e.preventDefault();
            onNavigateStore('all');
          }}
          className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#14532D] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#14532D]"
        >
          Al-Barakah Mekkah
        </a>

        {/* Zone 2: 5 concise single-line text navigation links */}
        <nav
          aria-label="Navigasi Utama"
          className="hidden lg:flex items-center gap-7 text-base font-medium text-[#44403C]"
        >
          <button
            type="button"
            onClick={() => onNavigateStore('all')}
            className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              currentView === AppView.STORE && activeCategoryFilter === 'all'
                ? 'border-[#14532D] text-[#14532D] font-semibold'
                : 'border-transparent hover:text-[#14532D] hover:border-[#14532D]/40'
            }`}
          >
            Semua Katalog
          </button>
          <button
            type="button"
            onClick={() => onNavigateStore('kurma')}
            className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              currentView === AppView.STORE && activeCategoryFilter === 'kurma'
                ? 'border-[#14532D] text-[#14532D] font-semibold'
                : 'border-transparent hover:text-[#14532D] hover:border-[#14532D]/40'
            }`}
          >
            Jenis Kurma
          </button>
          <button
            type="button"
            onClick={() => onNavigateStore('zamzam')}
            className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              currentView === AppView.STORE && activeCategoryFilter === 'zamzam'
                ? 'border-[#14532D] text-[#14532D] font-semibold'
                : 'border-transparent hover:text-[#14532D] hover:border-[#14532D]/40'
            }`}
          >
            Air Zam-zam
          </button>
          <button
            type="button"
            onClick={onNavigateOrders}
            className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              currentView === AppView.MY_ORDERS
                ? 'border-[#14532D] text-[#14532D] font-semibold'
                : 'border-transparent hover:text-[#14532D] hover:border-[#14532D]/40'
            }`}
          >
            Pesanan Saya
          </button>
          <button
            type="button"
            onClick={onNavigateAdmin}
            className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              currentView === AppView.ADMIN
                ? 'border-[#14532D] text-[#14532D] font-semibold'
                : 'border-transparent hover:text-[#14532D] hover:border-[#14532D]/40'
            }`}
          >
            {pendingOrdersCount > 0
              ? `Panel Admin (${pendingOrdersCount})`
              : 'Panel Admin'}
          </button>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex items-center gap-2.5 px-5 py-3 text-base font-semibold text-white bg-[#14532D] rounded-xl hover:bg-[#0F3F22] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D]"
          >
            <ShoppingBag className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span className="tabular-nums">
              Keranjang ({cartTotalQuantity})
            </span>
          </button>
        </div>
      </div>
    </header>
  );
};
