
import React, { useState, useEffect } from 'react';
import { 
  Wallet as WalletIcon, 
  ArrowDownLeft, 
  ArrowUpRight, 
  Smartphone, 
  ShieldCheck, 
  History, 
  ChevronRight, 
  Smartphone as PhoneIcon,
  CheckCircle2,
  AlertCircle,
  X,
  Lock,
  Zap,
  BadgeCheck,
  Globe
} from 'lucide-react';
import { UserState, Currency, Transaction } from '../types';
import { MERCHANTS } from '../constants';

interface WalletProps {
  user: UserState;
  updateBalance: (amount: number, type: Transaction['type'], desc: string) => void;
  formatAmount: (amount: number) => string;
  currency: Currency;
}

type DepositStep = 'SELECTION' | 'AIRTEL_FORM' | 'PUSH_SENT' | 'PIN_ENTRY' | 'PROCESSING' | 'SUCCESS';

const Wallet: React.FC<WalletProps> = ({ user, updateBalance, formatAmount, currency }) => {
  const [step, setStep] = useState<DepositStep>('SELECTION');
  const [amount, setAmount] = useState('');
  const [phone, setPhone] = useState(user.phone || '');
  const [pin, setPin] = useState('');
  const [error, setError] = useState<string | null>(null);

  const validatePhone = (num: string) => {
    const ugRegex = /^(?:\+256|256|0)?(7(?:[012456789])\d{7})$/;
    return ugRegex.test(num.replace(/\s/g, ''));
  };

  const handleStartAirtel = () => {
    setStep('AIRTEL_FORM');
  };

  const handleInitiateAirtel = () => {
    if (!amount || Number(amount) < 1000) {
      setError('Minimum deposit is 1,000 UGX');
      return;
    }
    if (!validatePhone(phone)) {
      setError('Enter a valid Airtel number');
      return;
    }
    setError(null);
    setStep('PUSH_SENT');
    
    // Auto-advance to PIN entry after 2 seconds (simulating push arrival)
    setTimeout(() => {
      setStep('PIN_ENTRY');
    }, 2000);
  };

  const handlePinSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (pin.length < 4) return;
    setStep('PROCESSING');
    
    setTimeout(() => {
      updateBalance(Number(amount), 'DEPOSIT', `Airtel Money Deposit from ${phone}`);
      setStep('SUCCESS');
    }, 3000);
  };

  const addPinDigit = (digit: string) => {
    if (pin.length < 4) setPin(prev => prev + digit);
  };

  const deletePinDigit = () => {
    setPin(prev => prev.slice(0, -1));
  };

  return (
    <div className="p-4 pb-24 space-y-6 animate-fade-in max-w-2xl mx-auto">
      {/* Wallet Header */}
      <div className="bg-slate-900 rounded-[2.5rem] p-8 border border-slate-800 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-6 opacity-5">
          <WalletIcon size={120} />
        </div>
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
            <p className="text-slate-500 font-black uppercase tracking-[0.2em] text-[10px]">Secure Global Vault</p>
          </div>
          <h1 className="text-5xl font-black text-white leading-none tabular-nums">
            {formatAmount(user.balance).split(' ')[1]} <span className="text-xl text-brand-primary">{formatAmount(user.balance).split(' ')[0]}</span>
          </h1>
          <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mt-4 flex items-center gap-2">
            <ShieldCheck size={14} className="text-emerald-500" /> 128-bit Bank-Grade Encryption
          </p>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="bg-slate-900/50 border border-slate-800 rounded-[2.5rem] overflow-hidden shadow-xl min-h-[400px]">
        {step === 'SELECTION' && (
          <div className="p-8 space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-white font-black text-sm uppercase tracking-widest">Select Deposit Method</h3>
              <Globe size={18} className="text-brand-primary" />
            </div>
            
            <div className="grid grid-cols-1 gap-4">
              <button 
                onClick={handleStartAirtel}
                className="bg-slate-800/50 border border-red-500/20 p-6 rounded-3xl flex items-center justify-between group hover:bg-red-500/5 transition-all active:scale-[0.98]"
              >
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-red-600 rounded-2xl flex items-center justify-center shadow-lg shadow-red-600/20 group-hover:scale-110 transition-transform">
                    <Smartphone size={28} className="text-white" />
                  </div>
                  <div className="text-left">
                    <h4 className="text-white font-black text-lg uppercase tracking-tight">Airtel Money</h4>
                    <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest">Instant SIM Deposit</p>
                  </div>
                </div>
                <ChevronRight size={24} className="text-slate-600 group-hover:text-red-500 transition-colors" />
              </button>

              <button className="bg-slate-800/50 border border-slate-700 p-6 rounded-3xl flex items-center justify-between opacity-50 cursor-not-allowed">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-yellow-500 rounded-2xl flex items-center justify-center shadow-lg shadow-yellow-500/20">
                    <Smartphone size={28} className="text-slate-950" />
                  </div>
                  <div className="text-left">
                    <h4 className="text-white font-black text-lg uppercase tracking-tight">MTN MoMo</h4>
                    <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest">Coming Soon</p>
                  </div>
                </div>
                <Lock size={20} className="text-slate-600" />
              </button>
            </div>
          </div>
        )}

        {step === 'AIRTEL_FORM' && (
          <div className="p-8 space-y-6 animate-slide-up">
            <button onClick={() => setStep('SELECTION')} className="flex items-center gap-2 text-slate-500 hover:text-white transition-colors text-xs font-black uppercase tracking-widest">
              <ArrowUpRight size={16} className="rotate-180" /> Back
            </button>

            <div className="text-center space-y-2">
              <div className="w-20 h-20 bg-red-600 rounded-3xl flex items-center justify-center mx-auto shadow-2xl shadow-red-600/30">
                <Smartphone size={40} className="text-white" />
              </div>
              <h2 className="text-2xl font-black text-white uppercase tracking-tighter">Airtel Money Deposit</h2>
              <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em]">Enter details to initiate SIM push</p>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-slate-500 text-[10px] font-black uppercase tracking-widest ml-1">Airtel Number</label>
                <div className="relative">
                  <PhoneIcon className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-600" size={18} />
                  <input 
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="07... or 256..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-2xl pl-14 pr-4 py-4 text-white font-mono font-bold focus:outline-none focus:border-red-500 transition-all"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-slate-500 text-[10px] font-black uppercase tracking-widest ml-1">Amount (UGX)</label>
                <input 
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="Min 1,000"
                  className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-6 py-5 text-white font-black text-3xl focus:outline-none focus:border-red-500 transition-all text-center"
                />
              </div>

              {error && (
                <div className="bg-red-500/10 border border-red-500/20 p-4 rounded-2xl flex items-center gap-3 text-red-500 text-xs font-bold uppercase tracking-widest">
                  <AlertCircle size={18} />
                  {error}
                </div>
              )}

              <button 
                onClick={handleInitiateAirtel}
                className="w-full py-6 rounded-2xl bg-red-600 text-white font-black text-xl uppercase tracking-widest hover:bg-red-500 transition-all active:scale-95 shadow-xl shadow-red-600/20"
              >
                Initiate Deposit
              </button>
            </div>
          </div>
        )}

        {step === 'PUSH_SENT' && (
          <div className="p-12 flex flex-col items-center justify-center text-center space-y-8 animate-fade-in">
            <div className="relative">
              <div className="w-24 h-24 border-4 border-red-600/20 border-t-red-600 rounded-full animate-spin"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <Smartphone size={32} className="text-red-600 animate-bounce" />
              </div>
            </div>
            <div className="space-y-2">
              <h3 className="text-2xl font-black text-white uppercase tracking-tighter">Push Sent!</h3>
              <p className="text-slate-400 text-xs font-medium max-w-xs mx-auto">
                We've sent a secure Airtel Money push notification to <span className="text-white font-bold">{phone}</span>. Please check your phone.
              </p>
            </div>
            <div className="flex items-center gap-2 bg-slate-800/50 px-4 py-2 rounded-full border border-white/5">
              <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
              <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Waiting for SIM Handshake...</span>
            </div>
          </div>
        )}

        {step === 'PIN_ENTRY' && (
          <div className="p-8 space-y-6 animate-slide-up">
            <div className="text-center space-y-2">
              <div className="w-16 h-16 bg-emerald-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-emerald-500/20">
                <Lock size={28} className="text-emerald-500" />
              </div>
              <h2 className="text-xl font-black text-white uppercase tracking-tighter">Enter Airtel PIN</h2>
              <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em]">Confirm transaction on your SIM card</p>
            </div>

            <div className="bg-slate-950 p-6 rounded-[2rem] border border-slate-800 space-y-6">
              <div className="flex justify-center gap-3">
                {[0, 1, 2, 3].map((i) => (
                  <div 
                    key={i} 
                    className={`w-12 h-14 rounded-xl border-2 transition-all flex items-center justify-center ${pin.length > i ? 'border-red-600 bg-red-600/10' : 'border-slate-800 bg-slate-900'}`}
                  >
                    {pin[i] ? <div className="w-3 h-3 bg-red-600 rounded-full animate-in zoom-in"></div> : null}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-3 gap-2">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '✓'].map((key) => (
                  <button
                    key={key}
                    onClick={() => {
                      if (key === 'C') deletePinDigit();
                      else if (key === '✓') handlePinSubmit();
                      else addPinDigit(key);
                    }}
                    className={`h-12 rounded-xl flex items-center justify-center font-black text-lg transition-all active:scale-90 ${
                      key === '✓' ? 'bg-red-600 text-white' : 
                      key === 'C' ? 'bg-slate-800 text-slate-400' : 
                      'bg-slate-900/50 text-white hover:bg-slate-800'
                    } border border-white/5`}
                  >
                    {key === '✓' ? <CheckCircle2 size={20} /> : key}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {step === 'PROCESSING' && (
          <div className="p-12 flex flex-col items-center justify-center text-center space-y-8 h-[400px]">
            <div className="relative">
              <div className="w-24 h-24 border-4 border-brand-primary/20 border-t-brand-primary rounded-full animate-spin"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <Zap size={32} className="text-brand-primary animate-pulse" />
              </div>
            </div>
            <div className="space-y-2">
              <h3 className="text-2xl font-black text-white uppercase tracking-tighter">Settling Funds</h3>
              <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest">Verifying Airtel Transaction ID...</p>
            </div>
          </div>
        )}

        {step === 'SUCCESS' && (
          <div className="p-12 flex flex-col items-center justify-center text-center space-y-8 h-[400px] animate-fade-in">
            <div className="w-24 h-24 bg-emerald-500 rounded-[2rem] flex items-center justify-center shadow-2xl shadow-emerald-500/30 animate-bounce">
              <CheckCircle2 size={48} className="text-white" />
            </div>
            <div className="space-y-2">
              <h3 className="text-3xl font-black text-white uppercase tracking-tighter">Vault Credited!</h3>
              <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest">Airtel Money Deposit Successful</p>
            </div>
            <div className="bg-slate-950 px-8 py-4 rounded-2xl border border-emerald-500/20 text-3xl font-black text-emerald-500">
              +{formatAmount(Number(amount))}
            </div>
            <button 
              onClick={() => setStep('SELECTION')}
              className="text-brand-primary text-[10px] font-black uppercase tracking-widest hover:bg-brand-primary/10 px-6 py-2 rounded-full transition-all"
            >
              Back to Wallet
            </button>
          </div>
        )}
      </div>

      {/* Transaction History */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="text-white font-black text-sm uppercase tracking-widest flex items-center gap-2">
            <History size={16} className="text-brand-primary" /> Wallet History
          </h3>
        </div>
        <div className="space-y-3">
          {user.transactions.filter(t => t.type === 'DEPOSIT' || t.type === 'WITHDRAW').slice(0, 5).map((tx) => (
            <div key={tx.id} className="bg-slate-900 p-4 rounded-2xl flex justify-between items-center border border-slate-800">
              <div className="flex items-center gap-4">
                <div className={`p-2 rounded-xl ${tx.type === 'DEPOSIT' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-rose-500/10 text-rose-500'}`}>
                  {tx.type === 'DEPOSIT' ? <ArrowDownLeft size={18} /> : <ArrowUpRight size={18} />}
                </div>
                <div>
                  <p className="text-white font-bold text-xs uppercase tracking-tight">{tx.details}</p>
                  <p className="text-[9px] text-slate-500 font-black uppercase tracking-widest mt-0.5">{new Date(tx.date).toLocaleDateString()}</p>
                </div>
              </div>
              <div className={`font-black text-xs tabular-nums ${tx.type === 'DEPOSIT' ? 'text-emerald-500' : 'text-rose-500'}`}>
                {tx.type === 'DEPOSIT' ? '+' : '-'} {formatAmount(tx.amount)}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Wallet;
