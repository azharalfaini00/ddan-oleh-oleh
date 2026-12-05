import React, { useEffect, useState } from 'react';
import {
  ClipboardList,
  Compass,
  Droplets,
  Home,
  Settings,
  ShoppingBag,
  Type,
  X,
} from 'lucide-react';
import { AppView } from '../types';

interface RadialSidebarProps {
  currentView: AppView;
  cartTotalQuantity: number;
  pendingOrdersCount: number;
  largeText: boolean;
  onToggleLargeText: () => void;
  onNavigateStore: (categoryId?: string) => void;
  onNavigateOrders: () => void;
  onNavigateAdmin: () => void;
  onOpenCart: () => void;
}

interface RadialNode {
  id: string;
  label: string;
  sublabel?: string;
  angleDeg: number;
  icon: React.ReactNode;
  isActive: boolean;
  onClick: () => void;
}

export const RadialSidebar: React.FC<RadialSidebarProps> = ({
  currentView,
  cartTotalQuantity,
  pendingOrdersCount,
  largeText,
  onToggleLargeText,
  onNavigateStore,
  onNavigateOrders,
  onNavigateAdmin,
  onOpenCart,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  const radius = 162;

  const nodes: (RadialNode & { openTransformClass: string })[] = [
    {
      id: 'beranda',
      label: 'Beranda & Semua Produk',
      angleDeg: -68,
      openTransformClass: 'translate-x-[73px] -translate-y-[176px] scale-100 opacity-100',
      icon: <Home className="w-5 h-5" aria-hidden="true" />,
      isActive: currentView === AppView.STORE,
      onClick: () => {
        onNavigateStore('all');
        setIsOpen(false);
      },
    },
    {
      id: 'kurma-zamzam',
      label: 'Kurma & Air Zam-zam',
      angleDeg: -41,
      openTransformClass: 'translate-x-[134px] -translate-y-[132px] scale-100 opacity-100',
      icon: <Droplets className="w-5 h-5" aria-hidden="true" />,
      isActive: false,
      onClick: () => {
        onNavigateStore('kurma');
        setIsOpen(false);
      },
    },
    {
      id: 'keranjang',
      label: `Keranjang Belanja (${cartTotalQuantity})`,
      angleDeg: -14,
      openTransformClass: 'translate-x-[169px] -translate-y-[65px] scale-100 opacity-100',
      icon: <ShoppingBag className="w-5 h-5" aria-hidden="true" />,
      isActive: false,
      onClick: () => {
        onOpenCart();
        setIsOpen(false);
      },
    },
    {
      id: 'pesanan',
      label: 'Cek Pesanan Saya',
      angleDeg: 14,
      openTransformClass: 'translate-x-[169px] translate-y-[13px] scale-100 opacity-100',
      icon: <ClipboardList className="w-5 h-5" aria-hidden="true" />,
      isActive: currentView === AppView.MY_ORDERS,
      onClick: () => {
        onNavigateOrders();
        setIsOpen(false);
      },
    },
    {
      id: 'huruf',
      label: largeText ? 'Ukuran Huruf: Besar (Aktif)' : 'Perbesar Ukuran Huruf',
      angleDeg: 41,
      openTransformClass: 'translate-x-[134px] translate-y-[80px] scale-100 opacity-100',
      icon: <Type className="w-5 h-5" aria-hidden="true" />,
      isActive: largeText,
      onClick: () => {
        onToggleLargeText();
      },
    },
    {
      id: 'admin',
      label:
        pendingOrdersCount > 0
          ? `Panel Admin (${pendingOrdersCount} Menunggu)`
          : 'Panel Admin Toko',
      angleDeg: 68,
      openTransformClass: 'translate-x-[73px] translate-y-[124px] scale-100 opacity-100',
      icon: <Settings className="w-5 h-5" aria-hidden="true" />,
      isActive: currentView === AppView.ADMIN,
      onClick: () => {
        onNavigateAdmin();
        setIsOpen(false);
      },
    },
  ];

  return (
    <>
      {/* Backdrop when radial sidebar is expanded */}
      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          aria-hidden="true"
          className="fixed inset-0 z-40 bg-[#1C1917]/45 backdrop-blur-[2px] transition-opacity duration-150"
        />
      )}

      {/* Left-docked Radial Sidebar Hub */}
      <aside
        aria-label="Menu Samping Melingkar (Radial Sidebar)"
        className="fixed left-0 top-1/2 -translate-y-1/2 z-50 select-none"
      >
        <div className="relative flex items-center">
          {/* Decorative SVG Radial Arc Guide when open */}
          <svg
            width="230"
            height="420"
            viewBox="0 0 230 420"
            aria-hidden="true"
            className={`pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 transition-opacity duration-150 ${
              isOpen ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <circle
              cx="28"
              cy="210"
              r={radius}
              fill="none"
              stroke="#FFFFFF"
              strokeOpacity="0.45"
              strokeWidth="2"
              strokeDasharray="6 6"
            />
            <circle
              cx="28"
              cy="210"
              r="96"
              fill="none"
              stroke="#FFFFFF"
              strokeOpacity="0.22"
              strokeWidth="1.5"
            />
          </svg>

          {/* Radial Arc Action Items */}
          <div
            className={`relative ${
              isOpen ? 'pointer-events-auto' : 'pointer-events-none'
            }`}
          >
            {nodes.map((node) => (
              <div
                key={node.id}
                className={`absolute left-4 top-1/2 transition-all duration-200 ease-out ${
                  isOpen
                    ? node.openTransformClass
                    : 'translate-x-0 -translate-y-1/2 scale-50 opacity-0'
                }`}
              >
                <button
                  type="button"
                  onClick={node.onClick}
                  tabIndex={isOpen ? 0 : -1}
                  className={`group flex items-center gap-3 pr-4 pl-2 py-2 rounded-full shadow-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                    node.isActive
                      ? 'bg-[#14532D] text-white border-[#14532D]'
                      : 'bg-white text-[#1C1917] border-[#D6D3CD] hover:bg-[#F3EFE8]'
                  }`}
                >
                  <span
                    className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                      node.isActive
                        ? 'bg-white/20 text-white'
                        : 'bg-[#14532D]/10 text-[#14532D] group-hover:bg-[#14532D] group-hover:text-white'
                    }`}
                  >
                    {node.icon}
                  </span>
                  <span className="text-sm sm:text-base font-semibold whitespace-nowrap">
                    {node.label}
                  </span>
                </button>
              </div>
            ))}
          </div>

          {/* Primary Docked Radial Trigger Button */}
          <button
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            aria-expanded={isOpen}
            aria-label={isOpen ? 'Tutup Menu Melingkar' : 'Buka Menu Cepat Melingkar'}
            className={`relative z-10 ml-2.5 flex flex-col items-center justify-center w-16 h-20 sm:w-[72px] sm:h-[84px] rounded-2xl shadow-lg border-2 transition-transform duration-150 active:scale-95 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D] ${
              isOpen
                ? 'bg-[#1C1917] text-white border-white'
                : 'bg-[#14532D] text-white border-[#FAF8F5] hover:bg-[#0F3F22]'
            }`}
          >
            {isOpen ? (
              <>
                <X className="w-7 h-7" aria-hidden="true" />
                <span className="text-xs font-semibold mt-1 whitespace-nowrap">
                  Tutup
                </span>
              </>
            ) : (
              <>
                <Compass className="w-7 h-7" aria-hidden="true" />
                <span className="text-xs font-semibold mt-1 whitespace-nowrap">
                  Menu
                </span>
              </>
            )}
          </button>
        </div>
      </aside>
    </>
  );
};
