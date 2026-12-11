import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Diamond,
  ShieldCheck,
  Zap,
  Landmark,
  Gift,
  ArrowUpRight,
  Headphones,
  BarChart3,
  Wallet,
  UserPlus,
  Timer,
  Users,
  CheckCircle2,
  Menu,
  X,
  Smartphone,
  Send,
} from 'lucide-react';
import api from '../lib/api';
import { formatNumber, formatPrice, usdToInr } from '../lib/utils';
import { useCurrency } from '../contexts/CurrencyContext';

const COIN_META = {
  BTC: { name: 'Bitcoin', color: 'from-orange-400 to-amber-600' },
  ETH: { name: 'Ethereum', color: 'from-indigo-400 to-blue-600' },
  BNB: { name: 'BNB', color: 'from-yellow-400 to-amber-600' },
  SOL: { name: 'Solana', color: 'from-purple-400 to-violet-600' },
  XRP: { name: 'XRP', color: 'from-sky-400 to-blue-600' },
  DOGE: { name: 'Dogecoin', color: 'from-amber-400 to-yellow-600' },
  ADA: { name: 'Cardano', color: 'from-blue-400 to-cyan-600' },
  DOT: { name: 'Polkadot', color: 'from-rose-400 to-pink-600' },
};

const getFeatures = (rate) => [
  { icon: BarChart3, title: 'Crypto Trading', desc: 'Trade Bitcoin, Ethereum and 6+ assets with lightning-fast execution and a simple buy/sell interface.' },
  { icon: Landmark, title: 'India Bank Deposits', desc: 'Deposit directly via NEFT/UPI in INR. Your USDT is credited instantly at a transparent fixed rate.' },
  { icon: Wallet, title: 'Bank Withdrawals', desc: 'Withdraw to your own bank account in INR. Save your bank once and request payouts in seconds.' },
  { icon: Gift, title: 'Referral Rewards', desc: `Earn a ₹${(5 * rate).toLocaleString('en-IN')} bonus for every friend you refer. Share your code and grow your earnings.` },
  { icon: ShieldCheck, title: 'Bank-Grade Security', desc: 'Protected accounts, identity verification and manual review of every transaction for your safety.' },
  { icon: Headphones, title: '24/7 Support', desc: 'Our support team is always online to help you with deposits, withdrawals and trading questions.' },
];

const STEPS = [
  { icon: UserPlus, step: '01', title: 'Create Account', desc: 'Sign up in under a minute with just your name, email and phone number. Referral codes welcome.' },
  { icon: Landmark, step: '02', title: 'Deposit INR', desc: 'Pay via NEFT/UPI into our registered bank account. Your balance is credited as USDT instantly.' },
  { icon: BarChart3, step: '03', title: 'Start Trading', desc: 'Predict the market on BTC, ETH and more. Win up to your profit percentage on every trade.' },
];

const NAV_LINKS = [
  { href: '#markets', label: 'Markets' },
  { href: '#features', label: 'Features' },
  { href: '#how-it-works', label: 'How it works' },
  { href: '#support', label: 'Support' },
];

export default function Home() {
  const { inrRate } = useCurrency();
  const [prices, setPrices] = useState({});
  const [pricesOk, setPricesOk] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [supportTelegram, setSupportTelegram] = useState('OkExchangeSupportBot');

  useEffect(() => {
    let alive = true;
    api.get('/settings/public')
      .then(({ data }) => { if (alive && data?.support_telegram) setSupportTelegram(data.support_telegram); })
      .catch(() => {});
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    let alive = true;
    const fetchPrices = async () => {
      try {
        const { data } = await api.get('/prices/public');
        if (alive && data && Object.keys(data).length > 0) {
          setPrices(data);
          setPricesOk(true);
        }
      } catch {
        setPricesOk(false);
      }
    };
    fetchPrices();
    const timer = setInterval(fetchPrices, 20000);
    return () => { alive = false; clearInterval(timer); };
  }, []);

  const coins = Object.keys(COIN_META);
  const totalVolume = coins.reduce((sum, c) => sum + (prices[c]?.volume_24h || 0), 0);

  const CoinIcon = ({ symbol, className = 'w-10 h-10' }) => {
    const meta = COIN_META[symbol] || { name: symbol, color: 'from-sky-400 to-sky-600' };
    const initial = (meta.name || symbol)[0];
    return (
      <div className={`${className} rounded-xl bg-gradient-to-br ${meta.color} flex items-center justify-center text-white font-bold flex-shrink-0 ring-1 ring-white/10`}>
        {initial}
      </div>
    );
  };

  const Change = ({ value, className = '' }) => {
    if (value === undefined || value === null || isNaN(value)) {
      return <span className={`text-gray-400 ${className}`}>--</span>;
    }
    const up = value >= 0;
    return (
      <span className={`${up ? 'text-emerald-600' : 'text-red-500'} ${className}`}>
        {up ? '▲' : '▼'} {Math.abs(value).toFixed(2)}%
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-[#08090B] text-[#F4EFE3] overflow-x-hidden">
      <header className="fixed top-0 inset-x-0 z-50 bg-[#08090B]/80 backdrop-blur-xl border-b border-[#D4AF37]/12">
        <span className="pointer-events-none absolute inset-x-0 top-0 h-px gold-hairline opacity-70" />
        <div className="max-w-7xl mx-auto px-4 md:px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <img src="/logo-wide.png" alt="Ok Exchange logo" className="w-28 sm:w-32 h-auto object-contain drop-shadow-[0_0_14px_rgba(212,175,55,0.25)]" />
            <span className="sr-only">Ok Exchange</span>
          </Link>

          <nav className="hidden md:flex items-center gap-8">
            {NAV_LINKS.map((link) => (
              <a key={link.href} href={link.href} className="text-sm font-medium text-[#9C978A] hover:text-[#E6C766] transition-colors">
                {link.label}
              </a>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-3">
            <Link to="/download" className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold text-[#E6C766] bg-[#D4AF37]/10 border border-[#D4AF37]/20 hover:bg-[#D4AF37]/15 transition-colors">
              <Smartphone className="w-4 h-4" />
              Android App
            </Link>
            <Link to="/login" className="px-4 py-2 rounded-xl text-sm font-semibold text-[#DCD6C7] hover:text-[#F6DA80] hover:bg-[#D4AF37]/10 transition-colors">
              Log In
            </Link>
            <Link to="/register" className="px-4 py-2 rounded-xl text-sm font-extrabold bg-gradient-to-br from-[#F0D887] via-[#D4AF37] to-[#B08A24] text-[#171204] shadow-[0_10px_30px_-12px_rgba(212,175,55,0.7)] hover:brightness-110 transition-all">
              Get Started
            </Link>
          </div>

          <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden p-2 rounded-xl text-[#9C978A] hover:text-[#E6C766] hover:bg-[#D4AF37]/10 transition-colors">
            {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {menuOpen && (
          <div className="md:hidden border-t border-[#D4AF37]/12 bg-[#0A0B0D] px-4 py-4 space-y-3">
            {NAV_LINKS.map((link) => (
              <a key={link.href} href={link.href} onClick={() => setMenuOpen(false)} className="block text-sm font-medium text-[#BDB7A8] py-2">
                {link.label}
              </a>
            ))}
            <div className="flex gap-3 pt-3 border-t border-[#D4AF37]/12">
              <Link to="/download" onClick={() => setMenuOpen(false)} className="flex-1 flex items-center justify-center gap-1.5 text-center px-4 py-2.5 rounded-xl text-sm font-semibold text-[#E6C766] bg-[#D4AF37]/10 border border-[#D4AF37]/20">
                <Smartphone className="w-4 h-4" />
                App
              </Link>
              <Link to="/login" onClick={() => setMenuOpen(false)} className="flex-1 text-center px-4 py-2.5 rounded-xl text-sm font-semibold text-[#DCD6C7] bg-[#16181D] border border-[#D4AF37]/15">
                Log In
              </Link>
              <Link to="/register" onClick={() => setMenuOpen(false)} className="flex-1 text-center px-4 py-2.5 rounded-xl text-sm font-extrabold bg-gradient-to-br from-[#F0D887] via-[#D4AF37] to-[#B08A24] text-[#171204]">
                Get Started
              </Link>
            </div>
          </div>
        )}
      </header>

      <section className="pt-16 relative">
        <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[860px] h-[520px] rounded-full bg-[#D4AF37]/10 blur-[130px]" />

        <div className="relative max-w-7xl mx-auto px-4 md:px-6 pt-14 md:pt-20 pb-14 grid lg:grid-cols-[1.1fr_0.9fr] gap-12 lg:gap-16 items-center">
          <div>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#D4AF37]/10 border border-[#D4AF37]/25 text-[#E6C766] text-xs font-semibold mb-6">
              <Zap className="w-3.5 h-3.5" />
              India-first crypto trading — NEFT/UPI supported
            </div>
            <h1 className="font-heading text-4xl md:text-6xl font-extrabold leading-[1.05] tracking-tight">
              Trade Crypto with
              <span className="block text-gold-gradient">Confidence.</span>
            </h1>
            <p className="text-[#9C978A] text-base md:text-lg mt-6 max-w-xl leading-relaxed">
              Deposit INR via your bank, get USDT instantly, and trade Bitcoin &amp; Ethereum on a secure, verified platform built for India.
            </p>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mt-8">
              <Link to="/register" className="flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-br from-[#F0D887] via-[#D4AF37] to-[#B08A24] text-[#171204] font-extrabold shadow-[0_16px_40px_-16px_rgba(212,175,55,0.8)] hover:brightness-110 transition-all">
                Start Trading
                <ArrowUpRight className="w-4 h-4" />
              </Link>
              <Link to="/login" className="flex items-center justify-center px-6 py-3.5 rounded-xl bg-[#121316] border border-[#D4AF37]/20 hover:border-[#D4AF37]/45 hover:bg-[#D4AF37]/[0.06] text-[#E6C766] font-semibold transition-all">
                Log In
              </Link>
            </div>
            <div className="flex flex-wrap items-center gap-x-7 gap-y-3 mt-9 text-sm text-[#837E71]">
              <span className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> Identity verified users</span>
              <span className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> Manual admin review</span>
              <span className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> Fixed INR rate</span>
            </div>
          </div>

          <div className="relative">
            <div className="absolute -inset-4 rounded-[2rem] bg-gradient-to-br from-[#D4AF37]/20 via-transparent to-transparent blur-2xl" />
            <div className="relative rounded-3xl border border-[#D4AF37]/20 bg-[#0E0F12]/90 backdrop-blur-xl p-5 shadow-2xl">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.3em] text-[#8A7B48]">Live Markets</p>
                  <h3 className="font-heading text-lg font-bold text-[#F4EFE3]">Market Pulse</h3>
                </div>
                <span className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Live
                </span>
              </div>
              <div className="space-y-2">
                {coins.slice(0, 4).map((c) => (
                  <div key={c} className="flex items-center gap-3 rounded-2xl border border-[#D4AF37]/10 bg-[#121316]/80 px-3 py-2.5">
                    <CoinIcon symbol={c} className="w-9 h-9" />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-[#F4EFE3] truncate">
                        {COIN_META[c].name} <span className="text-[#837E71] font-medium">{c}</span>
                      </p>
                      <p className="text-xs text-[#8C8777]">{formatPrice(prices[c]?.price || 0)}</p>
                    </div>
                    <Change value={prices[c]?.change_24h} className="text-xs" />
                  </div>
                ))}
              </div>
              <div className="mt-4 pt-4 border-t border-[#D4AF37]/10 flex items-center justify-between text-xs text-[#837E71]">
                <span>24h volume</span>
                <span className="font-semibold text-[#E6C766]">
                  {pricesOk ? `₹${formatNumber(usdToInr(totalVolume))}` : '₹1.2B+'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-[#D4AF37]/10 bg-[#0A0B0D]">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-10">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-0 lg:divide-x lg:divide-[#D4AF37]/10">
            <div className="text-center lg:text-left lg:pr-8">
              <p className="text-[#8A7B48] text-[10px] uppercase tracking-[0.22em] mb-1.5">24h Volume</p>
              <p className="font-heading text-2xl font-bold text-gold-gradient">
                {pricesOk ? `₹${formatNumber(usdToInr(totalVolume))}` : '₹1.2B+'}
              </p>
            </div>
            <div className="text-center lg:text-left lg:px-8">
              <p className="text-[#8A7B48] text-[10px] uppercase tracking-[0.22em] mb-1.5">Supported Assets</p>
              <p className="font-heading text-2xl font-bold text-[#F4EFE3]">8</p>
            </div>
            <div className="text-center lg:text-left lg:px-8">
              <p className="text-[#8A7B48] text-[10px] uppercase tracking-[0.22em] mb-1.5">Deposit Method</p>
              <p className="font-heading text-2xl font-bold text-[#F4EFE3] flex items-center justify-center lg:justify-start gap-2"><Landmark className="w-6 h-6 text-[#D4AF37]" /> NEFT / UPI</p>
            </div>
            <div className="text-center lg:text-left lg:pl-8">
              <p className="text-[#8A7B48] text-[10px] uppercase tracking-[0.22em] mb-1.5">Customer Support</p>
              <p className="font-heading text-2xl font-bold text-[#F4EFE3] flex items-center justify-center lg:justify-start gap-2"><Timer className="w-6 h-6 text-[#D4AF37]" /> 24/7</p>
            </div>
          </div>
        </div>
      </section>

      <section id="markets" className="max-w-7xl mx-auto px-4 md:px-6 py-16 md:py-20">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-[#D4AF37] text-xs font-bold uppercase tracking-[0.22em] mb-2">Live Markets</p>
            <h2 className="font-heading text-3xl md:text-4xl font-bold text-[#F4EFE3]">Top cryptocurrencies</h2>
          </div>
          <Link to="/register" className="hidden sm:flex items-center gap-1 text-sm font-semibold text-[#E6C766] hover:text-[#F6DA80]">
            Start trading <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {coins.map((c) => (
            <div key={c} className="group bg-[#0E0F12] border border-[#D4AF37]/12 rounded-2xl p-5 shadow-sm hover:shadow-[0_18px_50px_-24px_rgba(212,175,55,0.5)] hover:border-[#D4AF37]/35 hover:-translate-y-0.5 transition-all">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <CoinIcon symbol={c} className="w-9 h-9" />
                  <div>
                    <p className="text-sm font-semibold text-[#F4EFE3]">{COIN_META[c].name}</p>
                    <p className="text-[#837E71] text-xs">{c}/INR</p>
                  </div>
                </div>
                <Change value={prices[c]?.change_24h} className="text-xs" />
              </div>
              <p className="font-heading text-xl font-bold text-[#F4EFE3]">{formatPrice(prices[c]?.price || 0)}</p>
              <div className="flex items-center justify-between mt-3 pt-3 border-t border-[#D4AF37]/10">
                <span className="text-[#837E71] text-xs">24h Vol</span>
                <span className="text-[#BDB7A8] text-xs font-medium">{pricesOk ? `₹${formatNumber(usdToInr(prices[c]?.volume_24h || 0))}` : '--'}</span>
              </div>
            </div>
          ))}
        </div>

        {!pricesOk && (
          <p className="text-center text-[#837E71] text-xs mt-4">
            Live prices unavailable at the moment — showing placeholder values.
          </p>
        )}
      </section>

      <section id="features" className="bg-[#0A0B0D] border-y border-[#D4AF37]/10">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-16 md:py-20">
          <div className="text-center mb-12">
            <p className="text-[#D4AF37] text-xs font-bold uppercase tracking-[0.22em] mb-2">Features</p>
            <h2 className="font-heading text-3xl md:text-4xl font-bold text-[#F4EFE3]">
              Everything you need to <span className="text-gold-gradient">trade</span>
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {getFeatures(inrRate).map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.title} className="bg-[#0E0F12] border border-[#D4AF37]/12 rounded-2xl p-6 shadow-sm hover:shadow-[0_18px_50px_-24px_rgba(212,175,55,0.45)] hover:border-[#D4AF37]/35 transition-all">
                  <div className="w-12 h-12 rounded-xl bg-[#D4AF37]/10 border border-[#D4AF37]/20 flex items-center justify-center mb-4">
                    <Icon className="w-6 h-6 text-[#E6C766]" />
                  </div>
                  <h3 className="font-heading text-lg font-semibold text-[#F4EFE3] mb-2">{f.title}</h3>
                  <p className="text-[#9C978A] text-sm leading-relaxed">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section id="how-it-works" className="max-w-7xl mx-auto px-4 md:px-6 py-16 md:py-20">
        <div className="text-center mb-12">
          <p className="text-[#D4AF37] text-xs font-bold uppercase tracking-[0.22em] mb-2">How it works</p>
          <h2 className="font-heading text-3xl md:text-4xl font-bold text-[#F4EFE3]">Start in three simple steps</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {STEPS.map((s) => {
            const Icon = s.icon;
            return (
              <div key={s.step} className="relative overflow-hidden bg-gradient-to-br from-[#15140F] to-[#0C0D0F] border border-[#D4AF37]/15 rounded-2xl p-6 shadow-sm">
                <span className="pointer-events-none absolute -right-2 -bottom-6 font-heading text-[6rem] font-extrabold text-[#D4AF37]/[0.07]">
                  {s.step}
                </span>
                <div className="flex items-center justify-between mb-4 relative">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#F0D887] via-[#D4AF37] to-[#B08A24] flex items-center justify-center shadow-[0_10px_24px_-10px_rgba(212,175,55,0.7)]">
                    <Icon className="w-6 h-6 text-[#171204]" />
                  </div>
                  <span className="text-[11px] font-bold tracking-[0.25em] text-[#8A7B48]">STEP {s.step}</span>
                </div>
                <h3 className="font-heading text-lg font-semibold text-[#F4EFE3] mb-2 relative">{s.title}</h3>
                <p className="text-[#9C978A] text-sm leading-relaxed relative">{s.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section id="support" className="max-w-7xl mx-auto px-4 md:px-6 pb-16 md:pb-20">
        <div className="relative overflow-hidden rounded-3xl border border-[#D4AF37]/25 bg-gradient-to-br from-[#1A1509] via-[#121008] to-[#0B0C0E] px-6 md:px-12 py-12 md:py-16 text-center">
          <div className="pointer-events-none absolute -top-20 -right-16 w-72 h-72 rounded-full bg-[#D4AF37]/20 blur-[90px]" />
          <div className="pointer-events-none absolute -bottom-24 -left-16 w-72 h-72 rounded-full bg-[#D4AF37]/10 blur-[90px]" />
          <div className="relative">
            <Diamond className="w-10 h-10 text-[#E6C766] mx-auto mb-4" />
            <h2 className="font-heading text-3xl md:text-4xl font-bold text-[#F8E7A8]">Ready to start trading?</h2>
            <p className="text-[#BDB7A8] text-base mt-3 max-w-xl mx-auto">
              Create your free account and make your first INR deposit today. Support is available 24/7.
            </p>
            <Link to="/register" className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-gradient-to-br from-[#F0D887] via-[#D4AF37] to-[#B08A24] text-[#171204] font-extrabold mt-8 shadow-[0_16px_40px_-16px_rgba(212,175,55,0.8)] hover:brightness-110 transition-all">
              Create Free Account
              <ArrowUpRight className="w-4 h-4" />
            </Link>
            <div className="mt-6">
              <a
                href={`https://t.me/${String(supportTelegram).replace(/^@/, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#D4AF37]/10 border border-[#D4AF37]/25 hover:bg-[#D4AF37]/15 text-[#F3DC93] font-semibold mt-2 transition-colors"
              >
                <Send className="w-4 h-4" />
                Chat on Telegram
              </a>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-[#D4AF37]/10 bg-[#0A0B0D]">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="col-span-2 md:col-span-1">
              <div className="mb-3">
                <img src="/logo-wide.png" alt="Ok Exchange logo" className="w-44 h-auto object-contain" />
              </div>
              <p className="text-[#9C978A] text-sm leading-relaxed">
                A secure crypto trading platform with India bank deposits and withdrawals via NEFT/UPI.
              </p>
            </div>
            <div>
              <h4 className="text-[#F4EFE3] text-sm font-semibold mb-3">Platform</h4>
              <ul className="space-y-2 text-[#9C978A] text-sm">
                <li><a href="#markets" className="hover:text-[#E6C766] transition-colors">Markets</a></li>
                <li><a href="#features" className="hover:text-[#E6C766] transition-colors">Features</a></li>
                <li><Link to="/dashboard/trade" className="hover:text-[#E6C766] transition-colors">Trade</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-[#F4EFE3] text-sm font-semibold mb-3">Account</h4>
              <ul className="space-y-2 text-[#9C978A] text-sm">
                <li><Link to="/register" className="hover:text-[#E6C766] transition-colors">Create Account</Link></li>
                <li><Link to="/login" className="hover:text-[#E6C766] transition-colors">Log In</Link></li>
                <li><Link to="/dashboard/profile" className="hover:text-[#E6C766] transition-colors">Profile</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-[#F4EFE3] text-sm font-semibold mb-3">Resources</h4>
              <ul className="space-y-2 text-[#9C978A] text-sm">
                <li className="flex items-center gap-1.5"><Users className="w-3.5 h-3.5" /> Referral Program</li>
                <li><a href={`https://t.me/${String(supportTelegram).replace(/^@/, '')}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 hover:text-[#E6C766] transition-colors"><Headphones className="w-3.5 h-3.5" /> Chat Support</a></li>
                <li className="flex items-center gap-1.5"><ShieldCheck className="w-3.5 h-3.5" /> Security</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-[#D4AF37]/10 mt-10 pt-6 flex flex-col md:flex-row items-center justify-between gap-3">
            <p className="text-[#837E71] text-xs">© {new Date().getFullYear()} Ok Exchange. All rights reserved.</p>
            <p className="text-[#837E71] text-xs flex items-center gap-1.5"><Landmark className="w-3.5 h-3.5" /> Deposits &amp; withdrawals in INR via NEFT / UPI</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
