import { Product } from '../types';

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

export function formatThousands(amount: number): string {
  if (!amount || Number.isNaN(amount)) return '';
  return new Intl.NumberFormat('id-ID').format(Math.round(amount));
}

export function parseDigitsToNumber(raw: string): number {
  const digitsOnly = raw.replace(/\D/g, '');
  if (!digitsOnly) return 0;
  return parseInt(digitsOnly, 10);
}

export function getDiscountedPrice(product: Product): number {
  if (!product.discountPercent || product.discountPercent <= 0) {
    return product.price;
  }
  const clamped = Math.min(95, Math.max(0, product.discountPercent));
  return Math.round((product.price * (100 - clamped)) / 100);
}

export function formatOrderDate(isoDate: string): string {
  try {
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(isoDate));
  } catch {
    return isoDate;
  }
}

export function createReceiptSvgDataUri(params: {
  bankName: string;
  accountNumber: string;
  recipientName: string;
  senderName: string;
  amount: number;
  dateLabel: string;
  refId: string;
}): string {
  const formattedAmount = formatRupiah(params.amount);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="760" viewBox="0 0 600 760">
    <rect width="600" height="760" fill="#F5F3EE"/>
    <rect x="48" y="36" width="504" height="688" rx="16" fill="#FFFFFF" stroke="#D6D3CD" stroke-width="2"/>
    <rect x="48" y="36" width="504" height="108" rx="16" fill="#14532D"/>
    <text x="300" y="84" text-anchor="middle" font-family="sans-serif" font-size="24" font-weight="bold" fill="#FFFFFF">BUKTI TRANSFER ATM / BANK</text>
    <text x="300" y="116" text-anchor="middle" font-family="sans-serif" font-size="16" fill="#DCFCE7">${escapeXml(params.bankName)}</text>

    <text x="84" y="196" font-family="sans-serif" font-size="15" fill="#78716C">Tanggal Transaksi</text>
    <text x="516" y="196" text-anchor="end" font-family="monospace" font-size="16" font-weight="bold" fill="#1C1917">${escapeXml(params.dateLabel)}</text>
    <line x1="84" y1="216" x2="516" y2="216" stroke="#E7E5E4" stroke-width="1.5"/>

    <text x="84" y="254" font-family="sans-serif" font-size="15" fill="#78716C">Nomor Referensi</text>
    <text x="516" y="254" text-anchor="end" font-family="monospace" font-size="16" font-weight="bold" fill="#1C1917">${escapeXml(params.refId)}</text>
    <line x1="84" y1="274" x2="516" y2="274" stroke="#E7E5E4" stroke-width="1.5"/>

    <text x="84" y="312" font-family="sans-serif" font-size="15" fill="#78716C">Pengirim</text>
    <text x="516" y="312" text-anchor="end" font-family="sans-serif" font-size="17" font-weight="bold" fill="#1C1917">${escapeXml(params.senderName)}</text>
    <line x1="84" y1="332" x2="516" y2="332" stroke="#E7E5E4" stroke-width="1.5"/>

    <text x="84" y="370" font-family="sans-serif" font-size="15" fill="#78716C">Rekening Tujuan</text>
    <text x="516" y="370" text-anchor="end" font-family="monospace" font-size="17" font-weight="bold" fill="#1C1917">${escapeXml(params.accountNumber)}</text>
    <text x="516" y="396" text-anchor="end" font-family="sans-serif" font-size="15" fill="#44403C">a.n. ${escapeXml(params.recipientName)}</text>
    <line x1="84" y1="420" x2="516" y2="420" stroke="#E7E5E4" stroke-width="1.5"/>

    <rect x="84" y="452" width="432" height="118" rx="12" fill="#FAF8F5" stroke="#D6D3CD" stroke-width="1.5"/>
    <text x="300" y="490" text-anchor="middle" font-family="sans-serif" font-size="16" fill="#57534E">NOMINAL TRANSFER</text>
    <text x="300" y="538" text-anchor="middle" font-family="monospace" font-size="34" font-weight="bold" fill="#14532D">${escapeXml(formattedAmount)}</text>

    <text x="300" y="628" text-anchor="middle" font-family="sans-serif" font-size="17" font-weight="bold" fill="#14532D">STATUS TRANSAKSI: BERHASIL</text>
    <text x="300" y="658" text-anchor="middle" font-family="sans-serif" font-size="14" fill="#78716C">Simpan struk ini sebagai bukti pembayaran sah</text>
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function escapeXml(unsafe: string): string {
  return unsafe
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function saveToStorage<T>(key: string, value: T): boolean {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
