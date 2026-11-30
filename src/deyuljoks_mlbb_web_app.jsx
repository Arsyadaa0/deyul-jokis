import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Gamepad2,
  ShieldCheck,
  Zap,
  Trophy,
  ShoppingCart,
  MessageSquare,
  Star,
  CheckCircle,
  Clock,
  ChevronRight,
  Users,
  Sparkles,
  Search,
  Menu,
  X,
  Filter,
  Smartphone,
  Info,
  HelpCircle,
  PlusCircle,
  Trash2,
  Lock,
  Unlock,
  Key,
  Swords,
  Camera,
  Copy,
  Check,
  Wallet,
  AlertTriangle,
} from 'lucide-react';

const API_BASE_URL = import.meta.env.VITE_API_URL || '';
const TOKEN_STORAGE_KEY = 'deyuljoks_admin_token_v1';

// Pricing Data according to specification
const RANK_CATEGORIES = {
  WARRIOR_EPIC: {
    id: 'WARRIOR_EPIC',
    name: 'Warrior – Epic',
    price: 3000,
    ranks: ['Warrior', 'Elite', 'Master', 'Grandmaster', 'Epic'],
    badge: 'Warrior - Epic (Rp3.000/game)',
    color: 'from-blue-600 to-cyan-500',
    borderColor: 'border-cyan-500/40',
    glowColor: 'shadow-cyan-500/20',
  },
  LEGEND: {
    id: 'LEGEND',
    name: 'Legend',
    price: 5000,
    ranks: ['Legend V', 'Legend IV', 'Legend III', 'Legend II', 'Legend I'],
    badge: 'Legend (Rp5.000/game)',
    color: 'from-purple-600 to-pink-500',
    borderColor: 'border-purple-500/40',
    glowColor: 'shadow-purple-500/20',
  },
  MYTHIC_IMMORTAL: {
    id: 'MYTHIC_IMMORTAL',
    name: 'Mythic – Mythic Immortal',
    price: 7000,
    ranks: ['Mythic ⭐', 'Mythic Honor (25+)', 'Mythic Glory (50+)', 'Mythic Immortal (100+)'],
    badge: 'Mythic - Immortal (Rp7.000/game)',
    color: 'from-amber-500 to-yellow-400',
    borderColor: 'border-amber-500/40',
    glowColor: 'shadow-amber-500/20',
  },
};

// Tarif tambahan request hero berdasarkan tingkat kesulitan MLBB (per match)
const HERO_DIFFICULTY_RATES = {
  NONE: {
    id: 'NONE',
    label: 'Bebas Hero',
    difficultyText: 'Tanpa Request Hero',
    surcharge: 0,
    heroes: [],
  },
  EASY: {
    id: 'EASY',
    label: 'Mudah',
    difficultyText: 'Kesulitan Mudah',
    surcharge: 3000,
    heroes: ['Layla', 'Miya', 'Zilong', 'Eudora', 'Balmond', 'Hanabi'],
  },
  MEDIUM: {
    id: 'MEDIUM',
    label: 'Menengah',
    difficultyText: 'Kesulitan Menengah',
    surcharge: 5000,
    heroes: ['Tigreal', 'Saber', 'Beatrix', 'Ruby', 'Julian', 'Xavier'],
  },
  HARD: {
    id: 'HARD',
    label: 'Sulit',
    difficultyText: 'Kesulitan Sulit',
    surcharge: 7000,
    heroes: ['Ling', 'Gusion', 'Hayabusa', 'Chou', 'Lancelot', 'Joy'],
  },
  VERY_HARD: {
    id: 'VERY_HARD',
    label: 'Sangat Sulit',
    difficultyText: 'Kesulitan Sangat Sulit',
    surcharge: 9000,
    heroes: ['Fanny', 'Kagura', 'Benedetta', 'Valentina', 'Yve', 'Selena'],
  },
};

const MABOR_ROLES = ['Gold Lane', 'EXP Lane', 'Mid Lane', 'Jungle', 'Roam', 'Fleksibel'];

const PROMO_CODES = {
  DEYUL10: 10,
  MABARPRO: 15,
  DEYULMLBB: 20,
};

const INITIAL_ORDERS = [
  { id: 'DY-701', user: 'Rian***', category: 'WARRIOR_EPIC', matches: 5, service: 'Joki Akun', total: 13500, status: 'Completed', time: '10 min ago', phone: '0812****8891', loginVia: 'Moonton', heroDifficulty: 'NONE', requestedHero: '-', role: 'Fleksibel' },
  { id: 'DY-702', user: 'Bagas***', category: 'LEGEND', matches: 10, service: 'Mabar (Main Bareng)', total: 50000, status: 'On Process', time: '20 min ago', phone: '0857****1102', loginVia: 'VK', heroDifficulty: 'NONE', requestedHero: '-', role: 'Gold Lane' },
  { id: 'DY-703', user: 'Dicky***', category: 'MYTHIC_IMMORTAL', matches: 7, service: 'Joki Akun', total: 49000, status: 'Completed', time: '1 hour ago', phone: '0896****4432', loginVia: 'Moonton', heroDifficulty: 'NONE', requestedHero: '-', role: 'Jungle' },
  { id: 'DY-704', user: 'Fajar***', category: 'WARRIOR_EPIC', matches: 4, service: 'Joki Akun', total: 12000, status: 'Pending', time: 'Baru saja', phone: '0813****9021', loginVia: 'TikTok', heroDifficulty: 'NONE', requestedHero: '-', role: 'Roam' },
  { id: 'DY-705', user: 'Raka***', category: 'MYTHIC_IMMORTAL', matches: 3, service: 'Mabar (Main Bareng)', total: 21000, status: 'On Process', time: '5 min ago', phone: '0821****7655', loginVia: 'Moonton', heroDifficulty: 'NONE', requestedHero: '-', role: 'Mid Lane' },
];

function normalizeWaNumber(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('62')) return digits;
  if (digits.startsWith('0')) return `62${digits.slice(1)}`;
  return `62${digits}`;
}

export default function App() {
  // Navigation & Admin State
  const [activeTab, setActiveTab] = useState('home');
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // --- KEAMANAN ADMIN BERBASIS TOKEN BACKEND ---
  const [adminPasswordInput, setAdminPasswordInput] = useState('');
  const [adminToken, setAdminToken] = useState(() => {
    try {
      return sessionStorage.getItem(TOKEN_STORAGE_KEY) || '';
    } catch {
      return '';
    }
  });
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [showPinModal, setShowPinModal] = useState(false);
  const [pinError, setPinError] = useState('');

  // Order Form State
  const [serviceType, setServiceType] = useState('Joki Akun');
  const [selectedCategoryKey, setSelectedCategoryKey] = useState('WARRIOR_EPIC');
  const [selectedSubRank, setSelectedSubRank] = useState('Epic');
  const [mabarRole, setMabarRole] = useState('Gold Lane');
  const [matchCount, setMatchCount] = useState(5);
  const [userId, setUserId] = useState('');
  const [zoneId, setZoneId] = useState('');
  const [loginVia, setLoginVia] = useState('Moonton');
  const [heroDifficultyKey, setHeroDifficultyKey] = useState('NONE');
  const [requestHero, setRequestHero] = useState('');
  const [waNumber, setWaNumber] = useState('');
  const [formFeedback, setFormFeedback] = useState({ type: '', text: '' });
  const [lastCreatedOrderId, setLastCreatedOrderId] = useState('');
  const [copiedOrderId, setCopiedOrderId] = useState(false);

  // Order Tracker Search
  const [orderSearchQuery, setOrderSearchQuery] = useState('');

  // Promo State
  const [promoCode, setPromoCode] = useState('');
  const [discountPercent, setDiscountPercent] = useState(0);
  const [promoMsg, setPromoMsg] = useState({ type: '', text: '' });

  // Orders & Admin WA State (dari Backend)
  const [orders, setOrders] = useState(INITIAL_ORDERS);
  const [orderFilter, setOrderFilter] = useState('All');
  const [whatsappAdminNumber, setWhatsappAdminNumber] = useState('085810542005');
  const [adminActionMsg, setAdminActionMsg] = useState('');

  // New Order Form inside Admin
  const [adminNewUser, setAdminNewUser] = useState('');
  const [adminNewMatches, setAdminNewMatches] = useState(5);
  const [adminNewCategory, setAdminNewCategory] = useState('WARRIOR_EPIC');

  const isJokiMode = serviceType === 'Joki Akun';

  const fetchPublicData = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/public-data`);
      if (!res.ok) return;
      const data = await res.json();
      if (data.ok) {
        if (Array.isArray(data.orders)) {
          setOrders(data.orders);
        }
        if (typeof data.adminWaNumber === 'string' && data.adminWaNumber.trim()) {
          setWhatsappAdminNumber(data.adminWaNumber.trim());
        }
      }
    } catch {
      // Fallback ke data awal jika backend belum menyala
    }
  }, []);

  useEffect(() => {
    fetchPublicData();
  }, [fetchPublicData]);

  // Cek apakah token tersimpan masih valid di server
  useEffect(() => {
    if (!adminToken) {
      setIsAdminLoggedIn(false);
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/admin/session`, {
          headers: { Authorization: `Bearer ${adminToken}` },
        });
        if (!cancelled) {
          if (res.ok) {
            setIsAdminLoggedIn(true);
          } else {
            sessionStorage.removeItem(TOKEN_STORAGE_KEY);
            setAdminToken('');
            setIsAdminLoggedIn(false);
            setIsAdminOpen(false);
          }
        }
      } catch {
        if (!cancelled) {
          setIsAdminLoggedIn(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [adminToken]);

  // Active Category & Hero Difficulty Calculation (Request Hero hanya aktif saat Joki Akun)
  const currentCategory = RANK_CATEGORIES[selectedCategoryKey];
  const activeHeroDifficultyKey = isJokiMode ? heroDifficultyKey : 'NONE';
  const currentHeroDifficulty = HERO_DIFFICULTY_RATES[activeHeroDifficultyKey];
  const basePricePerMatch = currentCategory.price;
  const heroSurchargePerMatch = isJokiMode ? currentHeroDifficulty.surcharge : 0;
  const effectivePricePerMatch = basePricePerMatch + heroSurchargePerMatch;
  const rawSubtotal = effectivePricePerMatch * matchCount;
  const discountAmount = (rawSubtotal * discountPercent) / 100;
  const finalTotal = Math.max(0, Math.round(rawSubtotal - discountAmount));

  // Live Notification Ticker Index
  const [tickerIndex, setTickerIndex] = useState(0);
  useEffect(() => {
    if (orders.length === 0) {
      setTickerIndex(0);
      return;
    }
    setTickerIndex((prev) => (prev >= orders.length ? 0 : prev));
    const timer = setInterval(() => {
      setTickerIndex((prev) => (prev + 1) % orders.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [orders.length]);

  const activeTickerOrder = orders.length > 0 ? orders[tickerIndex % orders.length] : null;

  // Handle Klik Tombol Admin
  const handleAdminClick = () => {
    if (isAdminLoggedIn && adminToken) {
      setIsAdminOpen(!isAdminOpen);
      setAdminActionMsg('');
    } else {
      setShowPinModal(true);
      setAdminPasswordInput('');
      setPinError('');
    }
  };

  // Verifikasi Password Admin ke Backend
  const handleVerifyPin = async (e) => {
    e.preventDefault();
    setPinError('');

    if (!adminPasswordInput.trim()) {
      setPinError('Masukkan password admin terlebih dahulu.');
      return;
    }

    setIsLoggingIn(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: adminPasswordInput }),
      });
      const data = await res.json().catch(() => ({}));

      if (res.ok && data.ok && data.token) {
        sessionStorage.setItem(TOKEN_STORAGE_KEY, data.token);
        setAdminToken(data.token);
        setIsAdminLoggedIn(true);
        setShowPinModal(false);
        setIsAdminOpen(true);
        setAdminPasswordInput('');
        setPinError('');
        await fetchPublicData();
      } else {
        setPinError(data.message || 'Password salah! Coba lagi.');
        setAdminPasswordInput('');
      }
    } catch {
      setPinError('Gagal terhubung ke server backend (pastikan berjalan di port 4000).');
    } finally {
      setIsLoggingIn(false);
    }
  };

  // Logout Admin
  const handleAdminLogout = async () => {
    try {
      if (adminToken) {
        await fetch(`${API_BASE_URL}/api/admin/logout`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${adminToken}` },
        });
      }
    } catch {
      // Tetap bersihkan state lokal
    } finally {
      sessionStorage.removeItem(TOKEN_STORAGE_KEY);
      setAdminToken('');
      setIsAdminLoggedIn(false);
      setIsAdminOpen(false);
      setAdminActionMsg('');
    }
  };

  // Apply Voucher
  const handleApplyPromo = () => {
    const cleanCode = promoCode.trim().toUpperCase();
    if (!cleanCode) {
      setPromoMsg({ type: 'error', text: 'Masukkan kode voucher terlebih dahulu.' });
      return;
    }

    if (PROMO_CODES[cleanCode]) {
      const disc = PROMO_CODES[cleanCode];
      setDiscountPercent(disc);
      setPromoMsg({ type: 'success', text: `Voucher Berhasil! Diskon ${disc}% terpasang.` });
    } else {
      setDiscountPercent(0);
      setPromoMsg({ type: 'error', text: 'Kode voucher tidak valid atau sudah kadaluarsa.' });
    }
  };

  const handleCopyOrderId = async (idToCopy) => {
    if (!idToCopy) return;
    try {
      await navigator.clipboard.writeText(idToCopy);
      setCopiedOrderId(true);
      setTimeout(() => setCopiedOrderId(false), 2000);
    } catch {
      setCopiedOrderId(false);
    }
  };

  // Direct WhatsApp Checkout + Kirim Order ke Backend
  const handleCheckoutWA = async (e) => {
    e.preventDefault();
    setFormFeedback({ type: '', text: '' });

    const cleanUserId = userId.trim();
    const cleanZoneId = zoneId.trim();
    const normalizedWa = normalizeWaNumber(waNumber);

    if (!/^\d{5,15}$/.test(cleanUserId)) {
      setFormFeedback({ type: 'error', text: 'User ID Mobile Legends harus berupa angka (5–15 digit).' });
      return;
    }

    if (!/^\d{4,6}$/.test(cleanZoneId)) {
      setFormFeedback({ type: 'error', text: 'Zone ID (Server) harus berupa angka (4–6 digit).' });
      return;
    }

    if (normalizedWa.length < 10 || normalizedWa.length > 15) {
      setFormFeedback({ type: 'error', text: 'Nomor WhatsApp tidak valid. Masukkan nomor aktif (contoh: 085810542005).' });
      return;
    }

    if (isJokiMode && heroDifficultyKey !== 'NONE' && !requestHero.trim()) {
      setFormFeedback({ type: 'error', text: 'Silakan pilih atau ketik nama hero yang ingin di-request sesuai tingkat kesulitan.' });
      return;
    }

    const safeMatches = Math.max(1, parseInt(matchCount, 10) || 1);
    const computedRawSubtotal = effectivePricePerMatch * safeMatches;
    const computedDiscount = (computedRawSubtotal * discountPercent) / 100;
    const computedFinalTotal = Math.max(0, Math.round(computedRawSubtotal - computedDiscount));

    const heroSummaryText = !isJokiMode
      ? '-'
      : heroDifficultyKey === 'NONE'
      ? 'Bebas Hero / Bebas Role'
      : `${requestHero.trim()} (${currentHeroDifficulty.difficultyText} +Rp ${heroSurchargePerMatch.toLocaleString('id-ID')}/game)`;

    const fallbackOrderId = `DY-${Math.floor(700 + Math.random() * 300)}`;
    const maskedPhone =
      normalizedWa.length > 6
        ? `${normalizedWa.slice(0, 4)}****${normalizedWa.slice(-4)}`
        : normalizedWa;

    const orderPayload = {
      user: cleanUserId.length > 3 ? `${cleanUserId.substring(0, 3)}***` : 'User',
      category: selectedCategoryKey,
      matches: safeMatches,
      service: serviceType,
      total: computedFinalTotal,
      phone: maskedPhone,
      loginVia,
      heroDifficulty: activeHeroDifficultyKey,
      requestedHero: heroSummaryText,
      role: !isJokiMode ? mabarRole : 'Fleksibel',
    };

    let createdOrderId = fallbackOrderId;
    try {
      const res = await fetch(`${API_BASE_URL}/api/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderPayload),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.ok && data.order) {
          createdOrderId = data.order.id;
          setOrders((prev) => [data.order, ...prev]);
        }
      } else {
        setOrders((prev) => [{ id: fallbackOrderId, status: 'Pending', time: 'Baru saja', ...orderPayload }, ...prev]);
      }
    } catch {
      setOrders((prev) => [{ id: fallbackOrderId, status: 'Pending', time: 'Baru saja', ...orderPayload }, ...prev]);
    }

    setLastCreatedOrderId(createdOrderId);
    setFormFeedback({
      type: 'success',
      text: `Order #${createdOrderId} tercatat. Membuka WhatsApp Admin...`,
    });

    const targetWa = normalizeWaNumber(whatsappAdminNumber) || '6285810542005';
    const roleLine = !isJokiMode ? `• Role Mabar: ${mabarRole}\n` : '';
    const heroLines = isJokiMode
      ? `⚔️ *Kesulitan Hero:* ${currentHeroDifficulty.difficultyText} (+Rp ${heroSurchargePerMatch.toLocaleString('id-ID')}/game)\n` +
        `💵 *Tarif Efektif:* Rp ${effectivePricePerMatch.toLocaleString('id-ID')} / game\n`
      : '';
    const heroWaLine = isJokiMode ? `• Request Hero: ${heroSummaryText}\n` : '';

    const waText =
      `*ORDER BARU - DEYULJOKS MLBB* 🎮🔥\n` +
      `---------------------------------------------\n` +
      `🆔 *Order ID:* #${createdOrderId}\n` +
      `📌 *Layanan:* ${serviceType}\n` +
      `🏆 *Tier Rank:* ${currentCategory.name} (${selectedSubRank})\n` +
      `🎯 *Jumlah Match:* ${safeMatches} Match\n` +
      `💰 *Tarif Dasar:* Rp ${basePricePerMatch.toLocaleString('id-ID')} / game\n` +
      `${heroLines}` +
      `${discountPercent > 0 ? `🎟️ *Voucher:* ${discountPercent}% OFF (-Rp ${Math.round(computedDiscount).toLocaleString('id-ID')})\n` : ''}` +
      `💸 *TOTAL BAYAR:* Rp ${computedFinalTotal.toLocaleString('id-ID')}\n\n` +
      `👤 *DATA AKUN PLAYER:*\n` +
      `• User ID (Server): ${cleanUserId} (${cleanZoneId})\n` +
      `• Login Via: ${loginVia}\n` +
      `${roleLine}` +
      `${heroWaLine}` +
      `• No. WA Pemesan: ${normalizedWa}\n\n` +
      `Halo Admin DEYULJOKS, tolong konfirmasi orderan saya ya! Terima kasih 🙏`;

    const encoded = encodeURIComponent(waText);
    window.open(`https://wa.me/${targetWa}?text=${encoded}`, '_blank', 'noopener,noreferrer');
  };

  const handleUpdateStatus = async (id, newStatus) => {
    if (!adminToken) return;
    setAdminActionMsg('');
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/orders/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok && data.order) {
        setOrders((prev) => prev.map((o) => (o.id === id ? data.order : o)));
        setAdminActionMsg(`Status #${id} diubah menjadi ${newStatus}.`);
      } else {
        setAdminActionMsg(data.message || 'Gagal mengubah status order.');
      }
    } catch {
      setAdminActionMsg('Gagal terhubung ke server.');
    }
  };

  const handleDeleteOrder = async (id) => {
    if (!adminToken) return;
    setAdminActionMsg('');
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/orders/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        setOrders((prev) => prev.filter((o) => o.id !== id));
        setAdminActionMsg(`Order #${id} dihapus.`);
      } else {
        setAdminActionMsg(data.message || 'Gagal menghapus order.');
      }
    } catch {
      setAdminActionMsg('Gagal terhubung ke server.');
    }
  };

  const handleSaveAdminWa = async () => {
    if (!adminToken) return;
    setAdminActionMsg('');
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/wa`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ whatsappAdminNumber }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        setWhatsappAdminNumber(data.adminWaNumber);
        setAdminActionMsg('Nomor WA admin berhasil disimpan ke server.');
      } else {
        setAdminActionMsg(data.message || 'Gagal menyimpan nomor WA.');
      }
    } catch {
      setAdminActionMsg('Gagal terhubung ke server.');
    }
  };

  const handleAddAdminOrder = async (e) => {
    e.preventDefault();
    if (!adminToken) return;
    const cleanName = adminNewUser.trim();
    if (!cleanName) return;
    setAdminActionMsg('');

    const safeMatches = Math.max(1, parseInt(adminNewMatches, 10) || 1);
    const catData = RANK_CATEGORIES[adminNewCategory];

    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          user: cleanName,
          category: adminNewCategory,
          matches: safeMatches,
          total: catData.price * safeMatches,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok && data.order) {
        setOrders((prev) => [data.order, ...prev]);
        setAdminNewUser('');
        setAdminActionMsg(`Order simulasi #${data.order.id} ditambahkan.`);
      } else {
        setAdminActionMsg(data.message || 'Gagal menambah order.');
      }
    } catch {
      setAdminActionMsg('Gagal terhubung ke server.');
    }
  };

  const filteredOrders = useMemo(() => {
    if (orderFilter === 'All') return orders;
    return orders.filter((o) => o.status === orderFilter);
  }, [orders, orderFilter]);

  const trackedOrders = useMemo(() => {
    const q = orderSearchQuery.trim().toLowerCase();
    if (!q) return orders;
    return orders.filter(
      (o) =>
        o.id.toLowerCase().includes(q) ||
        o.user.toLowerCase().includes(q) ||
        o.status.toLowerCase().includes(q)
    );
  }, [orders, orderSearchQuery]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-purple-500 selection:text-white">
      {/* GLOWING NEON BACKGROUND */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-purple-600/20 rounded-full blur-[128px]" />
        <div className="absolute top-1/2 -right-40 w-96 h-96 bg-cyan-600/20 rounded-full blur-[128px]" />
        <div className="absolute -bottom-40 left-1/3 w-96 h-96 bg-amber-600/15 rounded-full blur-[128px]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b15_1px,transparent_1px),linear-gradient(to_bottom,#1e293b15_1px,transparent_1px)] bg-[size:3rem_3rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />
      </div>

      {/* TOP NOTIFICATION BAR */}
      <div className="relative z-50 bg-slate-900/90 border-b border-purple-500/20 py-2 px-4 backdrop-blur-md">
        <div className="max-w-7xl mx-auto flex items-center justify-between text-xs sm:text-sm">
          <div className="flex items-center space-x-2 text-cyan-400 truncate">
            <span className="flex h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
            <span className="font-extrabold uppercase tracking-widest text-[10px] sm:text-xs bg-purple-950/80 text-purple-300 border border-purple-800 px-2 py-0.5 rounded">
              LIVE TRANSACTION
            </span>
            {activeTickerOrder ? (
              <p className="truncate text-slate-300">
                <span className="font-semibold text-purple-300">{activeTickerOrder.user}</span> order{' '}
                <span className="text-amber-400 font-bold">{activeTickerOrder.matches} Match</span> ({RANK_CATEGORIES[activeTickerOrder.category]?.name}) —{' '}
                <span className="text-emerald-400 font-bold">Rp {activeTickerOrder.total?.toLocaleString('id-ID')}</span>
              </p>
            ) : (
              <p className="truncate text-slate-400">Siap menerima order joki & mabar MLBB hari ini.</p>
            )}
          </div>
          <button
            type="button"
            onClick={handleAdminClick}
            className="hidden sm:flex items-center space-x-1.5 text-xs text-slate-300 hover:text-purple-400 transition-colors bg-slate-800/80 px-2.5 py-1 rounded-md border border-slate-700"
          >
            {isAdminLoggedIn ? <Unlock className="w-3.5 h-3.5 text-emerald-400" /> : <Lock className="w-3.5 h-3.5 text-amber-400" />}
            <span>{isAdminOpen ? 'Tutup Panel' : 'Admin Area'}</span>
          </button>
        </div>
      </div>

      {/* STICKY HEADER / NAVBAR */}
      <header className="sticky top-0 z-40 bg-slate-950/85 backdrop-blur-lg border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Brand Logo */}
            <div
              className="flex items-center space-x-3 cursor-pointer"
              onClick={() => {
                setActiveTab('home');
                setIsAdminOpen(false);
              }}
            >
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 via-pink-500 to-cyan-400 p-0.5 shadow-lg shadow-purple-500/25">
                <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                  <Gamepad2 className="w-6 h-6 text-purple-400" />
                </div>
              </div>
              <div>
                <span className="text-lg font-black tracking-wider bg-gradient-to-r from-purple-400 via-pink-300 to-cyan-400 bg-clip-text text-transparent">
                  DEYULJOKS MLBB
                </span>
                <span className="block text-[9px] tracking-widest text-slate-400 uppercase font-semibold">
                  Joki & Mabar Official
                </span>
              </div>
            </div>

            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center space-x-1 text-sm font-semibold">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('home');
                  setIsAdminOpen(false);
                }}
                className={`px-3.5 py-2 rounded-lg transition-all ${
                  activeTab === 'home' && !isAdminOpen
                    ? 'bg-purple-500/15 text-purple-300 border border-purple-500/30'
                    : 'text-slate-300 hover:text-white hover:bg-slate-900'
                }`}
              >
                Kalkulator Order
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('services');
                  setIsAdminOpen(false);
                }}
                className={`px-3.5 py-2 rounded-lg transition-all ${
                  activeTab === 'services' && !isAdminOpen
                    ? 'bg-purple-500/15 text-purple-300 border border-purple-500/30'
                    : 'text-slate-300 hover:text-white hover:bg-slate-900'
                }`}
              >
                Layanan & Tarif
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('orders');
                  setIsAdminOpen(false);
                }}
                className={`px-3.5 py-2 rounded-lg transition-all ${
                  activeTab === 'orders' && !isAdminOpen
                    ? 'bg-purple-500/15 text-purple-300 border border-purple-500/30'
                    : 'text-slate-300 hover:text-white hover:bg-slate-900'
                }`}
              >
                Live Order Status
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('faq');
                  setIsAdminOpen(false);
                }}
                className={`px-3.5 py-2 rounded-lg transition-all ${
                  activeTab === 'faq' && !isAdminOpen
                    ? 'bg-purple-500/15 text-purple-300 border border-purple-500/30'
                    : 'text-slate-300 hover:text-white hover:bg-slate-900'
                }`}
              >
                FAQ & Garansi
              </button>
            </nav>

            {/* CTA Buttons */}
            <div className="hidden md:flex items-center space-x-3">
              <button
                type="button"
                onClick={handleAdminClick}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center space-x-1.5 transition-all border ${
                  isAdminLoggedIn
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 shadow-lg shadow-emerald-500/10'
                    : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-slate-500'
                }`}
              >
                {isAdminLoggedIn ? <Unlock className="w-4 h-4 text-emerald-400" /> : <Lock className="w-4 h-4 text-amber-400" />}
                <span>{isAdminOpen ? 'Tutup Panel' : 'Admin Area'}</span>
              </button>

              <a
                href="#order-calculator"
                onClick={() => {
                  setActiveTab('home');
                  setIsAdminOpen(false);
                }}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-purple-600 via-pink-500 to-cyan-400 hover:opacity-90 text-slate-950 font-black text-xs shadow-lg shadow-purple-500/20 transition-all flex items-center space-x-1.5"
              >
                <ShoppingCart className="w-4 h-4" />
                <span>PESAN SEKARANG</span>
              </a>
            </div>

            {/* Mobile Burger */}
            <div className="md:hidden flex items-center space-x-2">
              <button
                type="button"
                onClick={handleAdminClick}
                className="p-2 text-slate-300 hover:text-white bg-slate-900 rounded-lg border border-slate-800"
              >
                {isAdminLoggedIn ? <Unlock className="w-5 h-5 text-emerald-400" /> : <Lock className="w-5 h-5 text-amber-400" />}
              </button>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 text-slate-300 hover:text-white bg-slate-900 rounded-lg border border-slate-800"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Dropdown */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-slate-900/95 border-b border-slate-800 px-4 pt-3 pb-4 space-y-2 text-sm font-semibold">
            <button
              type="button"
              onClick={() => {
                setActiveTab('home');
                setIsAdminOpen(false);
                setMobileMenuOpen(false);
              }}
              className="w-full text-left px-3 py-2 rounded-lg text-slate-200 hover:bg-slate-800"
            >
              Kalkulator Order
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('services');
                setIsAdminOpen(false);
                setMobileMenuOpen(false);
              }}
              className="w-full text-left px-3 py-2 rounded-lg text-slate-200 hover:bg-slate-800"
            >
              Layanan & Tarif Harga
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('orders');
                setIsAdminOpen(false);
                setMobileMenuOpen(false);
              }}
              className="w-full text-left px-3 py-2 rounded-lg text-slate-200 hover:bg-slate-800"
            >
              Status Live Order
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('faq');
                setIsAdminOpen(false);
                setMobileMenuOpen(false);
              }}
              className="w-full text-left px-3 py-2 rounded-lg text-slate-200 hover:bg-slate-800"
            >
              FAQ & Garansi
            </button>
            <button
              type="button"
              onClick={() => {
                handleAdminClick();
                setMobileMenuOpen(false);
              }}
              className="w-full text-left px-3 py-2 rounded-lg text-amber-400 bg-amber-500/10 border border-amber-500/30 flex items-center space-x-2"
            >
              <Lock className="w-4 h-4" />
              <span>{isAdminLoggedIn ? 'Tutup Dashboard Admin' : 'Masuk Admin Area'}</span>
            </button>
          </div>
        )}
      </header>

      {/* MODAL LOGIN ADMIN */}
      {showPinModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
          <div className="bg-slate-900 border border-purple-500/40 rounded-3xl p-6 sm:p-8 max-w-sm w-full shadow-2xl space-y-5 relative">
            <button
              type="button"
              onClick={() => setShowPinModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center space-y-2">
              <div className="w-12 h-12 rounded-2xl bg-purple-500/20 text-purple-400 flex items-center justify-center mx-auto border border-purple-500/30">
                <Key className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-black text-white">Autentikasi Admin</h3>
              <p className="text-xs text-slate-400">
                Password diverifikasi di server backend DEYULJOKS MLBB.
              </p>
            </div>

            <form onSubmit={handleVerifyPin} className="space-y-4">
              <div>
                <input
                  type="password"
                  placeholder="Masukkan Password Admin"
                  value={adminPasswordInput}
                  onChange={(e) => setAdminPasswordInput(e.target.value)}
                  autoFocus
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-center text-base tracking-wider text-white font-bold focus:outline-none focus:border-purple-500"
                />
                {pinError && (
                  <p className="text-xs text-rose-400 text-center mt-1.5 font-medium">
                    {pinError}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={isLoggingIn}
                className="w-full py-3 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-60 text-white font-bold text-sm shadow-lg shadow-purple-500/25 transition-all"
              >
                {isLoggingIn ? 'Memeriksa...' : 'Buka Admin Panel'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MAIN CONTAINER */}
      <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* ADMIN MODE DASHBOARD */}
        {isAdminOpen && isAdminLoggedIn ? (
          <div className="space-y-6 animate-fadeIn">
            <div className="bg-slate-900/90 border border-emerald-500/30 rounded-3xl p-6 backdrop-blur-xl">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-800">
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center space-x-1">
                      <Unlock className="w-3 h-3 mr-1" />
                      <span>ADMIN ACCESS GRANTED</span>
                    </span>
                    <span className="text-slate-400 text-xs">DEYULJOKS MLBB Server API (:4000)</span>
                  </div>
                  <h2 className="text-2xl font-black text-white mt-1">Kelola Transaksi Joki</h2>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center bg-slate-950 border border-slate-800 rounded-lg p-1">
                    <Filter className="w-4 h-4 text-slate-400 ml-2" />
                    <select
                      value={orderFilter}
                      onChange={(e) => setOrderFilter(e.target.value)}
                      className="bg-transparent text-xs text-slate-200 font-medium p-1.5 focus:outline-none cursor-pointer"
                    >
                      <option value="All" className="bg-slate-900">Semua Status</option>
                      <option value="Pending" className="bg-slate-900">Pending</option>
                      <option value="On Process" className="bg-slate-900">On Process</option>
                      <option value="Completed" className="bg-slate-900">Completed</option>
                    </select>
                  </div>

                  <div className="flex items-center bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 space-x-2">
                    <Smartphone className="w-4 h-4 text-emerald-400" />
                    <span className="text-xs text-slate-400">No. WA:</span>
                    <input
                      type="text"
                      value={whatsappAdminNumber}
                      onChange={(e) => setWhatsappAdminNumber(e.target.value)}
                      className="bg-transparent text-xs text-emerald-400 font-mono focus:outline-none w-28 font-bold"
                    />
                    <button
                      type="button"
                      onClick={handleSaveAdminWa}
                      className="px-2 py-0.5 rounded bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 text-[11px] font-bold"
                    >
                      Simpan
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleAdminLogout}
                    className="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-rose-500/20 text-rose-300 border border-rose-500/40 hover:bg-rose-500/30 transition-colors"
                  >
                    Keluar Admin
                  </button>
                </div>
              </div>

              {adminActionMsg && (
                <div className="mt-4 px-4 py-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-xs text-cyan-200 font-medium">
                  {adminActionMsg}
                </div>
              )}

              {/* Add Order Form for Testing */}
              <form onSubmit={handleAddAdminOrder} className="my-6 bg-slate-950/70 p-4 rounded-2xl border border-slate-800 space-y-3">
                <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider flex items-center space-x-1">
                  <PlusCircle className="w-4 h-4" />
                  <span>Tambah Order Simulasi Baru</span>
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <input
                    type="text"
                    placeholder="Nama / Username User"
                    value={adminNewUser}
                    onChange={(e) => setAdminNewUser(e.target.value)}
                    className="bg-slate-900 border border-slate-700 text-xs text-white p-2.5 rounded-xl"
                  />
                  <select
                    value={adminNewCategory}
                    onChange={(e) => setAdminNewCategory(e.target.value)}
                    className="bg-slate-900 border border-slate-700 text-xs text-white p-2.5 rounded-xl"
                  >
                    <option value="WARRIOR_EPIC">Warrior-Epic (3k)</option>
                    <option value="LEGEND">Legend (5k)</option>
                    <option value="MYTHIC_IMMORTAL">Mythic-Immortal (7k)</option>
                  </select>
                  <input
                    type="number"
                    min="1"
                    placeholder="Match"
                    value={adminNewMatches}
                    onChange={(e) => setAdminNewMatches(Math.max(1, parseInt(e.target.value, 10) || 1))}
                    className="bg-slate-900 border border-slate-700 text-xs text-white p-2.5 rounded-xl"
                  />
                  <button
                    type="submit"
                    className="bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs p-2.5 rounded-xl transition-all"
                  >
                    + Tambah Order
                  </button>
                </div>
              </form>

              {/* Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-slate-300">
                  <thead className="text-xs text-slate-400 uppercase bg-slate-950/80 border-b border-slate-800">
                    <tr>
                      <th className="px-4 py-3">ID / User</th>
                      <th className="px-4 py-3">Layanan & Login</th>
                      <th className="px-4 py-3">Tier & Match</th>
                      <th className="px-4 py-3">Request Hero</th>
                      <th className="px-4 py-3">Total Biaya</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Kelola Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {filteredOrders.length === 0 ? (
                      <tr>
                        <td colSpan="7" className="px-4 py-8 text-center text-xs text-slate-400">
                          Tidak ada order pada filter ini.
                        </td>
                      </tr>
                    ) : (
                      filteredOrders.map((ord) => (
                        <tr key={ord.id} className="hover:bg-slate-800/30 transition-colors">
                          <td className="px-4 py-3 font-mono">
                            <span className="text-purple-400 font-bold">{ord.id}</span>
                            <span className="block text-xs text-slate-400">
                              {ord.user} ({ord.phone})
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <span className="font-semibold text-white">{ord.service}</span>
                            <span className="block text-xs text-cyan-400">
                              Via: {ord.loginVia} {ord.role && ord.role !== 'Fleksibel' ? `• ${ord.role}` : ''}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <span className="text-amber-300 font-semibold">{RANK_CATEGORIES[ord.category]?.name}</span>
                            <span className="block text-xs text-slate-400">{ord.matches} Match</span>
                          </td>
                          <td className="px-4 py-3 text-xs text-slate-300">{ord.requestedHero || '-'}</td>
                          <td className="px-4 py-3 font-black text-emerald-400">
                            Rp {ord.total.toLocaleString('id-ID')}
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${
                                ord.status === 'Completed'
                                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                                  : ord.status === 'On Process'
                                  ? 'bg-blue-500/20 text-blue-400 border border-blue-500/40'
                                  : 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                              }`}
                            >
                              {ord.status}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center space-x-2">
                              <select
                                value={ord.status}
                                onChange={(e) => handleUpdateStatus(ord.id, e.target.value)}
                                className="bg-slate-950 border border-slate-700 text-xs text-slate-200 rounded p-1.5 focus:outline-none"
                              >
                                <option value="Pending">Pending</option>
                                <option value="On Process">On Process</option>
                                <option value="Completed">Completed</option>
                              </select>
                              <button
                                type="button"
                                onClick={() => handleDeleteOrder(ord.id)}
                                className="p-1.5 text-rose-400 hover:bg-rose-500/20 rounded-lg transition-colors"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ) : (
          <>
            {/* HERO SECTION */}
            <div className="text-center py-6 sm:py-12 max-w-4xl mx-auto space-y-5">
              <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-purple-950/80 border border-purple-500/30 text-purple-300 text-xs font-bold backdrop-blur-md">
                <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" />
                <span>OFFICIAL SERVICE BY DEYULJOKS MLBB</span>
              </div>

              <h1 className="text-3xl sm:text-6xl font-black tracking-tight text-white leading-tight">
                JOKI & MABAR MOBILE LEGENDS <br />
                <span className="bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-400 bg-clip-text text-transparent">
                  PRO PLAYER ONLY — ANTI DARK SYSTEM
                </span>
              </h1>

              <p className="text-slate-400 text-sm sm:text-base leading-relaxed max-w-2xl mx-auto">
                Naikkan rank Mobile Legends kamu tanpa ribet bersama tim Mythic Immortal professional.
                Tarif murah transparan, proses kilat, garansi winrate & 100% amanah!
              </p>

              {/* Badges Features */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 text-left">
                <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-3.5 flex items-center space-x-3">
                  <div className="p-2.5 rounded-xl bg-cyan-500/10 text-cyan-400">
                    <Zap className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-white">Proses Cepat</p>
                    <p className="text-[10px] text-slate-400">Langsung di-start</p>
                  </div>
                </div>

                <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-3.5 flex items-center space-x-3">
                  <div className="p-2.5 rounded-xl bg-purple-500/10 text-purple-400">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-white">100% Safe</p>
                    <p className="text-[10px] text-slate-400">Tanpa Hack / Cheat</p>
                  </div>
                </div>

                <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-3.5 flex items-center space-x-3">
                  <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-400">
                    <Trophy className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-white">Joki / Mabar</p>
                    <p className="text-[10px] text-slate-400">Bisa main bareng</p>
                  </div>
                </div>

                <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-3.5 flex items-center space-x-3">
                  <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400">
                    <Star className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-white">High Winrate</p>
                    <p className="text-[10px] text-slate-400">Maniac / Savage MVP</p>
                  </div>
                </div>
              </div>
            </div>

            {/* TAB CALCULATOR & ORDER SECTION */}
            {activeTab === 'home' && (
              <div id="order-calculator" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start pt-4">
                {/* Form Column */}
                <form
                  onSubmit={handleCheckoutWA}
                  className="lg:col-span-7 bg-slate-900/90 border border-slate-800 rounded-3xl p-5 sm:p-8 backdrop-blur-xl shadow-2xl space-y-6"
                >
                  {/* Step 1: Mode Layanan */}
                  <div>
                    <label className="block text-xs font-bold text-purple-400 uppercase tracking-wider mb-3 flex items-center space-x-1.5">
                      <span className="w-5 h-5 rounded-full bg-purple-500 text-slate-950 font-black text-xs flex items-center justify-center">
                        1
                      </span>
                      <span>Pilih Tipe Layanan</span>
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setServiceType('Joki Akun')}
                        className={`p-3.5 sm:p-4 rounded-2xl border text-left transition-all flex items-center space-x-3 ${
                          isJokiMode
                            ? 'bg-purple-500/20 border-purple-500 text-white ring-1 ring-purple-500 shadow-lg shadow-purple-500/10'
                            : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700'
                        }`}
                      >
                        <div
                          className={`p-2 rounded-xl ${
                            isJokiMode ? 'bg-purple-500 text-slate-950' : 'bg-slate-800 text-slate-400'
                          }`}
                        >
                          <Gamepad2 className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="font-bold text-xs sm:text-sm">Joki Akun</p>
                          <p className="text-[10px] text-slate-400">Penjoki yang mainkan</p>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setServiceType('Mabar (Main Bareng)');
                          setHeroDifficultyKey('NONE');
                          setRequestHero('');
                        }}
                        className={`p-3.5 sm:p-4 rounded-2xl border text-left transition-all flex items-center space-x-3 ${
                          !isJokiMode
                            ? 'bg-cyan-500/20 border-cyan-500 text-white ring-1 ring-cyan-500 shadow-lg shadow-cyan-500/10'
                            : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700'
                        }`}
                      >
                        <div
                          className={`p-2 rounded-xl ${
                            !isJokiMode
                              ? 'bg-cyan-500 text-slate-950'
                              : 'bg-slate-800 text-slate-400'
                          }`}
                        >
                          <Users className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="font-bold text-xs sm:text-sm">Mabar (Main Bareng)</p>
                          <p className="text-[10px] text-slate-400">Gendong Pro Player</p>
                        </div>
                      </button>
                    </div>

                    {!isJokiMode && (
                      <div className="mt-3 bg-slate-950/60 p-3 rounded-2xl border border-slate-800">
                        <span className="text-[11px] text-slate-400 block mb-2 font-medium">Pilih Role Utama Mabar:</span>
                        <div className="flex flex-wrap gap-2">
                          {MABOR_ROLES.map((role) => (
                            <button
                              key={role}
                              type="button"
                              onClick={() => setMabarRole(role)}
                              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                                mabarRole === role
                                  ? 'bg-cyan-400 text-slate-950'
                                  : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-white'
                              }`}
                            >
                              {role}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Step 2: Rank Tier Selection */}
                  <div>
                    <label className="block text-xs font-bold text-purple-400 uppercase tracking-wider mb-3 flex items-center space-x-1.5">
                      <span className="w-5 h-5 rounded-full bg-purple-500 text-slate-950 font-black text-xs flex items-center justify-center">
                        2
                      </span>
                      <span>Pilih Kategori Rank</span>
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {Object.keys(RANK_CATEGORIES).map((key) => {
                        const cat = RANK_CATEGORIES[key];
                        const isSelected = selectedCategoryKey === key;
                        return (
                          <button
                            key={key}
                            type="button"
                            onClick={() => {
                              setSelectedCategoryKey(key);
                              setSelectedSubRank(cat.ranks[cat.ranks.length - 1]);
                            }}
                            className={`p-3.5 rounded-2xl border text-left transition-all ${
                              isSelected
                                ? 'bg-slate-800 border-purple-400 ring-2 ring-purple-500/50 text-white'
                                : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:bg-slate-800/40'
                            }`}
                          >
                            <p className="font-bold text-xs text-slate-200">{cat.name}</p>
                            <p className="text-sm font-black text-emerald-400 mt-1">
                              Rp {cat.price.toLocaleString('id-ID')}{' '}
                              <span className="text-[10px] text-slate-400 font-normal">/game</span>
                            </p>
                          </button>
                        );
                      })}
                    </div>

                    {/* Sub Rank Pills */}
                    <div className="mt-3 bg-slate-950/60 p-3 rounded-2xl border border-slate-800">
                      <span className="text-[11px] text-slate-400 block mb-2 font-medium">Sub Rank Spesifik:</span>
                      <div className="flex flex-wrap gap-2">
                        {currentCategory.ranks.map((sub) => (
                          <button
                            key={sub}
                            type="button"
                            onClick={() => setSelectedSubRank(sub)}
                            className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                              selectedSubRank === sub
                                ? 'bg-purple-500 text-slate-950'
                                : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-white'
                            }`}
                          >
                            {sub}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Step 3: Request Hero & Tingkat Kesulitan MLBB (Khusus Joki Akun) */}
                  {isJokiMode && (
                    <div>
                      <label className="block text-xs font-bold text-purple-400 uppercase tracking-wider mb-3 flex items-center space-x-1.5">
                        <span className="w-5 h-5 rounded-full bg-purple-500 text-slate-950 font-black text-xs flex items-center justify-center">
                          3
                        </span>
                        <span className="flex items-center space-x-1">
                          <span>Request Hero & Kesulitan MLBB</span>
                          <Swords className="w-3.5 h-3.5 text-amber-400" />
                        </span>
                      </label>

                      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                        {Object.keys(HERO_DIFFICULTY_RATES).map((diffKey) => {
                          const diff = HERO_DIFFICULTY_RATES[diffKey];
                          const active = heroDifficultyKey === diffKey;
                          return (
                            <button
                              key={diffKey}
                              type="button"
                              onClick={() => {
                                setHeroDifficultyKey(diffKey);
                                if (diffKey === 'NONE') {
                                  setRequestHero('');
                                } else if (diff.heroes.length > 0 && !diff.heroes.includes(requestHero)) {
                                  setRequestHero(diff.heroes[0]);
                                }
                              }}
                              className={`p-2.5 rounded-2xl border text-left transition-all ${
                                active
                                  ? 'bg-amber-500/20 border-amber-400 ring-1 ring-amber-400 text-white'
                                  : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700'
                              }`}
                            >
                              <p className="font-bold text-xs text-slate-100">{diff.label}</p>
                              <p className="text-[11px] font-extrabold text-amber-300 mt-0.5">
                                {diff.surcharge === 0 ? 'Gratis' : `+Rp ${diff.surcharge.toLocaleString('id-ID')}`}
                              </p>
                            </button>
                          );
                        })}
                      </div>

                      {heroDifficultyKey !== 'NONE' && (
                        <div className="mt-3 bg-slate-950/60 p-3.5 rounded-2xl border border-slate-800 space-y-3">
                          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
                            <span>
                              Tarif tambahan request hero:{' '}
                              <strong className="text-amber-300">
                                +Rp {heroSurchargePerMatch.toLocaleString('id-ID')} / game
                              </strong>
                            </span>
                            <span>
                              Tarif per match saat ini:{' '}
                              <strong className="text-emerald-400">
                                Rp {effectivePricePerMatch.toLocaleString('id-ID')} / game
                              </strong>
                            </span>
                          </div>

                          {currentHeroDifficulty.heroes.length > 0 && (
                            <div>
                              <span className="text-[11px] text-slate-400 block mb-2 font-medium">
                                Contoh Hero ({currentHeroDifficulty.label}):
                              </span>
                              <div className="flex flex-wrap gap-1.5">
                                {currentHeroDifficulty.heroes.map((heroName) => (
                                  <button
                                    key={heroName}
                                    type="button"
                                    onClick={() => setRequestHero(heroName)}
                                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                                      requestHero === heroName
                                        ? 'bg-amber-400 text-slate-950'
                                        : 'bg-slate-900 text-slate-300 border border-slate-800 hover:border-amber-500/50'
                                    }`}
                                  >
                                    {heroName}
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}

                          <div>
                            <label className="block text-xs text-slate-400 mb-1">
                              Nama Hero / Catatan Request *
                            </label>
                            <input
                              type="text"
                              placeholder="Ketik atau pilih nama hero (Contoh: Fanny, Ling, Kagura)"
                              value={requestHero}
                              onChange={(e) => setRequestHero(e.target.value)}
                              className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-amber-400"
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Step 4: Match Counter */}
                  <div>
                    <label className="block text-xs font-bold text-purple-400 uppercase tracking-wider mb-3 flex items-center space-x-1.5">
                      <span className="w-5 h-5 rounded-full bg-purple-500 text-slate-950 font-black text-xs flex items-center justify-center">
                        {isJokiMode ? 4 : 3}
                      </span>
                      <span>Jumlah Match / Game</span>
                    </label>
                    <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-slate-300 font-medium">Atur Match:</span>
                        <div className="flex items-center space-x-3">
                          <button
                            type="button"
                            onClick={() => setMatchCount(Math.max(1, matchCount - 1))}
                            className="w-9 h-9 rounded-xl bg-slate-800 border border-slate-700 hover:bg-slate-700 text-white font-bold flex items-center justify-center text-base"
                          >
                            -
                          </button>
                          <input
                            type="number"
                            min="1"
                            value={matchCount}
                            onChange={(e) => setMatchCount(Math.max(1, parseInt(e.target.value, 10) || 1))}
                            className="w-16 bg-slate-900 border border-slate-700 text-center font-black text-cyan-300 text-lg rounded-xl py-1 focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => setMatchCount(matchCount + 1)}
                            className="w-9 h-9 rounded-xl bg-slate-800 border border-slate-700 hover:bg-slate-700 text-white font-bold flex items-center justify-center text-base"
                          >
                            +
                          </button>
                        </div>
                      </div>

                      {/* Presets */}
                      <div className="flex items-center gap-2 pt-1">
                        <span className="text-[10px] text-slate-500 uppercase font-bold">Preset:</span>
                        {[3, 5, 10, 15, 20].map((n) => (
                          <button
                            key={n}
                            type="button"
                            onClick={() => setMatchCount(n)}
                            className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                              matchCount === n
                                ? 'bg-purple-500 text-slate-950'
                                : 'bg-slate-900 text-slate-400 border border-slate-800 hover:bg-slate-800'
                            }`}
                          >
                            {n} Match
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Step 5: Account Details */}
                  <div className="space-y-4">
                    <label className="block text-xs font-bold text-purple-400 uppercase tracking-wider flex items-center space-x-1.5">
                      <span className="w-5 h-5 rounded-full bg-purple-500 text-slate-950 font-black text-xs flex items-center justify-center">
                        {isJokiMode ? 5 : 4}
                      </span>
                      <span>Data Akun & Kontak</span>
                    </label>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">User ID Mobile Legends *</label>
                        <input
                          type="text"
                          inputMode="numeric"
                          placeholder="Contoh: 12345678"
                          value={userId}
                          onChange={(e) => setUserId(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-purple-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">Zone ID (Server) *</label>
                        <input
                          type="text"
                          inputMode="numeric"
                          placeholder="Contoh: 1234"
                          value={zoneId}
                          onChange={(e) => setZoneId(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-purple-500"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">Login Via</label>
                        <select
                          value={loginVia}
                          onChange={(e) => setLoginVia(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-purple-500 cursor-pointer"
                        >
                          <option value="Moonton">Moonton Account</option>
                          <option value="VK">VK Account</option>
                          <option value="TikTok">TikTok Account</option>
                          <option value="Facebook">Facebook Account</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">No. WhatsApp Kamu *</label>
                        <input
                          type="tel"
                          placeholder="Contoh: 085810542005"
                          value={waNumber}
                          onChange={(e) => setWaNumber(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-purple-500"
                        />
                      </div>
                    </div>

                    {/* Voucher Input */}
                    <div className="pt-2">
                      <label className="block text-xs text-slate-400 mb-1">Voucher Diskon (Coba: DEYUL10 atau MABARPRO)</label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="KODE PROMO"
                          value={promoCode}
                          onChange={(e) => setPromoCode(e.target.value)}
                          className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-white uppercase font-mono focus:outline-none focus:border-purple-500"
                        />
                        <button
                          type="button"
                          onClick={handleApplyPromo}
                          className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-700 transition-colors"
                        >
                          Pasang
                        </button>
                      </div>
                      {promoMsg.text && (
                        <p
                          className={`text-xs mt-1.5 font-medium ${
                            promoMsg.type === 'success' ? 'text-emerald-400' : 'text-rose-400'
                          }`}
                        >
                          {promoMsg.text}
                        </p>
                      )}
                    </div>

                    {formFeedback.text && (
                      <div
                        className={`p-3 rounded-xl border text-xs flex items-start space-x-2 ${
                          formFeedback.type === 'success'
                            ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                            : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
                        }`}
                      >
                        <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                        <div className="flex-1 flex flex-wrap items-center justify-between gap-2">
                          <span>{formFeedback.text}</span>
                          {formFeedback.type === 'success' && lastCreatedOrderId && (
                            <button
                              type="button"
                              onClick={() => handleCopyOrderId(lastCreatedOrderId)}
                              className="inline-flex items-center space-x-1 px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-200 font-mono text-[11px] font-bold"
                            >
                              {copiedOrderId ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                              <span>{copiedOrderId ? 'Tersalin' : `Salin #${lastCreatedOrderId}`}</span>
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </form>

                {/* Summary & Checkout Sticky Card */}
                <div className="lg:col-span-5 space-y-6">
                  <div className="bg-slate-900/95 border border-purple-500/30 rounded-3xl p-6 sm:p-8 backdrop-blur-xl shadow-2xl space-y-6 relative overflow-hidden">
                    <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-purple-500 via-pink-500 to-cyan-400" />

                    <div className="flex justify-between items-center pb-4 border-b border-slate-800">
                      <div>
                        <span className="text-[10px] text-purple-400 font-bold tracking-widest uppercase">
                          RINGKASAN ORDER
                        </span>
                        <h3 className="text-xl font-black text-white">DEYULJOKS MLBB</h3>
                      </div>
                      <span className="px-3 py-1 rounded-full bg-purple-950 text-purple-300 text-xs font-bold border border-purple-800">
                        {serviceType}
                      </span>
                    </div>

                    <div className="space-y-3 text-sm">
                      <div className="flex justify-between text-slate-300">
                        <span>Tier Rank:</span>
                        <span className="font-bold text-amber-300">
                          {currentCategory.name} ({selectedSubRank})
                        </span>
                      </div>

                      {!isJokiMode && (
                        <div className="flex justify-between text-slate-300">
                          <span>Role Mabar:</span>
                          <span className="font-bold text-cyan-300">{mabarRole}</span>
                        </div>
                      )}

                      <div className="flex justify-between text-slate-300">
                        <span>Tarif Dasar Rank:</span>
                        <span className="font-semibold text-slate-200">
                          Rp {basePricePerMatch.toLocaleString('id-ID')} / game
                        </span>
                      </div>

                      {isJokiMode && (
                        <>
                          <div className="flex justify-between text-slate-300">
                            <span>Kesulitan Hero:</span>
                            <span className="font-semibold text-amber-300">
                              {currentHeroDifficulty.label} (+Rp {heroSurchargePerMatch.toLocaleString('id-ID')}/game)
                            </span>
                          </div>

                          <div className="flex justify-between text-slate-300">
                            <span>Hero Request:</span>
                            <span className="font-semibold text-white text-right max-w-[190px] truncate">
                              {requestHero.trim() || (heroDifficultyKey === 'NONE' ? 'Bebas Hero' : '-')}
                            </span>
                          </div>
                        </>
                      )}

                      <div className="flex justify-between text-slate-300">
                        <span>Jumlah Match:</span>
                        <span className="font-bold text-cyan-300">{matchCount} Match</span>
                      </div>

                      <div className="flex justify-between text-slate-300">
                        <span>Login Via:</span>
                        <span className="font-semibold text-slate-200">{loginVia}</span>
                      </div>

                      {discountPercent > 0 && (
                        <div className="flex justify-between text-emerald-400 font-semibold pt-1 border-t border-slate-800/60">
                          <span>Voucher ({discountPercent}%):</span>
                          <span>- Rp {Math.round(discountAmount).toLocaleString('id-ID')}</span>
                        </div>
                      )}

                      <div className="pt-4 border-t border-slate-800 flex justify-between items-end">
                        <div>
                          <span className="text-xs text-slate-400 block">Total Tagihan:</span>
                          <span className="text-3xl font-black text-emerald-400">
                            Rp {finalTotal.toLocaleString('id-ID')}
                          </span>
                        </div>
                        <span className="text-[10px] text-slate-400 font-semibold">Bebas Biaya Admin</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleCheckoutWA}
                      className="w-full py-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black text-sm shadow-xl shadow-emerald-500/20 transition-all flex items-center justify-center space-x-2 group"
                    >
                      <MessageSquare className="w-5 h-5 fill-slate-950 group-hover:scale-110 transition-transform" />
                      <span>ORDER VIA WHATSAPP ({whatsappAdminNumber})</span>
                    </button>

                    {/* Info Pembayaran & Keamanan Akun */}
                    <div className="bg-slate-950/70 rounded-xl p-3.5 border border-slate-800 text-[11px] text-slate-400 space-y-2">
                      <div className="flex items-center space-x-1.5 text-cyan-300 font-bold">
                        <Wallet className="w-3.5 h-3.5" />
                        <span>Pembayaran: QRIS, DANA, GoPay, OVO, Transfer Bank</span>
                      </div>
                      <div className="flex items-start space-x-2">
                        <Info className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
                        <p>
                          Untuk Joki Akun, siapkan kode verifikasi saat login dan ganti password setelah pengerjaan selesai demi keamanan akunmu.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB SERVICES & PRICELIST */}
            {activeTab === 'services' && (
              <div className="space-y-10 animate-fadeIn pt-4">
                <div className="text-center max-w-xl mx-auto space-y-2">
                  <h2 className="text-3xl font-black text-white">DAFTAR TARIF DEYULJOKS MLBB</h2>
                  <p className="text-slate-400 text-sm">
                    Harga transparan per match serta tarif request hero (khusus Joki Akun) sesuai tingkat kesulitan di Mobile Legends: Bang Bang.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {Object.keys(RANK_CATEGORIES).map((key) => {
                    const cat = RANK_CATEGORIES[key];
                    return (
                      <div
                        key={key}
                        className={`bg-slate-900/80 border ${cat.borderColor} rounded-3xl p-6 backdrop-blur-xl relative overflow-hidden flex flex-col justify-between shadow-xl ${cat.glowColor}`}
                      >
                        <div className="space-y-4">
                          <div className={`inline-block px-3 py-1 rounded-full text-xs font-bold bg-gradient-to-r ${cat.color} text-white`}>
                            {cat.name}
                          </div>
                          <div>
                            <span className="text-4xl font-black text-white">Rp {cat.price.toLocaleString('id-ID')}</span>
                            <span className="text-xs text-slate-400"> / match</span>
                          </div>
                          <p className="text-xs text-slate-400 leading-relaxed">
                            Sub-rank mencakup: {cat.ranks.join(', ')}.
                          </p>

                          <ul className="space-y-2 text-xs text-slate-300 pt-2">
                            <li className="flex items-center space-x-2">
                              <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                              <span>Pilihan Joki Akun / Mabar Gendong</span>
                            </li>
                            <li className="flex items-center space-x-2">
                              <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                              <span>Winrate Tinggi Guarantee (85%+)</span>
                            </li>
                            <li className="flex items-center space-x-2">
                              <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                              <span>Request Hero Khusus Joki Akun</span>
                            </li>
                          </ul>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            setSelectedCategoryKey(key);
                            setActiveTab('home');
                          }}
                          className="w-full mt-6 py-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs transition-all flex items-center justify-center space-x-1"
                        >
                          <span>PILIH TIER INI</span>
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    );
                  })}
                </div>

                {/* Tabel Tarif Kesulitan Hero */}
                <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 backdrop-blur-xl space-y-4">
                  <h3 className="text-xl font-black text-white flex items-center space-x-2">
                    <Swords className="w-5 h-5 text-amber-400" />
                    <span>Tarif Tambahan Request Hero — Khusus Joki Akun (Per Match)</span>
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                    {Object.keys(HERO_DIFFICULTY_RATES).map((diffKey) => {
                      const diff = HERO_DIFFICULTY_RATES[diffKey];
                      return (
                        <div key={diffKey} className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 space-y-2">
                          <p className="font-bold text-sm text-white">{diff.label}</p>
                          <p className="text-lg font-black text-amber-300">
                            {diff.surcharge === 0 ? 'Gratis' : `+Rp ${diff.surcharge.toLocaleString('id-ID')}/game`}
                          </p>
                          <p className="text-[11px] text-slate-400">
                            {diff.heroes.length > 0 ? `Contoh: ${diff.heroes.slice(0, 3).join(', ')}` : 'Bebas hero pilihan joki'}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* TAB LIVE ORDERS */}
            {activeTab === 'orders' && (
              <div className="space-y-6 animate-fadeIn pt-4">
                <div className="text-center max-w-xl mx-auto space-y-2">
                  <h2 className="text-3xl font-black text-white">LIVE ORDER TRACKER</h2>
                  <p className="text-slate-400 text-sm">
                    Cari berdasarkan Order ID (contoh: DY-701), nama user, atau status pengerjaan.
                  </p>
                </div>

                <div className="max-w-md mx-auto relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Cari Order ID (misal: DY-701) atau status..."
                    value={orderSearchQuery}
                    onChange={(e) => setOrderSearchQuery(e.target.value)}
                    className="w-full bg-slate-900/90 border border-slate-800 rounded-2xl pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-purple-500"
                  />
                </div>

                {trackedOrders.length === 0 ? (
                  <div className="text-center py-10 text-sm text-slate-400">
                    Order tidak ditemukan untuk kata kunci &ldquo;{orderSearchQuery}&rdquo;.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {trackedOrders.map((ord) => (
                      <div key={ord.id} className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-3 backdrop-blur-md">
                        <div className="flex justify-between items-center">
                          <span className="font-mono text-purple-400 text-xs font-bold">#{ord.id}</span>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                              ord.status === 'Completed'
                                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                                : ord.status === 'On Process'
                                ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                                : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                            }`}
                          >
                            {ord.status}
                          </span>
                        </div>

                        <div>
                          <h4 className="text-base font-bold text-white">{ord.user}</h4>
                          <p className="text-xs text-slate-400">
                            {ord.service} — {RANK_CATEGORIES[ord.category]?.name}
                          </p>
                          {ord.requestedHero && ord.requestedHero !== '-' && (
                            <p className="text-[11px] text-amber-300 mt-1">Hero: {ord.requestedHero}</p>
                          )}
                        </div>

                        <div className="flex justify-between items-center pt-2 border-t border-slate-800 text-xs">
                          <span className="text-slate-400">{ord.matches} Match</span>
                          <span className="font-black text-emerald-400">Rp {ord.total.toLocaleString('id-ID')}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB FAQ & GARANSI */}
            {activeTab === 'faq' && (
              <div className="space-y-8 animate-fadeIn pt-4 max-w-3xl mx-auto">
                <div className="text-center space-y-2">
                  <h2 className="text-3xl font-black text-white">FAQ & GARANSI KEAMANAN</h2>
                  <p className="text-slate-400 text-sm">
                    Pertanyaan umum seputar layanan joki & mabar di DEYULJOKS MLBB.
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-2">
                    <h4 className="font-bold text-white text-base flex items-center space-x-2">
                      <HelpCircle className="w-5 h-5 text-purple-400 shrink-0" />
                      <span>Apakah akun saya aman dari sanksi / banned?</span>
                    </h4>
                    <p className="text-xs text-slate-400 leading-relaxed pl-7">
                      100% Aman! Seluruh tim penjoki DEYULJOKS MLBB bermain secara murni tanpa menggunakan cheat, program pihak ketiga, ataupun metode ilegal.
                    </p>
                  </div>

                  <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-2">
                    <h4 className="font-bold text-white text-base flex items-center space-x-2">
                      <Clock className="w-5 h-5 text-cyan-400 shrink-0" />
                      <span>Berapa lama proses pengerjaan joki?</span>
                    </h4>
                    <p className="text-xs text-slate-400 leading-relaxed pl-7">
                      Pengerjaan langsung dimulai 5-15 menit setelah pembayaran dikonfirmasi oleh Admin via WhatsApp. Rata-rata 5-10 match selesai dalam 3-4 jam.
                    </p>
                  </div>

                  <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-2">
                    <h4 className="font-bold text-white text-base flex items-center space-x-2">
                      <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
                      <span>Bagaimana jika bintang turun saat di-joki?</span>
                    </h4>
                    <p className="text-xs text-slate-400 leading-relaxed pl-7">
                      Kami memberikan garansi replace match! Jika terjadi kekalahan, tim penjoki wajib mengganti match hingga rank target sesuai pesanan tercapai.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </main>

      {/* FOOTER */}
      <footer className="mt-20 border-t border-slate-800 bg-slate-950 py-8 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 space-y-3">
          <div className="flex items-center justify-center space-x-2">
            <Gamepad2 className="w-4 h-4 text-purple-400" />
            <span className="font-black text-slate-300">DEYULJOKS MLBB</span>
          </div>
          <p className="font-semibold text-slate-400">
            Official Mobile Legends Joki & Mabar Service — Admin WA: {whatsappAdminNumber}
          </p>
          <div className="flex items-center justify-center">
            <a
              href="https://instagram.com/deyuljoks"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center space-x-1.5 text-pink-400 hover:text-pink-300 font-semibold transition-colors"
            >
              <Camera className="w-4 h-4" />
              <span>Instagram: @deyuljoks</span>
            </a>
          </div>
          <p className="max-w-xl mx-auto text-[10px] text-slate-600">
            Mobile Legends: Bang Bang adalah merek dagang milik Moonton. DEYULJOKS MLBB merupakan penyedia jasa joki & mabar independen terpercaya.
          </p>
        </div>
      </footer>
    </div>
  );
}