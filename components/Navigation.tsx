
import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  TrendingUp, 
  Gamepad2, 
  Coins, 
  Trophy, 
  Users, 
  LifeBuoy,
  UserCog,
  Wifi,
  WifiOff
} from 'lucide-react';
import { AppView } from '../types';
import Logo from './Logo';

interface NavigationProps {
  currentView: AppView;
  setView: (view: AppView) => void;
}

const Navigation: React.FC<NavigationProps> = ({ currentView, setView }) => {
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

  const navItems = [
    { id: AppView.DASHBOARD, label: 'Home', icon: LayoutDashboard },
    { id: AppView.WALLET, label: 'Wallet', icon: Coins },
    { id: AppView.P2P, label: 'P2P', icon: Users },
    { id: AppView.SPORTS, label: 'Sports', icon: Trophy },
    { id: AppView.TRADING, label: 'Trade', icon: TrendingUp },
    { id: AppView.CASINO, label: 'Casino', icon: Gamepad2 },
    { id: AppView.SUPPORT, label: 'Help', icon: LifeBuoy },
    { id: AppView.EARN, label: 'Earn', icon: Coins },
    { id: AppView.PROFILE, label: 'Profile', icon: UserCog },
  ];

  return (
    <>
      {/* Desktop Sidebar */}
      <div className="hidden md:flex flex-col w-64 bg-slate-900 border-r border-slate-800 h-screen fixed left-0 top-0 z-40">
        <div className="p-6 border-b border-slate-800 relative group">
            <Logo className="h-12" />
            <div className="absolute top-8 right-6 flex items-center gap-1.5">
                <div 
                  className={`w-2.5 h-2.5 rounded-full ${isOnline ? 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.4)]' : 'bg-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.4)]'} animate-pulse`}
                  title={isOnline ? 'Network Connected' : 'Network Disconnected'}
                ></div>
            </div>
        </div>
        <div className="pt-6 overflow-y-auto">
            {navItems.map((item) => (
            <button
                key={item.id}
                onClick={() => setView(item.id)}
                className={`w-full flex items-center gap-3 px-6 py-4 transition-colors ${
                currentView === item.id
                    ? 'bg-brand-primary text-black font-bold border-r-4 border-white'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
            >
                <item.icon size={24} />
                <span>{item.label}</span>
            </button>
            ))}
        </div>
      </div>

      {/* Mobile Bottom Bar */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-slate-900 border-t border-slate-800 flex justify-around p-2 z-50 safe-area-bottom shadow-2xl overflow-x-auto no-scrollbar">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setView(item.id)}
            className={`flex flex-col items-center p-2 rounded-lg transition-colors min-w-[60px] ${
              currentView === item.id
                ? 'text-brand-primary scale-110'
                : 'text-slate-500'
            }`}
          >
            <item.icon size={22} />
            <span className="text-[10px] mt-1 font-medium">{item.label}</span>
          </button>
        ))}
      </div>
    </>
  );
};

export default Navigation;
