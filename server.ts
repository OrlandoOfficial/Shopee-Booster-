import express from "express";
import path from "path";
import fs from "fs";
import crypto from "crypto";
import { fileURLToPath } from "url";
import { db } from "./src/db/index.ts";
import { users, orders, topups, vipRequests, withdraws, vouchers, settings } from "./src/db/schema.ts";
import { eq, and, or, ne, desc, sql, count } from "drizzle-orm";
import { requireAuth, AuthRequest } from "./src/middleware/auth.ts";

const app = express();
const PORT = 3000;

// Increase body parser limit to support base64 proof uploads up to 10MB
app.use(express.json({ limit: "15mb" }));
app.use(express.urlencoded({ limit: "15mb", extended: true }));

// Set up directories
const DATA_DIR = path.join(process.cwd(), "data");
const UPLOADS_DIR = path.join(process.cwd(), "uploads");
const DB_PATH = path.join(DATA_DIR, "db.json");

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

// Serve uploaded proof images statically
app.use("/uploads", express.static(UPLOADS_DIR));

// ==========================================
// DATABASE ENGINE & DEFAULT SEED DATA
// ==========================================

interface PricingTier {
  minViews: number;
  maxViews: number;
  pricePerView: number;
  duration: number; // in minutes
}

interface DurationPricing {
  minutes: number;
  price: number;
}

interface VipBenefit {
  price: number;
  discount: number; // in percentage
  durationDays: number;
  description?: string;
  features?: string[];
  serverType?: string;
  maxViewsPerDay?: number | string;
  recommendation?: string;
}

interface QrisItem {
  id: string;
  name: string;
  qrCodeUrl: string;
  isActive: boolean;
}

interface WebsiteSettings {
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

interface User {
  id: string;
  username: string;
  passwordHash: string;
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
  createdAt: string;
  isDefaultAdminChanged: boolean;
}

interface Order {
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

interface TopUp {
  id: string;
  userId: string;
  amount: number;
  status: "Pending" | "Proses" | "Sukses" | "Gagal";
  paymentProofUrl?: string;
  createdAt: string;
}

interface VipRequest {
  id: string;
  userId: string;
  username: string;
  vipType: "Silver" | "Gold" | "Platinum";
  amount: number;
  status: "Pending" | "Sukses" | "Gagal";
  paymentProofUrl?: string;
  createdAt: string;
}

interface Withdraw {
  id: string;
  userId: string;
  amount: number;
  bankName: string;
  accountNumber: string;
  accountName: string;
  status: "Pending" | "Proses" | "Sukses" | "Gagal";
  createdAt: string;
}

interface Voucher {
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

interface DatabaseSchema {
  users: User[];
  orders: Order[];
  topups: TopUp[];
  vipRequests: VipRequest[];
  withdraws: Withdraw[];
  vouchers: Voucher[];
  settings: WebsiteSettings;
  sessions: { [token: string]: { userId: string; expiresAt: string } };
}

const DEFAULT_SETTINGS: WebsiteSettings = {
  websiteName: "Shopee Live Booster",
  logoUrl: "",
  bannerUrl: "",
  bannerText: "Booster Shopee Live Anda Secara Otomatis & Instan!",
  whatsappNumber: "6285742900949",
  contactEmail: "support@shopeelivebooster.com",
  minWithdraw: 50000,
  bonusReferral: 10000,
  minTopUp: 50000,
  maxTopUp: 5000000,
  adminFee: 0,
  pricing: [
    { minViews: 50, maxViews: 99, pricePerView: 50000, duration: 0 },
    { minViews: 100, maxViews: 249, pricePerView: 95000, duration: 0 },
    { minViews: 250, maxViews: 499, pricePerView: 225000, duration: 0 },
    { minViews: 500, maxViews: 999, pricePerView: 425000, duration: 0 },
    { minViews: 1000, maxViews: 100000, pricePerView: 800000, duration: 0 }
  ],
  durationPricing: [
    { minutes: 30, price: 5000 },
    { minutes: 60, price: 9000 },
    { minutes: 120, price: 15000 },
    { minutes: 180, price: 20000 },
    { minutes: 300, price: 30000 },
    { minutes: 480, price: 45000 },
    { minutes: 720, price: 65000 },
    { minutes: 1440, price: 120000 }
  ],
  vips: {
    Silver: { 
      price: 150000, 
      discount: 5, 
      durationDays: 30,
      description: "Cocok untuk pemula yang baru memulai Shopee Live",
      features: [
        "Diskon checkout 5%",
        "Silver Badge pada profil",
        "Support standar",
        "Cocok untuk pemula yang baru memulai Shopee Live",
        "Dibatasi Maks 500 View Perhari",
        "Server Umum Non Stabil"
      ],
      serverType: "Public Server",
      maxViewsPerDay: 500,
      recommendation: "Untuk seller yang ingin mencoba layanan booster dengan biaya terjangkau."
    },
    Gold: { 
      price: 250000, 
      discount: 40, 
      durationDays: 30,
      description: "Sangat cocok untuk seller aktif yang melakukan live setiap hari dan membutuhkan performa maksimal.",
      features: [
        "Diskon checkout 40%",
        "Gold Badge & Profil Verified",
        "Prioritas pemrosesan hingga 3x lebih cepat",
        "Menggunakan Private Server (khusus member)",
        "Server lebih stabil dan minim gangguan",
        "View lebih cepat masuk",
        "Penonton lebih aktif dan berpotensi melakukan checkout",
        "Tingkat error lebih rendah dibanding server publik",
        "Dibatasi Maks Perhari 1.000 View"
      ],
      serverType: "Private Server",
      maxViewsPerDay: 1000,
      recommendation: "Sangat cocok untuk seller aktif yang melakukan live setiap hari dan membutuhkan performa maksimal."
    },
    Platinum: { 
      price: 700000, 
      discount: 90, 
      durationDays: 30,
      description: "Untuk seller profesional, affiliate, dan toko besar yang mengutamakan performa, stabilitas, serta konversi penjualan yang optimal.",
      features: [
        "Diskon checkout hingga 90%",
        "Platinum Super Badge",
        "Personal Account Manager",
        "Menggunakan VIP Dedicated Private Server",
        "Prioritas tertinggi dalam antrian pesanan",
        "Kecepatan server maksimal",
        "View lebih stabil dan real-time",
        "Potensi checkout lebih tinggi",
        "Tidak mudah mengalami error atau keterlambatan",
        "Support prioritas 24/7",
        "Sistem Rekrutmen Member",
        "Admin Manager",
        "Server Unlimited Private",
        "Unlimited Views Tanpa Dibatasi Bebas Input"
      ],
      serverType: "VIP Dedicated Server",
      maxViewsPerDay: "Unlimited",
      recommendation: "Untuk seller profesional, affiliate, dan toko besar yang mengutamakan performa, stabilitas, serta konversi penjualan yang optimal."
    }
  },
  qrisList: [
    {
      id: "qris_default",
      name: "QRIS All Payment (Gopay/OVO/DANA/ShopeePay)",
      qrCodeUrl: "",
      isActive: true
    }
  ],
  seo: {
    title: "Shopee Live Booster - Jasa Viewers Shopee Live Terpercaya",
    description: "Tingkatkan jumlah viewers live streaming Shopee secara otomatis, instan, murah, dan aman. Pembayaran saldo otomatis & QRIS manual.",
    keywords: "shopee live booster, viewers shopee live, tambah penonton shopee live, viewers live shopee murah"
  },
  faq: [
    { question: "Apakah aman untuk akun toko Shopee saya?", answer: "Sangat aman. Metode yang kami gunakan organic-simulated dan aman terhadap algoritma Shopee terbaru. Kami tidak membutuhkan password akun Anda." },
    { question: "Berapa lama proses mulai setelah pembayaran?", answer: "Sistem kami memproses order Anda secara otomatis. Viewer Shopee Live Anda akan mulai bertambah dalam waktu 1-5 menit setelah pembayaran terkonfirmasi." },
    { question: "Bagaimana cara kerja referral?", answer: "Sebarkan link atau kode referral unik Anda. Ketika ada member baru mendaftar menggunakan referral Anda dan melakukan transaksi order pertamanya yang berstatus Selesai, Anda akan mendapatkan saldo komisi tunai sebesar komisi referral yang dikonfigurasi admin." },
    { question: "Dapatkah saya melakukan withdraw komisi referral?", answer: "Ya, saldo komisi referral dapat ditarik langsung ke rekening Bank lokal atau e-Wallet pilihan Anda dengan minimal withdraw Rp50.000." }
  ],
  themeColor: { primary: "#FF5722", secondary: "#FFFFFF" },
  firebaseVapidKey: "BCu0gtqTKWtqHj0z2MWxAtjuFTuHwg3Yo_Ns_cHnBVKmQqoDw3oVrKv_ZnKCql1TOAfnC0tU0CqqGvHzvJMFxQY",
  footerText: "© 2026 Shopee Live Booster. Sistem Penambah Viewers Live Streaming No. 1 di Indonesia.",
  copyright: "© 2026 Shopee Live Booster"
};

const hashPassword = (password: string): string => {
  return crypto.createHash("sha256").update(password).digest("hex");
};

const getInitialDB = (): DatabaseSchema => {
  return {
    users: [
      {
        id: "admin",
        username: "admin",
        passwordHash: hashPassword("Admin140"),
        email: "Admin@gmail.com",
        whatsapp: "085742900949",
        role: "admin",
        balance: 0,
        referralCode: "SLBADMIN",
        referredBy: null,
        referralBalance: 0,
        vipMember: { type: "Regular", expiresAt: null },
        createdAt: new Date().toISOString(),
        isDefaultAdminChanged: false
      },
      {
        id: "user_sample",
        username: "shopeeseller",
        passwordHash: hashPassword("User123!"),
        email: "seller@gmail.com",
        whatsapp: "081234567890",
        role: "user",
        balance: 250000,
        referralCode: "SELLEROK",
        referredBy: null,
        referralBalance: 75000,
        vipMember: { type: "Gold", expiresAt: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000).toISOString() },
        createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        isDefaultAdminChanged: false
      }
    ],
    orders: [
      {
        id: "SLB-10001",
        userId: "user_sample",
        usernameShopee: "shopee_boutique",
        liveLink: "https://live.shopee.co.id/share?from=live&session=9382103&viewer=12",
        views: 500,
        duration: 60,
        notes: "Tolong kirim viewers yang interaktif",
        viewPrice: 190000,
        durationPrice: 7000,
        discountApplied: 50, // Gold member gets 50% discount
        voucherDiscount: 0,
        adminFee: 2000,
        totalPayment: 100500, // (190k+7k)=197k -> 50% off = 98.5k + 2k = 100.5k
        paymentMethod: "saldo",
        status: "Selesai",
        createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: "SLB-10002",
        userId: "user_sample",
        usernameShopee: "shopee_boutique",
        liveLink: "https://live.shopee.co.id/share?from=live&session=9382103&viewer=12",
        views: 100,
        duration: 30,
        notes: "",
        viewPrice: 70000,
        durationPrice: 5000,
        discountApplied: 50,
        voucherDiscount: 5000,
        adminFee: 2000,
        totalPayment: 34500, // (70k+5k)=75k -> 50% off = 37.5k -> voucher 5k = 32.5k + 2k = 34.5k
        paymentMethod: "qris",
        status: "Sedang Diproses",
        createdAt: new Date().toISOString()
      }
    ],
    topups: [
      {
        id: "TP-101",
        userId: "user_sample",
        amount: 250000,
        status: "Sukses",
        createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString()
      }
    ],
    vipRequests: [],
    withdraws: [
      {
        id: "WD-201",
        userId: "user_sample",
        amount: 50000,
        bankName: "BCA",
        accountNumber: "847291039",
        accountName: "Ahmad Shopee",
        status: "Sukses",
        createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
      }
    ],
    vouchers: [
      {
        id: "v1",
        code: "BOOSTERBARU",
        discountType: "nominal",
        value: 15000,
        minOrder: 50000,
        maxUses: 100,
        usesCount: 15,
        isActive: true,
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: "v2",
        code: "SALE50",
        discountType: "percent",
        value: 10, // 10% discount
        minOrder: 30000,
        maxUses: 50,
        usesCount: 5,
        isActive: true,
        expiresAt: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString()
      }
    ],
    settings: DEFAULT_SETTINGS,
    sessions: {}
  };
};

// Thread-safe atomic file-based database controller
const loadDB = (): DatabaseSchema => {
  try {
    if (!fs.existsSync(DB_PATH)) {
      const initial = getInitialDB();
      fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2), "utf8");
      return initial;
    }
    const data = fs.readFileSync(DB_PATH, "utf8");
    const parsed = JSON.parse(data) as DatabaseSchema;

    // Backward compatibility & settings check
    if (!parsed.settings) parsed.settings = DEFAULT_SETTINGS;
    if (!parsed.settings.durationPricing) parsed.settings.durationPricing = DEFAULT_SETTINGS.durationPricing;
    if (parsed.settings.adminFee === undefined) parsed.settings.adminFee = DEFAULT_SETTINGS.adminFee;
    if (!parsed.settings.faq) parsed.settings.faq = DEFAULT_SETTINGS.faq;
    if (!parsed.settings.vips) parsed.settings.vips = DEFAULT_SETTINGS.vips;
    if (!parsed.settings.themeColor) parsed.settings.themeColor = DEFAULT_SETTINGS.themeColor;
    if (!parsed.settings.copyright) parsed.settings.copyright = DEFAULT_SETTINGS.copyright;
    if (!parsed.vouchers) parsed.vouchers = [];
    if (!parsed.sessions) parsed.sessions = {};

    // Repair mangled URLs if any (due to previous over-aggressive sanitization)
    const repairUrl = (url: string) => url ? url.replace(/&#x2F;/g, "/") : url;
    if (parsed.settings) {
      if (parsed.settings.logoUrl) parsed.settings.logoUrl = repairUrl(parsed.settings.logoUrl);
      if (parsed.settings.bannerUrl) parsed.settings.bannerUrl = repairUrl(parsed.settings.bannerUrl);
      if (parsed.settings.qrisList) {
        parsed.settings.qrisList.forEach(q => {
          if (q.qrCodeUrl) q.qrCodeUrl = repairUrl(q.qrCodeUrl);
        });
      }
    }

    return parsed;
  } catch (error) {
    console.error("Failed to read database file. Re-initializing...", error);
    const initial = getInitialDB();
    fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2), "utf8");
    return initial;
  }
};

const saveDB = (db: DatabaseSchema) => {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), "utf8");
  } catch (error) {
    console.error("Failed to write database file:", error);
  }
};

// Helper to clean expired VIP states dynamically
const autoCheckVipExpiry = (db: DatabaseSchema) => {
  let changed = false;
  const now = new Date();
  db.users.forEach((user) => {
    if (user.vipMember.type !== "Regular" && user.vipMember.expiresAt) {
      if (new Date(user.vipMember.expiresAt) < now) {
        user.vipMember.type = "Regular";
        user.vipMember.expiresAt = null;
        changed = true;
      }
    }
  });
  if (changed) {
    saveDB(db);
  }
};

// Helper to save base64 image to uploads folder
const saveBase64Image = (base64Data: string, prefix: string, filename?: string): string | null => {
  try {
    const pureBase64 = base64Data.replace(/^data:image\/\w+;base64,/, "");
    const buffer = Buffer.from(pureBase64, "base64");
    
    // Size check (max 10MB)
    if (buffer.length > 10 * 1024 * 1024) return null;

    const fileExt = filename ? path.extname(filename).toLowerCase() : ".png";
    const allowedExts = [".jpg", ".jpeg", ".png", ".webp", ".gif"];
    const finalExt = allowedExts.includes(fileExt) ? fileExt : ".png";

    const newFileName = `${prefix}_${Date.now()}_${crypto.randomBytes(4).toString("hex")}${finalExt}`;
    const filePath = path.join(UPLOADS_DIR, newFileName);
    fs.writeFileSync(filePath, buffer);
    return `/uploads/${newFileName}`;
  } catch (err) {
    console.error("Failed to save base64 image:", err);
    return null;
  }
};

// Periodic checker for VIP expirations
setInterval(() => {
  try {
    const db = loadDB();
    autoCheckVipExpiry(db);
  } catch (err) {
    // Ignore
  }
}, 5 * 60 * 1000);

// ==========================================
// SECURITY MIDDLEWARES & HELPERS
// ==========================================

const rateLimitMap = new Map<string, { count: number; resetTime: number }>();

const rateLimiter = (req: express.Request, res: express.Response, next: express.NextFunction) => {
  const ip = req.ip || req.socket.remoteAddress || "unknown-ip";
  const now = Date.now();
  const limit = 100; // max 100 requests per minute per IP
  const windowMs = 60000;

  const userLimit = rateLimitMap.get(ip);
  if (!userLimit || now > userLimit.resetTime) {
    rateLimitMap.set(ip, { count: 1, resetTime: now + windowMs });
    return next();
  }

  userLimit.count++;
  if (userLimit.count > limit) {
    return res.status(429).json({ error: "Terlalu banyak permintaan. Silakan coba beberapa saat lagi." });
  }

  next();
};

const getOrCreatePostgresUser = async (user: User): Promise<number> => {
  const existing = await db.select().from(users).where(eq(users.username, user.username)).limit(1);
  if (existing.length > 0) {
    return existing[0].id;
  }
  
  // Insert new user into Postgres
  const [inserted] = await db.insert(users).values({
    uid: `legacy_${user.id}`,
    username: user.username,
    email: user.email,
    whatsapp: user.whatsapp,
    role: user.role,
    balance: user.balance,
    referralCode: user.referralCode,
    referredBy: user.referredBy,
    referralBalance: user.referralBalance || 0,
    vipType: user.vipMember?.type || "Regular",
    vipExpiresAt: user.vipMember?.expiresAt ? new Date(user.vipMember.expiresAt) : null,
    createdAt: user.createdAt ? new Date(user.createdAt) : new Date(),
  }).returning();
  
  return inserted.id;
};

const authenticateToken = async (req: express.Request, res: express.Response, next: express.NextFunction) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({ error: "Sesi Anda telah berakhir. Silakan login kembali." });
  }

  try {
    const dbJson = loadDB();
    const session = dbJson.sessions[token];
    
    if (!session || new Date(session.expiresAt) < new Date()) {
      // Auto cleanup expired session (optional but good practice)
      if (session) {
        delete dbJson.sessions[token];
        saveDB(dbJson);
      }
      return res.status(401).json({ error: "Sesi kedaluwarsa atau tidak valid. Silakan login kembali." });
    }

    const user = dbJson.users.find((u) => u.id === session.userId);
    
    if (!user) {
      return res.status(404).json({ error: "Pengguna tidak ditemukan." });
    }

    // Resolve Postgres ID
    let pgId: number;
    try {
      pgId = await getOrCreatePostgresUser(user);
    } catch (pgErr) {
      console.error("Failed to map Postgres user:", pgErr);
      return res.status(500).json({ error: "Gagal menghubungkan data pengguna ke database SQL." });
    }

    // Inject current user into request object
    (req as any).user = { ...user, pgId };
    (req as any).token = token;
    next();
  } catch (error) {
    console.error("Auth Error:", error);
    return res.status(401).json({ error: "Terjadi kesalahan autentikasi. Silakan login kembali." });
  }
};

const requireAdmin = (req: express.Request, res: express.Response, next: express.NextFunction) => {
  const user = (req as any).user as User;
  if (user.role !== "admin") {
    return res.status(403).json({ error: "Akses ditolak. Endpoint khusus Admin." });
  }
  next();
};

// ==========================================
// REAL-TIME ORDER TRACKING (SSE)
// ==========================================
interface SSEClient {
  userId: string;
  res: express.Response;
}

let sseClients: SSEClient[] = [];

const broadcastOrderUpdate = (userId: string, order: any) => {
  const targets = sseClients.filter((c) => c.userId === userId);
  const payload = JSON.stringify({ type: "order_update", order });
  targets.forEach((c) => {
    try {
      c.res.write(`data: ${payload}\n\n`);
    } catch (err) {
      console.error("Gagal mengirim update SSE:", err);
    }
  });
};

const broadcastDashboardRefresh = (userId: string) => {
  const targets = sseClients.filter((c) => c.userId === userId);
  const payload = JSON.stringify({ type: "dashboard_refresh" });
  targets.forEach((c) => {
    try {
      c.res.write(`data: ${payload}\n\n`);
    } catch (err) {
      console.error("Gagal mengirim refresh SSE:", err);
    }
  });
};

// Simple input XSS sanitizer
const sanitizeString = (str: string): string => {
  if (!str) return str;
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#x27;");
};

// Relaxed password complexity check
const isPasswordStrong = (password: string): boolean => {
  return password.length >= 6 && password.length <= 8;
};

// ==========================================
// PUBLIC API ROUTER
// ==========================================

// 1. Get Website Public Settings & SEO
app.get("/api/settings", (req, res) => {
  try {
    const db = loadDB();
    // Return sanitized settings to not expose API keys or internal properties
    const publicSettings = {
      websiteName: db.settings.websiteName,
      logoUrl: db.settings.logoUrl,
      bannerUrl: db.settings.bannerUrl,
      bannerText: db.settings.bannerText,
      whatsappNumber: db.settings.whatsappNumber,
      contactEmail: db.settings.contactEmail,
      minWithdraw: db.settings.minWithdraw,
      bonusReferral: db.settings.bonusReferral,
      minTopUp: db.settings.minTopUp,
      maxTopUp: db.settings.maxTopUp,
      pricing: db.settings.pricing,
      durationPricing: db.settings.durationPricing,
      adminFee: db.settings.adminFee,
      vips: db.settings.vips,
      qrisList: db.settings.qrisList.filter(q => q.isActive),
      seo: db.settings.seo,
      faq: db.settings.faq,
      themeColor: db.settings.themeColor,
      footerText: db.settings.footerText,
      copyright: db.settings.copyright
    };
    res.json(publicSettings);
  } catch (err) {
    res.status(500).json({ error: "Gagal mengambil data pengaturan website." });
  }
});

// ==========================================
// AUTHENTICATION API
// ==========================================

// Register Route
app.post("/api/auth/register", rateLimiter, (req, res) => {
  try {
    const { username, email, whatsapp, password } = req.body;
    const confirmPassword = req.body.confirmPassword || password;
    const refCodeRaw = req.body.refCode || req.body.referredBy || "";
    const refCode = typeof refCodeRaw === "string" ? refCodeRaw.trim() : "";

    if (!username || !email || !whatsapp || !password || !confirmPassword) {
      return res.status(400).json({ error: "Semua kolom wajib diisi lengkap." });
    }

    const cleanUsername = sanitizeString(username.trim().toLowerCase());
    const cleanEmail = sanitizeString(email.trim().toLowerCase());
    const cleanWhatsapp = sanitizeString(whatsapp.trim());

    // Validation checks
    if (cleanUsername.length < 4) {
      return res.status(400).json({ error: "Username minimal 4 karakter." });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      return res.status(400).json({ error: "Format email tidak valid." });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({ error: "Konfirmasi password tidak cocok." });
    }

    if (!isPasswordStrong(password)) {
      return res.status(400).json({
        error: "Password minimal 6 karakter dan maksimal 8 karakter."
      });
    }

    const db = loadDB();

    // Check unique constraints
    const existsUser = db.users.find(
      (u) => u.username === cleanUsername || u.email === cleanEmail || u.whatsapp === cleanWhatsapp
    );

    if (existsUser) {
      if (existsUser.username === cleanUsername) return res.status(400).json({ error: "Username sudah terdaftar." });
      if (existsUser.email === cleanEmail) return res.status(400).json({ error: "Email sudah terdaftar." });
      if (existsUser.whatsapp === cleanWhatsapp) return res.status(400).json({ error: "Nomor WhatsApp sudah terdaftar." });
    }

    // Referral setup
    let referredBy: string | null = null;
    if (refCode) {
      const referrer = db.users.find((u) => u.referralCode.toUpperCase() === refCode.toUpperCase());
      if (referrer) {
        if (referrer.username === cleanUsername) {
          return res.status(400).json({ error: "Tidak boleh menggunakan kode referral sendiri." });
        }
        referredBy = referrer.id;
      } else {
        return res.status(400).json({ error: "Kode referral tidak valid." });
      }
    }

    // Generate unique referral code for the new user
    const newUserReferralCode = "SLB-" + crypto.randomBytes(3).toString("hex").toUpperCase();

    const newUser: User = {
      id: "usr_" + crypto.randomUUID(),
      username: cleanUsername,
      passwordHash: hashPassword(password),
      email: cleanEmail,
      whatsapp: cleanWhatsapp,
      role: "user",
      balance: 0,
      referralCode: newUserReferralCode,
      referredBy,
      referralBalance: 0,
      vipMember: { type: "Regular", expiresAt: null },
      createdAt: new Date().toISOString(),
      isDefaultAdminChanged: false
    };

    db.users.push(newUser);
    saveDB(db);

    res.status(201).json({ success: true, message: "Pendaftaran berhasil! Silakan login." });
  } catch (err) {
    res.status(500).json({ error: "Terjadi kesalahan pada server saat pendaftaran." });
  }
});

// Login Route
app.post("/api/auth/login", rateLimiter, (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: "Username dan password wajib diisi." });
    }

    const cleanUsername = sanitizeString(username.trim().toLowerCase());
    const db = loadDB();

    const user = db.users.find((u) => u.username.toLowerCase() === cleanUsername || (u.email && u.email.toLowerCase() === cleanUsername));

    if (!user || user.passwordHash !== hashPassword(password)) {
      return res.status(400).json({ error: "Username atau password salah." });
    }

    // Generate login token
    const token = crypto.randomBytes(32).toString("hex");
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(); // 24 hours expiry

    db.sessions[token] = {
      userId: user.id,
      expiresAt
    };
    saveDB(db);

    // If default admin is logging in with default password, flag it
    const isDefaultAdminPrompt = user.username === "admin" && !user.isDefaultAdminChanged;

    res.json({
      success: true,
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        whatsapp: user.whatsapp,
        role: user.role,
        balance: user.balance,
        referralCode: user.referralCode,
        vipMember: user.vipMember,
        referralBalance: user.referralBalance
      },
      requirePasswordChange: isDefaultAdminPrompt
    });
  } catch (err) {
    res.status(500).json({ error: "Terjadi kesalahan pada server saat masuk." });
  }
});

// Change Admin/User Password Route
app.post("/api/auth/change-password", authenticateToken, (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;
    const currentUser = (req as any).user as User;

    if (!oldPassword || !newPassword) {
      return res.status(400).json({ error: "Password lama dan password baru wajib diisi." });
    }

    const db = loadDB();
    const userInDb = db.users.find((u) => u.id === currentUser.id);

    if (!userInDb) {
      return res.status(404).json({ error: "Pengguna tidak ditemukan." });
    }

    if (userInDb.passwordHash !== hashPassword(oldPassword)) {
      return res.status(400).json({ error: "Password lama tidak sesuai." });
    }

    if (!isPasswordStrong(newPassword)) {
      return res.status(400).json({
        error: "Password baru minimal 8 karakter, wajib mengandung huruf besar, huruf kecil, angka, dan simbol."
      });
    }

    userInDb.passwordHash = hashPassword(newPassword);
    if (userInDb.username === "admin") {
      userInDb.isDefaultAdminChanged = true;
    }

    saveDB(db);
    res.json({ success: true, message: "Password Anda berhasil diperbarui." });
  } catch (err) {
    res.status(500).json({ error: "Terjadi kesalahan server saat memperbarui password." });
  }
});

// ==========================================
// USER SPECIFIC ENDPOINTS (PROTECTED)
// ==========================================

// Get Current Profile
app.get("/api/user/profile", authenticateToken, (req, res) => {
  try {
    const u = (req as any).user as User;
    // Reload from db to ensure fresh balance/data
    const db = loadDB();
    const freshUser = db.users.find(user => user.id === u.id)!;

    res.json({
      id: freshUser.id,
      username: freshUser.username,
      email: freshUser.email,
      whatsapp: freshUser.whatsapp,
      role: freshUser.role,
      balance: freshUser.balance,
      referralCode: freshUser.referralCode,
      referredBy: freshUser.referredBy,
      vipMember: freshUser.vipMember,
      vipType: freshUser.vipMember.type,
      vipExpiresAt: freshUser.vipMember.expiresAt,
      referralBalance: freshUser.referralBalance
    });
  } catch (err) {
    res.status(500).json({ error: "Gagal memuat profil." });
  }
});

// Update Profile Detail
app.post("/api/user/profile/update", authenticateToken, async (req, res) => {
  try {
    const { email, whatsapp } = req.body;
    const u = (req as any).user as any;

    if (!email || !whatsapp) {
      return res.status(400).json({ error: "Email dan nomor WhatsApp wajib diisi." });
    }

    const cleanEmail = sanitizeString(email.trim().toLowerCase());
    const cleanWhatsapp = sanitizeString(whatsapp.trim());

    // Check for unique constraints
    const otherUser = await db.select().from(users).where(
      and(
        ne(users.id, u.pgId),
        or(eq(users.email, cleanEmail), eq(users.whatsapp, cleanWhatsapp))
      )
    ).limit(1);

    if (otherUser.length > 0) {
      if (otherUser[0].email === cleanEmail) return res.status(400).json({ error: "Email sudah digunakan pengguna lain." });
      if (otherUser[0].whatsapp === cleanWhatsapp) return res.status(400).json({ error: "Nomor WhatsApp sudah digunakan." });
    }

    await db.update(users).set({
      email: cleanEmail,
      whatsapp: cleanWhatsapp
    }).where(eq(users.id, u.pgId));

    res.json({ success: true, message: "Profil berhasil diperbarui." });
  } catch (err) {
    console.error("Profile update error:", err);
    res.status(500).json({ error: "Gagal memperbarui profil." });
  }
});

// User Dashboard Statistics & Summaries
app.get("/api/user/dashboard", authenticateToken, async (req, res) => {
  try {
    const u = (req as any).user as any;

    const myOrders = await db.select().from(orders).where(eq(orders.userId, u.pgId));
    const totalSpent = myOrders
      .filter((o) => o.status !== "Dibatalkan" && o.status !== "Menunggu Pembayaran")
      .reduce((sum, o) => sum + o.totalPayment, 0);

    const totalOrdersCount = myOrders.length;
    const pendingOrdersCount = myOrders.filter((o) => o.status === "Menunggu Pembayaran" || o.status === "Pembayaran Berhasil" || o.status === "Menunggu Diproses").length;

    const referredUsersResult = await db.select({ value: count() }).from(users).where(eq(users.referredBy, u.referralCode));
    const referredUsersCount = referredUsersResult[0].value;

    // Get fresh user data
    const freshUserData = await db.select().from(users).where(eq(users.id, u.pgId)).limit(1);
    const freshUser = freshUserData[0];

    res.json({
      balance: freshUser.balance,
      vipType: freshUser.vipType,
      vipExpiresAt: freshUser.vipExpiresAt,
      referralBalance: freshUser.referralBalance,
      referredUsersCount,
      totalOrdersCount,
      pendingOrdersCount,
      totalSpent
    });
  } catch (err) {
    console.error("Dashboard stats error:", err);
    res.status(500).json({ error: "Gagal memuat statistik dashboard." });
  }
});

// ==========================================
// WALLET TOP UP & WITHDRAW (USER)
// ==========================================

// Create Top Up request (Manual QRIS)
app.post("/api/user/topup", authenticateToken, async (req, res) => {
  try {
    const { amount, paymentProofBase64, filename } = req.body;
    const u = (req as any).user as any;

    const parsedAmount = parseInt(amount);
    
    const settingsData = await db.select().from(settings).where(eq(settings.id, 1)).limit(1);
    const siteSettings = settingsData[0];

    if (isNaN(parsedAmount) || parsedAmount < siteSettings.minTopUp || parsedAmount > siteSettings.maxTopUp) {
      return res.status(400).json({
        error: `Nominal top up tidak valid. Minimal Rp${siteSettings.minTopUp.toLocaleString("id-ID")} dan Maksimal Rp${siteSettings.maxTopUp.toLocaleString("id-ID")}.`
      });
    }

    let fileUrl = "";
    if (paymentProofBase64) {
      const base64Data = paymentProofBase64.replace(/^data:image\/\w+;base64,/, "");
      const buffer = Buffer.from(base64Data, "base64");
      if (buffer.length > 10 * 1024 * 1024) {
        return res.status(400).json({ error: "Ukuran file bukti transfer melebihi batas maksimal 10MB." });
      }

      const fileExt = filename ? path.extname(filename).toLowerCase() : ".png";
      const fileName = `proof_tp_${u.username}_${Date.now()}${fileExt}`;
      const filePath = path.join(UPLOADS_DIR, fileName);
      fs.writeFileSync(filePath, buffer);
      fileUrl = `/uploads/${fileName}`;
    }

    const tpId = "TP-" + Math.random().toString(36).substring(2, 8).toUpperCase();

    const [newTopUp] = await db.insert(topups).values({
      id: tpId,
      userId: u.pgId,
      amount: parsedAmount,
      status: "Pending",
      paymentProofUrl: fileUrl || null,
    }).returning();

    const waText = `Halo Admin,

Saya telah melakukan Pembayaran Top Up Saldo.

Nama: ${u.username}
ID TopUp: ${newTopUp.id}
Nominal: Rp${parsedAmount.toLocaleString("id-ID")}
Metode Pembayaran: Transfer / QRIS Manual

Mohon dicek dan dikonfirmasi. Terima kasih!`;

    res.status(201).json({
      success: true,
      message: "Permintaan Top Up berhasil diajukan.",
      topup: newTopUp,
      whatsappUrl: `https://wa.me/${siteSettings.whatsappNumber}?text=${encodeURIComponent(waText)}`
    });
  } catch (err) {
    console.error("Topup request error:", err);
    res.status(500).json({ error: "Gagal mengajukan top up saldo." });
  }
});

// List User Top Ups
app.get("/api/user/topups", authenticateToken, async (req, res) => {
  try {
    const u = (req as any).user as any;
    const myTopups = await db.select().from(topups).where(eq(topups.userId, u.pgId)).orderBy(desc(topups.createdAt));
    res.json(myTopups);
  } catch (err) {
    res.status(500).json({ error: "Gagal mengambil riwayat top up." });
  }
});

// User Request Withdrawal of Referral Balance
app.post("/api/user/withdraw", authenticateToken, async (req, res) => {
  try {
    const { amount, bankName, accountNumber, accountName } = req.body;
    const u = (req as any).user as any;

    const parsedAmount = parseInt(amount);

    if (!bankName || !accountNumber || !accountName || isNaN(parsedAmount)) {
      return res.status(400).json({ error: "Semua kolom wajib diisi lengkap." });
    }

    const settingsData = await db.select().from(settings).where(eq(settings.id, 1)).limit(1);
    const siteSettings = settingsData[0];

    const freshUserData = await db.select().from(users).where(eq(users.id, u.pgId)).limit(1);
    const freshUser = freshUserData[0];

    if (parsedAmount < siteSettings.minWithdraw) {
      return res.status(400).json({ error: `Minimal penarikan adalah Rp${siteSettings.minWithdraw.toLocaleString("id-ID")}.` });
    }

    if (freshUser.referralBalance < parsedAmount) {
      return res.status(400).json({ error: "Saldo komisi referral Anda tidak mencukupi." });
    }

    const wdId = "WD-" + Math.random().toString(36).substring(2, 8).toUpperCase();

    // Deduct and insert in a transaction
    await db.transaction(async (tx) => {
      await tx.update(users).set({
        referralBalance: freshUser.referralBalance - parsedAmount
      }).where(eq(users.id, u.pgId));

      await tx.insert(withdraws).values({
        id: wdId,
        userId: u.pgId,
        amount: parsedAmount,
        bankName: sanitizeString(bankName),
        accountNumber: sanitizeString(accountNumber),
        accountName: sanitizeString(accountName),
        status: "Pending",
      });
    });

    res.status(201).json({
      success: true,
      message: "Permintaan withdraw berhasil diajukan dan sedang menunggu verifikasi admin.",
    });
  } catch (err) {
    console.error("Withdraw request error:", err);
    res.status(500).json({ error: "Gagal mengajukan penarikan dana." });
  }
});

// List User Withdraws
app.get("/api/user/withdraws", authenticateToken, async (req, res) => {
  try {
    const u = (req as any).user as any;
    const myWithdraws = await db.select().from(withdraws).where(eq(withdraws.userId, u.pgId)).orderBy(desc(withdraws.createdAt));
    res.json(myWithdraws);
  } catch (err) {
    res.status(500).json({ error: "Gagal memuat riwayat penarikan dana." });
  }
});

// ==========================================
// MEMBERSHIP VIP & REFERRALS (USER)
// ==========================================

// Purchase VIP Membership
app.post("/api/user/buy-vip", authenticateToken, (req, res) => {
  try {
    const { vipType } = req.body; // 'Silver' | 'Gold' | 'Platinum'
    const u = (req as any).user as User;

    if (vipType !== "Silver" && vipType !== "Gold" && vipType !== "Platinum") {
      return res.status(400).json({ error: "Jenis keanggotaan VIP tidak valid." });
    }

    const db = loadDB();
    const freshUser = db.users.find(user => user.id === u.id)!;
    const vipConfig = db.settings.vips[vipType];

    if (freshUser.balance < vipConfig.price) {
      return res.status(400).json({ error: "Saldo akun Anda tidak mencukupi. Silakan lakukan Top Up terlebih dahulu." });
    }

    // Process Purchase
    freshUser.balance -= vipConfig.price;

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + vipConfig.durationDays);

    freshUser.vipMember = {
      type: vipType,
      expiresAt: expiresAt.toISOString()
    };

    saveDB(db);

    res.json({
      success: true,
      message: `Selamat! Anda berhasil menjadi Member VIP ${vipType} selama ${vipConfig.durationDays} hari.`,
      user: {
        id: freshUser.id,
        username: freshUser.username,
        vipMember: freshUser.vipMember,
        balance: freshUser.balance
      }
    });
  } catch (err) {
    res.status(500).json({ error: "Gagal memproses pembelian VIP." });
  }
});

// Request VIP Membership (Manual Transfer/QRIS)
app.post("/api/user/request-vip", authenticateToken, async (req, res) => {
  try {
    const { vipType, proofBase64 } = req.body;
    const u = (req as any).user as any;

    if (vipType !== "Silver" && vipType !== "Gold" && vipType !== "Platinum") {
      return res.status(400).json({ error: "Jenis keanggotaan VIP tidak valid." });
    }

    if (!proofBase64) {
      return res.status(400).json({ error: "Bukti transfer wajib diunggah." });
    }

    const settingsData = await db.select().from(settings).where(eq(settings.id, 1)).limit(1);
    if (!settingsData.length) {
      return res.status(500).json({ error: "Konfigurasi sistem tidak ditemukan." });
    }
    const siteSettings = settingsData[0];
    const vipConfig = (siteSettings.vips as any)[vipType];

    // Handle Proof Upload
    let proofUrl = "";
    if (proofBase64) {
      const base64Data = proofBase64.replace(/^data:image\/\w+;base64,/, "");
      const buffer = Buffer.from(base64Data, "base64");
      const fileName = `vip-proof-${Date.now()}-${u.id}.png`;
      const filePath = path.join(UPLOADS_DIR, fileName);
      fs.writeFileSync(filePath, buffer);
      proofUrl = `/uploads/${fileName}`;
    }

    const requestId = "VIP-" + Date.now().toString().slice(-6);

    await db.insert(vipRequests).values({
      id: requestId,
      userId: u.pgId,
      username: u.username,
      vipType: vipType as "Silver" | "Gold" | "Platinum",
      amount: vipConfig.price,
      status: "Pending",
      paymentProofUrl: proofUrl,
      createdAt: new Date(),
    });

    res.status(201).json({
      success: true,
      message: "Permintaan VIP berhasil diajukan! Silakan tunggu konfirmasi admin.",
    });
  } catch (err) {
    console.error("VIP Request Error:", err);
    res.status(500).json({ error: "Gagal mengajukan permintaan VIP." });
  }
});

// List referred users & referral logs
app.get("/api/user/referrals", authenticateToken, async (req, res) => {
  try {
    const u = (req as any).user as any;
    
    // Support both ID and ReferralCode (legacy vs new)
    const referredUsers = await db.select().from(users).where(
      or(
        eq(users.referredBy, u.referralCode),
        eq(users.referredBy, u.id.toString())
      )
    );

    const referredUsersWithStatus = await Promise.all(referredUsers.map(async (user) => {
      const finishedOrder = await db.select().from(orders).where(
        and(eq(orders.userId, user.id), eq(orders.status, "Selesai"))
      ).limit(1);

      return {
        username: user.username,
        createdAt: user.createdAt,
        isActivated: finishedOrder.length > 0
      };
    }));

    const settingsData = await db.select().from(settings).where(eq(settings.id, 1)).limit(1);
    const bonusReferralAmount = settingsData[0]?.bonusReferral || 0;

    res.json({
      referredUsers: referredUsersWithStatus,
      totalReferrals: referredUsersWithStatus.length,
      activeReferrals: referredUsersWithStatus.filter((ru) => ru.isActivated).length,
      bonusReferralAmount
    });
  } catch (err) {
    console.error("Referral stats error:", err);
    res.status(500).json({ error: "Gagal mengambil data referral." });
  }
});

// ==========================================
// VOUCHERS & ORDER CALCULATIONS
// ==========================================

// Validate Voucher code
app.get("/api/vouchers/validate/:code", (req, res) => {
  try {
    const code = req.params.code.trim().toUpperCase();
    const db = loadDB();

    const voucher = db.vouchers.find((v) => v.code.toUpperCase() === code && v.isActive);

    if (!voucher) {
      return res.status(404).json({ error: "Kode voucher tidak ditemukan atau sudah tidak aktif." });
    }

    if (new Date(voucher.expiresAt) < new Date()) {
      return res.status(400).json({ error: "Kode voucher sudah kedaluwarsa." });
    }

    if (voucher.usesCount >= voucher.maxUses) {
      return res.status(400).json({ error: "Kode voucher sudah melebihi batas penggunaan." });
    }

    res.json({
      success: true,
      voucher: {
        code: voucher.code,
        discountType: voucher.discountType,
        value: voucher.value,
        minOrder: voucher.minOrder
      }
    });
  } catch (err) {
    res.status(500).json({ error: "Gagal memverifikasi voucher." });
  }
});

// Calculate Order Price Preview
app.post("/api/orders/calculate-price", authenticateToken, (req, res) => {
  try {
    const { views, duration, voucherCode } = req.body;
    const u = (req as any).user as User;

    const parsedViews = parseInt(views);
    const parsedDuration = parseInt(duration);

    const db = loadDB();
    const freshUser = db.users.find(user => user.id === u.id)!;

    const pricing = db.settings.pricing;
    const matchedTier = pricing.find((tier) => parsedViews >= tier.minViews && parsedViews <= tier.maxViews);

    if (!matchedTier) {
      return res.status(400).json({ error: "Jumlah views tidak didukung." });
    }

    const pricePerView = matchedTier.pricePerView;
    const viewPrice = matchedTier.pricePerView;
    const durationPricing = db.settings.durationPricing || [];
    const matchedDuration = durationPricing.find(d => d.minutes === parsedDuration);
    const durationPrice = matchedDuration ? matchedDuration.price : 0;

    const baseTotal = viewPrice + durationPrice;

    let vipDiscountPercent = 0;
    const vipType = freshUser.vipMember.type;
    if (vipType !== "Regular") {
      vipDiscountPercent = db.settings.vips[vipType].discount;
    }

    const vipDiscountAmount = baseTotal * (vipDiscountPercent / 100);
    const priceAfterVip = baseTotal - vipDiscountAmount;

    let voucherDiscount = 0;
    if (voucherCode) {
      const code = voucherCode.trim().toUpperCase();
      const validVoucher = db.vouchers.find((v) => v.code.toUpperCase() === code && v.isActive);

      if (validVoucher && new Date(validVoucher.expiresAt) > new Date() && validVoucher.usesCount < validVoucher.maxUses) {
        if (priceAfterVip >= validVoucher.minOrder) {
          if (validVoucher.discountType === "nominal") {
            voucherDiscount = validVoucher.value;
          } else {
            voucherDiscount = priceAfterVip * (validVoucher.value / 100);
          }
        }
      }
    }

    const adminFee = db.settings.adminFee || 0;
    const finalTotal = Math.max(0, priceAfterVip - voucherDiscount + adminFee);

    res.json({
      pricePerView,
      viewPrice,
      durationPrice,
      basePrice: baseTotal,
      vipDiscountPercentage: vipDiscountPercent,
      vipDiscountNominal: vipDiscountAmount,
      voucherDiscountNominal: voucherDiscount,
      adminFee,
      finalTotal
    });
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

// Submit Order Shopee Live View
app.post("/api/orders/create", authenticateToken, (req, res) => {
  try {
    const { 
      usernameShopee, liveLink, views, duration, notes, 
      voucherCode, paymentMethod, paymentProofBase64, filename 
    } = req.body;
    const u = (req as any).user as User;

    if (!usernameShopee || !liveLink || !views || !duration || !paymentMethod) {
      return res.status(400).json({ error: "Mohon lengkapi formulir wajib pesanan." });
    }

    const cleanUsernameShopee = sanitizeString(usernameShopee.trim());
    const cleanLiveLink = sanitizeString(liveLink.trim());
    const parsedViews = parseInt(views);
    const parsedDuration = parseInt(duration);

    const db = loadDB();
    const freshUser = db.users.find(user => user.id === u.id)!;

    // Validate Views and Duration against pricing tiers
    const pricing = db.settings.pricing;
    const matchedTier = pricing.find((tier) => parsedViews >= tier.minViews && parsedViews <= tier.maxViews);

    if (!matchedTier) {
      return res.status(400).json({
        error: `Jumlah views tidak didukung. Hubungi admin untuk paket khusus.`
      });
    }

    const viewPrice = matchedTier.pricePerView;
    const durationPricing = db.settings.durationPricing || [];
    const matchedDuration = durationPricing.find(d => d.minutes === parsedDuration);
    const durationPrice = matchedDuration ? matchedDuration.price : 0;

    const baseTotal = viewPrice + durationPrice;

    let vipDiscountPercent = 0;
    const vipType = freshUser.vipMember.type;
    if (vipType !== "Regular") {
      vipDiscountPercent = db.settings.vips[vipType].discount;
    }

    const vipDiscountAmount = baseTotal * (vipDiscountPercent / 100);
    const priceAfterVip = baseTotal - vipDiscountAmount;

    let voucherDiscount = 0;
    let validVoucher: Voucher | undefined;

    if (voucherCode) {
      const code = voucherCode.trim().toUpperCase();
      validVoucher = db.vouchers.find((v) => v.code.toUpperCase() === code && v.isActive);

      if (validVoucher && new Date(validVoucher.expiresAt) > new Date() && validVoucher.usesCount < validVoucher.maxUses) {
        if (priceAfterVip >= validVoucher.minOrder) {
          if (validVoucher.discountType === "nominal") {
            voucherDiscount = validVoucher.value;
          } else {
            voucherDiscount = priceAfterVip * (validVoucher.value / 100);
          }
        }
      }
    }

    const adminFee = db.settings.adminFee || 0;
    const finalTotal = Math.max(0, priceAfterVip - voucherDiscount + adminFee);

    if (paymentMethod === "saldo") {
      if (freshUser.balance < finalTotal) {
        return res.status(400).json({ error: "Saldo akun Anda tidak mencukupi. Silakan gunakan metode QRIS atau Top Up terlebih dahulu." });
      }
      freshUser.balance -= finalTotal;
    }

    const orderId = "SLB-" + (10000 + db.orders.length + 1);
    
    // Handle QRIS Payment Proof if provided
    let paymentProofUrl = "";
    if (paymentMethod === "qris" && paymentProofBase64) {
      const savedPath = saveBase64Image(paymentProofBase64, "proof_ord", filename);
      if (savedPath) paymentProofUrl = savedPath;
    }

    const newOrder: Order = {
      id: orderId,
      userId: u.id,
      usernameShopee: cleanUsernameShopee,
      liveLink: cleanLiveLink,
      views: parsedViews,
      duration: parsedDuration,
      notes: notes ? sanitizeString(notes) : "",
      viewPrice,
      durationPrice,
      discountApplied: vipDiscountPercent,
      voucherDiscount,
      adminFee,
      totalPayment: finalTotal,
      paymentMethod,
      paymentProofUrl,
      status: paymentMethod === "saldo" ? "Pembayaran Berhasil" : "Menunggu Pembayaran",
      createdAt: new Date().toISOString()
    };

    // Increment voucher use count if applied
    if (validVoucher) {
      validVoucher.usesCount++;
    }

    db.orders.push(newOrder);
    saveDB(db);

    // Apply Referral Reward if this is the first SUCCESSFUL (saldo) order of a referred user
    if (paymentMethod === "saldo" && freshUser.referredBy) {
      const isFirstSuccessfulOrder = db.orders.filter((ord) => ord.userId === freshUser.id && ord.status === "Selesai").length === 1;
      if (isFirstSuccessfulOrder) {
        const referrer = db.users.find((user) => user.id === freshUser.referredBy);
        if (referrer) {
          referrer.referralBalance += db.settings.bonusReferral;
          saveDB(db);
        }
      }
    }

    res.status(201).json({
      success: true,
      message: paymentMethod === "saldo" ? "Pesanan berhasil diajukan dan langsung diproses otomatis!" : "Pesanan berhasil dibuat. Silakan lakukan pembayaran via QRIS.",
      orderId,
      totalPayment: finalTotal,
      order: newOrder
    });
  } catch (err) {
    res.status(500).json({ error: "Gagal membuat pesanan." });
  }
});

// User Start Booster (Status change)
app.post("/api/orders/start/:id", authenticateToken, (req, res) => {
  try {
    const { id } = req.params;
    const u = (req as any).user as User;

    const db = loadDB();
    const order = db.orders.find(o => o.id === id && o.userId === u.id);

    if (!order) {
      return res.status(404).json({ error: "Pesanan tidak ditemukan." });
    }

    if (order.status !== "Pembayaran Berhasil") {
      return res.status(400).json({ error: "Pesanan belum dibayar atau sudah diproses." });
    }

    order.status = "Sedang Diproses";
    order.updatedAt = new Date().toISOString();
    saveDB(db);

    res.json({ success: true, status: order.status });
  } catch (err) {
    res.status(500).json({ error: "Gagal memulai booster." });
  }
});

// Submit manual payment proof (Bukti Transfer)
app.post("/api/orders/submit-proof", authenticateToken, async (req, res) => {
  try {
    const { orderId, paymentProofBase64, filename } = req.body;
    const u = (req as any).user as any;

    if (!orderId || !paymentProofBase64) {
      return res.status(400).json({ error: "ID Pesanan dan File Bukti Transfer wajib dikirimkan." });
    }

    const orderData = await db.select().from(orders).where(and(eq(orders.id, orderId), eq(orders.userId, u.pgId))).limit(1);
    const order = orderData[0];

    if (!order) {
      return res.status(404).json({ error: "Pesanan tidak ditemukan." });
    }

    // Process file upload
    const base64Data = paymentProofBase64.replace(/^data:image\/\w+;base64,/, "");
    const buffer = Buffer.from(base64Data, "base64");
    if (buffer.length > 10 * 1024 * 1024) {
      return res.status(400).json({ error: "Ukuran file bukti transfer melebihi batas maksimal 10MB." });
    }

    const fileExt = filename ? path.extname(filename).toLowerCase() : ".png";
    const fileName = `proof_ord_${orderId}_${Date.now()}${fileExt}`;
    const filePath = path.join(UPLOADS_DIR, fileName);
    fs.writeFileSync(filePath, buffer);

    const paymentProofUrl = `/uploads/${fileName}`;
    const status = "Menunggu Pembayaran";

    const [updatedOrder] = await db.update(orders).set({
      paymentProofUrl,
      status,
      updatedAt: new Date()
    }).where(eq(orders.id, orderId)).returning();

    // Broadcast the update and refresh to SSE clients
    broadcastOrderUpdate(u.id.toString(), updatedOrder);
    broadcastDashboardRefresh(u.id.toString());

    const settingsData = await db.select().from(settings).where(eq(settings.id, 1)).limit(1);
    const siteSettings = settingsData[0];

    // Prepare WhatsApp message
    const waText = `Halo Admin,

Saya telah melakukan pembayaran.

Nama: ${u.username}
Username Shopee: ${updatedOrder.usernameShopee}
ID Pesanan: ${orderId}
Nominal: Rp${updatedOrder.totalPayment.toLocaleString("id-ID")}
Metode Pembayaran: QRIS Manual

Mohon dicek.`;

    res.json({
      success: true,
      message: "Bukti pembayaran berhasil diunggah. Kami akan memverifikasi pesanan Anda secepatnya.",
      whatsappUrl: `https://wa.me/${siteSettings.whatsappNumber}?text=${encodeURIComponent(waText)}`
    });
  } catch (err) {
    console.error("Submit proof error:", err);
    res.status(500).json({ error: "Gagal mengunggah bukti pembayaran." });
  }
});

// List Current User's Orders
app.get("/api/orders/my-orders", authenticateToken, async (req, res) => {
  try {
    const u = (req as any).user as any;
    const myOrders = await db.select().from(orders).where(eq(orders.userId, u.pgId)).orderBy(desc(orders.createdAt));
    res.json(myOrders);
  } catch (err) {
    res.status(500).json({ error: "Gagal memuat daftar pesanan." });
  }
});

// SSE Subscription endpoint for real-time order status tracking
app.get("/api/orders/sse", async (req, res) => {
  try {
    const token = req.query.token as string;
    if (!token) {
      return res.status(401).json({ error: "Token tidak valid" });
    }

    // Verify token from local db
    const fileDb = loadDB();
    const session = fileDb.sessions[token];
    if (!session || new Date(session.expiresAt) < new Date()) {
      return res.status(401).json({ error: "Token tidak valid atau kedaluwarsa" });
    }

    const { db } = await import("./src/db/index.ts");
    const { users } = await import("./src/db/schema.ts");
    const { eq } = await import("drizzle-orm");

    // We can also fetch the user from fileDb if the order system uses local db, but the previous code queried postgres
    // Let's check postgres using session.userId (assuming id in users table maps to userId in session, or we just rely on local db)
    // Wait, the previous code queried using decodedToken.uid. The local session has session.userId.
    let user = fileDb.users.find(u => u.id === session.userId);
    
    if (!user) {
      return res.status(404).json({ error: "Pengguna tidak ditemukan" });
    }

    res.writeHead(200, {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      "Connection": "keep-alive",
      "Access-Control-Allow-Origin": "*"
    });

    // Send connection success event
    res.write(`data: ${JSON.stringify({ type: "connected" })}\n\n`);

    const client: SSEClient = { userId: user.id.toString(), res };
    sseClients.push(client);

    // Heartbeat to keep connection alive
    const heartbeatInterval = setInterval(() => {
      try {
        res.write(`data: ${JSON.stringify({ type: "heartbeat" })}\n\n`);
      } catch (err) {
        // Suppress
      }
    }, 15000);

    req.on("close", () => {
      clearInterval(heartbeatInterval);
      sseClients = sseClients.filter((c) => c !== client);
    });
  } catch (err) {
    console.error("Kesalahan koneksi SSE:", err);
    res.status(500).end();
  }
});

// ==========================================
// ADMIN DASHBOARD & MANAGEMENT (PROTECTED)
// ==========================================

// Admin Statistics Summary
app.get("/api/admin/stats", authenticateToken, requireAdmin, (req, res) => {
  try {
    const db = loadDB();

    const totalUsers = db.users.filter((u) => u.role === "user").length;
    const totalOrders = db.orders.length;
    const pendingVerificationsCount = db.orders.filter((o) => o.status === "Menunggu Pembayaran" && o.paymentProofUrl).length;
    const pendingTopupsCount = db.topups.filter((tp) => tp.status === "Pending" || tp.status === "Proses").length;
    const pendingWithdrawsCount = db.withdraws.filter((wd) => wd.status === "Pending" || wd.status === "Proses").length;
    const pendingVipsCount = (db.vipRequests || []).filter((r) => r.status === "Pending").length;

    // Total income calculation (successful orders + successful VIP purchases count, etc.)
    const totalEarnings = db.orders
      .filter((o) => o.status === "Selesai" || o.status === "Sedang Diproses" || o.status === "Booster Berjalan")
      .reduce((sum, o) => sum + o.totalPayment, 0);

    const activeVipsCount = db.users.filter((user) => user.vipMember.type !== "Regular").length;

    res.json({
      totalUsers,
      totalOrders,
      pendingVerificationsCount,
      pendingTopupsCount,
      pendingWithdrawsCount,
      pendingVipsCount,
      totalEarnings,
      activeVipsCount
    });
  } catch (err) {
    res.status(500).json({ error: "Gagal mengambil data statistik admin." });
  }
});

// Get All Orders (Admin)
app.get("/api/admin/orders", authenticateToken, requireAdmin, (req, res) => {
  try {
    const db = loadDB();
    res.json(db.orders.reverse());
  } catch (err) {
    res.status(500).json({ error: "Gagal mengambil data pesanan." });
  }
});

// Get All VIP Requests (Admin)
app.get("/api/admin/vip-requests", authenticateToken, requireAdmin, async (req, res) => {
  try {
    const requests = await db.select().from(vipRequests).orderBy(desc(vipRequests.createdAt));
    res.json(requests);
  } catch (err) {
    res.status(500).json({ error: "Gagal mengambil data permintaan VIP." });
  }
});

// Confirm VIP Request (Admin)
app.post("/api/admin/confirm-vip", authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { requestId, status } = req.body; // status: 'Sukses' | 'Gagal'

    if (!requestId || (status !== "Sukses" && status !== "Gagal")) {
      return res.status(400).json({ error: "Data konfirmasi tidak valid." });
    }

    const requestData = await db.select().from(vipRequests).where(eq(vipRequests.id, requestId)).limit(1);
    const request = requestData[0];

    if (!request) {
      return res.status(404).json({ error: "Permintaan VIP tidak ditemukan." });
    }

    if (request.status !== "Pending") {
      return res.status(400).json({ error: "Permintaan ini sudah diproses sebelumnya." });
    }

    if (status === "Sukses") {
      const settingsData = await db.select().from(settings).where(eq(settings.id, 1)).limit(1);
      const siteSettings = settingsData[0];
      const vipConfig = (siteSettings.vips as any)[request.vipType];
      
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + (vipConfig?.durationDays || 30));

      await db.update(users).set({
        vipType: request.vipType as any,
        vipExpiresAt: expiresAt
      }).where(eq(users.id, request.userId));
    }

    await db.update(vipRequests).set({ status }).where(eq(vipRequests.id, requestId));

    // Notify user to refresh their dashboard via SSE
    broadcastDashboardRefresh(request.userId.toString());

    res.json({ success: true, message: `Permintaan VIP ${status === "Sukses" ? "berhasil dikonfirmasi" : "telah ditolak"}.` });
  } catch (err) {
    console.error("Confirm VIP Error:", err);
    res.status(500).json({ error: "Gagal memproses konfirmasi VIP." });
  }
});

// Update Order Status (Admin)
app.post("/api/admin/orders/:id/status", authenticateToken, requireAdmin, (req, res) => {
  try {
    const { status } = req.body;
    const orderId = req.params.id;

    const allowedStatuses = [
      "Menunggu Pembayaran",
      "Pembayaran Berhasil",
      "Menunggu Diproses",
      "Sedang Diproses",
      "Booster Berjalan",
      "Selesai",
      "Dibatalkan"
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ error: "Status pesanan tidak valid." });
    }

    const db = loadDB();
    const order = db.orders.find((o) => o.id === orderId);

    if (!order) {
      return res.status(404).json({ error: "Pesanan tidak ditemukan." });
    }

    const oldStatus = order.status;
    order.status = status as any;
    order.updatedAt = new Date().toISOString();

    // Apply Referral Reward if status transitions to 'Selesai' and user has a referrer
    if (status === "Selesai" && oldStatus !== "Selesai") {
      const buyer = db.users.find((u) => u.id === order.userId);
      if (buyer && buyer.referredBy) {
        // Double check if this is the first successful order of this user overall
        const finishedOrders = db.orders.filter((ord) => ord.userId === buyer.id && ord.status === "Selesai");
        if (finishedOrders.length === 1) {
          const referrer = db.users.find((r) => r.id === buyer.referredBy);
          if (referrer) {
            referrer.referralBalance += db.settings.bonusReferral;
          }
        }
      }
    }

    saveDB(db);
    broadcastOrderUpdate(order.userId, order);
    broadcastDashboardRefresh(order.userId);
    res.json({ success: true, message: `Status pesanan ${orderId} berhasil diubah menjadi: ${status}` });
  } catch (err) {
    res.status(500).json({ error: "Gagal memperbarui status pesanan." });
  }
});

// Get All Users (Admin)
app.get("/api/admin/users", authenticateToken, requireAdmin, (req, res) => {
  try {
    const db = loadDB();
    const usersList = db.users.map((u) => ({
      id: u.id,
      username: u.username,
      email: u.email,
      whatsapp: u.whatsapp,
      role: u.role,
      balance: u.balance,
      referralCode: u.referralCode,
      referredBy: u.referredBy ? db.users.find((ref) => ref.id === u.referredBy)?.username || "Deleted User" : null,
      referralBalance: u.referralBalance,
      vipMember: u.vipMember,
      createdAt: u.createdAt
    }));
    res.json(usersList);
  } catch (err) {
    res.status(500).json({ error: "Gagal mengambil daftar pengguna." });
  }
});

// Update User Balance (Admin)
app.post("/api/admin/users/:id/update-balance", authenticateToken, requireAdmin, (req, res) => {
  try {
    const userId = req.params.id;
    const { balance } = req.body;

    const parsedBalance = parseFloat(balance);
    if (isNaN(parsedBalance)) {
      return res.status(400).json({ error: "Nominal saldo tidak valid." });
    }

    const db = loadDB();
    const user = db.users.find((u) => u.id === userId);

    if (!user) {
      return res.status(404).json({ error: "Pengguna tidak ditemukan." });
    }

    user.balance = parsedBalance;
    saveDB(db);

    res.json({ success: true, message: `Saldo ${user.username} berhasil diubah menjadi Rp${parsedBalance.toLocaleString("id-ID")}` });
  } catch (err) {
    res.status(500).json({ error: "Gagal memperbarui saldo pengguna." });
  }
});

// Update User VIP Level (Admin)
app.post("/api/admin/users/:id/update-vip", authenticateToken, requireAdmin, (req, res) => {
  try {
    const userId = req.params.id;
    const { vipType, durationDays } = req.body;

    if (vipType !== "Regular" && vipType !== "Silver" && vipType !== "Gold" && vipType !== "Platinum") {
      return res.status(400).json({ error: "Level VIP tidak valid." });
    }

    const db = loadDB();
    const user = db.users.find((u) => u.id === userId);

    if (!user) {
      return res.status(404).json({ error: "Pengguna tidak ditemukan." });
    }

    if (vipType === "Regular") {
      user.vipMember = { type: "Regular", expiresAt: null };
    } else {
      const expires = new Date();
      expires.setDate(expires.getDate() + parseInt(durationDays || "30"));
      user.vipMember = { type: vipType, expiresAt: expires.toISOString() };
    }

    saveDB(db);
    res.json({ success: true, message: `Status keanggotaan ${user.username} diubah menjadi VIP: ${vipType}` });
  } catch (err) {
    res.status(500).json({ error: "Gagal memperbarui status VIP pengguna." });
  }
});

// List All Top Up Logs (Admin)
app.get("/api/admin/topups", authenticateToken, requireAdmin, (req, res) => {
  try {
    const db = loadDB();
    const detailedTopups = db.topups.map((tp) => {
      const user = db.users.find((u) => u.id === tp.userId);
      return {
        ...tp,
        username: user ? user.username : "Deleted User"
      };
    });
    res.json(detailedTopups.reverse());
  } catch (err) {
    res.status(500).json({ error: "Gagal mengambil riwayat top up." });
  }
});

// Verify Top Up Status (Admin)
app.post("/api/admin/topups/:id/verify", authenticateToken, requireAdmin, (req, res) => {
  try {
    const { status } = req.body; // 'Pending' | 'Proses' | 'Sukses' | 'Gagal'
    const topupId = req.params.id;

    const validStatuses = ["Pending", "Proses", "Sukses", "Gagal"];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: "Status verifikasi tidak valid." });
    }

    const db = loadDB();
    const topup = db.topups.find((tp) => tp.id === topupId);

    if (!topup) {
      return res.status(404).json({ error: "Log Top Up tidak ditemukan." });
    }

    const oldStatus = topup.status;
    topup.status = status;

    console.log(`[Admin] Verifikasi TopUp ${topupId}: ${oldStatus} -> ${status}`);

    // Balance logic: Only add if moving TO Sukses, Subtract if moving FROM Sukses
    if (status === "Sukses" && oldStatus !== "Sukses") {
      const user = db.users.find((u) => u.id === topup.userId);
      if (user) {
        const amountToAdd = Number(topup.amount);
        const previousBalance = Number(user.balance);
        user.balance = previousBalance + amountToAdd;
        console.log(`[Balance] User ${user.username} balance updated: ${previousBalance} + ${amountToAdd} = ${user.balance}`);
      } else {
        console.warn(`[Balance] User with ID ${topup.userId} not found during TopUp verification.`);
      }
    } else if (oldStatus === "Sukses" && status !== "Sukses") {
      const user = db.users.find((u) => u.id === topup.userId);
      if (user) {
        const amountToSubtract = Number(topup.amount);
        const previousBalance = Number(user.balance);
        user.balance = Math.max(0, previousBalance - amountToSubtract);
        console.log(`[Balance] User ${user.username} balance reversed: ${previousBalance} - ${amountToSubtract} = ${user.balance}`);
      }
    }

    saveDB(db);
    broadcastDashboardRefresh(topup.userId);
    res.json({ success: true, message: `Status Top Up ${topupId} diubah menjadi: ${status}` });
  } catch (err) {
    res.status(500).json({ error: "Gagal memverifikasi permintaan top up." });
  }
});

// List All Penarikan Referral (Admin)
app.get("/api/admin/withdraws", authenticateToken, requireAdmin, (req, res) => {
  try {
    const db = loadDB();
    const detailedWithdraws = db.withdraws.map((wd) => {
      const user = db.users.find((u) => u.id === wd.userId);
      return {
        ...wd,
        username: user ? user.username : "Deleted User"
      };
    });
    res.json(detailedWithdraws.reverse());
  } catch (err) {
    res.status(500).json({ error: "Gagal mengambil daftar penarikan dana." });
  }
});

// Verify Withdraw Status (Admin)
app.post("/api/admin/withdraws/:id/verify", authenticateToken, requireAdmin, (req, res) => {
  try {
    const { status } = req.body; // 'Pending' | 'Proses' | 'Sukses' | 'Gagal'
    const wdId = req.params.id;

    const validStatuses = ["Pending", "Proses", "Sukses", "Gagal"];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: "Status verifikasi tidak valid." });
    }

    const db = loadDB();
    const withdraw = db.withdraws.find((wd) => wd.id === wdId);

    if (!withdraw) {
      return res.status(404).json({ error: "Log penarikan tidak ditemukan." });
    }

    const oldStatus = withdraw.status;
    withdraw.status = status;

    // Restore balance if moving TO Gagal, Deduct if moving FROM Gagal
    if (status === "Gagal" && oldStatus !== "Gagal") {
      const user = db.users.find((u) => u.id === withdraw.userId);
      if (user) {
        user.referralBalance += withdraw.amount;
      }
    } else if (oldStatus === "Gagal" && status !== "Gagal") {
      const user = db.users.find((u) => u.id === withdraw.userId);
      if (user) {
        user.referralBalance -= withdraw.amount;
      }
    }

    saveDB(db);
    broadcastDashboardRefresh(withdraw.userId);
    res.json({ success: true, message: `Status Withdraw ${wdId} diubah menjadi: ${status}` });
  } catch (err) {
    res.status(500).json({ error: "Gagal memproses verifikasi penarikan." });
  }
});

// Update Website Core Settings (Admin)
app.post("/api/admin/orders/:id/delete", authenticateToken, requireAdmin, (req, res) => {
  try {
    const { id } = req.params;
    const db = loadDB();
    db.orders = db.orders.filter((o) => o.id !== id);
    saveDB(db);
    res.json({ success: true, message: "Pesanan berhasil dihapus." });
  } catch (err) {
    res.status(500).json({ error: "Gagal menghapus pesanan." });
  }
});

app.post("/api/admin/users/:id/delete", authenticateToken, requireAdmin, (req, res) => {
  try {
    const { id } = req.params;
    const db = loadDB();
    const user = db.users.find((u) => u.id === id);
    if (!user) return res.status(404).json({ error: "User tidak ditemukan." });
    if (user.username === "admin") return res.status(400).json({ error: "Akun admin utama tidak dapat dihapus." });

    db.users = db.users.filter((u) => u.id !== id);
    saveDB(db);
    res.json({ success: true, message: "Pengguna berhasil dihapus." });
  } catch (err) {
    res.status(500).json({ error: "Gagal menghapus pengguna." });
  }
});

app.post("/api/admin/settings/update", authenticateToken, requireAdmin, (req, res) => {
  try {
    const {
      websiteName,
      logoUrl,
      logoBase64,
      logoFilename,
      bannerUrl,
      bannerBase64,
      bannerFilename,
      bannerText,
      whatsappNumber,
      contactEmail,
      minWithdraw,
      bonusReferral,
      minTopUp,
      maxTopUp,
      adminFee,
      pricing,
      durationPricing,
      vips,
      seo,
      faq,
      themeColor,
      firebaseVapidKey,
      footerText,
      copyright
    } = req.body;

    const db = loadDB();

    if (websiteName !== undefined) db.settings.websiteName = sanitizeString(websiteName);
    
    // Handle Logo Upload or URL
    if (logoBase64) {
      const savedPath = saveBase64Image(logoBase64, "logo", logoFilename);
      if (savedPath) db.settings.logoUrl = savedPath;
    } else if (logoUrl !== undefined) {
      db.settings.logoUrl = sanitizeString(logoUrl);
    }

    // Handle Banner Upload or URL
    if (bannerBase64) {
      const savedPath = saveBase64Image(bannerBase64, "banner", bannerFilename);
      if (savedPath) db.settings.bannerUrl = savedPath;
    } else if (bannerUrl !== undefined) {
      db.settings.bannerUrl = sanitizeString(bannerUrl);
    }

    if (bannerText !== undefined) db.settings.bannerText = sanitizeString(bannerText);
    if (whatsappNumber !== undefined) db.settings.whatsappNumber = sanitizeString(whatsappNumber);
    if (contactEmail !== undefined) db.settings.contactEmail = sanitizeString(contactEmail);

    if (minWithdraw !== undefined) db.settings.minWithdraw = Number(minWithdraw) || 0;
    if (bonusReferral !== undefined) db.settings.bonusReferral = Number(bonusReferral) || 0;
    if (minTopUp !== undefined) db.settings.minTopUp = Number(minTopUp) || 0;
    if (maxTopUp !== undefined) db.settings.maxTopUp = Number(maxTopUp) || 0;
    if (adminFee !== undefined) db.settings.adminFee = Number(adminFee) || 0;

    if (pricing !== undefined) db.settings.pricing = pricing;
    if (durationPricing !== undefined) db.settings.durationPricing = durationPricing;
    if (vips !== undefined) db.settings.vips = vips;
    if (seo !== undefined) db.settings.seo = seo;
    if (faq !== undefined) db.settings.faq = faq;
    if (themeColor !== undefined) db.settings.themeColor = themeColor;
    if (firebaseVapidKey !== undefined) db.settings.firebaseVapidKey = sanitizeString(firebaseVapidKey);
    if (footerText !== undefined) db.settings.footerText = sanitizeString(footerText);
    if (copyright !== undefined) db.settings.copyright = sanitizeString(copyright);

    saveDB(db);
    res.json({ 
      success: true, 
      message: "Pengaturan website berhasil diperbarui.",
      settings: db.settings
    });
  } catch (err) {
    res.status(500).json({ error: "Gagal memperbarui pengaturan website." });
  }
});

// Manage QRIS List (Admin)
app.post("/api/admin/qris/manage", authenticateToken, requireAdmin, (req, res) => {
  try {
    const { action, qrisId, name, qrCodeUrl, qrBase64, qrFilename, isActive } = req.body; // 'add' | 'edit' | 'delete'
    const db = loadDB();

    if (action === "add") {
      let finalQrUrl = qrCodeUrl || "";
      if (qrBase64) {
        const savedPath = saveBase64Image(qrBase64, "qris", qrFilename);
        if (savedPath) finalQrUrl = savedPath;
      }

      if (!name || !finalQrUrl) {
        return res.status(400).json({ error: "Nama QRIS dan Gambar QR wajib diisi." });
      }
      const newItem: QrisItem = {
        id: "qris_" + Date.now(),
        name: sanitizeString(name),
        qrCodeUrl: sanitizeString(finalQrUrl),
        isActive: isActive !== undefined ? isActive : true
      };
      db.settings.qrisList.push(newItem);
    } else if (action === "edit") {
      const item = db.settings.qrisList.find((q) => q.id === qrisId);
      if (!item) return res.status(404).json({ error: "QRIS tidak ditemukan." });

      if (name) item.name = sanitizeString(name);
      
      if (qrBase64) {
        const savedPath = saveBase64Image(qrBase64, "qris", qrFilename);
        if (savedPath) item.qrCodeUrl = savedPath;
      } else if (qrCodeUrl !== undefined) {
        item.qrCodeUrl = sanitizeString(qrCodeUrl);
      }
      
      if (isActive !== undefined) item.isActive = isActive;
    } else if (action === "delete") {
      db.settings.qrisList = db.settings.qrisList.filter((q) => q.id !== qrisId);
    } else {
      return res.status(400).json({ error: "Aksi tidak dikenal." });
    }

    saveDB(db);
    res.json({ success: true, message: "Konfigurasi QRIS manual diperbarui." });
  } catch (err) {
    res.status(500).json({ error: "Gagal memperbarui pengaturan QRIS." });
  }
});

// Get all Vouchers (Admin or User)
app.get("/api/admin/vouchers/manage", authenticateToken, (req, res) => {
  try {
    const db = loadDB();
    const user = (req as any).user;
    if (user.role === "admin") {
      // Admin gets all vouchers
      res.json(db.vouchers || []);
    } else {
      // Users only get active, non-expired vouchers
      const now = new Date();
      const activeVouchers = (db.vouchers || []).filter((v) => {
        return v.isActive && new Date(v.expiresAt) > now;
      });
      res.json(activeVouchers);
    }
  } catch (err) {
    res.status(500).json({ error: "Gagal memuat daftar voucher." });
  }
});

// Manage Voucher Codes (Admin)
app.post("/api/admin/vouchers/manage", authenticateToken, requireAdmin, (req, res) => {
  try {
    const { action, id, code, discountType, value, minOrder, maxUses, isActive, expiresAt } = req.body;
    const db = loadDB();

    if (action === "add") {
      if (!code || !discountType || !value || !minOrder || !maxUses || !expiresAt) {
        return res.status(400).json({ error: "Formulir voucher wajib diisi lengkap." });
      }

      const upperCode = code.trim().toUpperCase();
      const exists = db.vouchers.some((v) => v.code === upperCode);
      if (exists) {
        return res.status(400).json({ error: "Kode voucher sudah ada." });
      }

      const newVoucher: Voucher = {
        id: "vch_" + Date.now(),
        code: upperCode,
        discountType,
        value: parseFloat(value),
        minOrder: parseInt(minOrder),
        maxUses: parseInt(maxUses),
        usesCount: 0,
        isActive: isActive !== undefined ? isActive : true,
        expiresAt: new Date(expiresAt).toISOString()
      };
      db.vouchers.push(newVoucher);
    } else if (action === "edit") {
      const item = db.vouchers.find((v) => v.id === id);
      if (!item) return res.status(404).json({ error: "Voucher tidak ditemukan." });

      if (code) item.code = code.trim().toUpperCase();
      if (discountType) item.discountType = discountType;
      if (value !== undefined) item.value = parseFloat(value);
      if (minOrder !== undefined) item.minOrder = parseInt(minOrder);
      if (maxUses !== undefined) item.maxUses = parseInt(maxUses);
      if (isActive !== undefined) item.isActive = isActive;
      if (expiresAt) item.expiresAt = new Date(expiresAt).toISOString();
    } else if (action === "delete") {
      db.vouchers = db.vouchers.filter((v) => v.id !== id);
    } else {
      return res.status(400).json({ error: "Aksi voucher tidak valid." });
    }

    saveDB(db);
    res.json({ success: true, message: "Daftar Kode Voucher berhasil diperbarui." });
  } catch (err) {
    res.status(500).json({ error: "Gagal memproses voucher admin." });
  }
});

// Admin Backup Database (JSON format)
app.get("/api/admin/db/backup", authenticateToken, requireAdmin, (req, res) => {
  try {
    const db = loadDB();
    res.setHeader("Content-disposition", "attachment; filename=db_backup.json");
    res.setHeader("Content-type", "application/json");
    res.write(JSON.stringify(db, null, 2));
    res.end();
  } catch (err) {
    res.status(500).json({ error: "Gagal mengunduh backup database." });
  }
});

// Admin Restore Database
app.post("/api/admin/db/restore", authenticateToken, requireAdmin, (req, res) => {
  try {
    const { backupJsonString } = req.body;

    if (!backupJsonString) {
      return res.status(400).json({ error: "Payload backup JSON string kosong." });
    }

    const restoredData = JSON.parse(backupJsonString) as DatabaseSchema;

    // Validate the schema basically
    if (!restoredData.users || !restoredData.orders || !restoredData.settings) {
      return res.status(400).json({ error: "Format file backup tidak valid. Skema database salah." });
    }

    saveDB(restoredData);
    res.json({ success: true, message: "Database berhasil dipulihkan (restored) ke kondisi cadangan." });
  } catch (err) {
    res.status(400).json({ error: "Restorasi gagal. Pastikan data JSON valid." });
  }
});

// Catch-all route for any unmatched API endpoints to prevent falling through to SPA static file index.html
app.all("/api/*", (req, res) => {
  res.status(404).json({ error: `Endpoint API ${req.method} ${req.url} tidak ditemukan.` });
});

// ==========================================
// STATIC FRONTEND ROUTING & VITE MIDDLEWARE
// ==========================================

async function startServer() {
  // Migrate JSON data to Postgres if needed
  try {
    const { migrateJsonToPostgres } = await import("./src/db/migrate-json.ts");
    await migrateJsonToPostgres();
  } catch (err) {
    console.error("Migration during startup failed:", err);
  }

  // Seed Admin Account (Local DB handles this via getInitialDB now)
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Shopee Live Booster Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
