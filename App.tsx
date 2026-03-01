
import React, { useState, useEffect, useCallback } from 'react';
import { AppView, UserState, Transaction, Currency } from './types';
import { MERCHANTS, INITIAL_BALANCE, CURRENCY_CONFIG } from './constants';
import Navigation from './components/Navigation';
import DepositModal from './components/DepositModal';
import WithdrawModal from './components/WithdrawModal';
import Dashboard from './views/Dashboard';
import Trading from './views/Trading';
import Earn from './views/Earn';
import Sports from './views/Sports';
import Casino from './views/Casino';
import Profile from './views/Profile';
import P2P from './views/P2P';
import Referrals from './views/Referrals';
import Support from './views/Support';
import Auth from './views/Auth';
import Wallet from './views/Wallet';
import Logo from './components/Logo';
import LiveTicker from './components/LiveTicker';
import { Plus } from 'lucide-react';

const App: React.FC = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    return localStorage.getItem('ek_is_logged_in') === 'true';
  });
  const [currentView, setCurrentView] = useState<AppView>(AppView.DASHBOARD);
  const [showDeposit, setShowDeposit] = useState(false);
  const [showWithdraw, setShowWithdraw] = useState(false);
  const [currency, setCurrency] = useState<Currency>(() => {
    const saved = localStorage.getItem('ek_currency');
    return (saved as Currency) || Currency.UGX;
  });
  
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // PWA Installation State
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstalled, setIsInstalled] = useState(false);

  useEffect(() => {
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    });

    window.addEventListener('appinstalled', () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    });

    if (window.matchMedia('(display-mode: standalone)').matches) {
      setIsInstalled(true);
    }
  }, []);

  const handleInstallApp = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setDeferredPrompt(null);
    }
  };
  
  // User State
  const [user, setUser] = useState<UserState>(() => {
    const savedUser = localStorage.getItem('ek_active_user_data');
    if (savedUser) return JSON.parse(savedUser);
    return {
      balance: INITIAL_BALANCE,
      username: '',
      phone: '',
      transactions: [],
      network: 'AIRTEL',
      referralCode: ''
    };
  });

  // Sync state to storage
  useEffect(() => {
    localStorage.setItem('ek_currency', currency);
  }, [currency]);

  useEffect(() => {
    if (isLoggedIn && user.username) {
      localStorage.setItem('ek_active_user_data', JSON.stringify(user));
      localStorage.setItem('ek_is_logged_in', 'true');
    }
  }, [user, isLoggedIn]);

  const handleAuthSuccess = (userData: Partial<UserState>) => {
    const fullUser: UserState = {
      balance: userData.balance ?? INITIAL_BALANCE,
      username: userData.username ?? '',
      phone: userData.phone ?? '',
      profilePic: userData.profilePic,
      transactions: userData.transactions ?? [],
      joinDate: userData.joinDate ?? new Date().toISOString(),
      network: userData.network ?? 'AIRTEL',
      referralCode: userData.username?.toUpperCase() + (Math.floor(Math.random() * 899) + 100)
    };
    setUser(fullUser);
    setIsLoggedIn(true);
    setCurrentView(AppView.DASHBOARD);
  };

  const handleLogout = () => {
    localStorage.removeItem('ek_is_logged_in');
    localStorage.removeItem('ek_active_user_data');
    setIsLoggedIn(false);
    setUser({
      balance: INITIAL_BALANCE,
      username: '',
      phone: '',
      transactions: [],
      network: 'AIRTEL',
      referralCode: ''
    });
    setCurrentView(AppView.DASHBOARD);
  };

  const updateProfile = (updates: Partial<UserState>) => {
    setUser(prev => ({ ...prev, ...updates }));
  };

  const formatAmount = useCallback((ugxAmount: number) => {
    const config = CURRENCY_CONFIG[currency];
    const converted = ugxAmount / config.rate;
    const fractionDigits = currency === Currency.UGX ? 0 : 2;
    
    return `${config.symbol} ${converted.toLocaleString(undefined, {
      minimumFractionDigits: fractionDigits,
      maximumFractionDigits: fractionDigits,
    })}`;
  }, [currency]);

  const updateBalance = (amount: number, type: Transaction['type'], desc: string) => {
    setUser(prev => {
      const newTx: Transaction = {
        id: Math.random().toString(36).substr(2, 9),
        type,
        amount: Math.abs(amount),
        date: new Date().toISOString(),
        status: 'COMPLETED',
        details: desc,
      };

      let newTransactions = [newTx, ...prev.transactions];
      let newBalance = prev.balance;

      if (['WITHDRAW', 'TRADE_LOSS', 'GAME_LOSS', 'SPORTS_LOSS', 'P2P_BUY'].includes(type)) {
        newBalance = prev.balance - Math.abs(amount);
      } else {
        newBalance = prev.balance + Math.abs(amount);
      }

      if (type === 'DEPOSIT') {
        const depositAmount = Math.abs(amount);
        const hasPriorDeposits = prev.transactions.some(t => t.type === 'DEPOSIT');
        
        if (!hasPriorDeposits) {
          const bonusTx: Transaction = {
            id: 'bonus_1st_' + Math.random().toString(36).substr(2, 9),
            type: 'BONUS',
            amount: depositAmount,
            date: new Date().toISOString(),
            status: 'COMPLETED',
            details: '100% First Deposit Bonus 🎉',
          };
          newTransactions = [bonusTx, ...newTransactions];
          newBalance += depositAmount;
        }

        if (depositAmount === 10000) {
          const specialBonusAmount = depositAmount * 0.9;
          const specialBonusTx: Transaction = {
            id: 'bonus_10k_' + Math.random().toString(36).substr(2, 9),
            type: 'BONUS',
            amount: specialBonusAmount,
            date: new Date().toISOString(),
            status: 'COMPLETED',
            details: 'Special 90% Promo Bonus for 10k Deposit 🎁',
          };
          newTransactions = [specialBonusTx, ...newTransactions];
          newBalance += specialBonusAmount;
        }
      }

      return {
        ...prev,
        balance: newBalance,
        transactions: newTransactions,
      };
    });
  };

  const handleWithdrawStart = () => {
    setShowWithdraw(true);
  };

  const handleWithdrawConfirm = (amountUGX: number, phone: string) => {
    updateBalance(amountUGX, 'WITHDRAW', `Direct Payout to ${phone} via ${user.network}`);
  };

  if (!isLoggedIn) {
    return <Auth onAuthSuccess={handleAuthSuccess} />;
  }

  const renderContent = () => {
    const commonProps = { user, updateBalance, formatAmount, currency, setCurrency };
    switch(currentView) {
      case AppView.TRADING:
        return <Trading {...commonProps} />;
      case AppView.EARN:
        return <Earn {...commonProps} />;
      case AppView.SPORTS:
        return <Sports {...commonProps} />;
      case AppView.CASINO:
        return <Casino {...commonProps} />;
      case AppView.SUPPORT:
        return <Support setView={setCurrentView} />;
      case AppView.REFERRALS:
        return <Referrals user={user} formatAmount={formatAmount} currency={currency} />;
      case AppView.PROFILE:
        return (
          <Profile 
            user={user} 
            currency={currency} 
            setCurrency={setCurrency} 
            setView={setCurrentView} 
            onLogout={handleLogout}
            updateProfile={updateProfile}
          />
        );
      case AppView.P2P:
        return <P2P {...commonProps} />;
      case AppView.WALLET:
        return <Wallet {...commonProps} />;
      case AppView.DASHBOARD:
      default:
        return (
          <Dashboard 
            user={user}
            onDeposit={() => setShowDeposit(true)}
            onWithdraw={handleWithdrawStart}
            setView={setCurrentView}
            formatAmount={formatAmount}
            currency={currency}
            setCurrency={setCurrency}
            installPrompt={deferredPrompt}
            onInstall={handleInstallApp}
            isInstalled={isInstalled}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-brand-dark font-sans text-slate-200">
      <Navigation currentView={currentView} setView={setCurrentView} />
      
      <main className="md:ml-64 min-h-screen relative flex flex-col">
        <LiveTicker formatAmount={formatAmount} />
        <header className="p-4 flex justify-between items-center bg-slate-900/50 backdrop-blur-sm sticky top-0 z-30 border-b border-slate-800">
            <div className="flex items-center gap-4">
              <div className="relative">
                <Logo className="h-8" />
                <div 
                  className={`absolute -top-1 -right-1 w-2 h-2 rounded-full ${isOnline ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]' : 'bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.4)]'} animate-pulse`}
                ></div>
              </div>
              
              <button 
                onClick={() => setCurrentView(AppView.WALLET)}
                className="bg-brand-primary text-slate-950 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider flex items-center gap-1 hover:bg-white transition-colors shadow-lg shadow-brand-primary/20"
              >
                <Plus size={14} />
                <span>Deposit</span>
              </button>
            </div>

            <div 
              onClick={() => setCurrentView(AppView.PROFILE)}
              className="flex items-center gap-2 text-xs bg-slate-800 px-3 py-1 rounded-full text-slate-400 border border-slate-700 cursor-pointer hover:text-white transition-colors"
            >
                {user.profilePic && (
                  <img src={user.profilePic} className="w-5 h-5 rounded-full object-cover" alt="Avatar" />
                )}
                <span>{user.username}</span>
            </div>
        </header>

        <div className="flex-1">
          {renderContent()}
        </div>
      </main>

      <DepositModal 
        isOpen={showDeposit} 
        onClose={() => setShowDeposit(false)} 
        onConfirm={(amountUGX) => updateBalance(amountUGX, 'DEPOSIT', `${user.network} Deposit`)} 
        formatAmount={formatAmount}
        currency={currency}
        userNetwork={user.network}
      />

      <WithdrawModal
        isOpen={showWithdraw}
        onClose={() => setShowWithdraw(false)}
        onConfirm={handleWithdrawConfirm}
        formatAmount={formatAmount}
        currency={currency}
        userBalance={user.balance}
        userNetwork={user.network}
        userPhone={user.phone}
      />
    </div>
  );
};

export default App;
