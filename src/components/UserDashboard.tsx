import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  User as UserType, 
  Order, 
  TopUp, 
  Withdraw, 
  WebsiteSettings, 
  ReferralData, 
  Voucher 
} from "../types.ts";
import ActiveBoosterVisualizer from "./ActiveBoosterVisualizer";
import { 
  User, Wallet, Award, Users, CreditCard, Clock, CheckCircle, 
  AlertCircle, Copy, Share2, Upload, MessageSquare, Key, Settings, 
  ArrowRightLeft, BadgePercent, ShieldCheck, LogOut, HelpCircle, PhoneCall,
  Play, Layout, Zap
} from "lucide-react";

interface UserDashboardProps {
  user: UserType;
  token: string;
  settings: WebsiteSettings;
  onUpdateUser: (updatedUser: UserType) => void;
  onLogout: () => void;
  onNavigate: (page: string) => void;
  initialTab?: string;
  hideSidebar?: boolean;
}

export default function UserDashboard({ 
  user, 
  token, 
  settings, 
  onUpdateUser, 
  onLogout,
  onNavigate,
  initialTab,
  hideSidebar
}: UserDashboardProps) {
  const [activeSubTab, setActiveSubTab] = useState<string>(
    initialTab?.startsWith("vip_buy_") ? "vip" : 
    initialTab === "qris_topup" ? "dashboard" : 
    (initialTab || "dashboard")
  );

  useEffect(() => {
    if (initialTab) {
      if (initialTab.startsWith("vip_buy_")) {
        setActiveSubTab("vip");
        setTimeout(() => {
          setSelectedVipType(initialTab.replace("vip_buy_", "") as any);
          setShowVipModal(true);
        }, 100);
      } else if (initialTab === "qris_topup") {
        setActiveSubTab("dashboard");
        setTimeout(() => {
          const el = document.getElementById("qris-topup-card");
          if (el) {
            el.scrollIntoView({ behavior: "smooth", block: "center" });
            el.classList.add("ring-4", "ring-brand-orange/70", "scale-[1.02]", "shadow-brand-orange/30");
            setTimeout(() => {
              el.classList.remove("ring-4", "ring-brand-orange/70", "scale-[1.02]", "shadow-brand-orange/30");
            }, 3000);
          }
        }, 300);
      } else {
        setActiveSubTab(initialTab);
      }
    }
  }, [initialTab]);
  const [showSupportModal, setShowSupportModal] = useState<boolean>(false);
  const [orders, setOrders] = useState<Order[]>([]);
  const [topups, setTopups] = useState<TopUp[]>([]);
  const [withdraws, setWithdraws] = useState<Withdraw[]>([]);
  const [referralData, setReferralData] = useState<ReferralData | null>(null);
  const [vouchers, setVouchers] = useState<Voucher[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Profile Edit fields
  const [email, setEmail] = useState<string>(user.email);
  const [whatsapp, setWhatsapp] = useState<string>(user.whatsapp);
  const [oldPassword, setOldPassword] = useState<string>("");
  const [newPassword, setNewPassword] = useState<string>("");
  const [confirmPassword, setConfirmPassword] = useState<string>("");

  // Top Up fields
  const [topupAmount, setTopupAmount] = useState<string>("50000");
  const [topupProof, setTopupProof] = useState<string | null>(null);
  const [topupProofName, setTopupProofName] = useState<string>("");

  // Order payment proof fields
  const [proofOrderId, setProofOrderId] = useState<string>("");
  const [orderProof, setOrderProof] = useState<string | null>(null);
  const [orderProofName, setOrderProofName] = useState<string>("");

  // Withdraw fields
  const [withdrawAmount, setWithdrawAmount] = useState<string>("");
  const [bankName, setBankName] = useState<string>("");
  const [accountNumber, setAccountNumber] = useState<string>("");
  const [accountName, setAccountName] = useState<string>("");

  // VIP Request fields
  const [showVipModal, setShowVipModal] = useState<boolean>(false);
  const [selectedVipType, setSelectedVipType] = useState<"Silver" | "Gold" | "Platinum" | null>(null);
  const [vipProof, setVipProof] = useState<string | null>(null);
  const [vipProofName, setVipProofName] = useState<string>("");
  const [selectedDashboardQrisId, setSelectedDashboardQrisId] = useState<string>(settings.qrisList?.[0]?.id || "");

  

  const TableSkeleton = () => (
    <div className="space-y-4 animate-pulse w-full">
      <div className="flex justify-between items-center mb-6">
        <div className="w-48 h-8 bg-zinc-800/50 rounded-lg" />
        <div className="flex gap-2">
          <div className="w-32 h-8 bg-zinc-800/50 rounded-lg" />
        </div>
      </div>
      <div className="border border-zinc-800 bg-zinc-900/30 rounded-2xl overflow-hidden">
        <div className="h-12 bg-zinc-800/50 border-b border-zinc-800" />
        {[...Array(6)].map((_, i) => (
          <div key={i} className="h-16 bg-zinc-800/20 border-b border-zinc-800/50 flex items-center px-4 gap-4">
               <div className="flex-1 h-4 bg-zinc-700/50 rounded" />
               <div className="flex-1 h-4 bg-zinc-700/50 rounded" />
               <div className="flex-1 h-4 bg-zinc-700/50 rounded" />
               <div className="w-24 h-8 bg-zinc-700/50 rounded" />
          </div>
        ))}
      </div>
    </div>
  );
const DashboardSkeleton = () => (
    <div className="space-y-8 animate-pulse">
      <div className="h-64 bg-zinc-800/50 rounded-[2.5rem] border border-zinc-800" />
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="h-32 bg-zinc-800/30 rounded-[2rem] border border-zinc-800" />
        ))}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="h-32 bg-zinc-800/30 rounded-2xl border border-zinc-800" />
        ))}
      </div>
      <div className="h-48 bg-zinc-800/30 rounded-2xl border border-zinc-800" />
    </div>
  );

  useEffect(() => {
    fetchDashboardData();
  }, [activeSubTab]);

  // Real-time Order & Wallet balance tracking via SSE EventSource
  useEffect(() => {
    if (!token) return;

    let eventSource: EventSource | null = null;
    let reconnectTimeout: any = null;

    const connectSSE = () => {
      const url = `/api/orders/sse?token=${encodeURIComponent(token)}`;
      eventSource = new EventSource(url);

      eventSource.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          
          if (data.type === "order_update" && data.order) {
            const updatedOrder = data.order as Order;
            setOrders((prevOrders) => {
              const exists = prevOrders.some((o) => o.id === updatedOrder.id);
              if (exists) {
                return prevOrders.map((o) => (o.id === updatedOrder.id ? updatedOrder : o));
              } else {
                return [updatedOrder, ...prevOrders];
              }
            });
          } else if (data.type === "dashboard_refresh") {
            // Silently refresh wallet stats, top-ups, etc. without showing a spinner
            fetchDashboardData(true);
            setSuccess("Status akun Anda telah diperbarui (Saldo/Membership).");
          }
        } catch (err) {
          console.error("Gagal membaca update real-time via SSE:", err);
        }
      };

      eventSource.onerror = (err) => {
        console.warn("Koneksi real-time terputus. Mencoba menghubungkan kembali dalam 5 detik...");
        if (eventSource) {
          eventSource.close();
        }
        reconnectTimeout = setTimeout(() => {
          connectSSE();
        }, 5000);
      };
    };

    connectSSE();

    return () => {
      if (eventSource) eventSource.close();
      if (reconnectTimeout) clearTimeout(reconnectTimeout);
    };
  }, [token]);

  const fetchDashboardData = async (silent: boolean = false) => {
    if (!silent) {
      setLoading(true);
      setError(null);
    }
    try {
      // 1. Fetch User Stats
      const statsRes = await fetch("/api/user/dashboard", {
        headers: { "Authorization": `Bearer ${token}` }
      });
      const statsData = await statsRes.json();
      if (!statsRes.ok) throw new Error(statsData.error || "Gagal memuat statistik");
      setStats(statsData);

      // Refresh balance in parent state
      onUpdateUser({
        ...user,
        balance: statsData.balance,
        vipMember: {
          type: statsData.vipType,
          expiresAt: statsData.vipExpiresAt
        },
        referralBalance: statsData.referralBalance
      });

      // 2. Fetch specific tab data
      if (activeSubTab === "orders" || activeSubTab === "dashboard") {
        const res = await fetch("/api/orders/my-orders", {
          headers: { "Authorization": `Bearer ${token}` }
        });
        const data = await res.json();
        if (res.ok) setOrders(data);
      }

      if (activeSubTab === "topup" || activeSubTab === "dashboard") {
        const res = await fetch("/api/user/topups", {
          headers: { "Authorization": `Bearer ${token}` }
        });
        const data = await res.json();
        if (res.ok) setTopups(data);
      }

      if (activeSubTab === "withdraw") {
        const res = await fetch("/api/user/withdraws", {
          headers: { "Authorization": `Bearer ${token}` }
        });
        const data = await res.json();
        if (res.ok) setWithdraws(data);
      }

      if (activeSubTab === "referral") {
        const res = await fetch("/api/user/referrals", {
          headers: { "Authorization": `Bearer ${token}` }
        });
        const data = await res.json();
        if (res.ok) setReferralData(data);
      }

      // Fetch active vouchers for the view
      const settingsRes = await fetch("/api/settings");
      const settingsData = await settingsRes.json();
      if (settingsRes.ok) {
        // Vouchers are populated on server, let's fetch vouchers specifically
        const vchRes = await fetch("/api/admin/vouchers/manage", {
          headers: { "Authorization": `Bearer ${token}` }
        }).catch(() => null); // Fallback if regular user can't read admin API
        if (vchRes && vchRes.ok) {
          const vchData = await vchRes.json();
          setVouchers(vchData || []);
        } else {
          // Fallback static active vouchers
          setVouchers([
            { id: "v1", code: "BOOSTERBARU", discountType: "nominal", value: 15000, minOrder: 50000, usesCount: 0, maxUses: 100, isActive: true, expiresAt: new Date(Date.now() + 30*24*60*60*1000).toISOString() },
            { id: "v2", code: "SALE50", discountType: "percent", value: 10, minOrder: 30000, usesCount: 0, maxUses: 50, isActive: true, expiresAt: new Date(Date.now() + 15*24*60*60*1000).toISOString() }
          ]);
        }
      }

    } catch (err: any) {
      if (!silent) {
        setError(err.message || "Gagal mengambil data dari server");
      }
    } finally {
      if (!silent) {
        setLoading(false);
      }
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    try {
      const res = await fetch("/api/user/profile/update", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ email, whatsapp })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal memperbarui profil");

      setSuccess("Profil berhasil diperbarui!");
      onUpdateUser({ ...user, email, whatsapp });
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (newPassword !== confirmPassword) {
      setError("Konfirmasi password baru tidak cocok.");
      return;
    }

    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ oldPassword, newPassword })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal memperbarui password");

      setSuccess("Password berhasil diperbarui!");
      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: "topup" | "order" | "vip") => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      setError("Ukuran gambar melebihi batas maksimal 10MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (type === "topup") {
        setTopupProof(reader.result as string);
        setTopupProofName(file.name);
      } else if (type === "vip") {
        setVipProof(reader.result as string);
        setVipProofName(file.name);
      } else {
        setOrderProof(reader.result as string);
        setOrderProofName(file.name);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleTopUpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      const res = await fetch("/api/user/topup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          amount: topupAmount,
          paymentProofBase64: topupProof,
          filename: topupProofName
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal memproses top up");

      setSuccess("Permintaan Top Up berhasil dibuat! Mohon lakukan konfirmasi WhatsApp.");
      setTopupProof(null);
      setTopupProofName("");
      setActiveSubTab("dashboard");

      // Open WhatsApp automatically
      if (data.whatsappUrl) {
        window.open(data.whatsappUrl, "_blank");
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleOrderProofSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      const res = await fetch("/api/orders/submit-proof", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          orderId: proofOrderId,
          paymentProofBase64: orderProof,
          filename: orderProofName
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal mengirim bukti pembayaran");

      setSuccess("Bukti pembayaran berhasil dikirim! Menunggu verifikasi admin.");
      setOrderProof(null);
      setOrderProofName("");
      setProofOrderId("");
      fetchDashboardData();

      // Open WhatsApp automatically
      if (data.whatsappUrl) {
        window.open(data.whatsappUrl, "_blank");
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleBuyVip = (vipType: "Silver" | "Gold" | "Platinum") => {
    setSelectedVipType(vipType);
    setVipProof(null);
    setVipProofName("");
    setShowVipModal(true);
  };

  const handleVipRequestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedVipType || !vipProof) {
      setError("Silakan pilih paket VIP dan unggah bukti transfer.");
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const res = await fetch("/api/user/request-vip", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          vipType: selectedVipType,
          proofBase64: vipProof
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal mengajukan permintaan VIP");

      setSuccess("Permintaan VIP Anda telah dikirim! Menunggu konfirmasi admin.");
      setShowVipModal(false);
      setVipProof(null);
      setVipProofName("");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleWithdrawSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const amount = parseInt(withdrawAmount);
    if (isNaN(amount) || amount < settings.minWithdraw) {
      setError(`Minimal withdraw komisi adalah Rp${settings.minWithdraw.toLocaleString("id-ID")}.`);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/user/withdraw", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          amount: withdrawAmount,
          bankName,
          accountNumber,
          accountName
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal mengajukan withdraw");

      setSuccess("Pengajuan withdraw komisi Anda berhasil dikirim! Menunggu persetujuan admin.");
      setWithdrawAmount("");
      setBankName("");
      setAccountNumber("");
      setAccountName("");
      fetchDashboardData();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert("Berhasil disalin!");
  };

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case "Menunggu Pembayaran": return "bg-amber-500/10 text-amber-500 border border-amber-500/20";
      case "Pembayaran Berhasil": return "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20";
      case "Menunggu Diproses": return "bg-blue-500/10 text-blue-500 border border-blue-500/20";
      case "Sedang Diproses": return "bg-indigo-500/10 text-indigo-500 border border-indigo-500/20";
      case "Booster Berjalan": return "bg-orange-500/10 text-orange-500 border border-orange-500/20 animate-pulse";
      case "Selesai": return "bg-green-500/10 text-green-500 border border-green-500/20";
      case "Dibatalkan": return "bg-red-500/10 text-red-500 border border-red-500/20";
      default: return "bg-zinc-800 text-zinc-400";
    }
  };

  const handleStartBooster = async (orderId: string) => {
    if (!confirm("Apakah Anda yakin ingin memulai booster sekarang? Pastikan Live Shopee Anda sudah menyala.")) return;
    
    setLoading(true);
    try {
      const res = await fetch(`/api/orders/start/${orderId}`, {
        method: "POST",
        headers: { "Authorization": `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        setSuccess("Booster berhasil diajukan! Admin akan memproses segera.");
        fetchDashboardData();
      } else {
        setError(data.error || "Gagal memulai booster.");
      }
    } catch (err) {
      setError("Terjadi kesalahan koneksi.");
    } finally {
      setLoading(false);
    }
  };

  const getVipRank = (type: string) => {
    switch (type) {
      case "Regular": return 0;
      case "Silver": return 1;
      case "Gold": return 2;
      case "Platinum": return 3;
      default: return 0;
    }
  };

  const vipRank = getVipRank(user.vipMember.type);
  const nextTier = vipRank < 3 ? (vipRank === 0 ? "Silver" : vipRank === 1 ? "Gold" : "Platinum") : null;
  
  // Spend & Order based progress logic
  const spendingThresholds: Record<string, number> = {
    Silver: 500000,
    Gold: 2500000,
    Platinum: 10000000
  };
  const orderThresholds: Record<string, number> = {
    Silver: 10,
    Gold: 50,
    Platinum: 200
  };

  const currentTotalSpent = stats?.totalSpent || 0;
  const currentOrderCount = stats?.totalOrdersCount || 0;
  
  const targetSpend = nextTier ? spendingThresholds[nextTier] : 0;
  const targetOrders = nextTier ? orderThresholds[nextTier] : 0;
  
  const spendProgressPercent = targetSpend > 0 ? Math.min(100, (currentTotalSpent / targetSpend) * 100) : 100;
  const orderProgressPercent = targetOrders > 0 ? Math.min(100, (currentOrderCount / targetOrders) * 100) : 100;
  
  const remainingSpend = nextTier ? Math.max(0, targetSpend - currentTotalSpent) : 0;
  const remainingOrders = nextTier ? Math.max(0, targetOrders - currentOrderCount) : 0;

  // Use the one that is closer to target
  const progressPercent = Math.max(spendProgressPercent, orderProgressPercent); 

  return (
    <div className="relative pb-24 lg:pb-0 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className={`grid grid-cols-1 ${hideSidebar ? "" : "lg:grid-cols-4"} gap-8`}>
          {/* Side Navigation - Hidden on Mobile or in standalone mode */}
          {!hideSidebar && (
            <aside className="hidden lg:flex flex-col gap-4">
            <div className="glass-card p-8 rounded-[2rem] border border-brand-orange/10 flex flex-col items-center text-center relative overflow-hidden group">
              <div className="absolute -right-10 -top-10 w-32 h-32 bg-brand-orange/5 rounded-full blur-2xl transition-all group-hover:bg-brand-orange/10"></div>
              
              <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-brand-orange/20 to-brand-orange/5 border-2 border-brand-orange/30 flex items-center justify-center mb-4 relative z-10 shadow-xl shadow-brand-orange/10 overflow-hidden group-hover:scale-105 transition-transform duration-300">
                <img 
                  src={`https://api.dicebear.com/7.x/initials/svg?seed=${user.username}&backgroundColor=ff5722&textColor=ffffff&fontWeight=700`} 
                  alt={user.username} 
                  className="w-full h-full object-cover"
                />
              </div>
              
              <h3 className="font-display font-bold text-xl text-white relative z-10">@{user.username}</h3>
              <p className="text-zinc-500 text-xs mb-6 relative z-10 truncate w-full px-2">{user.email}</p>
              
              {user.vipMember.type !== "Regular" ? (
                <div className={`px-4 py-1.5 border text-[10px] font-black uppercase tracking-widest rounded-full flex items-center gap-2 relative z-10 shadow-lg ${
                  user.vipMember.type === "Silver" ? "bg-gradient-to-r from-zinc-700 via-zinc-800 to-zinc-900 border-zinc-500 text-zinc-100 shadow-zinc-900/50" :
                  user.vipMember.type === "Gold" ? "bg-gradient-to-r from-amber-400 via-amber-500 to-brand-orange border-amber-300 text-zinc-950 shadow-amber-500/20" :
                  "bg-gradient-to-r from-purple-600 via-indigo-600 to-purple-800 border-purple-400 text-white shadow-purple-500/30"
                }`}>
                  <Award className={`w-3 h-3 ${user.vipMember.type === "Gold" ? "text-zinc-900" : "text-white"}`} />
                  VIP {user.vipMember.type}
                </div>
              ) : (
                <div className="px-4 py-1.5 bg-zinc-900/50 border border-zinc-800 text-zinc-500 text-[10px] font-bold uppercase tracking-widest rounded-full relative z-10 backdrop-blur-sm">
                  Member Reguler
                </div>
              )}

              {user.vipMember.expiresAt && (
                <p className="text-[10px] text-zinc-500 mt-3 font-mono">
                  S/D: {new Date(user.vipMember.expiresAt).toLocaleDateString("id-ID")}
                </p>
              )}
            </div>

            <div className="glass-card p-3 rounded-[2rem] flex flex-col gap-1 border border-white/5">
              <button 
                onClick={() => { setActiveSubTab("dashboard"); setError(null); setSuccess(null); }}
                className={`w-full flex items-center gap-3 px-5 py-3.5 text-sm transition-all font-bold rounded-2xl ${activeSubTab === "dashboard" ? "bg-brand-orange text-white shadow-lg shadow-brand-orange/20" : "text-zinc-400 hover:bg-white/5 hover:text-white"}`}
              >
                <Wallet className="w-4 h-4" />
                Dashboard
              </button>
              
              <button 
                onClick={() => onNavigate("order")}
                className="w-full flex items-center gap-3 px-5 py-3.5 text-sm transition-all font-bold rounded-2xl text-zinc-400 hover:bg-white/5 hover:text-white group border border-dashed border-brand-orange/20 hover:border-brand-orange/40"
              >
                <Zap className="w-4 h-4 text-brand-orange animate-pulse" />
                <span className="text-brand-orange font-black group-hover:brightness-110">Booster Sekarang ⚡</span>
              </button>
              
              <button 
                onClick={() => { setActiveSubTab("orders"); setError(null); setSuccess(null); }}
                className={`w-full flex items-center gap-3 px-5 py-3.5 text-sm transition-all font-bold rounded-2xl ${activeSubTab === "orders" ? "bg-brand-orange text-white shadow-lg shadow-brand-orange/20" : "text-zinc-400 hover:bg-white/5 hover:text-white"}`}
              >
                <Clock className="w-4 h-4" />
                Pesanan Saya
              </button>

              <button 
                onClick={() => { setActiveSubTab("topup"); setError(null); setSuccess(null); }}
                className={`w-full flex items-center gap-3 px-5 py-3.5 text-sm transition-all font-bold rounded-2xl ${activeSubTab === "topup" ? "bg-brand-orange text-white shadow-lg shadow-brand-orange/20" : "text-zinc-400 hover:bg-white/5 hover:text-white"}`}
              >
                <CreditCard className="w-4 h-4" />
                Top Up Saldo
              </button>

              <button 
                onClick={() => { setActiveSubTab("vip"); setError(null); setSuccess(null); }}
                className={`w-full flex items-center gap-3 px-5 py-3.5 text-sm transition-all font-bold rounded-2xl ${activeSubTab === "vip" ? "bg-brand-orange text-white shadow-lg shadow-brand-orange/20" : "text-zinc-400 hover:bg-white/5 hover:text-white"}`}
              >
                <Award className="w-4 h-4" />
                Membership VIP
              </button>

              <button 
                onClick={() => { setActiveSubTab("referral"); setError(null); setSuccess(null); }}
                className={`w-full flex items-center gap-3 px-5 py-3.5 text-sm transition-all font-bold rounded-2xl ${activeSubTab === "referral" ? "bg-brand-orange text-white shadow-lg shadow-brand-orange/20" : "text-zinc-400 hover:bg-white/5 hover:text-white"}`}
              >
                <Users className="w-4 h-4" />
                Sistem Referral
              </button>

              <button 
                onClick={() => { setActiveSubTab("withdraw"); setError(null); setSuccess(null); }}
                className={`w-full flex items-center gap-3 px-5 py-3.5 text-sm transition-all font-bold rounded-2xl ${activeSubTab === "withdraw" ? "bg-brand-orange text-white shadow-lg shadow-brand-orange/20" : "text-zinc-400 hover:bg-white/5 hover:text-white"}`}
              >
                <ArrowRightLeft className="w-4 h-4" />
                Withdraw Komisi
              </button>

              <button 
                onClick={() => { setActiveSubTab("vouchers"); setError(null); setSuccess(null); }}
                className={`w-full flex items-center gap-3 px-5 py-3.5 text-sm transition-all font-bold rounded-2xl ${activeSubTab === "vouchers" ? "bg-brand-orange text-white shadow-lg shadow-brand-orange/20" : "text-zinc-400 hover:bg-white/5 hover:text-white"}`}
              >
                <BadgePercent className="w-4 h-4" />
                Voucher Saya
              </button>

              <div className="h-px bg-white/5 my-2"></div>

              <button 
                onClick={() => { setActiveSubTab("profile"); setError(null); setSuccess(null); }}
                className={`w-full flex items-center gap-3 px-5 py-3.5 text-sm transition-all font-bold rounded-2xl ${activeSubTab === "profile" ? "bg-brand-orange text-white shadow-lg shadow-brand-orange/20" : "text-zinc-400 hover:bg-white/5 hover:text-white"}`}
              >
                <Settings className="w-4 h-4" />
                Pengaturan Akun
              </button>

              <button 
                onClick={() => setShowSupportModal(true)}
                className="w-full flex items-center gap-3 px-5 py-3.5 text-sm transition-all font-bold text-zinc-400 hover:bg-white/5 hover:text-white rounded-2xl"
              >
                <HelpCircle className="w-4 h-4" />
                Bantuan & Support
              </button>

              <button 
                onClick={onLogout}
                className="w-full flex items-center gap-3 px-5 py-3.5 text-sm transition-all font-bold text-red-400 hover:bg-red-500/10 mt-2 border border-transparent hover:border-red-500/20 rounded-2xl"
              >
                <LogOut className="w-4 h-4" />
                Logout (Keluar)
              </button>
            </div>
          </aside>
          )}

          {/* Main Content Area */}
          <main className={`${hideSidebar ? "w-full" : "lg:col-span-3"} flex flex-col gap-6`}>
            {hideSidebar && (
              <div className="mb-2 flex items-center justify-between">
                <button 
                  onClick={() => onNavigate("home")}
                  className="flex items-center gap-2 text-zinc-400 hover:text-white transition text-xs font-bold uppercase tracking-widest"
                >
                  <ArrowRightLeft className="w-4 h-4 rotate-180" /> Kembali ke Home
                </button>
                <div className="px-4 py-1.5 bg-zinc-900 border border-zinc-800 rounded-full text-[10px] font-bold text-zinc-400">
                  Mode Pembelian VIP
                </div>
              </div>
            )}
        {/* Messages */}
        {error && (
          <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-xl flex items-center gap-3 text-red-200 text-sm">
            <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {success && (
          <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl flex items-center gap-3 text-emerald-200 text-sm">
            <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0" />
            <p>{success}</p>
          </div>
        )}

        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div
              key="dashboard-skeleton"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              {activeSubTab === "dashboard" ? <DashboardSkeleton /> : <TableSkeleton />}
            </motion.div>
          ) : (
            <motion.div
              key={activeSubTab}
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -10, opacity: 0 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
            >
              {/* SUBTAB 1: USER WORKSPACE GENERAL DASHBOARD */}
              {activeSubTab === "dashboard" && (
                <div className="flex flex-col gap-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                  {/* Premium Welcome Header */}
                  <div className="relative overflow-hidden glass-card p-8 rounded-[2.5rem] border border-brand-orange/20 shadow-2xl shadow-brand-orange/5 flex flex-col md:flex-row items-center justify-between gap-8 group">
                    <div className="absolute -right-20 -top-20 w-64 h-64 bg-brand-orange/10 rounded-full blur-[80px] group-hover:bg-brand-orange/15 transition-all duration-500"></div>
                    <div className="absolute -left-20 -bottom-20 w-64 h-64 bg-brand-orange/5 rounded-full blur-[80px]"></div>
                    
                    <div className="flex flex-col md:flex-row items-center gap-6 relative z-10">
                      <div className="w-24 h-24 rounded-full border-2 border-brand-orange/30 flex items-center justify-center shadow-xl shadow-brand-orange/10 relative overflow-hidden group-hover:scale-105 transition-transform duration-500 shrink-0">
                        <img 
                          src={`https://api.dicebear.com/7.x/initials/svg?seed=${user.username}&backgroundColor=ff5722&textColor=ffffff&fontWeight=700`} 
                          alt={user.username} 
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-tr from-brand-orange/10 to-transparent pointer-events-none"></div>
                      </div>
                      <div className="text-center md:text-left">
                        <h2 className="font-display font-black text-3xl text-white tracking-tight leading-none mb-2 text-shadow">Halo, {user.username}! 👋</h2>
                        <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
                          <span className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-zinc-400 text-[10px] font-bold uppercase tracking-widest">{user.email}</span>
                          {user.vipMember.type !== "Regular" && (
                            <span className={`px-4 py-1 border text-[10px] font-black uppercase tracking-widest flex items-center gap-2 rounded-lg shadow-xl ${
                              user.vipMember.type === "Silver" ? "bg-gradient-to-r from-zinc-700 to-zinc-900 border-zinc-600 text-zinc-100" :
                              user.vipMember.type === "Gold" ? "bg-gradient-to-r from-amber-400 to-brand-orange border-amber-300 text-zinc-950 animate-pulse" :
                              "bg-gradient-to-r from-purple-600 to-indigo-700 border-purple-400 text-white"
                            }`}>
                              <Award className={`w-3.5 h-3.5 ${user.vipMember.type === "Gold" ? "text-zinc-950" : "text-white"}`} /> VIP {user.vipMember.type}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col items-center md:items-end gap-1 relative z-10">
                      <span className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.2em]">Total Saldo Booster</span>
                      <h3 className="font-display font-black text-4xl text-white text-neon">Rp{user.balance.toLocaleString("id-ID")}</h3>
                      <div className="flex items-center gap-2 mt-2">
                        <button 
                          onClick={() => {
                            const topupSec = document.getElementById("qris-topup-card");
                            if (topupSec) {
                              topupSec.scrollIntoView({ behavior: "smooth" });
                            } else {
                              setActiveSubTab("topup");
                            }
                          }}
                          className="px-6 py-2.5 bg-brand-orange hover:bg-brand-orange-glow text-white font-black text-[10px] uppercase tracking-widest rounded-xl transition-all shadow-lg shadow-brand-orange/20 active:scale-95 btn-neon flex items-center gap-1.5"
                        >
                          <CreditCard className="w-3.5 h-3.5" /> Top Up QRIS Instan
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Unified Dashboard Grid Column Layout (Sleek, No-clutter) */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                    {/* LEFT COLUMN: Membership Status & Referral Stats */}
                    <div className="lg:col-span-7 flex flex-col gap-6">
                      {/* Enhanced Membership Hub Card */}
                      <div className="glass-card p-6 rounded-2xl border border-brand-orange/20 relative overflow-hidden group">
                        <div className="absolute right-3 top-3 opacity-5 group-hover:opacity-10 transition">
                          <Zap className="w-48 h-48 text-brand-orange" />
                        </div>
                        
                        <div className="flex flex-col md:flex-row justify-between gap-6 relative z-10">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <Award className="w-4 h-4 text-brand-orange" />
                              <p className="text-zinc-400 text-xs font-bold uppercase tracking-wider">Status Keanggotaan</p>
                            </div>
                            <div className="flex items-baseline gap-3">
                              <h2 className="font-display font-black text-4xl text-white tracking-tighter italic">
                                {user.vipMember.type === "Regular" ? "MEMBER" : `${user.vipMember.type.toUpperCase()} VIP`}
                              </h2>
                              {user.vipMember.type !== "Regular" && (
                                <span className="text-[10px] bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded-full font-bold">ACTIVE</span>
                              )}
                            </div>
                            
                            <div className="mt-6">
                              <div className="flex justify-between items-center mb-2">
                                <span className="text-[10px] font-bold text-zinc-500 uppercase">Tier Progress ({progressPercent.toFixed(1)}%)</span>
                                <span className="text-[10px] font-bold text-brand-orange uppercase">{user.vipMember.type} Level</span>
                              </div>
                              <div className="w-full h-2.5 bg-zinc-900 rounded-full overflow-hidden border border-white/5 flex p-0.5">
                                <motion.div 
                                  initial={{ width: 0 }}
                                  animate={{ width: `${progressPercent}%` }}
                                  className="h-full bg-gradient-to-r from-brand-orange to-amber-400 rounded-full shadow-[0_0_10px_rgba(255,102,0,0.3)]"
                                />
                              </div>
                              <div className="flex justify-between mt-2 items-start">
                                <div className="flex gap-2">
                                  {["Regular", "Silver", "Gold", "Platinum"].map((t, i) => (
                                    <div key={t} className="flex flex-col items-center">
                                      <div className={`w-1.5 h-1.5 rounded-full mb-1 ${getVipRank(user.vipMember.type) >= i ? "bg-brand-orange" : "bg-zinc-800"}`} />
                                      <span className={`text-[8px] font-bold ${getVipRank(user.vipMember.type) === i ? "text-brand-orange" : "text-zinc-600"}`}>{t}</span>
                                    </div>
                                  ))}
                                </div>
                                {nextTier && (
                                  <div className="text-right">
                                    <span className="text-[9px] text-zinc-400 block">
                                      Sisa: <span className="text-white font-bold">Rp{remainingSpend.toLocaleString("id-ID")}</span> atau <span className="text-white font-bold">{remainingOrders} order</span>
                                    </span>
                                    <span className="text-[8px] text-zinc-500 italic">
                                      capai target untuk <span className="text-brand-orange font-bold">{nextTier}</span>
                                    </span>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="md:w-56 flex flex-col justify-between">
                            <div className="space-y-2">
                              <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Keuntungan Aktif:</p>
                              <div className="grid grid-cols-1 gap-1.5">
                                {user.vipMember.type === "Regular" ? (
                                  <div className="flex items-center gap-2 text-[11px] text-zinc-400">
                                    <div className="w-1 h-1 rounded-full bg-zinc-700" />
                                    <span>Akses Server Publik</span>
                                  </div>
                                ) : (
                                  settings.vips[user.vipMember.type as keyof typeof settings.vips]?.features?.slice(0, 2).map((f, i) => (
                                    <div key={i} className="flex items-center gap-2 text-[11px] text-white font-medium">
                                      <CheckCircle className="w-3 h-3 text-emerald-400 shrink-0" />
                                      <span className="truncate">{f}</span>
                                    </div>
                                  ))
                                )}
                                {user.vipMember.type !== "Regular" && (
                                  <div className="flex items-center gap-2 text-[11px] text-brand-orange font-bold">
                                    <Zap className="w-3 h-3 shrink-0" />
                                    <span>Server Prioritas Aktif</span>
                                  </div>
                                )}
                              </div>
                            </div>
                            
                            <button 
                              onClick={() => setActiveSubTab("vip")}
                              className="mt-6 w-full py-2.5 rounded-xl bg-white text-zinc-950 hover:bg-brand-orange hover:text-white font-bold text-[11px] transition-all flex items-center justify-center gap-2 shadow-lg"
                            >
                              Buka Benefit {nextTier || "Platinum"} <ArrowRightLeft className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Promo Banner if configured */}
                      {settings.bannerUrl && (
                        <div className="w-full h-32 sm:h-40 rounded-2xl overflow-hidden border border-zinc-800 shadow-xl group relative">
                          <img src={settings.bannerUrl} alt="Banner" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                          <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/80 to-transparent flex items-end p-4">
                            <span className="text-white font-bold text-xs bg-brand-orange/90 px-3 py-1 rounded-full uppercase tracking-wider">Promo Khusus</span>
                          </div>
                        </div>
                      )}

                      {/* PROMINENT UNIQUE LINK & REFERRAL CODE SECTION */}
                      <div className="glass-card p-6 rounded-2xl border border-brand-orange/30 bg-brand-orange/5 shadow-lg shadow-brand-orange/5">
                        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1.5">
                              <div className="w-8 h-8 rounded-lg bg-brand-orange/20 flex items-center justify-center">
                                <BadgePercent className="w-5 h-5 text-brand-orange" />
                              </div>
                              <h3 className="font-display font-bold text-base text-white">Link Unik & Kode Referral</h3>
                            </div>
                            <p className="text-zinc-400 text-xs leading-relaxed">
                              Bagikan link pendaftaran Anda ke seller lain, dapatkan komisi sebesar <span className="text-brand-orange font-bold">Rp{settings.bonusReferral.toLocaleString("id-ID")}</span> langsung ke saldo komisi setelah mereka menyelesaikan transaksi pertamanya!
                            </p>
                          </div>
                          
                          <div className="flex flex-col sm:flex-row gap-3 items-end sm:items-center">
                            <div className="w-full sm:w-auto">
                              <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest mb-1 block">Kode Referral</span>
                              <div className="flex items-center gap-2 bg-zinc-900/80 border border-zinc-800 px-3 py-1.5 rounded-lg group/code hover:border-brand-orange/30 transition">
                                <span className="font-mono font-bold text-brand-orange text-sm tracking-wider">{user.referralCode}</span>
                                <button 
                                  onClick={() => copyToClipboard(user.referralCode)}
                                  className="p-1 bg-white/5 hover:bg-brand-orange hover:text-white rounded text-zinc-400 transition"
                                  title="Salin Kode"
                                >
                                  <Copy className="w-3 h-3" />
                                </button>
                              </div>
                            </div>

                            <div className="w-full sm:w-auto min-w-[180px]">
                              <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest mb-1 block">Link Pendaftaran</span>
                              <div className="flex items-center gap-2 bg-zinc-900/80 border border-zinc-800 px-3 py-1.5 rounded-lg group/link hover:border-brand-orange/30 transition">
                                <span className="font-mono text-zinc-300 text-xxs truncate max-w-[100px] sm:max-w-[130px]">
                                  {`${window.location.origin}/?ref=${user.referralCode}`}
                                </span>
                                <button 
                                  onClick={() => copyToClipboard(`${window.location.origin}/?ref=${user.referralCode}`)}
                                  className="p-1 bg-white/5 hover:bg-brand-orange hover:text-white rounded text-zinc-400 transition shrink-0"
                                  title="Salin Link"
                                >
                                  <Share2 className="w-3 h-3" />
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Quick Navigation Panel */}
                      <div className="glass-card p-6 rounded-2xl border border-white/5 shadow-lg">
                        <h4 className="font-display font-semibold text-sm text-white mb-4 flex items-center gap-2">
                          <Layout className="w-4 h-4 text-brand-orange" />
                          Menu Navigasi Cepat
                        </h4>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                          <button 
                            onClick={() => onNavigate("order")}
                            className="p-3 bg-brand-orange/10 hover:bg-brand-orange border border-brand-orange/20 hover:border-brand-orange/40 rounded-xl flex flex-col items-center gap-2 transition-all duration-300 group text-center active:scale-95"
                          >
                            <div className="w-8 h-8 rounded-lg bg-brand-orange/20 group-hover:bg-zinc-950/20 flex items-center justify-center transition-colors">
                              <Award className="w-4 h-4 text-brand-orange group-hover:text-white" />
                            </div>
                            <span className="font-bold text-white text-[10px] uppercase tracking-wider group-hover:text-zinc-950 transition-colors">Order Baru</span>
                          </button>

                          <button 
                            onClick={() => {
                              const el = document.getElementById("qris-topup-card");
                              if (el) el.scrollIntoView({ behavior: "smooth" });
                            }}
                            className="p-3 bg-zinc-900/50 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-700 rounded-xl flex flex-col items-center gap-2 transition-all duration-300 group text-center active:scale-95"
                          >
                            <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center">
                              <CreditCard className="w-4 h-4 text-zinc-300 group-hover:text-brand-orange transition-colors" />
                            </div>
                            <span className="font-bold text-white text-[10px] uppercase tracking-wider">Top-Up QRIS</span>
                          </button>

                          <button 
                            onClick={() => setActiveSubTab("withdraw")}
                            className="p-3 bg-zinc-900/50 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-700 rounded-xl flex flex-col items-center gap-2 transition-all duration-300 group text-center active:scale-95"
                          >
                            <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center">
                              <ArrowRightLeft className="w-4 h-4 text-zinc-300 group-hover:text-brand-orange transition-colors" />
                            </div>
                            <span className="font-bold text-white text-[10px] uppercase tracking-wider">Withdraw</span>
                          </button>

                          <button 
                            onClick={() => setShowSupportModal(true)}
                            className="p-3 bg-zinc-900/50 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-700 rounded-xl flex flex-col items-center gap-2 transition-all duration-300 group text-center active:scale-95"
                          >
                            <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center">
                              <HelpCircle className="w-4 h-4 text-zinc-300 group-hover:text-brand-orange transition-colors" />
                            </div>
                            <span className="font-bold text-white text-[10px] uppercase tracking-wider">Bantuan</span>
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* RIGHT COLUMN: INTEGRATED PREMIUM FAST QRIS TOP UP */}
                    <div id="qris-topup-card" className="lg:col-span-5 glass-card p-6 rounded-3xl border border-brand-orange/30 bg-zinc-950/80 shadow-2xl relative overflow-hidden flex flex-col gap-5">
                      <div className="absolute top-0 right-0 px-4 py-1 bg-gradient-to-l from-brand-orange to-amber-500 text-zinc-950 text-[9px] font-black uppercase tracking-widest rounded-bl-xl shadow-lg z-10 animate-pulse">
                        Proses Cepat ⚡
                      </div>

                      <div>
                        <h3 className="font-display font-black text-xl text-white tracking-tight flex items-center gap-2 leading-none">
                          <CreditCard className="w-5 h-5 text-brand-orange" />
                          Top Up QRIS Instan
                        </h3>
                        <p className="text-zinc-500 text-xs mt-1 leading-relaxed">
                          Pindai barcode QRIS resmi kami, masukkan nominal, dan unggah bukti transfer. Saldo akan langsung terisi.
                        </p>
                      </div>

                      {/* Form section inside the card */}
                      <form onSubmit={handleTopUpSubmit} className="space-y-4">
                        <div>
                          <label className="block text-zinc-400 text-[10px] font-bold uppercase tracking-wider mb-1.5">1. Pilih / Masukkan Nominal (Rp)</label>
                          <input 
                            type="number" 
                            value={topupAmount}
                            onChange={(e) => setTopupAmount(e.target.value)}
                            min={settings.minTopUp}
                            max={settings.maxTopUp}
                            className="w-full bg-zinc-900/80 border border-zinc-800 px-3.5 py-2.5 rounded-xl text-white text-sm font-semibold focus:border-brand-orange transition outline-none"
                            placeholder={`Contoh: ${settings.minTopUp}`}
                            required
                          />
                          <p className="text-[10px] text-zinc-500 mt-1 leading-normal">
                            Min: <strong>Rp{settings.minTopUp.toLocaleString("id-ID")}</strong>, Maks: <strong>Rp{settings.maxTopUp.toLocaleString("id-ID")}</strong>
                          </p>

                          {/* Fast Nominal Presets */}
                          <div className="grid grid-cols-3 gap-1.5 mt-2.5">
                            {["50000", "100000", "200000", "500000", "1000000", "2000000"].map((preset) => (
                              <button
                                type="button"
                                key={preset}
                                onClick={() => setTopupAmount(preset)}
                                className={`py-1.5 px-1 text-[10px] font-bold rounded-lg border transition ${topupAmount === preset ? "border-brand-orange bg-brand-orange/15 text-brand-orange" : "border-zinc-800 text-zinc-400 hover:bg-white/5 hover:text-white"}`}
                              >
                                Rp{parseInt(preset).toLocaleString("id-ID")}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Multi-QRIS Selection from settings */}
                        {settings.qrisList && settings.qrisList.length > 0 && (
                          <div>
                            <label className="block text-zinc-400 text-[10px] font-bold uppercase tracking-wider mb-1.5">2. Pilih Saluran Pembayaran</label>
                            <div className="grid grid-cols-1 gap-1.5">
                              {settings.qrisList.map((qris) => (
                                <button
                                  type="button"
                                  key={qris.id}
                                  onClick={() => setSelectedDashboardQrisId(qris.id)}
                                  className={`p-2.5 rounded-xl border flex items-center justify-between text-left transition ${
                                    (selectedDashboardQrisId === qris.id || (!selectedDashboardQrisId && settings.qrisList[0]?.id === qris.id))
                                      ? "border-brand-orange bg-brand-orange/10 text-white font-bold" 
                                      : "border-zinc-800 text-zinc-400 hover:bg-white/5 hover:text-white"
                                  }`}
                                >
                                  <span className="text-xs truncate font-medium">{qris.name}</span>
                                  <span className="text-[9px] px-2 py-0.5 rounded bg-zinc-900 text-brand-orange border border-brand-orange/10">Scan QR</span>
                                </button>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Dynamic QRIS Image scan box */}
                        <div className="p-4 border border-zinc-800 rounded-2xl bg-zinc-950 flex flex-col items-center justify-center relative overflow-hidden group">
                          <p className="text-[9px] text-zinc-500 uppercase tracking-widest font-black mb-1">Scan Code</p>
                          <h4 className="text-white font-bold text-xs mb-3 text-center">
                            {(settings.qrisList?.find(q => q.id === selectedDashboardQrisId) || settings.qrisList?.[0])?.name || "QRIS Pembayaran Resmi"}
                          </h4>
                          
                          <div className="p-3 bg-white rounded-xl max-w-[150px] shadow-xl border border-white/10 transition-transform duration-300 group-hover:scale-105">
                            <img 
                              src={(settings.qrisList?.find(q => q.id === selectedDashboardQrisId) || settings.qrisList?.[0])?.qrCodeUrl || "https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&q=80&w=400"} 
                              alt="Scan QRIS" 
                              className="w-full aspect-square object-contain"
                              referrerPolicy="no-referrer"
                            />
                          </div>
                          
                          <p className="text-[10px] text-zinc-500 mt-3 text-center leading-normal max-w-[220px]">
                            Dukung semua e-wallet (DANA, Gopay, OVO, ShopeePay, LinkAja) & semua M-Banking Indonesia.
                          </p>
                        </div>

                        {/* Payment Proof upload */}
                        <div>
                          <label className="block text-zinc-400 text-[10px] font-bold uppercase tracking-wider mb-1.5">3. Upload Bukti Transfer (Image)</label>
                          <div className="border border-dashed border-zinc-800 rounded-xl p-4 text-center hover:border-brand-orange/40 transition relative cursor-pointer bg-zinc-900/30">
                            <input 
                              type="file" 
                              accept="image/*"
                              onChange={(e) => handleFileChange(e, "topup")}
                              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                              required
                            />
                            <div className="flex flex-col items-center gap-1.5">
                              <Upload className="w-5 h-5 text-brand-orange animate-bounce" />
                              {topupProofName ? (
                                <p className="text-xs text-emerald-400 font-bold truncate max-w-[200px]">{topupProofName}</p>
                              ) : (
                                <>
                                  <p className="text-xs text-white font-semibold">Klik / seret bukti transfer</p>
                                  <p className="text-[9px] text-zinc-500">JPG, PNG, JPEG. Max 10MB.</p>
                                </>
                              )}
                            </div>
                          </div>
                        </div>

                        {topupProof && (
                          <div className="border border-zinc-800 p-1.5 rounded-xl text-center bg-zinc-950">
                            <p className="text-[9px] text-zinc-500 mb-1">Pratinjau Bukti:</p>
                            <img src={topupProof} alt="Preview Bukti" className="max-h-24 mx-auto object-contain rounded-lg" />
                          </div>
                        )}

                        <button 
                          type="submit"
                          disabled={!topupAmount || !topupProof}
                          className="w-full py-3 rounded-xl bg-brand-orange hover:bg-brand-orange-glow text-white font-black text-xs uppercase tracking-widest transition-all btn-neon disabled:opacity-40 disabled:pointer-events-none active:scale-95 shadow-lg shadow-brand-orange/20"
                        >
                          {loading ? "Memproses..." : "Konfirmasi Pembayaran Top Up 🚀"}
                        </button>
                      </form>
                    </div>
                  </div>

                  {/* Latest Orders Segment */}
            <div className="glass-card p-6 rounded-2xl border border-brand-orange/10">
              <div className="flex justify-between items-center mb-4">
                <h4 className="font-display font-semibold text-lg text-white">Pesanan Terakhir Anda</h4>
                <button 
                  onClick={() => setActiveSubTab("orders")}
                  className="text-xs text-brand-orange hover:underline font-semibold"
                >
                  Semua Pesanan
                </button>
              </div>

              {orders.length === 0 ? (
                <div className="p-8 text-center border border-dashed border-zinc-800 rounded-xl">
                  <p className="text-zinc-500 text-sm">Belum ada pesanan terdaftar.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-zinc-800 text-zinc-400 font-medium">
                        <th className="py-3 px-2">ID Pesanan</th>
                        <th className="py-3 px-2">Akun Shopee</th>
                        <th className="py-3 px-2">Views / Durasi</th>
                        <th className="py-3 px-2">Total Harga</th>
                        <th className="py-3 px-2 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.slice(0, 5).map((order) => (
                        <tr key={order.id} className="border-b border-zinc-800/50 hover:bg-white/2 transition">
                          <td className="py-3 px-2 font-mono text-xs text-brand-orange font-semibold">{order.id}</td>
                          <td className="py-3 px-2 font-semibold text-white">@{order.usernameShopee}</td>
                          <td className="py-3 px-2 text-zinc-300">{order.views.toLocaleString()} View ({order.duration} m)</td>
                          <td className="py-3 px-2 font-mono text-zinc-100">Rp{order.totalPayment.toLocaleString("id-ID")}</td>
                          <td className="py-3 px-2 text-right">
                            <div className="flex flex-col items-end gap-1">
                              <span className={`px-2 py-0.5 text-xs font-semibold rounded-full inline-block ${getStatusBadgeClass(order.status)}`}>
                                {order.status}
                              </span>
                              {(order.status === "Booster Berjalan" || order.status === "Sedang Diproses") && (
                                <span className="flex items-center gap-1 text-[9px] text-emerald-400 font-bold uppercase animate-pulse">
                                  <div className="w-1 h-1 bg-emerald-400 rounded-full" /> Live Tracking
                                </span>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* SUBTAB 2: ORDERS MANAGEMENT */}
        {activeSubTab === "orders" && (
          <div className="glass-card p-6 rounded-2xl border border-brand-orange/10">
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
              <div>
                <h3 className="font-display font-semibold text-xl text-white flex items-center gap-2">
                  Riwayat Pemesanan
                  <span className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-full text-[10px] font-normal">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    Real-time Active
                  </span>
                </h3>
                <p className="text-zinc-400 text-sm">Semua layanan Shopee Live Booster Anda</p>
              </div>

              {/* Upload payment proof section within orders page for convenience */}
              <button 
                onClick={() => {
                  const o = orders.find(ord => ord.status === "Menunggu Pembayaran");
                  if (o) setProofOrderId(o.id);
                  setActiveSubTab("upload-proof");
                }}
                className="px-4 py-2 bg-zinc-800/80 hover:bg-brand-orange hover:text-white border border-brand-orange/30 text-brand-orange font-semibold text-xs rounded-xl flex items-center gap-1.5 transition"
              >
                <Upload className="w-3.5 h-3.5" /> Konfirmasi Bukti Manual
              </button>
            </div>

            {orders.length === 0 ? (
              <div className="p-12 text-center border border-dashed border-zinc-800 rounded-2xl">
                <Clock className="w-12 h-12 text-zinc-600 mx-auto mb-3" />
                <p className="text-zinc-400 font-semibold">Tidak Ada Pesanan</p>
                <p className="text-zinc-500 text-xs mt-1 mb-4">Anda belum memesan layanan penonton live Shopee.</p>
                <button 
                  onClick={() => onNavigate("order")}
                  className="px-4 py-2 bg-brand-orange hover:bg-brand-orange/80 text-white text-xs font-semibold rounded-xl transition"
                >
                  Buat Pesanan Pertama
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {orders.map((order) => (
                  <div 
                    key={order.id} 
                    className="p-5 border border-zinc-800 bg-zinc-900/40 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4 hover:border-brand-orange/30 transition"
                  >
                    <div className="flex flex-col gap-1.5">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-brand-orange bg-brand-orange/10 px-2 py-0.5 rounded">
                          {order.id}
                        </span>
                        <span className={`px-2 py-0.5 text-xxs font-semibold rounded-full ${getStatusBadgeClass(order.status)}`}>
                          {order.status}
                        </span>
                        <span className="text-zinc-500 text-xs">
                          {new Date(order.createdAt).toLocaleDateString("id-ID")}
                        </span>
                      </div>

                      <h4 className="font-display font-bold text-white text-base">
                        @{order.usernameShopee} - <span className="text-brand-orange font-semibold">{order.views.toLocaleString()} Viewers</span>
                      </h4>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-400">
                        <span>Durasi: <strong>{order.duration === 0 ? "Gratis / Sepuasnya" : `${order.duration} Menit`}</strong></span>
                        <span>•</span>
                        <span>Link: <a href={order.liveLink} target="_blank" rel="noopener noreferrer" className="text-brand-orange hover:underline shrink">Kunjungi Live 🔗</a></span>
                      </div>

                      {order.notes && (
                        <p className="text-xs text-zinc-500 mt-1 italic">
                          Catatan: "{order.notes}"
                        </p>
                      )}

                      {order.status === "Booster Berjalan" || order.status === "Menunggu Diproses" || order.status === "Sedang Diproses" ? (
                        <ActiveBoosterVisualizer 
                          durationMinutes={order.duration || 60} 
                          targetViewers={order.views}
                          startTime={order.updatedAt || order.createdAt}
                          orderId={order.id}
                          status={order.status}
                        />
                      ) : null}
                    </div>

                    <div className="flex flex-col md:items-end gap-2 shrink-0">
                      <p className="text-xs text-zinc-500">Total Biaya</p>
                      <h3 className="font-display font-bold text-lg text-white">
                        Rp{order.totalPayment.toLocaleString("id-ID")}
                      </h3>
                      <p className="text-xxs text-zinc-400">Metode: {order.paymentMethod.toUpperCase()}</p>

                      {order.status === "Menunggu Pembayaran" && (
                        <div className="flex flex-col gap-2 mt-1.5">
                          <button 
                            onClick={() => {
                              setProofOrderId(order.id);
                              setActiveSubTab("upload-proof");
                            }}
                            className="px-3 py-1.5 bg-brand-orange text-white text-xxs font-semibold rounded-lg hover:opacity-90 transition"
                          >
                            Bayar Sekarang (Kirim Bukti)
                          </button>
                          <a 
                            href={`https://wa.me/${settings.whatsappNumber}?text=Halo%20Admin,%20saya%20ingin%20konfirmasi%20pembayaran%20pesanan%20dengan%20ID%20${order.id}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 py-1.5 bg-emerald-600 text-white text-xxs font-semibold rounded-lg hover:opacity-90 transition flex items-center justify-center gap-1.5"
                          >
                            <PhoneCall className="w-3 h-3" /> Konfirmasi WhatsApp
                          </a>
                        </div>
                      )}

                      {order.status === "Pembayaran Berhasil" && (
                        <button 
                          onClick={() => handleStartBooster(order.id)}
                          className="px-3 py-2 bg-brand-orange text-white text-xs font-bold rounded-lg hover:opacity-90 transition mt-1.5 flex items-center gap-1.5 btn-neon"
                          disabled={loading}
                        >
                          <Play className="w-3.5 h-3.5 fill-current" /> 🚀 Booster Shopee Live
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* SUBTAB 2.5: UPLOAD PAYMENT PROOF */}
        {activeSubTab === "upload-proof" && (
          <div className="glass-card p-6 rounded-2xl border border-brand-orange/10">
            <h3 className="font-display font-semibold text-xl text-white mb-2">Upload Bukti Pembayaran</h3>
            <p className="text-zinc-400 text-sm mb-6">
              Unggah bukti transfer QRIS manual Anda untuk diverifikasi Admin.
            </p>

            <form onSubmit={handleOrderProofSubmit} className="space-y-4">
              <div>
                <label className="block text-zinc-300 text-sm font-medium mb-1.5">Pilih ID Pesanan</label>
                <select 
                  value={proofOrderId}
                  onChange={(e) => setProofOrderId(e.target.value)}
                  className="w-full glass-input px-4 py-3 rounded-xl text-white text-sm"
                  required
                >
                  <option value="">-- Pilih ID Pesanan --</option>
                  {orders.map((o) => (
                    <option key={o.id} value={o.id} className="bg-zinc-900">
                      {o.id} - @{o.usernameShopee} (Rp{o.totalPayment.toLocaleString()})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-zinc-300 text-sm font-medium mb-1.5">Upload File Bukti (Max 10MB)</label>
                <div className="border border-dashed border-zinc-800 rounded-xl p-6 text-center hover:border-brand-orange/40 transition relative">
                  <input 
                    type="file" 
                    accept="image/*"
                    onChange={(e) => handleFileChange(e, "order")}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  <div className="flex flex-col items-center gap-2">
                    <Upload className="w-8 h-8 text-brand-orange" />
                    {orderProofName ? (
                      <p className="text-sm text-emerald-400 font-semibold">{orderProofName}</p>
                    ) : (
                      <>
                        <p className="text-sm text-white">Seret file ke sini atau klik untuk mencari</p>
                        <p className="text-xs text-zinc-500">Mendukung JPG, PNG, JPEG, WEBP. Maksimal 10MB.</p>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {orderProof && (
                <div className="border border-zinc-800 p-2 rounded-xl text-center bg-zinc-950">
                  <p className="text-xs text-zinc-400 mb-2">Pratinjau Bukti:</p>
                  <img src={orderProof} alt="Preview Bukti" className="max-h-48 mx-auto object-contain rounded-lg border border-white/5" />
                </div>
              )}

              <button 
                type="submit"
                disabled={!proofOrderId || !orderProof}
                className="w-full py-3 rounded-xl bg-brand-orange hover:bg-brand-orange-glow text-white font-semibold text-sm transition btn-neon disabled:opacity-50 disabled:pointer-events-none"
              >
                Kirim Bukti & Verifikasi Otomatis
              </button>
            </form>
          </div>
        )}

        {/* SUBTAB 3: TOP UP SALDO */}
        {activeSubTab === "topup" && (
          <div className="glass-card p-6 rounded-2xl border border-brand-orange/10">
            <h3 className="font-display font-semibold text-xl text-white">Top Up Saldo Akun</h3>
            <p className="text-zinc-400 text-sm mb-6">
              Gunakan Saldo Booster untuk mempermudah dan mempercepat pembayaran otomatis pesanan Anda.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Form Input */}
              <form onSubmit={handleTopUpSubmit} className="space-y-4">
                <div>
                  <label className="block text-zinc-300 text-sm font-medium mb-1.5">Nominal Top Up (Rupiah)</label>
                  <input 
                    type="number" 
                    value={topupAmount}
                    onChange={(e) => setTopupAmount(e.target.value)}
                    min={settings.minTopUp}
                    max={settings.maxTopUp}
                    className="w-full glass-input px-4 py-3 rounded-xl text-white text-sm"
                    placeholder={`Contoh: ${settings.minTopUp}`}
                    required
                  />
                  <p className="text-xxs text-zinc-500 mt-1">
                    Minimal Top Up: <strong>Rp{settings.minTopUp.toLocaleString()}</strong>, Maksimal: <strong>Rp{settings.maxTopUp.toLocaleString()}</strong>.
                  </p>
                </div>

                {/* Direct Preset Buttons */}
                <div className="grid grid-cols-3 gap-2">
                  {["50000", "100000", "200000", "500000", "1000000", "2000000"].map((preset) => (
                    <button
                      type="button"
                      key={preset}
                      onClick={() => setTopupAmount(preset)}
                      className={`py-1.5 px-2 text-xs font-semibold rounded-lg border transition ${topupAmount === preset ? "border-brand-orange bg-brand-orange/10 text-brand-orange" : "border-zinc-800 text-zinc-400 hover:bg-white/5"}`}
                    >
                      Rp{parseInt(preset).toLocaleString("id-ID")}
                    </button>
                  ))}
                </div>

                <div>
                  <label className="block text-zinc-300 text-sm font-medium mb-1.5">Unggah Bukti Transfer (Max 10MB)</label>
                  <div className="border border-dashed border-zinc-800 rounded-xl p-6 text-center hover:border-brand-orange/40 transition relative">
                    <input 
                      type="file" 
                      accept="image/*"
                      onChange={(e) => handleFileChange(e, "topup")}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      required
                    />
                    <div className="flex flex-col items-center gap-2">
                      <Upload className="w-8 h-8 text-brand-orange" />
                      {topupProofName ? (
                        <p className="text-sm text-emerald-400 font-semibold">{topupProofName}</p>
                      ) : (
                        <>
                          <p className="text-sm text-white">Seret file ke sini atau klik</p>
                          <p className="text-xs text-zinc-500">Mendukung JPG, PNG, WEBP, JPEG.</p>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {topupProof && (
                  <div className="border border-zinc-800 p-2 rounded-xl text-center bg-zinc-950">
                    <img src={topupProof} alt="Preview Bukti" className="max-h-40 mx-auto object-contain rounded" />
                  </div>
                )}

                <button 
                  type="submit"
                  className="w-full py-3 rounded-xl bg-brand-orange hover:bg-brand-orange-glow text-white font-semibold text-sm transition btn-neon"
                >
                  Kirim Bukti Transfer
                </button>
              </form>

              {/* QRIS Display */}
              <div className="p-6 border border-zinc-800 rounded-2xl bg-zinc-950 flex flex-col items-center text-center justify-center">
                <p className="text-brand-orange font-bold text-xs uppercase tracking-wider mb-2">QRIS Pembayaran Resmi</p>
                <h4 className="font-display font-bold text-white text-sm mb-4">Scan QRIS Di Bawah Ini</h4>
                
                <div className="p-4 bg-white rounded-2xl max-w-[220px] shadow-lg mb-4">
                  <img 
                    src={settings.qrisList[0]?.qrCodeUrl || "https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&q=80&w=400"} 
                    alt="Scan QRIS" 
                    className="w-full aspect-square object-contain"
                  />
                </div>
                
                <p className="text-xs text-zinc-400 font-semibold max-w-xs leading-relaxed">
                  Dukung Semua Pembayaran Elektronik (OVO, DANA, GOPAY, ShopeePay, LinkAja, dan Transfer Bank M-Banking).
                </p>
              </div>
            </div>

            {/* Riwayat Top Up */}
            <div className="mt-8 border-t border-zinc-800 pt-6">
              <h4 className="font-display font-semibold text-lg text-white mb-4">Riwayat Pengisian Saldo</h4>
              {topups.length === 0 ? (
                <p className="text-xs text-zinc-500 italic">Belum ada riwayat top up.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-zinc-800 text-zinc-500 text-xs">
                        <th className="py-2">ID Top Up</th>
                        <th className="py-2">Tanggal</th>
                        <th className="py-2">Nominal</th>
                        <th className="py-2 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {topups.map((tp) => (
                        <tr key={tp.id} className="border-b border-zinc-800/40">
                          <td className="py-2 font-mono text-xs text-zinc-300">{tp.id}</td>
                          <td className="py-2 text-xs text-zinc-400">{new Date(tp.createdAt).toLocaleDateString("id-ID")}</td>
                          <td className="py-2 font-mono font-semibold text-white">Rp{tp.amount.toLocaleString("id-ID")}</td>
                          <td className="py-2 text-right">
                            <span className={`px-2 py-0.5 text-xxs font-semibold rounded-full ${
                              tp.status === "Sukses" ? "bg-emerald-500/10 text-emerald-400" : 
                              tp.status === "Gagal" ? "bg-red-500/10 text-red-400" : 
                              tp.status === "Proses" ? "bg-blue-500/10 text-blue-400" :
                              "bg-amber-500/10 text-amber-400"
                            }`}>
                              {tp.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* SUBTAB 4: VIP MEMBERSHIP UPGRADE */}
        {activeSubTab === "vip" && (
          <div className="space-y-10 pb-10">
            <div className="glass-card p-8 rounded-3xl border border-brand-orange/15 bg-gradient-to-br from-zinc-900/50 to-zinc-950/50 relative overflow-hidden">
              <div className="absolute -right-20 -top-20 w-64 h-64 bg-brand-orange/5 rounded-full blur-3xl"></div>
              <div className="relative z-10">
                <h3 className="font-display font-bold text-3xl text-white tracking-tight">EXCLUSIVE VIP MEMBERSHIP</h3>
                <p className="text-zinc-400 text-sm mt-3 max-w-2xl leading-relaxed">
                  Tingkatkan performa Shopee Live Anda dengan membership eksklusif untuk mendapatkan diskon hingga <span className="text-brand-orange font-bold">90%</span>, prioritas server, dan kecepatan proses yang lebih baik.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
              {/* Silver Card */}
              <div className="glass-card p-7 rounded-3xl border border-zinc-800 relative flex flex-col justify-between hover:border-zinc-600 transition-all duration-500 group bg-zinc-950/40">
                <div>
                  <div className="flex justify-between items-start mb-6">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-zinc-400 to-zinc-600 flex items-center justify-center shadow-xl shadow-zinc-500/10 group-hover:scale-110 transition-transform">
                      <Award className="w-7 h-7 text-zinc-900" />
                    </div>
                    <span className="px-3 py-1 rounded-full bg-zinc-800/50 border border-zinc-700 text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Silver Tier</span>
                  </div>
                  
                  <h4 className="font-display font-black text-3xl text-white italic tracking-tighter">SILVER MEMBER</h4>
                  <p className="text-zinc-500 text-xs mt-2 font-medium leading-relaxed">{settings.vips.Silver.description}</p>
                  
                  <div className="my-8 space-y-1">
                    <span className="text-zinc-500 text-[10px] font-bold uppercase tracking-widest">Biaya Aktivasi</span>
                    <div className="flex items-baseline gap-1">
                      <h2 className="font-display font-black text-4xl text-white">Rp{settings.vips.Silver.price.toLocaleString("id-ID")}</h2>
                      <span className="text-zinc-600 text-sm">/Bulan</span>
                    </div>
                  </div>

                  <div className="space-y-4 mb-10">
                    {settings.vips.Silver.features?.map((feature, idx) => (
                      <div key={idx} className="flex items-start gap-3">
                        <div className="w-5 h-5 rounded-full bg-zinc-500/10 flex items-center justify-center shrink-0 mt-0.5">
                          <CheckCircle className="w-3 h-3 text-zinc-400" />
                        </div>
                        <span className="text-xs text-zinc-300 leading-tight">{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-4">
                  {settings.vips.Silver.recommendation && (
                    <div className="p-3 rounded-xl bg-zinc-900/50 border border-zinc-800 italic text-[10px] text-zinc-500">
                      &quot;{settings.vips.Silver.recommendation}&quot;
                    </div>
                  )}
                  <button 
                    onClick={() => handleBuyVip("Silver")}
                    disabled={user.vipMember.type === "Silver" || user.vipMember.type === "Gold" || user.vipMember.type === "Platinum"}
                    className={`w-full py-4 rounded-2xl font-bold text-xs transition-all duration-300 ${user.vipMember.type === "Silver" ? "bg-zinc-800 text-zinc-500 border border-zinc-700" : "bg-white text-zinc-950 hover:bg-zinc-200 active:scale-95"}`}
                  >
                    {user.vipMember.type === "Silver" ? "Membership Aktif" : "Beli Membership Silver"}
                  </button>
                </div>
              </div>

              {/* Gold Card */}
              <div className="glass-card p-7 rounded-3xl border border-amber-500/40 relative flex flex-col justify-between transition-all duration-500 bg-gradient-to-b from-zinc-900/90 to-zinc-950 shadow-2xl shadow-amber-500/5 group scale-105 z-10 overflow-hidden ring-1 ring-amber-500/20">
                <div className="absolute -right-6 -top-6 w-32 h-32 bg-amber-500/10 rounded-full blur-3xl"></div>
                <div className="absolute top-0 right-0 px-5 py-2 bg-gradient-to-r from-amber-400 to-brand-orange text-zinc-950 text-[10px] font-black rounded-bl-2xl uppercase tracking-widest shadow-lg z-20">Paling Populer ⭐</div>
                
                <div>
                  <div className="flex justify-between items-start mb-6">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-300 to-brand-orange flex items-center justify-center shadow-xl shadow-amber-500/20 group-hover:scale-110 transition-transform">
                      <Award className="w-7 h-7 text-zinc-950" />
                    </div>
                    <span className="px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-[10px] font-bold text-amber-500 uppercase tracking-widest">Recommended</span>
                  </div>
                  
                  <h4 className="font-display font-black text-3xl text-amber-500 italic tracking-tighter">GOLD MEMBER ⭐</h4>
                  <p className="text-zinc-400 text-xs mt-2 font-medium leading-relaxed">{settings.vips.Gold.description}</p>
                  
                  <div className="my-8 space-y-1">
                    <span className="text-zinc-400 text-[10px] font-bold uppercase tracking-widest">Biaya Aktivasi</span>
                    <div className="flex items-baseline gap-1">
                      <h2 className="font-display font-black text-4xl text-white text-neon-amber">Rp{settings.vips.Gold.price.toLocaleString("id-ID")}</h2>
                      <span className="text-zinc-500 text-sm">/Bulan</span>
                    </div>
                  </div>

                  <div className="space-y-4 mb-10">
                    {settings.vips.Gold.features?.map((feature, idx) => (
                      <div key={idx} className="flex items-start gap-3">
                        <div className="w-5 h-5 rounded-full bg-amber-500/20 flex items-center justify-center shrink-0 mt-0.5">
                          <CheckCircle className="w-3 h-3 text-amber-500" />
                        </div>
                        <span className="text-xs text-zinc-200 leading-tight">{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-4">
                  {settings.vips.Gold.recommendation && (
                    <div className="p-3 rounded-xl bg-amber-500/5 border border-amber-500/10 italic text-[10px] text-amber-400/80">
                      &quot;{settings.vips.Gold.recommendation}&quot;
                    </div>
                  )}
                  <button 
                    onClick={() => handleBuyVip("Gold")}
                    disabled={user.vipMember.type === "Gold" || user.vipMember.type === "Platinum"}
                    className={`w-full py-4 rounded-2xl font-black text-xs transition-all duration-300 shadow-xl ${user.vipMember.type === "Gold" ? "bg-zinc-800 text-zinc-500 border border-zinc-700" : "bg-gradient-to-r from-amber-400 to-brand-orange text-zinc-950 hover:brightness-110 active:scale-95"}`}
                  >
                    {user.vipMember.type === "Gold" ? "Membership Aktif" : "AKTIFKAN GOLD SEKARANG"}
                  </button>
                </div>
              </div>

              {/* Platinum Card */}
              <div className="glass-card p-7 rounded-3xl border border-purple-500/20 relative flex flex-col justify-between hover:border-purple-500/50 transition-all duration-500 bg-zinc-950/40 group overflow-hidden">
                <div className="absolute -right-8 -top-8 w-32 h-32 bg-purple-500/5 rounded-full blur-3xl"></div>
                <div>
                  <div className="flex justify-between items-start mb-6">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center shadow-xl shadow-purple-500/20 group-hover:scale-110 transition-transform">
                      <Zap className="w-7 h-7 text-white" />
                    </div>
                    <span className="px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 text-[10px] font-bold text-purple-400 uppercase tracking-widest">Ultimate Tier 💎</span>
                  </div>
                  
                  <h4 className="font-display font-black text-3xl text-purple-400 italic tracking-tighter">PLATINUM MEMBER 💎</h4>
                  <p className="text-zinc-500 text-xs mt-2 font-medium leading-relaxed">{settings.vips.Platinum.description}</p>
                  
                  <div className="my-8 space-y-1">
                    <span className="text-zinc-500 text-[10px] font-bold uppercase tracking-widest">Biaya Aktivasi</span>
                    <div className="flex items-baseline gap-1">
                      <h2 className="font-display font-black text-4xl text-white">Rp{settings.vips.Platinum.price.toLocaleString("id-ID")}</h2>
                      <span className="text-zinc-600 text-sm">/Bulan</span>
                    </div>
                  </div>

                  <div className="space-y-4 mb-10">
                    {settings.vips.Platinum.features?.map((feature, idx) => (
                      <div key={idx} className="flex items-start gap-3">
                        <div className="w-5 h-5 rounded-full bg-purple-500/20 flex items-center justify-center shrink-0 mt-0.5">
                          <CheckCircle className="w-3 h-3 text-purple-400" />
                        </div>
                        <span className="text-xs text-zinc-300 leading-tight">{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-4">
                  {settings.vips.Platinum.recommendation && (
                    <div className="p-3 rounded-xl bg-purple-500/5 border border-purple-500/10 italic text-[10px] text-purple-400/70">
                      &quot;{settings.vips.Platinum.recommendation}&quot;
                    </div>
                  )}
                  <button 
                    onClick={() => handleBuyVip("Platinum")}
                    disabled={user.vipMember.type === "Platinum"}
                    className={`w-full py-4 rounded-2xl font-bold text-xs transition-all duration-300 ${user.vipMember.type === "Platinum" ? "bg-zinc-800 text-zinc-500 border border-zinc-700" : "bg-purple-600 hover:bg-purple-500 text-white shadow-lg shadow-purple-600/20 active:scale-95"}`}
                  >
                    {user.vipMember.type === "Platinum" ? "Membership Aktif" : "Beli Membership Platinum"}
                  </button>
                </div>
              </div>
            </div>

            {/* Comparison Table */}
            <div className="glass-card p-8 rounded-3xl border border-zinc-800 bg-zinc-950/20">
              <h4 className="font-display font-bold text-xl text-white mb-6 flex items-center gap-2">
                <Layout className="w-5 h-5 text-brand-orange" />
                PERBEDAAN SERVER & PERFORMA
              </h4>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-zinc-800">
                      <th className="py-4 px-4 text-zinc-500 font-bold uppercase tracking-wider">Membership</th>
                      <th className="py-4 px-4 text-zinc-500 font-bold uppercase tracking-wider">Jenis Server</th>
                      <th className="py-4 px-4 text-zinc-500 font-bold uppercase tracking-wider">Kecepatan</th>
                      <th className="py-4 px-4 text-zinc-500 font-bold uppercase tracking-wider">Potensi Checkout</th>
                      <th className="py-4 px-4 text-zinc-500 font-bold uppercase tracking-wider">Stabilitas</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-zinc-800/50 hover:bg-white/2 transition">
                      <td className="py-5 px-4 font-bold text-white">Silver</td>
                      <td className="py-5 px-4 text-zinc-400">Public Server</td>
                      <td className="py-5 px-4 text-zinc-400">Standar</td>
                      <td className="py-5 px-4 text-zinc-400">Standar</td>
                      <td className="py-5 px-4 text-zinc-400">Baik</td>
                    </tr>
                    <tr className="border-b border-zinc-800/50 hover:bg-white/2 transition bg-amber-500/5">
                      <td className="py-5 px-4 font-bold text-amber-500">Gold ⭐</td>
                      <td className="py-5 px-4 text-amber-500/80 font-medium">Private Server</td>
                      <td className="py-5 px-4 text-amber-500/80">Cepat</td>
                      <td className="py-5 px-4 text-amber-500/80">Tinggi</td>
                      <td className="py-5 px-4 text-amber-500/80">Sangat Baik</td>
                    </tr>
                    <tr className="hover:bg-white/2 transition">
                      <td className="py-5 px-4 font-bold text-purple-400">Platinum 💎</td>
                      <td className="py-5 px-4 text-purple-400/80 font-medium">VIP Dedicated Server</td>
                      <td className="py-5 px-4 text-purple-400/80">Sangat Cepat</td>
                      <td className="py-5 px-4 text-purple-400/80">Sangat Tinggi</td>
                      <td className="py-5 px-4 text-purple-400/80">Maksimal</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-10">
                <div className="space-y-4">
                  <h5 className="text-sm font-bold text-white flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-brand-orange" />
                    KENAPA MEMILIH GOLD & PLATINUM?
                  </h5>
                  <ul className="space-y-2.5">
                    {[
                      "Menggunakan server private sehingga performa lebih optimal.",
                      "Pemrosesan pesanan lebih cepat.",
                      "Penonton lebih stabil selama live.",
                      "Memiliki potensi interaksi dan checkout yang lebih baik.",
                      "Mengurangi risiko keterlambatan dan gangguan teknis.",
                      "Prioritas utama dibanding pengguna server publik."
                    ].map((item, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs text-zinc-400">
                        <div className="w-1.5 h-1.5 rounded-full bg-brand-orange mt-1.5 shrink-0" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="p-5 rounded-2xl bg-brand-orange/5 border border-brand-orange/20 flex flex-col justify-center items-center text-center">
                  <h6 className="font-display font-black text-xl text-brand-orange">SHOPEE LIVE BOOSTER</h6>
                  <p className="text-xs text-white/70 mt-2 font-medium italic">
                    &quot;Dominasikan Live Anda, Tingkatkan Penjualan Anda.&quot;
                  </p>
                  <p className="text-[10px] text-zinc-500 mt-6 max-w-xs leading-relaxed">
                    <span className="font-bold text-zinc-400">Catatan:</span> Performa live juga dipengaruhi oleh kualitas konten, koneksi internet, dan interaksi host selama siaran berlangsung.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* SUBTAB 5: SYSTEM REFERRAL */}
        {activeSubTab === "referral" && referralData && (
          <div className="glass-card p-6 rounded-2xl border border-brand-orange/10 flex flex-col gap-6">
            <div>
              <h3 className="font-display font-semibold text-xl text-white">Program Afiliasi / Referral</h3>
              <p className="text-zinc-400 text-sm mt-1">
                Undang teman Anda untuk bergabung dengan Shopee Live Booster dan raih komisi saldo nyata!
              </p>
            </div>

            {/* Display Codes */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl border border-zinc-800 bg-zinc-950/60">
                <span className="text-zinc-500 text-xs">Kode Referral Anda</span>
                <div className="flex items-center justify-between mt-1">
                  <h4 className="font-mono text-lg font-bold text-white tracking-wider">{user.referralCode}</h4>
                  <button 
                    onClick={() => copyToClipboard(user.referralCode)}
                    className="p-1.5 bg-white/5 hover:bg-white/10 rounded-lg text-zinc-300 transition"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="p-4 rounded-xl border border-zinc-800 bg-zinc-950/60">
                <span className="text-zinc-500 text-xs">Link Pendaftaran Referral</span>
                <div className="flex items-center justify-between mt-1 gap-2">
                  <p className="text-xxs font-mono text-zinc-400 truncate shrink select-all">
                    {`${window.location.origin}/#register?ref=${user.referralCode}`}
                  </p>
                  <button 
                    onClick={() => copyToClipboard(`${window.location.origin}/#register?ref=${user.referralCode}`)}
                    className="p-1.5 bg-white/5 hover:bg-white/10 rounded-lg text-zinc-300 transition shrink-0"
                  >
                    <Share2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Referral Stats Summary */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl border border-zinc-800 bg-zinc-900/30 text-center">
                <h3 className="font-mono font-bold text-2xl text-white">{referralData.totalReferrals}</h3>
                <p className="text-xs text-zinc-400 mt-1">Total Orang Terdaftar</p>
              </div>

              <div className="p-4 rounded-xl border border-zinc-800 bg-zinc-900/30 text-center">
                <h3 className="font-mono font-bold text-2xl text-brand-orange text-neon">{referralData.activeReferrals}</h3>
                <p className="text-xs text-zinc-400 mt-1">Referral Aktif (Bertransaksi)</p>
              </div>

              <div className="p-4 rounded-xl border border-zinc-800 bg-zinc-900/30 text-center">
                <h3 className="font-mono font-bold text-2xl text-emerald-400">Rp{referralData.bonusReferralAmount.toLocaleString("id-ID")}</h3>
                <p className="text-xs text-zinc-400 mt-1">Komisi / Aktivasi</p>
              </div>
            </div>

            {/* List of Referred Users */}
            <div className="border-t border-zinc-800 pt-4">
              <h4 className="font-display font-semibold text-base text-white mb-3">Daftar Pengguna Referral</h4>
              {referralData.referredUsers.length === 0 ? (
                <p className="text-xs text-zinc-500 italic">Anda belum memiliki downline terdaftar.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-zinc-800 text-zinc-500 font-medium">
                        <th className="py-2">Username</th>
                        <th className="py-2">Tanggal Gabung</th>
                        <th className="py-2 text-right">Status Aktivasi</th>
                      </tr>
                    </thead>
                    <tbody>
                      {referralData.referredUsers.map((ru, i) => (
                        <tr key={i} className="border-b border-zinc-800/40">
                          <td className="py-2 font-semibold text-white">@{ru.username}</td>
                          <td className="py-2 text-zinc-400">{new Date(ru.createdAt).toLocaleDateString("id-ID")}</td>
                          <td className="py-2 text-right">
                            <span className={`px-2 py-0.5 rounded-full font-semibold ${ru.isActivated ? "bg-emerald-500/15 text-emerald-400" : "bg-zinc-800 text-zinc-500"}`}>
                              {ru.isActivated ? "Aktif" : "Menunggu Selesai Transaksi"}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* SUBTAB 6: WITHDRAW COMMISSIONS */}
        {activeSubTab === "withdraw" && (
          <div className="glass-card p-6 rounded-2xl border border-brand-orange/10 flex flex-col gap-6">
            <div>
              <h3 className="font-display font-semibold text-xl text-white">Withdraw Komisi Referral</h3>
              <p className="text-zinc-400 text-sm mt-1">
                Pindahkan saldo komisi referral afiliasi Anda langsung ke Rekening Bank atau E-Wallet pribadi secara instan.
              </p>
            </div>

            <div className="p-4 bg-brand-orange/10 border border-brand-orange/30 rounded-xl flex justify-between items-center">
              <div>
                <p className="text-xs text-zinc-400">Total Saldo Afiliasi Tersedia</p>
                <h2 className="font-display font-bold text-2xl text-white mt-1 text-neon">
                  Rp{(user.referralBalance || 0).toLocaleString("id-ID")}
                </h2>
              </div>
              <div className="text-right text-xs text-zinc-500 font-medium">
                <p>Min. Withdraw: Rp{settings.minWithdraw.toLocaleString()}</p>
              </div>
            </div>

            <form onSubmit={handleWithdrawSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-zinc-300 text-sm font-medium mb-1.5">Nominal Penarikan (Rp)</label>
                  <input 
                    type="number" 
                    value={withdrawAmount}
                    onChange={(e) => setWithdrawAmount(e.target.value)}
                    min={settings.minWithdraw}
                    max={user.referralBalance}
                    className="w-full glass-input px-4 py-3 rounded-xl text-white text-sm"
                    placeholder={`Min. Rp${settings.minWithdraw.toLocaleString()}`}
                    required
                  />
                </div>

                <div>
                  <label className="block text-zinc-300 text-sm font-medium mb-1.5">Nama Bank / E-Wallet</label>
                  <input 
                    type="text" 
                    value={bankName}
                    onChange={(e) => setBankName(e.target.value)}
                    className="w-full glass-input px-4 py-3 rounded-xl text-white text-sm"
                    placeholder="BCA, Mandiri, DANA, GOPAY"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-zinc-300 text-sm font-medium mb-1.5">Nomor Rekening / HP Akun</label>
                  <input 
                    type="text" 
                    value={accountNumber}
                    onChange={(e) => setAccountNumber(e.target.value)}
                    className="w-full glass-input px-4 py-3 rounded-xl text-white text-sm"
                    placeholder="Contoh: 8472948293 / 0812345..."
                    required
                  />
                </div>

                <div>
                  <label className="block text-zinc-300 text-sm font-medium mb-1.5">Nama Pemilik Rekening</label>
                  <input 
                    type="text" 
                    value={accountName}
                    onChange={(e) => setAccountName(e.target.value)}
                    className="w-full glass-input px-4 py-3 rounded-xl text-white text-sm"
                    placeholder="Nama lengkap sesuai akun bank"
                    required
                  />
                </div>
              </div>

              <button 
                type="submit"
                disabled={user.referralBalance < settings.minWithdraw}
                className="w-full py-3 bg-brand-orange hover:bg-brand-orange/80 text-white font-semibold text-sm rounded-xl transition btn-neon disabled:opacity-50"
              >
                Ajukan Penarikan Dana (Withdraw)
              </button>
            </form>

            {/* History of withdrawals */}
            <div className="border-t border-zinc-800 pt-6">
              <h4 className="font-display font-semibold text-base text-white mb-3">Riwayat Penarikan Komisi</h4>
              {withdraws.length === 0 ? (
                <p className="text-xs text-zinc-500 italic">Belum ada riwayat penarikan.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-zinc-800 text-zinc-500">
                        <th className="py-2">ID Withdraw</th>
                        <th className="py-2">Tanggal</th>
                        <th className="py-2">Bank & Rekening</th>
                        <th className="py-2">Jumlah</th>
                        <th className="py-2 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {withdraws.map((wd) => (
                        <tr key={wd.id} className="border-b border-zinc-800/40">
                          <td className="py-2 font-mono text-xs text-zinc-300">{wd.id}</td>
                          <td className="py-2 text-zinc-400">{new Date(wd.createdAt).toLocaleDateString("id-ID")}</td>
                          <td className="py-2 text-zinc-300">
                            <strong>{wd.bankName}</strong> ({wd.accountNumber}) a/n {wd.accountName}
                          </td>
                          <td className="py-2 font-mono font-semibold text-white">Rp{wd.amount.toLocaleString("id-ID")}</td>
                          <td className="py-2 text-right">
                            <span className={`px-2 py-0.5 rounded-full font-semibold ${
                              wd.status === "Sukses" ? "bg-emerald-500/15 text-emerald-400" : 
                              wd.status === "Gagal" ? "bg-red-500/15 text-red-400" : 
                              wd.status === "Proses" ? "bg-blue-500/15 text-blue-400" :
                              "bg-amber-500/15 text-amber-400"
                            }`}>
                              {wd.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* SUBTAB 7: MY VOUCHERS */}
        {activeSubTab === "vouchers" && (
          <div className="glass-card p-6 rounded-2xl border border-brand-orange/10 flex flex-col gap-6">
            <div>
              <h3 className="font-display font-semibold text-xl text-white">Voucher Potongan Harga</h3>
              <p className="text-zinc-400 text-sm mt-1">
                Gunakan kode voucher promo di bawah ini saat melakukan pemesanan layanan Shopee Live Booster Anda.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {vouchers.map((v) => (
                <div 
                  key={v.id} 
                  className="p-5 border border-dashed border-brand-orange/30 bg-zinc-900/60 rounded-xl relative overflow-hidden flex flex-col justify-between hover:border-brand-orange/60 transition group"
                >
                  <div className="absolute -right-3 -top-3 w-16 h-16 bg-brand-orange/10 rounded-full flex items-center justify-center opacity-40 group-hover:scale-110 transition duration-300">
                    <BadgePercent className="w-8 h-8 text-brand-orange" />
                  </div>

                  <div>
                    <span className="text-xxs px-2 py-0.5 bg-brand-orange/20 text-brand-orange font-bold rounded-full">
                      VOUCHER AKTIF
                    </span>
                    <div className="flex items-center gap-2 mt-2">
                      <h3 className="font-mono font-bold text-xl text-white tracking-wider">{v.code}</h3>
                      <button 
                        onClick={() => copyToClipboard(v.code)}
                        className="p-1.5 bg-white/5 hover:bg-white/10 rounded-lg text-zinc-300 transition shrink-0"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <h2 className="font-display font-bold text-2xl text-brand-orange mt-2">
                      {v.discountType === "nominal" ? `Potongan Rp${v.value.toLocaleString("id-ID")}` : `Diskon ${v.value}%`}
                    </h2>

                    <p className="text-xs text-zinc-400 mt-2 leading-relaxed">
                      Minimal Belanja: <strong>Rp{v.minOrder.toLocaleString("id-ID")}</strong><br />
                      Maksimal Penggunaan: <strong>{v.maxUses} kali</strong> (Telah terpakai: {v.usesCount})
                    </p>
                  </div>

                  <p className="text-xxs text-zinc-500 mt-4 font-mono">
                    Berlaku s/d: {new Date(v.expiresAt).toLocaleDateString("id-ID")}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SUBTAB 8: ACCOUNT SETTINGS */}
        {activeSubTab === "profile" && (
          <div className="space-y-6">
            <div className="glass-card p-6 rounded-2xl border border-brand-orange/10">
              <h3 className="font-display font-semibold text-xl text-white mb-4">Pengaturan Profil</h3>
              <form onSubmit={handleUpdateProfile} className="space-y-4 max-w-lg">
                <div>
                  <label className="block text-zinc-300 text-sm font-medium mb-1.5">Username (Tidak dapat diubah)</label>
                  <input 
                    type="text" 
                    value={`@${user.username}`}
                    className="w-full glass-input px-4 py-3 rounded-xl text-zinc-500 text-sm bg-zinc-950 cursor-not-allowed"
                    disabled
                  />
                </div>

                <div>
                  <label className="block text-zinc-300 text-sm font-medium mb-1.5">Alamat Email Aktif</label>
                  <input 
                    type="email" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full glass-input px-4 py-3 rounded-xl text-white text-sm"
                    required
                  />
                </div>

                <div>
                  <label className="block text-zinc-300 text-sm font-medium mb-1.5">Nomor WhatsApp Aktif</label>
                  <input 
                    type="text" 
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    className="w-full glass-input px-4 py-3 rounded-xl text-white text-sm"
                    required
                  />
                </div>

                <button 
                  type="submit"
                  className="py-2.5 px-6 rounded-xl bg-brand-orange hover:bg-brand-orange/80 text-white font-semibold text-xs transition btn-neon"
                >
                  Simpan Perubahan Profil
                </button>
              </form>
            </div>

            <div className="glass-card p-6 rounded-2xl border border-brand-orange/10">
              <h3 className="font-display font-semibold text-xl text-white mb-4">Ganti Password Akun</h3>
              <form onSubmit={handleChangePassword} className="space-y-4 max-w-lg">
                <div>
                  <label className="block text-zinc-300 text-sm font-medium mb-1.5">Password Lama</label>
                  <input 
                    type="password" 
                    value={oldPassword}
                    onChange={(e) => setOldPassword(e.target.value)}
                    className="w-full glass-input px-4 py-3 rounded-xl text-white text-sm"
                    required
                  />
                </div>

                <div>
                  <label className="block text-zinc-300 text-sm font-medium mb-1.5">Password Baru</label>
                  <input 
                    type="password" 
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full glass-input px-4 py-3 rounded-xl text-white text-sm"
                    placeholder="Min 8 karakter, huruf besar & kecil, angka, simbol"
                    required
                  />
                </div>

                <div>
                  <label className="block text-zinc-300 text-sm font-medium mb-1.5">Konfirmasi Password Baru</label>
                  <input 
                    type="password" 
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full glass-input px-4 py-3 rounded-xl text-white text-sm"
                    required
                  />
                </div>

                <button 
                  type="submit"
                  className="py-2.5 px-6 rounded-xl bg-zinc-800 hover:bg-brand-orange text-white font-semibold text-xs border border-zinc-700 hover:border-brand-orange/40 transition"
                >
                  Perbarui Password Akun
                </button>
              </form>
            </div>
          </div>
        )}
      </motion.div>
    )}
  </AnimatePresence>
</main>
        </div>
      </div>

      {/* Bottom Navigation - Mobile Only */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-50 px-4 pb-6 pointer-events-none">
        <div className="bg-zinc-900/90 backdrop-blur-2xl border border-white/10 rounded-[2rem] flex justify-around items-end p-2 shadow-2xl shadow-brand-orange/10 pointer-events-auto max-w-md mx-auto">
          <button 
            onClick={() => setActiveSubTab("dashboard")}
            className={`flex flex-col items-center gap-1.5 p-3 transition-all rounded-2xl ${activeSubTab === "dashboard" ? "text-brand-orange bg-brand-orange/5" : "text-zinc-500"}`}
          >
            <Layout className="w-5 h-5" />
            <span className="text-[9px] font-black uppercase tracking-tighter">Beranda</span>
          </button>
          
          <button 
            onClick={() => setActiveSubTab("orders")}
            className={`flex flex-col items-center gap-1.5 p-3 transition-all rounded-2xl ${activeSubTab === "orders" ? "text-brand-orange bg-brand-orange/5" : "text-zinc-500"}`}
          >
            <Clock className="w-5 h-5" />
            <span className="text-[9px] font-black uppercase tracking-tighter">Pesanan</span>
          </button>

          <button 
            onClick={() => setActiveSubTab("topup")}
            className="flex flex-col items-center justify-center w-16 h-16 bg-brand-orange rounded-full text-white shadow-xl shadow-brand-orange/40 -translate-y-6 active:scale-90 transition-all btn-neon border-4 border-[#0a0a0b]"
          >
            <CreditCard className="w-7 h-7" />
            <span className="text-[8px] font-black uppercase mt-0.5">Top-Up</span>
          </button>

          <button 
            onClick={() => onNavigate("order")}
            className="flex flex-col items-center gap-1.5 p-3 transition-all rounded-2xl text-zinc-500 hover:text-brand-orange group"
          >
            <Zap className="w-5 h-5 text-brand-orange animate-pulse" />
            <span className="text-[9px] font-black uppercase tracking-tighter text-brand-orange group-hover:brightness-110">Booster</span>
          </button>
          
          <button 
            onClick={() => setActiveSubTab("profile")}
            className={`flex flex-col items-center gap-1.5 p-3 transition-all rounded-2xl ${activeSubTab === "profile" ? "text-brand-orange bg-brand-orange/5" : "text-zinc-500"}`}
          >
            <User className="w-5 h-5" />
            <span className="text-[9px] font-black uppercase tracking-tighter">Profil</span>
          </button>
        </div>
      </div>

      {/* VIP Payment Modal */}
      {showVipModal && selectedVipType && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-zinc-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="glass-card w-full max-w-lg p-6 rounded-3xl border border-brand-orange/20 relative overflow-hidden max-h-[90vh] overflow-y-auto">
            <div className="absolute -right-8 -top-8 w-32 h-32 bg-brand-orange/10 rounded-full blur-3xl"></div>
            
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-brand-orange/20 flex items-center justify-center">
                  <Award className="w-5 h-5 text-brand-orange" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-xl text-white">Pembayaran VIP {selectedVipType}</h3>
                  <p className="text-zinc-500 text-[10px] font-bold uppercase tracking-widest">Manual Transfer / QRIS</p>
                </div>
              </div>
              <button 
                onClick={() => setShowVipModal(false)}
                className="p-2 hover:bg-white/5 rounded-full text-zinc-500 hover:text-white transition"
              >
                <LogOut className="w-5 h-5 rotate-180" />
              </button>
            </div>

            <div className="space-y-6">
              <div className="p-4 bg-zinc-900/50 rounded-2xl border border-zinc-800 text-center">
                <p className="text-zinc-400 text-xs mb-2 uppercase font-bold tracking-widest">Total Tagihan</p>
                <h2 className="text-3xl font-black text-white">Rp{settings.vips[selectedVipType].price.toLocaleString("id-ID")}</h2>
                <div className="mt-4 flex items-center justify-center gap-2 px-4 py-2 bg-brand-orange/10 border border-brand-orange/20 rounded-xl text-brand-orange text-[10px] font-bold uppercase">
                  <AlertCircle className="w-3 h-3" />
                  Wajib Upload Bukti Transfer
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="text-white font-bold text-sm">Pilih Metode Pembayaran:</h4>
                <div className="grid grid-cols-1 gap-3">
                  {settings.qrisList.filter(q => q.isActive).map((qris) => (
                    <div key={qris.id} className="p-4 bg-zinc-900 rounded-2xl border border-zinc-800 flex flex-col items-center">
                      <p className="text-zinc-400 text-xs mb-4 font-bold uppercase tracking-widest">{qris.name}</p>
                      <div className="bg-white p-4 rounded-2xl mb-4">
                        {qris.qrCodeUrl ? (
                          <img src={qris.qrCodeUrl} alt="QRIS" className="w-48 h-48 object-contain" />
                        ) : (
                          <div className="w-48 h-48 bg-zinc-100 flex items-center justify-center text-zinc-400 text-xs text-center p-4">
                            QR Code Belum Diunggah Admin
                          </div>
                        )}
                      </div>
                      <p className="text-zinc-500 text-[10px] text-center max-w-xs">
                        Silakan scan QRIS di atas melalui aplikasi e-wallet atau mobile banking Anda.
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <form onSubmit={handleVipRequestSubmit} className="space-y-4">
                <div className="space-y-2">
                  <label className="block text-white font-bold text-sm">Upload Bukti Transfer:</label>
                  <div className="relative group">
                    <input 
                      type="file" 
                      accept="image/*"
                      onChange={(e) => handleFileChange(e, "vip")}
                      className="hidden"
                      id="vip-proof-upload"
                      required
                    />
                    <label 
                      htmlFor="vip-proof-upload"
                      className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-zinc-800 rounded-2xl cursor-pointer hover:border-brand-orange/50 hover:bg-brand-orange/5 transition group-hover:border-brand-orange/30"
                    >
                      {vipProof ? (
                        <div className="flex flex-col items-center p-4">
                          <CheckCircle className="w-8 h-8 text-emerald-500 mb-2" />
                          <p className="text-xs text-zinc-300 font-medium truncate max-w-[200px]">{vipProofName}</p>
                          <p className="text-[10px] text-emerald-500 mt-1 font-bold uppercase">Berhasil Diunggah</p>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center">
                          <Upload className="w-8 h-8 text-zinc-600 mb-2 group-hover:text-brand-orange transition" />
                          <p className="text-xs text-zinc-400 font-medium">Klik untuk pilih gambar bukti</p>
                          <p className="text-[10px] text-zinc-600 mt-1 uppercase font-bold">Maks 10MB (JPG, PNG)</p>
                        </div>
                      )}
                    </label>
                  </div>
                </div>

                <button 
                  type="submit"
                  disabled={loading || !vipProof}
                  className="w-full py-4 bg-brand-orange hover:bg-brand-orange/90 disabled:opacity-50 text-white font-black text-sm uppercase tracking-widest rounded-2xl shadow-xl shadow-brand-orange/20 transition flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                      Memproses...
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="w-5 h-5" />
                      Konfirmasi & Ajukan VIP
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Support Modal */}
      {showSupportModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-zinc-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="glass-card w-full max-w-md p-6 rounded-3xl border border-brand-orange/20 relative overflow-hidden">
            <div className="absolute -right-8 -top-8 w-32 h-32 bg-brand-orange/10 rounded-full blur-3xl"></div>
            
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-brand-orange/20 flex items-center justify-center">
                  <PhoneCall className="w-5 h-5 text-brand-orange" />
                </div>
                <h3 className="font-display font-bold text-xl text-white">Hubungi Admin</h3>
              </div>
              <button 
                onClick={() => setShowSupportModal(false)}
                className="p-2 hover:bg-white/5 rounded-full text-zinc-500 hover:text-white transition"
              >
                <LogOut className="w-5 h-5 rotate-180" />
              </button>
            </div>

            <div className="space-y-4">
              <p className="text-zinc-400 text-sm leading-relaxed">
                Butuh bantuan terkait pesanan, saldo, atau kendala lainnya? Admin kami siap membantu Anda setiap hari.
              </p>

              <div className="p-4 bg-zinc-900/50 rounded-2xl border border-zinc-800 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                      <MessageSquare className="w-4 h-4 text-emerald-400" />
                    </div>
                    <div>
                      <p className="text-xs text-zinc-500">WhatsApp Official</p>
                      <p className="text-sm font-bold text-white">+{settings.whatsappNumber}</p>
                    </div>
                  </div>
                  <a 
                    href={`https://wa.me/${settings.whatsappNumber}?text=Halo%20Admin,%20saya%20butuh%20bantuan%20dengan%20akun%20saya%20@${user.username}`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-[10px] uppercase rounded-lg transition"
                  >
                    Chat Sekarang
                  </a>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center">
                    <Settings className="w-4 h-4 text-indigo-400" />
                  </div>
                  <div>
                    <p className="text-xs text-zinc-500">Email Support</p>
                    <p className="text-sm font-bold text-white">{settings.contactEmail}</p>
                  </div>
                </div>
              </div>

              <button 
                onClick={() => setShowSupportModal(false)}
                className="w-full py-3 bg-zinc-800 hover:bg-zinc-700 text-white font-bold text-xs rounded-xl transition mt-2"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
