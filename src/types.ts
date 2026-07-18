export interface PricingTier {
  minViews: number;
  maxViews: number;
  pricePerView: number; // This can be the fixed price for the tier if duration is handled separately
  duration: number; // in minutes
}

export interface DurationPricing {
  minutes: number;
  price: number;
}

export interface VipBenefit {
  price: number;
  discount: number; // in percentage
  durationDays: number;
  description?: string;
  features?: string[];
  serverType?: string;
  maxViewsPerDay?: number | string;
  recommendation?: string;
}

export interface QrisItem {
  id: string;
  name: string;
  qrCodeUrl: string;
  isActive: boolean;
}

export interface WebsiteSettings {
  websiteName: string;
  logoUrl: string;
  bannerUrl: string;
  bannerText: string;
  whatsappNumber: string;
  contactEmail: string;
  minWithdraw: number;
  bonusReferral: number;
  minTopUp: number;
  maxTopUp: number;
  adminFee: number;
  pricing: PricingTier[];
  durationPricing: DurationPricing[];
  vips: {
    Silver: VipBenefit;
    Gold: VipBenefit;
    Platinum: VipBenefit;
  };
  qrisList: QrisItem[];
  seo: {
    title: string;
    description: string;
    keywords: string;
  };
  faq: { question: string; answer: string }[];
  themeColor: { primary: string; secondary: string };
  firebaseVapidKey?: string;
  footerText: string;
  copyright: string;
}

export interface User {
  id: string;
  username: string;
  email: string;
  whatsapp: string;
  role: "admin" | "user";
  balance: number;
  referralCode: string;
  referredBy: string | null;
  referralBalance: number;
  vipMember: {
    type: "Regular" | "Silver" | "Gold" | "Platinum";
    expiresAt: string | null;
  };
}

export interface Order {
  id: string;
  userId: string;
  usernameShopee: string;
  liveLink: string;
  views: number;
  duration: number; // in minutes
  notes?: string;
  viewPrice: number;
  durationPrice: number;
  discountApplied: number; // user VIP discount percentage
  voucherDiscount: number; // voucher nominal discount
  adminFee: number;
  totalPayment: number;
  paymentMethod: "saldo" | "qris";
  status: "Menunggu Pembayaran" | "Pembayaran Berhasil" | "Menunggu Diproses" | "Sedang Diproses" | "Booster Berjalan" | "Selesai" | "Dibatalkan";
  paymentProofUrl?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface TopUp {
  id: string;
  userId: string;
  amount: number;
  status: "Pending" | "Proses" | "Sukses" | "Gagal";
  paymentProofUrl?: string;
  createdAt: string;
}

export interface Withdraw {
  id: string;
  userId: string;
  amount: number;
  bankName: string;
  accountNumber: string;
  accountName: string;
  status: "Pending" | "Proses" | "Sukses" | "Gagal";
  createdAt: string;
}

export interface Voucher {
  id: string;
  code: string;
  discountType: "percent" | "nominal";
  value: number;
  minOrder: number;
  maxUses: number;
  usesCount: number;
  isActive: boolean;
  expiresAt: string;
}

export interface ReferredUser {
  username: string;
  createdAt: string;
  isActivated: boolean;
}

export interface ReferralData {
  referredUsers: ReferredUser[];
  totalReferrals: number;
  activeReferrals: number;
  bonusReferralAmount: number;
}
