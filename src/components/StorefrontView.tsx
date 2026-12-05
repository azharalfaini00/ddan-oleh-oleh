import React, { useMemo, useState } from 'react';
import {
  Check,
  Eye,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  Type,
  X,
} from 'lucide-react';
import { HERO_IMAGE_PATH } from '../data/initialData';
import {
  CartItem,
  Category,
  DiscountPromo,
  DiscountType,
  Product,
} from '../types';
import { formatRupiah, getDiscountedPrice } from '../utils/format';
import { ProductVisual } from './ProductVisual';

interface StorefrontViewProps {
  products: Product[];
  categories: Category[];
  promos: DiscountPromo[];
  cart: CartItem[];
  activeCategory: string;
  largeText: boolean;
  onSelectCategory: (categoryId: string) => void;
  onToggleLargeText: () => void;
  onAddToCart: (productId: string, quantity?: number) => void;
  onUpdateCartQuantity: (productId: string, newQty: number) => void;
  onOpenCart: () => void;
}

export const StorefrontView: React.FC<StorefrontViewProps> = ({
  products,
  categories,
  promos,
  cart,
  activeCategory,
  largeText,
  onSelectCategory,
  onToggleLargeText,
  onAddToCart,
  onUpdateCartQuantity,
  onOpenCart,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [detailProduct, setDetailProduct] = useState<Product | null>(null);
  const [detailQty, setDetailQty] = useState<number>(1);
  const [recentAddedId, setRecentAddedId] = useState<string | null>(null);

  const categoryMap = useMemo(() => {
    const map = new Map<string, string>();
    categories.forEach((c) => map.set(c.id, c.name));
    return map;
  }, [categories]);

  const activePromos = useMemo(
    () => promos.filter((p) => p.isActive),
    [promos]
  );

  const filteredProducts = useMemo(() => {
    return products.filter((item) => {
      const matchCat =
        activeCategory === 'all' || item.categoryId === activeCategory;
      const q = searchQuery.trim().toLowerCase();
      const matchSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.origin.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [products, activeCategory, searchQuery]);

  const getCartQuantity = (productId: string): number => {
    const found = cart.find((c) => c.productId === productId);
    return found ? found.quantity : 0;
  };

  const handleQuickAdd = (productId: string) => {
    onAddToCart(productId, 1);
    setRecentAddedId(productId);
    window.setTimeout(() => {
      setRecentAddedId((prev) => (prev === productId ? null : prev));
    }, 1200);
  };

  const openDetailModal = (product: Product) => {
    setDetailProduct(product);
    setDetailQty(1);
  };

  return (
    <div id="beranda" className="pb-20">
      {/* Section 1: Storefront Hero Split */}
      <section className="max-w-[1280px] mx-auto pl-20 sm:pl-24 pr-5 sm:pr-8 pt-8 sm:pt-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Left Hero Narrative */}
          <div className="lg:col-span-6 flex flex-col justify-between bg-white border border-[#E5E0D8] rounded-2xl p-7 sm:p-10">
            <div>
              <p className="text-sm font-medium text-[#57534E] mb-3">
                Pusat Oleh-Oleh Haji & Umrah Terpercaya · Asli Tanah Suci
              </p>
              <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.65rem] font-bold text-[#1C1917] leading-[1.18] balance-text">
                Kurma Pilihan, Air Zam-zam Murni, dan Oleh-Oleh Mekkah Tanpa Repot
              </h1>
              <p className="mt-4 text-base sm:text-lg text-[#44403C] leading-relaxed">
                Dirancang dengan huruf yang jelas dan langkah pemesanan sederhana
                agar Bapak, Ibu, serta keluarga dapat berbelanja oleh-oleh Tanah
                Suci dengan tenang dari rumah.
              </p>
            </div>

            <div className="mt-8 pt-6 border-t border-[#ECE7DF] flex flex-wrap items-center gap-4">
              <a
                href="#katalog-produk"
                className="inline-flex items-center justify-center px-6 py-3.5 text-base font-semibold text-white bg-[#14532D] rounded-xl hover:bg-[#0F3F22] transition-colors whitespace-nowrap shrink-0"
              >
                Lihat Semua Oleh-Oleh
              </a>
              <button
                type="button"
                onClick={onToggleLargeText}
                className={`inline-flex items-center gap-2 px-5 py-3.5 text-base font-semibold rounded-xl border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  largeText
                    ? 'bg-[#1C1917] text-white border-[#1C1917]'
                    : 'bg-[#FAF8F5] text-[#1C1917] border-[#D6D3CD] hover:bg-[#EFECE6]'
                }`}
              >
                <Type className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>
                  {largeText ? 'Huruf Besar: Aktif' : 'Perbesar Huruf'}
                </span>
              </button>
            </div>
          </div>

          {/* Right Hero Photography */}
          <div className="lg:col-span-6 rounded-2xl overflow-hidden border border-[#E5E0D8] bg-[#EFEBE3] min-h-[280px] sm:min-h-[360px]">
            {!heroImgFailed ? (
              <img
                src={HERO_IMAGE_PATH}
                alt="Hidangan kurma Ajwa, air Zam-zam dalam teko kaca, dan tasbih kayu di atas meja batu hangat"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgFailed(true)}
                className="w-full h-full lg:h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-10 text-center bg-[#F3EFE8]">
                <span className="font-display text-2xl font-bold text-[#14532D]">
                  Al-Barakah Oleh-Oleh Mekkah
                </span>
                <span className="text-base text-[#57534E] mt-2">
                  Kurma Ajwa · Kurma Sukari · Air Zam-zam · Sajadah Rawdah
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Full-Width 4-Column Trust & Clarity Strip */}
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 bg-white border border-[#E5E0D8] rounded-2xl p-6">
          <div className="sm:pr-4 sm:border-r border-[#ECE7DF]">
            <p className="text-base font-bold text-[#1C1917]">
              100% Asli Tanah Suci
            </p>
            <p className="text-sm text-[#57534E] mt-1">
              Didatangkan resmi dari kebun Madinah, Qassim, dan Mekkah.
            </p>
          </div>
          <div className="lg:pr-4 lg:border-r border-[#ECE7DF]">
            <p className="text-base font-bold text-[#1C1917]">
              Ramah Untuk Orang Tua
            </p>
            <p className="text-sm text-[#57534E] mt-1">
              Tombol besar, tulisan jelas, serta menu melingkar praktis di kiri.
            </p>
          </div>
          <div className="sm:pr-4 sm:border-r border-[#ECE7DF]">
            <p className="text-base font-bold text-[#1C1917]">
              Pembayaran ATM Aman
            </p>
            <p className="text-sm text-[#57534E] mt-1">
              Pengecekan otomatis kesesuaian nominal bukti transfer.
            </p>
          </div>
          <div>
            <p className="text-base font-bold text-[#1C1917]">
              Kemasan Berlapis Rapi
            </p>
            <p className="text-sm text-[#57534E] mt-1">
              Galon Zam-zam dan kotak kurma dilapisi pelindung tahan benturan.
            </p>
          </div>
        </div>
      </section>

      {/* Section 2: Featured Product Catalog */}
      <section
        id="katalog-produk"
        className="max-w-[1280px] mx-auto pl-20 sm:pl-24 pr-5 sm:pr-8 mt-14"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#E5E0D8]">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1C1917]">
              Katalog Oleh-Oleh Mekkah & Madinah
            </h2>
            <p className="text-base text-[#57534E] mt-1">
              Pilih jenis kurma, air Zam-zam, atau perlengkapan ibadah sesuai kebutuhan keluarga.
            </p>
          </div>

          {/* Search Input */}
          <div className="relative w-full md:w-80">
            <Search
              className="w-5 h-5 text-[#78716C] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari kurma, zam-zam, sajadah..."
              aria-label="Cari produk oleh-oleh"
              className="w-full pl-11 pr-4 py-3 bg-white border border-[#D6D3CD] rounded-xl text-base text-[#1C1917] placeholder:text-[#78716C] focus:outline-none focus:border-[#14532D] focus:ring-2 focus:ring-[#14532D]/20"
            />
          </div>
        </div>

        {/* Interactive Category Filter Controls */}
        <div className="mt-6 flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onSelectCategory('all')}
            className={`px-4 py-2.5 text-base font-semibold rounded-xl border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeCategory === 'all'
                ? 'bg-[#14532D] text-white border-[#14532D]'
                : 'bg-white text-[#44403C] border-[#D6D3CD] hover:bg-[#F3EFE8]'
            }`}
          >
            Semua Oleh-Oleh ({products.length})
          </button>
          {categories.map((cat) => {
            const count = products.filter((p) => p.categoryId === cat.id).length;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelectCategory(cat.id)}
                className={`px-4 py-2.5 text-base font-semibold rounded-xl border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeCategory === cat.id
                    ? 'bg-[#14532D] text-white border-[#14532D]'
                    : 'bg-white text-[#44403C] border-[#D6D3CD] hover:bg-[#F3EFE8]'
                }`}
              >
                {cat.name} ({count})
              </button>
            );
          })}
        </div>

        {/* Clean Unboxed Promo Info Line */}
        {activePromos.length > 0 && (
          <div className="mt-4 text-sm sm:text-base text-[#44403C]">
            <span className="font-semibold text-[#14532D]">
              Kupon Diskon Belanja Tersedia:
            </span>{' '}
            {activePromos.map((promo, idx) => (
              <React.Fragment key={promo.id}>
                {idx > 0 && <span aria-hidden="true"> · </span>}
                <span>
                  <strong className="font-mono-num">{promo.code}</strong> (
                  {promo.type === DiscountType.PERCENTAGE
                    ? `Hemat ${promo.value}%`
                    : `Potongan ${formatRupiah(promo.value)}`}
                  , min. {formatRupiah(promo.minPurchase)})
                </span>
              </React.Fragment>
            ))}
          </div>
        )}

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="mt-8 bg-white border border-[#E5E0D8] rounded-2xl p-12 text-center">
            <p className="text-lg font-semibold text-[#1C1917]">
              Produk yang dicari belum ditemukan.
            </p>
            <p className="text-base text-[#57534E] mt-1">
              Silakan hapus kata pencarian atau pilih kategori Semua Oleh-Oleh.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                onSelectCategory('all');
              }}
              className="mt-5 px-5 py-3 bg-[#14532D] text-white text-base font-semibold rounded-xl hover:bg-[#0F3F22] transition-colors cursor-pointer"
            >
              Tampilkan Semua Produk
            </button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-7">
            {filteredProducts.map((product) => {
              const finalPrice = getDiscountedPrice(product);
              const qtyInCart = getCartQuantity(product.id);
              const catName = categoryMap.get(product.categoryId) || 'Oleh-Oleh';
              const isJustAdded = recentAddedId === product.id;

              return (
                <article
                  key={product.id}
                  className="group flex flex-col bg-white border border-[#E5E0D8] rounded-2xl overflow-hidden transition-transform duration-150 hover:-translate-y-0.5 hover:shadow-md"
                >
                  {/* 4:3 Product Visual */}
                  <div
                    onClick={() => openDetailModal(product)}
                    className="aspect-[4/3] w-full overflow-hidden bg-[#F3EFE8] cursor-pointer"
                  >
                    <ProductVisual product={product} />
                  </div>

                  {/* Card Body */}
                  <div className="flex flex-col flex-1 p-6">
                    {/* Unboxed Metadata with typographic separators */}
                    <div className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm text-[#57534E]">
                      <span>{catName}</span>
                      <span aria-hidden="true">·</span>
                      <span>{product.unit}</span>
                      {product.discountPercent > 0 && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-semibold text-[#B45309]">
                            Hemat {product.discountPercent}%
                          </span>
                        </>
                      )}
                    </div>

                    <h3 className="mt-2 text-lg sm:text-xl font-bold text-[#1C1917] leading-snug">
                      <button
                        type="button"
                        onClick={() => openDetailModal(product)}
                        className="text-left hover:text-[#14532D] transition-colors cursor-pointer"
                      >
                        {product.name}
                      </button>
                    </h3>

                    <p className="mt-2 text-sm sm:text-base text-[#44403C] line-clamp-2 leading-relaxed">
                      {product.description}
                    </p>

                    {/* Price Row */}
                    <div className="mt-auto pt-5">
                      <div className="flex items-baseline gap-2.5">
                        <span className="font-mono-num text-xl sm:text-2xl font-bold text-[#14532D]">
                          {formatRupiah(finalPrice)}
                        </span>
                        {product.discountPercent > 0 && (
                          <span className="font-mono-num text-sm text-[#78716C] line-through">
                            {formatRupiah(product.price)}
                          </span>
                        )}
                      </div>
                      <p className="text-xs sm:text-sm text-[#57534E] mt-1 tabular-nums">
                        Asal: {product.origin} · Stok tersedia: {product.stock}
                      </p>

                      {/* Action Controls */}
                      <div className="mt-4 flex items-center gap-2.5">
                        {qtyInCart > 0 ? (
                          <div className="flex-1 flex items-center justify-between bg-[#FAF8F5] border border-[#14532D] rounded-xl px-2 py-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateCartQuantity(product.id, qtyInCart - 1)
                              }
                              aria-label={`Kurangi jumlah ${product.name}`}
                              className="w-10 h-10 rounded-lg bg-white border border-[#D6D3CD] flex items-center justify-center text-[#1C1917] hover:bg-[#EFECE6] cursor-pointer"
                            >
                              <Minus className="w-5 h-5" aria-hidden="true" />
                            </button>
                            <span className="text-base font-bold text-[#14532D] tabular-nums px-2 whitespace-nowrap">
                              {qtyInCart} di Keranjang
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateCartQuantity(
                                  product.id,
                                  Math.min(product.stock, qtyInCart + 1)
                                )
                              }
                              aria-label={`Tambah jumlah ${product.name}`}
                              className="w-10 h-10 rounded-lg bg-[#14532D] flex items-center justify-center text-white hover:bg-[#0F3F22] cursor-pointer"
                            >
                              <Plus className="w-5 h-5" aria-hidden="true" />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            disabled={product.stock <= 0}
                            onClick={() => handleQuickAdd(product.id)}
                            className="flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 px-4 py-3 bg-[#14532D] text-white text-base font-semibold rounded-xl hover:bg-[#0F3F22] disabled:bg-[#A8A29E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            {isJustAdded ? (
                              <>
                                <Check className="w-5 h-5" aria-hidden="true" />
                                <span>Masuk Keranjang</span>
                              </>
                            ) : (
                              <>
                                <ShoppingBag
                                  className="w-5 h-5"
                                  aria-hidden="true"
                                />
                                <span>
                                  {product.stock > 0 ? 'Beli / Tambah' : 'Stok Habis'}
                                </span>
                              </>
                            )}
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => openDetailModal(product)}
                          aria-label={`Lihat rincian ${product.name}`}
                          className="min-h-[48px] inline-flex items-center justify-center gap-1.5 px-3.5 py-3 bg-[#FAF8F5] text-[#1C1917] border border-[#D6D3CD] text-sm font-semibold rounded-xl hover:bg-[#EFECE6] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <Eye className="w-4 h-4" aria-hidden="true" />
                          <span>Detail</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Section 3: Simple 3-Step Elderly Shopping Guide & Verified Testimonials */}
      <section className="max-w-[1280px] mx-auto pl-20 sm:pl-24 pr-5 sm:pr-8 mt-16">
        <div className="bg-white border border-[#E5E0D8] rounded-2xl p-7 sm:p-10">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1C1917]">
              Cara Pesan Sangat Mudah dalam 3 Langkah
            </h2>
            <p className="text-base text-[#57534E] mt-2">
              Tidak perlu membuat akun atau kata sandi yang rumit. Cukup pilih
              barang, transfer sesuai nominal tepat, lalu kirim foto bukti struk.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6 pb-8 border-b border-[#ECE7DF]">
            <div>
              <p className="font-display text-xl font-bold text-[#14532D]">
                01. Pilih Oleh-Oleh
              </p>
              <p className="text-base text-[#44403C] mt-2 leading-relaxed">
                Tekan tombol <strong>Beli / Tambah</strong> pada kurma, air
                Zam-zam, atau sajadah yang diinginkan, lalu buka tombol{' '}
                <strong>Keranjang</strong> di kanan atas.
              </p>
            </div>
            <div>
              <p className="font-display text-xl font-bold text-[#14532D]">
                02. Transfer Sesuai Nominal
              </p>
              <p className="text-base text-[#44403C] mt-2 leading-relaxed">
                Pilih rekening ATM resmi kami (BSI, Mandiri, atau BCA). Pastikan
                nominal rupiah yang ditransfer <strong>sama persis</strong> dengan
                angka tagihan.
              </p>
            </div>
            <div>
              <p className="font-display text-xl font-bold text-[#14532D]">
                03. Unggah Bukti Pembayaran
              </p>
              <p className="text-base text-[#44403C] mt-2 leading-relaxed">
                Lampirkan foto struk ATM atau tangkapan layar transfer. Jika
                nominal sesuai, pesanan langsung masuk untuk dikonfirmasi Admin.
              </p>
            </div>
          </div>

          {/* Claim-to-Proof Adjacent Testimonials */}
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
            <blockquote className="p-5 rounded-xl bg-[#FAF8F5] border border-[#ECE7DF]">
              <p className="text-base text-[#1C1917] leading-relaxed">
                “Biasanya saya minta bantuan cucu kalau belanja di internet,
                tetapi di Al-Barakah tulisannya besar dan jelas. Kurma Sukari dan
                Air Zam-zam 5 liter sampai di Surabaya dalam keadaan segel utuh
                sebelum acara tasyakuran.”
              </p>
              <footer className="mt-3 text-sm font-semibold text-[#57534E]">
                Hj. Siti Maryam (64 Tahun) · Pensiunan Guru, Surabaya
              </footer>
            </blockquote>
            <blockquote className="p-5 rounded-xl bg-[#FAF8F5] border border-[#ECE7DF]">
              <p className="text-base text-[#1C1917] leading-relaxed">
                “Kemarin saya sempat salah ketik angka waktu kirim bukti transfer,
                sistem langsung memberi tahu bagian mana yang kurang sehingga bisa
                langsung saya perbaiki. Kurma Ajwa-nya asli lembut dan segar.”
              </p>
              <footer className="mt-3 text-sm font-semibold text-[#57534E]">
                Drs. H. Burhanuddin (68 Tahun) · Pengurus Majelis Taklim, Yogyakarta
              </footer>
            </blockquote>
          </div>
        </div>
      </section>

      {/* Product Detail Modal (Contiguous Purchase Module) */}
      {detailProduct && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="judul-detail-produk"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#1C1917]/60 backdrop-blur-[2px]"
        >
          <div className="bg-white border border-[#E5E0D8] rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#ECE7DF]">
              <span className="text-sm font-semibold text-[#57534E]">
                Rincian Oleh-Oleh Tanah Suci
              </span>
              <button
                type="button"
                onClick={() => setDetailProduct(null)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold text-[#1C1917] hover:bg-[#F3EFE8] cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
                <span>Tutup</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 p-6 sm:p-8 items-start">
              <div className="md:col-span-6 aspect-[4/3] rounded-xl overflow-hidden border border-[#E5E0D8] bg-[#F3EFE8]">
                <ProductVisual product={detailProduct} />
              </div>

              <div className="md:col-span-6 flex flex-col">
                <p className="text-sm text-[#57534E]">
                  {categoryMap.get(detailProduct.categoryId) || 'Oleh-Oleh'} ·{' '}
                  {detailProduct.unit} · {detailProduct.origin}
                </p>
                <h3
                  id="judul-detail-produk"
                  className="font-display text-2xl font-bold text-[#1C1917] mt-1.5"
                >
                  {detailProduct.name}
                </h3>

                <div className="mt-3 flex items-baseline gap-3">
                  <span className="font-mono-num text-2xl font-bold text-[#14532D]">
                    {formatRupiah(getDiscountedPrice(detailProduct))}
                  </span>
                  {detailProduct.discountPercent > 0 && (
                    <>
                      <span className="font-mono-num text-base text-[#78716C] line-through">
                        {formatRupiah(detailProduct.price)}
                      </span>
                      <span className="text-sm font-semibold text-[#B45309]">
                        Hemat {detailProduct.discountPercent}%
                      </span>
                    </>
                  )}
                </div>

                <p className="mt-4 text-base text-[#44403C] leading-relaxed">
                  {detailProduct.description}
                </p>
                <p className="mt-3 text-sm text-[#57534E] leading-relaxed">
                  <strong>Keunggulan:</strong> {detailProduct.benefits}
                </p>

                <div className="mt-6 pt-5 border-t border-[#ECE7DF]">
                  <label className="block text-sm font-semibold text-[#1C1917] mb-2">
                    Jumlah Pesanan (Stok: {detailProduct.stock})
                  </label>
                  <div className="flex items-center gap-3">
                    <div className="inline-flex items-center border border-[#D6D3CD] rounded-xl bg-[#FAF8F5] p-1">
                      <button
                        type="button"
                        onClick={() => setDetailQty((q) => Math.max(1, q - 1))}
                        aria-label="Kurangi jumlah"
                        className="w-11 h-11 rounded-lg bg-white border border-[#D6D3CD] flex items-center justify-center hover:bg-[#EFECE6] cursor-pointer"
                      >
                        <Minus className="w-5 h-5" />
                      </button>
                      <span className="w-12 text-center font-mono-num text-lg font-bold">
                        {detailQty}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setDetailQty((q) =>
                            Math.min(detailProduct.stock, q + 1)
                          )
                        }
                        aria-label="Tambah jumlah"
                        className="w-11 h-11 rounded-lg bg-white border border-[#D6D3CD] flex items-center justify-center hover:bg-[#EFECE6] cursor-pointer"
                      >
                        <Plus className="w-5 h-5" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        onAddToCart(detailProduct.id, detailQty);
                        setDetailProduct(null);
                        onOpenCart();
                      }}
                      className="flex-1 min-h-[52px] px-5 py-3 bg-[#14532D] text-white text-base font-semibold rounded-xl hover:bg-[#0F3F22] transition-colors whitespace-nowrap cursor-pointer"
                    >
                      Masukkan Keranjang
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
