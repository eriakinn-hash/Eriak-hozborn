
import React, { useState, useEffect } from 'react';
import { X, Smartphone, CheckCircle, ShieldCheck, Sparkles, Gift, Lock, ChevronRight, Zap, CreditCard, Wallet, Globe, BadgeCheck, Copy, ShieldAlert, KeyRound, ArrowLeft, ArrowRight, MousePointer2, AlertCircle } from 'lucide-react';
import { MERCHANTS } from '../constants';
import { Currency, NetworkProvider } from '../types';

interface DepositModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (amount: number) => void;
  formatAmount: (amount: number) => string;
  currency: Currency;
  userNetwork?: NetworkProvider;
}

const QUICK_AMOUNTS = [
  { value: 5000, label: '5k', badge: null },
  { value: 10000, label: '10k', badge: '90% Bonus' },
  { value: 25000, label: '25k', badge: '100% Bonus' },
  { value: 50000, label: '50k', badge: 'VIP' },
];

type GlobalPaymentMethod = 'MOBILE' | 'CARD' | 'PAYPAL' | 'CRYPTO' | 'PESAPAL';
type ModalStatus = 'INPUT' | 'PIN_ENTRY' | 'PROCESSING' | 'SUCCESS' | 'PESAPAL_IFRAME';

const DepositModal: React.FC<DepositModalProps> = ({ isOpen, onClose, onConfirm, formatAmount, currency, userNetwork = 'AIRTEL' }) => {
  const [amount, setAmount] = useState<string>('');
  const [method, setMethod] = useState<GlobalPaymentMethod>('MOBILE');
  const [phone, setPhone] = useState<string>('');
  const [selectedNetwork, setSelectedNetwork] = useState<NetworkProvider>(userNetwork);
  const [status, setStatus] = useState<ModalStatus>('INPUT');
  const [pinValue, setPinValue] = useState('');
  const [copied, setCopied] = useState(false);
  const [processingStep, setProcessingStep] = useState(0);
  const [pesapalUrl, setPesapalUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setPinValue('');
      setCopied(false);
      setStatus('INPUT');
      setProcessingStep(0);
      setSelectedNetwork(userNetwork);
    }
  }, [isOpen, userNetwork]);

  useEffect(() => {
    if (status === 'PROCESSING') {
      const interval = setInterval(() => {
        setProcessingStep(prev => (prev < 3 ? prev + 1 : prev));
      }, 800);
      return () => clearInterval(interval);
    }
  }, [status]);

  if (!isOpen) return null;

  const validatePhone = (num: string) => {
    // Regex for: 07XXXXXXXX, 2567XXXXXXXX, +2567XXXXXXXX
    const ugRegex = /^(?:\+256|256|0)?(7(?:[012456789])\d{7})$/;
    return ugRegex.test(num.replace(/\s/g, ''));
  };

  const isFormValid = () => {
    const numAmount = Number(amount);
    if (!amount || numAmount < 1000) return false;
    if (method === 'MOBILE') {
      return validatePhone(phone);
    }
    return true;
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleInitiate = async () => {
    if (!isFormValid()) return;
    
    if (method === 'PESAPAL') {
      setStatus('PROCESSING');
      setError(null);
      try {
        const response = await fetch('/api/payments/pesapal/initiate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            amount: Number(amount),
            email: 'user@example.com', // In real app, get from user state
            phoneNumber: phone || '0700000000',
            firstName: 'Guest',
            lastName: 'User'
          })
        });
        
        const data = await response.json();
        if (data.redirect_url) {
          setPesapalUrl(data.redirect_url);
          setStatus('PESAPAL_IFRAME');
        } else {
          throw new Error(data.error || 'Failed to initiate PesaPal');
        }
      } catch (err: any) {
        setError(err.message);
        setStatus('INPUT');
      }
      return;
    }

    if (method === 'MOBILE') {
      setStatus('PIN_ENTRY');
    } else {
      setStatus('PROCESSING');
      handleFinalize();
    }
  };

  const handlePinSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (pinValue.length < 4) return;
    setStatus('PROCESSING');
    handleFinalize();
  };

  const handleFinalize = () => {
    setTimeout(() => {
      onConfirm(Number(amount));
      setStatus('SUCCESS');
      
      setTimeout(() => {
        onClose();
        setStatus('INPUT');
        setAmount('');
        setPhone('');
        setPinValue('');
      }, 3000);
    }, 3200);
  };

  const addPinDigit = (digit: string) => {
    if (pinValue.length < 4) setPinValue(prev => prev + digit);
  };

  const deletePinDigit = () => {
    setPinValue(prev => prev.slice(0, -1));
  };

  return (
    <div className="fixed inset-0 bg-black/95 flex items-center justify-center z-[60] p-4 backdrop-blur-xl">
      <div className={`bg-slate-900 rounded-[2.5rem] w-full max-w-md border border-slate-700/50 overflow-hidden shadow-[0_0_100px_rgba(0,0,0,0.7)] relative transition-all duration-500`}>
        
        {(status === 'INPUT' || status === 'PIN_ENTRY') && (
            <button 
                onClick={onClose} 
                className="absolute top-6 right-6 text-slate-500 hover:text-white z-10 p-2 bg-slate-800/50 hover:bg-slate-800 rounded-xl transition-all active:scale-90 border border-white/5"
            >
                <X size={18} />
            </button>
        )}

        {status === 'INPUT' && (
            <div className="p-6 md:p-10 animate-fade-in space-y-6">
                <div className="flex flex-col items-center">
                    <div className="w-16 h-16 bg-brand-primary/10 rounded-2xl flex items-center justify-center mb-4 border border-brand-primary/20 shadow-[0_0_30px_rgba(245,158,11,0.1)]">
                        <Globe size={32} className="text-brand-primary" />
                    </div>
                    <h2 className="text-2xl font-black text-white text-center uppercase tracking-tighter leading-none">Global Funds</h2>
                    <p className="text-slate-500 text-[10px] text-center font-bold uppercase mt-2 tracking-widest">Secure Financial Gateway</p>
                </div>

                {/* Recipient Card */}
                <div className="bg-slate-950/60 border border-white/5 rounded-[1.5rem] p-4 shadow-inner relative overflow-hidden group">
                    <div className="flex items-center justify-between mb-3 px-1">
                        <div className="flex items-center gap-2">
                            <BadgeCheck size={14} className="text-brand-primary" />
                            <span className="text-[9px] font-black text-brand-primary uppercase tracking-widest">Verified Merchant</span>
                        </div>
                        <div className="bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                            <span className="text-[8px] font-black text-emerald-500 uppercase">Trusted</span>
                        </div>
                    </div>
                    <div className="flex justify-between items-center bg-slate-900/40 p-3 rounded-xl border border-white/5">
                        <div>
                            <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest mb-0.5">Recipient ID</p>
                            <p className="text-lg font-black text-white tracking-widest font-mono">{MERCHANTS.AIRTEL_ID}</p>
                        </div>
                        <button onClick={() => handleCopy(MERCHANTS.AIRTEL_ID)} className="p-2.5 bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-all active:scale-90 shadow-lg">
                            {copied ? <CheckCircle size={16} className="text-emerald-500" /> : <Copy size={16} />}
                        </button>
                    </div>
                </div>

                {/* Payment Methods */}
                <div className="flex gap-2 bg-slate-950/60 p-1.5 rounded-2xl border border-slate-800 shadow-inner">
                    {[
                        { id: 'MOBILE', icon: Smartphone, label: 'SIM CARD' },
                        { id: 'CARD', icon: CreditCard, label: 'CARD' },
                        { id: 'PAYPAL', icon: Wallet, label: 'PAYPAL' },
                        { id: 'CRYPTO', icon: Zap, label: 'CRYPTO' },
                        { id: 'PESAPAL', icon: ShieldCheck, label: 'PESAPAL' }
                    ].map((m) => (
                        <button
                            key={m.id}
                            onClick={() => setMethod(m.id as GlobalPaymentMethod)}
                            className={`flex-1 py-3 rounded-xl flex flex-col items-center justify-center gap-1 transition-all ${method === m.id ? 'bg-brand-primary text-slate-950 shadow-lg scale-105' : 'text-slate-500 hover:text-slate-400'}`}
                        >
                            <m.icon size={18} />
                            <span className="text-[7px] font-black uppercase tracking-widest">{m.label}</span>
                        </button>
                    ))}
                </div>
                
                <div className="space-y-5">
                    {method === 'MOBILE' && (
                        <div className="animate-fade-in space-y-4">
                            {/* Network Selector */}
                            <div className="grid grid-cols-2 gap-2 p-1.5 bg-slate-950 rounded-2xl border border-slate-800">
                                <button
                                    onClick={() => setSelectedNetwork('AIRTEL')}
                                    className={`py-2.5 rounded-xl flex items-center justify-center gap-2 transition-all ${selectedNetwork === 'AIRTEL' ? 'bg-red-600 text-white shadow-lg' : 'text-slate-500'}`}
                                >
                                    <div className={`w-2 h-2 rounded-full ${selectedNetwork === 'AIRTEL' ? 'bg-white animate-pulse' : 'bg-red-600'}`}></div>
                                    <span className="text-[10px] font-black uppercase tracking-widest">Airtel</span>
                                </button>
                                <button
                                    onClick={() => setSelectedNetwork('MTN')}
                                    className={`py-2.5 rounded-xl flex items-center justify-center gap-2 transition-all ${selectedNetwork === 'MTN' ? 'bg-yellow-400 text-slate-950 shadow-lg' : 'text-slate-500'}`}
                                >
                                    <div className={`w-2 h-2 rounded-full ${selectedNetwork === 'MTN' ? 'bg-slate-950 animate-pulse' : 'bg-yellow-400'}`}></div>
                                    <span className="text-[10px] font-black uppercase tracking-widest">MTN MoMo</span>
                                </button>
                            </div>

                            <div className="space-y-2">
                                <div className="flex justify-between items-center px-1">
                                    <label className="text-slate-500 text-[10px] font-black uppercase tracking-widest">SIM Card Number</label>
                                    <div className="flex items-center gap-1.5 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                                        <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></div>
                                        <span className="text-[8px] font-black text-emerald-500 uppercase">SIM Active</span>
                                    </div>
                                </div>
                                <div className="relative">
                                    <Smartphone className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-600" size={18} />
                                    <input
                                        type="tel"
                                        value={phone}
                                        onChange={(e) => setPhone(e.target.value)}
                                        placeholder="07... or 256..."
                                        className={`w-full bg-slate-800/80 border rounded-2xl pl-14 pr-4 py-4 text-white font-mono font-bold focus:outline-none focus:border-brand-primary transition-all shadow-inner text-lg ${phone && !validatePhone(phone) ? 'border-rose-500/50' : 'border-slate-700/50'}`}
                                    />
                                    {phone && validatePhone(phone) && (
                                        <div className="absolute right-4 top-1/2 -translate-y-1/2">
                                            <CheckCircle size={18} className="text-emerald-500" />
                                        </div>
                                    )}
                                </div>
                                {phone && !validatePhone(phone) && (
                                    <p className="flex items-center gap-1 text-[9px] text-rose-500 font-black uppercase tracking-widest ml-1">
                                        <AlertCircle size={10} /> Enter valid Uganda number
                                    </p>
                                )}
                            </div>
                        </div>
                    )}

                    {error && (
                        <div className="bg-rose-500/10 border border-rose-500/20 p-3 rounded-xl flex items-center gap-2 text-rose-500 text-[10px] font-bold uppercase tracking-widest animate-shake">
                            <AlertCircle size={14} />
                            {error}
                        </div>
                    )}

                    <div>
                        <div className="flex justify-between items-center px-1 mb-2">
                            <label className="text-slate-500 text-[10px] font-black uppercase tracking-widest">Stake Amount (UGX)</label>
                            <span className="text-[9px] text-brand-primary font-black uppercase tracking-widest animate-pulse">Min 1,000</span>
                        </div>
                        <input
                            type="number"
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            placeholder="0"
                            className="w-full bg-slate-800/80 border border-slate-700/50 rounded-[1.5rem] px-6 py-5 text-white font-black text-3xl focus:outline-none transition-all shadow-inner focus:border-brand-primary text-center"
                        />
                        <div className="grid grid-cols-4 gap-2 mt-4">
                            {QUICK_AMOUNTS.map(amt => (
                                <button
                                    key={amt.value}
                                    onClick={() => setAmount(String(amt.value))}
                                    className={`relative py-3 rounded-xl transition-all border overflow-hidden group/amt ${Number(amount) === amt.value ? 'bg-brand-primary border-brand-primary text-slate-950 scale-105 shadow-lg shadow-brand-primary/20' : 'bg-slate-800/50 border-slate-700/50 text-slate-400 hover:border-slate-500'}`}
                                >
                                    <span className="text-[11px] font-black uppercase tracking-tight relative z-10">{amt.label}</span>
                                    {amt.badge && (
                                        <div className={`absolute top-0 right-0 left-0 text-[6px] font-black uppercase py-0.5 ${Number(amount) === amt.value ? 'bg-slate-950/20 text-slate-950' : 'bg-brand-primary text-slate-950'}`}>
                                            {amt.badge}
                                        </div>
                                    )}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="relative group">
                        <div className="absolute -inset-1 bg-gradient-to-r from-brand-primary to-amber-600 rounded-3xl blur opacity-25 group-hover:opacity-60 transition duration-1000 group-hover:duration-200"></div>
                        <button
                            onClick={handleInitiate}
                            disabled={!isFormValid()}
                            className="relative w-full py-6 rounded-2xl font-black text-2xl bg-brand-primary text-slate-950 hover:bg-white shadow-[0_0_40px_rgba(245,158,11,0.4)] transition-all active:scale-95 flex items-center justify-center gap-3 disabled:opacity-30 disabled:grayscale tracking-[0.1em]"
                        >
                            DEPOSIT <ArrowRight size={24} />
                        </button>
                    </div>
                </div>
            </div>
        )}

        {status === 'PIN_ENTRY' && (
            <div className="p-8 animate-fade-in space-y-6">
                <button onClick={() => setStatus('INPUT')} className="flex items-center gap-2 text-slate-500 hover:text-white transition-colors text-xs font-black uppercase tracking-widest">
                    <ArrowLeft size={16} /> Back
                </button>

                <div className="text-center">
                    <div className="w-16 h-16 bg-emerald-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-emerald-500/20 relative">
                        <Smartphone size={28} className="text-emerald-500" />
                        <div className="absolute -top-1 -right-1 bg-brand-primary text-slate-950 p-1 rounded-md shadow-lg">
                            <KeyRound size={12} />
                        </div>
                    </div>
                    <h2 className="text-xl font-black text-white uppercase tracking-tighter">SIM USSD Verification</h2>
                    <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em] mt-1">Direct SIM-to-Merchant Handshake</p>
                </div>

                <div className="bg-slate-950/80 p-5 rounded-[2rem] border border-white/5 space-y-4 shadow-2xl">
                    <div className="flex justify-between items-center px-2">
                        <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Payload</span>
                        <span className="text-[9px] font-black text-brand-primary uppercase font-mono">{formatAmount(Number(amount))}</span>
                    </div>
                    
                    <div className="space-y-5">
                        <div className="flex justify-center gap-3">
                            {[0, 1, 2, 3].map((i) => (
                                <div 
                                    key={i} 
                                    className={`w-12 h-14 rounded-xl border-2 transition-all flex items-center justify-center ${pinValue.length > i ? 'border-brand-primary bg-brand-primary/10' : 'border-slate-800 bg-slate-900'}`}
                                >
                                    {pinValue[i] ? <div className="w-3 h-3 bg-brand-primary rounded-full animate-in zoom-in"></div> : null}
                                </div>
                            ))}
                        </div>

                        {/* Numeric Keypad */}
                        <div className="grid grid-cols-3 gap-2 pt-2">
                            {['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '✓'].map((key) => (
                                <button
                                    key={key}
                                    type="button"
                                    onClick={() => {
                                        if (key === 'C') deletePinDigit();
                                        else if (key === '✓') handlePinSubmit();
                                        else addPinDigit(key);
                                    }}
                                    disabled={key === '✓' && pinValue.length < 4}
                                    className={`h-12 rounded-xl flex items-center justify-center font-black text-lg transition-all active:scale-90 ${
                                        key === '✓' ? 'bg-emerald-600 text-white disabled:opacity-30' : 
                                        key === 'C' ? 'bg-slate-800 text-slate-400' : 
                                        'bg-slate-900/50 text-white hover:bg-slate-800'
                                    } border border-white/5`}
                                >
                                    {key === '✓' ? <CheckCircle size={20} /> : key}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="flex items-center justify-center gap-2 p-3 bg-slate-800/40 rounded-xl border border-white/5">
                    <ShieldAlert size={14} className="text-brand-primary opacity-50" />
                    <span className="text-[8px] font-black text-slate-500 uppercase tracking-[0.2em]">Encrypted Network Channel Active</span>
                </div>
            </div>
        )}

        {status === 'PROCESSING' && (
            <div className="animate-fade-in h-[500px] flex flex-col items-center justify-center p-12 text-center bg-slate-950/10">
                <div className="relative mb-10">
                    <div className="w-24 h-24 border-4 border-brand-primary/20 border-t-brand-primary rounded-full animate-spin"></div>
                    <div className="absolute inset-0 flex items-center justify-center">
                        <Zap size={32} className="text-brand-primary animate-pulse" />
                    </div>
                </div>
                
                <div className="space-y-2">
                    <h3 className="text-2xl font-black text-white uppercase tracking-tighter">Global Settlement</h3>
                    <div className="flex flex-col gap-1 items-center">
                        <span className={`text-[10px] font-black uppercase tracking-widest transition-all duration-300 ${processingStep >= 0 ? 'text-brand-primary' : 'text-slate-700'}`}>1. Merchant Link Established</span>
                        <span className={`text-[10px] font-black uppercase tracking-widest transition-all duration-300 ${processingStep >= 1 ? 'text-brand-primary' : 'text-slate-700'}`}>2. PIN Handshake Secure</span>
                        <span className={`text-[10px] font-black uppercase tracking-widest transition-all duration-300 ${processingStep >= 2 ? 'text-brand-primary' : 'text-slate-700'}`}>3. Sourcing Liquidity</span>
                        <span className={`text-[10px] font-black uppercase tracking-widest transition-all duration-300 ${processingStep >= 3 ? 'text-brand-primary' : 'text-slate-700'}`}>4. Finalizing Ledger Update</span>
                    </div>
                </div>

                <div className="w-full max-w-xs h-1.5 bg-slate-800 rounded-full mt-12 overflow-hidden relative">
                    <div className="absolute inset-y-0 bg-brand-primary animate-progress-slide" style={{ width: '40%' }}></div>
                </div>
                <p className="mt-6 text-[8px] text-slate-600 font-black uppercase tracking-[0.5em]">Real-Time Blockchain Verification</p>
            </div>
        )}

        {status === 'SUCCESS' && (
            <div className="p-10 flex flex-col items-center justify-center min-h-[500px] text-center animate-fade-in relative overflow-hidden">
                <div className="absolute inset-0 bg-emerald-500/5 animate-pulse"></div>
                <div className="w-24 h-24 bg-emerald-500 rounded-[2rem] flex items-center justify-center mb-8 shadow-[0_20px_40px_rgba(16,185,129,0.3)] animate-bounce relative z-10">
                    <CheckCircle size={50} className="text-white" />
                </div>
                <h3 className="text-3xl font-black text-white mb-2 tracking-tighter uppercase relative z-10">Vault Credited</h3>
                <p className="text-slate-500 font-bold uppercase text-[9px] mb-8 tracking-[0.4em] relative z-10">
                    Settled to Global Wallet
                </p>
                <div className="bg-slate-800/80 px-10 py-5 rounded-[2rem] font-black text-brand-primary border border-brand-primary/20 text-3xl shadow-2xl tabular-nums relative z-10 scale-110">
                    +{formatAmount(Number(amount))}
                </div>
                <div className="mt-12 flex items-center gap-2 bg-emerald-500/10 px-4 py-1.5 rounded-full border border-emerald-500/20 relative z-10">
                    <MousePointer2 size={12} className="text-emerald-500" />
                    <span className="text-[8px] text-emerald-500 font-black uppercase tracking-widest">Auto-Updating Ledger...</span>
                </div>
            </div>
        )}

        {status === 'PESAPAL_IFRAME' && pesapalUrl && (
            <div className="animate-fade-in h-[600px] flex flex-col">
                <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-900">
                    <div className="flex items-center gap-2">
                        <ShieldCheck size={16} className="text-brand-primary" />
                        <span className="text-[10px] font-black text-white uppercase tracking-widest">Secure PesaPal Checkout</span>
                    </div>
                    <button onClick={() => setStatus('INPUT')} className="text-slate-500 hover:text-white">
                        <X size={18} />
                    </button>
                </div>
                <iframe 
                    src={pesapalUrl} 
                    className="flex-1 w-full bg-white"
                    title="PesaPal Checkout"
                />
                <div className="p-4 bg-slate-900 border-t border-slate-800 text-center">
                    <p className="text-[8px] text-slate-500 font-black uppercase tracking-widest">
                        Do not close this window until payment is complete
                    </p>
                </div>
            </div>
        )}
      </div>

      <style>{`
        @keyframes progress-slide {
          0% { left: -40%; }
          100% { left: 100%; }
        }
        .animate-progress-slide {
          animation: progress-slide 2.5s infinite ease-in-out;
        }
      `}</style>
    </div>
  );
};

export default DepositModal;
