
import React, { useMemo } from 'react';
import { UserState, AppView, Currency } from '../types';
import { 
  ArrowUpRight, 
  ArrowDownLeft, 
  History, 
  Wallet, 
  TrendingUp, 
  PlayCircle, 
  Smartphone, 
  ShieldCheck, 
  Coins, 
  Gift, 
  Trophy, 
  Gamepad2, 
  UserCircle, 
  Rocket, 
  Sparkles, 
  ChevronRight, 
  Globe2, 
  Share2, 
  Users, 
  BadgeCheck,
  Download
} from 'lucide-react';
import { MERCHANTS } from '../constants';

interface DashboardProps {
  user: UserState;
  onDeposit: () => void;
  onWithdraw: () => void;
  setView: (view: AppView) => void;
  formatAmount: (amount: number) => string;
  currency: Currency;
  setCurrency: (c: Currency) => void;
  installPrompt?: any;
  onInstall?: () => void;
  isInstalled?: boolean;
}

const Dashboard: React.FC<DashboardProps> = ({ 
  user, onDeposit, onWithdraw, setView, formatAmount, currency, setCurrency, 
  installPrompt, onInstall, isInstalled 
}) => {
  const stats = useMemo(() => {
    return user.transactions.reduce((acc, tx) => {
      if (tx.type === 'DEPOSIT') acc.deposits += tx.amount;
      if (tx.type === 'EARN' || tx.type === 'BONUS' || tx.type === 'REFERRAL_BONUS') acc.earnings += tx.amount;
      if (tx.type === 'TRADE_WIN' || tx.type === 'SPORTS_WIN' || tx.type === 'GAME_WIN') acc.winnings += tx.amount;
      if (tx.type === 'TRADE_LOSS' || tx.type === 'SPORTS_LOSS' || tx.type === 'GAME_LOSS') acc.losses += tx.amount;
      return acc;
    }, { deposits: 0, earnings: 0, winnings: 0, losses: 0 });
  }, [user.transactions]);

  const getIconForType = (txType: string) => {
    switch (txType) {
      case 'DEPOSIT': return <Smartphone size={18} />;
      case 'WITHDRAW': return <Wallet size={18} />;
      case 'TRADE_WIN':
      case 'TRADE_LOSS': return <TrendingUp size={18} />;
      case 'SPORTS_WIN':
      case 'SPORTS_LOSS': return <Trophy size={18} />;
      case 'GAME_WIN':
      case 'GAME_LOSS': return <Gamepad2 size={18} />;
      case 'EARN': return <PlayCircle size={18} />;
      case 'BONUS': return <Gift size={18} />;
      case 'REFERRAL_BONUS': return <Share2 size={18} />;
      default: return <Coins size={18} />;
    }
  };

  const getColorForType = (txType: string) => {
    if (['DEPOSIT', 'EARN', 'TRADE_WIN', 'SPORTS_WIN', 'GAME_WIN', 'BONUS', 'REFERRAL_BONUS'].includes(txType)) return 'text-green-400';
    return 'text-red-400';
  };

  return (
    <div className="p-4 pb-24 space-y-6 animate-fade-in">
      {/* PWA Install Banner */}
      {installPrompt && !isInstalled && (
        <div className="bg-gradient-to-r from-brand-primary/20 to-slate-900 border border-brand-primary/30 rounded-3xl p-5 flex items-center justify-between shadow-2xl animate-bounce-slow">
            <div className="flex items-center gap-4">
                <div className="bg-brand-primary p-2.5 rounded-xl text-slate-950 shadow-glow">
                    <Download size={20} />
                </div>
                <div>
                    <h4 className="text-white font-black text-[10px] uppercase tracking-widest">Experience Native</h4>
                    <p className="text-slate-400 text-[9px] font-bold uppercase tracking-widest">Download EK App to Home Screen</p>
                </div>
            </div>
            <button 
                onClick={onInstall}
                className="bg-brand-primary text-slate-950 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-white transition-all shadow-lg active:scale-95"
            >
                Install Now
            </button>
        </div>
      )}

      {/* Global Hero Section */}
      <div className="relative rounded-[2.5rem] overflow-hidden bg-slate-900 border border-brand-primary/20 shadow-2xl group cursor-pointer" onClick={onDeposit}>
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-900/80 to-transparent z-10"></div>
        <div className="absolute inset-0 opacity-10 bg-[url('https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&q=80')] bg-cover bg-center mix-blend-overlay group-hover:scale-105 transition-transform duration-[20s]"></div>
        
        <div className="relative z-20 p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-4">
                <div className="flex items-center gap-2">
                    <div className="bg-brand-primary text-slate-950 text-[10px] font-black px-2 py-0.5 rounded-sm uppercase tracking-[0.2em] animate-pulse">Global v2.5</div>
                    <div className="flex items-center gap-1.5 text-slate-400 text-[10px] font-bold uppercase tracking-widest">
                        <Globe2 size={12} className="text-brand-primary" /> 100% Worldwide Payout
                    </div>
                </div>
                <h2 className="text-4xl md:text-5xl font-black text-white leading-[0.9] tracking-tighter" style={{ fontFamily: 'Impact, sans-serif' }}>
                    EK WORLD COIN<br/>
                    <span className="text-brand-primary">GLOBAL ACCESS</span><br/>
                    <span className="text-white">WITHOUT BORDERS</span>
                </h2>
                <p className="text-slate-400 text-sm font-medium max-w-xs leading-relaxed">
                    Trade, play, and earn from anywhere. Supporting International Card, PayPal, and Mobile Wallets in 180+ countries.
                </p>
                <div className="flex items-center gap-4 pt-2">
                    <button 
                        onClick={() => setView(AppView.WALLET)}
                        className="bg-brand-primary text-slate-950 px-6 py-3 rounded-xl font-black text-sm uppercase flex items-center gap-2 hover:bg-white transition-all active:scale-95 shadow-xl shadow-brand-primary/20"
                    >
                        Global Deposit <ChevronRight size={18} />
                    </button>
                    <div className="flex -space-x-2">
                        {[1,2,3].map(i => (
                            <div key={i} className="w-8 h-8 rounded-full border-2 border-slate-900 bg-slate-800 flex items-center justify-center overflow-hidden">
                                <img src={`https://i.pravatar.cc/50?u=${i}`} alt="user" className="w-full h-full object-cover" />
                            </div>
                        ))}
                        <div className="w-8 h-8 rounded-full border-2 border-slate-900 bg-brand-primary flex items-center justify-center text-[10px] font-black text-slate-950">+12k</div>
                    </div>
                </div>
            </div>
            
            <div className="hidden lg:block">
                <div className="relative w-48 h-48">
                    <div className="absolute inset-0 bg-brand-primary rounded-full blur-[60px] opacity-20 animate-pulse"></div>
                    <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-2xl animate-spin-slow" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <circle cx="50" cy="50" r="45" stroke="#f59e0b" strokeWidth="2" strokeDasharray="5 5" />
                        <path d="M50 10 A40 40 0 0 1 50 90 A40 40 0 0 1 50 10" stroke="#f59e0b" strokeWidth="1" opacity="0.3" />
                        <path d="M10 50 A40 40 0 0 1 90 50 A40 40 0 0 1 10 50" stroke="#f59e0b" strokeWidth="1" opacity="0.3" />
                        <text x="50" y="58" textAnchor="middle" className="fill-brand-primary font-black text-4xl" style={{ fontFamily: 'Impact, sans-serif' }}>EK</text>
                    </svg>
                </div>
            </div>
        </div>
      </div>

      {/* Primary Wallet Section */}
      <div 
        onClick={() => setView(AppView.WALLET)}
        className="bg-slate-900 rounded-3xl p-6 text-white border border-slate-800 shadow-xl relative overflow-hidden cursor-pointer hover:border-brand-primary/40 transition-all"
      >
        <div className="absolute top-0 right-0 p-4 opacity-5">
          <Wallet size={120} />
        </div>
        
        <div className="flex justify-between items-start mb-6 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-1">
                <p className="text-slate-500 font-black uppercase tracking-[0.2em] text-[10px]">Unified Balance</p>
                <ShieldCheck size={12} className="text-emerald-500" />
            </div>
            <h1 className="text-4xl font-black leading-tight tabular-nums">
              {formatAmount(user.balance).split(' ')[1]} <span className="text-lg text-brand-primary">{formatAmount(user.balance).split(' ')[0]}</span>
            </h1>
          </div>
          <div className="flex gap-2">
            <select 
              value={currency} 
              onChange={(e) => setCurrency(e.target.value as Currency)}
              className="bg-slate-800 text-slate-300 font-bold text-xs rounded-xl px-3 py-2 border border-slate-700 focus:outline-none focus:border-brand-primary transition-colors"
            >
              <option value={Currency.UGX}>UGX</option>
              <option value={Currency.USD}>USD</option>
              <option value={Currency.EUR}>EUR</option>
            </select>
            <div 
              onClick={() => setView(AppView.PROFILE)}
              className="bg-slate-800 p-2.5 rounded-xl border border-slate-700 cursor-pointer hover:bg-brand-primary hover:text-slate-950 transition-all active:scale-95"
            >
              <UserCircle size={20} />
            </div>
          </div>
        </div>
        
        <div className="grid grid-cols-2 gap-4 relative z-10">
          <button 
            onClick={() => setView(AppView.WALLET)}
            className="bg-brand-primary text-slate-950 py-4 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-white transition-all shadow-xl shadow-brand-primary/10 active:scale-95"
          >
            <ArrowDownLeft size={18} /> Global Add
          </button>
          <button 
            onClick={onWithdraw}
            className="bg-slate-800 text-white py-4 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-slate-700 transition-all border border-slate-700 active:scale-95"
          >
            <ArrowUpRight size={18} /> Payout
          </button>
        </div>
      </div>

      {/* Merchant Security Hub Widget */}
      <div className="bg-slate-900/60 border border-brand-primary/20 rounded-[2rem] p-6 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-5">
              <BadgeCheck size={80} className="text-brand-primary" />
          </div>
          <div className="flex items-center gap-3 mb-4">
              <div className="bg-brand-primary/10 p-2 rounded-xl">
                  <ShieldCheck size={20} className="text-brand-primary" />
              </div>
              <div>
                  <h4 className="text-white font-black text-xs uppercase tracking-widest">Merchant Security Hub</h4>
                  <p className="text-slate-500 text-[8px] font-black uppercase tracking-widest">Verified Global Operations</p>
              </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
              <div className="bg-slate-950/40 p-4 rounded-2xl border border-white/5">
                  <p className="text-[8px] text-slate-500 font-black uppercase tracking-widest mb-1">Official ID</p>
                  <p className="text-sm font-black text-brand-primary tracking-widest font-mono">{MERCHANTS.AIRTEL_ID}</p>
              </div>
              <div className="bg-slate-950/40 p-4 rounded-2xl border border-white/5">
                  <p className="text-[8px] text-slate-500 font-black uppercase tracking-widest mb-1">Status</p>
                  <div className="flex items-center gap-1.5">
                      <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
                      <p className="text-[10px] font-black text-emerald-500 uppercase">Secure</p>
                  </div>
              </div>
          </div>
          <p className="mt-4 text-[9px] text-slate-500 font-medium leading-relaxed italic">
              "Licensed by EK World Treasury for international settlements across 180+ global regions."
          </p>
      </div>

      {/* Quick Promos */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div 
            onClick={() => setView(AppView.REFERRALS)}
            className="bg-brand-primary/10 border border-brand-primary/20 rounded-[2rem] p-5 flex items-center justify-between shadow-xl cursor-pointer hover:bg-brand-primary/20 transition-all group relative overflow-hidden"
          >
            <div className="flex items-center gap-4 relative z-10">
              <div className="p-3 bg-brand-primary rounded-2xl text-slate-950 shadow-lg group-hover:rotate-12 transition-transform">
                <Share2 size={20} />
              </div>
              <div>
                <h4 className="text-brand-primary font-black text-[10px] uppercase tracking-widest">Network Growth</h4>
                <h3 className="text-white font-black text-sm uppercase">Refer & Earn 10%</h3>
              </div>
            </div>
            <div className="absolute right-0 top-0 opacity-10 group-hover:opacity-20 transition-opacity">
                <Users size={80} />
            </div>
          </div>

          <div 
            onClick={() => setView(AppView.CASINO)}
            className="bg-red-900/20 border border-red-500/20 rounded-[2rem] p-5 flex items-center justify-between shadow-xl cursor-pointer hover:bg-red-900/30 transition-all group relative overflow-hidden"
          >
            <div className="flex items-center gap-4 relative z-10">
              <div className="p-3 bg-red-600 rounded-2xl text-white shadow-lg group-hover:scale-110 transition-transform">
                <Rocket size={20} />
              </div>
              <div>
                <h4 className="text-red-400 font-black text-[10px] uppercase tracking-widest">Jackpot Alert</h4>
                <h3 className="text-white font-black text-sm uppercase">Play Aviator Worldwide</h3>
              </div>
            </div>
            <div className="absolute right-0 top-0 opacity-10 group-hover:opacity-20 transition-opacity">
                <Sparkles size={80} />
            </div>
          </div>
      </div>

      {/* Featured Stats */}
      <div className="grid grid-cols-3 gap-3">
        {[
            { label: 'Flow In', val: stats.deposits, icon: ArrowDownLeft, color: 'text-emerald-500' },
            { label: 'Profit', val: stats.winnings, icon: Trophy, color: 'text-brand-primary' },
            { label: 'Rewards', val: stats.earnings, icon: Gift, color: 'text-blue-500' }
        ].map((item, idx) => (
            <div key={idx} className="bg-slate-900 border border-slate-800 p-4 rounded-2xl flex flex-col items-center text-center">
                <div className={`p-2 rounded-lg bg-slate-950 mb-2 ${item.color}`}>
                    <item.icon size={16} />
                </div>
                <p className="text-[9px] text-slate-500 font-black uppercase tracking-widest mb-1">{item.label}</p>
                <p className="text-xs font-black text-white">{formatAmount(item.val).split(' ')[1]}</p>
            </div>
        ))}
      </div>

      {/* Quick Access Menu */}
      <div className="grid grid-cols-4 gap-2 pt-2">
            {[
                { id: AppView.SPORTS, label: 'Sports', icon: Trophy, color: 'text-brand-primary' },
                { id: AppView.TRADING, label: 'Trade', icon: TrendingUp, color: 'text-emerald-500' },
                { id: AppView.CASINO, label: 'Casino', icon: Gamepad2, color: 'text-red-500' },
                { id: AppView.EARN, label: 'Earn', icon: PlayCircle, color: 'text-blue-500' }
            ].map((item) => (
                <button 
                    key={item.id}
                    onClick={() => setView(item.id)} 
                    className="bg-slate-900 p-3 rounded-2xl border border-slate-800 hover:border-brand-primary transition-all flex flex-col items-center gap-2 group shadow-lg"
                >
                    <div className={`${item.color} group-hover:scale-110 transition-transform`}>
                        <item.icon size={20} />
                    </div>
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest group-hover:text-white">{item.label}</span>
                </button>
            ))}
      </div>

      {/* Transactions Feed */}
      <div>
        <div className="flex justify-between items-center mb-4">
            <h3 className="text-white font-black text-sm uppercase tracking-[0.2em] flex items-center gap-2">
                <History size={16} className="text-brand-primary" /> Global Activity
            </h3>
            <button onClick={() => setView(AppView.PROFILE)} className="text-[10px] font-black text-slate-500 uppercase hover:text-brand-primary transition-colors">History</button>
        </div>
        <div className="space-y-3">
          {user.transactions.length === 0 ? (
            <div className="text-center py-12 bg-slate-900 rounded-[2rem] border border-dashed border-slate-800">
                <p className="text-slate-500 text-xs font-bold uppercase tracking-widest">No global activity</p>
                <button onClick={onDeposit} className="text-brand-primary text-[10px] font-black uppercase mt-4 hover:bg-brand-primary/10 px-4 py-2 rounded-xl transition-all">Start Your First Global Trade</button>
            </div>
          ) : (
            user.transactions.slice(0, 8).map((tx) => (
              <div key={tx.id} className="bg-slate-900 p-4 rounded-2xl flex justify-between items-center border border-slate-800 hover:border-slate-700 transition-colors group">
                <div className="flex items-center gap-4">
                    <div className={`p-2.5 rounded-xl bg-slate-950 border border-white/5 ${getColorForType(tx.type)}`}>
                        {getIconForType(tx.type)}
                    </div>
                    <div>
                        <p className="text-slate-100 font-bold text-xs uppercase tracking-tight group-hover:text-brand-primary transition-colors">{tx.details}</p>
                        <p className="text-[9px] text-slate-600 font-black uppercase tracking-widest mt-0.5">{new Date(tx.date).toLocaleDateString()}</p>
                    </div>
                </div>
                <div className={`font-black text-xs tabular-nums ${getColorForType(tx.type)}`}>
                  {['DEPOSIT', 'TRADE_WIN', 'SPORTS_WIN', 'GAME_WIN', 'EARN', 'BONUS', 'REFERRAL_BONUS'].includes(tx.type) ? '+' : '-'} 
                  {formatAmount(tx.amount)}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
