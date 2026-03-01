
import React, { useState, useMemo } from 'react';
import { UserState, Currency, Transaction } from '../types';
import { 
  Users, 
  Search, 
  ArrowRight, 
  ShieldCheck, 
  Star, 
  Smartphone, 
  Filter, 
  CheckCircle2, 
  AlertCircle,
  X,
  CreditCard,
  RefreshCw,
  Wallet
} from 'lucide-react';
import { CURRENCY_CONFIG } from '../constants';

interface P2PProps {
  user: UserState;
  updateBalance: (amount: number, type: Transaction['type'], desc: string) => void;
  formatAmount: (amount: number) => string;
  currency: Currency;
}

interface Ad {
  id: string;
  advertiser: string;
  rating: number; // 0 to 5
  pricePerCoin: number; // Base price in UGX
  available: number;
  minLimitUGX: number;
  maxLimitUGX: number;
  methods: string[];
  successRate: string;
  trades: number;
}

const MOCK_ADS: Ad[] = [
  { id: '1', advertiser: 'Sula_Xchanger', rating: 4.9, pricePerCoin: 1.002, available: 4500000, minLimitUGX: 50000, maxLimitUGX: 2000000, methods: ['Airtel', 'MTN'], successRate: '99.2%', trades: 1450 },
  { id: '2', advertiser: 'Momo_Master', rating: 4.7, pricePerCoin: 1.005, available: 1200000, minLimitUGX: 10000, maxLimitUGX: 500000, methods: ['MTN'], successRate: '98.5%', trades: 842 },
  { id: '3', advertiser: 'FinTech_UG', rating: 5.0, pricePerCoin: 0.998, available: 15000000, minLimitUGX: 500000, maxLimitUGX: 10000000, methods: ['Airtel'], successRate: '100%', trades: 3120 },
  { id: '4', advertiser: 'CryptoKidd', rating: 4.2, pricePerCoin: 1.010, available: 300000, minLimitUGX: 5000, maxLimitUGX: 50000, methods: ['Airtel', 'MTN'], successRate: '95.1%', trades: 120 },
];

// Use React.FC to handle standard props like key when used in lists
const RatingStars: React.FC<{ rating: number }> = ({ rating }) => {
  return (
    <div className="flex items-center gap-1 bg-slate-800/50 px-2 py-0.5 rounded-lg border border-white/5">
      <div className="flex">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star 
            key={star} 
            size={10} 
            className={`${star <= Math.round(rating) ? 'fill-brand-primary text-brand-primary' : 'text-slate-600'}`} 
          />
        ))}
      </div>
      <span className="text-[10px] font-black text-brand-primary ml-1">{rating.toFixed(1)}</span>
    </div>
  );
};

// Use React.FC to handle standard props like key when used in lists
const PaymentMethodIcon: React.FC<{ method: string }> = ({ method }) => {
  if (method === 'Airtel') {
    return (
      <div className="flex items-center gap-2 bg-red-600 text-white px-3 py-1.5 rounded-xl shadow-lg shadow-red-900/20 border border-red-500/50 hover:scale-105 transition-transform">
        <Smartphone size={14} className="shrink-0" />
        <span className="text-[9px] font-black uppercase tracking-tight">Airtel</span>
      </div>
    );
  }
  if (method === 'MTN') {
    return (
      <div className="flex items-center gap-2 bg-yellow-400 text-slate-950 px-3 py-1.5 rounded-xl shadow-lg shadow-yellow-900/20 border border-yellow-300/50 hover:scale-105 transition-transform">
        <Smartphone size={14} className="shrink-0" />
        <span className="text-[9px] font-black uppercase tracking-tight">MTN MoMo</span>
      </div>
    );
  }
  return null;
};

// Use React.FC to handle standard props
const BinancePaySoon: React.FC = () => (
  <div className="flex items-center gap-2 bg-slate-800/40 text-slate-600 px-3 py-1.5 rounded-xl border border-dashed border-slate-700 opacity-50 grayscale cursor-not-allowed">
    <Wallet size={14} className="shrink-0" />
    <span className="text-[9px] font-black uppercase tracking-tight">Binance</span>
    <span className="text-[7px] bg-slate-700 px-1 rounded-sm text-slate-300 font-bold">SOON</span>
  </div>
);

const P2P: React.FC<P2PProps> = ({ user, updateBalance, formatAmount, currency }) => {
  const [activeTab, setActiveTab] = useState<'BUY' | 'SELL'>('BUY');
  const [selectedAd, setSelectedAd] = useState<Ad | null>(null);
  const [tradeAmount, setTradeAmount] = useState(''); // Amount in selected currency
  const [isProcessing, setIsProcessing] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const currencyRate = CURRENCY_CONFIG[currency].rate;
  const currencySymbol = CURRENCY_CONFIG[currency].symbol;

  const filteredAds = useMemo(() => {
    return MOCK_ADS.filter(ad => {
      const nameMatch = ad.advertiser.toLowerCase().includes(searchTerm.toLowerCase());
      const methodMatch = ad.methods.some(m => m.toLowerCase().includes(searchTerm.toLowerCase()));
      return nameMatch || methodMatch;
    });
  }, [searchTerm]);

  const handleTrade = () => {
    if (!selectedAd || !tradeAmount) return;
    
    const amountInUGX = Number(tradeAmount) * currencyRate;
    
    if (amountInUGX < selectedAd.minLimitUGX || amountInUGX > selectedAd.maxLimitUGX) {
      const minLocal = (selectedAd.minLimitUGX / currencyRate).toLocaleString();
      const maxLocal = (selectedAd.maxLimitUGX / currencyRate).toLocaleString();
      alert(`Amount must be between ${currencySymbol}${minLocal} and ${currencySymbol}${maxLocal}`);
      return;
    }

    if (activeTab === 'SELL' && amountInUGX > user.balance) {
      alert(`Insufficient balance. You only have ${formatAmount(user.balance)}`);
      return;
    }

    setIsProcessing(true);
    
    setTimeout(() => {
      const type = activeTab === 'BUY' ? 'P2P_BUY' : 'P2P_SELL';
      const desc = `${activeTab === 'BUY' ? 'Direct Buy' : 'Direct Sell'} via P2P from ${selectedAd.advertiser}`;
      updateBalance(amountInUGX, type, desc);
      setIsProcessing(false);
      setSelectedAd(null);
      setTradeAmount('');
      alert(`P2P ${activeTab} Success! Wallet updated.`);
    }, 2000);
  };

  return (
    <div className="p-4 pb-24 max-w-4xl mx-auto animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
        <div className="flex items-center gap-4">
          <div className="p-4 bg-brand-primary/10 rounded-2xl text-brand-primary shadow-glow relative overflow-hidden group">
            <div className="absolute inset-0 bg-brand-primary/5 translate-y-full group-hover:translate-y-0 transition-transform duration-500"></div>
            <Users size={32} className="relative z-10" />
          </div>
          <div>
            <h2 className="text-3xl font-black text-white uppercase tracking-tighter leading-none mb-1">P2P Exchange</h2>
            <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em]">Verified Peer-to-Peer Network</p>
          </div>
        </div>

        <div className="flex items-center gap-3 bg-slate-900/60 p-2 rounded-2xl border border-white/5">
            <div className="px-3 py-1.5 bg-brand-primary/10 rounded-lg text-brand-primary text-[10px] font-black uppercase tracking-widest border border-brand-primary/20">
                Current Mode: {currency}
            </div>
            <div className="text-slate-600">
                <RefreshCw size={14} className="animate-pulse" />
            </div>
        </div>
      </div>

      <div className="space-y-6 mb-10">
        <div className="flex bg-slate-900/80 p-1.5 rounded-[1.8rem] border border-white/5 shadow-2xl">
          <button 
            onClick={() => { setActiveTab('BUY'); setTradeAmount(''); }}
            className={`flex-1 py-4 rounded-[1.4rem] text-[11px] font-black uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-2 ${activeTab === 'BUY' ? 'bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/20' : 'text-slate-500 hover:text-slate-300'}`}
          >
            Buy EK Coins
          </button>
          <button 
            onClick={() => { setActiveTab('SELL'); setTradeAmount(''); }}
            className={`flex-1 py-4 rounded-[1.4rem] text-[11px] font-black uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-2 ${activeTab === 'SELL' ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/20' : 'text-slate-500 hover:text-slate-300'}`}
          >
            Sell EK Coins
          </button>
        </div>

        <div className="relative group">
          <div className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-brand-primary transition-colors">
            <Search size={20} />
          </div>
          <input 
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search advertisers or payment methods (e.g. Airtel, MTN)..."
            className="w-full bg-slate-900/60 border border-white/5 rounded-2xl py-4 pl-14 pr-12 text-sm text-white focus:outline-none focus:border-brand-primary focus:bg-slate-900 transition-all placeholder:text-slate-600 placeholder:font-medium"
          />
          {searchTerm && (
            <button 
              onClick={() => setSearchTerm('')}
              className="absolute right-4 top-1/2 -translate-y-1/2 p-1 hover:bg-white/10 rounded-lg text-slate-500 hover:text-white transition-all"
            >
              <X size={16} />
            </button>
          )}
        </div>
      </div>

      <div className="space-y-5">
        {filteredAds.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-slate-600 animate-fade-in">
            <div className="p-6 bg-slate-900/40 rounded-full mb-4 border border-white/5">
              <Search size={48} className="opacity-20" />
            </div>
            <p className="text-sm font-black uppercase tracking-widest opacity-40">No matching merchants found</p>
            <p className="text-[10px] uppercase font-bold tracking-widest mt-2 opacity-30">Try a different search term</p>
          </div>
        ) : (
          filteredAds.map((ad) => {
            const localPrice = ad.pricePerCoin / currencyRate;
            const localMin = ad.minLimitUGX / currencyRate;
            const localMax = ad.maxLimitUGX / currencyRate;

            return (
              <div key={ad.id} className="bg-slate-900/40 backdrop-blur-xl rounded-[2.5rem] p-8 border border-white/5 hover:border-white/10 transition-all group shadow-xl relative overflow-hidden">
                <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/2 rounded-full blur-3xl group-hover:bg-brand-primary/5 transition-colors"></div>
                
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 relative z-10">
                  <div className="space-y-6 flex-1">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 bg-slate-800 rounded-2xl flex items-center justify-center font-black text-2xl text-brand-primary border border-white/10 shadow-inner group-hover:scale-110 transition-transform">
                        {ad.advertiser.charAt(0)}
                      </div>
                      <div>
                        <div className="flex items-center gap-3 mb-1">
                          <span className="font-black text-lg text-white group-hover:text-brand-primary transition-colors tracking-tight">{ad.advertiser}</span>
                          <RatingStars rating={ad.rating} />
                          <div className="bg-emerald-500/10 p-1 rounded-full border border-emerald-500/20">
                              <ShieldCheck size={14} className="text-emerald-500" />
                          </div>
                        </div>
                        <div className="flex items-center gap-3 text-[10px] text-slate-500 font-bold uppercase tracking-widest">
                          <span className="flex items-center gap-1"><Users size={12} className="text-slate-600" /> {ad.trades} Trades</span>
                          <span className="text-slate-800">|</span>
                          <span className="text-emerald-500 font-black">{ad.successRate} Efficiency</span>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                      <div>
                        <p className="text-[10px] text-slate-500 font-black uppercase mb-2 tracking-[0.2em]">Price per EK</p>
                        <div className="flex items-baseline gap-1.5">
                          <span className="text-3xl font-black text-white tabular-nums">
                              {currencySymbol}{localPrice.toLocaleString(undefined, { minimumFractionDigits: 3, maximumFractionDigits: 3 })}
                          </span>
                          <span className="text-[10px] text-slate-500 font-black uppercase">/ Coin</span>
                        </div>
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-500 font-black uppercase mb-2 tracking-[0.2em]">Purchase Limits</p>
                        <p className="text-sm font-black text-slate-300 tracking-tight">
                          {currencySymbol}{localMin.toLocaleString()} — {currencySymbol}{localMax.toLocaleString()}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <p className="text-[9px] text-slate-600 font-black uppercase tracking-widest w-full mb-1">Accepted Payment Methods</p>
                      {ad.methods.map(m => (
                        <PaymentMethodIcon key={m} method={m} />
                      ))}
                      <BinancePaySoon />
                    </div>
                  </div>

                  <div className="lg:w-48 space-y-4">
                    <div className="bg-slate-950/40 p-4 rounded-2xl border border-white/5 text-center hidden lg:block">
                      <p className="text-[9px] text-slate-500 font-black uppercase mb-1 tracking-widest">In Stock</p>
                      <p className="text-xs font-black text-slate-100">{ad.available.toLocaleString()} EK</p>
                    </div>
                    <button 
                      onClick={() => setSelectedAd(ad)}
                      className={`w-full py-5 rounded-2xl font-black text-xs uppercase tracking-[0.2em] transition-all active:scale-95 shadow-2xl relative overflow-hidden group/btn ${activeTab === 'BUY' ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400' : 'bg-rose-500 text-white hover:bg-rose-400'}`}
                    >
                      <span className="relative z-10 flex items-center justify-center gap-2">
                          {activeTab} DIRECTLY <ArrowRight size={14} />
                      </span>
                      <div className="absolute inset-0 bg-white/20 translate-x-full group-hover/btn:translate-x-0 transition-transform duration-300"></div>
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {selectedAd && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/95 backdrop-blur-2xl animate-fade-in">
          <div className="bg-slate-900 w-full max-w-lg rounded-[3rem] border border-white/10 shadow-[0_0_100px_rgba(0,0,0,0.8)] overflow-hidden relative">
            <button 
              onClick={() => setSelectedAd(null)}
              className="absolute top-8 right-8 p-2.5 bg-slate-800 rounded-2xl text-slate-400 hover:text-white transition-all active:scale-90"
            >
              <X size={20} />
            </button>

            <div className="p-10">
              <div className="flex items-center gap-4 mb-10">
                <div className={`p-4 rounded-2xl shadow-lg ${activeTab === 'BUY' ? 'bg-emerald-500 text-slate-950' : 'bg-rose-500 text-white'}`}>
                  <CreditCard size={24} />
                </div>
                <div>
                  <h3 className="text-2xl font-black text-white uppercase tracking-tighter leading-none mb-1">
                    {activeTab === 'BUY' ? 'Quick Purchase' : 'Instant Sale'}
                  </h3>
                  <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest">Counterparty: {selectedAd.advertiser}</p>
                </div>
              </div>

              <div className="space-y-8">
                <div className="grid grid-cols-2 gap-4 bg-slate-950/60 p-5 rounded-3xl border border-white/5">
                  <div className="text-left">
                    <p className="text-[9px] font-black uppercase text-slate-600 mb-1 tracking-widest">Network Rate</p>
                    <p className="text-white font-black text-sm">1 EK = {currencySymbol}{(selectedAd.pricePerCoin / currencyRate).toFixed(3)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[9px] font-black uppercase text-slate-600 mb-1 tracking-widest">Escrow Protection</p>
                    <p className="text-emerald-500 font-black text-sm flex items-center justify-end gap-1.5">
                        <CheckCircle2 size={14} /> SECURE
                    </p>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-end mb-3 px-1">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Enter Amount ({currency})</label>
                    <span className="text-[10px] text-slate-600 font-bold">Limit: {currencySymbol}{(selectedAd.minLimitUGX / currencyRate).toLocaleString()} min</span>
                  </div>
                  <div className="relative group">
                    <div className="absolute left-6 top-1/2 -translate-y-1/2 text-2xl font-black text-slate-600 group-focus-within:text-brand-primary transition-colors">
                        {currencySymbol}
                    </div>
                    <input 
                      type="number" 
                      value={tradeAmount}
                      onChange={(e) => setTradeAmount(e.target.value)}
                      placeholder="0.00"
                      className="w-full bg-slate-950 border border-slate-800 rounded-[1.8rem] py-6 pl-14 pr-24 text-2xl font-black text-white focus:outline-none focus:border-brand-primary transition-all shadow-inner"
                    />
                    <button 
                      onClick={() => setTradeAmount(String(activeTab === 'BUY' ? (selectedAd.maxLimitUGX / currencyRate) : Math.min(selectedAd.maxLimitUGX, user.balance) / currencyRate))}
                      className="absolute right-6 top-1/2 -translate-y-1/2 text-[11px] font-black text-brand-primary uppercase hover:bg-brand-primary/10 px-3 py-1.5 rounded-lg transition-colors"
                    >
                      MAX
                    </button>
                  </div>
                  <div className="mt-4 bg-slate-800/30 p-4 rounded-2xl flex justify-between items-center border border-white/5">
                    <p className="text-[10px] text-slate-400 font-black uppercase flex items-center gap-2">
                        <AlertCircle size={14} className="text-brand-primary" /> Net Coins Expected
                    </p>
                    <p className="text-brand-primary font-black text-lg tabular-nums">
                        {tradeAmount ? ( (Number(tradeAmount) * currencyRate) / selectedAd.pricePerCoin).toLocaleString(undefined, { maximumFractionDigits: 2 }) : '0.00'} EK
                    </p>
                  </div>
                </div>

                <div className="bg-blue-500/5 p-5 rounded-3xl border border-blue-500/10 flex gap-4">
                   <div className="w-10 h-10 bg-blue-500/20 rounded-xl flex items-center justify-center text-blue-400 shrink-0">
                        <ShieldCheck size={24} />
                   </div>
                   <p className="text-[10px] text-blue-200/50 leading-relaxed font-medium">
                     Transactions are protected by EK WORLD Escrow. Funds are only released upon manual confirmation of receipt by both parties.
                   </p>
                </div>

                <button 
                  disabled={isProcessing || !tradeAmount}
                  onClick={handleTrade}
                  className={`w-full py-6 rounded-[2rem] font-black text-sm uppercase tracking-[0.25em] transition-all active:scale-95 shadow-3xl flex items-center justify-center gap-4 ${activeTab === 'BUY' ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400' : 'bg-rose-500 text-white hover:bg-rose-400'}`}
                >
                  {isProcessing ? (
                    <div className="flex items-center gap-3">
                        <div className="w-5 h-5 border-3 border-current border-t-transparent animate-spin rounded-full"></div>
                        <span>Finalizing Order...</span>
                    </div>
                  ) : (
                    <>
                      Confirm {activeTab} Request
                      <ArrowRight size={20} />
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="mt-20 border-t border-white/5 pt-12 text-center space-y-8 animate-fade-in-up">
        <div className="flex flex-wrap justify-center items-center gap-12 opacity-30 grayscale hover:grayscale-0 hover:opacity-100 transition-all duration-700">
          <div className="flex items-center gap-3">
            <Smartphone size={32} className="text-red-500" />
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-100">Airtel Money</span>
          </div>
          <div className="flex items-center gap-3">
            <Smartphone size={32} className="text-yellow-500" />
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-100">MTN MoMo</span>
          </div>
          <div className="flex items-center gap-3">
            <ShieldCheck size={32} className="text-emerald-500" />
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-100">Escrow Pro</span>
          </div>
        </div>
        <div className="space-y-2">
            <p className="text-[11px] text-slate-700 font-black uppercase tracking-[0.5em]">
              EK WORLD PEER NETWORK • TRUSTED & SECURE
            </p>
            <div className="flex justify-center gap-4">
                <div className="w-1.5 h-1.5 bg-slate-800 rounded-full"></div>
                <div className="w-1.5 h-1.5 bg-brand-primary/40 rounded-full animate-pulse"></div>
                <div className="w-1.5 h-1.5 bg-slate-800 rounded-full"></div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default P2P;
