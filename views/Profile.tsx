
import React, { useState, useMemo, useRef } from 'react';
import { UserState, Currency, AppView, Transaction } from '../types';
import { 
  Calendar, 
  ArrowLeft, 
  LogOut, 
  ShieldCheck, 
  BadgeCheck, 
  Settings, 
  Globe, 
  History, 
  Filter, 
  ChevronLeft, 
  ChevronRight,
  Search,
  Smartphone,
  Wallet,
  TrendingUp,
  Trophy,
  Gamepad2,
  PlayCircle,
  Gift,
  Coins,
  ArrowUpDown,
  BarChart3,
  CheckCircle2,
  Camera,
  Loader2
} from 'lucide-react';

interface ProfileProps {
  user: UserState;
  currency: Currency;
  setCurrency: (c: Currency) => void;
  setView: (v: AppView) => void;
  onLogout: () => void;
  updateProfile: (updates: Partial<UserState>) => void;
}

const ITEMS_PER_PAGE = 5;

type SortOption = 'DATE_DESC' | 'DATE_ASC' | 'AMOUNT_DESC' | 'AMOUNT_ASC';
type ProfileTab = 'GENERAL' | 'TRADES' | 'DEPOSITS';

const Profile: React.FC<ProfileProps> = ({ user, currency, setCurrency, setView, onLogout, updateProfile }) => {
  const [activeTab, setActiveTab] = useState<ProfileTab>('GENERAL');
  const [filterType, setFilterType] = useState<string>('ALL');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [currentPage, setCurrentPage] = useState(1);
  const [sortOption, setSortOption] = useState<SortOption>('DATE_DESC');
  const [showSaveMsg, setShowSaveMsg] = useState(false);
  const [uploading, setUploading] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const joinDate = user.joinDate ? new Date(user.joinDate).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }) : 'Recently';

  const userInitials = user.username.slice(0, 2).toUpperCase();

  const handleCurrencyChange = (newCurrency: Currency) => {
    setCurrency(newCurrency);
    setShowSaveMsg(true);
    setTimeout(() => setShowSaveMsg(false), 2000);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 1024 * 1024 * 2) { // 2MB limit for localstorage safety
      alert("Image too large. Please select a file under 2MB.");
      return;
    }

    setUploading(true);
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      updateProfile({ profilePic: base64String });
      setUploading(false);
      setShowSaveMsg(true);
      setTimeout(() => setShowSaveMsg(false), 2000);
    };
    reader.readAsDataURL(file);
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const getIconForType = (type: string) => {
    switch (type) {
      case 'DEPOSIT': return <Smartphone size={16} />;
      case 'WITHDRAW': return <Wallet size={16} />;
      case 'TRADE_WIN':
      case 'TRADE_LOSS': return <TrendingUp size={16} />;
      case 'SPORTS_WIN':
      case 'SPORTS_LOSS': return <Trophy size={16} />;
      case 'GAME_WIN':
      case 'GAME_LOSS': return <Gamepad2 size={16} />;
      case 'EARN': return <PlayCircle size={16} />;
      case 'BONUS': return <Gift size={16} />;
      case 'REFERRAL_BONUS': return <Coins size={16} />;
      default: return <Coins size={16} />;
    }
  };

  const getColorForType = (type: string) => {
    if (['DEPOSIT', 'EARN', 'TRADE_WIN', 'SPORTS_WIN', 'GAME_WIN', 'BONUS', 'REFERRAL_BONUS'].includes(type)) return 'text-emerald-400';
    return 'text-rose-400';
  };

  const filteredTransactions = useMemo(() => {
    let list = [...user.transactions];

    if (activeTab === 'TRADES') {
      list = list.filter(tx => tx.type === 'TRADE_WIN' || tx.type === 'TRADE_LOSS');
    } else if (activeTab === 'DEPOSITS') {
      list = list.filter(tx => tx.type === 'DEPOSIT');
    }

    list = list.filter(tx => {
      const matchesType = filterType === 'ALL' || tx.type === filterType;
      const txDate = new Date(tx.date).getTime();
      const start = dateRange.start ? new Date(dateRange.start).getTime() : 0;
      const end = dateRange.end ? new Date(dateRange.end).setHours(23, 59, 59, 999) : Infinity;
      const matchesDate = txDate >= start && txDate <= end;
      return matchesType && matchesDate;
    });

    list.sort((a, b) => {
      switch (sortOption) {
        case 'DATE_ASC': return new Date(a.date).getTime() - new Date(b.date).getTime();
        case 'AMOUNT_DESC': return b.amount - a.amount;
        case 'AMOUNT_ASC': return a.amount - b.amount;
        case 'DATE_DESC':
        default: return new Date(b.date).getTime() - new Date(a.date).getTime();
      }
    });

    return list;
  }, [user.transactions, filterType, dateRange, activeTab, sortOption]);

  const totalPages = Math.ceil(filteredTransactions.length / ITEMS_PER_PAGE);
  const paginatedTransactions = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredTransactions.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredTransactions, currentPage]);

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
  };

  return (
    <div className="p-4 pb-24 max-w-2xl mx-auto animate-fade-in">
      <input 
        type="file" 
        ref={fileInputRef} 
        className="hidden" 
        accept="image/*" 
        onChange={handleImageUpload} 
      />

      {/* Save Notification Toast */}
      {showSaveMsg && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[100] bg-emerald-500 text-slate-950 px-6 py-3 rounded-full font-black text-xs uppercase tracking-widest shadow-2xl flex items-center gap-2 animate-bounce">
          <CheckCircle2 size={16} /> Preference Updated
        </div>
      )}

      <div className="flex items-center gap-4 mb-8">
        <button 
          onClick={() => setView(AppView.DASHBOARD)}
          className="p-2.5 bg-slate-900 border border-slate-800 rounded-xl text-slate-400 hover:text-white hover:border-slate-700 transition-all shadow-lg active:scale-95"
        >
          <ArrowLeft size={22} />
        </button>
        <h2 className="text-3xl font-black text-white uppercase tracking-tighter">My Account</h2>
      </div>

      {/* User Card */}
      <div className="bg-slate-900/40 backdrop-blur-xl rounded-[2.5rem] p-8 border border-white/5 shadow-2xl mb-8 relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-48 h-48 bg-brand-primary/10 rounded-full blur-[80px] -mr-20 -mt-20 group-hover:bg-brand-primary/20 transition-all duration-700"></div>
        <div className="flex flex-col items-center relative z-10">
          <div className="relative mb-6">
            <div className="w-28 h-28 bg-gradient-to-br from-brand-primary to-amber-700 rounded-full flex items-center justify-center border-4 border-slate-950 shadow-[0_0_40px_rgba(245,158,11,0.2)] overflow-hidden relative">
              {user.profilePic ? (
                <img src={user.profilePic} className="w-full h-full object-cover" alt="Profile" />
              ) : (
                <span className="text-5xl font-black text-slate-950">{userInitials}</span>
              )}
              
              <button 
                onClick={triggerFileInput}
                disabled={uploading}
                className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-[2px]"
              >
                {uploading ? (
                  <Loader2 size={32} className="text-white animate-spin" />
                ) : (
                  <Camera size={32} className="text-white" />
                )}
              </button>
            </div>
            <div className="absolute -bottom-1 -right-1 bg-emerald-500 p-1.5 rounded-full border-4 border-slate-900 shadow-lg">
              <BadgeCheck size={20} className="text-white" />
            </div>
          </div>
          <div className="text-center">
            <h3 className="text-3xl font-black text-white mb-1">{user.username}</h3>
            <div className="flex items-center justify-center gap-2 text-slate-500 text-xs font-bold uppercase tracking-widest">
              <ShieldCheck size={14} className="text-emerald-500" />
              Verified Account Status
            </div>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-4">
          <div className="bg-slate-950/40 p-5 rounded-3xl border border-white/5 hover:border-white/10 transition-colors">
            <div className="text-[10px] font-black text-slate-500 uppercase mb-2 flex items-center gap-2 tracking-widest">
              <Calendar size={12} className="text-brand-primary" /> Member Since
            </div>
            <div className="text-slate-100 font-bold text-sm">{joinDate}</div>
          </div>
          <div className="bg-slate-950/40 p-5 rounded-3xl border border-white/5 hover:border-white/10 transition-colors">
            <div className="text-[10px] font-black text-slate-500 uppercase mb-2 flex items-center gap-2 tracking-widest">
              <Globe size={12} className="text-brand-primary" /> Region
            </div>
            <div className="text-slate-100 font-bold text-sm">East Africa (UG)</div>
          </div>
        </div>
      </div>

      {/* Global Settings & Preferences */}
      <div className="bg-slate-900/60 rounded-[2rem] p-8 border border-white/5 shadow-xl mb-8">
        <div className="flex items-center gap-3 mb-8">
          <div className="bg-brand-primary/10 p-2.5 rounded-xl">
            <Settings size={20} className="text-brand-primary" />
          </div>
          <div>
            <h4 className="text-white font-black text-sm uppercase tracking-[0.2em]">Global Preferences</h4>
            <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest mt-1">Updates reflect throughout the platform</p>
          </div>
        </div>
        
        <div className="space-y-8">
          <div>
            <label className="text-slate-400 text-[10px] font-black uppercase mb-4 block tracking-[0.2em] ml-1">Preferred Display Currency</label>
            <div className="grid grid-cols-1 gap-3">
              {[
                { id: Currency.UGX, label: 'Ugandan Shilling', desc: 'Primary network currency' },
                { id: Currency.USD, label: 'US Dollar', desc: 'International trading standard' },
                { id: Currency.EUR, label: 'Euro', desc: 'European market standard' }
              ].map((curr) => (
                <button
                  key={curr.id}
                  onClick={() => handleCurrencyChange(curr.id)}
                  className={`p-5 rounded-3xl transition-all border-2 text-left flex items-center justify-between group ${
                    currency === curr.id
                    ? 'bg-brand-primary border-brand-primary text-slate-950 shadow-[0_0_30px_rgba(245,158,11,0.2)]'
                    : 'bg-slate-950/50 border-slate-800 text-slate-500 hover:border-slate-600 hover:text-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-lg ${currency === curr.id ? 'bg-slate-950/20' : 'bg-slate-900'}`}>
                      {curr.id}
                    </div>
                    <div>
                      <div className="font-black text-sm uppercase tracking-tight">{curr.label}</div>
                      <div className={`text-[9px] font-bold uppercase opacity-60 ${currency === curr.id ? 'text-slate-950' : 'text-slate-500'}`}>{curr.desc}</div>
                    </div>
                  </div>
                  {currency === curr.id && (
                    <div className="bg-slate-950/20 p-2 rounded-full">
                      <CheckCircle2 size={20} />
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className={`rounded-[2rem] p-8 border border-white/5 shadow-xl mb-12 bg-slate-900/60`}>
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center gap-3">
            <div className="bg-blue-500/10 p-2.5 rounded-xl">
              <History size={20} className="text-blue-400" />
            </div>
            <h4 className="text-white font-black text-sm uppercase tracking-[0.2em]">History Feed</h4>
          </div>
        </div>

        {/* Transactions List */}
        <div className="space-y-3 min-h-[300px]">
          {paginatedTransactions.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-slate-700">
              <Search size={54} className="mb-4 opacity-20" />
              <p className="text-xs font-black uppercase tracking-[0.3em] opacity-40">No records found</p>
            </div>
          ) : (
            paginatedTransactions.map((tx) => (
              <div 
                key={tx.id} 
                className={`p-4 rounded-2xl border transition-all flex items-center justify-between group relative overflow-hidden bg-slate-950/40 border-white/5 hover:border-white/10 hover:bg-slate-950/60`}
              >
                <div className="flex items-center gap-4">
                  <div className={`p-2.5 rounded-xl bg-slate-900 border border-white/5 ${getColorForType(tx.type)}`}>
                    {getIconForType(tx.type)}
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-100 group-hover:text-brand-primary transition-colors flex items-center gap-2">
                      {tx.details}
                    </div>
                    <div className="text-[9px] text-slate-600 uppercase font-black tracking-widest mt-0.5">
                      {new Date(tx.date).toLocaleDateString()}
                    </div>
                  </div>
                </div>
                <div className={`text-sm font-black text-right tabular-nums ${getColorForType(tx.type)}`}>
                  {['DEPOSIT', 'TRADE_WIN', 'SPORTS_WIN', 'GAME_WIN', 'EARN', 'BONUS', 'REFERRAL_BONUS'].includes(tx.type) ? '+' : '-'}
                  {currency} {tx.amount.toLocaleString()}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Action Area */}
      <div className="space-y-4">
        <button 
          onClick={onLogout}
          className="w-full bg-rose-600/5 border border-rose-500/20 py-5 rounded-3xl flex items-center justify-center gap-3 text-rose-500 font-black hover:bg-rose-500 hover:text-white transition-all shadow-xl active:scale-95"
        >
          <LogOut size={20} />
          END SECURE SESSION
        </button>
      </div>
    </div>
  );
};

export default Profile;
