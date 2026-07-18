import React, { useState, useEffect } from "react";
import { 
  User as UserType, 
  Order, 
  TopUp, 
  Withdraw, 
  WebsiteSettings, 
  Voucher,
  PricingTier,
  DurationPricing
} from "../types.ts";
import { 
  ShieldAlert, Users, Award, TrendingUp, AlertCircle, CheckCircle, 
  Settings, Database, CreditCard, Clock, BadgePercent, ChevronRight, 
  Edit3, Trash2, Plus, RefreshCw, Download, Upload, Save, HelpCircle,
  Eye, FileSpreadsheet, Lock, Image, Layout, Zap
} from "lucide-react";
import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from "recharts";

interface AdminDashboardProps {
  user: UserType;
  token: string;
  settings: WebsiteSettings;
  onUpdateSettings: (updatedSettings: WebsiteSettings) => void;
}

export default function AdminDashboard({ 
  user, 
  token, 
  settings, 
  onUpdateSettings 
}: AdminDashboardProps) {
  const [activeAdminTab, setActiveAdminTab] = useState<string>("overview");
  const [confirmModal, setConfirmModal] = useState<{ isOpen: boolean; title: string; message: string; onConfirm: () => void } | null>(null);
  const [adminStats, setAdminStats] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Administrative Datasets
  const [orders, setOrders] = useState<Order[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [topups, setTopups] = useState<any[]>([]);
  const [vipRequests, setVipRequests] = useState<any[]>([]);
  const [withdraws, setWithdraws] = useState<any[]>([]);
  const [vouchers, setVouchers] = useState<Voucher[]>([]);

  // Filtering
  const [orderSearch, setOrderSearch] = useState<string>("");
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>("");
  const [userSearch, setUserSearch] = useState<string>("");

  // DB Backup/Restore
  const [backupJson, setBackupJson] = useState<string>("");

  // Edit / Add Modal States
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [editUserBalance, setEditUserBalance] = useState<string>("");
  const [editUserVipType, setEditUserVipType] = useState<string>("Regular");
  const [editUserVipDays, setEditUserVipDays] = useState<string>("30");

  // Website setting configs (Admin editable states)
  const [webName, setWebName] = useState<string>(settings.websiteName);
  const [logoUrl, setLogoUrl] = useState<string>(settings.logoUrl || "");
  const [logoBase64, setLogoBase64] = useState<string | null>(null);
  const [logoFilename, setLogoFilename] = useState<string>("");
  const [bannerUrl, setBannerUrl] = useState<string>(settings.bannerUrl || "");
  const [bannerBase64, setBannerBase64] = useState<string | null>(null);
  const [bannerFilename, setBannerFilename] = useState<string>("");
  const [bannerText, setBannerText] = useState<string>(settings.bannerText);
  const [waNum, setWaNum] = useState<string>(settings.whatsappNumber);
  const [emailSupport, setEmailSupport] = useState<string>(settings.contactEmail);
  const [minWD, setMinWD] = useState<number>(settings.minWithdraw);
  const [bonusRef, setBonusRef] = useState<number>(settings.bonusReferral);
  const [minTP, setMinTP] = useState<number>(settings.minTopUp);
  const [maxTP, setMaxTP] = useState<number>(settings.maxTopUp);
  const [adminFee, setAdminFee] = useState<number>(settings.adminFee || 0);
  
  // SEO Meta Configs
  const [seoTitle, setSeoTitle] = useState<string>(settings.seo.title);
  const [seoDesc, setSeoDesc] = useState<string>(settings.seo.description);
  const [seoKeywords, setSeoKeywords] = useState<string>(settings.seo.keywords || "");
  const [footerText, setFooterText] = useState<string>(settings.footerText);
  const [copyright, setCopyright] = useState<string>(settings.copyright || "");

  // VIP Configs
  const [vipSilver, setVipSilver] = useState(settings.vips.Silver);
  const [vipGold, setVipGold] = useState(settings.vips.Gold);
  const [vipPlatinum, setVipPlatinum] = useState(settings.vips.Platinum);

  // FAQ Configs
  const [faqs, setFaqs] = useState(settings.faq || []);

  // Theme Configs
  const [primaryColor, setPrimaryColor] = useState(settings.themeColor?.primary || "#FF5722");
  const [secondaryColor, setSecondaryColor] = useState(settings.themeColor?.secondary || "#FFFFFF");
  const [vapidKey, setVapidKey] = useState(settings.firebaseVapidKey || "");

  // QRIS Admin configs
  const [newQrisName, setNewQrisName] = useState<string>("");
  const [newQrisUrl, setNewQrisUrl] = useState<string>("");
  const [newQrisBase64, setNewQrisBase64] = useState<string | null>(null);
  const [newQrisFilename, setNewQrisFilename] = useState<string>("");

  // Voucher Admin configs
  const [newVchCode, setNewVchCode] = useState<string>("");
  const [newVchType, setNewVchType] = useState<"percent" | "nominal">("percent");
  const [newVchVal, setNewVchVal] = useState<string>("");
  const [newVchMinOrder, setNewVchMinOrder] = useState<string>("");
  const [newVchMaxUses, setNewVchMaxUses] = useState<string>("");
  const [newVchExpiry, setNewVchExpiry] = useState<string>("");

  // Pricing Admin configs
  const [pricingTiers, setPricingTiers] = useState<PricingTier[]>(settings.pricing);
  const [durationPricings, setDurationPricings] = useState<DurationPricing[]>(settings.durationPricing || []);

  // Chart timeframe state
  const [chartTimeframe, setChartTimeframe] = useState<"daily" | "weekly">("daily");

  // Helper to compute daily/weekly data
  const getChartData = () => {
    if (!orders || orders.length === 0) {
      return [];
    }

    const validOrders = orders.filter(
      (o) => o.status !== "Dibatalkan" && o.status !== "Menunggu Pembayaran"
    );

    if (chartTimeframe === "daily") {
      // Past 7 days
      const data = [];
      for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const dateStr = d.toLocaleDateString("id-ID", { day: "numeric", month: "short" });
        const startOfDay = new Date(d.setHours(0, 0, 0, 0));
        const endOfDay = new Date(d.setHours(23, 59, 59, 999));

        const dailyOrders = validOrders.filter((o) => {
          const oDate = new Date(o.createdAt);
          return oDate >= startOfDay && oDate <= endOfDay;
        });

        const revenue = dailyOrders.reduce((sum, o) => sum + o.totalPayment, 0);
        data.push({
          label: dateStr,
          "Pendapatan (Rp)": revenue,
          "Jumlah Order": dailyOrders.length,
        });
      }
      return data;
    } else {
      // Past 6 weeks
      const data = [];
      for (let i = 5; i >= 0; i--) {
        const now = new Date();
        const endOfWeek = new Date(now.getTime() - i * 7 * 24 * 60 * 60 * 1000);
        const startOfWeek = new Date(now.getTime() - (i + 1) * 7 * 24 * 60 * 60 * 1000);

        const startOfWeekZero = new Date(startOfWeek.setHours(0, 0, 0, 0));
        const endOfWeekMax = new Date(endOfWeek.setHours(23, 59, 59, 999));

        const label = `${startOfWeekZero.toLocaleDateString("id-ID", { day: "numeric", month: "short" })} - ${endOfWeekMax.toLocaleDateString("id-ID", { day: "numeric", month: "short" })}`;

        const weeklyOrders = validOrders.filter((o) => {
          const oDate = new Date(o.createdAt);
          return oDate >= startOfWeekZero && oDate <= endOfWeekMax;
        });

        const revenue = weeklyOrders.reduce((sum, o) => sum + o.totalPayment, 0);
        data.push({
          label: label,
          "Pendapatan (Rp)": revenue,
          "Jumlah Order": weeklyOrders.length,
        });
      }
      return data;
    }
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-zinc-950/95 border border-brand-orange/30 p-4 rounded-xl shadow-2xl backdrop-blur-md">
          <p className="text-zinc-400 font-medium text-xs mb-2">{label}</p>
          {payload.map((entry: any, index: number) => (
            <div key={index} className="flex items-center gap-6 justify-between text-xs my-1">
              <span className="flex items-center gap-2" style={{ color: entry.color }}>
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
                {entry.name}:
              </span>
              <span className="font-mono font-bold text-white">
                {entry.name.includes("Pendapatan") 
                  ? `Rp${entry.value.toLocaleString("id-ID")}` 
                  : `${entry.value} order`}
              </span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  

  const DashboardSkeleton = () => (
    <div className="space-y-8 animate-pulse w-full">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-28 bg-zinc-800/30 rounded-xl border border-zinc-800/50" />
        ))}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 h-96 bg-zinc-800/20 rounded-2xl border border-zinc-800/50" />
        <div className="h-96 bg-zinc-800/20 rounded-2xl border border-zinc-800/50" />
      </div>
    </div>
  );

  const TableSkeleton = () => (
    <div className="space-y-4 animate-pulse w-full">
      <div className="flex justify-between items-center mb-6">
        <div className="w-48 h-8 bg-zinc-800/50 rounded-lg" />
        <div className="flex gap-2">
          <div className="w-32 h-8 bg-zinc-800/50 rounded-lg" />
          <div className="w-24 h-8 bg-zinc-800/50 rounded-lg" />
        </div>
      </div>
      <div className="border border-zinc-800 bg-zinc-900/30 rounded-2xl overflow-hidden">
        <div className="h-12 bg-zinc-800/50 border-b border-zinc-800" />
        {[...Array(8)].map((_, i) => (
          <div key={i} className="h-16 bg-zinc-800/20 border-b border-zinc-800/50 flex items-center px-4 gap-4">
               <div className="w-12 h-4 bg-zinc-700/50 rounded" />
               <div className="flex-1 h-4 bg-zinc-700/50 rounded" />
               <div className="flex-1 h-4 bg-zinc-700/50 rounded" />
               <div className="flex-1 h-4 bg-zinc-700/50 rounded" />
               <div className="w-24 h-8 bg-zinc-700/50 rounded" />
          </div>
        ))}
      </div>
    </div>
  );

useEffect(() => {
    fetchAdminStats();
    fetchAdminDataset();
  }, [activeAdminTab]);

  useEffect(() => {
    setWebName(settings.websiteName);
    setLogoUrl(settings.logoUrl || "");
    setBannerUrl(settings.bannerUrl || "");
    setBannerText(settings.bannerText);
    setWaNum(settings.whatsappNumber);
    setEmailSupport(settings.contactEmail);
    setMinWD(settings.minWithdraw);
    setBonusRef(settings.bonusReferral);
    setMinTP(settings.minTopUp);
    setMaxTP(settings.maxTopUp);
    setAdminFee(settings.adminFee || 0);
    setSeoTitle(settings.seo.title);
    setSeoDesc(settings.seo.description);
    setSeoKeywords(settings.seo.keywords || "");
    setFooterText(settings.footerText);
    setCopyright(settings.copyright || "");
    setVipSilver(settings.vips.Silver);
    setVipGold(settings.vips.Gold);
    setVipPlatinum(settings.vips.Platinum);
    setFaqs(settings.faq || []);
    setPricingTiers(settings.pricing);
    setDurationPricings(settings.durationPricing || []);
    setPrimaryColor(settings.themeColor?.primary || "#FF5722");
    setSecondaryColor(settings.themeColor?.secondary || "#FFFFFF");
  }, [settings]);

  const fetchAdminStats = async () => {
    try {
      const res = await fetch("/api/admin/stats", {
        headers: { "Authorization": `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) setAdminStats(data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchAdminDataset = async () => {
    setLoading(true);
    setError(null);
    try {
      if (activeAdminTab === "orders" || activeAdminTab === "overview") {
        const res = await fetch("/api/admin/orders", {
          headers: { "Authorization": `Bearer ${token}` }
        });
        const data = await res.json();
        if (res.ok) setOrders(data);
      }

      if (activeAdminTab === "users") {
        const res = await fetch("/api/admin/users", {
          headers: { "Authorization": `Bearer ${token}` }
        });
        const data = await res.json();
        if (res.ok) setUsers(data);
      }

      if (activeAdminTab === "topups") {
        const res = await fetch("/api/admin/topups", {
          headers: { "Authorization": `Bearer ${token}` }
        });
        const data = await res.json();
        if (res.ok) setTopups(data);
      }

      if (activeAdminTab === "withdraws") {
        const res = await fetch("/api/admin/withdraws", {
          headers: { "Authorization": `Bearer ${token}` }
        });
        const data = await res.json();
        if (res.ok) setWithdraws(data);
      }

      if (activeAdminTab === "vips") {
        const res = await fetch("/api/admin/vip-requests", {
          headers: { "Authorization": `Bearer ${token}` }
        });
        const data = await res.json();
        if (res.ok) setVipRequests(data);
      }

      if (activeAdminTab === "vouchers") {
        const res = await fetch("/api/admin/vouchers/manage", {
          headers: { "Authorization": `Bearer ${token}` }
        }).catch(() => null);
        if (res && res.ok) {
          const data = await res.json();
          setVouchers(data || []);
        } else {
          // Default fallbacks
          setVouchers([
            { id: "v1", code: "BOOSTERBARU", discountType: "nominal", value: 15000, minOrder: 50000, usesCount: 0, maxUses: 100, isActive: true, expiresAt: new Date(Date.now() + 30*24*60*60*1000).toISOString() },
            { id: "v2", code: "SALE50", discountType: "percent", value: 10, minOrder: 30000, usesCount: 0, maxUses: 50, isActive: true, expiresAt: new Date(Date.now() + 15*24*60*60*1000).toISOString() }
          ]);
        }
      }
    } catch (err: any) {
      setError("Gagal mengambil data dari server");
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmVip = async (requestId: string, status: "Sukses" | "Gagal") => {
    setError(null);
    setSuccess(null);
    try {
      const res = await fetch("/api/admin/confirm-vip", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ requestId, status })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal memproses VIP");

      setSuccess(`Permintaan VIP berhasil ${status === "Sukses" ? "dikonfirmasi" : "ditolak"}.`);
      fetchAdminDataset();
      fetchAdminStats();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, status: string) => {
    setError(null);
    setSuccess(null);
    try {
      const res = await fetch(`/api/admin/orders/${orderId}/status`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal mengupdate status");

      setSuccess(`Status pesanan ${orderId} berhasil diubah.`);
      fetchAdminDataset();
      fetchAdminStats();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleVerifyTopUp = async (tpId: string, status: "Pending" | "Proses" | "Sukses" | "Gagal") => {
    setError(null);
    setSuccess(null);
    try {
      const res = await fetch(`/api/admin/topups/${tpId}/verify`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal memproses verifikasi");

      setSuccess(`Status Top Up ${tpId} berhasil diubah menjadi: ${status}`);
      fetchAdminDataset();
      fetchAdminStats();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleVerifyWithdraw = async (wdId: string, status: "Pending" | "Proses" | "Sukses" | "Gagal") => {
    setError(null);
    setSuccess(null);
    try {
      const res = await fetch(`/api/admin/withdraws/${wdId}/verify`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal memproses withdraw");

      setSuccess(`Status Penarikan ${wdId} berhasil diubah menjadi: ${status}`);
      fetchAdminDataset();
      fetchAdminStats();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleEditUserSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUserId) return;

    setError(null);
    setSuccess(null);
    try {
      // 1. Update user balance
      const balanceRes = await fetch(`/api/admin/users/${editingUserId}/update-balance`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ balance: editUserBalance })
      });
      const balanceData = await balanceRes.json();
      if (!balanceRes.ok) throw new Error(balanceData.error || "Gagal mengupdate saldo");

      // 2. Update user VIP
      const vipRes = await fetch(`/api/admin/users/${editingUserId}/update-vip`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ vipType: editUserVipType, durationDays: editUserVipDays })
      });
      const vipData = await vipRes.json();
      if (!vipRes.ok) throw new Error(vipData.error || "Gagal mengupdate VIP");

      setSuccess("Data pengguna berhasil diperbarui!");
      setEditingUserId(null);
      fetchAdminDataset();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      const res = await fetch("/api/admin/settings/update", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          websiteName: webName,
          logoUrl,
          logoBase64,
          logoFilename,
          bannerUrl,
          bannerBase64,
          bannerFilename,
          bannerText,
          whatsappNumber: waNum,
          contactEmail: emailSupport,
          minWithdraw: minWD,
          bonusReferral: bonusRef,
          minTopUp: minTP,
          maxTopUp: maxTP,
          adminFee,
          pricing: pricingTiers,
          durationPricing: durationPricings,
          vips: {
            Silver: vipSilver,
            Gold: vipGold,
            Platinum: vipPlatinum
          },
          faq: faqs,
          themeColor: {
            primary: primaryColor,
            secondary: secondaryColor
          },
          firebaseVapidKey: vapidKey,
          copyright,
          seo: {
            title: seoTitle,
            description: seoDesc,
            keywords: seoKeywords
          },
          footerText
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal mengupdate pengaturan");

      setSuccess("Pengaturan website berhasil diperbarui secara permanen!");
      setLogoBase64(null);
      setBannerBase64(null);
      
      if (data.settings) {
        setLogoUrl(data.settings.logoUrl || "");
        setBannerUrl(data.settings.bannerUrl || "");
      }
      
      // Refresh configurations in App.tsx
      onUpdateSettings(data.settings || {
        ...settings,
        websiteName: webName,
        logoUrl: data.logoUrl || logoUrl,
        bannerUrl: data.bannerUrl || bannerUrl,
        bannerText,
        whatsappNumber: waNum,
        contactEmail: emailSupport,
        minWithdraw: minWD,
        bonusReferral: bonusRef,
        minTopUp: minTP,
        maxTopUp: maxTP,
        adminFee,
        pricing: pricingTiers,
        durationPricing: durationPricings,
        vips: {
          Silver: vipSilver,
          Gold: vipGold,
          Platinum: vipPlatinum
        },
        faq: faqs,
        themeColor: {
          primary: primaryColor,
          secondary: secondaryColor
        },
        copyright,
        seo: {
          title: seoTitle,
          description: seoDesc,
          keywords: seoKeywords
        },
        footerText
      });
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAddQris = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    try {
      const res = await fetch("/api/admin/qris/manage", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          action: "add",
          name: newQrisName,
          qrCodeUrl: newQrisUrl,
          qrBase64: newQrisBase64,
          qrFilename: newQrisFilename,
          isActive: true
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal menambah QRIS");

      setSuccess("Metode QRIS Manual berhasil ditambahkan.");
      setNewQrisName("");
      setNewQrisUrl("");
      setNewQrisBase64(null);
      setNewQrisFilename("");
      
      // Refresh settings
      const settingsRes = await fetch("/api/settings");
      const sData = await settingsRes.json();
      if (settingsRes.ok) onUpdateSettings(sData);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleDeleteQris = (qrisId: string) => {
    setError(null);
    setSuccess(null);
    setConfirmModal({
      isOpen: true,
      title: "Hapus QRIS",
      message: "Yakin ingin menghapus metode pembayaran QRIS ini?",
      onConfirm: async () => {
        try {
          const res = await fetch("/api/admin/qris/manage", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify({
              action: "delete",
              qrisId
            })
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || "Gagal menghapus QRIS");

          setSuccess("Metode QRIS dihapus.");
          // Refresh settings
          const settingsRes = await fetch("/api/settings");
          const sData = await settingsRes.json();
          if (settingsRes.ok) onUpdateSettings(sData);
        } catch (err: any) {
          setError(err.message);
        } finally {
          setConfirmModal(null);
        }
      }
    });
  };

  const handleAddVoucher = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    try {
      const res = await fetch("/api/admin/vouchers/manage", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          action: "add",
          code: newVchCode,
          discountType: newVchType,
          value: newVchVal,
          minOrder: newVchMinOrder,
          maxUses: newVchMaxUses,
          isActive: true,
          expiresAt: newVchExpiry
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal menambah voucher");

      setSuccess("Kode Voucher baru berhasil ditambahkan!");
      setNewVchCode("");
      setNewVchVal("");
      setNewVchMinOrder("");
      setNewVchMaxUses("");
      setNewVchExpiry("");
      fetchAdminDataset();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleDeleteVoucher = (vchId: string) => {
    setError(null);
    setSuccess(null);
    setConfirmModal({
      isOpen: true,
      title: "Hapus Voucher",
      message: "Yakin ingin menghapus voucher promo ini secara permanen?",
      onConfirm: async () => {
        try {
          const res = await fetch("/api/admin/vouchers/manage", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify({
              action: "delete",
              id: vchId
            })
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || "Gagal menghapus voucher");

          setSuccess("Voucher berhasil dihapus.");
          fetchAdminDataset();
        } catch (err: any) {
          setError(err.message);
        } finally {
          setConfirmModal(null);
        }
      }
    });
  };

  const handleDeleteOrder = (orderId: string) => {
    setError(null);
    setSuccess(null);
    setConfirmModal({
      isOpen: true,
      title: "Hapus Pesanan",
      message: `Hapus pesanan #${orderId}? Data pesanan akan hilang selamanya.`,
      onConfirm: async () => {
        try {
          const res = await fetch(`/api/admin/orders/${orderId}/delete`, {
            method: "POST",
            headers: { "Authorization": `Bearer ${token}` }
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || "Gagal menghapus pesanan");
          setSuccess("Pesanan berhasil dihapus.");
          fetchAdminDataset();
        } catch (err: any) {
          setError(err.message);
        } finally {
          setConfirmModal(null);
        }
      }
    });
  };

  const handleDeleteUser = (userId: string, username: string) => {
    setError(null);
    setSuccess(null);
    setConfirmModal({
      isOpen: true,
      title: "Hapus Pengguna",
      message: `Hapus akun @${username}? Semua data terkait user ini akan tetap ada (order dll) tapi user tidak bisa login.`,
      onConfirm: async () => {
        try {
          const res = await fetch(`/api/admin/users/${userId}/delete`, {
            method: "POST",
            headers: { "Authorization": `Bearer ${token}` }
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || "Gagal menghapus pengguna");
          setSuccess("Pengguna berhasil dihapus.");
          fetchAdminDataset();
        } catch (err: any) {
          setError(err.message);
        } finally {
          setConfirmModal(null);
        }
      }
    });
  };

  const handleAddPricingTier = () => {
    setPricingTiers([...pricingTiers, { minViews: 0, maxViews: 0, pricePerView: 0, duration: 0 }]);
  };

  const handleRemovePricingTier = (index: number) => {
    setPricingTiers(pricingTiers.filter((_, i) => i !== index));
  };

  const handlePricingTierChange = (index: number, field: keyof PricingTier, value: number) => {
    const updated = [...pricingTiers];
    updated[index] = { ...updated[index], [field]: value };
    setPricingTiers(updated);
  };

  const handleAddDurationPricing = () => {
    setDurationPricings([...durationPricings, { minutes: 0, price: 0 }]);
  };

  const handleRemoveDurationPricing = (index: number) => {
    setDurationPricings(durationPricings.filter((_, i) => i !== index));
  };

  const handleDurationPricingChange = (index: number, field: keyof DurationPricing, value: number) => {
    const updated = [...durationPricings];
    updated[index] = { ...updated[index], [field]: value };
    setDurationPricings(updated);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: "logo" | "banner" | "qris") => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        if (type === "logo") {
          setLogoBase64(base64);
          setLogoFilename(file.name);
        } else if (type === "banner") {
          setBannerBase64(base64);
          setBannerFilename(file.name);
        } else if (type === "qris") {
          setNewQrisBase64(base64);
          setNewQrisFilename(file.name);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRestoreDatabase = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    if (!backupJson.trim()) return;

    setConfirmModal({
      isOpen: true,
      title: "Pulihkan Database",
      message: "⚠️ WARNING: Ini akan mengganti seluruh isi database saat ini. Seluruh data transaksi, users, dan settings akan ditimpa. Lanjutkan?",
      onConfirm: async () => {
        try {
          const res = await fetch("/api/admin/db/restore", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify({ backupJsonString: backupJson })
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || "Gagal merestore database");

          setSuccess("Database berhasil di-restore kembali!");
          setBackupJson("");
          setActiveAdminTab("overview");
        } catch (err: any) {
          setError(err.message);
        } finally {
          setConfirmModal(null);
        }
      }
    });
  };

  const downloadBackup = () => {
    window.open(`/api/admin/db/backup?token=${token}`, "_blank");
  };

  const filteredOrders = orders.filter((order) => {
    const query = orderSearch.toLowerCase();
    const matchesSearch = 
      order.id.toLowerCase().includes(query) ||
      order.usernameShopee.toLowerCase().includes(query) ||
      order.userId.toLowerCase().includes(query);
    
    const matchesStatus = orderStatusFilter ? order.status === orderStatusFilter : true;
    return matchesSearch && matchesStatus;
  });

  const filteredUsers = users.filter((u) => {
    const query = userSearch.toLowerCase();
    return u.username.toLowerCase().includes(query) || u.email.toLowerCase().includes(query) || u.whatsapp.includes(query);
  });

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

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
      {/* Side Navigation */}
      <div className="lg:col-span-1 flex flex-col gap-2">
        <div className="glass-card p-6 rounded-2xl border border-brand-orange/30 flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-brand-orange/10 border border-brand-orange/30 flex items-center justify-center">
            <Lock className="w-5 h-5 text-brand-orange" />
          </div>
          <div>
            <h3 className="font-display font-semibold text-white">Administrator</h3>
            <p className="text-zinc-500 text-xs">Akses Penuh Sistem</p>
          </div>
        </div>

        <div className="glass-card p-4 rounded-2xl flex flex-col gap-1">
          <button 
            onClick={() => setActiveAdminTab("overview")}
            className={`w-full flex items-center gap-3 px-4 py-3 text-sm transition-all font-medium ${activeAdminTab === "overview" ? "bg-white/5 text-brand-orange border-l-2 border-brand-orange pl-3.5 rounded-r-xl rounded-l-none" : "text-gray-400 hover:bg-white/5 hover:text-white rounded-xl"}`}
          >
            <TrendingUp className="w-4 h-4" />
            Statistik & Overview
          </button>

          <button 
            onClick={() => setActiveAdminTab("orders")}
            className={`w-full flex items-center gap-3 px-4 py-3 text-sm transition-all font-medium ${activeAdminTab === "orders" ? "bg-white/5 text-brand-orange border-l-2 border-brand-orange pl-3.5 rounded-r-xl rounded-l-none" : "text-gray-400 hover:bg-white/5 hover:text-white rounded-xl"}`}
          >
            <Clock className="w-4 h-4" />
            Kelola Pesanan
          </button>

          <button 
            onClick={() => setActiveAdminTab("users")}
            className={`w-full flex items-center gap-3 px-4 py-3 text-sm transition-all font-medium ${activeAdminTab === "users" ? "bg-white/5 text-brand-orange border-l-2 border-brand-orange pl-3.5 rounded-r-xl rounded-l-none" : "text-gray-400 hover:bg-white/5 hover:text-white rounded-xl"}`}
          >
            <Users className="w-4 h-4" />
            Kelola Pengguna
          </button>

          <button 
            onClick={() => setActiveAdminTab("topups")}
            className={`w-full flex items-center gap-3 px-4 py-3 text-sm transition-all font-medium ${activeAdminTab === "topups" ? "bg-white/5 text-brand-orange border-l-2 border-brand-orange pl-3.5 rounded-r-xl rounded-l-none" : "text-gray-400 hover:bg-white/5 hover:text-white rounded-xl"}`}
          >
            <CreditCard className="w-4 h-4" />
            Verifikasi Top Up
          </button>

          <button 
            onClick={() => setActiveAdminTab("withdraws")}
            className={`w-full flex items-center gap-3 px-4 py-3 text-sm transition-all font-medium ${activeAdminTab === "withdraws" ? "bg-white/5 text-brand-orange border-l-2 border-brand-orange pl-3.5 rounded-r-xl rounded-l-none" : "text-gray-400 hover:bg-white/5 hover:text-white rounded-xl"}`}
          >
            <RefreshCw className="w-4 h-4" />
            Verifikasi Withdraw
          </button>

          <button 
            onClick={() => setActiveAdminTab("vips")}
            className={`w-full flex items-center gap-3 px-4 py-3 text-sm transition-all font-medium ${activeAdminTab === "vips" ? "bg-white/5 text-brand-orange border-l-2 border-brand-orange pl-3.5 rounded-r-xl rounded-l-none" : "text-gray-400 hover:bg-white/5 hover:text-white rounded-xl"}`}
          >
            <Zap className="w-4 h-4" />
            Verifikasi VIP
          </button>

          <button 
            onClick={() => setActiveAdminTab("pricing")}
            className={`w-full flex items-center gap-3 px-4 py-3 text-sm transition-all font-medium ${activeAdminTab === "pricing" ? "bg-white/5 text-brand-orange border-l-2 border-brand-orange pl-3.5 rounded-r-xl rounded-l-none" : "text-gray-400 hover:bg-white/5 hover:text-white rounded-xl"}`}
          >
            <Award className="w-4 h-4" />
            Kelola Harga Tiers
          </button>

          <button 
            onClick={() => setActiveAdminTab("vouchers")}
            className={`w-full flex items-center gap-3 px-4 py-3 text-sm transition-all font-medium ${activeAdminTab === "vouchers" ? "bg-white/5 text-brand-orange border-l-2 border-brand-orange pl-3.5 rounded-r-xl rounded-l-none" : "text-gray-400 hover:bg-white/5 hover:text-white rounded-xl"}`}
          >
            <BadgePercent className="w-4 h-4" />
            Kelola Voucher Promo
          </button>

          <button 
            onClick={() => setActiveAdminTab("qris")}
            className={`w-full flex items-center gap-3 px-4 py-3 text-sm transition-all font-medium ${activeAdminTab === "qris" ? "bg-white/5 text-brand-orange border-l-2 border-brand-orange pl-3.5 rounded-r-xl rounded-l-none" : "text-gray-400 hover:bg-white/5 hover:text-white rounded-xl"}`}
          >
            <CreditCard className="w-4 h-4" />
            Kelola QRIS Manual
          </button>

          <button 
            onClick={() => setActiveAdminTab("vips_faq")}
            className={`w-full flex items-center gap-3 px-4 py-3 text-sm transition-all font-medium ${activeAdminTab === "vips_faq" ? "bg-white/5 text-brand-orange border-l-2 border-brand-orange pl-3.5 rounded-r-xl rounded-l-none" : "text-gray-400 hover:bg-white/5 hover:text-white rounded-xl"}`}
          >
            <ShieldAlert className="w-4 h-4" />
            VIP, FAQ & Tampilan
          </button>

          <button 
            onClick={() => setActiveAdminTab("settings")}
            className={`w-full flex items-center gap-3 px-4 py-3 text-sm transition-all font-medium ${activeAdminTab === "settings" ? "bg-white/5 text-brand-orange border-l-2 border-brand-orange pl-3.5 rounded-r-xl rounded-l-none" : "text-gray-400 hover:bg-white/5 hover:text-white rounded-xl"}`}
          >
            <Settings className="w-4 h-4" />
            Pengaturan Website
          </button>

          <button 
            onClick={() => setActiveAdminTab("backup")}
            className={`w-full flex items-center gap-3 px-4 py-3 text-sm transition-all font-medium ${activeAdminTab === "backup" ? "bg-white/5 text-brand-orange border-l-2 border-brand-orange pl-3.5 rounded-r-xl rounded-l-none" : "text-gray-400 hover:bg-white/5 hover:text-white rounded-xl"}`}
          >
            <Database className="w-4 h-4" />
            Backup & Restore DB
          </button>
        </div>
      </div>

      {/* Main Admin Contents */}
      <div className="lg:col-span-3 flex flex-col gap-6">
        {/* Logs messages */}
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

        {/* LOADING STATE */}
        {loading && (
          <div className="animate-in fade-in duration-300 w-full">
            {activeAdminTab === "overview" ? <DashboardSkeleton /> : <TableSkeleton />}
          </div>
        )}

        {/* TAB 1: OVERVIEW STATS */}
        {!loading && activeAdminTab === "overview" && adminStats && (
          <div className="flex flex-col gap-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-5 border border-zinc-800 bg-zinc-900/20 rounded-xl text-center">
                <p className="text-zinc-500 text-xs">Total Pengguna</p>
                <h2 className="font-display font-bold text-3xl text-white mt-1">{adminStats.totalUsers}</h2>
              </div>
              <div className="p-5 border border-zinc-800 bg-zinc-900/20 rounded-xl text-center">
                <p className="text-zinc-500 text-xs">Total Pemesanan</p>
                <h2 className="font-display font-bold text-3xl text-white mt-1">{adminStats.totalOrders}</h2>
              </div>
              <div className="p-5 border border-zinc-800 bg-zinc-900/20 rounded-xl text-center">
                <p className="text-zinc-500 text-xs">Total Pendapatan</p>
                <h2 className="font-display font-bold text-2xl text-brand-orange font-semibold mt-1 text-neon">
                  Rp{adminStats.totalEarnings.toLocaleString("id-ID")}
                </h2>
              </div>
              <div className="p-5 border border-zinc-800 bg-zinc-900/20 rounded-xl text-center">
                <p className="text-zinc-500 text-xs">Member VIP Aktif</p>
                <h2 className="font-display font-bold text-3xl text-white mt-1">{adminStats.activeVipsCount}</h2>
              </div>
            </div>

            {/* Sales Overview Chart */}
            <div className="glass-card p-6 rounded-2xl border border-brand-orange/20">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                <div>
                  <h4 className="font-display font-semibold text-lg text-white">Sales Overview & Growth</h4>
                  <p className="text-zinc-500 text-xs mt-0.5">Analisis tren pendapatan harian/mingguan dan volume pemesanan masuk</p>
                </div>
                <div className="flex bg-zinc-950/60 p-1 rounded-xl border border-zinc-800/80 self-start sm:self-center">
                  <button
                    onClick={() => setChartTimeframe("daily")}
                    className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all ${
                      chartTimeframe === "daily"
                        ? "bg-brand-orange text-white shadow-lg shadow-brand-orange/15"
                        : "text-zinc-400 hover:text-white"
                    }`}
                  >
                    Harian (7 Hari)
                  </button>
                  <button
                    onClick={() => setChartTimeframe("weekly")}
                    className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all ${
                      chartTimeframe === "weekly"
                        ? "bg-brand-orange text-white shadow-lg shadow-brand-orange/15"
                        : "text-zinc-400 hover:text-white"
                    }`}
                  >
                    Mingguan (6 Minggu)
                  </button>
                </div>
              </div>

              <div className="h-[320px] w-full mt-4 pr-4">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={getChartData()} margin={{ top: 10, right: -5, left: -10, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={primaryColor} stopOpacity={0.3}/>
                        <stop offset="95%" stopColor={primaryColor} stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#27272a" />
                    <XAxis 
                      dataKey="label" 
                      stroke="#71717a" 
                      fontSize={11} 
                      tickLine={false} 
                      axisLine={false}
                      dy={10}
                    />
                    <YAxis 
                      yAxisId="left"
                      stroke="#71717a" 
                      fontSize={11} 
                      tickLine={false} 
                      axisLine={false}
                      tickFormatter={(value) => `Rp${(value / 1000).toLocaleString("id-ID")}k`}
                      dx={-5}
                    />
                    <YAxis 
                      yAxisId="right"
                      orientation="right"
                      stroke="#71717a" 
                      fontSize={11} 
                      tickLine={false} 
                      axisLine={false}
                      tickFormatter={(value) => `${value}`}
                      dx={5}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend 
                      verticalAlign="top" 
                      height={36} 
                      iconType="circle"
                      iconSize={8}
                      formatter={(value) => <span className="text-zinc-300 text-xs font-medium">{value}</span>}
                    />
                    <Area 
                      yAxisId="left"
                      type="monotone" 
                      dataKey="Pendapatan (Rp)" 
                      stroke={primaryColor} 
                      strokeWidth={2}
                      fillOpacity={1} 
                      fill="url(#colorRevenue)" 
                    />
                    <Line 
                      yAxisId="right"
                      type="monotone" 
                      dataKey="Jumlah Order" 
                      stroke="#10B981" 
                      strokeWidth={3}
                      dot={{ r: 4, strokeWidth: 1 }}
                      activeDot={{ r: 6 }}
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Verification Alert Center */}
            <div className="glass-card p-6 rounded-2xl border border-brand-orange/20">
              <h4 className="font-display font-semibold text-base text-white mb-4">Grup Verifikasi Tertunda</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <button 
                  onClick={() => setActiveAdminTab("topups")}
                  className="p-4 border border-amber-500/20 bg-amber-500/5 hover:bg-amber-500/10 rounded-xl text-left transition flex items-center justify-between"
                >
                  <div>
                    <h5 className="font-semibold text-amber-400">Verifikasi Top Up</h5>
                    <p className="text-xxs text-zinc-500 mt-1">Selesai transfer QRIS manual</p>
                  </div>
                  <span className="px-3 py-1 bg-amber-500 text-zinc-950 font-bold font-mono text-xs rounded-full">
                    {adminStats.pendingTopupsCount}
                  </span>
                </button>

                <button 
                  onClick={() => setActiveAdminTab("withdraws")}
                  className="p-4 border border-blue-500/20 bg-blue-500/5 hover:bg-blue-500/10 rounded-xl text-left transition flex items-center justify-between"
                >
                  <div>
                    <h5 className="font-semibold text-blue-400">Verifikasi Withdraw</h5>
                    <p className="text-xxs text-zinc-500 mt-1">Ditarik dari komisi referral</p>
                  </div>
                  <span className="px-3 py-1 bg-blue-500 text-white font-bold font-mono text-xs rounded-full">
                    {adminStats.pendingWithdrawsCount}
                  </span>
                </button>

                <button 
                  onClick={() => setActiveAdminTab("orders")}
                  className="p-4 border border-brand-orange/20 bg-brand-orange/5 hover:bg-brand-orange/10 rounded-xl text-left transition flex items-center justify-between"
                >
                  <div>
                    <h5 className="font-semibold text-brand-orange">Bukti Pembayaran Order</h5>
                    <p className="text-xxs text-zinc-500 mt-1">Bukti transfer views order</p>
                  </div>
                  <span className="px-3 py-1 bg-brand-orange text-white font-bold font-mono text-xs rounded-full text-neon">
                    {adminStats.pendingVerificationsCount}
                  </span>
                </button>

                <button 
                  onClick={() => setActiveAdminTab("vips")}
                  className="p-4 border border-purple-500/20 bg-purple-500/5 hover:bg-purple-500/10 rounded-xl text-left transition flex items-center justify-between"
                >
                  <div>
                    <h5 className="font-semibold text-purple-400">Verifikasi VIP Member</h5>
                    <p className="text-xxs text-zinc-500 mt-1">Upgrade keanggotaan VIP</p>
                  </div>
                  <span className="px-3 py-1 bg-purple-600 text-white font-bold font-mono text-xs rounded-full shadow-lg shadow-purple-500/20">
                    {adminStats.pendingVipsCount || 0}
                  </span>
                </button>
              </div>
            </div>

            {/* Quick Orders Monitor */}
            <div className="glass-card p-6 rounded-2xl border border-brand-orange/10">
              <h4 className="font-display font-semibold text-base text-white mb-4">Aktivitas Booster Terakhir</h4>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-zinc-800 text-zinc-500 font-medium">
                      <th className="py-2">ID Order</th>
                      <th className="py-2">User</th>
                      <th className="py-2">Shopee Live</th>
                      <th className="py-2">Views</th>
                      <th className="py-2">Harga</th>
                      <th className="py-2 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.slice(0, 5).map((o) => (
                      <tr key={o.id} className="border-b border-zinc-800/40 hover:bg-white/2 transition">
                        <td className="py-3 font-mono text-brand-orange font-semibold">{o.id}</td>
                        <td className="py-3 font-semibold text-white">User ID: {o.userId.slice(0,8)}...</td>
                        <td className="py-3 text-zinc-300">@{o.usernameShopee}</td>
                        <td className="py-3 font-mono">{o.views.toLocaleString()} ({o.duration}m)</td>
                        <td className="py-3 font-mono text-zinc-300">Rp{o.totalPayment.toLocaleString()}</td>
                        <td className="py-3 text-right">
                          <span className={`px-2 py-0.5 rounded-full font-semibold ${getStatusBadgeClass(o.status)}`}>
                            {o.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: ORDER MANAGEMENT */}
        {!loading && activeAdminTab === "orders" && (
          <div className="glass-card p-6 rounded-2xl border border-brand-orange/10">
            <h3 className="font-display font-semibold text-lg text-white mb-4">Pengelolaan Seluruh Pesanan</h3>
            
            {/* Search and Filters */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
              <input 
                type="text"
                placeholder="Cari ID, Username Shopee, atau User ID..."
                value={orderSearch}
                onChange={(e) => setOrderSearch(e.target.value)}
                className="glass-input px-4 py-2.5 rounded-xl text-white text-xs col-span-2"
              />
              <select
                value={orderStatusFilter}
                onChange={(e) => setOrderStatusFilter(e.target.value)}
                className="glass-input px-4 py-2.5 rounded-xl text-white text-xs"
              >
                <option value="">Semua Status</option>
                <option value="Menunggu Pembayaran">Menunggu Pembayaran</option>
                <option value="Pembayaran Berhasil">Pembayaran Berhasil</option>
                <option value="Menunggu Diproses">Menunggu Diproses</option>
                <option value="Sedang Diproses">Sedang Diproses</option>
                <option value="Booster Berjalan">Booster Berjalan</option>
                <option value="Selesai">Selesai</option>
                <option value="Dibatalkan">Dibatalkan</option>
              </select>
            </div>

            {filteredOrders.length === 0 ? (
              <p className="text-center text-zinc-500 text-xs italic py-8">Tidak ada pesanan yang cocok dengan kriteria.</p>
            ) : (
              <div className="space-y-4">
                {filteredOrders.map((order) => (
                  <div key={order.id} className="p-4 border border-zinc-800 rounded-xl bg-zinc-950/40 flex flex-col gap-4">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-brand-orange bg-brand-orange/15 px-2 py-0.5 rounded">
                          {order.id}
                        </span>
                        <span className={`px-2 py-0.5 text-xxs font-bold rounded-full ${getStatusBadgeClass(order.status)}`}>
                          {order.status}
                        </span>
                        <span className="text-xxs text-zinc-500">{new Date(order.createdAt).toLocaleString("id-ID")}</span>
                      </div>
                      <div className="text-right text-xs font-bold text-white">
                        Total Biaya: <span className="font-mono text-brand-orange text-neon">Rp{order.totalPayment.toLocaleString("id-ID")}</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-zinc-400">
                      <div>
                        <p className="text-zinc-500">Shopee Seller / Link</p>
                        <p className="font-semibold text-white mt-0.5">@{order.usernameShopee}</p>
                        <a href={order.liveLink} target="_blank" className="text-brand-orange hover:underline text-xxs block mt-0.5" rel="noopener noreferrer">
                          Kunjungi Link Live 🔗
                        </a>
                      </div>
                      <div>
                        <p className="text-zinc-500">Jumlah Views / Durasi</p>
                        <p className="font-semibold text-zinc-100 mt-0.5">{order.views.toLocaleString()} Views</p>
                        <p className="text-zinc-500 text-xxs">Selama {order.duration} menit ({order.pricePerView}/view)</p>
                      </div>
                      <div>
                        <p className="text-zinc-500">Metode & Bukti</p>
                        <p className="font-semibold text-zinc-100 mt-0.5">Pembayaran: {order.paymentMethod.toUpperCase()}</p>
                        {order.paymentProofUrl ? (
                          <a href={order.paymentProofUrl} target="_blank" className="text-emerald-400 hover:underline text-xxs font-bold block mt-0.5" rel="noreferrer">
                            Pratinjau Bukti Transfer 🔍
                          </a>
                        ) : (
                          <span className="text-zinc-600 text-xxs block">Tanpa bukti diunggah</span>
                        )}
                      </div>
                    </div>

                    {/* Action Controls */}
                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-zinc-900 pt-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-xxs text-zinc-500 mr-2 uppercase tracking-wide">Ubah Status:</p>
                        {["Menunggu Pembayaran", "Pembayaran Berhasil", "Menunggu Diproses", "Sedang Diproses", "Booster Berjalan", "Selesai", "Dibatalkan"].map((st) => (
                          <button
                            key={st}
                            onClick={() => handleUpdateOrderStatus(order.id, st)}
                            className={`px-2 py-1 text-xxs font-semibold rounded-lg border transition ${order.status === st ? "bg-brand-orange/20 border-brand-orange text-brand-orange" : "border-zinc-800 text-zinc-400 hover:bg-white/5"}`}
                          >
                            {st}
                          </button>
                        ))}
                      </div>
                      
                      <button 
                        onClick={() => handleDeleteOrder(order.id)}
                        className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white transition group"
                        title="Hapus Pesanan"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: USER MANAGEMENT */}
        {!loading && activeAdminTab === "users" && (
          <div className="glass-card p-6 rounded-2xl border border-brand-orange/10">
            <h3 className="font-display font-semibold text-lg text-white mb-4">Pengelolaan Data Pengguna</h3>
            
            <input 
              type="text"
              placeholder="Cari Username, Email, atau HP..."
              value={userSearch}
              onChange={(e) => setUserSearch(e.target.value)}
              className="glass-input w-full px-4 py-2.5 rounded-xl text-white text-xs mb-6"
            />

            <div className="space-y-4">
              {filteredUsers.map((u) => (
                <div key={u.id} className="p-4 border border-zinc-800 rounded-xl bg-zinc-950/40 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                      <h4 className="font-semibold text-white">@{u.username}</h4>
                      {u.role === "admin" && (
                        <span className="px-2 py-0.2 bg-red-500/20 text-red-400 border border-red-500/30 text-xxs rounded">
                          ADMIN
                        </span>
                      )}
                      <span className="text-xxs px-1.5 py-0.2 bg-zinc-800 text-zinc-400 rounded">
                        VIP: {u.vipMember.type}
                      </span>
                    </div>
                    <p className="text-zinc-500 text-xs">Email: {u.email} | WA: {u.whatsapp}</p>
                    <p className="text-zinc-600 text-xxs font-mono">Kode Ref: {u.referralCode} | Diundang Oleh: {u.referredBy || "Tidak ada"}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 shrink-0 text-right md:justify-end">
                    <div>
                      <span className="text-xxs text-zinc-500 block">Saldo / Komisi</span>
                      <strong className="text-white text-sm block">Rp{u.balance.toLocaleString()}</strong>
                      <span className="text-emerald-400 text-xxs font-semibold font-mono block">Komisi: Rp{u.referralBalance.toLocaleString()}</span>
                    </div>

                    {u.username !== "admin" && (
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            setEditingUserId(u.id);
                            setEditUserBalance(u.balance.toString());
                            setEditUserVipType(u.vipMember.type);
                            setEditUserVipDays("30");
                          }}
                          className="px-3 py-1.5 bg-brand-orange hover:bg-brand-orange/80 text-white font-semibold text-xxs rounded-lg transition"
                        >
                          Edit User
                        </button>
                        
                        <button 
                          onClick={() => handleDeleteUser(u.id, u.username)}
                          className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white transition"
                          title="Hapus Pengguna"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Editing Modal Dialog (Simulation inside card) */}
            {editingUserId && (
              <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
                <div className="glass-panel p-6 rounded-2xl max-w-md w-full border border-brand-orange/20">
                  <h3 className="font-display font-semibold text-lg text-white mb-4">Edit Data Pengguna</h3>
                  <form onSubmit={handleEditUserSubmit} className="space-y-4">
                    <div>
                      <label className="block text-zinc-300 text-xs font-semibold mb-1">Atur Saldo Akun (Rp)</label>
                      <input 
                        type="number"
                        value={editUserBalance}
                        onChange={(e) => setEditUserBalance(e.target.value)}
                        className="w-full glass-input px-3 py-2 rounded-xl text-white text-xs"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-zinc-300 text-xs font-semibold mb-1">Ubah Level VIP</label>
                      <select
                        value={editUserVipType}
                        onChange={(e) => setEditUserVipType(e.target.value)}
                        className="w-full glass-input px-3 py-2 rounded-xl text-white text-xs"
                      >
                        <option value="Regular">Regular (Member Biasa)</option>
                        <option value="Silver">Silver VIP</option>
                        <option value="Gold">Gold VIP</option>
                        <option value="Platinum">Platinum VIP</option>
                      </select>
                    </div>

                    {editUserVipType !== "Regular" && (
                      <div>
                        <label className="block text-zinc-300 text-xs font-semibold mb-1">Masa Aktif VIP (Hari)</label>
                        <input 
                          type="number"
                          value={editUserVipDays}
                          onChange={(e) => setEditUserVipDays(e.target.value)}
                          className="w-full glass-input px-3 py-2 rounded-xl text-white text-xs"
                          min="1"
                        />
                      </div>
                    )}

                    <div className="flex gap-2 pt-2">
                      <button 
                        type="button"
                        onClick={() => setEditingUserId(null)}
                        className="flex-1 py-2 rounded-xl bg-zinc-800 text-white font-semibold text-xs"
                      >
                        Batal
                      </button>
                      <button 
                        type="submit"
                        className="flex-1 py-2 rounded-xl bg-brand-orange text-white font-semibold text-xs btn-neon"
                      >
                        Simpan
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 4: TOP UP LOGS VERIFICATION */}
        {!loading && activeAdminTab === "topups" && (
          <div className="glass-card p-6 rounded-2xl border border-brand-orange/10">
            <h3 className="font-display font-semibold text-lg text-white mb-4">Verifikasi Pengisian Saldo (Top Up)</h3>
            
            {topups.length === 0 ? (
              <p className="text-zinc-500 text-xs italic py-4">Belum ada data permintaan top up saldo.</p>
            ) : (
              <div className="space-y-4">
                {topups.map((tp) => (
                  <div key={tp.id} className="p-4 border border-zinc-800 rounded-xl bg-zinc-950/50 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div className="flex flex-col gap-1.5 text-xs text-zinc-400">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xxs font-bold text-white bg-zinc-800 px-1.5 py-0.5 rounded">{tp.id}</span>
                        <select 
                          value={tp.status}
                          onChange={(e) => handleVerifyTopUp(tp.id, e.target.value as any)}
                          className={`px-2 py-0.5 rounded text-xxs font-bold bg-zinc-900 border border-zinc-700 ${
                            tp.status === "Sukses" ? "text-emerald-400" : 
                            tp.status === "Gagal" ? "text-red-400" : 
                            tp.status === "Proses" ? "text-blue-400" : 
                            "text-amber-400"
                          }`}
                        >
                          <option value="Pending">Pending</option>
                          <option value="Proses">Proses</option>
                          <option value="Sukses">Sukses</option>
                          <option value="Gagal">Gagal</option>
                        </select>
                      </div>
                      <p className="font-semibold text-white">Username Pengirim: @{tp.username}</p>
                      <p>Nominal Top Up: <strong className="text-brand-orange text-neon font-mono">Rp{tp.amount.toLocaleString()}</strong></p>
                      <p className="text-xxs">Tanggal: {new Date(tp.createdAt).toLocaleString()}</p>
                      {tp.paymentProofUrl && (
                        <a href={tp.paymentProofUrl} target="_blank" className="text-xxs text-emerald-400 font-bold hover:underline" rel="noreferrer">
                          Lihat Bukti Gambar Transfer 🔗
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 5.5: VIP VERIFICATION */}
        {!loading && activeAdminTab === "vips" && (
          <div className="glass-card p-6 rounded-2xl border border-brand-orange/10">
            <h3 className="font-display font-semibold text-lg text-white mb-4">Verifikasi Upgrade VIP Member</h3>
            
            {vipRequests.length === 0 ? (
              <p className="text-zinc-500 text-xs italic py-4">Belum ada data pengajuan upgrade VIP.</p>
            ) : (
              <div className="space-y-4">
                {vipRequests.map((req) => (
                  <div key={req.id} className="p-4 border border-zinc-800 rounded-xl bg-zinc-950/50 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div className="flex flex-col gap-1.5 text-xs text-zinc-400">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xxs font-bold text-white bg-zinc-800 px-1.5 py-0.5 rounded">{req.id}</span>
                        <div className={`px-2 py-0.5 rounded text-xxs font-bold border ${
                          req.status === "Sukses" ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400" : 
                          req.status === "Gagal" ? "bg-red-500/10 border-red-500/20 text-red-400" : 
                          "bg-amber-500/10 border-amber-500/20 text-amber-400"
                        }`}>
                          {req.status}
                        </div>
                      </div>
                      <p className="font-semibold text-white">Pemohon: @{req.username}</p>
                      <p>Paket VIP: <strong className={`text-neon font-black ${
                        req.vipType === "Silver" ? "text-zinc-400" :
                        req.vipType === "Gold" ? "text-amber-500" :
                        "text-purple-400"
                      }`}>{req.vipType}</strong></p>
                      <p>Total Bayar: <strong className="text-brand-orange font-mono">Rp{req.amount.toLocaleString()}</strong></p>
                      <p className="text-xxs">Tanggal: {new Date(req.createdAt).toLocaleString()}</p>
                      {req.paymentProofUrl && (
                        <a href={req.paymentProofUrl} target="_blank" className="text-xxs text-emerald-400 font-bold hover:underline inline-flex items-center gap-1" rel="noreferrer">
                          Lihat Bukti Transfer <Eye className="w-3 h-3" />
                        </a>
                      )}
                    </div>

                    {req.status === "Pending" && (
                      <div className="flex items-center gap-2 mt-2 md:mt-0">
                        <button 
                          onClick={() => handleConfirmVip(req.id, "Sukses")}
                          className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-[10px] uppercase rounded-lg transition shadow-lg shadow-emerald-500/10"
                        >
                          Konfirmasi (VIP Aktif)
                        </button>
                        <button 
                          onClick={() => handleConfirmVip(req.id, "Gagal")}
                          className="px-4 py-2 bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-400 font-bold text-[10px] uppercase rounded-lg transition"
                        >
                          Tolak
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 5: WITHDRAWS VERIFICATION */}
        {!loading && activeAdminTab === "withdraws" && (
          <div className="glass-card p-6 rounded-2xl border border-brand-orange/10">
            <h3 className="font-display font-semibold text-lg text-white mb-4">Verifikasi Penarikan Komisi Referral (Withdraw)</h3>
            
            {withdraws.length === 0 ? (
              <p className="text-zinc-500 text-xs italic py-4">Belum ada data pengajuan penarikan dana.</p>
            ) : (
              <div className="space-y-4">
                {withdraws.map((wd) => (
                  <div key={wd.id} className="p-4 border border-zinc-800 rounded-xl bg-zinc-950/50 flex flex-col gap-3">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xxs font-bold text-white bg-zinc-800 px-1.5 py-0.5 rounded">{wd.id}</span>
                        <select 
                          value={wd.status}
                          onChange={(e) => handleVerifyWithdraw(wd.id, e.target.value as any)}
                          className={`px-2 py-0.5 rounded text-xxs font-bold bg-zinc-900 border border-zinc-700 ${
                            wd.status === "Sukses" ? "text-emerald-400" : 
                            wd.status === "Gagal" ? "text-red-400" : 
                            wd.status === "Proses" ? "text-blue-400" : 
                            "text-amber-400"
                          }`}
                        >
                          <option value="Pending">Pending</option>
                          <option value="Proses">Proses</option>
                          <option value="Sukses">Sukses</option>
                          <option value="Gagal">Gagal</option>
                        </select>
                      </div>
                      <div className="text-right text-xs font-bold font-mono text-brand-orange text-neon">
                        Nominal WD: Rp{wd.amount.toLocaleString()}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-zinc-400">
                      <div>
                        <p className="text-zinc-500">Pemohon (Downline)</p>
                        <p className="font-semibold text-white">@{wd.username}</p>
                        <p className="text-xxs">Pengajuan s/d: {new Date(wd.createdAt).toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="text-zinc-500">Rekening Tujuan</p>
                        <p className="font-semibold text-zinc-100">{wd.bankName} - {wd.accountNumber}</p>
                        <p className="text-zinc-500 text-xxs">Atas Nama: {wd.accountName}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 6: MANAGE PRICING TIERS */}
        {!loading && activeAdminTab === "pricing" && (
          <div className="glass-card p-6 rounded-2xl border border-brand-orange/10 space-y-6">
            <div>
              <h3 className="font-display font-semibold text-lg text-white">Tingkatan Harga & Durasi Layanan</h3>
              <p className="text-zinc-400 text-sm mt-0.5">
                Konfigurasikan batas minimal views, batas maksimal views, harga per views, dan durasi default.
              </p>
            </div>

            <div className="space-y-4">
              {pricingTiers.map((tier, index) => (
                <div key={index} className="p-4 border border-zinc-800 bg-zinc-950/40 rounded-xl grid grid-cols-2 sm:grid-cols-5 gap-3 items-end">
                  <div>
                    <label className="block text-xxs text-zinc-500 mb-1">Minimal Views</label>
                    <input 
                      type="number"
                      value={tier.minViews}
                      onChange={(e) => handlePricingTierChange(index, "minViews", parseInt(e.target.value))}
                      className="w-full glass-input px-3 py-2 rounded-lg text-white text-xs"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xxs text-zinc-500 mb-1">Maksimal Views</label>
                    <input 
                      type="number"
                      value={tier.maxViews}
                      onChange={(e) => handlePricingTierChange(index, "maxViews", parseInt(e.target.value))}
                      className="w-full glass-input px-3 py-2 rounded-lg text-white text-xs"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xxs text-zinc-500 mb-1">Harga Paket (Rp)</label>
                    <input 
                      type="number"
                      value={tier.pricePerView}
                      onChange={(e) => handlePricingTierChange(index, "pricePerView", parseInt(e.target.value))}
                      className="w-full glass-input px-3 py-2 rounded-lg text-white text-xs"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xxs text-zinc-500 mb-1">Durasi (0 = Gratis)</label>
                    <input 
                      type="number"
                      value={tier.duration}
                      onChange={(e) => handlePricingTierChange(index, "duration", parseInt(e.target.value))}
                      className="w-full glass-input px-3 py-2 rounded-lg text-white text-xs"
                      required
                    />
                  </div>
                  <div className="col-span-2 sm:col-span-1 text-right">
                    <button 
                      type="button"
                      onClick={() => handleRemovePricingTier(index)}
                      className="p-2 rounded-lg bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white transition w-full text-center flex items-center justify-center text-xs gap-1 font-semibold"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Hapus
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleAddPricingTier}
                className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-white font-semibold text-xs rounded-xl transition flex items-center gap-1"
              >
                <Plus className="w-4 h-4" /> Tambah Tier Harga Baru
              </button>
            </div>

            <div className="mt-8 border-t border-zinc-800 pt-8">
              <h4 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                <Zap className="w-4 h-4 text-emerald-400" /> Pengaturan Harga Durasi
              </h4>
              <p className="text-xxs text-zinc-500 mb-4 italic">Konfigurasi tambahan harga berdasarkan lama durasi live stream (semua dalam Menit).</p>
              
              <div className="space-y-4 mb-6">
                {durationPricings.map((dp, index) => (
                  <div key={index} className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end p-4 border border-zinc-800 bg-zinc-950/40 rounded-xl relative group">
                    <div>
                      <label className="block text-xxs text-zinc-500 mb-1">Menit</label>
                      <input 
                        type="number"
                        value={dp.minutes}
                        onChange={(e) => handleDurationPricingChange(index, "minutes", parseInt(e.target.value))}
                        className="w-full glass-input px-3 py-2 rounded-lg text-white text-xs"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xxs text-zinc-500 mb-1">Harga (Rp)</label>
                      <input 
                        type="number"
                        value={dp.price}
                        onChange={(e) => handleDurationPricingChange(index, "price", parseInt(e.target.value))}
                        className="w-full glass-input px-3 py-2 rounded-lg text-white text-xs"
                        required
                      />
                    </div>
                    <div className="text-right">
                      <button 
                        type="button"
                        onClick={() => handleRemoveDurationPricing(index)}
                        className="p-2 rounded-lg bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white transition w-full text-center flex items-center justify-center text-xs gap-1 font-semibold"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Hapus
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleAddDurationPricing}
                  className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-white font-semibold text-xs rounded-xl transition flex items-center gap-1"
                >
                  <Plus className="w-4 h-4" /> Tambah Harga Durasi
                </button>
              </div>
            </div>
            
            <div className="mt-8 pt-8 border-t border-zinc-800">
              <button
                type="button"
                onClick={handleSaveSettings}
                className="px-6 py-3 bg-brand-orange hover:bg-brand-orange/80 text-white font-bold text-sm rounded-xl transition flex items-center gap-2 btn-neon shadow-xl shadow-brand-orange/20"
              >
                <Save className="w-5 h-5" /> Simpan Semua Konfigurasi Harga
              </button>
            </div>
          </div>
        )}

        {/* TAB 7: MANAGE VOUCHERS */}
        {!loading && activeAdminTab === "vouchers" && (
          <div className="glass-card p-6 rounded-2xl border border-brand-orange/10 space-y-6">
            <div>
              <h3 className="font-display font-semibold text-lg text-white">Kelola Voucher Promo Booster</h3>
              <p className="text-zinc-400 text-sm mt-0.5">Tambah atau hapus kode promo diskon untuk dipajang di dashboard user.</p>
            </div>

            <form onSubmit={handleAddVoucher} className="p-4 border border-zinc-800 bg-zinc-950/40 rounded-xl space-y-4">
              <p className="text-xs font-bold text-white mb-2 uppercase tracking-wide text-brand-orange">Form Tambah Voucher Baru</p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xxs text-zinc-400 mb-1">Kode Voucher (Unik)</label>
                  <input 
                    type="text" 
                    placeholder="Contoh: SALE99"
                    value={newVchCode}
                    onChange={(e) => setNewVchCode(e.target.value)}
                    className="w-full glass-input px-3 py-2 rounded-lg text-white text-xs"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xxs text-zinc-400 mb-1">Jenis Diskon</label>
                  <select
                    value={newVchType}
                    onChange={(e: any) => setNewVchType(e.target.value)}
                    className="w-full glass-input px-3 py-2 rounded-lg text-white text-xs"
                  >
                    <option value="percent">Persentase (%)</option>
                    <option value="nominal">Nominal Rupiah (Rp)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xxs text-zinc-400 mb-1">Besaran Diskon</label>
                  <input 
                    type="number" 
                    placeholder="Nilai diskon (Misal: 10 atau 15000)"
                    value={newVchVal}
                    onChange={(e) => setNewVchVal(e.target.value)}
                    className="w-full glass-input px-3 py-2 rounded-lg text-white text-xs"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xxs text-zinc-400 mb-1">Min Order untuk Menggunakan (Rp)</label>
                  <input 
                    type="number" 
                    placeholder="Misal: 50000"
                    value={newVchMinOrder}
                    onChange={(e) => setNewVchMinOrder(e.target.value)}
                    className="w-full glass-input px-3 py-2 rounded-lg text-white text-xs"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xxs text-zinc-400 mb-1">Batas Maks Penggunaan (Kali)</label>
                  <input 
                    type="number" 
                    placeholder="Misal: 100"
                    value={newVchMaxUses}
                    onChange={(e) => setNewVchMaxUses(e.target.value)}
                    className="w-full glass-input px-3 py-2 rounded-lg text-white text-xs"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xxs text-zinc-400 mb-1">Tanggal Kedaluwarsa</label>
                  <input 
                    type="date" 
                    value={newVchExpiry}
                    onChange={(e) => setNewVchExpiry(e.target.value)}
                    className="w-full glass-input px-3 py-2 rounded-lg text-white text-xs"
                    required
                  />
                </div>
              </div>

              <button 
                type="submit"
                className="px-4 py-2 bg-brand-orange text-white font-semibold text-xs rounded-xl transition btn-neon flex items-center gap-1"
              >
                <Plus className="w-4 h-4" /> Tambah Voucher
              </button>
            </form>

            <div className="border-t border-zinc-800 pt-6">
              <h4 className="font-display font-semibold text-base text-white mb-4">Daftar Voucher Aktif</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {vouchers.map((v) => (
                  <div key={v.id} className="p-4 border border-zinc-800 bg-zinc-950/40 rounded-xl flex justify-between items-center">
                    <div>
                      <span className="font-mono font-bold text-white text-sm bg-zinc-800 px-2 py-0.5 rounded">{v.code}</span>
                      <p className="text-brand-orange text-sm font-bold mt-1.5">
                        {v.discountType === "nominal" ? `Potongan Rp${v.value.toLocaleString()}` : `Diskon ${v.value}%`}
                      </p>
                      <p className="text-xxs text-zinc-500 mt-1">
                        Min Belanja: Rp{v.minOrder.toLocaleString()} | Penggunaan: {v.usesCount}/{v.maxUses} kali
                      </p>
                      <p className="text-xxs text-zinc-600 mt-0.5 font-mono">Exp: {new Date(v.expiresAt).toLocaleDateString()}</p>
                    </div>

                    <button
                      onClick={() => handleDeleteVoucher(v.id)}
                      className="p-1.5 rounded bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 8: MANAGE QRIS MANUALLY */}
        {!loading && activeAdminTab === "qris" && (
          <div className="glass-card p-6 rounded-2xl border border-brand-orange/10 space-y-6">
            <div>
              <h3 className="font-display font-semibold text-lg text-white">Kelola Multi QRIS Pembayaran</h3>
              <p className="text-zinc-400 text-sm mt-0.5">Konfigurasikan QRIS manual baru untuk checkout dan deposit saldo.</p>
            </div>

            <form onSubmit={handleAddQris} className="p-4 border border-zinc-800 bg-zinc-950/40 rounded-xl space-y-4">
              <p className="text-xs font-bold text-white uppercase tracking-wide text-brand-orange">Tambah Akun QRIS Baru</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xxs text-zinc-400 mb-1">Nama Layanan QRIS</label>
                  <input 
                    type="text" 
                    placeholder="Contoh: QRIS ShopeePay All-in-One"
                    value={newQrisName}
                    onChange={(e) => setNewQrisName(e.target.value)}
                    className="w-full glass-input px-3 py-2.5 rounded-lg text-white text-xs"
                    required
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="block text-xxs text-zinc-400 mb-1">Upload QR Code / Paste URL</label>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded border border-zinc-800 bg-white p-1 shrink-0 flex items-center justify-center overflow-hidden">
                      {newQrisBase64 ? (
                        <img src={newQrisBase64} className="w-full h-full object-contain" alt="QR Preview" referrerPolicy="no-referrer" />
                      ) : newQrisUrl ? (
                        <img src={newQrisUrl} className="w-full h-full object-contain" alt="QR Preview" referrerPolicy="no-referrer" />
                      ) : (
                        <CreditCard className="w-5 h-5 text-zinc-400" />
                      )}
                    </div>
                    <div className="flex-1 flex flex-col gap-2">
                      <input 
                        type="file" 
                        accept="image/*"
                        onChange={(e) => handleFileChange(e, "qris")}
                        className="text-[10px] text-zinc-500 file:mr-2 file:py-1 file:px-2 file:rounded-md file:border-0 file:text-[10px] file:font-semibold file:bg-zinc-800 file:text-zinc-300 hover:file:bg-zinc-700"
                      />
                      <input 
                        type="text" 
                        placeholder="Atau tempel URL gambar..."
                        value={newQrisUrl}
                        onChange={(e) => setNewQrisUrl(e.target.value)}
                        className="w-full glass-input px-3 py-1.5 rounded-lg text-white text-[10px]"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <button 
                type="submit"
                className="px-4 py-2 bg-brand-orange text-white font-semibold text-xs rounded-xl transition btn-neon"
              >
                Simpan QRIS Baru
              </button>
            </form>

            <div className="border-t border-zinc-800 pt-6">
              <h4 className="font-display font-semibold text-base text-white mb-4">Metode QRIS Terdaftar</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {settings.qrisList.map((q) => (
                  <div key={q.id} className="p-4 border border-zinc-800 bg-zinc-950/50 rounded-xl flex gap-4 items-center">
                    <img src={q.qrCodeUrl} alt={q.name} referrerPolicy="no-referrer" className="w-16 h-16 object-contain rounded bg-white p-1 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <h5 className="font-semibold text-white text-xs truncate">{q.name}</h5>
                      <span className="px-1.5 py-0.2 bg-emerald-500/15 text-emerald-400 text-xxs rounded font-semibold mt-1 inline-block">
                        {q.isActive ? "Aktif" : "Non-aktif"}
                      </span>
                    </div>

                    <button
                      onClick={() => handleDeleteQris(q.id)}
                      className="p-1.5 rounded bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {!loading && activeAdminTab === "vips_faq" && (
          <div className="glass-card p-6 rounded-2xl border border-brand-orange/10 space-y-8">
            <h3 className="font-display font-semibold text-lg text-white mb-2">Konfigurasi VIP, FAQ & Tampilan</h3>
            
            {/* VIP SETTINGS */}
            <div className="space-y-4">
              <p className="text-xs font-bold text-white uppercase tracking-wider text-brand-orange">Pengaturan Paket VIP</p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                  { name: "Silver", state: vipSilver, setState: setVipSilver },
                  { name: "Gold", state: vipGold, setState: setVipGold },
                  { name: "Platinum", state: vipPlatinum, setState: setVipPlatinum }
                ].map((tier) => (
                  <div key={tier.name} className="p-4 border border-zinc-800 bg-zinc-950/40 rounded-xl space-y-4">
                    <h4 className="font-bold text-white flex items-center gap-2">
                      <Award className={`w-4 h-4 ${tier.name === "Silver" ? "text-zinc-400" : tier.name === "Gold" ? "text-amber-400" : "text-purple-400"}`} />
                      Tier {tier.name}
                    </h4>
                    <div className="space-y-3">
                      <div>
                        <label className="block text-xxs text-zinc-500 mb-1">Harga Beli (Rp)</label>
                        <input 
                          type="number"
                          value={tier.state.price}
                          onChange={(e) => tier.setState({ ...tier.state, price: Number(e.target.value) || 0 })}
                          className="w-full glass-input px-3 py-1.5 rounded-lg text-white text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-xxs text-zinc-500 mb-1">Diskon Order (%)</label>
                        <input 
                          type="number"
                          value={tier.state.discount}
                          onChange={(e) => tier.setState({ ...tier.state, discount: Number(e.target.value) || 0 })}
                          className="w-full glass-input px-3 py-1.5 rounded-lg text-white text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-xxs text-zinc-500 mb-1">Durasi (Hari)</label>
                        <input 
                          type="number"
                          value={tier.state.durationDays}
                          onChange={(e) => tier.setState({ ...tier.state, durationDays: Number(e.target.value) || 0 })}
                          className="w-full glass-input px-3 py-1.5 rounded-lg text-white text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-xxs text-zinc-500 mb-1">Jenis Server</label>
                        <input 
                          type="text"
                          value={tier.state.serverType || ""}
                          onChange={(e) => tier.setState({ ...tier.state, serverType: e.target.value })}
                          className="w-full glass-input px-3 py-1.5 rounded-lg text-white text-xs"
                          placeholder="e.g. Private Server"
                        />
                      </div>
                      <div>
                        <label className="block text-xxs text-zinc-500 mb-1">Maks View / Hari</label>
                        <input 
                          type="text"
                          value={tier.state.maxViewsPerDay || ""}
                          onChange={(e) => tier.setState({ ...tier.state, maxViewsPerDay: e.target.value })}
                          className="w-full glass-input px-3 py-1.5 rounded-lg text-white text-xs"
                          placeholder="e.g. 1000 atau Unlimited"
                        />
                      </div>
                      <div>
                        <label className="block text-xxs text-zinc-500 mb-1">Rekomendasi</label>
                        <textarea 
                          value={tier.state.recommendation || ""}
                          onChange={(e) => tier.setState({ ...tier.state, recommendation: e.target.value })}
                          className="w-full glass-input px-3 py-1.5 rounded-lg text-white text-xs min-h-[40px]"
                        />
                      </div>
                      <div>
                        <label className="block text-xxs text-zinc-500 mb-1">Fitur (Satu per baris)</label>
                        <textarea 
                          value={tier.state.features?.join("\n") || ""}
                          onChange={(e) => tier.setState({ ...tier.state, features: e.target.value.split("\n").filter(f => f.trim() !== "") })}
                          className="w-full glass-input px-3 py-1.5 rounded-lg text-white text-xs min-h-[100px]"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* THEME SETTINGS */}
            <div className="space-y-4 pt-4 border-t border-zinc-900">
              <p className="text-xs font-bold text-white uppercase tracking-wider text-brand-orange">Warna Tema & Branding</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-zinc-300 text-xs font-semibold mb-1.5">Warna Utama (Primary)</label>
                  <div className="flex items-center gap-3">
                    <input 
                      type="color" 
                      value={primaryColor}
                      onChange={(e) => setPrimaryColor(e.target.value)}
                      className="w-10 h-10 rounded-lg bg-zinc-800 border-0 p-1"
                    />
                    <input 
                      type="text" 
                      value={primaryColor}
                      onChange={(e) => setPrimaryColor(e.target.value)}
                      className="flex-1 glass-input px-3 py-2 rounded-xl text-white text-xs font-mono"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-zinc-300 text-xs font-semibold mb-1.5">Warna Sekunder</label>
                  <div className="flex items-center gap-3">
                    <input 
                      type="color" 
                      value={secondaryColor}
                      onChange={(e) => setSecondaryColor(e.target.value)}
                      className="w-10 h-10 rounded-lg bg-zinc-800 border-0 p-1"
                    />
                    <input 
                      type="text" 
                      value={secondaryColor}
                      onChange={(e) => setSecondaryColor(e.target.value)}
                      className="flex-1 glass-input px-3 py-2 rounded-xl text-white text-xs font-mono"
                    />
                  </div>
                </div>
              </div>
              <div>
                <label className="block text-zinc-300 text-xs font-semibold mb-1.5">Teks Copyright</label>
                <input 
                  type="text" 
                  value={copyright}
                  onChange={(e) => setCopyright(e.target.value)}
                  className="w-full glass-input px-3 py-2 rounded-xl text-white text-xs"
                  placeholder="© 2026 Nama Website Anda"
                />
              </div>
            </div>

            {/* FAQ SETTINGS */}
            <div className="space-y-4 pt-4 border-t border-zinc-900">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-white uppercase tracking-wider text-brand-orange">Pertanyaan Umum (FAQ)</p>
                <button
                  onClick={() => setFaqs([...faqs, { question: "", answer: "" }])}
                  className="text-xxs bg-zinc-800 hover:bg-zinc-700 text-white px-2 py-1 rounded-lg transition flex items-center gap-1"
                >
                  <Plus className="w-3 h-3" /> Tambah FAQ
                </button>
              </div>
              <div className="space-y-4">
                {faqs.map((f: any, idx: number) => (
                  <div key={idx} className="p-4 border border-zinc-800 bg-zinc-950/40 rounded-xl space-y-3 relative group">
                    <button 
                      onClick={() => setFaqs(faqs.filter((_: any, i: number) => i !== idx))}
                      className="absolute top-2 right-2 p-1 text-zinc-500 hover:text-red-400 transition"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                    <div>
                      <label className="block text-xxs text-zinc-500 mb-1">Pertanyaan</label>
                      <input 
                        type="text"
                        value={f.question}
                        onChange={(e) => {
                          const newFaqs = [...faqs];
                          newFaqs[idx].question = e.target.value;
                          setFaqs(newFaqs);
                        }}
                        className="w-full glass-input px-3 py-1.5 rounded-lg text-white text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xxs text-zinc-500 mb-1">Jawaban</label>
                      <textarea 
                        value={f.answer}
                        onChange={(e) => {
                          const newFaqs = [...faqs];
                          newFaqs[idx].answer = e.target.value;
                          setFaqs(newFaqs);
                        }}
                        className="w-full glass-input px-3 py-1.5 rounded-lg text-white text-xs min-h-[60px]"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-zinc-900">
              <button 
                onClick={handleSaveSettings}
                className="w-full py-3 bg-brand-orange text-white font-semibold text-sm rounded-xl transition btn-neon flex items-center justify-center gap-2"
              >
                <Save className="w-4 h-4" /> Simpan Semua Konfigurasi VIP, FAQ & Tampilan
              </button>
            </div>
          </div>
        )}

        {/* TAB 9: CORE WEB SETTINGS */}
        {!loading && activeAdminTab === "settings" && (
          <div className="glass-card p-6 rounded-2xl border border-brand-orange/10">
            <h3 className="font-display font-semibold text-lg text-white mb-6">Pengaturan Global Website</h3>
            <form onSubmit={handleSaveSettings} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-zinc-300 text-xs font-semibold mb-1.5">Nama Website</label>
                  <input 
                    type="text" 
                    value={webName}
                    onChange={(e) => setWebName(e.target.value)}
                    className="w-full glass-input px-3 py-2 rounded-xl text-white text-xs"
                    required
                  />
                </div>

                <div>
                  <label className="block text-zinc-300 text-xs font-semibold mb-1.5">Nomor WhatsApp Admin (Automatis Link)</label>
                  <input 
                    type="text" 
                    value={waNum}
                    onChange={(e) => setWaNum(e.target.value)}
                    className="w-full glass-input px-3 py-2 rounded-xl text-white text-xs"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="flex flex-col gap-2">
                  <label className="block text-zinc-300 text-xs font-semibold">Logo Website</label>
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-xl border border-zinc-800 bg-white p-1.5 shrink-0 flex items-center justify-center overflow-hidden shadow-inner">
                      {logoBase64 ? (
                        <img src={logoBase64} className="w-full h-full object-contain" alt="Logo Preview" />
                      ) : logoUrl ? (
                        <img src={logoUrl} className="w-full h-full object-contain" alt="Logo Preview" />
                      ) : (
                        <Image className="w-6 h-6 text-zinc-300" />
                      )}
                    </div>
                    <div className="flex-1 space-y-2">
                      <input 
                        type="file" 
                        accept="image/*"
                        onChange={(e) => handleFileChange(e, "logo")}
                        className="text-xs text-zinc-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-zinc-800 file:text-zinc-300 hover:file:bg-zinc-700"
                      />
                      <input 
                        type="text" 
                        placeholder="Atau tempel URL logo..."
                        value={logoUrl}
                        onChange={(e) => setLogoUrl(e.target.value)}
                        className="w-full glass-input px-3 py-1.5 rounded-lg text-white text-[10px]"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <label className="block text-zinc-300 text-xs font-semibold">Banner Home / Hero</label>
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-xl border border-zinc-800 bg-zinc-900 p-1 shrink-0 flex items-center justify-center overflow-hidden shadow-inner">
                      {bannerBase64 ? (
                        <img src={bannerBase64} className="w-full h-full object-cover" alt="Banner Preview" />
                      ) : bannerUrl ? (
                        <img src={bannerUrl} className="w-full h-full object-cover" alt="Banner Preview" />
                      ) : (
                        <Layout className="w-6 h-6 text-zinc-300" />
                      )}
                    </div>
                    <div className="flex-1 space-y-2">
                      <input 
                        type="file" 
                        accept="image/*"
                        onChange={(e) => handleFileChange(e, "banner")}
                        className="text-xs text-zinc-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-zinc-800 file:text-zinc-300 hover:file:bg-zinc-700"
                      />
                      <input 
                        type="text" 
                        placeholder="Atau tempel URL banner..."
                        value={bannerUrl}
                        onChange={(e) => setBannerUrl(e.target.value)}
                        className="w-full glass-input px-3 py-1.5 rounded-lg text-white text-[10px]"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-zinc-300 text-xs font-semibold mb-1.5">Email Support Resmi</label>
                  <input 
                    type="email" 
                    value={emailSupport}
                    onChange={(e) => setEmailSupport(e.target.value)}
                    className="w-full glass-input px-3 py-2 rounded-xl text-white text-xs"
                    required
                  />
                </div>

                <div>
                  <label className="block text-zinc-300 text-xs font-semibold mb-1.5">Teks Tagline Banner Home</label>
                  <input 
                    type="text" 
                    value={bannerText}
                    onChange={(e) => setBannerText(e.target.value)}
                    className="w-full glass-input px-3 py-2 rounded-xl text-white text-xs"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-zinc-300 text-xs font-semibold mb-1.5 flex items-center gap-2">
                  Firebase VAPID Key (Cloud Messaging)
                  <HelpCircle className="w-3.5 h-3.5 text-zinc-500" title="Digunakan untuk push notifications via Firebase." />
                </label>
                <input 
                  type="text" 
                  value={vapidKey}
                  onChange={(e) => setVapidKey(e.target.value)}
                  placeholder="Masukkan VAPID Key dari Firebase Console..."
                  className="w-full glass-input px-3 py-2 rounded-xl text-white text-xs font-mono"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div>
                  <label className="block text-zinc-300 text-xxs font-semibold mb-1">Min Withdraw (Rp)</label>
                  <input 
                    type="number" 
                    value={minWD}
                    onChange={(e) => setMinWD(Number(e.target.value) || 0)}
                    className="w-full glass-input px-3 py-2 rounded-xl text-white text-xs"
                    required
                  />
                </div>
                <div>
                  <label className="block text-zinc-300 text-xxs font-semibold mb-1">Bonus Referral / Orang (Rp)</label>
                  <input 
                    type="number" 
                    value={bonusRef}
                    onChange={(e) => setBonusRef(Number(e.target.value) || 0)}
                    className="w-full glass-input px-3 py-2 rounded-xl text-white text-xs"
                    required
                  />
                </div>
                <div>
                  <label className="block text-zinc-300 text-xxs font-semibold mb-1">Min Top Up (Rp)</label>
                  <input 
                    type="number" 
                    value={minTP}
                    onChange={(e) => setMinTP(Number(e.target.value) || 0)}
                    className="w-full glass-input px-3 py-2 rounded-xl text-white text-xs"
                    required
                  />
                </div>
                <div>
                  <label className="block text-zinc-300 text-xxs font-semibold mb-1">Max Top Up (Rp)</label>
                  <input 
                    type="number" 
                    value={maxTP}
                    onChange={(e) => setMaxTP(Number(e.target.value) || 0)}
                    className="w-full glass-input px-3 py-2 rounded-xl text-white text-xs"
                    required
                  />
                </div>
                <div>
                  <label className="block text-zinc-300 text-xxs font-semibold mb-1">Biaya Admin Pesanan (Rp)</label>
                  <input 
                    type="number" 
                    value={adminFee}
                    onChange={(e) => setAdminFee(Number(e.target.value) || 0)}
                    className="w-full glass-input px-3 py-2 rounded-xl text-white text-xs"
                    required
                  />
                </div>
              </div>

              {/* SEO Configurations */}
              <div className="border-t border-zinc-900 pt-6 space-y-4">
                <p className="text-xs font-bold text-white uppercase tracking-wider text-brand-orange">Optimasi SEO & Meta Tag</p>
                <div>
                  <label className="block text-zinc-300 text-xs font-semibold mb-1.5">SEO Meta Title</label>
                  <input 
                    type="text" 
                    value={seoTitle}
                    onChange={(e) => setSeoTitle(e.target.value)}
                    className="w-full glass-input px-3 py-2 rounded-xl text-white text-xs"
                    required
                  />
                </div>
                <div>
                  <label className="block text-zinc-300 text-xs font-semibold mb-1.5">SEO Meta Description</label>
                  <textarea 
                    value={seoDesc}
                    onChange={(e) => setSeoDesc(e.target.value)}
                    className="w-full glass-input px-3 py-2 rounded-xl text-white text-xs min-h-[80px]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-zinc-300 text-xs font-semibold mb-1.5">SEO Keywords</label>
                  <input 
                    type="text" 
                    value={seoKeywords}
                    onChange={(e) => setSeoKeywords(e.target.value)}
                    className="w-full glass-input px-3 py-2 rounded-xl text-white text-xs"
                    placeholder="views live shopee, penonton live shopee, booster live"
                  />
                </div>
              </div>

              <button 
                type="submit"
                className="w-full py-3 bg-brand-orange text-white font-semibold text-sm rounded-xl transition btn-neon"
              >
                Terapkan & Simpan Semua Pengaturan Website
              </button>
            </form>
          </div>
        )}

        {/* TAB 10: BACKUP & RESTORE DATABASE */}
        {!loading && activeAdminTab === "backup" && (
          <div className="glass-card p-6 rounded-2xl border border-brand-orange/10 space-y-6">
            <div>
              <h3 className="font-display font-semibold text-lg text-white">Backup & Restore Cadangan Database</h3>
              <p className="text-zinc-400 text-sm mt-0.5">Simpan atau pulihkan data database secara offline dengan mudah.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Backup */}
              <div className="p-5 border border-zinc-800 bg-zinc-950/40 rounded-xl flex flex-col justify-between items-start gap-4">
                <div>
                  <h4 className="font-semibold text-white">Unduh Backup JSON Database</h4>
                  <p className="text-zinc-500 text-xs mt-1">Download file cadangan seluruh data pengguna, pesanan, dan konfigurasi website ke komputer Anda.</p>
                </div>
                <button
                  type="button"
                  onClick={downloadBackup}
                  className="px-4 py-2 bg-brand-orange text-white text-xs font-semibold rounded-xl transition btn-neon flex items-center gap-1.5"
                >
                  <Download className="w-4 h-4" /> Download Backup DB (.json)
                </button>
              </div>

              {/* Restore */}
              <form onSubmit={handleRestoreDatabase} className="p-5 border border-zinc-800 bg-zinc-950/40 rounded-xl space-y-4">
                <div>
                  <h4 className="font-semibold text-white">Pulihkan Database (Restore)</h4>
                  <p className="text-zinc-500 text-xs mt-1">Tempelkan isi file JSON backup Anda di kolom bawah ini untuk memulihkan seluruh state aplikasi.</p>
                </div>

                <textarea
                  value={backupJson}
                  onChange={(e) => setBackupJson(e.target.value)}
                  placeholder='Tempelkan isi JSON backup di sini... {"users": [...], "orders": [...]}'
                  className="w-full glass-input px-3 py-2 rounded-xl text-white text-xs min-h-[120px] font-mono text-xxs"
                  required
                />

                <button
                  type="submit"
                  disabled={!backupJson.trim()}
                  className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white text-xs font-semibold rounded-xl transition disabled:opacity-50 flex items-center gap-1.5"
                >
                  <Upload className="w-4 h-4" /> Restore Database
                </button>
              </form>
            </div>
          </div>
        )}
      </div>

      {/* CUSTOM CONFIRMATION MODAL */}
      {confirmModal && confirmModal.isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="glass-panel max-w-sm w-full p-6 rounded-2xl border border-white/10 shadow-2xl scale-in-center">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-red-500/20 flex items-center justify-center">
                <AlertCircle className="w-6 h-6 text-red-500" />
              </div>
              <h3 className="font-display font-bold text-lg text-white">{confirmModal.title}</h3>
            </div>
            
            <p className="text-zinc-400 text-sm mb-6 leading-relaxed">
              {confirmModal.message}
            </p>
            
            <div className="flex gap-3">
              <button 
                onClick={() => setConfirmModal(null)}
                className="flex-1 px-4 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-semibold transition"
              >
                Batal
              </button>
              <button 
                onClick={confirmModal.onConfirm}
                className="flex-1 px-4 py-2.5 rounded-xl bg-red-500 hover:bg-red-600 text-white text-xs font-bold transition btn-neon shadow-red-500/20 shadow-lg"
              >
                Hapus Data
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
