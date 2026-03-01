
import React, { useState, useEffect } from 'react';
import Logo from '../components/Logo';
import { 
  User, 
  Lock, 
  Phone, 
  Globe, 
  Smartphone, 
  CheckCircle2, 
  ShieldCheck, 
  Loader2, 
  ArrowLeft, 
  MessageSquare, 
  ShieldAlert,
  Fingerprint,
  TrendingUp,
  Trophy,
  Gamepad2,
  Zap,
  ArrowRight,
  Shield,
  BarChart3,
  Users,
  Star,
  Play
} from 'lucide-react';
import { UserState, NetworkProvider } from '../types';

interface AuthProps {
  onAuthSuccess: (userData: Partial<UserState>) => void;
}

interface SavedUser {
  username: string;
  password: string;
  firstName: string;
  lastName: string;
  phone: string;
  country: string;
  device: string;
  network: NetworkProvider;
  userData: UserState;
}

type AuthPageMode = 'LANDING' | 'LOGIN' | 'SIGNUP' | 'OTP';

const Auth: React.FC<AuthProps> = ({ onAuthSuccess }) => {
  const [pageMode, setPageMode] = useState<AuthPageMode>('LANDING');
  const [isSuccess, setIsSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // OTP States
  const [otpValue, setOtpValue] = useState('');
  const [resendTimer, setResendTimer] = useState(30);
  const [pendingAuthType, setPendingAuthType] = useState<'LOGIN' | 'SIGNUP' | null>(null);
  const [tempUserData, setTempUserData] = useState<SavedUser | null>(null);

  // Form States
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [createPass, setCreatePass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [phone, setPhone] = useState('');
  const [country, setCountry] = useState('Uganda');
  const [network, setNetwork] = useState<NetworkProvider>('AIRTEL');

  useEffect(() => {
    let interval: number;
    if (pageMode === 'OTP' && resendTimer > 0) {
      interval = window.setInterval(() => {
        setResendTimer(prev => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [pageMode, resendTimer]);

  const getSavedUsers = (): SavedUser[] => {
    const data = localStorage.getItem('ek_users_db');
    return data ? JSON.parse(data) : [];
  };

  const dispatchOtp = (targetPhone: string, type: 'LOGIN' | 'SIGNUP') => {
    // HARDCODED OTPS AS REQUESTED
    const code = type === 'SIGNUP' ? '170908' : '075426';
    console.log(`[WhatsApp Gateway] Sending to ${targetPhone}: Your EK World code is ${code}`);
    alert(`[WhatsApp Simulation]\nTo: ${targetPhone}\nMessage: Your EK WORLD security code is: ${code}`);
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) return alert("Please enter all fields");
    setIsSubmitting(true);
    const users = getSavedUsers();
    const foundUser = users.find(u => u.username === username && u.password === password);
    
    setTimeout(() => {
        setIsSubmitting(false);
        if (foundUser) {
            setTempUserData(foundUser);
            setPendingAuthType('LOGIN');
            setPageMode('OTP');
            setResendTimer(30);
            dispatchOtp(foundUser.phone, 'LOGIN');
        } else {
            alert("Invalid credentials. Please register your account on Ekworldcoin.com");
        }
    }, 800);
  };

  const handleSignupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName || !lastName || !createPass || !confirmPass || !phone) return alert("Please fill in all fields");
    if (createPass !== confirmPass) return alert("Passwords do not match");

    setIsSubmitting(true);
    const users = getSavedUsers();
    if (users.some(u => u.username === firstName)) {
        setIsSubmitting(false);
        return alert("Username already exists.");
    }

    const newUser: SavedUser = {
      username: firstName,
      password: createPass,
      firstName,
      lastName,
      phone,
      country,
      device: 'Web/Mobile',
      network,
      userData: {
        balance: 0,
        username: firstName,
        phone,
        transactions: [],
        joinDate: new Date().toISOString(),
        network
      }
    };

    setTimeout(() => {
        setTempUserData(newUser);
        setPendingAuthType('SIGNUP');
        setIsSubmitting(false);
        setPageMode('OTP');
        setResendTimer(30);
        dispatchOtp(phone, 'SIGNUP');
    }, 1200);
  };

  const handleOtpVerify = (e: React.FormEvent) => {
    e.preventDefault();
    const requiredOtp = pendingAuthType === 'SIGNUP' ? '170908' : '075426';
    
    if (otpValue !== requiredOtp) {
        alert("Invalid OTP code. Please check your WhatsApp simulation message.");
        return;
    }
    
    setIsSubmitting(true);
    setTimeout(() => {
        if (tempUserData) {
            if (pendingAuthType === 'SIGNUP') {
                const users = getSavedUsers();
                localStorage.setItem('ek_users_db', JSON.stringify([...users, tempUserData]));
            }
            setIsSubmitting(false);
            setIsSuccess(true);
            setTimeout(() => onAuthSuccess(tempUserData.userData), 1500);
        }
    }, 1200);
  };

  if (isSuccess) {
    return (
      <div className="min-h-screen bg-[#0f172a] flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-[3rem] p-12 text-center animate-fade-in shadow-2xl">
          <div className="w-24 h-24 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto mb-8 border border-emerald-500/20">
            <CheckCircle2 size={48} className="text-emerald-500" />
          </div>
          <h2 className="text-3xl font-black text-white mb-2 uppercase tracking-tighter">Identity Verified</h2>
          <p className="text-slate-500 font-bold uppercase text-[10px] tracking-[0.3em] mb-10">Syncing to Global Node...</p>
          <div className="flex items-center justify-center gap-3 text-brand-primary">
            <Loader2 className="animate-spin" size={20} />
            <span className="text-sm font-black uppercase tracking-widest">Entering Dashboard</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0f172a] text-white selection:bg-brand-primary/30 selection:text-white">
      {/* Dynamic Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_0%,_#1e293b_0%,_#0f172a_70%)] opacity-40"></div>
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 brightness-50"></div>
        <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-brand-primary/10 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-blue-600/10 rounded-full blur-[120px]"></div>
      </div>

      <nav className="fixed top-0 left-0 right-0 z-50 p-6 flex justify-between items-center backdrop-blur-xl border-b border-white/5">
        <Logo className="h-10" />
        <div className="flex gap-4">
          <button onClick={() => setPageMode('LOGIN')} className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 hover:text-brand-primary transition-colors">Login</button>
          <button onClick={() => setPageMode('SIGNUP')} className="bg-brand-primary text-slate-950 px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] shadow-lg shadow-brand-primary/20 hover:bg-white transition-all">Join Now</button>
        </div>
      </nav>

      {pageMode === 'LANDING' && (
        <div className="relative z-10 pt-32 pb-24 px-6 max-w-6xl mx-auto">
          {/* Hero Section */}
          <section className="text-center mb-24 animate-fade-in">
            <div className="inline-flex items-center gap-2 bg-slate-900/50 px-4 py-2 rounded-full border border-white/5 mb-8 shadow-inner">
                <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Ekworldcoin.com Node Active</span>
            </div>
            <h1 className="text-6xl md:text-8xl font-black mb-8 leading-[0.85] tracking-tighter uppercase" style={{ fontFamily: 'Impact, sans-serif' }}>
              THE FUTURE OF <br/>
              <span className="text-brand-primary text-glow">GLOBAL WEALTH</span>
            </h1>
            <p className="text-slate-400 text-lg md:text-xl font-medium max-w-2xl mx-auto mb-12 leading-relaxed">
              One platform. Unlimited possibilities. Trade global markets, play the world's best casino games, and earn daily rewards.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
                <button onClick={() => setPageMode('SIGNUP')} className="w-full sm:w-auto bg-brand-primary text-slate-950 px-12 py-5 rounded-2xl font-black text-sm uppercase tracking-widest shadow-2xl shadow-brand-primary/20 hover:scale-105 hover:bg-white transition-all flex items-center justify-center gap-3">
                    Start Earning Now <ArrowRight size={20} />
                </button>
                <button onClick={() => setPageMode('LOGIN')} className="w-full sm:w-auto bg-slate-900 border border-slate-800 text-white px-12 py-5 rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-slate-800 transition-all">
                    Access Portal
                </button>
            </div>
          </section>

          {/* Features Grid */}
          <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-24">
            {[
                { title: 'Market Trading', desc: 'Trade EK/USD and global crypto with AI signals.', icon: BarChart3, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
                { title: 'Casino Elite', desc: 'Experience Aviator, Roulette, and Blackjack Pro.', icon: Gamepad2, color: 'text-red-500', bg: 'bg-red-500/10' },
                { title: 'Sports Pulse', desc: 'Predict outcomes on major global tournaments.', icon: Trophy, color: 'text-brand-primary', bg: 'bg-brand-primary/10' },
                { title: 'P2P Exchange', desc: 'Secure mobile money escrow settlements.', icon: Users, color: 'text-blue-500', bg: 'bg-blue-500/10' }
            ].map((feature, i) => (
                <div key={i} className="bg-slate-900/40 p-8 rounded-[2.5rem] border border-white/5 hover:border-white/10 transition-all group shadow-xl">
                    <div className={`w-14 h-14 rounded-2xl ${feature.bg} ${feature.color} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                        <feature.icon size={28} />
                    </div>
                    <h3 className="text-white font-black text-lg uppercase tracking-tight mb-2">{feature.title}</h3>
                    <p className="text-slate-500 text-sm font-medium leading-relaxed">{feature.desc}</p>
                </div>
            ))}
          </section>

          {/* Social Proof & Trust Bar */}
          <section className="bg-slate-900/60 rounded-[3rem] p-8 md:p-12 border border-white/5 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none">
                <Shield size={180} />
            </div>
            <div className="flex flex-col lg:flex-row items-center gap-12 relative z-10 text-center lg:text-left">
                <div className="flex-1 space-y-6">
                    <div className="inline-flex items-center gap-2 bg-emerald-500/10 px-4 py-1.5 rounded-full border border-emerald-500/20">
                        <ShieldCheck size={16} className="text-emerald-500" />
                        <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">Bank-Grade Security</span>
                    </div>
                    <h2 className="text-4xl font-black text-white uppercase tracking-tighter leading-none">TRUSTED BY OVER <span className="text-brand-primary">50,000+</span> CITIZENS</h2>
                    <p className="text-slate-400 text-sm font-medium leading-relaxed max-w-lg">
                        Ekworldcoin.com uses multi-layer encryption and certified Spribe gaming engines to ensure every trade and game is 100% fair and secure.
                    </p>
                    <div className="flex flex-wrap justify-center lg:justify-start gap-8 opacity-40 grayscale">
                        <img src="https://upload.wikimedia.org/wikipedia/commons/e/ea/Airtel_logo.svg" className="h-6" alt="Airtel" />
                        <img src="https://upload.wikimedia.org/wikipedia/commons/9/93/MTN_Logo.svg" className="h-6" alt="MTN" />
                        <img src="https://upload.wikimedia.org/wikipedia/commons/b/b5/PayPal.svg" className="h-6" alt="PayPal" />
                        <img src="https://upload.wikimedia.org/wikipedia/commons/5/5e/Visa_Inc._logo.svg" className="h-6" alt="Visa" />
                    </div>
                </div>
                <div className="w-full lg:w-1/3 grid grid-cols-2 gap-4">
                    <div className="bg-slate-950/60 p-6 rounded-3xl border border-white/5 text-center">
                        <p className="text-2xl font-black text-white mb-1">99.9%</p>
                        <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Uptime Rate</p>
                    </div>
                    <div className="bg-slate-950/60 p-6 rounded-3xl border border-white/5 text-center">
                        <p className="text-2xl font-black text-brand-primary mb-1">SEC</p>
                        <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Certified</p>
                    </div>
                    <div className="bg-slate-950/60 p-6 rounded-3xl border border-white/5 text-center">
                        <p className="text-2xl font-black text-white mb-1">24/7</p>
                        <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Active Support</p>
                    </div>
                    <div className="bg-slate-950/60 p-6 rounded-3xl border border-white/5 text-center">
                        <p className="text-2xl font-black text-brand-primary mb-1">5s</p>
                        <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Payout speed</p>
                    </div>
                </div>
            </div>
          </section>
        </div>
      )}

      {/* Auth Modals */}
      {(pageMode === 'LOGIN' || pageMode === 'SIGNUP' || pageMode === 'OTP') && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/90 backdrop-blur-xl animate-fade-in">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-[3rem] p-8 md:p-10 shadow-[0_0_100px_rgba(0,0,0,0.5)] relative overflow-hidden">
            <button onClick={() => setPageMode('LANDING')} className="absolute top-8 right-8 text-slate-500 hover:text-white transition-all active:scale-90 p-2 bg-slate-800 rounded-xl">
              <ArrowLeft size={20} />
            </button>

            {pageMode === 'LOGIN' && (
                <div className="animate-fade-in space-y-6">
                    <div className="text-center">
                        <div className="w-16 h-16 bg-brand-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-6 border border-brand-primary/20">
                            <Globe size={32} className="text-brand-primary" />
                        </div>
                        <h2 className="text-3xl font-black text-white uppercase tracking-tighter">Login Portal</h2>
                        <p className="text-slate-500 text-[10px] font-bold uppercase tracking-[0.2em] mt-2">Access your global assets</p>
                    </div>
                    <form onSubmit={handleLoginSubmit} className="space-y-4">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Identity Username</label>
                            <input type="text" value={username} onChange={e => setUsername(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-2xl py-4 px-6 text-white focus:outline-none focus:border-brand-primary transition-all shadow-inner" placeholder="Enter ID" />
                        </div>
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Encrypted Password</label>
                            <input type="password" value={password} onChange={e => setPassword(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-2xl py-4 px-6 text-white focus:outline-none focus:border-brand-primary transition-all shadow-inner" placeholder="••••••••" />
                        </div>
                        <button type="submit" disabled={isSubmitting} className="w-full bg-brand-primary text-slate-950 font-black py-5 rounded-2xl text-lg hover:bg-white transition-all shadow-xl active:scale-95 flex items-center justify-center gap-3">
                            {isSubmitting ? <Loader2 size={24} className="animate-spin" /> : <>Authorize Session <ArrowRight size={20} /></>}
                        </button>
                    </form>
                    <p className="text-center text-slate-500 text-[10px] font-black uppercase tracking-widest">
                        New Citizen? <button onClick={() => setPageMode('SIGNUP')} className="text-brand-primary hover:underline">Register Here</button>
                    </p>
                </div>
            )}

            {pageMode === 'SIGNUP' && (
                <div className="animate-fade-in space-y-6">
                    <div className="text-center">
                        <h2 className="text-3xl font-black text-white uppercase tracking-tighter">Join the Web</h2>
                        <p className="text-slate-500 text-[10px] font-bold uppercase tracking-[0.2em] mt-2">Create your Ekworldcoin.com Identity</p>
                    </div>
                    <form onSubmit={handleSignupSubmit} className="space-y-3">
                        <div className="grid grid-cols-2 gap-3">
                            <input type="text" placeholder="First Name" value={firstName} onChange={e => setFirstName(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl py-3 px-4 text-white text-sm" />
                            <input type="text" placeholder="Last Name" value={lastName} onChange={e => setLastName(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl py-3 px-4 text-white text-sm" />
                        </div>
                        <input type="tel" placeholder="Airtel/MTN Phone Number" value={phone} onChange={e => setPhone(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl py-3 px-4 text-white text-sm" />
                        <select value={network} onChange={e => setNetwork(e.target.value as NetworkProvider)} className="w-full bg-slate-950 border border-slate-800 rounded-xl py-3 px-4 text-white text-sm">
                            <option value="AIRTEL">Airtel Money</option>
                            <option value="MTN">MTN MoMo</option>
                        </select>
                        <input type="password" placeholder="Create Password" value={createPass} onChange={e => setCreatePass(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl py-3 px-4 text-white text-sm" />
                        <input type="password" placeholder="Confirm Password" value={confirmPass} onChange={e => setConfirmPass(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl py-3 px-4 text-white text-sm" />
                        <button type="submit" disabled={isSubmitting} className="w-full bg-brand-primary text-slate-950 font-black py-4 rounded-2xl text-lg hover:bg-white transition-all shadow-xl mt-4 active:scale-95">
                            {isSubmitting ? <Loader2 size={24} className="animate-spin" /> : 'Create Account'}
                        </button>
                    </form>
                    <p className="text-center text-slate-500 text-[10px] font-black uppercase tracking-widest">
                        Registered? <button onClick={() => setPageMode('LOGIN')} className="text-brand-primary hover:underline">Log in</button>
                    </p>
                </div>
            )}

            {pageMode === 'OTP' && (
                <div className="animate-fade-in space-y-8">
                    <div className="text-center">
                        <div className="w-20 h-20 bg-brand-primary/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-brand-primary/20">
                            <Fingerprint size={32} className="text-brand-primary" />
                        </div>
                        <h2 className="text-2xl font-black text-white uppercase tracking-tighter">Security Pass</h2>
                        <p className="text-slate-500 text-xs mt-2">Enter code sent via WhatsApp to <span className="text-white font-black">{tempUserData?.phone}</span></p>
                    </div>
                    <form onSubmit={handleOtpVerify} className="space-y-6">
                        <input type="text" maxLength={6} autoFocus value={otpValue} onChange={e => setOtpValue(e.target.value.replace(/[^0-9]/g, ''))} className="w-full bg-slate-950 border border-slate-800 rounded-2xl py-6 text-center text-4xl font-black text-brand-primary tracking-[0.3em] focus:outline-none focus:border-brand-primary shadow-inner" placeholder="000000" />
                        <button type="submit" disabled={isSubmitting || otpValue.length < 6} className="w-full bg-brand-primary text-slate-950 font-black py-5 rounded-2xl text-lg hover:bg-white shadow-xl active:scale-95 disabled:opacity-50">
                            {isSubmitting ? <Loader2 className="animate-spin" size={24} /> : 'Verify Access'}
                        </button>
                    </form>
                    <div className="text-center">
                        <button onClick={() => dispatchOtp(tempUserData?.phone || '', pendingAuthType || 'LOGIN')} disabled={resendTimer > 0} className={`text-[10px] font-black uppercase tracking-[0.2em] transition-colors ${resendTimer > 0 ? 'text-slate-700' : 'text-slate-400 hover:text-white'}`}>
                            {resendTimer > 0 ? `Resend Code in ${resendTimer}s` : 'Request New OTP'}
                        </button>
                    </div>
                </div>
            )}
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/5 py-12 px-6 bg-slate-950/40">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
            <Logo className="h-10" />
            <div className="flex gap-8 text-[10px] font-black uppercase tracking-widest text-slate-500">
                <button className="hover:text-white transition-colors">Legal</button>
                <button className="hover:text-white transition-colors">Privacy</button>
                <button className="hover:text-white transition-colors">Security</button>
                <button className="hover:text-white transition-colors">Cookies</button>
            </div>
            <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest">© 2025 Ekworldcoin.com • Global Operations Hub</p>
        </div>
      </footer>
    </div>
  );
};

export default Auth;
