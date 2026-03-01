
import React, { useState, useEffect } from 'react';
import { Smartphone, Trophy, TrendingUp } from 'lucide-react';

const NAMES = ['077***124', '075***992', '070***441', '078***112', '076***555', '074***888'];
const ACTIONS = [
  { type: 'DEPOSIT', text: 'deposited', icon: Smartphone, color: 'text-green-400' },
  { type: 'SPORTS_WIN', text: 'won on V-Premier', icon: Trophy, color: 'text-yellow-400' },
  { type: 'TRADE_WIN', text: 'profited on EK/USD', icon: TrendingUp, color: 'text-blue-400' },
];

interface LiveTickerProps {
  formatAmount: (amount: number) => string;
}

const LiveTicker: React.FC<LiveTickerProps> = ({ formatAmount }) => {
  const [updates, setUpdates] = useState<{ id: string; msg: string; amountUGX: number; Icon: any; color: string }[]>([]);

  useEffect(() => {
    addUpdate();
    const interval = setInterval(addUpdate, 5000);
    return () => clearInterval(interval);
  }, []);

  const addUpdate = () => {
    const name = NAMES[Math.floor(Math.random() * NAMES.length)];
    const action = ACTIONS[Math.floor(Math.random() * ACTIONS.length)];
    const amountUGX = (Math.floor(Math.random() * 50) + 5) * 1000;

    const newUpdate = {
      id: Math.random().toString(36),
      msg: `${name} ${action.text}`,
      amountUGX: amountUGX,
      Icon: action.icon,
      color: action.color
    };

    setUpdates([newUpdate]);
  };

  if (updates.length === 0) return null;

  const current = updates[0];

  return (
    <div className="bg-slate-900 border-b border-slate-800 py-2.5 px-4 flex justify-center items-center overflow-hidden relative shadow-lg z-20">
      <div className="animate-fade-in flex items-center gap-3 text-[10px] font-black uppercase tracking-wider md:text-xs">
        <span className="bg-red-600 text-white px-1.5 rounded-sm animate-pulse shadow-sm">LIVE</span>
        <div className="flex items-center gap-2">
            <current.Icon size={14} className={current.color} />
            <span className="text-slate-400">{current.msg}</span>
            <span className={`${current.color} font-mono`}>+{formatAmount(current.amountUGX)}</span>
        </div>
      </div>
    </div>
  );
};

export default LiveTicker;
