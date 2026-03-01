
import React, { useState, useMemo } from 'react';
import { UserState, Transaction, Currency, Task } from '../types';
import { MOCK_TASKS } from '../constants';
import { 
  PlayCircle, 
  CheckSquare, 
  Clock, 
  Target, 
  Zap, 
  ChevronRight, 
  TrendingUp, 
  Gift, 
  Star,
  Filter,
  Layers,
  Sparkles,
  ClipboardList,
  Share2,
  Users
} from 'lucide-react';

interface EarnProps {
  user: UserState;
  updateBalance: (amount: number, type: Transaction['type'], desc: string) => void;
  formatAmount: (amount: number) => string;
}

type TaskFilter = 'ALL' | 'VIDEO' | 'DAILY' | 'SURVEY' | 'AD_VIDEO' | 'SOCIAL';

const Earn: React.FC<EarnProps> = ({ user, updateBalance, formatAmount }) => {
  const [activeTasks, setActiveTasks] = useState<Task[]>([...MOCK_TASKS]);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [currentFilter, setCurrentFilter] = useState<TaskFilter>('ALL');

  const handleTask = (taskId: string) => {
    const task = activeTasks.find(t => t.id === taskId);
    if (!task || task.completed) return;

    if (task.url) {
      window.open(task.url, '_blank');
    }

    setProcessingId(taskId);
    setProgress(0);
    
    const duration = (task.duration || 2) * 1000;
    const intervalTime = 100;
    const steps = duration / intervalTime;
    let currentStep = 0;

    const interval = setInterval(() => {
      currentStep++;
      setProgress((currentStep / steps) * 100);
      if (currentStep >= steps) {
        clearInterval(interval);
        updateBalance(task.reward, 'EARN', `Task: ${task.title}`);
        setActiveTasks(prev => prev.map(t => t.id === taskId ? { ...t, completed: true } : t));
        setProcessingId(null);
        setProgress(0);
      }
    }, intervalTime);
  };

  const groupedTasks = useMemo(() => {
    return {
      VIDEO: activeTasks.filter(t => t.type === 'VIDEO'),
      AD_VIDEO: activeTasks.filter(t => t.type === 'AD_VIDEO'),
      DAILY: activeTasks.filter(t => t.type === 'DAILY'),
      SURVEY: activeTasks.filter(t => t.type === 'SURVEY'),
      SOCIAL: activeTasks.filter(t => t.type === 'SOCIAL'),
    };
  }, [activeTasks]);

  const filteredGroups = useMemo(() => {
    if (currentFilter === 'ALL') return ['VIDEO', 'AD_VIDEO', 'DAILY', 'SURVEY', 'SOCIAL'] as const;
    return [currentFilter] as const;
  }, [currentFilter]);

  const stats = useMemo(() => {
    const total = activeTasks.reduce((sum, t) => sum + t.reward, 0);
    const earned = activeTasks.filter(t => t.completed).reduce((sum, t) => sum + t.reward, 0);
    return { total, earned, remaining: total - earned, count: activeTasks.filter(t => !t.completed).length };
  }, [activeTasks]);

  return (
    <div className="p-4 pb-24 max-w-2xl mx-auto animate-fade-in">
      {/* Hero Earn Card */}
      <div className="relative rounded-[2.5rem] overflow-hidden bg-slate-900 border border-brand-primary/20 shadow-2xl mb-8 p-8 md:p-10">
        <div className="absolute top-0 right-0 w-32 h-32 bg-brand-primary/10 rounded-full blur-3xl -mr-16 -mt-16"></div>
        <div className="relative z-10">
            <div className="flex items-center gap-3 mb-4">
                <div className="bg-brand-primary/10 p-2.5 rounded-xl border border-brand-primary/20">
                    <Zap size={24} className="text-brand-primary" />
                </div>
                <div>
                    <h2 className="text-2xl font-black text-white uppercase tracking-tighter leading-none">Global Rewards</h2>
                    <p className="text-brand-primary text-[10px] font-black uppercase tracking-[0.2em] mt-1">Earn Real Value Daily</p>
                </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4 mt-8">
                <div className="bg-slate-950/60 p-5 rounded-3xl border border-white/5">
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Available to Claim</p>
                    <p className="text-xl font-black text-white tabular-nums">{formatAmount(stats.remaining)}</p>
                </div>
                <div className="bg-slate-950/60 p-5 rounded-3xl border border-white/5">
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Missions Left</p>
                    <p className="text-xl font-black text-brand-primary tabular-nums">{stats.count} Active</p>
                </div>
            </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex items-center gap-2 mb-8 bg-slate-900/40 p-1.5 rounded-2xl border border-white/5 overflow-x-auto no-scrollbar">
        {[
            { id: 'ALL', label: 'All Quests', icon: Layers },
            { id: 'VIDEO', label: 'Videos', icon: PlayCircle },
            { id: 'AD_VIDEO', label: 'Ads', icon: PlayCircle },
            { id: 'SURVEY', label: 'Surveys', icon: ClipboardList },
            { id: 'SOCIAL', label: 'Social', icon: Share2 },
            { id: 'DAILY', label: 'Daily', icon: Target }
        ].map((f) => (
            <button
                key={f.id}
                onClick={() => setCurrentFilter(f.id as TaskFilter)}
                className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${
                    currentFilter === f.id 
                    ? 'bg-brand-primary text-slate-950 shadow-lg' 
                    : 'text-slate-500 hover:text-slate-300'
                }`}
            >
                <f.icon size={14} />
                <span className="hidden sm:inline">{f.label}</span>
            </button>
        ))}
      </div>

      {/* Task Groups */}
      <div className="space-y-12">
        {filteredGroups.map(type => {
            const tasks = groupedTasks[type];
            if (!tasks || tasks.length === 0) return null;

            const groupMeta = {
              VIDEO: { label: 'International Media Quests', icon: PlayCircle, color: 'text-blue-400', bg: 'bg-blue-500/10' },
              AD_VIDEO: { label: 'Sponsored Video Ads', icon: PlayCircle, color: 'text-orange-400', bg: 'bg-orange-500/10' },
              DAILY: { label: 'Daily Engagement Goals', icon: Sparkles, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
              SURVEY: { label: 'Market Research Hub', icon: ClipboardList, color: 'text-purple-400', bg: 'bg-purple-500/10' },
              SOCIAL: { label: 'Social Media Quests', icon: Users, color: 'text-pink-400', bg: 'bg-pink-500/10' },
            }[type];

            return (
                <div key={type} className="animate-fade-in">
                    <div className="flex items-center justify-between mb-6 px-1">
                        <div className="flex items-center gap-3">
                            <div className={`p-1.5 rounded-lg bg-slate-900 border border-white/5 ${groupMeta.color}`}>
                                <groupMeta.icon size={16} />
                            </div>
                            <h3 className="text-white font-black text-xs uppercase tracking-[0.2em]">
                                {groupMeta.label}
                            </h3>
                        </div>
                        <div className="text-[9px] font-black text-slate-600 uppercase tracking-widest">
                            {tasks.filter(t => !t.completed).length} Available
                        </div>
                    </div>

                    <div className="space-y-4">
                        {tasks.map((task) => (
                            <div 
                                key={task.id}
                                className={`group relative bg-slate-900/40 backdrop-blur-md rounded-[2rem] p-5 border transition-all duration-300 ${
                                    task.completed 
                                    ? 'border-emerald-500/10 opacity-60 bg-slate-950/20' 
                                    : 'border-white/5 hover:border-brand-primary/20 shadow-xl'
                                }`}
                            >
                                <div className="flex items-center justify-between relative z-10">
                                    <div className="flex items-center gap-5">
                                        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all ${
                                            task.completed 
                                            ? 'bg-emerald-500/10 text-emerald-500' 
                                            : `${groupMeta.bg} ${groupMeta.color} group-hover:scale-110`
                                        }`}>
                                            {task.completed ? <CheckSquare size={24} /> : <groupMeta.icon size={24} />}
                                        </div>
                                        <div>
                                            <h4 className={`font-black text-sm uppercase tracking-tight mb-1 transition-colors ${task.completed ? 'text-slate-500 line-through' : 'text-slate-100'}`}>
                                                {task.title}
                                            </h4>
                                            <div className="flex items-center gap-3">
                                                <span className={`text-[10px] font-black uppercase tracking-widest ${task.completed ? 'text-emerald-500' : 'text-brand-primary'}`}>
                                                    +{formatAmount(task.reward)}
                                                </span>
                                                {task.duration && !task.completed && (
                                                    <span className="flex items-center gap-1 text-[8px] text-slate-500 font-bold uppercase tracking-widest">
                                                        <Clock size={10} /> {task.duration}s Required
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    <button
                                        onClick={() => handleTask(task.id)}
                                        disabled={task.completed || processingId !== null}
                                        className={`min-w-[100px] h-11 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all active:scale-95 shadow-2xl flex items-center justify-center gap-2 relative overflow-hidden ${
                                            task.completed 
                                            ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 cursor-default'
                                            : 'bg-brand-primary text-slate-950 hover:bg-white hover:shadow-brand-primary/10 disabled:opacity-50'
                                        }`}
                                    >
                                        {task.completed ? (
                                            <>Claimed <Gift size={14} /></>
                                        ) : processingId === task.id ? (
                                            <>
                                                <div 
                                                    className="absolute inset-0 bg-slate-950/20 transition-all duration-100 ease-linear"
                                                    style={{ width: `${progress}%` }}
                                                ></div>
                                                <div className="relative z-10 flex items-center gap-2">
                                                    <div className="w-3 h-3 border-2 border-slate-950 border-t-transparent animate-spin rounded-full"></div>
                                                    {Math.round(progress)}%
                                                </div>
                                            </>
                                        ) : (
                                            <>Claim Now <ChevronRight size={14} /></>
                                        )}
                                    </button>
                                </div>
                                {!task.completed && (
                                    <div className="absolute inset-0 bg-brand-primary/5 rounded-[2rem] opacity-0 group-hover:opacity-100 transition-opacity"></div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            );
        })}
      </div>

      {/* Footer Info */}
      <div className="mt-16 p-8 bg-slate-900/40 rounded-[2.5rem] border border-white/5 text-center">
        <TrendingUp className="mx-auto text-brand-primary/20 mb-4" size={40} />
        <p className="text-slate-500 text-[9px] font-black uppercase tracking-[0.3em] leading-relaxed">
            New global missions refresh every 24 hours.<br/>
            Complete all quests to unlock the EK Prime badge.
        </p>
      </div>
    </div>
  );
};

export default Earn;
