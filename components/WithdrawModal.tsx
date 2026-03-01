
import React, { useState, useEffect } from 'react';
import { X, ArrowUpRight, CheckCircle, ShieldCheck, Smartphone, Loader2, Send, CreditCard, Wallet, Globe, Zap, AlertCircle, ChevronDown, Check, BadgeCheck, ShieldAlert, Lock, ArrowLeft } from 'lucide-react';
import { NetworkProvider, Currency } from '../types';

interface WithdrawModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (amount: number, details: string) => void;
  formatAmount: (amount: number) => string;
  currency: Currency;
  userBalance: number;
  userNetwork?: NetworkProvider;
  userPhone?: string;
}

type PayoutMethod = 'MOBILE' | 'CARD' | 'PAYPAL' | 'CRYPTO';
type ModalStatus = 'INPUT' | 'PIN_ENTRY' | 'PROCESSING' | 'SUCCESS';

const WithdrawModal: React.FC<WithdrawModalProps> = ({ 
  isOpen, 
  onClose, 
  onConfirm, 
  formatAmount, 
  currency, 
  userBalance,
  userNetwork = 'AIRTEL',
  userPhone = ''
}) => {
  const [amount, setAmount] = useState<string>('');
  const [method, setMethod] = useState<PayoutMethod>('MOBILE');
  const [selectedNetwork, setSelectedNetwork] = useState<NetworkProvider>(userNetwork);
  const [status, setStatus] = useState<ModalStatus>('INPUT');
  const [pinValue, setPinValue] = useState('');
  
  // Specific Form States
  const [phone, setPhone] = useState<string>(userPhone);
  const [cardDetails, setCardDetails] = useState({ number: '', expiry: '', cvv: '', name: '' });
  const [paypalEmail, setPaypalEmail] = useState('');
  const [cryptoDetails, setCryptoDetails] = useState({ address: '', network: 'TRC20' });

  useEffect(() => {
    if (isOpen) {
      setStatus('INPUT');
      setAmount('');
      setPinValue('');
      setSelectedNetwork(userNetwork);
      setPhone(userPhone);
    }
  }, [isOpen, userNetwork, userPhone]);

  if (!isOpen) return null;

  const validateUgandaPhone = (num: string) => {
    const ugRegex = /^(?:\+256|256|0)?(7(?:[012456789])\d{7})$/;
    return ugRegex.test(num.replace(/\s/g, ''));
  };

  const isFormValid = () => {
    const numAmount = Number(amount);
    if (!amount || numAmount <= 0 || numAmount > userBalance) return false;

    switch (method) {
      case 'MOBILE': return validateUgandaPhone(phone);
      case 'CARD': return cardDetails.number.length >= 16 && cardDetails.expiry.length >= 4 && cardDetails.cvv.length >= 3;
      case 'PAYPAL': return paypalEmail.includes('@') && paypalEmail.includes('.');
      case 'CRYPTO': return cryptoDetails.address.length >= 20;
      default: return false;
    }
  };

  const getPayoutDetailsString = () => {
    switch (method) {
      case 'MOBILE': return `Mobile Money: ${phone} (${selectedNetwork})`;
      case 'CARD': return `Card: **** **** **** ${cardDetails.number.slice(-4)}`;
      case 'PAYPAL': return `PayPal: ${paypalEmail}`;
      case 'CRYPTO': return `Crypto (${cryptoDetails.network}): ${cryptoDetails.address.slice(0, 6)}...`;
      default: return 'Standard Settlement';
    }
  };

  const initiateWithdraw = () => {
    if (!isFormValid()) return;
    setStatus('PIN_ENTRY');
  };

  const handlePinSubmit = () => {
    if (pinValue.length < 4) return;
    setStatus('PROCESSING');
    
    setTimeout(() => {
      onConfirm(Number(amount), getPayoutDetailsString());
      setStatus('SUCCESS');
      
      setTimeout(() => {
        onClose();
        setStatus('INPUT');
        setAmount('');
      }, 3000);
    }, 2500);
  };

  const addPinDigit = (digit: string) => {
    if (pinValue.length < 4) setPinValue(prev => prev + digit);
  };

  const deletePinDigit = () => {
    setPinValue(prev => prev.slice(0, -1));
  };

  return (
    <div className="fixed inset-0 bg-black/95 flex items-center justify-center z-[60] p-4 backdrop-blur-md">
      <div className="bg-slate-900 rounded-[3rem] w-full max-w-md border border-slate-800 overflow-hidden shadow-2xl relative transition-all duration-500">
        
        {status !== 'PROCESSING' && (
            <button 
                onClick={onClose} 
                className="absolute top-8 right-8 text-slate-500 hover:text-white z-10 p-2 bg-slate-800 rounded-2xl transition-all active:scale-90"
            >
                <X size={20} />
            </button>
        )}

        {status === 'INPUT' && (
            <div className="p-8 md:p-10 animate-fade-in space-y-6">
                <div className="text-center">
                    <div className="w-16 h-16 bg-brand-primary/10 text-brand-primary border border-brand-primary/20 rounded-3xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-brand-primary/5">
                        <Globe size={32} />
                    </div>
                    <h2 className="text-3xl font-black text-white uppercase tracking-tighter leading-none">Global Payout</h2>
                    <p className="text-slate-500 text-[10px] font-bold uppercase tracking-[0.2em] mt-2">Verified Liquidity Settlement</p>
                </div>

                <div className="flex gap-2 bg-slate-950 p-1.5 rounded-2xl border border-slate-800 shadow-inner">
                    {[
                        { id: 'MOBILE', icon: Smartphone, label: 'Mobile' },
                        { id: 'CARD', icon: CreditCard, label: 'Card' },
                        { id: 'PAYPAL', icon: Wallet, label: 'PayPal' },
                        { id: 'CRYPTO', icon: Zap, label: 'Crypto' }
                    ].map((m) => (
                        <button
                            key={m.id}
                            onClick={() => setMethod(m.id as PayoutMethod)}
                            className={`flex-1 py-3 rounded-xl flex flex-col items-center justify-center gap-1.5 transition-all ${method === m.id ? 'bg-brand-primary text-slate-950 shadow-lg scale-105' : 'text-slate-500 hover:text-slate-400'}`}
                        >
                            <m.icon size={18} />
                            <span className="text-[8px] font-black uppercase tracking-widest">{m.label}</span>
                        </button>
                    ))}
                </div>

                <div className="space-y-6">
                    <div className="space-y-2">
                        <div className="flex justify-between items-center px-1">
                            <label className="text-slate-500 text-[10px] font-black uppercase tracking-widest">Withdraw Amount</label>
                            <span className="text-[10px] text-slate-400 font-bold uppercase">Balance: {formatAmount(userBalance)}</span>
                        </div>
                        <div className="relative">
                            <input
                                type="number"
                                value={amount}
                                onChange={(e) => setAmount(e.target.value)}
                                placeholder="0"
                                className={`w-full bg-slate-800 border-2 rounded-[2rem] px-8 py-6 text-white font-black text-3xl outline-none focus:border-brand-primary transition-all shadow-inner ${Number(amount) > userBalance ? 'border-rose-500' : 'border-slate-700'}`}
                            />
                            <button 
                                onClick={() => setAmount(String(userBalance))}
                                className="absolute right-6 top-1/2 -translate-y-1/2 text-[10px] font-black text-brand-primary uppercase hover:bg-brand-primary/10 px-3 py-1.5 rounded-lg border border-brand-primary/20"
                            >
                                MAX
                            </button>
                        </div>
                        {Number(amount) > userBalance && (
                          <p className="text-[10px] text-rose-500 font-bold px-4 flex items-center gap-1">
                            <AlertCircle size={10} /> Insufficient Balance
                          </p>
                        )}
                    </div>

                    <div className="bg-slate-950/40 p-6 rounded-[2rem] border border-white/5 space-y-4">
                        <p className="text-[9px] text-slate-500 font-black uppercase tracking-widest flex items-center gap-2 mb-2">
                             Destination Details <ArrowUpRight size={10} className="text-brand-primary" />
                        </p>

                        {method === 'MOBILE' && (
                            <div className="space-y-4">
                                <div className="grid grid-cols-2 gap-2 bg-slate-900 p-1 rounded-xl border border-white/5">
                                    <button 
                                      onClick={() => setSelectedNetwork('AIRTEL')}
                                      className={`py-2 rounded-lg flex items-center justify-center gap-2 transition-all ${selectedNetwork === 'AIRTEL' ? 'bg-red-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-400'}`}
                                    >
                                      <div className={`w-2 h-2 rounded-full ${selectedNetwork === 'AIRTEL' ? 'bg-white animate-pulse' : 'bg-red-600'}`}></div>
                                      <span className="text-[9px] font-black uppercase tracking-widest">Airtel</span>
                                    </button>
                                    <button 
                                      onClick={() => setSelectedNetwork('MTN')}
                                      className={`py-2 rounded-lg flex items-center justify-center gap-2 transition-all ${selectedNetwork === 'MTN' ? 'bg-yellow-400 text-slate-950 shadow-lg' : 'text-slate-500 hover:text-slate-400'}`}
                                    >
                                      <div className={`w-2 h-2 rounded-full ${selectedNetwork === 'MTN' ? 'bg-slate-950 animate-pulse' : 'bg-yellow-400'}`}></div>
                                      <span className="text-[9px] font-black uppercase tracking-widest">MTN MoMo</span>
                                    </button>
                                </div>
                                <div className="relative">
                                    <Smartphone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600" size={16} />
                                    <input 
                                        type="tel"
                                        value={phone}
                                        onChange={(e) => setPhone(e.target.value)}
                                        placeholder="07... or 256..."
                                        className={`w-full bg-slate-900 border rounded-xl pl-12 pr-4 py-4 text-sm text-white font-bold focus:border-brand-primary transition-all ${phone && !validateUgandaPhone(phone) ? 'border-rose-500' : 'border-slate-800'}`}
                                    />
                                </div>
                            </div>
                        )}

                        {method === 'CARD' && (
                            <div className="space-y-3">
                                <div className="relative">
                                    <CreditCard className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600" size={16} />
                                    <input 
                                        type="text"
                                        placeholder="Card Number"
                                        maxLength={16}
                                        value={cardDetails.number}
                                        onChange={(e) => setCardDetails({...cardDetails, number: e.target.value.replace(/\D/g, '')})}
                                        className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-12 pr-4 py-4 text-sm text-white font-bold focus:border-brand-primary transition-all"
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    <input 
                                        placeholder="MM/YY"
                                        maxLength={5}
                                        className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-4 text-sm text-white font-bold focus:border-brand-primary transition-all"
                                        onChange={(e) => setCardDetails({...cardDetails, expiry: e.target.value})}
                                    />
                                    <input 
                                        placeholder="CVV"
                                        maxLength={3}
                                        className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-4 text-sm text-white font-bold focus:border-brand-primary transition-all"
                                        onChange={(e) => setCardDetails({...cardDetails, cvv: e.target.value.replace(/\D/g, '')})}
                                    />
                                </div>
                            </div>
                        )}

                        {method === 'PAYPAL' && (
                            <div className="relative">
                                <Wallet className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600" size={16} />
                                <input 
                                    type="email"
                                    value={paypalEmail}
                                    onChange={(e) => setPaypalEmail(e.target.value)}
                                    placeholder="PayPal Email Address"
                                    className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-12 pr-4 py-4 text-sm text-white font-bold focus:border-brand-primary transition-all"
                                />
                            </div>
                        )}

                        {method === 'CRYPTO' && (
                            <div className="space-y-3">
                                <div className="relative">
                                    <Zap className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600" size={16} />
                                    <input 
                                        type="text"
                                        value={cryptoDetails.address}
                                        onChange={(e) => setCryptoDetails({...cryptoDetails, address: e.target.value})}
                                        placeholder="USDT Wallet Address"
                                        className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-12 pr-4 py-4 text-sm text-white font-bold focus:border-brand-primary transition-all"
                                    />
                                </div>
                                <div className="flex gap-2">
                                    {['TRC20', 'ERC20', 'BEP20'].map(net => (
                                        <button
                                            key={net}
                                            onClick={() => setCryptoDetails({...cryptoDetails, network: net})}
                                            className={`flex-1 py-2 rounded-lg text-[9px] font-black transition-all border ${cryptoDetails.network === net ? 'bg-brand-primary/10 border-brand-primary text-brand-primary' : 'bg-slate-900 border-slate-800 text-slate-500'}`}
                                        >
                                            {net}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="flex items-center gap-3 p-4 bg-emerald-500/5 rounded-2xl border border-emerald-500/10">
                        <div className="p-1.5 bg-emerald-500/10 rounded-lg">
                            <ShieldCheck className="text-emerald-500" size={16} />
                        </div>
                        <div className="text-[10px] text-slate-400 leading-tight uppercase font-bold tracking-tighter">
                            Secured by <span className="text-brand-primary font-black">EK GLOBAL CLEARING GATEWAY</span>
                        </div>
                    </div>

                    <button
                        onClick={initiateWithdraw}
                        disabled={!isFormValid()}
                        className="w-full py-6 rounded-2xl font-black text-xl shadow-3xl transition-all active:scale-95 flex items-center justify-center gap-3 bg-brand-primary text-slate-950 hover:bg-white disabled:opacity-30 disabled:grayscale"
                    >
                        <Send size={22} />
                        SETTLE GLOBALLY
                    </button>
                </div>
            </div>
        )}

        {status === 'PIN_ENTRY' && (
            <div className="p-8 md:p-10 animate-fade-in space-y-6">
                <button onClick={() => setStatus('INPUT')} className="flex items-center gap-2 text-slate-500 hover:text-white transition-colors text-xs font-black uppercase tracking-widest">
                    <ArrowLeft size={16} /> Back
                </button>

                <div className="text-center">
                    <div className="w-16 h-16 bg-emerald-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-emerald-500/20">
                        <Lock size={28} className="text-emerald-500" />
                    </div>
                    <h2 className="text-xl font-black text-white uppercase tracking-tighter">Authorize Payout</h2>
                    <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em] mt-1">Enter your Mobile Money PIN</p>
                </div>

                <div className="bg-slate-950/80 p-5 rounded-[2rem] border border-white/5 space-y-4 shadow-2xl">
                    <div className="flex justify-between items-center px-2">
                        <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Settlement</span>
                        <span className="text-[9px] font-black text-rose-500 uppercase font-mono">-{formatAmount(Number(amount))}</span>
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
            </div>
        )}

        {status === 'PROCESSING' && (
            <div className="p-12 flex flex-col items-center justify-center min-h-[500px] text-center animate-fade-in bg-slate-950/20">
                <div className="relative mb-12">
                    <div className="w-24 h-24 border-4 border-brand-primary/20 border-t-brand-primary rounded-full animate-spin"></div>
                    <div className="absolute inset-0 flex items-center justify-center">
                        <Globe size={32} className="text-white animate-pulse" />
                    </div>
                </div>
                <h3 className="text-3xl font-black text-white uppercase tracking-tighter mb-4">Liquidity Routing</h3>
                <p className="text-slate-500 text-xs font-bold uppercase tracking-[0.2em] leading-relaxed max-w-[280px]">
                    Sourcing network liquidity for <span className="text-white">{formatAmount(Number(amount))}</span> settlement via {method}...
                </p>
                <div className="w-full max-w-xs h-1.5 bg-slate-800 rounded-full mt-12 overflow-hidden relative">
                    <div className="absolute inset-y-0 bg-brand-primary animate-progress-slide" style={{ width: '40%' }}></div>
                </div>
            </div>
        )}

        {status === 'SUCCESS' && (
            <div className="p-12 flex flex-col items-center justify-center min-h-[500px] text-center animate-fade-in relative overflow-hidden">
                <div className="absolute inset-0 bg-emerald-500/5 animate-pulse pointer-events-none"></div>
                <div className="w-28 h-28 bg-emerald-500 rounded-[2.5rem] flex items-center justify-center mb-10 shadow-[0_20px_50px_rgba(16,185,129,0.3)] animate-bounce relative z-10">
                    <Check size={56} className="text-white" strokeWidth={3} />
                </div>
                <h3 className="text-4xl font-black text-white mb-2 tracking-tighter uppercase relative z-10">Transfer Dispatched</h3>
                <p className="text-slate-500 font-bold uppercase text-[10px] mb-10 tracking-[0.3em] px-10 relative z-10">
                    Routing to {method} terminal {getPayoutDetailsString().split(': ')[1].slice(0, 8)}...
                </p>
                <div className="bg-slate-950 px-12 py-6 rounded-[2.5rem] font-black text-rose-500 border border-rose-500/20 text-3xl shadow-2xl tabular-nums relative z-10 scale-105">
                    -{formatAmount(Number(amount))}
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

export default WithdrawModal;
