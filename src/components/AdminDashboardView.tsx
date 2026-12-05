import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  CreditCard,
  Edit3,
  FileImage,
  FolderPlus,
  PackagePlus,
  Percent,
  Plus,
  Trash2,
  Truck,
  Upload,
  X,
} from 'lucide-react';
import {
  BankAccount,
  Category,
  DiscountPromo,
  DiscountType,
  Order,
  OrderStatus,
  Product,
} from '../types';
import {
  formatOrderDate,
  formatRupiah,
  formatThousands,
  getDiscountedPrice,
  parseDigitsToNumber,
} from '../utils/format';
import { ProductVisual } from './ProductVisual';

interface AdminDashboardViewProps {
  orders: Order[];
  products: Product[];
  categories: Category[];
  banks: BankAccount[];
  promos: DiscountPromo[];
  onUpdateOrderStatus: (
    orderId: string,
    status: OrderStatus,
    adminNote?: string
  ) => void;
  onSaveProduct: (product: Product) => void;
  onDeleteProduct: (productId: string) => void;
  onSaveCategory: (category: Category) => void;
  onDeleteCategory: (categoryId: string) => void;
  onSaveBank: (bank: BankAccount) => void;
  onDeleteBank: (bankId: string) => void;
  onSavePromo: (promo: DiscountPromo) => void;
  onDeletePromo: (promoId: string) => void;
  onResetSampleData: () => void;
}

enum AdminTab {
  ORDERS = 'ORDERS',
  PRODUCTS = 'PRODUCTS',
  CATEGORIES = 'CATEGORIES',
  DISCOUNTS = 'DISCOUNTS',
  BANKS = 'BANKS',
}

export const AdminDashboardView: React.FC<AdminDashboardViewProps> = ({
  orders,
  products,
  categories,
  banks,
  promos,
  onUpdateOrderStatus,
  onSaveProduct,
  onDeleteProduct,
  onSaveCategory,
  onDeleteCategory,
  onSaveBank,
  onDeleteBank,
  onSavePromo,
  onDeletePromo,
  onResetSampleData,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>(AdminTab.ORDERS);
  const [orderFilter, setOrderFilter] = useState<string>('ALL');
  const [previewOrderProof, setPreviewOrderProof] = useState<Order | null>(
    null
  );
  const [bannerNotice, setBannerNotice] = useState<string>('');

  // Product Form State
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [prdName, setPrdName] = useState('');
  const [prdCategory, setPrdCategory] = useState(categories[0]?.id || 'kurma');
  const [prdPriceRaw, setPrdPriceRaw] = useState('');
  const [prdDiscount, setPrdDiscount] = useState('0');
  const [prdUnit, setPrdUnit] = useState('Kotak 500 gram');
  const [prdOrigin, setPrdOrigin] = useState('Mekkah & Madinah');
  const [prdStock, setPrdStock] = useState('25');
  const [prdDesc, setPrdDesc] = useState('');
  const [prdBenefits, setPrdBenefits] = useState('');
  const [prdImageUrl, setPrdImageUrl] = useState('');
  const [prdPhotoLabel, setPrdPhotoLabel] = useState('');

  // Category Form State
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(
    null
  );
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');

  // Promo Form State
  const [promoCode, setPromoCode] = useState('');
  const [promoTitle, setPromoTitle] = useState('');
  const [promoType, setPromoType] = useState<DiscountType>(
    DiscountType.PERCENTAGE
  );
  const [promoValueRaw, setPromoValueRaw] = useState('');
  const [promoMinRaw, setPromoMinRaw] = useState('150.000');

  // Bank ATM Form State
  const [editingBankId, setEditingBankId] = useState<string | null>(null);
  const [bankName, setBankName] = useState('');
  const [bankCode, setBankCode] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [accountHolder, setAccountHolder] = useState('');
  const [branchNote, setBranchNote] = useState('');

  const showNotice = (msg: string) => {
    setBannerNotice(msg);
    window.setTimeout(() => {
      setBannerNotice((prev) => (prev === msg ? '' : prev));
    }, 3000);
  };

  // Metrics
  const stats = useMemo(() => {
    const waiting = orders.filter(
      (o) => o.status === OrderStatus.WAITING_CONFIRMATION
    ).length;
    const failed = orders.filter(
      (o) => o.status === OrderStatus.PAYMENT_FAILED
    ).length;
    const confirmedList = orders.filter(
      (o) =>
        o.status === OrderStatus.CONFIRMED ||
        o.status === OrderStatus.SHIPPED ||
        o.status === OrderStatus.COMPLETED
    );
    const revenue = confirmedList.reduce((acc, o) => acc + o.expectedTotal, 0);
    return {
      waiting,
      failed,
      confirmedCount: confirmedList.length,
      revenue,
    };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    if (orderFilter === 'WAITING') {
      return orders.filter(
        (o) => o.status === OrderStatus.WAITING_CONFIRMATION
      );
    }
    if (orderFilter === 'FAILED') {
      return orders.filter(
        (o) =>
          o.status === OrderStatus.PAYMENT_FAILED ||
          o.status === OrderStatus.REJECTED
      );
    }
    if (orderFilter === 'CONFIRMED') {
      return orders.filter(
        (o) =>
          o.status === OrderStatus.CONFIRMED ||
          o.status === OrderStatus.SHIPPED ||
          o.status === OrderStatus.COMPLETED
      );
    }
    return orders;
  }, [orders, orderFilter]);

  // Product Handlers
  const handleProductPhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPrdPhotoLabel(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPrdImageUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const resetProductForm = () => {
    setEditingProductId(null);
    setPrdName('');
    setPrdCategory(categories[0]?.id || 'kurma');
    setPrdPriceRaw('');
    setPrdDiscount('0');
    setPrdUnit('Kotak 500 gram');
    setPrdOrigin('Mekkah & Madinah');
    setPrdStock('25');
    setPrdDesc('');
    setPrdBenefits('');
    setPrdImageUrl('');
    setPrdPhotoLabel('');
  };

  const startEditProduct = (p: Product) => {
    setEditingProductId(p.id);
    setPrdName(p.name);
    setPrdCategory(p.categoryId);
    setPrdPriceRaw(formatThousands(p.price));
    setPrdDiscount(String(p.discountPercent));
    setPrdUnit(p.unit);
    setPrdOrigin(p.origin);
    setPrdStock(String(p.stock));
    setPrdDesc(p.description);
    setPrdBenefits(p.benefits);
    setPrdImageUrl(p.imageUrl || '');
    setPrdPhotoLabel(p.imageUrl ? 'Foto saat ini tersimpan' : '');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmitProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const price = parseDigitsToNumber(prdPriceRaw);
    if (!prdName.trim() || price <= 0) {
      showNotice('Mohon lengkapi nama produk dan harga jual.');
      return;
    }
    const discountNum = Math.min(90, Math.max(0, parseInt(prdDiscount, 10) || 0));
    const stockNum = Math.max(0, parseInt(prdStock, 10) || 0);

    const newPrd: Product = {
      id: editingProductId || `prd-${Date.now()}`,
      name: prdName.trim(),
      categoryId: prdCategory || categories[0]?.id || 'kurma',
      price,
      discountPercent: discountNum,
      unit: prdUnit.trim() || 'Kemasan Standar',
      origin: prdOrigin.trim() || 'Tanah Suci',
      stock: stockNum,
      description:
        prdDesc.trim() ||
        'Oleh-oleh pilihan asli Mekkah dan Madinah dengan kualitas terjaga.',
      benefits:
        prdBenefits.trim() ||
        'Dikemas higienis dan aman untuk seluruh anggota keluarga.',
      imageUrl: prdImageUrl.trim() || undefined,
    };

    onSaveProduct(newPrd);
    resetProductForm();
    showNotice(
      editingProductId
        ? 'Data produk berhasil diperbarui.'
        : 'Produk baru beserta foto berhasil ditambahkan ke katalog.'
    );
  };

  // Category Handlers
  const handleSubmitCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName.trim()) {
      showNotice('Nama kategori wajib diisi.');
      return;
    }
    const slugId =
      editingCategoryId ||
      catName
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-') +
        '-' +
        Math.floor(10 + Math.random() * 89);

    onSaveCategory({
      id: slugId,
      name: catName.trim(),
      description:
        catDesc.trim() || 'Koleksi oleh-oleh pilihan dari Tanah Suci.',
    });
    setEditingCategoryId(null);
    setCatName('');
    setCatDesc('');
    showNotice('Kategori berhasil disimpan.');
  };

  // Promo Handlers
  const handleSubmitPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCode = promoCode.trim().toUpperCase().replace(/\s+/g, '');
    const val = parseDigitsToNumber(promoValueRaw);
    const min = parseDigitsToNumber(promoMinRaw);
    if (!cleanCode || val <= 0) {
      showNotice('Mohon isi kode diskon dan nilai potongan.');
      return;
    }
    onSavePromo({
      id: `promo-${Date.now()}`,
      code: cleanCode,
      title: promoTitle.trim() || `Promo ${cleanCode}`,
      type: promoType,
      value: promoType === DiscountType.PERCENTAGE ? Math.min(90, val) : val,
      minPurchase: min,
      isActive: true,
    });
    setPromoCode('');
    setPromoTitle('');
    setPromoValueRaw('');
    showNotice(`Kupon diskon ${cleanCode} berhasil ditambahkan.`);
  };

  // Bank ATM Handlers
  const handleSubmitBank = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bankName.trim() || !accountNumber.trim() || !accountHolder.trim()) {
      showNotice('Nama Bank, Nomor Rekening, dan Atas Nama wajib diisi.');
      return;
    }
    onSaveBank({
      id: editingBankId || `bank-${Date.now()}`,
      bankName: bankName.trim(),
      bankCode: bankCode.trim() || '000',
      accountNumber: accountNumber.trim(),
      accountHolder: accountHolder.trim(),
      branchNote: branchNote.trim() || 'Menerima Transfer ATM & Mobile Banking',
      isActive: true,
    });
    setEditingBankId(null);
    setBankName('');
    setBankCode('');
    setAccountNumber('');
    setAccountHolder('');
    setBranchNote('');
    showNotice('Rekening ATM pembayaran berhasil disimpan.');
  };

  return (
    <section className="max-w-[1280px] mx-auto pl-20 sm:pl-24 pr-5 sm:pr-8 py-10 pb-20">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#E5E0D8]">
        <div>
          <p className="text-sm font-medium text-[#57534E]">
            Pengelolaan Toko Oleh-Oleh Al-Barakah
          </p>
          <h1 className="font-display text-3xl font-bold text-[#1C1917] mt-1">
            Panel Admin & Konfirmasi Pembayaran
          </h1>
        </div>
        <button
          type="button"
          onClick={() => {
            onResetSampleData();
            showNotice('Data contoh toko telah dikembalikan ke pengaturan awal.');
          }}
          className="px-4 py-2.5 bg-white border border-[#D6D3CD] text-sm font-semibold text-[#57534E] rounded-xl hover:bg-[#EFECE6] whitespace-nowrap shrink-0 cursor-pointer"
        >
          Kembalikan Data Awal
        </button>
      </div>

      {bannerNotice && (
        <div className="mt-5 p-4 rounded-xl bg-[#14532D] text-white text-base font-semibold flex items-center justify-between">
          <span>{bannerNotice}</span>
          <button
            type="button"
            onClick={() => setBannerNotice('')}
            className="p-1 hover:bg-white/15 rounded-lg cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Summary KPI Strip */}
      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#E5E0D8] rounded-2xl p-5">
          <p className="text-sm text-[#57534E]">Menunggu Konfirmasi Admin</p>
          <p className="font-mono-num text-3xl font-bold text-[#B45309] mt-1">
            {stats.waiting} Pesanan
          </p>
        </div>
        <div className="bg-white border border-[#E5E0D8] rounded-2xl p-5">
          <p className="text-sm text-[#57534E]">Gagal (Nominal Berbeda)</p>
          <p className="font-mono-num text-3xl font-bold text-[#DC2626] mt-1">
            {stats.failed} Pesanan
          </p>
        </div>
        <div className="bg-white border border-[#E5E0D8] rounded-2xl p-5">
          <p className="text-sm text-[#57534E]">Pesanan Dikonfirmasi</p>
          <p className="font-mono-num text-3xl font-bold text-[#14532D] mt-1">
            {stats.confirmedCount} Pesanan
          </p>
        </div>
        <div className="bg-white border border-[#E5E0D8] rounded-2xl p-5">
          <p className="text-sm text-[#57534E]">Total Pembayaran Sah</p>
          <p className="font-mono-num text-2xl font-bold text-[#1C1917] mt-1.5">
            {formatRupiah(stats.revenue)}
          </p>
        </div>
      </div>

      {/* Admin Section Navigation Tabs */}
      <div className="mt-8 flex flex-wrap gap-2 p-1.5 bg-white border border-[#E5E0D8] rounded-2xl">
        <button
          type="button"
          onClick={() => setActiveTab(AdminTab.ORDERS)}
          className={`inline-flex items-center gap-2 px-4 py-3 rounded-xl text-base font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            activeTab === AdminTab.ORDERS
              ? 'bg-[#14532D] text-white'
              : 'text-[#44403C] hover:bg-[#FAF8F5]'
          }`}
        >
          <CheckCircle2 className="w-5 h-5" />
          <span>Konfirmasi Pesanan ({orders.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab(AdminTab.PRODUCTS)}
          className={`inline-flex items-center gap-2 px-4 py-3 rounded-xl text-base font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            activeTab === AdminTab.PRODUCTS
              ? 'bg-[#14532D] text-white'
              : 'text-[#44403C] hover:bg-[#FAF8F5]'
          }`}
        >
          <PackagePlus className="w-5 h-5" />
          <span>Produk & Tambah Foto ({products.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab(AdminTab.CATEGORIES)}
          className={`inline-flex items-center gap-2 px-4 py-3 rounded-xl text-base font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            activeTab === AdminTab.CATEGORIES
              ? 'bg-[#14532D] text-white'
              : 'text-[#44403C] hover:bg-[#FAF8F5]'
          }`}
        >
          <FolderPlus className="w-5 h-5" />
          <span>Tambah Kategori ({categories.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab(AdminTab.DISCOUNTS)}
          className={`inline-flex items-center gap-2 px-4 py-3 rounded-xl text-base font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            activeTab === AdminTab.DISCOUNTS
              ? 'bg-[#14532D] text-white'
              : 'text-[#44403C] hover:bg-[#FAF8F5]'
          }`}
        >
          <Percent className="w-5 h-5" />
          <span>Kelola Diskon</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab(AdminTab.BANKS)}
          className={`inline-flex items-center gap-2 px-4 py-3 rounded-xl text-base font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            activeTab === AdminTab.BANKS
              ? 'bg-[#14532D] text-white'
              : 'text-[#44403C] hover:bg-[#FAF8F5]'
          }`}
        >
          <CreditCard className="w-5 h-5" />
          <span>Kelola ATM Pembayaran ({banks.length})</span>
        </button>
      </div>

      {/* TAB 1: KONFIRMASI PESANAN */}
      {activeTab === AdminTab.ORDERS && (
        <div className="mt-8 space-y-6">
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'ALL', label: `Semua (${orders.length})` },
              {
                id: 'WAITING',
                label: `Menunggu Konfirmasi (${stats.waiting})`,
              },
              { id: 'FAILED', label: `Gagal Nominal (${stats.failed})` },
              {
                id: 'CONFIRMED',
                label: `Terkonfirmasi / Dikirim (${stats.confirmedCount})`,
              },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setOrderFilter(f.id)}
                className={`px-4 py-2 rounded-xl border text-sm font-semibold whitespace-nowrap cursor-pointer ${
                  orderFilter === f.id
                    ? 'bg-[#1C1917] text-white border-[#1C1917]'
                    : 'bg-white text-[#44403C] border-[#D6D3CD] hover:bg-[#F3EFE8]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {filteredOrders.length === 0 ? (
            <div className="bg-white border border-[#E5E0D8] rounded-2xl p-10 text-center text-[#57534E]">
              Tidak ada pesanan pada filter ini.
            </div>
          ) : (
            filteredOrders.map((order) => {
              const isAmountMatching =
                order.submittedAmount === order.expectedTotal;
              return (
                <div
                  key={order.id}
                  className="bg-white border border-[#E5E0D8] rounded-2xl p-6 sm:p-8"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#ECE7DF]">
                    <div>
                      <p className="text-sm text-[#57534E]">
                        <strong className="font-mono-num text-[#1C1917]">
                          {order.id}
                        </strong>{' '}
                        · {formatOrderDate(order.createdAt)}
                      </p>
                      <h3 className="text-xl font-bold text-[#1C1917] mt-1">
                        {order.customerName} ({order.customerPhone})
                      </h3>
                      <p className="text-sm text-[#44403C] mt-0.5">
                        Alamat: {order.customerAddress}
                      </p>
                    </div>

                    <div className="text-left sm:text-right">
                      <span className="text-sm font-semibold text-[#57534E] block">
                        Status Saat Ini:
                      </span>
                      <span
                        className={`text-base font-bold ${
                          order.status === OrderStatus.PAYMENT_FAILED ||
                          order.status === OrderStatus.REJECTED
                            ? 'text-[#DC2626]'
                            : order.status === OrderStatus.WAITING_CONFIRMATION
                            ? 'text-[#B45309]'
                            : 'text-[#14532D]'
                        }`}
                      >
                        {order.status === OrderStatus.WAITING_CONFIRMATION &&
                          'Menunggu Konfirmasi Admin'}
                        {order.status === OrderStatus.PAYMENT_FAILED &&
                          'Pembayaran Gagal (Nominal Berbeda)'}
                        {order.status === OrderStatus.CONFIRMED &&
                          'Terkonfirmasi · Sedang Dikemas'}
                        {order.status === OrderStatus.SHIPPED &&
                          'Dalam Pengiriman Kurir'}
                        {order.status === OrderStatus.COMPLETED &&
                          'Pesanan Selesai'}
                        {order.status === OrderStatus.REJECTED &&
                          'Ditolak Admin'}
                      </span>
                    </div>
                  </div>

                  {/* Comparison of Expected vs Submitted Transfer Amount */}
                  <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    <div className="lg:col-span-6 space-y-2">
                      <p className="text-sm font-semibold text-[#57534E]">
                        Barang Pesanan:
                      </p>
                      {order.items.map((item, i) => (
                        <div
                          key={i}
                          className="flex justify-between text-base text-[#1C1917]"
                        >
                          <span>
                            {item.productName} × {item.quantity}
                          </span>
                          <span className="font-mono-num font-semibold">
                            {formatRupiah(item.subtotal)}
                          </span>
                        </div>
                      ))}
                      {order.promoDiscountAmount > 0 && (
                        <div className="flex justify-between text-sm text-[#14532D]">
                          <span>Diskon Kupon ({order.promoCode})</span>
                          <span className="font-mono-num">
                            - {formatRupiah(order.promoDiscountAmount)}
                          </span>
                        </div>
                      )}
                      <div className="flex justify-between text-sm text-[#57534E]">
                        <span>Ongkir + Kode Unik ({order.uniqueCode})</span>
                        <span className="font-mono-num">
                          {formatRupiah(order.shippingCost + order.uniqueCode)}
                        </span>
                      </div>
                    </div>

                    <div className="lg:col-span-6 p-5 rounded-xl bg-[#FAF8F5] border border-[#ECE7DF]">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-xs text-[#57534E]">
                            Tagihan Seharusnya
                          </p>
                          <p className="font-mono-num text-xl font-bold text-[#1C1917] mt-0.5">
                            {formatRupiah(order.expectedTotal)}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-[#57534E]">
                            Bukti Nominal Pelanggan
                          </p>
                          <p
                            className={`font-mono-num text-xl font-bold mt-0.5 ${
                              isAmountMatching
                                ? 'text-[#14532D]'
                                : 'text-[#DC2626]'
                            }`}
                          >
                            {formatRupiah(order.submittedAmount)}
                          </p>
                        </div>
                      </div>

                      <p className="mt-3 text-sm text-[#44403C]">
                        Rekening ATM: <strong>{order.selectedBankLabel}</strong>{' '}
                        · Pengirim: <strong>{order.senderAccountName}</strong>
                      </p>

                      {!isAmountMatching && (
                        <div className="mt-3 p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#991B1B]">
                          <AlertTriangle className="w-4 h-4 shrink-0" />
                          <span>
                            Nominal TIDAK SESUAI! Sistem otomatis menandai
                            pembayaran gagal hingga pelanggan mengirim ulang
                            nominal tepat.
                          </span>
                        </div>
                      )}

                      <div className="mt-4 flex flex-wrap items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => setPreviewOrderProof(order)}
                          className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-white border border-[#D6D3CD] rounded-xl text-sm font-semibold text-[#1C1917] hover:bg-[#EFECE6] cursor-pointer"
                        >
                          <FileImage className="w-4 h-4 text-[#14532D]" />
                          <span>Periksa Foto Struk</span>
                        </button>

                        {order.status === OrderStatus.WAITING_CONFIRMATION &&
                          isAmountMatching && (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  onUpdateOrderStatus(
                                    order.id,
                                    OrderStatus.CONFIRMED,
                                    'Pembayaran telah cocok dan dikonfirmasi oleh Admin.'
                                  );
                                  showNotice(
                                    `Pesanan ${order.id} berhasil dikonfirmasi!`
                                  );
                                }}
                                className="px-4 py-2.5 bg-[#14532D] text-white rounded-xl text-sm font-semibold hover:bg-[#0F3F22] cursor-pointer"
                              >
                                Setujui & Konfirmasi Pesanan
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  onUpdateOrderStatus(
                                    order.id,
                                    OrderStatus.REJECTED,
                                    'Foto bukti pembayaran kurang jelas atau belum masuk mutasi rekening.'
                                  );
                                  showNotice(`Pesanan ${order.id} ditolak.`);
                                }}
                                className="px-4 py-2.5 bg-[#FEF2F2] text-[#991B1B] border border-[#FECACA] rounded-xl text-sm font-semibold hover:bg-[#FEE2E2] cursor-pointer"
                              >
                                Tolak Bukti
                              </button>
                            </>
                          )}

                        {order.status === OrderStatus.CONFIRMED && (
                          <button
                            type="button"
                            onClick={() => {
                              onUpdateOrderStatus(
                                order.id,
                                OrderStatus.SHIPPED,
                                'Paket oleh-oleh telah diserahkan ke kurir ekspedisi.'
                              );
                              showNotice(
                                `Status pesanan ${order.id} diubah menjadi Dikirim.`
                              );
                            }}
                            className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#0F766E] text-white rounded-xl text-sm font-semibold hover:bg-[#115E59] cursor-pointer"
                          >
                            <Truck className="w-4 h-4" />
                            <span>Tandai Paket Dikirim</span>
                          </button>
                        )}

                        {order.status === OrderStatus.SHIPPED && (
                          <button
                            type="button"
                            onClick={() => {
                              onUpdateOrderStatus(
                                order.id,
                                OrderStatus.COMPLETED,
                                'Paket telah diterima dengan baik oleh pelanggan.'
                              );
                              showNotice(`Pesanan ${order.id} selesai.`);
                            }}
                            className="px-4 py-2.5 bg-[#14532D] text-white rounded-xl text-sm font-semibold hover:bg-[#0F3F22] cursor-pointer"
                          >
                            Tandai Selesai
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* TAB 2: TAMBAH PRODUK & FOTO */}
      {activeTab === AdminTab.PRODUCTS && (
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Form Tambah / Ubah Produk & Foto */}
          <form
            onSubmit={handleSubmitProduct}
            className="lg:col-span-5 bg-white border border-[#E5E0D8] rounded-2xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-[#1C1917]">
                {editingProductId
                  ? 'Ubah Produk & Foto'
                  : 'Tambah Produk Oleh-Oleh Baru'}
              </h2>
              {editingProductId && (
                <button
                  type="button"
                  onClick={resetProductForm}
                  className="text-sm font-semibold text-[#B91C1C] cursor-pointer"
                >
                  Batal Ubah
                </button>
              )}
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#1C1917] mb-1">
                Nama Produk Oleh-Oleh *
              </label>
              <input
                type="text"
                value={prdName}
                onChange={(e) => setPrdName(e.target.value)}
                placeholder="Contoh: Kurma Safawi Madinah Super"
                className="w-full px-4 py-2.5 border border-[#D6D3CD] rounded-xl text-base"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-semibold text-[#1C1917] mb-1">
                  Kategori *
                </label>
                <select
                  value={prdCategory}
                  onChange={(e) => setPrdCategory(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#D6D3CD] rounded-xl text-base bg-white"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-[#1C1917] mb-1">
                  Kemasan / Berat
                </label>
                <input
                  type="text"
                  value={prdUnit}
                  onChange={(e) => setPrdUnit(e.target.value)}
                  placeholder="Kotak 500 gram"
                  className="w-full px-3.5 py-2.5 border border-[#D6D3CD] rounded-xl text-base"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="col-span-2">
                <label className="block text-sm font-semibold text-[#1C1917] mb-1">
                  Harga Normal (Rp) *
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={prdPriceRaw}
                  onChange={(e) => {
                    const n = parseDigitsToNumber(e.target.value);
                    setPrdPriceRaw(n > 0 ? formatThousands(n) : '');
                  }}
                  placeholder="165.000"
                  className="w-full px-3.5 py-2.5 border border-[#D6D3CD] rounded-xl font-mono-num text-base font-bold"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-[#1C1917] mb-1">
                  Diskon (%)
                </label>
                <input
                  type="number"
                  min={0}
                  max={90}
                  value={prdDiscount}
                  onChange={(e) => setPrdDiscount(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#D6D3CD] rounded-xl font-mono-num text-base font-bold"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-semibold text-[#1C1917] mb-1">
                  Asal Daerah
                </label>
                <input
                  type="text"
                  value={prdOrigin}
                  onChange={(e) => setPrdOrigin(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#D6D3CD] rounded-xl text-base"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-[#1C1917] mb-1">
                  Jumlah Stok
                </label>
                <input
                  type="number"
                  min={0}
                  value={prdStock}
                  onChange={(e) => setPrdStock(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#D6D3CD] rounded-xl font-mono-num text-base"
                />
              </div>
            </div>

            {/* Unggah Foto Produk */}
            <div>
              <label className="block text-sm font-semibold text-[#1C1917] mb-1">
                Foto Produk (Unggah dari Perangkat)
              </label>
              <label className="flex flex-col items-center justify-center p-4 border-2 border-dashed border-[#A8A29E] rounded-xl bg-[#FAF8F5] hover:bg-[#F3EFE8] cursor-pointer text-center">
                <Upload className="w-6 h-6 text-[#14532D] mb-1" />
                <span className="text-sm font-semibold text-[#1C1917]">
                  {prdPhotoLabel || 'Pilih Foto Produk (JPG / PNG)'}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleProductPhotoUpload}
                  className="sr-only"
                />
              </label>

              <input
                type="text"
                value={prdImageUrl}
                onChange={(e) => setPrdImageUrl(e.target.value)}
                placeholder="Atau tempel tautan foto produk..."
                className="mt-2 w-full px-3.5 py-2 border border-[#D6D3CD] rounded-xl text-sm"
              />

              {prdImageUrl && (
                <div className="mt-2 relative inline-block">
                  <img
                    src={prdImageUrl}
                    alt="Pratinjau foto produk"
                    referrerPolicy="no-referrer"
                    className="h-28 w-36 object-cover rounded-lg border border-[#D6D3CD]"
                  />
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#1C1917] mb-1">
                Deskripsi Produk
              </label>
              <textarea
                rows={2}
                value={prdDesc}
                onChange={(e) => setPrdDesc(e.target.value)}
                placeholder="Jelaskan tekstur rasa dan keaslian oleh-oleh..."
                className="w-full px-3.5 py-2.5 border border-[#D6D3CD] rounded-xl text-sm"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3.5 bg-[#14532D] text-white text-base font-semibold rounded-xl hover:bg-[#0F3F22] cursor-pointer"
            >
              {editingProductId ? 'Simpan Perubahan Produk' : 'Simpan Produk Baru'}
            </button>
          </form>

          {/* Daftar Produk */}
          <div className="lg:col-span-7 space-y-4">
            {products.map((product) => {
              const afterDisc = getDiscountedPrice(product);
              return (
                <div
                  key={product.id}
                  className="bg-white border border-[#E5E0D8] rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-24 h-20 rounded-xl overflow-hidden border border-[#E5E0D8] shrink-0 bg-[#F3EFE8]">
                      <ProductVisual product={product} />
                    </div>
                    <div>
                      <h3 className="text-base sm:text-lg font-bold text-[#1C1917]">
                        {product.name}
                      </h3>
                      <p className="text-sm text-[#57534E]">
                        {product.unit} · Stok: {product.stock}
                      </p>
                      <div className="mt-1 flex items-baseline gap-2">
                        <span className="font-mono-num text-base font-bold text-[#14532D]">
                          {formatRupiah(afterDisc)}
                        </span>
                        {product.discountPercent > 0 && (
                          <span className="text-xs font-semibold text-[#B45309]">
                            (Diskon {product.discountPercent}% dari{' '}
                            {formatRupiah(product.price)})
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-center">
                    <button
                      type="button"
                      onClick={() => startEditProduct(product)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#FAF8F5] border border-[#D6D3CD] rounded-xl text-sm font-semibold text-[#1C1917] hover:bg-[#EFECE6] cursor-pointer"
                    >
                      <Edit3 className="w-4 h-4" />
                      <span>Ubah</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteProduct(product.id);
                        showNotice(`Produk "${product.name}" dihapus.`);
                      }}
                      className="p-2.5 text-[#B91C1C] hover:bg-[#FEF2F2] rounded-xl cursor-pointer"
                      aria-label={`Hapus ${product.name}`}
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: TAMBAH & KELOLA KATEGORI */}
      {activeTab === AdminTab.CATEGORIES && (
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <form
            onSubmit={handleSubmitCategory}
            className="lg:col-span-5 bg-white border border-[#E5E0D8] rounded-2xl p-6 space-y-4"
          >
            <h2 className="font-display text-xl font-bold text-[#1C1917]">
              {editingCategoryId ? 'Ubah Kategori' : 'Tambah Kategori Baru'}
            </h2>
            <div>
              <label className="block text-sm font-semibold text-[#1C1917] mb-1">
                Nama Kategori *
              </label>
              <input
                type="text"
                value={catName}
                onChange={(e) => setCatName(e.target.value)}
                placeholder="Contoh: Paket Hantaran Haji"
                className="w-full px-4 py-3 border border-[#D6D3CD] rounded-xl text-base"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-[#1C1917] mb-1">
                Keterangan Singkat
              </label>
              <textarea
                rows={2}
                value={catDesc}
                onChange={(e) => setCatDesc(e.target.value)}
                placeholder="Penjelasan kategori oleh-oleh..."
                className="w-full px-4 py-3 border border-[#D6D3CD] rounded-xl text-base"
              />
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 py-3 bg-[#14532D] text-white text-base font-semibold rounded-xl hover:bg-[#0F3F22] cursor-pointer"
              >
                Simpan Kategori
              </button>
              {editingCategoryId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingCategoryId(null);
                    setCatName('');
                    setCatDesc('');
                  }}
                  className="px-4 py-3 border border-[#D6D3CD] rounded-xl text-sm font-semibold cursor-pointer"
                >
                  Batal
                </button>
              )}
            </div>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {categories.map((cat) => {
              const count = products.filter(
                (p) => p.categoryId === cat.id
              ).length;
              return (
                <div
                  key={cat.id}
                  className="bg-white border border-[#E5E0D8] rounded-2xl p-5 flex items-center justify-between gap-4"
                >
                  <div>
                    <h3 className="text-lg font-bold text-[#1C1917]">
                      {cat.name}
                    </h3>
                    <p className="text-sm text-[#57534E] mt-0.5">
                      {cat.description} ·{' '}
                      <strong className="tabular-nums">{count} produk</strong>
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCategoryId(cat.id);
                        setCatName(cat.name);
                        setCatDesc(cat.description);
                      }}
                      className="px-3.5 py-2 bg-[#FAF8F5] border border-[#D6D3CD] rounded-xl text-sm font-semibold cursor-pointer"
                    >
                      Ubah
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (count > 0) {
                          showNotice(
                            `Kategori "${cat.name}" masih memiliki ${count} produk. Pindahkan produk terlebih dahulu.`
                          );
                          return;
                        }
                        onDeleteCategory(cat.id);
                        showNotice(`Kategori "${cat.name}" dihapus.`);
                      }}
                      className="p-2 text-[#B91C1C] hover:bg-[#FEF2F2] rounded-xl cursor-pointer"
                      aria-label={`Hapus kategori ${cat.name}`}
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 4: KELOLA DISKON PRODUK & KUPON TOKO */}
      {activeTab === AdminTab.DISCOUNTS && (
        <div className="mt-8 space-y-10">
          {/* Bagian A: Kupon Diskon Belanja */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <form
              onSubmit={handleSubmitPromo}
              className="lg:col-span-5 bg-white border border-[#E5E0D8] rounded-2xl p-6 space-y-4"
            >
              <h2 className="font-display text-xl font-bold text-[#1C1917]">
                Tambah Kupon Diskon Belanja
              </h2>
              <div>
                <label className="block text-sm font-semibold text-[#1C1917] mb-1">
                  Kode Kupon *
                </label>
                <input
                  type="text"
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                  placeholder="Contoh: JUMATBERKAH"
                  className="w-full px-4 py-2.5 border border-[#D6D3CD] rounded-xl font-mono-num uppercase text-base font-bold"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-[#1C1917] mb-1">
                  Nama Program Diskon
                </label>
                <input
                  type="text"
                  value={promoTitle}
                  onChange={(e) => setPromoTitle(e.target.value)}
                  placeholder="Contoh: Potongan Khusus Jamaah"
                  className="w-full px-4 py-2.5 border border-[#D6D3CD] rounded-xl text-base"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-[#1C1917] mb-1">
                    Jenis Potongan
                  </label>
                  <select
                    value={promoType}
                    onChange={(e) =>
                      setPromoType(e.target.value as DiscountType)
                    }
                    className="w-full px-3 py-2.5 border border-[#D6D3CD] rounded-xl text-base bg-white"
                  >
                    <option value={DiscountType.PERCENTAGE}>Persen (%)</option>
                    <option value={DiscountType.FIXED}>Nominal (Rp)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-[#1C1917] mb-1">
                    Nilai Potongan *
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={promoValueRaw}
                    onChange={(e) => {
                      const n = parseDigitsToNumber(e.target.value);
                      setPromoValueRaw(n > 0 ? formatThousands(n) : '');
                    }}
                    placeholder={
                      promoType === DiscountType.PERCENTAGE ? '15' : '30.000'
                    }
                    className="w-full px-3.5 py-2.5 border border-[#D6D3CD] rounded-xl font-mono-num text-base font-bold"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-[#1C1917] mb-1">
                  Minimal Belanja (Rp)
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={promoMinRaw}
                  onChange={(e) => {
                    const n = parseDigitsToNumber(e.target.value);
                    setPromoMinRaw(n > 0 ? formatThousands(n) : '0');
                  }}
                  className="w-full px-3.5 py-2.5 border border-[#D6D3CD] rounded-xl font-mono-num text-base"
                />
              </div>
              <button
                type="submit"
                className="w-full py-3 bg-[#14532D] text-white text-base font-semibold rounded-xl hover:bg-[#0F3F22] cursor-pointer"
              >
                Tambah Kupon Diskon
              </button>
            </form>

            <div className="lg:col-span-7 space-y-3">
              <h3 className="font-display text-xl font-bold text-[#1C1917]">
                Daftar Kupon Diskon Toko
              </h3>
              {promos.map((promo) => (
                <div
                  key={promo.id}
                  className="bg-white border border-[#E5E0D8] rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4"
                >
                  <div>
                    <p className="font-mono-num text-lg font-bold text-[#14532D]">
                      {promo.code}{' '}
                      <span className="font-sans text-sm font-normal text-[#57534E]">
                        · {promo.title}
                      </span>
                    </p>
                    <p className="text-sm text-[#44403C] mt-0.5">
                      Potongan:{' '}
                      <strong>
                        {promo.type === DiscountType.PERCENTAGE
                          ? `${promo.value}%`
                          : formatRupiah(promo.value)}
                      </strong>{' '}
                      · Min. Belanja: {formatRupiah(promo.minPurchase)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        onSavePromo({ ...promo, isActive: !promo.isActive })
                      }
                      className={`px-3.5 py-2 rounded-xl text-sm font-semibold border cursor-pointer ${
                        promo.isActive
                          ? 'bg-[#14532D] text-white border-[#14532D]'
                          : 'bg-[#FAF8F5] text-[#57534E] border-[#D6D3CD]'
                      }`}
                    >
                      {promo.isActive ? 'Aktif' : 'Nonaktif'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeletePromo(promo.id)}
                      className="p-2 text-[#B91C1C] hover:bg-[#FEF2F2] rounded-xl cursor-pointer"
                      aria-label={`Hapus kupon ${promo.code}`}
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Bagian B: Diskon Langsung Per Produk */}
          <div className="bg-white border border-[#E5E0D8] rounded-2xl p-6 sm:p-8">
            <h3 className="font-display text-xl font-bold text-[#1C1917]">
              Atur Cepat Diskon Harga per Produk
            </h3>
            <p className="text-sm text-[#57534E] mt-1">
              Ubah persentase diskon langsung pada produk kurma atau oleh-oleh di bawah ini:
            </p>

            <div className="mt-5 divide-y divide-[#ECE7DF]">
              {products.map((p) => (
                <div
                  key={p.id}
                  className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <p className="text-base font-bold text-[#1C1917]">
                      {p.name}
                    </p>
                    <p className="text-sm text-[#57534E] tabular-nums">
                      Harga Normal: {formatRupiah(p.price)} → Harga Jual:{' '}
                      <strong className="text-[#14532D]">
                        {formatRupiah(getDiscountedPrice(p))}
                      </strong>
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {[0, 5, 10, 15, 20, 25].map((pct) => (
                      <button
                        key={pct}
                        type="button"
                        onClick={() => {
                          onSaveProduct({ ...p, discountPercent: pct });
                          showNotice(
                            `Diskon "${p.name}" diatur menjadi ${pct}%.`
                          );
                        }}
                        className={`px-3 py-1.5 rounded-lg text-sm font-mono-num font-semibold border cursor-pointer ${
                          p.discountPercent === pct
                            ? 'bg-[#14532D] text-white border-[#14532D]'
                            : 'bg-[#FAF8F5] text-[#1C1917] border-[#D6D3CD] hover:bg-[#EFECE6]'
                        }`}
                      >
                        {pct}%
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: KELOLA ATM PEMBAYARAN */}
      {activeTab === AdminTab.BANKS && (
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <form
            onSubmit={handleSubmitBank}
            className="lg:col-span-5 bg-white border border-[#E5E0D8] rounded-2xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-[#1C1917]">
                {editingBankId
                  ? 'Ubah Rekening ATM'
                  : 'Tambah Rekening ATM Baru'}
              </h2>
              {editingBankId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingBankId(null);
                    setBankName('');
                    setBankCode('');
                    setAccountNumber('');
                    setAccountHolder('');
                    setBranchNote('');
                  }}
                  className="text-sm font-semibold text-[#B91C1C] cursor-pointer"
                >
                  Batal
                </button>
              )}
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="col-span-2">
                <label className="block text-sm font-semibold text-[#1C1917] mb-1">
                  Nama Bank / ATM *
                </label>
                <input
                  type="text"
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  placeholder="Contoh: Bank BRI"
                  className="w-full px-3.5 py-2.5 border border-[#D6D3CD] rounded-xl text-base"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-[#1C1917] mb-1">
                  Kode Bank
                </label>
                <input
                  type="text"
                  value={bankCode}
                  onChange={(e) => setBankCode(e.target.value)}
                  placeholder="002"
                  className="w-full px-3.5 py-2.5 border border-[#D6D3CD] rounded-xl font-mono-num text-base"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#1C1917] mb-1">
                Nomor Rekening *
              </label>
              <input
                type="text"
                value={accountNumber}
                onChange={(e) => setAccountNumber(e.target.value)}
                placeholder="Contoh: 0341 0100 8829 301"
                className="w-full px-4 py-2.5 border border-[#D6D3CD] rounded-xl font-mono-num text-lg font-bold"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#1C1917] mb-1">
                Atas Nama Pemilik Rekening *
              </label>
              <input
                type="text"
                value={accountHolder}
                onChange={(e) => setAccountHolder(e.target.value)}
                placeholder="Contoh: Toko Al-Barakah Haramain"
                className="w-full px-4 py-2.5 border border-[#D6D3CD] rounded-xl text-base"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#1C1917] mb-1">
                Cabang / Catatan Transfer
              </label>
              <input
                type="text"
                value={branchNote}
                onChange={(e) => setBranchNote(e.target.value)}
                placeholder="Contoh: KCU Jakarta · Menerima ATM Bersama"
                className="w-full px-4 py-2.5 border border-[#D6D3CD] rounded-xl text-sm"
              />
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 bg-[#14532D] text-white text-base font-semibold rounded-xl hover:bg-[#0F3F22] cursor-pointer"
            >
              <Plus className="w-5 h-5" />
              <span>
                {editingBankId ? 'Simpan Perubahan ATM' : 'Simpan Rekening ATM'}
              </span>
            </button>
          </form>

          <div className="lg:col-span-7 space-y-4">
            {banks.map((bank) => (
              <div
                key={bank.id}
                className="bg-white border border-[#E5E0D8] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <p className="text-base font-bold text-[#1C1917]">
                    {bank.bankName} (Kode: {bank.bankCode})
                  </p>
                  <p className="font-mono-num text-xl font-bold text-[#14532D] mt-1">
                    {bank.accountNumber}
                  </p>
                  <p className="text-sm text-[#57534E] mt-0.5">
                    a.n. <strong>{bank.accountHolder}</strong> ·{' '}
                    {bank.branchNote}
                  </p>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center">
                  <button
                    type="button"
                    onClick={() =>
                      onSaveBank({ ...bank, isActive: !bank.isActive })
                    }
                    className={`px-3.5 py-2 rounded-xl text-sm font-semibold border cursor-pointer ${
                      bank.isActive
                        ? 'bg-[#14532D] text-white border-[#14532D]'
                        : 'bg-[#FAF8F5] text-[#57534E] border-[#D6D3CD]'
                    }`}
                  >
                    {bank.isActive ? 'Aktif' : 'Nonaktif'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingBankId(bank.id);
                      setBankName(bank.bankName);
                      setBankCode(bank.bankCode);
                      setAccountNumber(bank.accountNumber);
                      setAccountHolder(bank.accountHolder);
                      setBranchNote(bank.branchNote);
                    }}
                    className="px-3.5 py-2 bg-[#FAF8F5] border border-[#D6D3CD] rounded-xl text-sm font-semibold cursor-pointer"
                  >
                    Ubah
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (banks.length <= 1) {
                        showNotice(
                          'Minimal harus tersisa 1 rekening ATM pembayaran.'
                        );
                        return;
                      }
                      onDeleteBank(bank.id);
                      showNotice(`Rekening ${bank.bankName} dihapus.`);
                    }}
                    className="p-2 text-[#B91C1C] hover:bg-[#FEF2F2] rounded-xl cursor-pointer"
                    aria-label={`Hapus rekening ${bank.bankName}`}
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Proof Modal */}
      {previewOrderProof && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1C1917]/65"
        >
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 border border-[#E5E0D8]">
            <div className="flex items-center justify-between pb-3 border-b border-[#ECE7DF]">
              <div>
                <h3 className="font-display text-lg font-bold text-[#1C1917]">
                  Bukti Pembayaran {previewOrderProof.id}
                </h3>
                <p className="text-xs text-[#57534E]">
                  Tagihan: {formatRupiah(previewOrderProof.expectedTotal)} ·
                  Dikirim: {formatRupiah(previewOrderProof.submittedAmount)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewOrderProof(null)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#FAF8F5] text-sm font-semibold cursor-pointer"
              >
                <X className="w-4 h-4" />
                <span>Tutup</span>
              </button>
            </div>
            <div className="mt-4 flex justify-center bg-[#FAF8F5] p-3 rounded-xl border border-[#ECE7DF]">
              <img
                src={previewOrderProof.proofImageUrl}
                alt={`Bukti transfer ${previewOrderProof.id}`}
                referrerPolicy="no-referrer"
                className="max-h-[65vh] object-contain rounded-lg"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
