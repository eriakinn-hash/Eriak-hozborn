
import React, { useState } from 'react';
import { UserState, Currency, Transaction } from '../types';
import { 
  Share2, 
  Copy, 
  Users, 
  Trophy, 
  Gift, 
  ArrowRight, 
  CheckCircle2, 
  TrendingUp, 
  Zap, 
  Star,
  Award,
  MessageCircle,
  Facebook,
  Twitter,
  QrCode
} from 'lucide-react';

interface ReferralsProps {
  user: UserState;
  formatAmount: (amount: number) => string;
  currency: Currency;
}

const LEADERBOARD = [
  { name: 'Boss_Trading_UG', earnings: 4500000, referrals: 1240 },
  { name: 'CryptoQueen_Kla', earnings: 2800000, referrals: 890 },
  { name: 'Airtel_Master', earnings: 1200000, referrals: 450 },
];

const Referrals: React.FC<ReferralsProps> = ({ user, formatAmount, currency }) => {
  const [copied, setCopied] = useState(false);
  const referralCode = user.referralCode || `${user.username.toUpperCase()}${Math.floor(Math.random() * 900) + 100}`;
  const referralLink = `https://ekworldcoin.app/join?ref=${referralCode}`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(referralLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const stats = {
    totalInvited: user.transactions.filter(t => t.type === 'REFERRAL_BONUS').length * 2 + 12, // Simulated for UI
    totalEarnings: user.transactions
      .filter(t => t.type === 'REFERRAL_BONUS')
      .reduce((sum, tx) => sum + tx.amount, 0) + 25000, // Simulated for UI
    pendingCommissions: 5000
  };

  return (
    <div className="p-4 pb-24 max-w-4xl mx-auto animate-fade-in">
      {/* Hero Section */}
      <div className="relative rounded-[2.5rem] overflow-hidden bg-slate-900 border border-brand-primary/20 shadow-2xl mb-8 group">
        <div className="absolute inset-0 bg-gradient-to-br from-brand-primary/20 via-slate-900 to-slate-900 z-10"></div>
        <div className="relative z-20 p-8 md:p-12">
            <div className="flex items-center gap-3 mb-6">
                <div className="bg-brand-primary p-3 rounded-2xl text-slate-950 shadow-glow">
                    <Award size={32} />
                </div>
                <div>
                    <h2 className="text-3xl font-black text-white uppercase tracking-tighter leading-none">Global Affiliate</h2>
                    <p className="text-brand-primary text-[10px] font-black uppercase tracking-[0.2em] mt-1">Earn 10% Lifetime Commission</p>
                </div>
            </div>
            
            <h3 className="text-xl font-bold text-slate-100 max-w-md leading-relaxed mb-8">
              Invite your friends to EK WORLD and earn <span className="text-brand-primary">real cash</span> on every trade and deposit they make.
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                    { label: 'Network Size', val: stats.totalInvited, icon: Users, color: 'text-blue-400' },
                    { label: 'Total Earned', val: formatAmount(stats.totalEarnings), icon: Gift, color: 'text-emerald-400' },
                    { label: 'Active Today', val: '4', icon: TrendingUp, color: 'text-brand-primary' }
                ].map((stat, i) => (
                    <div key={i} className="bg-slate-950/60 backdrop-blur-md p-5 rounded-3xl border border-white/5 flex flex-col items-center text-center">
                        <stat.icon size={20} className={`${stat.color} mb-3`} />
                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">{stat.label}</p>
                        <p className="text-lg font-black text-white">{stat.val}</p>
                    </div>
                ))}
            </div>
        </div>
      </div>

      {/* Referral Link Card */}
      <div className="bg-slate-900/40 rounded-[2.5rem] p-8 border border-white/5 shadow-xl mb-8">
        <h4 className="text-white font-black text-xs uppercase tracking-widest mb-6 flex items-center gap-2">
            <Share2 size={16} className="text-brand-primary" /> Your Unique Invite Link
        </h4>
        
        <div className="space-y-6">
            <div className="relative group">
                <div className="absolute inset-0 bg-brand-primary/5 rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
                <div className="relative flex items-center gap-2 bg-slate-950 p-2 rounded-2xl border border-slate-800">
                    <input 
                        readOnly 
                        value={referralLink}
                        className="flex-1 bg-transparent border-none text-slate-300 font-mono text-xs px-4 py-3 focus:outline-none"
                    />
                    <button 
                        onClick={copyToClipboard}
                        className={`px-6 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all flex items-center gap-2 ${copied ? 'bg-emerald-500 text-white' : 'bg-brand-primary text-slate-950'}`}
                    >
                        {copied ? <><CheckCircle2 size={14} /> Copied</> : <><Copy size={14} /> Copy</>}
                    </button>
                </div>
            </div>

            <div className="flex flex-wrap justify-center gap-4 pt-4">
                <button className="w-12 h-12 rounded-2xl bg-slate-800 flex items-center justify-center text-emerald-400 hover:bg-emerald-500 hover:text-slate-950 transition-all active:scale-90">
                    <MessageCircle size={24} />
                </button>
                <button className="w-12 h-12 rounded-2xl bg-slate-800 flex items-center justify-center text-blue-400 hover:bg-blue-500 hover:text-white transition-all active:scale-90">
                    <Facebook size={24} />
                </button>
                <button className="w-12 h-12 rounded-2xl bg-slate-800 flex items-center justify-center text-sky-400 hover:bg-sky-500 hover:text-white transition-all active:scale-90">
                    <Twitter size={24} />
                </button>
                <button className="w-12 h-12 rounded-2xl bg-slate-800 flex items-center justify-center text-slate-400 hover:bg-white hover:text-slate-950 transition-all active:scale-90">
                    <QrCode size={24} />
                </button>
            </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* How it Works */}
        <div className="bg-slate-900/60 rounded-[2rem] p-8 border border-white/5">
            <h4 className="text-white font-black text-xs uppercase tracking-widest mb-8">How to Grow</h4>
            <div className="space-y-6">
                {[
                    { step: '01', title: 'Share your link', desc: 'Post your link on WhatsApp, Telegram, or Facebook.', icon: Share2 },
                    { step: '02', title: 'Friends Join', desc: 'Your friends sign up and verify their account worldwide.', icon: Users },
                    { step: '03', title: 'Get Commission', desc: 'Earn 10% of their trades and 5% of every deposit.', icon: Zap }
                ].map((item, i) => (
                    <div key={i} className="flex gap-4">
                        <div className="w-10 h-10 bg-slate-950 rounded-xl flex items-center justify-center text-brand-primary font-black text-xs border border-white/5 shrink-0">
                            {item.step}
                        </div>
                        <div>
                            <h5 className="text-white font-bold text-sm mb-1">{item.title}</h5>
                            <p className="text-slate-500 text-xs leading-relaxed">{item.desc}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>

        {/* Affiliate Leaderboard */}
        <div className="bg-slate-900/60 rounded-[2rem] p-8 border border-white/5 shadow-xl">
            <div className="flex justify-between items-center mb-8">
                <h4 className="text-white font-black text-xs uppercase tracking-widest">Top Affiliates</h4>
                <Trophy size={16} className="text-brand-primary" />
            </div>
            <div className="space-y-4">
                {LEADERBOARD.map((peer, i) => (
                    <div key={i} className="bg-slate-950/40 p-4 rounded-2xl border border-white/5 flex items-center justify-between group hover:border-brand-primary/30 transition-all">
                        <div className="flex items-center gap-4">
                            <div className="w-8 h-8 rounded-lg bg-slate-900 flex items-center justify-center font-black text-[10px] text-slate-500 border border-white/5">
                                #{i+1}
                            </div>
                            <div>
                                <p className="text-xs font-bold text-white group-hover:text-brand-primary transition-colors">{peer.name}</p>
                                <p className="text-[9px] text-slate-500 uppercase font-black tracking-widest">{peer.referrals} Invites</p>
                            </div>
                        </div>
                        <div className="text-right">
                            <p className="text-xs font-black text-emerald-400">{formatAmount(peer.earnings)}</p>
                            <p className="text-[8px] text-slate-600 uppercase font-black">Commission</p>
                        </div>
                    </div>
                ))}
            </div>
            <button className="w-full mt-8 py-4 rounded-xl border border-dashed border-slate-700 text-slate-500 font-black text-[10px] uppercase tracking-widest hover:text-white hover:border-slate-500 transition-all">
                View Full Global Leaderboard
            </button>
        </div>
      </div>
    </div>
  );
};

export default Referrals;
