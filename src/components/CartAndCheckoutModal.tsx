import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Copy,
  Check,
  FileImage,
  Minus,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  BankAccount,
  CartItem,
  DiscountPromo,
  DiscountType,
  Order,
  OrderItemSnapshot,
  OrderStatus,
  Product,
} from '../types';
import {
  createReceiptSvgDataUri,
  formatRupiah,
  formatThousands,
  getDiscountedPrice,
  parseDigitsToNumber,
} from '../utils/format';
import { ProductVisual } from './ProductVisual';

interface CartAndCheckoutModalProps {
  isOpen: boolean;
  cart: CartItem[];
  products: Product[];
  banks: BankAccount[];
  promos: DiscountPromo[];
  onClose: () => void;
  onUpdateQuantity: (productId: string, newQty: number) => void;
  onRemoveItem: (productId: string) => void;
  onClearCart: () => void;
  onSaveOrder: (order: Order) => void;
  onNavigateOrders: () => void;
}

enum CheckoutStep {
  CART = 1,
  DELIVERY_AND_ATM = 2,
  UPLOAD_PROOF = 3,
  RESULT = 4,
}

export const CartAndCheckoutModal: React.FC<CartAndCheckoutModalProps> = ({
  isOpen,
  cart,
  products,
  banks,
  promos,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onSaveOrder,
  onNavigateOrders,
}) => {
  const activeBanks = useMemo(() => banks.filter((b) => b.isActive), [banks]);
  const activePromos = useMemo(
    () => promos.filter((p) => p.isActive),
    [promos]
  );

  const [step, setStep] = useState<CheckoutStep>(CheckoutStep.CART);
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromoCode, setAppliedPromoCode] = useState<string>('');
  const [promoFeedback, setPromoFeedback] = useState<string>('');

  // Customer & ATM state
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [customerNote, setCustomerNote] = useState('');
  const [selectedBankId, setSelectedBankId] = useState<string>(
    activeBanks[0]?.id || ''
  );

  // Payment proof & nominal validation state
  const [senderAccountName, setSenderAccountName] = useState('');
  const [submittedAmountRaw, setSubmittedAmountRaw] = useState('');
  const [proofImageUrl, setProofImageUrl] = useState('');
  const [proofFileName, setProofFileName] = useState('');
  const [formError, setFormError] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Order draft ID & unique code kept consistent across retries in same session
  const [sessionUniqueCode] = useState<number>(
    () => Math.floor(Math.random() * 800) + 101
  );
  const [draftOrderId, setDraftOrderId] = useState<string>('');
  const [submittedOrder, setSubmittedOrder] = useState<Order | null>(null);

  const detailedCart = useMemo(() => {
    return cart
      .map((item) => {
        const product = products.find((p) => p.id === item.productId);
        if (!product) return null;
        const unitAfterDiscount = getDiscountedPrice(product);
        return {
          product,
          quantity: item.quantity,
          unitAfterDiscount,
          lineTotal: unitAfterDiscount * item.quantity,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
  }, [cart, products]);

  const itemsSubtotal = useMemo(
    () => detailedCart.reduce((acc, row) => acc + row.lineTotal, 0),
    [detailedCart]
  );

  const appliedPromo = useMemo(() => {
    if (!appliedPromoCode) return null;
    const found = activePromos.find(
      (p) => p.code.toUpperCase() === appliedPromoCode.toUpperCase()
    );
    if (!found) return null;
    if (itemsSubtotal < found.minPurchase) return null;
    return found;
  }, [appliedPromoCode, activePromos, itemsSubtotal]);

  const promoDiscountAmount = useMemo(() => {
    if (!appliedPromo) return 0;
    if (appliedPromo.type === DiscountType.PERCENTAGE) {
      return Math.round((itemsSubtotal * appliedPromo.value) / 100);
    }
    return Math.min(itemsSubtotal, appliedPromo.value);
  }, [appliedPromo, itemsSubtotal]);

  const shippingCost = useMemo(() => {
    if (itemsSubtotal === 0) return 0;
    return itemsSubtotal >= 600000 ? 0 : 20000;
  }, [itemsSubtotal]);

  const expectedTotal = useMemo(() => {
    if (itemsSubtotal === 0) return 0;
    return Math.max(
      0,
      itemsSubtotal - promoDiscountAmount + shippingCost + sessionUniqueCode
    );
  }, [itemsSubtotal, promoDiscountAmount, shippingCost, sessionUniqueCode]);

  const chosenBank = useMemo(() => {
    return (
      activeBanks.find((b) => b.id === selectedBankId) || activeBanks[0] || null
    );
  }, [activeBanks, selectedBankId]);

  if (!isOpen) return null;

  const handleCopy = (text: string, key: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedKey(key);
    window.setTimeout(() => {
      setCopiedKey((prev) => (prev === key ? null : prev));
    }, 1500);
  };

  const handleApplyPromoCode = (codeToApply: string) => {
    const clean = codeToApply.trim().toUpperCase();
    if (!clean) {
      setAppliedPromoCode('');
      setPromoFeedback('');
      return;
    }
    const found = activePromos.find((p) => p.code.toUpperCase() === clean);
    if (!found) {
      setPromoFeedback('Kode diskon tidak ditemukan atau sudah tidak berlaku.');
      return;
    }
    if (itemsSubtotal < found.minPurchase) {
      setPromoFeedback(
        `Kode ${found.code} memerlukan minimal belanja ${formatRupiah(
          found.minPurchase
        )}.`
      );
      return;
    }
    setAppliedPromoCode(found.code);
    setPromoInput(found.code);
    setPromoFeedback(`Berhasil memakai kode diskon ${found.code}.`);
  };

  const handleProceedToDelivery = () => {
    if (detailedCart.length === 0) return;
    if (!selectedBankId && activeBanks[0]) {
      setSelectedBankId(activeBanks[0].id);
    }
    setFormError('');
    setStep(CheckoutStep.DELIVERY_AND_ATM);
  };

  const handleProceedToUploadProof = () => {
    if (!customerName.trim()) {
      setFormError('Mohon isi Nama Lengkap Penerima terlebih dahulu.');
      return;
    }
    if (!customerPhone.trim()) {
      setFormError('Mohon isi Nomor Telepon atau WhatsApp aktif.');
      return;
    }
    if (!customerAddress.trim()) {
      setFormError('Mohon isi Alamat Lengkap Pengiriman.');
      return;
    }
    if (!chosenBank) {
      setFormError('Belum ada rekening ATM pembayaran yang aktif.');
      return;
    }
    if (!senderAccountName.trim()) {
      setSenderAccountName(customerName.trim());
    }
    setFormError('');
    setStep(CheckoutStep.UPLOAD_PROOF);
  };

  const handleProofFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setProofFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setProofImageUrl(reader.result);
        setFormError('');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleGenerateSampleReceipt = (amountForSample: number) => {
    if (!chosenBank) return;
    const uri = createReceiptSvgDataUri({
      bankName: chosenBank.bankName,
      accountNumber: chosenBank.accountNumber,
      recipientName: chosenBank.accountHolder,
      senderName: senderAccountName.trim() || customerName.trim() || 'Pelanggan',
      amount: amountForSample,
      dateLabel: 'Hari Ini · Struk ATM',
      refId: `ATM-${Math.floor(10000000 + Math.random() * 89999999)}`,
    });
    setProofImageUrl(uri);
    setProofFileName(`struk-transfer-${amountForSample}.svg`);
    setFormError('');
  };

  const handleSubmitPaymentProof = () => {
    if (!chosenBank) {
      setFormError('Pilih rekening ATM tujuan terlebih dahulu.');
      return;
    }
    if (!senderAccountName.trim()) {
      setFormError('Mohon isi Nama Pengirim di rekening bank Anda.');
      return;
    }
    const parsedSubmitted = parseDigitsToNumber(submittedAmountRaw);
    if (!parsedSubmitted || parsedSubmitted <= 0) {
      setFormError(
        'Mohon ketik Nominal Uang yang Ditransfer sesuai bukti struk Anda.'
      );
      return;
    }
    if (!proofImageUrl) {
      setFormError(
        'Mohon unggah Foto Bukti Pembayaran / Struk ATM terlebih dahulu.'
      );
      return;
    }

    setFormError('');

    const orderId =
      draftOrderId || `INV-2026-${Math.floor(200 + Math.random() * 799)}`;
    if (!draftOrderId) {
      setDraftOrderId(orderId);
    }

    const snapshots: OrderItemSnapshot[] = detailedCart.map((row) => ({
      productId: row.product.id,
      productName: row.product.name,
      unit: row.product.unit,
      originalUnitPrice: row.product.price,
      unitPriceAfterDiscount: row.unitAfterDiscount,
      quantity: row.quantity,
      subtotal: row.lineTotal,
    }));

    const isExactMatch = parsedSubmitted === expectedTotal;
    const diff = parsedSubmitted - expectedTotal;
    const diffText =
      diff < 0
        ? `kurang ${formatRupiah(Math.abs(diff))}`
        : `lebih ${formatRupiah(Math.abs(diff))}`;

    const newOrder: Order = {
      id: orderId,
      createdAt: new Date().toISOString(),
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      customerAddress: customerAddress.trim(),
      customerNote: customerNote.trim() || undefined,
      items: snapshots,
      itemsSubtotal,
      promoCode: appliedPromo?.code,
      promoDiscountAmount,
      shippingCost,
      uniqueCode: sessionUniqueCode,
      expectedTotal,
      submittedAmount: parsedSubmitted,
      selectedBankId: chosenBank.id,
      selectedBankLabel: `${chosenBank.bankName} - ${chosenBank.accountNumber}`,
      senderAccountName: senderAccountName.trim(),
      proofImageUrl,
      status: isExactMatch
        ? OrderStatus.WAITING_CONFIRMATION
        : OrderStatus.PAYMENT_FAILED,
      failureReason: isExactMatch
        ? undefined
        : `Pembayaran Gagal: Nominal bukti transfer ${formatRupiah(
            parsedSubmitted
          )} berbeda dari total tagihan seharusnya ${formatRupiah(
            expectedTotal
          )} (${diffText}).`,
    };

    onSaveOrder(newOrder);
    setSubmittedOrder(newOrder);

    if (isExactMatch) {
      onClearCart();
      setDraftOrderId('');
    }
    setStep(CheckoutStep.RESULT);
  };

  const resetAndClose = () => {
    if (submittedOrder?.status === OrderStatus.WAITING_CONFIRMATION) {
      setStep(CheckoutStep.CART);
      setSubmittedOrder(null);
      setSubmittedAmountRaw('');
      setProofImageUrl('');
      setProofFileName('');
    }
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="judul-keranjang-pembayaran"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#1C1917]/60 backdrop-blur-[2px]"
    >
      <div className="bg-white border border-[#E5E0D8] rounded-2xl max-w-3xl w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-[#FAF8F5] border-b border-[#E5E0D8]">
          <div>
            <h2
              id="judul-keranjang-pembayaran"
              className="font-display text-xl sm:text-2xl font-bold text-[#1C1917]"
            >
              {step === CheckoutStep.CART && 'Keranjang Belanja Anda'}
              {step === CheckoutStep.DELIVERY_AND_ATM &&
                'Langkah 2: Alamat & Pilih ATM'}
              {step === CheckoutStep.UPLOAD_PROOF &&
                'Langkah 3: Kirim Bukti Pembayaran'}
              {step === CheckoutStep.RESULT &&
                (submittedOrder?.status === OrderStatus.PAYMENT_FAILED
                  ? 'Status Pembayaran: Gagal (Nominal Berbeda)'
                  : 'Bukti Pembayaran Berhasil Dikirim')}
            </h2>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-base font-semibold text-[#1C1917] bg-white border border-[#D6D3CD] hover:bg-[#EFECE6] cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
            <span>Tutup</span>
          </button>
        </div>

        {/* Step Indicator Bar (Steps 1-3) */}
        {step !== CheckoutStep.RESULT && detailedCart.length > 0 && (
          <div className="grid grid-cols-3 border-b border-[#ECE7DF] bg-white text-center text-xs sm:text-sm font-semibold">
            <div
              className={`py-2.5 px-2 ${
                step === CheckoutStep.CART
                  ? 'bg-[#14532D] text-white'
                  : 'text-[#57534E]'
              }`}
            >
              1. Cek Keranjang
            </div>
            <div
              className={`py-2.5 px-2 border-x border-[#ECE7DF] ${
                step === CheckoutStep.DELIVERY_AND_ATM
                  ? 'bg-[#14532D] text-white'
                  : 'text-[#57534E]'
              }`}
            >
              2. Alamat & ATM
            </div>
            <div
              className={`py-2.5 px-2 ${
                step === CheckoutStep.UPLOAD_PROOF
                  ? 'bg-[#14532D] text-white'
                  : 'text-[#57534E]'
              }`}
            >
              3. Bukti Transfer
            </div>
          </div>
        )}

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 sm:p-8">
          {/* STEP 1: CART */}
          {step === CheckoutStep.CART && (
            <>
              {detailedCart.length === 0 ? (
                <div className="py-12 text-center">
                  <p className="font-display text-2xl font-bold text-[#1C1917]">
                    Keranjang Belanja Masih Kosong
                  </p>
                  <p className="text-base text-[#57534E] mt-2 max-w-md mx-auto">
                    Silakan pilih kurma Ajwa, kurma Sukari, air Zam-zam, atau
                    oleh-oleh lainnya pada halaman katalog terlebih dahulu.
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="mt-6 px-6 py-3.5 bg-[#14532D] text-white text-base font-semibold rounded-xl hover:bg-[#0F3F22] cursor-pointer"
                  >
                    Mulai Pilih Oleh-Oleh
                  </button>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Cart Items List */}
                  <div className="divide-y divide-[#ECE7DF] border border-[#E5E0D8] rounded-xl bg-white">
                    {detailedCart.map((row) => (
                      <div
                        key={row.product.id}
                        className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div className="flex items-center gap-4">
                          <div className="w-20 h-16 rounded-lg overflow-hidden border border-[#E5E0D8] shrink-0 bg-[#F3EFE8]">
                            <ProductVisual product={row.product} />
                          </div>
                          <div>
                            <h3 className="text-base sm:text-lg font-bold text-[#1C1917]">
                              {row.product.name}
                            </h3>
                            <p className="text-sm text-[#57534E]">
                              {row.product.unit} ·{' '}
                              <span className="font-mono-num font-semibold text-[#14532D]">
                                {formatRupiah(row.unitAfterDiscount)}
                              </span>
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between sm:justify-end gap-4">
                          <div className="inline-flex items-center border border-[#D6D3CD] rounded-xl bg-[#FAF8F5] p-1">
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateQuantity(
                                  row.product.id,
                                  row.quantity - 1
                                )
                              }
                              aria-label={`Kurangi ${row.product.name}`}
                              className="w-9 h-9 rounded-lg bg-white border border-[#D6D3CD] flex items-center justify-center hover:bg-[#EFECE6] cursor-pointer"
                            >
                              <Minus className="w-4 h-4" />
                            </button>
                            <span className="w-10 text-center font-mono-num text-base font-bold">
                              {row.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateQuantity(
                                  row.product.id,
                                  Math.min(row.product.stock, row.quantity + 1)
                                )
                              }
                              aria-label={`Tambah ${row.product.name}`}
                              className="w-9 h-9 rounded-lg bg-white border border-[#D6D3CD] flex items-center justify-center hover:bg-[#EFECE6] cursor-pointer"
                            >
                              <Plus className="w-4 h-4" />
                            </button>
                          </div>

                          <div className="text-right min-w-[110px]">
                            <p className="font-mono-num text-base font-bold text-[#1C1917]">
                              {formatRupiah(row.lineTotal)}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => onRemoveItem(row.product.id)}
                            aria-label={`Hapus ${row.product.name}`}
                            className="p-2 text-[#B91C1C] hover:bg-[#FEF2F2] rounded-lg cursor-pointer"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Easy 1-Click Promo Selection for Seniors */}
                  <div className="p-5 rounded-xl bg-[#FAF8F5] border border-[#E5E0D8]">
                    <p className="text-base font-bold text-[#1C1917]">
                      Gunakan Kupon Diskon (Opsional)
                    </p>
                    <p className="text-sm text-[#57534E] mt-0.5">
                      Tekan langsung tombol kupon di bawah ini tanpa perlu mengetik:
                    </p>

                    {activePromos.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {activePromos.map((promo) => {
                          const isSelected =
                            appliedPromo?.id === promo.id;
                          const eligible = itemsSubtotal >= promo.minPurchase;
                          return (
                            <button
                              key={promo.id}
                              type="button"
                              onClick={() => handleApplyPromoCode(promo.code)}
                              className={`px-4 py-2.5 rounded-xl border text-sm font-semibold transition-colors cursor-pointer ${
                                isSelected
                                  ? 'bg-[#14532D] text-white border-[#14532D]'
                                  : eligible
                                  ? 'bg-white text-[#1C1917] border-[#D6D3CD] hover:bg-[#EFECE6]'
                                  : 'bg-white/60 text-[#78716C] border-[#E5E0D8]'
                              }`}
                            >
                              {promo.code} ·{' '}
                              {promo.type === DiscountType.PERCENTAGE
                                ? `Diskon ${promo.value}%`
                                : `Potongan ${formatRupiah(promo.value)}`}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    <div className="mt-3 flex gap-2">
                      <input
                        type="text"
                        value={promoInput}
                        onChange={(e) => setPromoInput(e.target.value)}
                        placeholder="Atau ketik kode kupon..."
                        className="flex-1 px-4 py-2.5 bg-white border border-[#D6D3CD] rounded-xl text-base uppercase"
                      />
                      <button
                        type="button"
                        onClick={() => handleApplyPromoCode(promoInput)}
                        className="px-5 py-2.5 bg-[#1C1917] text-white text-sm font-semibold rounded-xl hover:bg-[#292524] whitespace-nowrap cursor-pointer"
                      >
                        Pakai Kode
                      </button>
                    </div>
                    {promoFeedback && (
                      <p className="mt-2 text-sm font-medium text-[#14532D]">
                        {promoFeedback}
                      </p>
                    )}
                  </div>

                  {/* Price Breakdown */}
                  <div className="p-5 rounded-xl bg-white border border-[#E5E0D8] space-y-2.5 text-base">
                    <div className="flex justify-between text-[#44403C]">
                      <span>Subtotal Oleh-Oleh</span>
                      <span className="font-mono-num font-semibold">
                        {formatRupiah(itemsSubtotal)}
                      </span>
                    </div>
                    {promoDiscountAmount > 0 && (
                      <div className="flex justify-between text-[#14532D] font-medium">
                        <span>Potongan Kupon ({appliedPromo?.code})</span>
                        <span className="font-mono-num">
                          - {formatRupiah(promoDiscountAmount)}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between text-[#44403C]">
                      <span>
                        Ongkos Kirim Aman{' '}
                        {shippingCost === 0 && '(Gratis min. Rp 600.000)'}
                      </span>
                      <span className="font-mono-num font-semibold">
                        {shippingCost === 0
                          ? 'Gratis'
                          : formatRupiah(shippingCost)}
                      </span>
                    </div>
                    <div className="flex justify-between text-[#57534E] text-sm">
                      <span>Kode Unik Verifikasi Otomatis</span>
                      <span className="font-mono-num">
                        + {formatRupiah(sessionUniqueCode)}
                      </span>
                    </div>
                    <div className="pt-3 border-t border-[#ECE7DF] flex justify-between items-baseline">
                      <span className="text-lg font-bold text-[#1C1917]">
                        Total Tagihan Tepat
                      </span>
                      <span className="font-mono-num text-2xl font-bold text-[#14532D]">
                        {formatRupiah(expectedTotal)}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

          {/* STEP 2: DELIVERY DATA & CHOOSE ATM */}
          {step === CheckoutStep.DELIVERY_AND_ATM && (
            <div className="space-y-6">
              {formError && (
                <div className="p-4 rounded-xl bg-[#FEF2F2] border border-[#FECACA] flex items-start gap-3 text-[#991B1B]">
                  <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
                  <p className="text-base font-semibold">{formError}</p>
                </div>
              )}

              <div className="space-y-4">
                <h3 className="text-lg font-bold text-[#1C1917]">
                  Data Penerima Paket
                </h3>
                <div>
                  <label className="block text-base font-semibold text-[#1C1917] mb-1.5">
                    Nama Lengkap Bapak / Ibu *
                  </label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Contoh: Hj. Siti Fatimah"
                    className="w-full px-4 py-3 bg-white border border-[#D6D3CD] rounded-xl text-base focus:outline-none focus:border-[#14532D]"
                  />
                </div>
                <div>
                  <label className="block text-base font-semibold text-[#1C1917] mb-1.5">
                    Nomor Telepon / WhatsApp *
                  </label>
                  <input
                    type="tel"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="Contoh: 0812-3456-7890"
                    className="w-full px-4 py-3 bg-white border border-[#D6D3CD] rounded-xl text-base focus:outline-none focus:border-[#14532D]"
                  />
                </div>
                <div>
                  <label className="block text-base font-semibold text-[#1C1917] mb-1.5">
                    Alamat Lengkap Pengiriman *
                  </label>
                  <textarea
                    rows={3}
                    value={customerAddress}
                    onChange={(e) => setCustomerAddress(e.target.value)}
                    placeholder="Nama jalan, nomor rumah, RT/RW, kelurahan, kecamatan, dan kota..."
                    className="w-full px-4 py-3 bg-white border border-[#D6D3CD] rounded-xl text-base focus:outline-none focus:border-[#14532D]"
                  />
                </div>
                <div>
                  <label className="block text-base font-semibold text-[#1C1917] mb-1.5">
                    Catatan Tambahan (Opsional)
                  </label>
                  <input
                    type="text"
                    value={customerNote}
                    onChange={(e) => setCustomerNote(e.target.value)}
                    placeholder="Contoh: Titip di pos satpam atau untuk acara pengajian"
                    className="w-full px-4 py-3 bg-white border border-[#D6D3CD] rounded-xl text-base focus:outline-none focus:border-[#14532D]"
                  />
                </div>
              </div>

              {/* Choose ATM Account */}
              <div className="pt-4 border-t border-[#ECE7DF]">
                <h3 className="text-lg font-bold text-[#1C1917]">
                  Pilih Rekening ATM Tujuan Transfer
                </h3>
                <p className="text-sm text-[#57534E] mt-1">
                  Silakan pilih salah satu bank resmi toko kami di bawah ini:
                </p>

                <div className="mt-3 space-y-3">
                  {activeBanks.map((bank) => {
                    const selected = chosenBank?.id === bank.id;
                    return (
                      <div
                        key={bank.id}
                        onClick={() => setSelectedBankId(bank.id)}
                        className={`p-4 rounded-xl border-2 transition-colors cursor-pointer ${
                          selected
                            ? 'border-[#14532D] bg-[#FAF8F5]'
                            : 'border-[#E5E0D8] bg-white hover:border-[#A8A29E]'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <p className="text-base font-bold text-[#1C1917]">
                              {bank.bankName} (Kode Bank: {bank.bankCode})
                            </p>
                            <p className="font-mono-num text-xl font-bold text-[#14532D] mt-1">
                              {bank.accountNumber}
                            </p>
                            <p className="text-sm text-[#44403C] mt-0.5">
                              Atas Nama: <strong>{bank.accountHolder}</strong> ·{' '}
                              {bank.branchNote}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleCopy(
                                bank.accountNumber.replace(/\s+/g, ''),
                                bank.id
                              );
                            }}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white border border-[#D6D3CD] rounded-lg text-sm font-semibold text-[#1C1917] hover:bg-[#EFECE6] cursor-pointer"
                          >
                            {copiedKey === bank.id ? (
                              <>
                                <Check className="w-4 h-4 text-[#14532D]" />
                                <span>Tersalin</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-4 h-4" />
                                <span>Salin Rekening</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: UPLOAD PROOF & EXACT NOMINAL CHECK */}
          {step === CheckoutStep.UPLOAD_PROOF && chosenBank && (
            <div className="space-y-6">
              {/* Important Exact Amount Callout Box */}
              <div className="p-5 sm:p-6 rounded-2xl bg-[#FAF8F5] border-2 border-[#14532D]">
                <p className="text-sm font-semibold text-[#44403C]">
                  PENTING: Transfer ke {chosenBank.bankName} (
                  {chosenBank.accountNumber}) a.n. {chosenBank.accountHolder}
                </p>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-sm text-[#57534E]">
                      Nominal yang WAJIB Ditransfer Persis:
                    </p>
                    <p className="font-mono-num text-3xl sm:text-4xl font-bold text-[#14532D] mt-1">
                      {formatRupiah(expectedTotal)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      handleCopy(String(expectedTotal), 'nominal-tagihan')
                    }
                    className="inline-flex items-center gap-2 px-4 py-3 bg-white border border-[#D6D3CD] rounded-xl text-base font-semibold text-[#1C1917] hover:bg-[#EFECE6] cursor-pointer"
                  >
                    {copiedKey === 'nominal-tagihan' ? (
                      <>
                        <Check className="w-5 h-5 text-[#14532D]" />
                        <span>Nominal Tersalin</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-5 h-5" />
                        <span>Salin Angka Nominal</span>
                      </>
                    )}
                  </button>
                </div>
                <p className="mt-3 text-sm text-[#78716C]">
                  Perhatian: Sistem akan otomatis menolak (Pembayaran Gagal)
                  apabila nominal transfer berbeda walaupun hanya selisih Rp 100.
                </p>
              </div>

              {formError && (
                <div className="p-4 rounded-xl bg-[#FEF2F2] border border-[#FECACA] flex items-start gap-3 text-[#991B1B]">
                  <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
                  <p className="text-base font-semibold">{formError}</p>
                </div>
              )}

              <div className="space-y-5">
                <div>
                  <label className="block text-base font-semibold text-[#1C1917] mb-1.5">
                    Nama Pemilik Rekening Pengirim *
                  </label>
                  <input
                    type="text"
                    value={senderAccountName}
                    onChange={(e) => setSenderAccountName(e.target.value)}
                    placeholder="Nama yang tertera pada kartu ATM / buku tabungan Anda"
                    className="w-full px-4 py-3 bg-white border border-[#D6D3CD] rounded-xl text-base focus:outline-none focus:border-[#14532D]"
                  />
                </div>

                <div>
                  <label className="block text-base font-semibold text-[#1C1917] mb-1.5">
                    Nominal yang Anda Transfer Sesuai Bukti Struk (Rp) *
                  </label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 font-mono-num text-lg font-bold text-[#57534E]">
                      Rp
                    </span>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={submittedAmountRaw}
                      onChange={(e) => {
                        const num = parseDigitsToNumber(e.target.value);
                        setSubmittedAmountRaw(num > 0 ? formatThousands(num) : '');
                      }}
                      placeholder={formatThousands(expectedTotal)}
                      className="w-full pl-12 pr-4 py-3.5 bg-white border-2 border-[#D6D3CD] rounded-xl font-mono-num text-xl font-bold text-[#1C1917] focus:outline-none focus:border-[#14532D]"
                    />
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
                    <button
                      type="button"
                      onClick={() =>
                        setSubmittedAmountRaw(formatThousands(expectedTotal))
                      }
                      className="px-3 py-1.5 rounded-lg bg-[#FAF8F5] border border-[#D6D3CD] text-[#14532D] font-semibold hover:bg-[#EFECE6] cursor-pointer"
                    >
                      Isi Sesuai Tagihan ({formatRupiah(expectedTotal)})
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setSubmittedAmountRaw(
                          formatThousands(Math.floor(expectedTotal / 1000) * 1000)
                        )
                      }
                      className="px-3 py-1.5 rounded-lg bg-[#FAF8F5] border border-[#D6D3CD] text-[#78716C] font-medium hover:bg-[#EFECE6] cursor-pointer"
                    >
                      Uji Nominal Berbeda (Dibulatkan)
                    </button>
                  </div>
                </div>

                {/* File Upload Input */}
                <div>
                  <label className="block text-base font-semibold text-[#1C1917] mb-1.5">
                    Foto Bukti Pembayaran / Struk ATM *
                  </label>
                  <label className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-[#A8A29E] rounded-xl bg-[#FAF8F5] hover:bg-[#F3EFE8] transition-colors cursor-pointer text-center">
                    <Upload className="w-8 h-8 text-[#14532D] mb-2" />
                    <span className="text-base font-semibold text-[#1C1917]">
                      {proofFileName
                        ? `Terpilih: ${proofFileName}`
                        : 'Tekan di Sini untuk Pilih Foto Struk dari HP / Komputer'}
                    </span>
                    <span className="text-sm text-[#57534E] mt-1">
                      Format foto JPG, PNG, atau tangkapan layar m-Banking
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleProofFileChange}
                      className="sr-only"
                    />
                  </label>

                  <div className="mt-2.5 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        handleGenerateSampleReceipt(
                          parseDigitsToNumber(submittedAmountRaw) ||
                            expectedTotal
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-[#D6D3CD] text-sm font-semibold text-[#44403C] hover:bg-[#F3EFE8] cursor-pointer"
                    >
                      <FileImage className="w-4 h-4 text-[#14532D]" />
                      <span>Lampirkan Contoh Foto Struk ATM</span>
                    </button>
                  </div>

                  {proofImageUrl && (
                    <div className="mt-4 p-3 rounded-xl border border-[#E5E0D8] bg-white inline-block">
                      <p className="text-xs font-semibold text-[#57534E] mb-2">
                        Pratinjau Foto Bukti Pembayaran:
                      </p>
                      <img
                        src={proofImageUrl}
                        alt="Pratinjau bukti pembayaran"
                        referrerPolicy="no-referrer"
                        className="max-h-56 rounded-lg border border-[#ECE7DF] object-contain"
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: PAYMENT RESULT (SUCCESS OR FAILED DUE TO NOMINAL MISMATCH) */}
          {step === CheckoutStep.RESULT && submittedOrder && (
            <div>
              {submittedOrder.status === OrderStatus.PAYMENT_FAILED ? (
                <div className="p-6 sm:p-8 rounded-2xl bg-[#FEF2F2] border-2 border-[#DC2626]">
                  <div className="flex items-start gap-4">
                    <AlertTriangle className="w-10 h-10 text-[#DC2626] shrink-0" />
                    <div>
                      <h3 className="font-display text-2xl font-bold text-[#991B1B]">
                        Pembayaran Gagal: Nominal Tidak Sesuai!
                      </h3>
                      <p className="mt-2 text-base text-[#7F1D1D] leading-relaxed">
                        Mohon maaf Bapak/Ibu, bukti pembayaran untuk pesanan{' '}
                        <strong className="font-mono-num">
                          {submittedOrder.id}
                        </strong>{' '}
                        ditolak otomatis oleh sistem karena angka yang ditransfer
                        tidak sama persis dengan total tagihan.
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4 bg-white p-5 rounded-xl border border-[#FECACA]">
                    <div>
                      <p className="text-sm text-[#57534E]">
                        Nominal Tagihan Seharusnya:
                      </p>
                      <p className="font-mono-num text-2xl font-bold text-[#14532D] mt-1">
                        {formatRupiah(submittedOrder.expectedTotal)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-[#57534E]">
                        Nominal pada Bukti Anda:
                      </p>
                      <p className="font-mono-num text-2xl font-bold text-[#DC2626] mt-1">
                        {formatRupiah(submittedOrder.submittedAmount)}
                      </p>
                    </div>
                  </div>

                  <p className="mt-4 text-sm font-semibold text-[#991B1B]">
                    Keterangan: {submittedOrder.failureReason}
                  </p>

                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setStep(CheckoutStep.UPLOAD_PROOF)}
                      className="px-6 py-3.5 bg-[#14532D] text-white text-base font-semibold rounded-xl hover:bg-[#0F3F22] cursor-pointer"
                    >
                      Perbaiki Nominal & Kirim Ulang Bukti
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onNavigateOrders();
                      }}
                      className="px-5 py-3.5 bg-white text-[#1C1917] border border-[#D6D3CD] text-base font-semibold rounded-xl hover:bg-[#F3EFE8] cursor-pointer"
                    >
                      Lihat di Pesanan Saya
                    </button>
                  </div>
                </div>
              ) : (
                <div className="p-6 sm:p-8 rounded-2xl bg-[#FAF8F5] border-2 border-[#14532D]">
                  <div className="flex items-start gap-4">
                    <CheckCircle2 className="w-10 h-10 text-[#14532D] shrink-0" />
                    <div>
                      <h3 className="font-display text-2xl font-bold text-[#14532D]">
                        Alhamdulillah, Bukti Pembayaran Sesuai & Diterima!
                      </h3>
                      <p className="mt-2 text-base text-[#44403C] leading-relaxed">
                        Terima kasih{' '}
                        <strong>{submittedOrder.customerName}</strong>. Nominal
                        bukti transfer Anda sebesar{' '}
                        <strong className="font-mono-num text-[#14532D]">
                          {formatRupiah(submittedOrder.submittedAmount)}
                        </strong>{' '}
                        telah cocok dengan tagihan. Pesanan Anda kini berstatus{' '}
                        <strong>Menunggu Konfirmasi Admin</strong>.
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 p-5 bg-white rounded-xl border border-[#E5E0D8] space-y-2 text-sm sm:text-base">
                    <div className="flex justify-between">
                      <span className="text-[#57534E]">Nomor Pesanan</span>
                      <span className="font-mono-num font-bold text-[#1C1917]">
                        {submittedOrder.id}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#57534E]">Rekening Tujuan</span>
                      <span className="font-semibold text-[#1C1917]">
                        {submittedOrder.selectedBankLabel}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#57534E]">Alamat Kirim</span>
                      <span className="font-medium text-[#1C1917] text-right max-w-xs">
                        {submittedOrder.customerAddress}
                      </span>
                    </div>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        resetAndClose();
                        onNavigateOrders();
                      }}
                      className="px-6 py-3.5 bg-[#14532D] text-white text-base font-semibold rounded-xl hover:bg-[#0F3F22] cursor-pointer"
                    >
                      Pantau Status Pesanan Saya
                    </button>
                    <button
                      type="button"
                      onClick={resetAndClose}
                      className="px-5 py-3.5 bg-white text-[#1C1917] border border-[#D6D3CD] text-base font-semibold rounded-xl hover:bg-[#EFECE6] cursor-pointer"
                    >
                      Kembali ke Beranda
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Sticky Footer Navigation Buttons */}
        {step !== CheckoutStep.RESULT && detailedCart.length > 0 && (
          <div className="px-6 py-4 bg-[#FAF8F5] border-t border-[#E5E0D8] flex items-center justify-between gap-4">
            {step === CheckoutStep.CART ? (
              <>
                <div>
                  <span className="text-xs sm:text-sm text-[#57534E] block">
                    Total Pembayaran
                  </span>
                  <span className="font-mono-num text-xl font-bold text-[#14532D]">
                    {formatRupiah(expectedTotal)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleProceedToDelivery}
                  className="px-6 py-3.5 bg-[#14532D] text-white text-base font-semibold rounded-xl hover:bg-[#0F3F22] whitespace-nowrap cursor-pointer"
                >
                  Lanjut Isi Alamat & ATM
                </button>
              </>
            ) : step === CheckoutStep.DELIVERY_AND_ATM ? (
              <>
                <button
                  type="button"
                  onClick={() => setStep(CheckoutStep.CART)}
                  className="inline-flex items-center gap-2 px-4 py-3 bg-white border border-[#D6D3CD] text-base font-semibold text-[#1C1917] rounded-xl hover:bg-[#EFECE6] cursor-pointer"
                >
                  <ArrowLeft className="w-5 h-5" />
                  <span>Kembali</span>
                </button>
                <button
                  type="button"
                  onClick={handleProceedToUploadProof}
                  className="px-6 py-3.5 bg-[#14532D] text-white text-base font-semibold rounded-xl hover:bg-[#0F3F22] whitespace-nowrap cursor-pointer"
                >
                  Lanjut Kirim Bukti Transfer
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setStep(CheckoutStep.DELIVERY_AND_ATM)}
                  className="inline-flex items-center gap-2 px-4 py-3 bg-white border border-[#D6D3CD] text-base font-semibold text-[#1C1917] rounded-xl hover:bg-[#EFECE6] cursor-pointer"
                >
                  <ArrowLeft className="w-5 h-5" />
                  <span>Ubah Alamat / ATM</span>
                </button>
                <button
                  type="button"
                  onClick={handleSubmitPaymentProof}
                  className="px-6 py-3.5 bg-[#14532D] text-white text-base font-semibold rounded-xl hover:bg-[#0F3F22] whitespace-nowrap cursor-pointer"
                >
                  Verifikasi & Kirim Pembayaran
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
