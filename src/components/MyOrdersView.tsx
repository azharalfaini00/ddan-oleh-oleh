import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  FileImage,
  PackageCheck,
  Truck,
  Upload,
  X,
  XCircle,
} from 'lucide-react';
import { BankAccount, Order, OrderStatus } from '../types';
import {
  createReceiptSvgDataUri,
  formatOrderDate,
  formatRupiah,
  formatThousands,
  parseDigitsToNumber,
} from '../utils/format';

interface MyOrdersViewProps {
  orders: Order[];
  banks: BankAccount[];
  onResubmitOrderPayment: (
    orderId: string,
    newAmount: number,
    newProofUrl: string,
    senderName: string
  ) => Order;
  onNavigateStore: () => void;
}

export const MyOrdersView: React.FC<MyOrdersViewProps> = ({
  orders,
  banks,
  onResubmitOrderPayment,
  onNavigateStore,
}) => {
  const [reuploadOrder, setReuploadOrder] = useState<Order | null>(null);
  const [senderName, setSenderName] = useState('');
  const [amountInput, setAmountInput] = useState('');
  const [proofUrl, setProofUrl] = useState('');
  const [proofName, setProofName] = useState('');
  const [feedbackMsg, setFeedbackMsg] = useState<{
    isError: boolean;
    text: string;
  } | null>(null);
  const [previewProofOrder, setPreviewProofOrder] = useState<Order | null>(
    null
  );

  const openResubmitModal = (order: Order) => {
    setReuploadOrder(order);
    setSenderName(order.senderAccountName);
    setAmountInput('');
    setProofUrl(order.proofImageUrl);
    setProofName('Bukti sebelumnya (bisa diganti)');
    setFeedbackMsg(null);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setProofName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setProofUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleUseSampleExactReceipt = (order: Order, nominal: number) => {
    const bank = banks.find((b) => b.id === order.selectedBankId) || banks[0];
    const uri = createReceiptSvgDataUri({
      bankName: bank?.bankName || 'Bank Tujuan',
      accountNumber: bank?.accountNumber || '-',
      recipientName: bank?.accountHolder || 'Al-Barakah Haramain',
      senderName: senderName || order.customerName,
      amount: nominal,
      dateLabel: 'Kirim Ulang · Struk ATM',
      refId: `REV-${Math.floor(100000 + Math.random() * 899999)}`,
    });
    setProofUrl(uri);
    setProofName(`struk-perbaikan-${nominal}.svg`);
  };

  const handleSubmitRetry = () => {
    if (!reuploadOrder) return;
    const numeric = parseDigitsToNumber(amountInput);
    if (!numeric || numeric <= 0) {
      setFeedbackMsg({
        isError: true,
        text: 'Mohon isi angka nominal yang Anda transfer sesuai struk.',
      });
      return;
    }
    if (!proofUrl) {
      setFeedbackMsg({
        isError: true,
        text: 'Mohon lampirkan foto bukti transfer.',
      });
      return;
    }

    const updated = onResubmitOrderPayment(
      reuploadOrder.id,
      numeric,
      proofUrl,
      senderName.trim() || reuploadOrder.senderAccountName
    );

    if (updated.status === OrderStatus.PAYMENT_FAILED) {
      setReuploadOrder(updated);
      setFeedbackMsg({
        isError: true,
        text:
          updated.failureReason ||
          'Pembayaran masih gagal karena nominal belum sesuai tagihan.',
      });
    } else {
      setReuploadOrder(null);
      setFeedbackMsg(null);
    }
  };

  const renderStatusLabel = (status: OrderStatus) => {
    switch (status) {
      case OrderStatus.WAITING_CONFIRMATION:
        return (
          <span className="inline-flex items-center gap-2 text-base font-bold text-[#B45309]">
            <Clock className="w-5 h-5 shrink-0" />
            <span>Menunggu Konfirmasi Admin</span>
          </span>
        );
      case OrderStatus.PAYMENT_FAILED:
        return (
          <span className="inline-flex items-center gap-2 text-base font-bold text-[#DC2626]">
            <AlertTriangle className="w-5 h-5 shrink-0" />
            <span>Pembayaran Gagal (Nominal Berbeda)</span>
          </span>
        );
      case OrderStatus.CONFIRMED:
        return (
          <span className="inline-flex items-center gap-2 text-base font-bold text-[#14532D]">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span>Pembayaran Dikonfirmasi · Sedang Dikemas</span>
          </span>
        );
      case OrderStatus.SHIPPED:
        return (
          <span className="inline-flex items-center gap-2 text-base font-bold text-[#0F766E]">
            <Truck className="w-5 h-5 shrink-0" />
            <span>Paket Dalam Pengiriman</span>
          </span>
        );
      case OrderStatus.COMPLETED:
        return (
          <span className="inline-flex items-center gap-2 text-base font-bold text-[#14532D]">
            <PackageCheck className="w-5 h-5 shrink-0" />
            <span>Pesanan Selesai Diterima</span>
          </span>
        );
      case OrderStatus.REJECTED:
        return (
          <span className="inline-flex items-center gap-2 text-base font-bold text-[#DC2626]">
            <XCircle className="w-5 h-5 shrink-0" />
            <span>Bukti Pembayaran Ditolak Admin</span>
          </span>
        );
    }
  };

  return (
    <section className="max-w-[1280px] mx-auto pl-20 sm:pl-24 pr-5 sm:pr-8 py-10 pb-20">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E5E0D8]">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#1C1917]">
            Daftar Pesanan Saya
          </h1>
          <p className="text-base text-[#57534E] mt-1">
            Pantau status verifikasi pembayaran ATM dan pengiriman oleh-oleh Anda.
          </p>
        </div>
        <button
          type="button"
          onClick={onNavigateStore}
          className="px-5 py-3 bg-[#14532D] text-white text-base font-semibold rounded-xl hover:bg-[#0F3F22] whitespace-nowrap shrink-0 cursor-pointer"
        >
          Belanja Oleh-Oleh Lagi
        </button>
      </div>

      {orders.length === 0 ? (
        <div className="mt-8 bg-white border border-[#E5E0D8] rounded-2xl p-12 text-center">
          <p className="font-display text-2xl font-bold text-[#1C1917]">
            Belum Ada Riwayat Pesanan
          </p>
          <p className="text-base text-[#57534E] mt-2">
            Pesanan yang Anda buat akan tampil lengkap beserta bukti pembayarannya di sini.
          </p>
        </div>
      ) : (
        <div className="mt-8 space-y-6">
          {orders.map((order) => (
            <article
              key={order.id}
              className="bg-white border border-[#E5E0D8] rounded-2xl p-6 sm:p-8"
            >
              <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[#ECE7DF]">
                <div>
                  <p className="text-sm text-[#57534E]">
                    <strong className="font-mono-num text-[#1C1917]">
                      {order.id}
                    </strong>{' '}
                    · {formatOrderDate(order.createdAt)} · Penerima:{' '}
                    {order.customerName}
                  </p>
                  <div className="mt-2">{renderStatusLabel(order.status)}</div>
                </div>

                <div className="text-left sm:text-right">
                  <span className="text-sm text-[#57534E] block">
                    Total Tagihan Seharusnya
                  </span>
                  <span className="font-mono-num text-2xl font-bold text-[#14532D]">
                    {formatRupiah(order.expectedTotal)}
                  </span>
                </div>
              </div>

              {/* Alert Box when payment failed due to wrong nominal or rejected */}
              {(order.status === OrderStatus.PAYMENT_FAILED ||
                order.status === OrderStatus.REJECTED) && (
                <div className="mt-5 p-5 rounded-xl bg-[#FEF2F2] border border-[#FECACA] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <p className="text-base font-bold text-[#991B1B]">
                      {order.failureReason ||
                        order.adminNote ||
                        'Nominal transfer belum sesuai dengan tagihan pesanan.'}
                    </p>
                    <p className="text-sm text-[#7F1D1D] mt-1">
                      Nominal terkirim sebelumnya:{' '}
                      <strong className="font-mono-num">
                        {formatRupiah(order.submittedAmount)}
                      </strong>{' '}
                      · Seharusnya:{' '}
                      <strong className="font-mono-num">
                        {formatRupiah(order.expectedTotal)}
                      </strong>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openResubmitModal(order)}
                    className="px-5 py-3 bg-[#14532D] text-white text-base font-semibold rounded-xl hover:bg-[#0F3F22] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Kirim Ulang Bukti Sesuai Nominal
                  </button>
                </div>
              )}

              {order.adminNote &&
                order.status !== OrderStatus.PAYMENT_FAILED &&
                order.status !== OrderStatus.REJECTED && (
                  <p className="mt-4 text-sm sm:text-base text-[#14532D] font-medium">
                    Catatan Toko: {order.adminNote}
                  </p>
                )}

              {/* Order Items & Bank Details */}
              <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 space-y-2">
                  <p className="text-sm font-semibold text-[#57534E]">
                    Rincian Barang Dipesan:
                  </p>
                  {order.items.map((item, idx) => (
                    <div
                      key={`${order.id}-${idx}`}
                      className="flex justify-between text-base text-[#1C1917]"
                    >
                      <span>
                        {item.productName} ({item.quantity} x{' '}
                        <span className="font-mono-num">
                          {formatRupiah(item.unitPriceAfterDiscount)}
                        </span>
                        )
                      </span>
                      <span className="font-mono-num font-semibold">
                        {formatRupiah(item.subtotal)}
                      </span>
                    </div>
                  ))}
                  <p className="pt-2 text-sm text-[#57534E]">
                    Alamat Kirim: {order.customerAddress} ({order.customerPhone})
                  </p>
                </div>

                <div className="lg:col-span-5 p-4 rounded-xl bg-[#FAF8F5] border border-[#ECE7DF] flex flex-col justify-between gap-3">
                  <div className="text-sm space-y-1">
                    <p className="text-[#57534E]">
                      Tujuan ATM:{' '}
                      <strong className="text-[#1C1917]">
                        {order.selectedBankLabel}
                      </strong>
                    </p>
                    <p className="text-[#57534E]">
                      Pengirim:{' '}
                      <strong className="text-[#1C1917]">
                        {order.senderAccountName}
                      </strong>
                    </p>
                    <p className="text-[#57534E]">
                      Nominal Bukti Terkirim:{' '}
                      <strong className="font-mono-num text-[#1C1917]">
                        {formatRupiah(order.submittedAmount)}
                      </strong>
                    </p>
                  </div>
                  <div>
                    <button
                      type="button"
                      onClick={() => setPreviewProofOrder(order)}
                      className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-[#D6D3CD] rounded-xl text-sm font-semibold text-[#1C1917] hover:bg-[#EFECE6] cursor-pointer"
                    >
                      <FileImage className="w-4 h-4 text-[#14532D]" />
                      <span>Lihat Foto Bukti Transfer</span>
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Proof Preview Modal */}
      {previewProofOrder && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1C1917]/65"
        >
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 border border-[#E5E0D8]">
            <div className="flex items-center justify-between pb-3 border-b border-[#ECE7DF]">
              <h3 className="font-display text-lg font-bold text-[#1C1917]">
                Bukti Pembayaran {previewProofOrder.id}
              </h3>
              <button
                type="button"
                onClick={() => setPreviewProofOrder(null)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#FAF8F5] text-sm font-semibold cursor-pointer"
              >
                <X className="w-4 h-4" />
                <span>Tutup</span>
              </button>
            </div>
            <div className="mt-4 flex justify-center bg-[#FAF8F5] p-3 rounded-xl border border-[#ECE7DF]">
              <img
                src={previewProofOrder.proofImageUrl}
                alt={`Bukti transfer ${previewProofOrder.id}`}
                referrerPolicy="no-referrer"
                className="max-h-[65vh] object-contain rounded-lg"
              />
            </div>
          </div>
        </div>
      )}

      {/* Re-upload Exact Payment Modal */}
      {reuploadOrder && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1C1917]/65"
        >
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 sm:p-8 border border-[#E5E0D8] max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-[#ECE7DF]">
              <h3 className="font-display text-xl font-bold text-[#1C1917]">
                Perbaiki Bukti Pembayaran ({reuploadOrder.id})
              </h3>
              <button
                type="button"
                onClick={() => setReuploadOrder(null)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#FAF8F5] text-sm font-semibold cursor-pointer"
              >
                <X className="w-4 h-4" />
                <span>Tutup</span>
              </button>
            </div>

            <div className="mt-4 p-4 rounded-xl bg-[#FAF8F5] border border-[#14532D]">
              <p className="text-sm text-[#57534E]">
                Nominal Tepat yang Harus Ditransfer:
              </p>
              <p className="font-mono-num text-3xl font-bold text-[#14532D] mt-1">
                {formatRupiah(reuploadOrder.expectedTotal)}
              </p>
            </div>

            {feedbackMsg && (
              <div className="mt-4 p-4 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] text-sm font-semibold">
                {feedbackMsg.text}
              </div>
            )}

            <div className="mt-5 space-y-4">
              <div>
                <label className="block text-base font-semibold text-[#1C1917] mb-1">
                  Nama Rekening Pengirim
                </label>
                <input
                  type="text"
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  className="w-full px-4 py-3 border border-[#D6D3CD] rounded-xl text-base"
                />
              </div>

              <div>
                <label className="block text-base font-semibold text-[#1C1917] mb-1">
                  Nominal yang Ditransfer (Rp) *
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={amountInput}
                  onChange={(e) => {
                    const num = parseDigitsToNumber(e.target.value);
                    setAmountInput(num > 0 ? formatThousands(num) : '');
                  }}
                  placeholder={formatThousands(reuploadOrder.expectedTotal)}
                  className="w-full px-4 py-3 border-2 border-[#D6D3CD] rounded-xl font-mono-num text-xl font-bold"
                />
                <button
                  type="button"
                  onClick={() =>
                    setAmountInput(formatThousands(reuploadOrder.expectedTotal))
                  }
                  className="mt-2 px-3 py-1.5 rounded-lg bg-[#FAF8F5] border border-[#D6D3CD] text-sm font-semibold text-[#14532D] cursor-pointer"
                >
                  Isi Nominal Tepat ({formatRupiah(reuploadOrder.expectedTotal)})
                </button>
              </div>

              <div>
                <label className="block text-base font-semibold text-[#1C1917] mb-1">
                  Unggah Foto Struk Baru
                </label>
                <label className="flex flex-col items-center justify-center p-4 border-2 border-dashed border-[#A8A29E] rounded-xl bg-[#FAF8F5] cursor-pointer text-center">
                  <Upload className="w-6 h-6 text-[#14532D] mb-1" />
                  <span className="text-sm font-semibold">{proofName}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="sr-only"
                  />
                </label>
                <button
                  type="button"
                  onClick={() =>
                    handleUseSampleExactReceipt(
                      reuploadOrder,
                      parseDigitsToNumber(amountInput) ||
                        reuploadOrder.expectedTotal
                    )
                  }
                  className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#D6D3CD] text-xs font-semibold cursor-pointer"
                >
                  <FileImage className="w-4 h-4 text-[#14532D]" />
                  <span>Gunakan Contoh Struk Baru</span>
                </button>
              </div>

              <div className="pt-3 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setReuploadOrder(null)}
                  className="px-4 py-3 rounded-xl border border-[#D6D3CD] text-base font-semibold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleSubmitRetry}
                  className="px-6 py-3 rounded-xl bg-[#14532D] text-white text-base font-semibold hover:bg-[#0F3F22] cursor-pointer"
                >
                  Kirim & Verifikasi Ulang
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
