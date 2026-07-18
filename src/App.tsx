import React, { useState, useEffect } from "react";
import { 
  User, Order, WebsiteSettings, PricingTier, Voucher, ReferredUser 
} from "./types.ts";
import UserDashboard from "./components/UserDashboard.tsx";
import AdminDashboard from "./components/AdminDashboard.tsx";
import { 
  Tv, Award, Users, CreditCard, ArrowRight, CheckCircle, 
  HelpCircle, MessageSquare, Phone, Mail, User as UserIcon, 
  Lock, ShieldCheck, ShoppingCart, Percent, ClipboardList, 
  Flame, Zap, Volume2, Search, Sliders, Play, Share2, Clock,
  ImageIcon, Layout, Loader2, LogOut, PhoneCall, Plus, Menu, X,
  ArrowRightLeft, Settings
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

// Default settings used during initial boot loading
const DEFAULT_SETTINGS: WebsiteSettings = {
  websiteName: "Shopee Live Booster",
  logoUrl: "",
  bannerUrl: "",
  bannerText: "Dapatkan Ribuan Penonton Live Shopee Secara Instan & Otomatis",
  whatsappNumber: "6285742900949",
  contactEmail: "support@shopeelivebooster.com",
  minWithdraw: 50000,
  bonusReferral: 10000,
  minTopUp: 50000,
  maxTopUp: 10000000,
  adminFee: 0,
  pricing: [
    { minViews: 50, maxViews: 99, pricePerView: 50000, duration: 0 },
    { minViews: 100, maxViews: 199, pricePerView: 70000, duration: 0 },
    { minViews: 200, maxViews: 299, pricePerView: 85000, duration: 0 },
    { minViews: 300, maxViews: 399, pricePerView: 100000, duration: 0 },
    { minViews: 400, maxViews: 499, pricePerView: 150000, duration: 0 },
    { minViews: 500, maxViews: 100000, pricePerView: 190000, duration: 0 }
  ],
  durationPricing: [
    { minutes: 30, price: 5000 },
    { minutes: 60, price: 7000 },
    { minutes: 180, price: 10000 },
    { minutes: 360, price: 15000 },
    { minutes: 480, price: 17000 },
    { minutes: 720, price: 20000 },
    { minutes: 1440, price: 30000 },
    { minutes: 2880, price: 50000 }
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
    { id: "q1", name: "QRIS All Payment Booster", qrCodeUrl: "https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&q=80&w=400", isActive: true }
  ],
  seo: {
    title: "Shopee Live Booster - Jasa Penonton Live Shopee No. 1",
    description: "Tingkatkan viewers live streaming Shopee Anda secara instan dan otomatis menggunakan server premium Shopee Live Booster.",
    keywords: "viewers live shopee, penonton live shopee, jasa view shopee, booster live shopee"
  },
  faq: [
    { question: "Apakah layanan Shopee Live Booster aman untuk toko saya?", answer: "Sangat aman. Layanan kami menggunakan sistem traffic penonton organik dari real devices yang tidak melanggar ketentuan Shopee, sehingga toko Anda tetap aman dari banned." },
    { question: "Berapa lama proses pengerjaan setelah pembayaran?", answer: "Proses pengerjaan instan. Begitu pembayaran dikonfirmasi (baik saldo atau verifikasi QRIS), penonton akan langsung masuk ke live streaming Anda dalam 1-3 menit." },
    { question: "Bagaimana cara kerja komisi sistem referral?", answer: "Setiap pengguna baru mendaftar menggunakan kode referral Anda dan menyelesaikan transaksi pertamanya, Anda akan mendapatkan bonus saldo komisi sebesar Rp10.000 yang bisa ditarik langsung ke rekening bank." }
  ],
  themeColor: { primary: "#FF5722", secondary: "#FF7043" },
  firebaseVapidKey: "BCu0gtqTKWtqHj0z2MWxAtjuFTuHwg3Yo_Ns_cHnBVKmQqoDw3oVrKv_ZnKCql1TOAfnC0tU0CqqGvHzvJMFxQY",
  footerText: "Shopee Live Booster adalah penyedia optimasi live streaming terbaik, tercepat, dan termurah di Indonesia.",
  copyright: "© 2026 Shopee Live Booster. All Rights Reserved."
};

export default function App() {
  const [activePage, setActivePage] = useState<string>("home");
  const [initialDashboardTab, setInitialDashboardTab] = useState<string | null>(null);
  const [standaloneVIP, setStandaloneVIP] = useState<boolean>(false);
  const [settings, setSettings] = useState<WebsiteSettings>(DEFAULT_SETTINGS);
  const [appInitialLoading, setAppInitialLoading] = useState<boolean>(true);
  const [token, setToken] = useState<string>(localStorage.getItem("booster_token") || "");
  const [user, setUser] = useState<any | null>(null);
  const [isFetchingUser, setIsFetchingUser] = useState<boolean>(false);
  
  // Auth Form Fields
  const [authUsername, setAuthUsername] = useState<string>("");
  const [authEmail, setAuthEmail] = useState<string>("");
  const [authWhatsapp, setAuthWhatsapp] = useState<string>("");
  const [authPassword, setAuthPassword] = useState<string>("");
  const [authConfirmPassword, setAuthConfirmPassword] = useState<string>("");
  const [authRefCode, setAuthRefCode] = useState<string>("");

  // Order Checkout Fields
  const [orderShopeeUsername, setOrderShopeeUsername] = useState<string>("");
  const [orderLiveLink, setOrderLiveLink] = useState<string>("");
  const [orderViews, setOrderViews] = useState<number>(100);
  const [orderDuration, setOrderDuration] = useState<number>(30);
  const [orderNotes, setOrderNotes] = useState<string>("");
  const [orderVoucherCode, setOrderVoucherCode] = useState<string>("");
  const [orderPaymentMethod, setOrderPaymentMethod] = useState<"saldo" | "qris">("saldo");
  const [selectedQrisId, setSelectedQrisId] = useState<string>("");
  
  // Link Validation state
  const [isLinkValid, setIsLinkValid] = useState<boolean | null>(null);
  const [linkMessage, setLinkMessage] = useState<string>("");

  // Order Proof upload (if paying directly via checkout QRIS)
  const [checkoutProofBase64, setCheckoutProofBase64] = useState<string | null>(null);
  const [checkoutProofName, setCheckoutProofName] = useState<string>("");

  // Price Calculation Response state
  const [priceInvoice, setPriceInvoice] = useState<{
    pricePerView: number;
    viewPrice: number;
    durationPrice: number;
    basePrice: number;
    vipDiscountPercentage: number;
    vipDiscountNominal: number;
    voucherDiscountNominal: number;
    adminFee: number;
    finalTotal: number;
  } | null>(null);

  // General state
  const [globalLoading, setGlobalLoading] = useState<boolean>(false);
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [globalSuccess, setGlobalSuccess] = useState<string | null>(null);
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState<boolean>(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);

  useEffect(() => {
    // Initial token check on load
    const savedToken = localStorage.getItem("booster_token");
    if (savedToken) {
      setToken(savedToken);
      // user profile will be fetched by the dependency effect below
    } else {
      setGlobalLoading(false);
    }
  }, []);

  
  const handleNav = (page: string) => {
    setIsMobileMenuOpen(false);
    setIsUserDropdownOpen(false);
    if ((page === "layanan" || page === "order") && !token) {
      setActivePage("login");
    } else {
      setActivePage(page);
    }
  };

  const navigateToDashboardTab = (tab: string) => {
    setInitialDashboardTab(tab);
    setStandaloneVIP(false);
    setActivePage("dashboard");
    setIsUserDropdownOpen(false);
    setIsMobileMenuOpen(false);
  };
const handleManualLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setGlobalLoading(true);
    setGlobalError(null);
    
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: authUsername, password: authPassword }),
      });
      const data = await res.json();
      
      if (res.ok) {
        setToken(data.token);
        localStorage.setItem("booster_token", data.token);
        setUser({
          ...data.user,
          vipMember: {
            type: data.user.vipMember?.type || "Regular",
            expiresAt: data.user.vipMember?.expiresAt || null
          }
        });
        setGlobalLoading(false);
      } else {
        setGlobalError(data.error || "Gagal masuk.");
        setGlobalLoading(false);
      }
    } catch (err: any) {
      console.error("Login Error:", err);
      setGlobalError("Gagal terhubung ke server.");
      setGlobalLoading(false);
    }
  };

  const handleManualRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (authPassword !== authConfirmPassword) {
      setGlobalError("Konfirmasi password tidak cocok.");
      return;
    }
    setGlobalLoading(true);
    setGlobalError(null);
    
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: authUsername,
          email: authEmail,
          whatsapp: authWhatsapp || "0800000000",
          password: authPassword,
          confirmPassword: authConfirmPassword,
          refCode: authRefCode
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setGlobalSuccess("Pendaftaran berhasil! Silakan masuk dengan akun Anda.");
        setActivePage("login"); // switch to login mode
        setGlobalLoading(false);
      } else {
        setGlobalError(data.error || "Gagal mendaftar.");
        setGlobalLoading(false);
      }
    } catch (err: any) {
      console.error("Register Error:", err);
      setGlobalError("Gagal terhubung ke server.");
      setGlobalLoading(false);
    }
  };

  const handleLogout = async () => {
    setToken("");
    setUser(null);
    localStorage.removeItem("booster_token");
    setActivePage("home");
  };

  // Sandbox simulation views state (fun interactive widget)
  const [sandboxViews, setSandboxViews] = useState<number>(128);
  const [sandboxMessages, setSandboxMessages] = useState<{name: string, message: string}[]>([
    { name: "Andi Wijaya", message: "Kak, produk nomor 2 ready warna apa saja?" },
    { name: "Sari Putri", message: "Wah murah banget diskonnya!" },
    { name: "Rizki Pratama", message: "Bisa COD nggak kak?" },
    { name: "Maya Lestari", message: "Udah checkout ya kak, mohon diproses ya" }
  ]);
  const [sandboxInputMessage, setSandboxInputMessage] = useState<string>("");

  useEffect(() => {
    fetchSettings();
    if (token) {
      fetchUserProfile();
    }
    
    // Check URL parameters for referral code
    const params = new URLSearchParams(window.location.search);
    const ref = params.get("ref");
    if (ref) {
      setAuthRefCode(ref);
      setActivePage("register");
    }
  }, [token]);

  // Recalculate price in checkout whenever form values change
  useEffect(() => {
    if (activePage === "order") {
      calculateInvoicePrice();
    }
  }, [orderViews, orderDuration, orderVoucherCode, user, activePage]);

  // Interactive Live Viewer Simulation Sandbox
  useEffect(() => {
    const randomNames = [
      "Budi Santoso", "Sari Putri", "Andi Wijaya", "Rina Amelia", "Dedi Kurniawan", 
      "Maya Lestari", "Agus Prayitno", "Dewi Sartika", "Hendra Saputra", "Ani Rahayu", 
      "Rizki Pratama", "Lulu Hasanah", "Fajar Ramadhan", "Siti Aminah", "Taufik Hidayat",
      "Eko Prasetyo", "Indah Permata", "Raka Aditya", "Santi Widya", "Gilang Ramadhan"
    ];

    const randomComments = [
      "Spill harganya dong kak",
      "Kualitasnya bagus banget makasih kk",
      "Diskon voucher live masih ada?",
      "Beli 2 dapet free ongkir ya?",
      "Baru gabung nih, halo kakak seller",
      "Udah follow tokonya kak",
      "Kakak hostnya cantik banget, ramah dapet bonus",
      "Checkout payment done!",
      "Ini barangnya ori kan kak?",
      "Pengiriman ke Jakarta berapa lama ya?",
      "Bisa request warna lain gak kak?",
      "Fix mau yang nomor 1, cakep banget!",
      "Bantu up ya kak biar rame",
      "Serius ini harganya segitu?",
      "Gak nyesel beli di sini, top!"
    ];

    const interval = setInterval(() => {
      // Simulate random viewers fluctuation
      setSandboxViews(prev => Math.max(80, prev + Math.floor(Math.random() * 21) - 10));
      
      // Random mock comments
      if (Math.random() > 0.6) {
        const name = randomNames[Math.floor(Math.random() * randomNames.length)];
        const comment = randomComments[Math.floor(Math.random() * randomComments.length)];
        setSandboxMessages(prev => [...prev.slice(-4), { name, message: comment }]);
      }
    }, 4500);
    return () => clearInterval(interval);
  }, []);

  const fetchSettings = async () => {
    try {
      const res = await fetch("/api/settings");
      const data = await res.json();
      if (res.ok) {
        setSettings(data);
        // Apply dynamic document header
        document.title = data.seo?.title || "Shopee Live Booster";
        
        if (data.qrisList && data.qrisList.length > 0) {
          const activeQris = data.qrisList.find((q: any) => q.isActive);
          if (activeQris) setSelectedQrisId(activeQris.id);
          else setSelectedQrisId(data.qrisList[0].id);
        }

        // Hide app loading screen after settings are fetched
        setTimeout(() => setAppInitialLoading(false), 1200);
      }
    } catch (err) {
      console.error("Gagal memuat pengaturan website:", err);
      setAppInitialLoading(false);
    }
  };

  const fetchUserProfile = async () => {
    setIsFetchingUser(true);
    try {
      const res = await fetch("/api/user/profile", {
        headers: { "Authorization": `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        setUser({
          id: data.id,
          username: data.username,
          email: data.email,
          whatsapp: data.whatsapp,
          role: data.role,
          balance: data.balance,
          referralCode: data.referralCode,
          referredBy: data.referredBy,
          referralBalance: data.referralBalance,
          vipMember: {
            type: data.vipType || (data.vipMember?.type) || "Regular",
            expiresAt: data.vipExpiresAt || (data.vipMember?.expiresAt) || null
          }
        });
        
        // Auto-redirect to dashboard if on auth pages
        if (activePage === "login" || activePage === "register") {
          setActivePage("dashboard");
        }
      } else {
        // Token stale, remove
        handleLogout();
      }
    } catch (err) {
      console.error("Gagal memuat profil pengguna:", err);
    } finally {
      setIsFetchingUser(false);
      setGlobalLoading(false);
    }
  };

  const calculateInvoicePrice = async () => {
    try {
      const res = await fetch("/api/orders/calculate-price", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": token ? `Bearer ${token}` : undefined as any
        },
        body: JSON.stringify({
          views: orderViews,
          duration: orderDuration,
          voucherCode: orderVoucherCode
        })
      });
      const data = await res.json();
      if (res.ok) {
        setPriceInvoice(data);
      } else {
        // Local calculation fallback
        let pricePerView = 0;
        for (const t of settings.pricing) {
          if (orderViews >= t.minViews && orderViews <= t.maxViews) {
            pricePerView = t.pricePerView;
            break;
          }
        }
        const matchedDur = (settings.durationPricing || []).find(d => d.minutes === orderDuration);
        const durationBase = matchedDur ? matchedDur.price : 0;
        const basePrice = pricePerView + durationBase;
        let vipDisc = 0;
        if (user && user.vipMember.type !== "Regular") {
          const discountPercent = settings.vips[user.vipMember.type as keyof typeof settings.vips]?.discount || 0;
          vipDisc = basePrice * (discountPercent / 100);
        }
        const adminFee = settings.adminFee || 0;
        setPriceInvoice({
          pricePerView,
          viewPrice: pricePerView,
          durationPrice: durationBase,
          basePrice,
          vipDiscountPercentage: user && user.vipMember.type !== "Regular" ? settings.vips[user.vipMember.type as keyof typeof settings.vips]?.discount : 0,
          vipDiscountNominal: vipDisc,
          voucherDiscountNominal: 0,
          adminFee,
          finalTotal: Math.max(0, basePrice - vipDisc + adminFee)
        });
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (!orderLiveLink) {
      setIsLinkValid(null);
      setLinkMessage("");
      return;
    }

    const pattern = /^(https?:\/\/)?((live\.shopee\.co\.id\/share\?v=)|(shopee\.co\.id\/live\/)|(shope\.ee\/))\w+/;
    if (pattern.test(orderLiveLink)) {
      setIsLinkValid(true);
      setLinkMessage("Format Link Shopee Live Valid ✅");
    } else {
      setIsLinkValid(false);
      setLinkMessage("Format link tidak dikenali. Pastikan ini link Shopee Live. ❌");
    }
  }, [orderLiveLink]);

  const handleCheckoutProofFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      alert("Maksimal ukuran file bukti transfer adalah 10MB");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setCheckoutProofBase64(reader.result as string);
      setCheckoutProofName(file.name);
    };
    reader.readAsDataURL(file);
  };

  const handleCreateOrderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setGlobalError(null);
    setGlobalSuccess(null);

    if (!token) {
      setGlobalError("Anda harus masuk (login) terlebih dahulu untuk membuat pesanan.");
      setActivePage("login");
      return;
    }

    if (orderPaymentMethod === "saldo" && user.balance < (priceInvoice?.finalTotal || 0)) {
      setGlobalError("Saldo akun Anda tidak mencukupi. Silakan lakukan Top Up atau gunakan opsi pembayaran langsung via QRIS.");
      return;
    }

    if (isLinkValid === false) {
      if (!confirm("Format link Shopee Live sepertinya tidak valid. Apakah Anda yakin ingin melanjutkan?")) {
        return;
      }
    }

    if (orderPaymentMethod === "qris" && !checkoutProofBase64) {
      setGlobalError("Anda harus mengunggah bukti transfer gambar QRIS untuk memverifikasi pesanan manual.");
      return;
    }

    setGlobalLoading(true);
    try {
      const res = await fetch("/api/orders/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          usernameShopee: orderShopeeUsername,
          liveLink: orderLiveLink,
          views: orderViews,
          duration: orderDuration,
          notes: orderNotes,
          voucherCode: orderVoucherCode,
          paymentMethod: orderPaymentMethod,
          paymentProofBase64: orderPaymentMethod === "qris" ? checkoutProofBase64 : undefined,
          filename: orderPaymentMethod === "qris" ? checkoutProofName : undefined
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal membuat pesanan");

      setGlobalSuccess("Pesanan berhasil dibuat! " + (orderPaymentMethod === "qris" ? "Menunggu verifikasi admin." : "Layanan langsung berjalan otomatis!"));
      
      // Clear checkout states
      setOrderShopeeUsername("");
      setOrderLiveLink("");
      setOrderNotes("");
      setOrderVoucherCode("");
      setCheckoutProofBase64(null);
      setCheckoutProofName("");

      // Redirect to dashboard
      setTimeout(() => {
        setActivePage("dashboard");
        setGlobalSuccess(null);
      }, 1500);

      // Open WhatsApp if paying QRIS to expedite admin response
      if (orderPaymentMethod === "qris" && data.whatsappUrl) {
        window.open(data.whatsappUrl, "_blank");
      }
    } catch (err: any) {
      setGlobalError(err.message);
    } finally {
      setGlobalLoading(false);
    }
  };

  const sendSandboxMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sandboxInputMessage.trim()) return;
    setSandboxMessages(prev => [...prev.slice(-4), { name: user?.username || "Anda", message: sandboxInputMessage }]);
    setSandboxInputMessage("");
  };

  return (
    <div className="min-h-screen text-zinc-100 flex flex-col relative bg-[#0a0a0b] overflow-x-hidden">
      <AnimatePresence>
        {appInitialLoading && (
          <motion.div 
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: "easeInOut" }}
            className="fixed inset-0 z-[9999] bg-[#0a0a0b] flex flex-col items-center justify-center p-6"
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="flex flex-col items-center gap-6"
            >
              {settings.logoUrl ? (
                <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-2xl bg-white p-3 flex items-center justify-center shadow-2xl shadow-brand-orange/20">
                  <img 
                    src={settings.logoUrl} 
                    alt={settings.websiteName} 
                    className="w-full h-full object-contain"
                  />
                </div>
              ) : (
                <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-2xl bg-brand-orange/10 border-2 border-brand-orange/40 flex items-center justify-center shadow-2xl shadow-brand-orange/20">
                  <Tv className="w-12 h-12 sm:w-16 sm:h-16 text-brand-orange" />
                </div>
              )}

              <div className="text-center">
                <h2 className="font-display font-bold text-2xl text-white tracking-tight">{settings.websiteName}</h2>
                <p className="text-zinc-500 text-xs mt-1 uppercase tracking-widest font-semibold">{settings.seo.title.split('-')[0].trim()}</p>
              </div>

              <div className="w-48 h-1 bg-zinc-900 rounded-full overflow-hidden relative mt-4">
                <motion.div 
                  initial={{ x: "-100%" }}
                  animate={{ x: "100%" }}
                  transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                  className="absolute inset-0 bg-gradient-to-r from-transparent via-brand-orange to-transparent"
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      {/* BACKGROUND NEON GLOW BLOB ACCENTS */}
      <div className="absolute top-1/4 -left-20 w-64 h-64 bg-[#FF5722]/10 blur-[100px] pointer-events-none rounded-full" />
      <div className="absolute bottom-0 -right-20 w-96 h-96 bg-[#FF5722]/5 blur-[120px] pointer-events-none rounded-full" />
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-[#FF5722]/5 rounded-full blur-[160px] pointer-events-none -z-10 animate-pulse-glow" />
      <div className="absolute bottom-0 right-1/4 w-[600px] h-[600px] bg-[#FF5722]/5 rounded-full blur-[200px] pointer-events-none -z-10" />

      {/* GLOBAL BANNER ANNOUNCEMENT */}
      <style>{`
        :root {
          --brand-orange: ${settings.themeColor?.primary || "#FF5722"};
          --brand-orange-glow: ${(settings.themeColor?.primary || "#FF5722")}26;
        }
        .bg-brand-orange { background-color: var(--brand-orange) !important; }
        .text-brand-orange { color: var(--brand-orange) !important; }
        .border-brand-orange { border-color: var(--brand-orange) !important; }
        .btn-neon { background: linear-gradient(135deg, var(--brand-orange) 0%, ${(settings.themeColor?.primary || "#FF5722")}ee 100%) !important; }
      `}</style>
      {settings.bannerText && (
        <div className="bg-gradient-to-r from-brand-orange to-brand-orange-glow border-b border-brand-orange/20 text-center py-2 px-4 text-xs font-semibold text-white tracking-wide shrink-0">
          🔥 PROMO BOOSTER: {settings.bannerText}
        </div>
      )}

      {/* HEADER NAVBAR */}
      <header className="sticky top-0 z-50 glass-panel border-b border-white/5 shrink-0">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between relative">
          <div 
            onClick={() => handleNav("home")}
            className="flex items-center gap-2 cursor-pointer group"
          >
            {settings.logoUrl ? (
              <div className="w-10 h-10 rounded-xl bg-white p-1.5 flex items-center justify-center overflow-hidden border border-white/10 group-hover:scale-105 transition">
                <img src={settings.logoUrl} alt="Logo" className="w-full h-full object-contain" />
              </div>
            ) : (
              <div className="w-10 h-10 rounded-xl bg-brand-orange/10 border border-brand-orange/30 flex items-center justify-center group-hover:scale-105 transition">
                <Tv className="w-5 h-5 text-brand-orange" />
              </div>
            )}
            <div>
              <h1 className="font-display font-bold text-lg text-white leading-tight tracking-tight flex items-center gap-1.5">
                {settings.websiteName}
                <span className="inline-block w-2.5 h-2.5 bg-red-500 rounded-full animate-ping" />
              </h1>
              <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold">Shopee Live Partner</p>
            </div>
          </div>

          {/* Navigation Items - Desktop */}
          <nav className="hidden lg:flex items-center gap-2 xl:gap-3 text-xs xl:text-sm font-semibold text-zinc-300">
            {!user ? (
              // Guest Navigation Links
              <>
                <button 
                  onClick={() => handleNav("home")} 
                  className={`px-3 py-2 rounded-xl transition-all ${activePage === "home" ? "bg-white/5 text-brand-orange" : "hover:bg-white/5 hover:text-white"}`}
                >
                  Beranda
                </button>
                <button 
                  onClick={() => handleNav("layanan")} 
                  className={`px-3 py-2 rounded-xl transition-all ${activePage === "layanan" ? "bg-white/5 text-brand-orange" : "hover:bg-white/5 hover:text-white"}`}
                >
                  Layanan & Harga
                </button>
                <button 
                  onClick={() => handleNav("vip")} 
                  className={`px-3 py-2 rounded-xl transition-all ${activePage === "vip" ? "bg-white/5 text-brand-orange" : "hover:bg-white/5 hover:text-white"}`}
                >
                  Membership VIP
                </button>
                <button 
                  onClick={() => handleNav("faq")} 
                  className={`px-3 py-2 rounded-xl transition-all ${activePage === "faq" ? "bg-white/5 text-brand-orange" : "hover:bg-white/5 hover:text-white"}`}
                >
                  FAQ
                </button>
                <button 
                  onClick={() => handleNav("bantuan")} 
                  className={`px-3 py-2 rounded-xl transition-all ${activePage === "bantuan" ? "bg-white/5 text-brand-orange" : "hover:bg-white/5 hover:text-white"}`}
                >
                  Kontak Bantuan
                </button>
              </>
            ) : (
              // Member Logged In Navigation Links
              <>
                <button 
                  onClick={() => navigateToDashboardTab("dashboard")} 
                  className={`px-3 py-2 rounded-xl flex items-center gap-1.5 transition-all ${activePage === "dashboard" && (!initialDashboardTab || initialDashboardTab === "dashboard") ? "bg-white/5 text-brand-orange" : "hover:bg-white/5 hover:text-white"}`}
                >
                  <Layout className="w-3.5 h-3.5" />
                  Dashboard
                </button>
                <button 
                  onClick={() => handleNav("order")} 
                  className={`px-3 py-2 rounded-xl flex items-center gap-1.5 transition-all ${activePage === "order" ? "bg-white/5 text-brand-orange" : "hover:bg-white/5 hover:text-white"}`}
                >
                  <Zap className="w-3.5 h-3.5 text-brand-orange animate-pulse" />
                  Booster Views ⚡
                </button>
                <button 
                  onClick={() => navigateToDashboardTab("topup")} 
                  className={`px-3 py-2 rounded-xl flex items-center gap-1.5 transition-all ${activePage === "dashboard" && initialDashboardTab === "topup" ? "bg-white/5 text-brand-orange" : "hover:bg-white/5 hover:text-white"}`}
                >
                  <CreditCard className="w-3.5 h-3.5" />
                  Top Up
                </button>
                <button 
                  onClick={() => navigateToDashboardTab("vip")} 
                  className={`px-3 py-2 rounded-xl flex items-center gap-1.5 transition-all ${activePage === "dashboard" && initialDashboardTab === "vip" ? "bg-white/5 text-brand-orange" : "hover:bg-white/5 hover:text-white"}`}
                >
                  <Award className="w-3.5 h-3.5" />
                  VIP Member
                </button>
                <button 
                  onClick={() => navigateToDashboardTab("orders")} 
                  className={`px-3 py-2 rounded-xl flex items-center gap-1.5 transition-all ${activePage === "dashboard" && initialDashboardTab === "orders" ? "bg-white/5 text-brand-orange" : "hover:bg-white/5 hover:text-white"}`}
                >
                  <Clock className="w-3.5 h-3.5" />
                  Riwayat
                </button>
                <button 
                  onClick={() => navigateToDashboardTab("referral")} 
                  className={`px-3 py-2 rounded-xl flex items-center gap-1.5 transition-all ${activePage === "dashboard" && initialDashboardTab === "referral" ? "bg-white/5 text-brand-orange" : "hover:bg-white/5 hover:text-white"}`}
                >
                  <Users className="w-3.5 h-3.5" />
                  Afiliasi
                </button>
                <button 
                  onClick={() => handleNav("faq")} 
                  className={`px-3 py-2 rounded-xl flex items-center gap-1.5 transition-all ${activePage === "faq" ? "bg-white/5 text-brand-orange" : "hover:bg-white/5 hover:text-white"}`}
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  Support
                </button>
              </>
            )}
          </nav>

          {/* Header Action Buttons & Profile Widget */}
          <div className="flex items-center gap-3">
            {user ? (
              <div className="flex items-center gap-3 pl-4 border-l border-white/10 relative">
                {/* Balance Widget */}
                <div 
                  onClick={() => navigateToDashboardTab("topup")}
                  className="flex items-center gap-2 bg-white/5 hover:bg-white/10 border border-white/5 px-3.5 py-1.5 rounded-2xl cursor-pointer transition-all duration-300 shadow-sm"
                  title="Klik untuk Top Up Saldo"
                >
                  <div className="flex flex-col text-right">
                    <span className="text-[9px] text-zinc-500 font-bold uppercase tracking-wider leading-none">Saldo Booster</span>
                    <span className="text-xs font-mono font-black text-brand-orange mt-0.5">Rp{user.balance.toLocaleString()}</span>
                  </div>
                  <div className="w-6 h-6 rounded-lg bg-brand-orange/10 flex items-center justify-center border border-brand-orange/20">
                    <Plus className="w-3.5 h-3.5 text-brand-orange" />
                  </div>
                </div>

                {/* Profile Interactive Dropdown Trigger */}
                <div className="relative">
                  <button 
                    onClick={() => setIsUserDropdownOpen(!isUserDropdownOpen)}
                    className="flex items-center gap-2 hover:opacity-90 transition-all p-1 rounded-2xl border border-white/5 bg-zinc-900/40 cursor-pointer"
                  >
                    <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-brand-orange/30 to-brand-orange/10 border border-brand-orange/30 flex items-center justify-center overflow-hidden relative">
                      <img 
                        src={`https://api.dicebear.com/7.x/initials/svg?seed=${user.username}&backgroundColor=ff5722&textColor=ffffff&fontWeight=700`} 
                        alt={user.username} 
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <span className="hidden sm:inline-block text-xs font-bold text-white max-w-[80px] truncate">@{user.username}</span>
                    <Sliders className="w-3 h-3 text-zinc-400 mr-1 hidden sm:inline-block" />
                  </button>

                  {/* Dropdown Menu Overlay */}
                  <AnimatePresence>
                    {isUserDropdownOpen && (
                      <>
                        {/* Dropdown Invisible Backdrop to dismiss */}
                        <div 
                          className="fixed inset-0 z-40" 
                          onClick={() => setIsUserDropdownOpen(false)}
                        />
                        <motion.div 
                          initial={{ opacity: 0, y: 10, scale: 0.95 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 10, scale: 0.95 }}
                          transition={{ duration: 0.15 }}
                          className="absolute right-0 mt-2.5 w-64 glass-panel border border-white/10 rounded-3xl shadow-2xl p-4 z-50 text-left overflow-hidden"
                        >
                          <div className="absolute top-0 right-0 w-24 h-24 bg-brand-orange/5 rounded-full blur-2xl" />
                          
                          {/* User Brief Summary */}
                          <div className="mb-3 px-1 relative z-10">
                            <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold">Terhubung Sebagai</p>
                            <h4 className="text-white font-black text-sm mt-0.5 truncate">@{user.username}</h4>
                            <p className="text-[10px] text-zinc-400 truncate mt-0.5">{user.email}</p>
                            
                            <div className="flex gap-1.5 mt-2">
                              {user.role === "admin" && (
                                <span className="px-2 py-0.5 bg-red-500/10 border border-red-500/20 text-[9px] text-red-400 font-bold uppercase rounded-md">
                                  Admin 🛡️
                                </span>
                              )}
                              {user.vipMember.type !== "Regular" ? (
                                <span className="px-2 py-0.5 bg-brand-orange/10 border border-brand-orange/20 text-[9px] text-brand-orange font-bold uppercase rounded-md">
                                  VIP {user.vipMember.type} ⭐
                                </span>
                              ) : (
                                <span className="px-2 py-0.5 bg-zinc-800 text-[9px] text-zinc-400 font-bold uppercase rounded-md">
                                  Regular Member
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="h-px bg-white/5 my-2.5" />

                          {/* Quick Links inside dropdown */}
                          <div className="space-y-1 relative z-10 text-xs">
                            <button 
                              onClick={() => navigateToDashboardTab("dashboard")}
                              className="w-full flex items-center gap-2.5 px-3 py-2 text-zinc-400 hover:text-white hover:bg-white/5 rounded-xl transition"
                            >
                              <Layout className="w-3.5 h-3.5 text-zinc-500" />
                              <span>Workspace Dashboard</span>
                            </button>

                            <button 
                              onClick={() => handleNav("order")}
                              className="w-full flex items-center gap-2.5 px-3 py-2 text-zinc-400 hover:text-white hover:bg-white/5 rounded-xl transition"
                            >
                              <Zap className="w-3.5 h-3.5 text-brand-orange" />
                              <span className="font-bold text-brand-orange">Booster Views Sekarang</span>
                            </button>

                            <button 
                              onClick={() => navigateToDashboardTab("topup")}
                              className="w-full flex items-center gap-2.5 px-3 py-2 text-zinc-400 hover:text-white hover:bg-white/5 rounded-xl transition"
                            >
                              <CreditCard className="w-3.5 h-3.5 text-zinc-500" />
                              <span>Top Up Saldo</span>
                            </button>

                            <button 
                              onClick={() => navigateToDashboardTab("orders")}
                              className="w-full flex items-center gap-2.5 px-3 py-2 text-zinc-400 hover:text-white hover:bg-white/5 rounded-xl transition"
                            >
                              <Clock className="w-3.5 h-3.5 text-zinc-500" />
                              <span>Riwayat Pesanan</span>
                            </button>

                            <button 
                              onClick={() => navigateToDashboardTab("vip")}
                              className="w-full flex items-center gap-2.5 px-3 py-2 text-zinc-400 hover:text-white hover:bg-white/5 rounded-xl transition"
                            >
                              <Award className="w-3.5 h-3.5 text-zinc-500" />
                              <span>Membership VIP</span>
                            </button>

                            <button 
                              onClick={() => navigateToDashboardTab("referral")}
                              className="w-full flex items-center gap-2.5 px-3 py-2 text-zinc-400 hover:text-white hover:bg-white/5 rounded-xl transition"
                            >
                              <Users className="w-3.5 h-3.5 text-zinc-500" />
                              <span>Sistem Referral / Afiliasi</span>
                            </button>

                            <button 
                              onClick={() => navigateToDashboardTab("withdraw")}
                              className="w-full flex items-center gap-2.5 px-3 py-2 text-zinc-400 hover:text-white hover:bg-white/5 rounded-xl transition"
                            >
                              <ArrowRightLeft className="w-3.5 h-3.5 text-zinc-500" />
                              <span>Tarik Dana Komisi</span>
                            </button>

                            <button 
                              onClick={() => navigateToDashboardTab("vouchers")}
                              className="w-full flex items-center gap-2.5 px-3 py-2 text-zinc-400 hover:text-white hover:bg-white/5 rounded-xl transition"
                            >
                              <Percent className="w-3.5 h-3.5 text-zinc-500" />
                              <span>Voucher Saya</span>
                            </button>

                            <button 
                              onClick={() => navigateToDashboardTab("profile")}
                              className="w-full flex items-center gap-2.5 px-3 py-2 text-zinc-400 hover:text-white hover:bg-white/5 rounded-xl transition"
                            >
                              <Settings className="w-3.5 h-3.5 text-zinc-500" />
                              <span>Pengaturan Akun</span>
                            </button>
                          </div>

                          <div className="h-px bg-white/5 my-2.5" />

                          {/* Logout Button */}
                          <button 
                            onClick={() => {
                              setIsUserDropdownOpen(false);
                              handleLogout();
                            }}
                            className="w-full flex items-center gap-2.5 px-3 py-2.5 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-xl transition text-xs font-bold"
                          >
                            <LogOut className="w-3.5 h-3.5" />
                            <span>Keluar dari Akun</span>
                          </button>
                        </motion.div>
                      </>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            ) : (
              // Guest Action Buttons
              <div className="hidden sm:flex items-center gap-3">
                <button 
                  onClick={() => setActivePage("login")}
                  className="px-4 py-2 text-zinc-300 hover:text-white text-xs font-semibold transition"
                >
                  Masuk
                </button>

                <button 
                  onClick={() => setActivePage("register")}
                  className="px-5 py-2.5 bg-brand-orange hover:bg-brand-orange-glow text-white text-xs font-black uppercase tracking-widest rounded-xl transition btn-neon shadow-lg shadow-brand-orange/10"
                >
                  Daftar Akun 🚀
                </button>
              </div>
            )}

            {/* Hamburger Button for Mobile menu */}
            <button 
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="flex lg:hidden p-2 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 text-zinc-300 hover:text-white transition-all cursor-pointer"
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Dynamic Mobile Menu Drawer */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: "easeInOut" }}
              className="lg:hidden border-t border-white/5 bg-zinc-950/95 backdrop-blur-md overflow-hidden max-w-7xl mx-auto"
            >
              <div className="p-6 space-y-6 text-sm">
                
                {/* Section 1: Services */}
                <div className="space-y-2">
                  <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider">Layanan Utama</p>
                  
                  <button 
                    onClick={() => handleNav("home")}
                    className="w-full flex items-center gap-3 py-2 text-zinc-300 hover:text-white text-left font-semibold"
                  >
                    <Layout className="w-4 h-4 text-zinc-500" />
                    <span>Halaman Beranda</span>
                  </button>

                  <button 
                    onClick={() => handleNav("order")}
                    className="w-full flex items-center gap-3 py-2 text-zinc-300 hover:text-white text-left font-black text-brand-orange"
                  >
                    <Zap className="w-4 h-4 text-brand-orange animate-pulse" />
                    <span>Booster Views Sekarang ⚡</span>
                  </button>

                  <button 
                    onClick={() => handleNav("layanan")}
                    className="w-full flex items-center gap-3 py-2 text-zinc-300 hover:text-white text-left font-semibold"
                  >
                    <Sliders className="w-4 h-4 text-zinc-500" />
                    <span>Layanan & Daftar Harga</span>
                  </button>
                </div>

                {/* Section 2: Workspace tabs (only if logged in) */}
                {user ? (
                  <div className="space-y-2 border-t border-white/5 pt-4">
                    <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider">Workspace Panel</p>
                    
                    <button 
                      onClick={() => navigateToDashboardTab("dashboard")}
                      className="w-full flex items-center gap-3 py-2 text-zinc-300 hover:text-white text-left font-semibold"
                    >
                      <Layout className="w-4 h-4 text-zinc-500" />
                      <span>Dashboard Workspace</span>
                    </button>

                    <button 
                      onClick={() => navigateToDashboardTab("topup")}
                      className="w-full flex items-center gap-3 py-2 text-zinc-300 hover:text-white text-left font-semibold"
                    >
                      <CreditCard className="w-4 h-4 text-zinc-500" />
                      <span>Top Up Saldo</span>
                    </button>

                    <button 
                      onClick={() => navigateToDashboardTab("orders")}
                      className="w-full flex items-center gap-3 py-2 text-zinc-300 hover:text-white text-left font-semibold"
                    >
                      <Clock className="w-4 h-4 text-zinc-500" />
                      <span>Riwayat Pesanan</span>
                    </button>

                    <button 
                      onClick={() => navigateToDashboardTab("vip")}
                      className="w-full flex items-center gap-3 py-2 text-zinc-300 hover:text-white text-left font-semibold"
                    >
                      <Award className="w-4 h-4 text-zinc-500" />
                      <span>Membership VIP</span>
                    </button>

                    <button 
                      onClick={() => navigateToDashboardTab("referral")}
                      className="w-full flex items-center gap-3 py-2 text-zinc-300 hover:text-white text-left font-semibold"
                    >
                      <Users className="w-4 h-4 text-zinc-500" />
                      <span>Program Referral Afiliasi</span>
                    </button>

                    <button 
                      onClick={() => navigateToDashboardTab("withdraw")}
                      className="w-full flex items-center gap-3 py-2 text-zinc-300 hover:text-white text-left font-semibold"
                    >
                      <ArrowRightLeft className="w-4 h-4 text-zinc-500" />
                      <span>Tarik Komisi Referral</span>
                    </button>

                    <button 
                      onClick={() => navigateToDashboardTab("vouchers")}
                      className="w-full flex items-center gap-3 py-2 text-zinc-300 hover:text-white text-left font-semibold"
                    >
                      <Percent className="w-4 h-4 text-zinc-500" />
                      <span>Daftar Voucher Promo</span>
                    </button>

                    <button 
                      onClick={() => navigateToDashboardTab("profile")}
                      className="w-full flex items-center gap-3 py-2 text-zinc-300 hover:text-white text-left font-semibold"
                    >
                      <Settings className="w-4 h-4 text-zinc-500" />
                      <span>Pengaturan Akun</span>
                    </button>
                  </div>
                ) : null}

                {/* Section 3: Info & Support */}
                <div className="space-y-2 border-t border-white/5 pt-4">
                  <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider">Support & Bantuan</p>
                  
                  <button 
                    onClick={() => handleNav("faq")}
                    className="w-full flex items-center gap-3 py-2 text-zinc-300 hover:text-white text-left font-semibold"
                  >
                    <HelpCircle className="w-4 h-4 text-zinc-500" />
                    <span>Frequently Asked Questions (FAQ)</span>
                  </button>

                  <button 
                    onClick={() => handleNav("bantuan")}
                    className="w-full flex items-center gap-3 py-2 text-zinc-300 hover:text-white text-left font-semibold"
                  >
                    <MessageSquare className="w-4 h-4 text-zinc-500" />
                    <span>Hubungi Kontak Bantuan</span>
                  </button>
                </div>

                {/* Drawer Footer Actions */}
                <div className="border-t border-white/5 pt-6 pb-2">
                  {user ? (
                    <div className="space-y-4">
                      {/* User brief widget on mobile */}
                      <div className="flex items-center gap-3 bg-white/3 p-3 rounded-2xl border border-white/5">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-orange/30 to-brand-orange/10 border border-brand-orange/30 flex items-center justify-center font-bold text-white overflow-hidden text-xs">
                          <img 
                            src={`https://api.dicebear.com/7.x/initials/svg?seed=${user.username}&backgroundColor=ff5722&textColor=ffffff&fontWeight=700`} 
                            alt={user.username} 
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div>
                          <h5 className="font-bold text-white text-xs">@{user.username}</h5>
                          <span className="text-[10px] text-brand-orange font-mono font-bold">Saldo: Rp{user.balance.toLocaleString()}</span>
                        </div>
                        <div className="ml-auto">
                          {user.vipMember.type !== "Regular" && (
                            <span className="px-2 py-0.5 bg-brand-orange/15 border border-brand-orange/25 text-[8px] text-brand-orange font-bold uppercase rounded">
                              VIP {user.vipMember.type}
                            </span>
                          )}
                        </div>
                      </div>

                      <button 
                        onClick={() => {
                          setIsMobileMenuOpen(false);
                          handleLogout();
                        }}
                        className="w-full flex items-center justify-center gap-2 py-3 bg-red-500/15 border border-red-500/25 text-red-400 hover:text-red-300 font-bold rounded-2xl transition text-xs"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Keluar dari Akun</span>
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-2">
                      <button 
                        onClick={() => {
                          setIsMobileMenuOpen(false);
                          setActivePage("login");
                        }}
                        className="w-full py-3 text-center text-zinc-300 hover:text-white text-xs font-semibold transition"
                      >
                        Masuk Akun
                      </button>

                      <button 
                        onClick={() => {
                          setIsMobileMenuOpen(false);
                          setActivePage("register");
                        }}
                        className="w-full py-3 bg-brand-orange text-white text-xs font-black uppercase tracking-widest text-center rounded-2xl transition btn-neon"
                      >
                        Daftar Akun Baru 🚀
                      </button>
                    </div>
                  )}
                </div>

              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* MAIN LAYOUT WRAPPER */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-8">
        
        {/* GLOBAL ALERT DRAWER */}
        {globalError && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 text-red-200 text-xs rounded-xl flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <ShieldCheck className="w-5 h-5 text-red-400 shrink-0" />
              <p className="font-semibold">{globalError}</p>
            </div>
          </div>
        )}

        {globalSuccess && (
          <div className="mb-6 p-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-200 text-xs rounded-xl flex items-center gap-3">
            <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0" />
            <p className="font-semibold">{globalSuccess}</p>
          </div>
        )}

        
        {/* ==================================== */}
        {/* VIEW: PUBLIC VIP MEMBERSHIP */}
        {/* ==================================== */}
        {activePage === "vip" && (
          <div className="space-y-12">
            <div className="text-center max-w-3xl mx-auto">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-brand-orange/10 border border-brand-orange/30 rounded-full text-[10px] font-bold text-brand-orange uppercase tracking-wider mb-4">
                <Award className="w-3 h-3" /> Exclusive VIP
              </div>
              <h2 className="font-display font-black text-4xl md:text-5xl text-white tracking-tighter uppercase italic mb-4">
                Sistem Membership <span className="text-brand-orange drop-shadow-[0_0_15px_rgba(255,87,34,0.5)]">VIP</span>
              </h2>
              <p className="text-zinc-400 text-sm leading-relaxed max-w-2xl mx-auto">
                Tingkatkan performa Shopee Live Anda dengan membership eksklusif untuk mendapatkan diskon hingga <span className="text-brand-orange font-bold">90%</span>, prioritas server, dan kecepatan proses yang lebih baik.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch max-w-6xl mx-auto">
              {Object.keys(settings.vips).map((tierKey) => {
                const tierName = tierKey;
                const tierData = settings.vips[tierKey];
                const isGold = tierName === "Gold";
                const isPlatinum = tierName === "Platinum";
                const colorTheme = isPlatinum ? "zinc" : (isGold ? "amber" : "zinc");
                const bgColors = isPlatinum ? "from-zinc-100 to-zinc-300" : (isGold ? "from-amber-300 to-brand-orange" : "from-zinc-400 to-zinc-600");
                const textColors = isPlatinum ? "text-zinc-950" : (isGold ? "text-amber-500" : "text-white");
                
                return (
                  <div key={tierName} className={`glass-card p-7 rounded-3xl border ${isGold ? "border-amber-500/40 bg-gradient-to-b from-zinc-900/90 to-zinc-950 shadow-2xl shadow-amber-500/5 scale-105 z-10 ring-1 ring-amber-500/20" : "border-zinc-800 bg-zinc-950/40"} relative flex flex-col justify-between hover:border-zinc-600 transition-all duration-500 group overflow-hidden`}>
                    {isGold && <div className="absolute -right-6 -top-6 w-32 h-32 bg-amber-500/10 rounded-full blur-3xl"></div>}
                    {isGold && <div className="absolute top-0 right-0 px-5 py-2 bg-gradient-to-r from-amber-400 to-brand-orange text-zinc-950 text-[10px] font-black rounded-bl-2xl uppercase tracking-widest shadow-lg z-20">Paling Populer ⭐</div>}
                    {isPlatinum && <div className="absolute -left-6 -bottom-6 w-32 h-32 bg-white/5 rounded-full blur-3xl"></div>}
                    
                    <div>
                      <div className="flex justify-between items-start mb-6">
                        <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${bgColors} flex items-center justify-center shadow-xl group-hover:scale-110 transition-transform`}>
                          <Award className={`w-7 h-7 ${isPlatinum ? 'text-zinc-900' : 'text-zinc-950'}`} />
                        </div>
                        <span className={`px-3 py-1 rounded-full ${isGold ? "bg-amber-500/10 border border-amber-500/20 text-amber-500" : "bg-zinc-800/50 border border-zinc-700 text-zinc-400"} text-[10px] font-bold uppercase tracking-widest`}>
                          {isGold ? "Recommended" : `${tierName} Tier`}
                        </span>
                      </div>
                      
                      <h4 className={`font-display font-black text-3xl ${textColors} italic tracking-tighter uppercase`}>{tierName} MEMBER</h4>
                      <p className="text-zinc-500 text-xs mt-2 font-medium leading-relaxed">{tierData.description}</p>
                      
                      <div className="my-8 space-y-1">
                        <span className="text-zinc-500 text-[10px] font-bold uppercase tracking-widest">Biaya Aktivasi</span>
                        <div className="flex items-baseline gap-1">
                          <h2 className={`font-display font-black text-4xl ${isGold ? "text-white text-neon-amber" : "text-white"}`}>Rp{tierData.price.toLocaleString("id-ID")}</h2>
                          <span className="text-zinc-600 text-sm">/Bulan</span>
                        </div>
                      </div>

                      <div className="space-y-4 mb-10">
                        {tierData.features?.map((feature, idx) => (
                          <div key={idx} className="flex items-start gap-3">
                            <div className={`w-5 h-5 rounded-full ${isGold ? "bg-amber-500/20" : "bg-zinc-500/10"} flex items-center justify-center shrink-0 mt-0.5`}>
                              <CheckCircle className={`w-3 h-3 ${isGold ? "text-amber-500" : "text-zinc-400"}`} />
                            </div>
                            <span className={`text-xs ${isGold ? "text-zinc-200" : "text-zinc-300"} leading-tight`}>{feature}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-4">
                      {tierData.recommendation && (
                        <div className={`p-3 rounded-xl ${isGold ? "bg-amber-500/5 border border-amber-500/10 text-amber-400/80" : "bg-zinc-900/50 border border-zinc-800 text-zinc-500"} italic text-[10px]`}>
                          "{tierData.recommendation}"
                        </div>
                      )}
                      <button 
                        onClick={() => {
                          setInitialDashboardTab("vip_buy_" + tierName);
                          if (!token) {
                            setActivePage("login");
                          } else {
                            setActivePage("dashboard");
                          }
                        }}
                        className={`w-full py-4 rounded-2xl font-bold text-xs transition-all duration-300 ${isGold ? "bg-gradient-to-r from-amber-400 to-brand-orange text-zinc-950 hover:brightness-110 shadow-lg shadow-amber-500/20" : (isPlatinum ? "bg-white text-zinc-950 hover:bg-zinc-200" : "bg-white text-zinc-950 hover:bg-zinc-200")} active:scale-95`}
                      >
                        Beli Membership {tierName}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
{/* ==================================== */}
        {/* VIEW 1: HOME LANDING PAGE */}
        {/* ==================================== */}
        {activePage === "home" && (
          user ? (
            <div className="space-y-8">
              {/* Logged in member Command center home view */}
              {/* Header welcome banner */}
              <div className="glass-card p-6 sm:p-8 rounded-[2.5rem] border border-brand-orange/15 bg-gradient-to-r from-zinc-950 via-zinc-900 to-zinc-950 relative overflow-hidden shadow-2xl">
                <div className="absolute top-0 right-0 w-64 h-64 bg-brand-orange/5 rounded-full blur-3xl -z-10" />
                <div className="absolute -left-12 -bottom-12 w-48 h-48 bg-zinc-900/40 rounded-full blur-2xl -z-10" />
                
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative z-10">
                  <div className="space-y-2">
                    <div className="inline-flex items-center gap-2 px-3 py-1 bg-brand-orange/10 border border-brand-orange/30 rounded-full text-xxs font-bold text-brand-orange uppercase tracking-wider">
                      <Zap className="w-3 h-3 text-brand-orange animate-pulse" /> Command Center Live Booster
                    </div>
                    <h2 className="font-display font-black text-3xl sm:text-4xl text-white tracking-tight">
                      Selamat Datang Kembali, <span className="text-brand-orange drop-shadow-[0_0_15px_rgba(255,87,34,0.4)]">@{user.username}</span>! 👋
                    </h2>
                    <p className="text-zinc-400 text-xs sm:text-sm max-w-xl">
                      Akses cepat ke alat optimasi traffic, kelola membership VIP, dan pantau status server real-time Anda dalam satu halaman terpusat.
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    <button 
                      onClick={() => handleNav("order")}
                      className="px-5 py-3 bg-brand-orange hover:bg-brand-orange-glow text-white font-black text-xs uppercase tracking-widest rounded-2xl transition btn-neon flex items-center gap-2 shadow-lg shadow-brand-orange/20"
                    >
                      <Zap className="w-4 h-4 text-white" />
                      <span>Booster Views Baru ⚡</span>
                    </button>
                    
                    <button 
                      onClick={() => navigateToDashboardTab("topup")}
                      className="px-5 py-3 bg-zinc-900 hover:bg-zinc-850 border border-white/10 text-white font-black text-xs uppercase tracking-widest rounded-2xl transition flex items-center gap-2"
                    >
                      <CreditCard className="w-4 h-4 text-brand-orange" />
                      <span>Top Up QRIS</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Status and Balance cards grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {/* Saldo booster */}
                <div 
                  onClick={() => navigateToDashboardTab("topup")}
                  className="glass-card p-6 rounded-3xl border border-white/5 bg-zinc-900/40 hover:border-brand-orange/30 hover:bg-zinc-900/60 transition duration-300 cursor-pointer flex flex-col justify-between"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div className="w-10 h-10 rounded-xl bg-brand-orange/10 border border-brand-orange/20 flex items-center justify-center">
                      <CreditCard className="w-5 h-5 text-brand-orange" />
                    </div>
                    <span className="text-xxs text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded font-bold uppercase tracking-wider">Aktif</span>
                  </div>
                  <div>
                    <span className="text-xxs font-bold text-zinc-500 uppercase tracking-widest block">Saldo Booster</span>
                    <h3 className="text-2xl font-display font-black text-white mt-1 font-mono">Rp{user.balance.toLocaleString()}</h3>
                    <p className="text-[10px] text-zinc-400 mt-1 hover:text-brand-orange transition flex items-center gap-1">Isi Saldo QRIS Instan <Plus className="w-3 h-3" /></p>
                  </div>
                </div>

                {/* VIP level membership */}
                <div 
                  onClick={() => navigateToDashboardTab("vip")}
                  className="glass-card p-6 rounded-3xl border border-white/5 bg-zinc-900/40 hover:border-brand-orange/30 hover:bg-zinc-900/60 transition duration-300 cursor-pointer flex flex-col justify-between"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div className="w-10 h-10 rounded-xl bg-brand-orange/10 border border-brand-orange/20 flex items-center justify-center">
                      <Award className="w-5 h-5 text-brand-orange" />
                    </div>
                    <span className="text-xxs text-brand-orange bg-brand-orange/10 px-2 py-0.5 rounded font-bold uppercase tracking-wider">{user.vipMember.type} Tier</span>
                  </div>
                  <div>
                    <span className="text-xxs font-bold text-zinc-500 uppercase tracking-widest block">Membership Anda</span>
                    <h3 className="text-xl font-display font-black text-white mt-1">VIP {user.vipMember.type}</h3>
                    <p className="text-[10px] text-zinc-400 mt-1 hover:text-brand-orange transition">
                      {user.vipMember.type !== "Regular" 
                        ? `Nikmati diskon ${settings.vips[user.vipMember.type as keyof typeof settings.vips]?.discount || 0}% setiap order!` 
                        : "Gabung VIP untuk klaim diskon hingga 90% ⭐"}
                    </p>
                  </div>
                </div>

                {/* Afiliasi komisi referral */}
                <div 
                  onClick={() => navigateToDashboardTab("referral")}
                  className="glass-card p-6 rounded-3xl border border-white/5 bg-zinc-900/40 hover:border-brand-orange/30 hover:bg-zinc-900/60 transition duration-300 cursor-pointer flex flex-col justify-between"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div className="w-10 h-10 rounded-xl bg-brand-orange/10 border border-brand-orange/20 flex items-center justify-center">
                      <Users className="w-5 h-5 text-brand-orange" />
                    </div>
                    <span className="text-xxs text-zinc-400 bg-zinc-800 px-2 py-0.5 rounded font-bold uppercase tracking-wider">Afiliasi</span>
                  </div>
                  <div>
                    <span className="text-xxs font-bold text-zinc-500 uppercase tracking-widest block">Komisi Referral</span>
                    <h3 className="text-xl font-display font-black text-white mt-1 font-mono">Rp{(user.referralBalance || 0).toLocaleString()}</h3>
                    <p className="text-[10px] text-zinc-400 mt-1 hover:text-brand-orange transition">Salin Link & Ajak Member Baru</p>
                  </div>
                </div>

                {/* Server info / telemetry status */}
                <div className="glass-card p-6 rounded-3xl border border-white/5 bg-zinc-900/40 flex flex-col justify-between">
                  <div className="flex justify-between items-start mb-4">
                    <div className="w-10 h-10 rounded-xl bg-brand-orange/10 border border-brand-orange/20 flex items-center justify-center">
                      <Tv className="w-5 h-5 text-brand-orange" />
                    </div>
                    <span className="text-xxs text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded font-bold uppercase tracking-wider animate-pulse">Online</span>
                  </div>
                  <div>
                    <span className="text-xxs font-bold text-zinc-500 uppercase tracking-widest block">Keandalan Server</span>
                    <h3 className="text-lg font-display font-black text-white mt-1">Server Cloud 24/7</h3>
                    <p className="text-[10px] text-zinc-400 mt-1">Kecepatan respon: <span className="text-brand-orange font-bold font-mono">1-3 Menit</span></p>
                  </div>
                </div>
              </div>

              {/* Two-Column split details layout */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Left side: Interactive Live stream Monitor panel */}
                <div className="lg:col-span-7 space-y-6">
                  <div className="glass-card rounded-[2rem] border border-brand-orange/15 overflow-hidden shadow-xl">
                    <div className="bg-zinc-950 px-5 py-4 border-b border-white/5 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-3 h-3 bg-red-500 rounded-full animate-ping" />
                        <span className="text-xs font-bold text-white uppercase tracking-wider font-display">Live Streaming Simulator Monitor</span>
                      </div>
                      <span className="px-2.5 py-1 bg-zinc-900 text-brand-orange font-mono text-xs rounded-lg border border-white/5">
                        {sandboxViews} Active Viewers
                      </span>
                    </div>

                    <div className="aspect-[16/9] bg-zinc-950 relative flex items-center justify-center overflow-hidden">
                      <div className="absolute inset-0 bg-cover bg-center opacity-35 blur-sm" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&q=80&w=600')" }} />
                      <div className="relative text-center p-6 z-10">
                        <div className="w-14 h-14 rounded-full bg-brand-orange/20 border border-brand-orange/40 flex items-center justify-center animate-bounce mb-3 mx-auto">
                          <Tv className="w-6 h-6 text-brand-orange" />
                        </div>
                        <h4 className="text-white font-black text-base font-display uppercase tracking-widest">Sistem Simulator Live Stream</h4>
                        <p className="text-xs text-zinc-400 mt-2 max-w-sm mx-auto leading-relaxed">
                          Tes fungsionalitas pengiriman komentar real-time dan fluktuasi viewers di atas secara langsung.
                        </p>
                      </div>
                      <div className="absolute top-4 left-4 px-3 py-1 bg-brand-orange text-white text-[10px] font-black rounded-lg flex items-center gap-1.5 uppercase tracking-wider shadow">
                        <Flame className="w-3 h-3" /> System Live
                      </div>
                    </div>

                    <div className="p-5 bg-zinc-950/80 border-t border-white/5 space-y-3">
                      <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider">Interaksi Chat Terkini:</p>
                      <div className="space-y-2 min-h-[110px] flex flex-col justify-end">
                        {sandboxMessages.map((msg, idx) => (
                          <div key={idx} className="text-xs text-zinc-300 bg-white/2 px-3 py-2 rounded-xl border border-white/5 flex items-baseline gap-1.5">
                            <span className="text-brand-orange font-black text-xxs tracking-wider uppercase">@{msg.name.replace(" ", "").toLowerCase()}</span>
                            <span className="text-zinc-400 font-medium">: {msg.message}</span>
                          </div>
                        ))}
                      </div>

                      <form onSubmit={sendSandboxMessage} className="mt-4 flex gap-2">
                        <input 
                          type="text" 
                          placeholder="Simulasikan kirim pesan ke live chat stream..."
                          value={sandboxInputMessage}
                          onChange={(e) => setSandboxInputMessage(e.target.value)}
                          className="flex-1 bg-white/3 border border-white/5 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-brand-orange transition"
                        />
                        <button type="submit" className="px-5 py-2.5 bg-brand-orange hover:bg-brand-orange-glow text-white text-xs font-black uppercase rounded-xl transition">
                          Kirim
                        </button>
                      </form>
                    </div>
                  </div>
                </div>

                {/* Right side: Premium Booster and VIP Member promotions */}
                <div className="lg:col-span-5 space-y-6">
                  {/* Quick features & promo booster */}
                  <div className="glass-card p-6 rounded-[2rem] border border-brand-orange/15 bg-brand-orange/5 relative overflow-hidden flex flex-col justify-between">
                    <div className="absolute -right-6 -top-6 w-32 h-32 bg-brand-orange/15 rounded-full blur-2xl"></div>
                    <div>
                      <h4 className="font-display font-black text-lg text-white flex items-center gap-2">
                        <Award className="w-5 h-5 text-brand-orange" /> Upgrade Membership VIP Anda!
                      </h4>
                      <p className="text-zinc-400 text-xs mt-2 leading-relaxed">
                        Nikmati harga super hemat dengan potongan diskon otomatis hingga <span className="text-brand-orange font-bold">90%</span> pada setiap order Shopee Live Views. Dukungan prioritas server 24 jam nonstop untuk kesuksesan siaran live Anda.
                      </p>

                      <div className="my-5 grid grid-cols-3 gap-2">
                        <div className="p-3 bg-zinc-950/60 border border-white/5 rounded-xl text-center">
                          <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest block">VIP Silver</span>
                          <span className="text-xs font-mono font-black text-zinc-300 mt-1 block">Diskon 25%</span>
                        </div>
                        <div className="p-3 bg-zinc-950/60 border border-amber-500/20 rounded-xl text-center">
                          <span className="text-[10px] text-amber-500 uppercase font-bold tracking-widest block">VIP Gold</span>
                          <span className="text-xs font-mono font-black text-amber-500 mt-1 block">Diskon 50%</span>
                        </div>
                        <div className="p-3 bg-zinc-950/60 border border-white/10 rounded-xl text-center">
                          <span className="text-[10px] text-zinc-200 uppercase font-bold tracking-widest block">VIP Platinum</span>
                          <span className="text-xs font-mono font-black text-white mt-1 block">Diskon 90%</span>
                        </div>
                      </div>
                    </div>

                    <button 
                      onClick={() => navigateToDashboardTab("vip")}
                      className="w-full py-3.5 bg-gradient-to-r from-amber-400 to-brand-orange text-zinc-950 font-black text-xs uppercase tracking-widest rounded-2xl hover:brightness-110 transition active:scale-95 shadow-lg shadow-brand-orange/10"
                    >
                      Beli / Upgrade VIP Sekarang ⭐
                    </button>
                  </div>

                  {/* Active Services Info Box */}
                  <div className="glass-card p-6 rounded-[2rem] border border-white/5 bg-zinc-900/20">
                    <h4 className="font-display font-bold text-sm text-white mb-3 uppercase tracking-wider flex items-center gap-2">
                      <Sliders className="w-4 h-4 text-brand-orange" /> Status & FAQ Server
                    </h4>
                    
                    <div className="space-y-3.5 text-xs">
                      <div className="p-3 bg-white/2 rounded-xl border border-white/5">
                        <h5 className="font-semibold text-white">Apakah views ini aman untuk akun Shopee saya?</h5>
                        <p className="text-zinc-400 text-xxs mt-1 leading-relaxed">Views kami disalurkan melalui server cloud khusus dengan simulasi traffic organik yang sangat aman dan teruji tanpa risiko pemblokiran.</p>
                      </div>

                      <div className="p-3 bg-white/2 rounded-xl border border-white/5">
                        <h5 className="font-semibold text-white">Bagaimana cara kerja komisi referral?</h5>
                        <p className="text-zinc-400 text-xxs mt-1 leading-relaxed">Ajak teman bergabung menggunakan link Anda, dapatkan komisi instan Rp10.000 setelah mereka mendaftar dan memverifikasi akun.</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-16">
              {/* Hero Split Layout */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
                {/* Left Column Text details */}
                <div className="lg:col-span-7 flex flex-col gap-6">
                  {settings.bannerUrl && (
                    <div className="w-full h-48 sm:h-64 rounded-3xl overflow-hidden border border-white/5 mb-2">
                      <img src={settings.bannerUrl} alt="Promotion Banner" className="w-full h-full object-cover" />
                    </div>
                  )}
                  <div className="inline-flex items-center gap-2 px-3 py-1 bg-brand-orange/10 border border-brand-orange/30 rounded-full text-xxs font-bold text-brand-orange uppercase tracking-wider animate-pulse">
                    <Flame className="w-3 h-3" /> Optimasi Penonton Live No. 1 Indonesia
                  </div>

                  <h1 className="font-display font-bold text-4xl sm:text-5xl lg:text-6xl text-white tracking-tight leading-none">
                    Banjiri Live Shopee Anda dengan <span className="text-brand-orange text-neon">Viewers Instan</span>!
                  </h1>

                  <p className="text-zinc-400 text-sm sm:text-base leading-relaxed max-w-2xl">
                    Naikkan popularitas streaming Shopee Live Anda dalam hitungan menit. Dapatkan algoritma rekomendasi berlimpah, keranjang belanja diklik, dan omzet meroket dengan penonton stabil dari server super modern.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 pb-2 w-full max-w-2xl">
                    {token ? (
                      <button 
                        onClick={() => handleNav("order")}
                        className="group px-5 py-4 bg-brand-orange hover:bg-brand-orange-glow text-white font-black text-xs uppercase tracking-widest rounded-2xl transition-all btn-neon flex items-center justify-center gap-2 shadow-xl shadow-brand-orange/20 hover:scale-[1.02] active:scale-95"
                      >
                        <span>Booster Sekarang</span>
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                      </button>
                    ) : (
                      <button 
                        onClick={() => setActivePage("login")}
                        className="group px-5 py-4 bg-brand-orange hover:bg-brand-orange-glow text-white font-black text-xs uppercase tracking-widest rounded-2xl transition-all btn-neon flex items-center justify-center gap-2 shadow-xl shadow-brand-orange/20 hover:scale-[1.02] active:scale-95 animate-pulse"
                      >
                        <UserIcon className="w-4 h-4 text-white" />
                        <span>Masuk / Daftar Akun</span>
                      </button>
                    )}

                    <button 
                      onClick={() => {
                        setInitialDashboardTab("qris_topup");
                        setStandaloneVIP(false);
                        if (!token) setActivePage("login");
                        else setActivePage("dashboard");
                      }}
                      className="group px-5 py-4 bg-zinc-900 hover:bg-zinc-850 border border-brand-orange/30 hover:border-brand-orange text-white font-black text-xs uppercase tracking-widest rounded-2xl transition-all flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-95"
                    >
                      <CreditCard className="w-4 h-4 text-brand-orange" />
                      <span>Top Up QRIS</span>
                    </button>

                    <button 
                      onClick={() => {
                        setInitialDashboardTab("vip");
                        setStandaloneVIP(true);
                        if (!token) setActivePage("login");
                        else setActivePage("dashboard");
                      }}
                      className="group px-5 py-4 bg-gradient-to-r from-amber-400 via-amber-500 to-brand-orange text-zinc-950 font-black text-xs uppercase tracking-widest rounded-2xl transition-all shadow-xl shadow-amber-500/10 flex items-center justify-center gap-2 hover:brightness-110 hover:scale-[1.02] active:scale-95"
                    >
                      <Award className="w-4 h-4 text-zinc-950" />
                      <span>Membership VIP</span>
                    </button>
                  </div>

                  {/* Features inline list */}
                  <div className="grid grid-cols-3 gap-4 border-t border-zinc-900 pt-6 mt-2">
                    <div>
                      <h4 className="font-display font-bold text-lg text-white">100%</h4>
                      <p className="text-xxs text-zinc-500 uppercase font-bold tracking-wider mt-0.5">Sangat Aman & Organik</p>
                    </div>
                    <div>
                      <h4 className="font-display font-bold text-lg text-white">3 Menit</h4>
                      <p className="text-xxs text-zinc-500 uppercase font-bold tracking-wider mt-0.5">Selesai Setup Server</p>
                    </div>
                    <div>
                      <h4 className="font-display font-bold text-lg text-white">24/7</h4>
                      <p className="text-xxs text-zinc-500 uppercase font-bold tracking-wider mt-0.5">Dukungan Support Nonstop</p>
                    </div>
                  </div>
                </div>

                {/* Right Column: Interactive Live Stream Simulator Mockup */}
                <div className="lg:col-span-5 relative">
                  <div className="glass-card rounded-3xl border border-brand-orange/20 overflow-hidden relative shadow-2xl">
                    {/* Top Bar of stream */}
                    <div className="bg-zinc-950 px-4 py-3 border-b border-white/5 flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 bg-red-500 rounded-full animate-ping" />
                        <span className="text-xs font-bold text-white font-display">Shopee Live Stream</span>
                      </div>
                      <span className="px-2 py-0.5 bg-zinc-900 text-zinc-400 font-mono text-[10px] rounded-md">
                        {sandboxViews} Viewers
                      </span>
                    </div>

                    {/* Simulated Stream video pane */}
                    <div className="aspect-[4/3] bg-zinc-950 relative flex items-center justify-center group overflow-hidden">
                      <div className="absolute inset-0 bg-cover bg-center opacity-40 blur-sm" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&q=80&w=600')" }} />
                      
                      <div className="relative text-center p-4 z-10 flex flex-col items-center">
                        <div className="w-12 h-12 rounded-full bg-brand-orange/20 border border-brand-orange/40 flex items-center justify-center animate-bounce mb-3">
                          <Tv className="w-6 h-6 text-brand-orange" />
                        </div>
                        <h4 className="text-white font-bold text-sm font-display">AKUN TOKO ANDA SEDANG LIVE</h4>
                        <p className="text-xs text-zinc-400 mt-1 max-w-[240px]">Viewers stabil, checkout lancar!</p>
                      </div>

                      {/* Left overlay badge info */}
                      <div className="absolute top-3 left-3 px-2 py-1 bg-brand-orange text-white text-[10px] font-bold rounded-md flex items-center gap-1">
                        <Flame className="w-3 h-3" /> BOOSTER AKTIF
                      </div>
                    </div>

                    {/* Simulated Stream live comments pane */}
                    <div className="p-4 bg-zinc-950/80 border-t border-white/5 space-y-2">
                      <p className="text-xxs text-zinc-500 font-bold uppercase tracking-wider mb-2">Interaksi Komentar Real-time:</p>
                      <div className="space-y-1.5 min-h-[90px] flex flex-col justify-end">
                        {sandboxMessages.map((msg, idx) => (
                          <div key={idx} className="text-xxs text-zinc-300 bg-white/2 px-2.5 py-1.5 rounded-lg border border-white/5">
                            <span className="text-brand-orange font-bold mr-1">{msg.name}</span>: {msg.message}
                          </div>
                        ))}
                      </div>

                      {/* Input message simulator */}
                      <form onSubmit={sendSandboxMessage} className="mt-3 flex gap-2">
                        <input 
                          type="text" 
                          placeholder="Tulis pesan ke live stream..."
                          value={sandboxInputMessage}
                          onChange={(e) => setSandboxInputMessage(e.target.value)}
                          className="flex-1 bg-white/3 border border-white/5 rounded-lg px-2.5 py-1.5 text-xxs text-white focus:outline-none focus:border-brand-orange"
                        />
                        <button type="submit" className="px-3 py-1 bg-brand-orange hover:bg-brand-orange-glow text-white text-xxs font-bold rounded-lg transition">
                          Kirim
                        </button>
                      </form>
                    </div>
                  </div>
                </div>
              </div>

              {/* Steps Guide Grid */}
              <div className="space-y-6">
                <div className="text-center">
                  <h2 className="font-display font-bold text-2xl sm:text-3xl text-white">Langkah Pemesanan Booster Sangat Instan</h2>
                  <p className="text-zinc-500 text-sm mt-1">Cukup 3 tahapan mudah, live streaming Anda langsung ramai penonton</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="glass-card p-6 rounded-2xl border border-white/5 text-center flex flex-col items-center">
                    <div className="w-12 h-12 rounded-xl bg-brand-orange/10 border border-brand-orange/30 flex items-center justify-center font-display font-bold text-brand-orange mb-4 text-lg">1</div>
                    <h4 className="font-display font-semibold text-white text-base">Isi Data Streaming</h4>
                    <p className="text-zinc-400 text-xs mt-2">Masukkan username Shopee Anda, link live streaming, jumlah views, dan durasi sesuai keperluan toko.</p>
                  </div>

                  <div className="glass-card p-6 rounded-2xl border border-white/5 text-center flex flex-col items-center">
                    <div className="w-12 h-12 rounded-xl bg-brand-orange/10 border border-brand-orange/30 flex items-center justify-center font-display font-bold text-brand-orange mb-4 text-lg">2</div>
                    <h4 className="font-display font-semibold text-white text-base">Pilih Cara Pembayaran</h4>
                    <p className="text-zinc-400 text-xs mt-2">Gunakan Saldo Booster akun Anda atau bayar instan manual via scan barcode QRIS yang aman & cepat.</p>
                  </div>

                  <div className="glass-card p-6 rounded-2xl border border-white/5 text-center flex flex-col items-center">
                    <div className="w-12 h-12 rounded-xl bg-brand-orange/10 border border-brand-orange/30 flex items-center justify-center font-display font-bold text-brand-orange mb-4 text-lg">3</div>
                    <h4 className="font-display font-semibold text-white text-base">Views Langsung Naik!</h4>
                    <p className="text-zinc-400 text-xs mt-2">Server cerdas kami akan langsung mendeteksi live Anda dan mengalirkan penonton stabil dalam 1-3 menit.</p>
                  </div>
                </div>
              </div>

              {/* Why Choose Us features */}
              <div className="glass-card p-8 rounded-3xl border border-brand-orange/10 grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                <div className="space-y-4">
                  <h3 className="font-display font-bold text-2xl sm:text-3xl text-white">Kenapa Harus <span className="text-brand-orange text-neon">Shopee Live Booster</span>?</h3>
                  <p className="text-zinc-400 text-sm leading-relaxed">
                    Kami mengoperasikan jaringan server cloud premium khusus untuk optimasi traffic. Keamanan, kecepatan, dan kenyamanan pelanggan adalah fokus utama kami untuk mensupport bisnis UMKM dan e-commerce di Indonesia.
                  </p>
                  <ul className="space-y-3 text-xs text-zinc-300">
                    <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-brand-orange shrink-0" /> Server Premium dengan Koneksi Resilient</li>
                    <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-brand-orange shrink-0" /> Multi-Payment Gateway & QRIS Manual Aman</li>
                    <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-brand-orange shrink-0" /> Sistem Potongan Harga Eksklusif Member VIP</li>
                    <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-brand-orange shrink-0" /> Saldo Afiliasi Komisi Referral Nyata Rp10.000 / user</li>
                  </ul>
                </div>
                
                {/* Promo badge box */}
                <div className="p-6 border border-brand-orange/20 rounded-2xl bg-brand-orange/5 flex flex-col gap-4 text-center items-center justify-center">
                  <Award className="w-12 h-12 text-brand-orange animate-bounce" />
                  <h4 className="font-display font-bold text-xl text-white">Diskon Hingga 90% Untuk VIP</h4>
                  <p className="text-zinc-400 text-xs leading-relaxed max-w-xs">
                    Upgrade status akun Anda ke Silver, Gold, atau Platinum untuk menikmati potongan diskon luar biasa pada setiap order views!
                  </p>
                  <button 
                    onClick={() => {
                      if (!token) setActivePage("login");
                      else {
                        setActivePage("dashboard");
                      }
                    }}
                    className="px-5 py-2.5 bg-brand-orange text-white text-xs font-semibold rounded-xl transition hover:opacity-90 btn-neon"
                  >
                    Daftar VIP Sekarang
                  </button>
                </div>
              </div>
            </div>
          )
        )}

        {/* ==================================== */}
        {/* VIEW 2: LAYANAN & DAFTAR HARGA */}
        {/* ==================================== */}
        {activePage === "layanan" && (
          <div className="space-y-12">
            <div className="text-center max-w-2xl mx-auto">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-brand-orange/10 border border-brand-orange/30 rounded-full text-[10px] font-bold text-brand-orange uppercase tracking-wider mb-4">
                <Sliders className="w-3 h-3" /> Transparansi Harga & Layanan
              </div>
              <h2 className="font-display font-bold text-4xl text-white tracking-tight">Daftar Paket Booster <span className="text-brand-orange">Terbaru 2026</span></h2>
              <p className="text-zinc-400 text-sm mt-3 leading-relaxed">
                Pilih paket yang sesuai dengan kebutuhan skala bisnis Anda. Semakin besar paket yang Anda ambil, semakin hemat biaya per penontonnya.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
              {settings.pricing.map((tier, index) => (
                <div key={index} className={`glass-card p-6 rounded-[2rem] border relative flex flex-col justify-between hover:shadow-2xl transition-all duration-500 overflow-hidden ${index === 2 ? "border-brand-orange/50 bg-brand-orange/5 scale-105 z-10 shadow-brand-orange/5" : "border-zinc-800 hover:border-zinc-700 bg-zinc-950/40"}`}>
                  {index === 2 && (
                    <div className="absolute top-0 right-0 px-4 py-1.5 bg-brand-orange text-white text-[8px] font-black uppercase tracking-tighter rounded-bl-2xl">Best Value</div>
                  )}
                  <div>
                    <div className={`w-10 h-10 rounded-2xl flex items-center justify-center mb-6 shadow-lg ${index === 2 ? "bg-brand-orange text-white" : "bg-zinc-800 text-zinc-400"}`}>
                      {index === 0 ? <Zap className="w-5 h-5" /> : index === 1 ? <Tv className="w-5 h-5" /> : index === 2 ? <Flame className="w-5 h-5" /> : index === 3 ? <Users className="w-5 h-5" /> : <Award className="w-5 h-5" />}
                    </div>
                    <h3 className="font-display font-black text-white text-xl tracking-tighter leading-none mb-1">
                      {tier.minViews >= 1000 ? `${tier.minViews / 1000}K` : tier.minViews} <span className="text-xs font-medium text-zinc-500 block">VIEWERS</span>
                    </h3>
                    
                    <div className="h-px w-full bg-zinc-800 my-4" />
                    
                    <div className="space-y-3 mb-8">
                      <div className="flex items-center gap-2">
                        <CheckCircle className="w-3 h-3 text-brand-orange" />
                        <span className="text-[10px] text-zinc-300 font-medium">Server High Speed</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <CheckCircle className="w-3 h-3 text-brand-orange" />
                        <span className="text-[10px] text-zinc-300 font-medium">Retensi Penonton Stabil</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <CheckCircle className="w-3 h-3 text-brand-orange" />
                        <span className="text-[10px] text-zinc-300 font-medium">Auto-Detection Live</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-zinc-900 mt-auto">
                    <span className="text-[10px] text-zinc-500 uppercase font-black tracking-widest block mb-1">Harga Mulai</span>
                    <h2 className="text-2xl font-display font-black text-white italic">
                      Rp{tier.pricePerView.toLocaleString("id-ID")}
                    </h2>
                    <button 
                      onClick={() => {
                        setOrderViews(tier.minViews);
                        handleNav("order");
                      }}
                      className="w-full mt-4 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 hover:bg-brand-orange hover:border-brand-orange text-white text-[10px] font-black uppercase tracking-widest transition-all active:scale-95"
                    >
                      Pilih Paket
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* VIP Tiers discount highlights */}
            <div className="glass-card p-10 rounded-[3rem] border border-brand-orange/20 mt-12 text-center max-w-3xl mx-auto bg-brand-orange/5 relative overflow-hidden">
              <div className="absolute -left-10 -top-10 w-40 h-40 bg-brand-orange/10 rounded-full blur-3xl"></div>
              <Award className="w-12 h-12 text-brand-orange mx-auto mb-4 relative z-10" />
              <h4 className="font-display font-black text-3xl text-white tracking-tighter uppercase italic relative z-10">Sistem Membership VIP</h4>
              <p className="text-zinc-400 text-sm mt-3 leading-relaxed relative z-10 max-w-xl mx-auto">
                Butuh views dalam frekuensi tinggi? Klaim diskon permanen hingga <span className="text-white font-bold">90% (Platinum)</span> dengan menjadi member VIP kami. Hemat jutaan rupiah setiap bulannya!
              </p>
              <button 
                onClick={() => setActivePage("vip")}
                className="mt-6 px-8 py-3 bg-brand-orange text-white text-xs font-black uppercase tracking-widest rounded-2xl hover:brightness-110 transition-all relative z-10"
              >
                Cek Membership VIP
              </button>
            </div>
          </div>
        )}

        {/* ==================================== */}
        {/* VIEW 3: FORM ORDER VIEWS (CHECKOUT) */}
        {/* ==================================== */}
        {activePage === "order" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Form Section */}
            <div className="lg:col-span-7 space-y-6">
              <div className="glass-card p-6 rounded-2xl border border-brand-orange/15">
                <h3 className="font-display font-semibold text-xl text-white flex items-center gap-2">
                  <ShoppingCart className="w-5 h-5 text-brand-orange" /> Buat Pesanan Baru Shopee Live
                </h3>
                <p className="text-zinc-400 text-xs mt-1">Masukkan rincian live stream toko Shopee Anda dengan benar.</p>
                
                <form onSubmit={handleCreateOrderSubmit} className="space-y-4 mt-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-zinc-300 text-xs font-semibold mb-1.5">Username Shopee Seller</label>
                      <input 
                        type="text" 
                        placeholder="Contoh: akuntoko_official"
                        value={orderShopeeUsername}
                        onChange={(e) => setOrderShopeeUsername(e.target.value)}
                        className="w-full glass-input px-3 py-2.5 rounded-xl text-white text-xs"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-zinc-300 text-xs font-semibold mb-1.5">Link Shopee Live Stream</label>
                      <input 
                        type="url" 
                        placeholder="https://live.shopee.co.id/share?v=..."
                        value={orderLiveLink}
                        onChange={(e) => setOrderLiveLink(e.target.value)}
                        className={`w-full glass-input px-3 py-2.5 rounded-xl text-white text-xs transition-all ${isLinkValid === true ? "border-emerald-500/50" : isLinkValid === false ? "border-red-500/50" : ""}`}
                        required
                      />
                      <AnimatePresence>
                        {orderLiveLink && (
                          <motion.div 
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="overflow-hidden"
                          >
                            <div className="mt-2 p-3 rounded-xl bg-white/5 border border-white/10 flex flex-col gap-2">
                              <div className="flex items-center justify-between">
                                <span className={`text-[10px] font-bold ${isLinkValid ? "text-emerald-400" : "text-amber-400"}`}>
                                  {linkMessage}
                                </span>
                                {isLinkValid && (
                                  <button 
                                    type="button"
                                    onClick={() => window.open(orderLiveLink, "_blank")}
                                    className="text-[10px] bg-brand-orange/20 hover:bg-brand-orange text-brand-orange hover:text-white px-2 py-1 rounded-lg transition-all font-bold flex items-center gap-1"
                                  >
                                    <Play className="w-2.5 h-2.5" /> Preview Live
                                  </button>
                                )}
                              </div>
                              {isLinkValid && (
                                <div className="p-2 bg-zinc-950/50 rounded-lg border border-white/5 flex items-center gap-3">
                                  <div className="w-10 h-10 rounded bg-zinc-800 flex items-center justify-center shrink-0">
                                    <Tv className="w-5 h-5 text-brand-orange" />
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <p className="text-[10px] text-white font-bold truncate">Live Stream Preview</p>
                                    <p className="text-[8px] text-zinc-500 truncate">{orderLiveLink}</p>
                                  </div>
                                </div>
                              )}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-zinc-300 text-xs font-semibold mb-3 flex items-center gap-2">
                        <Users className="w-3.5 h-3.5 text-brand-orange" /> Pilih Paket Views
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {settings.pricing.map((tier) => (
                          <button
                            key={tier.minViews}
                            type="button"
                            onClick={() => setOrderViews(tier.minViews)}
                            className={`p-4 rounded-2xl border text-left transition-all relative flex flex-col gap-1 overflow-hidden group ${orderViews === tier.minViews ? "border-brand-orange bg-brand-orange/10 shadow-lg shadow-brand-orange/5" : "border-zinc-800 hover:border-zinc-700 bg-zinc-950/40"}`}
                          >
                            {orderViews === tier.minViews && (
                              <div className="absolute top-0 right-0 p-1.5 bg-brand-orange text-[8px] font-black text-white rounded-bl-lg uppercase tracking-tighter">Terpilih</div>
                            )}
                            <div className="flex justify-between items-center">
                              <span className={`text-[13px] font-black uppercase tracking-tight ${orderViews === tier.minViews ? "text-brand-orange" : "text-zinc-100"}`}>
                                {tier.minViews >= 1000 ? `${tier.minViews / 1000}K` : tier.minViews} Viewers
                              </span>
                              <div className={`p-1.5 rounded-lg ${orderViews === tier.minViews ? "bg-brand-orange/20" : "bg-zinc-800"}`}>
                                <Users className={`w-3 h-3 ${orderViews === tier.minViews ? "text-brand-orange" : "text-zinc-500"}`} />
                              </div>
                            </div>
                            <div className="flex items-baseline gap-1">
                              <span className="text-[10px] text-zinc-500">Mulai</span>
                              <span className={`text-sm font-mono font-bold ${orderViews === tier.minViews ? "text-white" : "text-zinc-400"}`}>
                                Rp{tier.pricePerView.toLocaleString("id-ID")}
                              </span>
                            </div>
                            <div className="text-[9px] text-zinc-500 font-medium">Server Cloud Premium</div>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-zinc-300 text-xs font-semibold mb-3 flex items-center gap-2">
                        <Clock className="w-3.5 h-3.5 text-brand-orange" /> Pilih Durasi
                      </label>
                      <div className="grid grid-cols-1 gap-2">
                        {(settings.durationPricing || []).map((dp) => (
                          <button
                            key={dp.minutes}
                            type="button"
                            onClick={() => setOrderDuration(dp.minutes)}
                            className={`p-3 rounded-xl border text-left transition-all flex justify-between items-center ${orderDuration === dp.minutes ? "border-brand-orange bg-brand-orange/10 shadow-[0_0_15px_-5px_rgba(255,87,34,0.4)]" : "border-zinc-800 hover:border-zinc-700 bg-zinc-900/20"}`}
                          >
                            <span className={`text-xs font-bold ${orderDuration === dp.minutes ? "text-brand-orange" : "text-white"}`}>
                              {dp.minutes >= 1440 ? `${dp.minutes / 1440} Hari` : dp.minutes >= 60 ? `${dp.minutes / 60} Jam` : `${dp.minutes} Menit`}
                            </span>
                            <span className="text-[10px] font-mono text-zinc-400">
                              +{dp.price.toLocaleString("id-ID")}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-zinc-300 text-xs font-semibold mb-1.5">Catatan Tambahan untuk Admin (Opsional)</label>
                    <textarea 
                      placeholder="Contoh: Tolak penonton bertahap, kirim instan"
                      value={orderNotes}
                      onChange={(e) => setOrderNotes(e.target.value)}
                      className="w-full glass-input px-3 py-2 rounded-xl text-white text-xs min-h-[60px]"
                    />
                  </div>

                  {/* Promo Voucher */}
                  <div>
                    <label className="block text-zinc-300 text-xs font-semibold mb-1.5">Masukkan Kode Voucher Promo (Opsional)</label>
                    <div className="flex gap-2">
                      <input 
                        type="text" 
                        placeholder="Contoh: BOOSTERBARU"
                        value={orderVoucherCode}
                        onChange={(e) => setOrderVoucherCode(e.target.value)}
                        className="flex-1 glass-input px-3 py-2 rounded-xl text-white text-xs uppercase"
                      />
                    </div>
                  </div>

                  {/* Payment Method Selector */}
                  <div className="border-t border-zinc-900 pt-4">
                    <label className="block text-zinc-300 text-xs font-semibold mb-2">Metode Pembayaran</label>
                    <div className="grid grid-cols-2 gap-4">
                      <button
                        type="button"
                        onClick={() => setOrderPaymentMethod("saldo")}
                        className={`p-4 border rounded-xl text-left transition flex items-center gap-3 ${orderPaymentMethod === "saldo" ? "border-brand-orange bg-brand-orange/5" : "border-zinc-800 hover:bg-white/5"}`}
                      >
                        <div className="w-8 h-8 rounded-lg bg-brand-orange/10 flex items-center justify-center shrink-0">
                          <CreditCard className="w-4 h-4 text-brand-orange" />
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-white">Saldo Booster</p>
                          <p className="text-[10px] text-zinc-400 mt-0.5">Potong langsung saldo akun</p>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setOrderPaymentMethod("qris")}
                        className={`p-4 border rounded-xl text-left transition flex items-center gap-3 ${orderPaymentMethod === "qris" ? "border-brand-orange bg-brand-orange/5" : "border-zinc-800 hover:bg-white/5"}`}
                      >
                        <div className="w-8 h-8 rounded-lg bg-brand-orange/10 flex items-center justify-center shrink-0">
                          <CheckCircle className="w-4 h-4 text-brand-orange" />
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-white">QRIS Manual</p>
                          <p className="text-[10px] text-zinc-400 mt-0.5">Upload bukti transfer</p>
                        </div>
                      </button>
                    </div>
                  </div>

                  {/* Direct Manual QRIS attachment fields if selected */}
                  {orderPaymentMethod === "qris" && (
                    <div className="p-4 border border-zinc-800 rounded-xl bg-zinc-950/60 space-y-4">
                      {settings.qrisList && settings.qrisList.filter(q => q.isActive).length > 1 && (
                        <div className="mb-4">
                          <label className="block text-zinc-400 text-xxs font-semibold mb-1.5 uppercase tracking-wider">Pilih Metode QRIS</label>
                          <select 
                            value={selectedQrisId}
                            onChange={(e) => setSelectedQrisId(e.target.value)}
                            className="w-full glass-input px-3 py-2 rounded-xl text-white text-xs border-zinc-800"
                          >
                            {settings.qrisList.filter(q => q.isActive).map(q => (
                              <option key={q.id} value={q.id}>{q.name}</option>
                            ))}
                          </select>
                        </div>
                      )}

                      <div className="text-center">
                        <p className="text-brand-orange text-xxs font-bold uppercase tracking-wider mb-2">
                          {settings.qrisList.find(q => q.id === selectedQrisId)?.name || "Silakan Scan Barcode QRIS Untuk Membayar"}
                        </p>
                        {settings.qrisList.find(q => q.id === selectedQrisId)?.qrCodeUrl ? (
                          <img 
                            src={settings.qrisList.find(q => q.id === selectedQrisId)?.qrCodeUrl} 
                            alt="Checkout QRIS" 
                            referrerPolicy="no-referrer"
                            className="w-44 h-44 object-contain mx-auto rounded-xl bg-white p-2 mb-3 border border-white/10 shadow-lg" 
                          />
                        ) : (
                          <div className="w-40 h-40 mx-auto bg-zinc-900 flex items-center justify-center rounded-xl border border-dashed border-zinc-800 mb-3 text-zinc-600">
                            <CreditCard className="w-8 h-8" />
                          </div>
                        )}
                        <p className="text-zinc-400 text-xxs max-w-sm mx-auto mb-4 italic text-balance">
                          Kirim tepat sesuai nominal tagihan yang tertera di rincian invoice di sebelah kanan.
                        </p>

                        <a 
                          href={`https://wa.me/${settings.whatsappNumber.replace(/^0/, '62')}?text=Halo%20Admin,%20saya%20ingin%20kirim%20bukti%20transfer%20order%20booster%20Shopee%20Live.%20ID%20User:%20${user?.id.slice(0,8)}...%20Total:%20Rp${priceInvoice?.finalTotal.toLocaleString("id-ID")}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-6 py-2 bg-[#25D366] hover:bg-[#128C7E] text-white font-bold rounded-full transition-all shadow-lg hover:shadow-emerald-500/20 text-xs mb-4"
                        >
                          <MessageSquare className="w-4 h-4" />
                          Hubungi Admin (WA)
                        </a>
                      </div>

                      <div>
                        <label className="block text-zinc-300 text-xxs font-semibold mb-1">Atau Unggah Bukti Transfer Disini (Web)</label>
                        <input 
                          type="file"
                          accept="image/*"
                          onChange={handleCheckoutProofFile}
                          className="w-full text-xs text-zinc-400"
                          required
                        />
                        {checkoutProofBase64 && (
                          <div className="mt-2 text-center">
                            <img src={checkoutProofBase64} alt="Proof" className="max-h-24 mx-auto object-contain rounded" />
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  <button 
                    type="submit"
                    className="w-full py-3 bg-brand-orange text-white text-sm font-semibold rounded-xl transition btn-neon"
                  >
                    Proses Konfirmasi Order Views 🚀
                  </button>
                </form>
              </div>
            </div>

            {/* Price invoice Calculation Side panel */}
            <div className="lg:col-span-5">
              <div className="glass-card p-6 rounded-2xl border border-brand-orange/20 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-10">
                  <ShoppingCart className="w-24 h-24 text-brand-orange" />
                </div>

                <h3 className="font-display font-semibold text-lg text-white mb-4">Rincian Pembayaran (Invoice)</h3>
                
                <AnimatePresence mode="wait">
                  {priceInvoice ? (
                    <motion.div 
                      key="invoice-content"
                      initial={{ x: 20, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      exit={{ x: -20, opacity: 0 }}
                      transition={{ duration: 0.3, ease: "easeOut" }}
                      className="space-y-4 text-xs"
                    >
                      <div className="flex justify-between border-b border-zinc-900 pb-2">
                        <span className="text-zinc-400">Username Shopee</span>
                        <strong className="text-white">@{orderShopeeUsername || "-"}</strong>
                      </div>

                      <div className="flex justify-between border-b border-zinc-900 pb-2">
                        <span className="text-zinc-400">Paket Views</span>
                        <strong className="text-white font-mono">{orderViews.toLocaleString()} Viewers</strong>
                      </div>

                      <div className="flex justify-between border-b border-zinc-900 pb-2">
                        <span className="text-zinc-400">Durasi</span>
                        <strong className="text-white">{orderDuration >= 1440 ? `${orderDuration / 1440} Hari` : orderDuration >= 60 ? `${orderDuration / 60} Jam` : `${orderDuration} Menit`}</strong>
                      </div>

                      <div className="flex justify-between border-b border-zinc-900 pb-2">
                        <span className="text-zinc-400">Harga Paket Views</span>
                        <strong className="text-white font-mono">Rp{(priceInvoice as any).viewPrice?.toLocaleString("id-ID") || priceInvoice.pricePerView.toLocaleString("id-ID")}</strong>
                      </div>

                      <div className="flex justify-between border-b border-zinc-900 pb-2">
                        <span className="text-zinc-400">Harga Durasi</span>
                        <strong className="text-white font-mono">Rp{((priceInvoice as any).durationPrice || 0).toLocaleString("id-ID")}</strong>
                      </div>

                      {user && user.vipMember.type !== "Regular" && (
                        <div className="flex justify-between border-b border-zinc-900 pb-2 text-emerald-400 font-semibold">
                          <span>Diskon Member VIP ({user.vipMember.type})</span>
                          <strong className="font-mono">-Rp{priceInvoice.vipDiscountNominal.toLocaleString("id-ID")}</strong>
                        </div>
                      )}

                      {orderVoucherCode && priceInvoice.voucherDiscountNominal > 0 && (
                        <div className="flex justify-between border-b border-zinc-900 pb-2 text-emerald-400 font-semibold">
                          <span>Diskon Voucher ({orderVoucherCode.toUpperCase()})</span>
                          <strong className="font-mono">-Rp{priceInvoice.voucherDiscountNominal.toLocaleString("id-ID")}</strong>
                        </div>
                      )}

                      <div className="flex justify-between border-b border-zinc-900 pb-2 font-bold text-zinc-300">
                        <span>Subtotal</span>
                        <strong className="font-mono">Rp{(priceInvoice.finalTotal - priceInvoice.adminFee).toLocaleString("id-ID")}</strong>
                      </div>

                      {priceInvoice.adminFee > 0 && (
                        <div className="flex justify-between border-b border-zinc-900 pb-2">
                          <span className="text-zinc-400">Biaya Admin</span>
                          <strong className="text-white font-mono">Rp{priceInvoice.adminFee.toLocaleString("id-ID")}</strong>
                        </div>
                      )}

                      <div className="flex justify-between items-center pt-3 text-sm">
                        <span className="text-white font-bold">Total Pembayaran:</span>
                        <h2 className="font-display font-bold text-2xl text-brand-orange text-neon font-mono">
                          Rp{priceInvoice.finalTotal.toLocaleString("id-ID")}
                        </h2>
                      </div>

                      <div className="p-3 bg-white/3 border border-white/5 rounded-xl text-xxs text-zinc-400 leading-relaxed mt-4">
                        {user ? (
                          <p>Saldo Anda Saat Ini: <strong className="text-white font-mono">Rp{user.balance.toLocaleString()}</strong>. {user.balance < priceInvoice.finalTotal && <span className="text-red-400">Saldo Anda kurang. Silakan Top Up di dashboard atau gunakan opsi QRIS manual.</span>}</p>
                        ) : (
                          <p className="text-amber-400">⚠️ Anda belum login. Silakan mendaftar atau masuk terlebih dahulu untuk menyelesaikan order.</p>
                        )}
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="invoice-placeholder"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="py-12 text-center"
                    >
                      <Loader2 className="w-6 h-6 text-brand-orange animate-spin mx-auto mb-2 opacity-50" />
                      <p className="text-zinc-500 text-xs italic">Menghitung rincian harga...</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        )}

        {/* ==================================== */}
        {/* VIEW 4: FAQ SECTION */}
        {/* ==================================== */}
        {activePage === "faq" && (
          <div className="space-y-8 max-w-3xl mx-auto">
            <div className="text-center">
              <h2 className="font-display font-bold text-3xl text-white">Pertanyaan Sering Diajukan (FAQ)</h2>
              <p className="text-zinc-400 text-sm mt-1">Jawaban cepat seputar cara kerja, kehandalan, dan keamanan server booster.</p>
            </div>

            <div className="space-y-4">
              {settings.faq.map((fq, index) => (
                <div key={index} className="p-5 border border-zinc-800 bg-zinc-900/20 rounded-xl">
                  <h4 className="font-display font-semibold text-white text-base flex items-center gap-2">
                    <HelpCircle className="w-5 h-5 text-brand-orange shrink-0" />
                    {fq.question}
                  </h4>
                  <p className="text-zinc-400 text-xs mt-3 leading-relaxed pl-7">
                    {fq.answer}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ==================================== */}
        {/* VIEW 5: BANTUAN & KONTAK */}
        {/* ==================================== */}
        {activePage === "bantuan" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            <div className="glass-card p-6 rounded-2xl border border-brand-orange/15 space-y-6">
              <h3 className="font-display font-semibold text-xl text-white">Saluran Bantuan Pelanggan</h3>
              <p className="text-zinc-400 text-xs leading-relaxed">
                Butuh bantuan khusus terkait integrasi toko Shopee Anda, kegagalan transaksi, atau promo kemitraan agensi? Jangan ragu menghubungi admin resmi kami.
              </p>

              <div className="space-y-4">
                <a 
                  href={`https://wa.me/${settings.whatsappNumber}`}
                  target="_blank"
                  className="p-4 border border-emerald-500/20 bg-emerald-500/5 hover:bg-emerald-500/10 rounded-xl flex items-center gap-4 transition text-left block"
                  rel="noreferrer"
                >
                  <div className="w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center shrink-0">
                    <Phone className="w-5 h-5 text-emerald-400" />
                  </div>
                  <div>
                    <h5 className="font-semibold text-white">Hubungi WhatsApp Admin</h5>
                    <p className="text-xxs text-emerald-400 font-mono">+{settings.whatsappNumber}</p>
                  </div>
                </a>

                <a 
                  href={`mailto:${settings.contactEmail}`}
                  className="p-4 border border-blue-500/20 bg-blue-500/5 hover:bg-blue-500/10 rounded-xl flex items-center gap-4 transition text-left block"
                >
                  <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center shrink-0">
                    <Mail className="w-5 h-5 text-blue-400" />
                  </div>
                  <div>
                    <h5 className="font-semibold text-white">Email Layanan Resmi</h5>
                    <p className="text-xxs text-zinc-500">{settings.contactEmail}</p>
                  </div>
                </a>
              </div>
            </div>

            {/* Quick interactive Support email/WA form */}
            <div className="glass-card p-6 rounded-2xl border border-brand-orange/15">
              <h3 className="font-display font-semibold text-lg text-white mb-4">Kirim Pesan Instan</h3>
              <form onSubmit={(e) => {
                e.preventDefault();
                alert("Pesan Anda telah dikirim! Kami akan menghubungi Anda via WhatsApp secepatnya.");
              }} className="space-y-4">
                <div>
                  <label className="block text-zinc-300 text-xs font-semibold mb-1">Nama Anda</label>
                  <input type="text" className="w-full glass-input px-3 py-2 rounded-xl text-white text-xs" required />
                </div>
                <div>
                  <label className="block text-zinc-300 text-xs font-semibold mb-1">Nomor WhatsApp Aktif</label>
                  <input type="text" className="w-full glass-input px-3 py-2 rounded-xl text-white text-xs" required />
                </div>
                <div>
                  <label className="block text-zinc-300 text-xs font-semibold mb-1">Pesan / Kendala</label>
                  <textarea className="w-full glass-input px-3 py-2 rounded-xl text-white text-xs min-h-[80px]" required />
                </div>
                <button type="submit" className="w-full py-2.5 bg-brand-orange hover:bg-brand-orange-glow text-white font-semibold text-xs rounded-xl transition btn-neon">
                  Kirim Pesan Sekarang
                </button>
              </form>
            </div>
          </div>
        )}

        {/* ==================================== */}
        {/* VIEW 6: LOGIN CREDENTIALS PAGE */}
        {/* ==================================== */}
        {activePage === "login" && (
          <div className="max-w-md mx-auto glass-card p-8 rounded-3xl border border-brand-orange/20 my-12">
            <div className="text-center mb-8">
              <div className="w-16 h-16 rounded-2xl bg-brand-orange/10 border border-brand-orange/30 flex items-center justify-center mx-auto mb-4">
                <UserIcon className="w-8 h-8 text-brand-orange" />
              </div>
              <h3 className="font-display font-bold text-2xl text-white">Masuk Panel Booster</h3>
              <p className="text-zinc-500 text-xs mt-2">Gunakan akun Anda untuk akses aman.</p>
            </div>

            <form onSubmit={handleManualLogin} className="space-y-4 mb-6">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest px-1">Username</label>
                <div className="relative">
                  <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                  <input 
                    type="text" 
                    value={authUsername}
                    onChange={(e) => setAuthUsername(e.target.value)}
                    placeholder="Masukkan username"
                    required
                    className="w-full bg-zinc-900/50 border border-white/5 rounded-xl py-3.5 pl-11 pr-4 text-sm focus:outline-none focus:border-brand-orange/50 transition"
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest px-1">Password</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                  <input 
                    type="password" 
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    minLength={6}
                    maxLength={8}
                    className="w-full bg-zinc-900/50 border border-white/5 rounded-xl py-3.5 pl-11 pr-4 text-sm focus:outline-none focus:border-brand-orange/50 transition"
                  />
                </div>
              </div>
              <button 
                type="submit"
                disabled={globalLoading || isFetchingUser}
                className="w-full py-4 bg-brand-orange hover:brightness-110 text-white font-bold text-sm rounded-2xl transition shadow-xl shadow-brand-orange/20 disabled:opacity-50 btn-neon"
              >
                {globalLoading || isFetchingUser ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : "Masuk Sekarang"}
              </button>
            </form>

            <div className="mt-8 pt-6 border-t border-white/5 text-center">
              <p className="text-zinc-500 text-xs">
                Belum punya akun? <button onClick={() => setActivePage("register")} className="text-brand-orange font-bold hover:underline">Daftar Sekarang</button>
              </p>
            </div>
          </div>
        )}

        {activePage === "register" && (
          <div className="max-w-md mx-auto glass-card p-8 rounded-3xl border border-brand-orange/20 my-12">
            <div className="text-center mb-8">
              <div className="w-16 h-16 rounded-2xl bg-brand-orange/10 border border-brand-orange/30 flex items-center justify-center mx-auto mb-4">
                <Plus className="w-8 h-8 text-brand-orange" />
              </div>
              <h3 className="font-display font-bold text-2xl text-white">Daftar Akun Baru</h3>
              <p className="text-zinc-500 text-xs mt-2 mb-4">Gabung Shopee Live Booster secara gratis!</p>
              {authRefCode && (
                <div className="px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-lg inline-block mb-4">
                  <p className="text-emerald-400 text-[10px] font-bold">✓ Referral Aktif: {authRefCode}</p>
                </div>
              )}
            </div>

            <form onSubmit={handleManualRegister} className="space-y-4 mb-6 text-left">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest px-1">Nama Lengkap / Username</label>
                <div className="relative">
                  <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                  <input 
                    type="text" 
                    value={authUsername}
                    onChange={(e) => setAuthUsername(e.target.value)}
                    placeholder="Masukkan nama Anda"
                    required
                    className="w-full bg-zinc-900/50 border border-white/5 rounded-xl py-3.5 pl-11 pr-4 text-sm focus:outline-none focus:border-brand-orange/50 transition"
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest px-1">Email</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                  <input 
                    type="email" 
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    placeholder="nama@email.com"
                    required
                    className="w-full bg-zinc-900/50 border border-white/5 rounded-xl py-3.5 pl-11 pr-4 text-sm focus:outline-none focus:border-brand-orange/50 transition"
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest px-1">WhatsApp</label>
                <div className="relative">
                  <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                  <input 
                    type="tel" 
                    value={authWhatsapp}
                    onChange={(e) => setAuthWhatsapp(e.target.value)}
                    placeholder="0812xxxxxx"
                    required
                    className="w-full bg-zinc-900/50 border border-white/5 rounded-xl py-3.5 pl-11 pr-4 text-sm focus:outline-none focus:border-brand-orange/50 transition"
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest px-1">Password</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                  <input 
                    type="password" 
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    placeholder="Buat password minimal 6 karakter"
                    required
                    minLength={6}
                    maxLength={8}
                    className="w-full bg-zinc-900/50 border border-white/5 rounded-xl py-3.5 pl-11 pr-4 text-sm focus:outline-none focus:border-brand-orange/50 transition"
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest px-1">Konfirmasi Password</label>
                <div className="relative">
                  <ShieldCheck className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                  <input 
                    type="password" 
                    value={authConfirmPassword}
                    onChange={(e) => setAuthConfirmPassword(e.target.value)}
                    placeholder="Ulangi password"
                    required
                    minLength={6}
                    maxLength={8}
                    className="w-full bg-zinc-900/50 border border-white/5 rounded-xl py-3.5 pl-11 pr-4 text-sm focus:outline-none focus:border-brand-orange/50 transition"
                  />
                </div>
              </div>
              <button 
                type="submit"
                disabled={globalLoading || isFetchingUser}
                className="w-full py-4 bg-brand-orange hover:brightness-110 text-white font-bold text-sm rounded-2xl transition shadow-xl shadow-brand-orange/20 disabled:opacity-50 btn-neon"
              >
                {globalLoading || isFetchingUser ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : "Daftar Akun Sekarang"}
              </button>
            </form>

            <div className="text-center mt-8 pt-6 border-t border-white/5">
              <p className="text-zinc-500 text-xs">
                Sudah punya akun? <button onClick={() => setActivePage("login")} className="text-brand-orange font-bold hover:underline">Masuk Disini</button>
              </p>
            </div>
          </div>
        )}







        {/* ==================================== */}
        {/* VIEW 8: USER & ADMIN WORKSPACE DASHBOARD */}
        {/* ==================================== */}
        {activePage === "dashboard" && (
          user ? (
            <div className="space-y-6">
              <div className="border-b border-zinc-900 pb-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                <div>
                  <h2 className="font-display font-bold text-2xl text-white">Dashboard Workspace</h2>
                  <p className="text-zinc-500 text-xs mt-0.5">Kelola aktivitas, data akun, saldo booster, dan status pesanan.</p>
                </div>

                <div className="flex gap-2 font-mono text-xs">
                  {user.role === "admin" && (
                    <span className="px-3 py-1 bg-red-500/10 border border-red-500/30 text-red-400 font-semibold rounded-lg">
                      🛡️ Administrator
                    </span>
                  )}
                  {user.vipMember.type !== "Regular" && (
                    <span className="px-3 py-1 bg-brand-orange/10 border border-brand-orange/30 text-brand-orange font-semibold rounded-lg animate-pulse">
                      ⭐ VIP Member: {user.vipMember.type}
                    </span>
                  )}
                </div>
              </div>

              {/* Switch view components between admin & user dashboard based on role */}
              {user.role === "admin" ? (
                <AdminDashboard 
                  user={user} 
                  token={token} 
                  settings={settings} 
                  onUpdateSettings={(updated) => setSettings(updated)} 
                />
              ) : (
                <UserDashboard 
                  user={user} 
                  token={token} 
                  settings={settings} 
                  onUpdateUser={(updatedUser) => setUser(updatedUser)} 
                  onLogout={handleLogout}
                  onNavigate={(page) => setActivePage(page)}
                  initialTab={initialDashboardTab || undefined}
                  hideSidebar={standaloneVIP}
                />
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-20">
              <Loader2 className="w-12 h-12 text-brand-orange animate-spin mb-4" />
              <p className="text-zinc-500 font-medium">Memuat profil Anda...</p>
            </div>
          )
        )}

      </main>

      {/* FOOTER SECTION */}
      <footer className="glass-panel border-t border-white/5 py-12 mt-16 shrink-0">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2 space-y-4">
            <h4 className="font-display font-bold text-lg text-white flex items-center gap-1.5">
              {settings.logoUrl ? (
                <div className="w-8 h-8 rounded-lg bg-white p-1 flex items-center justify-center overflow-hidden">
                  <img src={settings.logoUrl} alt="Footer Logo" className="w-full h-full object-contain" />
                </div>
              ) : (
                <Tv className="w-5 h-5 text-brand-orange" />
              )}
              {settings.websiteName}
            </h4>
            <p className="text-zinc-400 text-xs leading-relaxed max-w-sm">
              {settings.footerText || "Penyedia optimasi penonton Shopee Live streaming terbaik dan terpercaya di Indonesia."}
            </p>
          </div>

          <div className="space-y-4">
            <h5 className="font-display font-semibold text-white text-sm">Navigasi Link</h5>
            <ul className="space-y-2 text-xs text-zinc-400">
              <li><button onClick={() => setActivePage("home")} className="hover:text-brand-orange transition">Home</button></li>
              <li><button onClick={() => setActivePage("vip")} className="hover:text-brand-orange transition">Membership VIP</button></li>
              <li><button onClick={() => handleNav("layanan")} className="hover:text-brand-orange transition">Layanan & Harga</button></li>
              <li><button onClick={() => handleNav("order")} className="hover:text-brand-orange transition">Order Booster Views</button></li>
              <li><button onClick={() => setActivePage("faq")} className="hover:text-brand-orange transition">FAQ</button></li>
            </ul>
          </div>

          <div className="space-y-4">
            <h5 className="font-display font-semibold text-white text-sm">Hubungi Kontak</h5>
            <ul className="space-y-2 text-xs text-zinc-400 font-mono">
              <li className="flex items-center gap-1.5 text-zinc-300">📧 {settings.contactEmail}</li>
              <li className="flex items-center gap-1.5 text-zinc-300">📱 +{settings.whatsappNumber}</li>
            </ul>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-6 pt-8 mt-8 border-t border-zinc-900/60 text-center text-xs text-zinc-500">
          <p>{settings.copyright || "© 2026 Shopee Live Booster. All Rights Reserved."}</p>
        </div>
      </footer>
    </div>
  );
}
