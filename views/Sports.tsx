
import React, { useState, useEffect } from 'react';
import { UserState, Transaction, Currency } from '../types';
import { 
  Trophy, 
  Timer, 
  Play, 
  CheckCircle2, 
  TrendingUp, 
  Info, 
  Zap, 
  ChevronDown, 
  ChevronUp, 
  Search, 
  Target,
  ArrowLeft,
  CircleDot,
  Star,
  Activity,
  RefreshCw,
  Sparkles,
  ShieldCheck,
  Flame,
  Dices
} from 'lucide-react';
import { CURRENCY_CONFIG } from '../constants';
import { getBettingTips, BettingTip } from '../services/gemini';

interface SportsProps {
  user: UserState;
  updateBalance: (amount: number, type: Transaction['type'], desc: string) => void;
  formatAmount: (amount: number) => string;
  currency: Currency;
}

interface Tournament {
  id: string;
  name: string;
  category: string;
  isOpen: boolean;
}

interface OutrightOption {
  team: string;
  odds: number;
}

interface Match {
  id: string;
  tournamentId: string;
  home: string;
  away: string;
  time: string;
  odds: {
    home: number;
    draw: number;
    away: number;
  };
  status: 'UPCOMING' | 'LIVE' | 'FINISHED';
  score: { home: number; away: number };
  clock: number;
  betSelection?: 'HOME' | 'DRAW' | 'AWAY';
  betAmount?: number;
}

const BIG_TOURNAMENTS: Tournament[] = [
  { id: 'ucl', name: 'UEFA Champions League. 2025/26. League phase. Winner', category: 'FOOTBALL', isOpen: true },
  { id: 'uel', name: 'UEFA Europa League. 2025/26. League phase. Winner', category: 'FOOTBALL', isOpen: false },
  { id: 'afcon', name: 'Africa Cup of Nations. 2025. Winner', category: 'FOOTBALL', isOpen: false },
  { id: 'epl', name: 'England. Premier League. 2025/26. Winner', category: 'FOOTBALL', isOpen: false },
  { id: 'bundes', name: 'Germany. Bundesliga. 2025/26. Winner', category: 'FOOTBALL', isOpen: false },
  { id: 'laliga', name: 'Spain. La Liga. 2025/26. Winner', category: 'FOOTBALL', isOpen: false },
  { id: 'seriea', name: 'Italy. Serie A. 2025/26. Winner', category: 'FOOTBALL', isOpen: false },
  { id: 'rpl', name: 'Russia. Premier League. 2025/26. Winner', category: 'FOOTBALL', isOpen: false },
];

const OUTRIGHTS_MAP: Record<string, OutrightOption[]> = {
  ucl: [{ team: 'Real Madrid', odds: 4.5 }, { team: 'Man City', odds: 3.2 }, { team: 'Bayern Munich', odds: 8.5 }, { team: 'Arsenal', odds: 11.0 }],
  afcon: [{ team: 'Nigeria', odds: 5.5 }, { team: 'Morocco', odds: 4.0 }, { team: 'Senegal', odds: 6.2 }, { team: 'Uganda Cranes', odds: 50.0 }],
  epl: [{ team: 'Man City', odds: 2.1 }, { team: 'Arsenal', odds: 3.5 }, { team: 'Liverpool', odds: 5.0 }, { team: 'Chelsea', odds: 25.0 }],
  laliga: [{ team: 'Real Madrid', odds: 1.4 }, { team: 'Barcelona', odds: 4.0 }, { team: 'Atletico Madrid', odds: 12.0 }],
};

const TEAMS_MAP: Record<string, string[]> = {
  ucl: ['Real Madrid', 'Man City', 'Bayern Munich', 'Arsenal', 'PSG', 'Barcelona'],
  afcon: ['Nigeria', 'Ivory Coast', 'Morocco', 'Senegal', 'Egypt', 'Uganda Cranes'],
  epl: ['Liverpool', 'Arsenal', 'Man City', 'Chelsea', 'Aston Villa', 'Man Utd'],
};

const Sports: React.FC<SportsProps> = ({ user, updateBalance, formatAmount, currency }) => {
  const [tournaments, setTournaments] = useState(BIG_TOURNAMENTS);
  const [matches, setMatches] = useState<Match[]>([]);
  const [betAmount, setBetAmount] = useState<string>('5000');
  const [activeTab, setActiveTab] = useState<'BROWSE' | 'LIVE' | 'BETS'>('BROWSE');
  const [searchTerm, setSearchTerm] = useState('');
  
  // AI Tips State
  const [tips, setTips] = useState<BettingTip[]>([]);
  const [tipsLoading, setTipsLoading] = useState(false);

  useEffect(() => {
    const initialMatches: Match[] = [];
    tournaments.forEach(t => {
      const teams = TEAMS_MAP[t.id] || ['Team A', 'Team B', 'Team C', 'Team D'];
      for (let i = 0; i < 2; i++) {
        const hIdx = Math.floor(Math.random() * teams.length);
        let aIdx = Math.floor(Math.random() * teams.length);
        while (aIdx === hIdx) aIdx = Math.floor(Math.random() * teams.length);
        
        initialMatches.push({
          id: `${t.id}-${i}`,
          tournamentId: t.id,
          home: teams[hIdx],
          away: teams[aIdx],
          time: '20:45',
          odds: { 
            home: parseFloat((1.5 + Math.random() * 2).toFixed(2)), 
            draw: parseFloat((3.0 + Math.random() * 1.5).toFixed(2)), 
            away: parseFloat((2.0 + Math.random() * 3).toFixed(2)) 
          },
          status: 'UPCOMING',
          score: { home: 0, away: 0 },
          clock: 0
        });
      }
    });
    setMatches(initialMatches);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setMatches(prev => prev.map(m => {
        if (m.status !== 'LIVE') return m;
        const newClock = m.clock + 1;
        let newScore = { ...m.score };
        if (Math.random() < 0.02) newScore.home += 1;
        if (Math.random() < 0.02) newScore.away += 1;

        if (newClock >= 90) {
          if (m.betSelection && m.betAmount) {
            const won = (m.betSelection === 'HOME' && newScore.home > newScore.away) ||
                        (m.betSelection === 'AWAY' && newScore.away > newScore.home) ||
                        (m.betSelection === 'DRAW' && newScore.home === newScore.away);
            if (won) {
              const oddsVal = m.odds[m.betSelection.toLowerCase() as 'home'|'draw'|'away'];
              updateBalance(m.betAmount * oddsVal, 'SPORTS_WIN', `Win: ${m.home} vs ${m.away}`);
            }
          }
          return { ...m, status: 'FINISHED', clock: 90, score: newScore };
        }
        return { ...m, clock: newClock, score: newScore };
      }));
    }, 1000);
    return () => clearInterval(interval);
  }, [updateBalance]);

  const updateAITips = async () => {
    setTipsLoading(true);
    setTips([]); // "Always delete" before update
    const newTips = await getBettingTips(matches);
    setTips(newTips);
    setTipsLoading(false);
  };

  const toggleTournament = (id: string) => {
    setTournaments(prev => prev.map(t => t.id === id ? { ...t, isOpen: !t.isOpen } : t));
  };

  const handlePlaceBet = (matchId: string, selection: 'HOME' | 'DRAW' | 'AWAY', odds: number) => {
    const stakeUGX = Number(betAmount) * CURRENCY_CONFIG[currency].rate;
    if (stakeUGX <= 0 || stakeUGX > user.balance) return alert("Invalid amount or insufficient balance");

    updateBalance(-stakeUGX, 'SPORTS_LOSS', `Bet placed @ ${odds}x`);
    setMatches(prev => prev.map(m => m.id === matchId ? { ...m, status: 'LIVE', betSelection: selection, betAmount: stakeUGX, clock: 0 } : m));
    setActiveTab('LIVE');
  };

  const handleOutrightBet = (tournament: string, team: string, odds: number) => {
    const stakeUGX = Number(betAmount) * CURRENCY_CONFIG[currency].rate;
    if (stakeUGX <= 0 || stakeUGX > user.balance) return alert("Invalid amount or insufficient balance");

    updateBalance(-stakeUGX, 'SPORTS_LOSS', `Winner Outright: ${team} in ${tournament} @ ${odds}x`);
    alert(`Outright wager of ${formatAmount(stakeUGX)} placed on ${team}.`);
  };

  const filteredTournaments = tournaments.filter(t => t.name.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <div className="flex flex-col h-full bg-[#1a2c4e] animate-fade-in">
      {/* Top Header */}
      <div className="bg-[#3b679b] p-4 flex items-center justify-between shadow-lg sticky top-0 z-30">
        <div className="flex items-center gap-4">
          <button onClick={() => window.history.back()} className="text-white hover:bg-white/10 p-2 rounded-xl transition-colors">
            <ArrowLeft size={24} />
          </button>
          <h2 className="text-lg font-black text-white uppercase tracking-tight">Bet on Big Tournaments</h2>
        </div>
        <button className="text-white p-2 hover:bg-white/10 rounded-xl">
          <Search size={22} />
        </button>
      </div>

      {/* Tabs */}
      <div className="flex bg-[#2c446e] p-1 shadow-inner">
        {['BROWSE', 'LIVE', 'BETS'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab as any)}
            className={`flex-1 py-3 text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === tab ? 'bg-[#1a2c4e] text-brand-primary border-b-2 border-brand-primary' : 'text-slate-400'}`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto pb-24">
        {activeTab === 'BROWSE' && (
          <div className="animate-fade-in">
            {/* Search Bar */}
            <div className="p-4">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                <input 
                  type="text" 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search Tournaments..." 
                  className="w-full bg-[#0d1b31] border border-white/5 rounded-2xl pl-12 pr-4 py-3 text-sm text-white focus:outline-none focus:border-brand-primary/30"
                />
              </div>
            </div>

            {/* AI Betting Tips Section */}
            <div className="px-4 mb-6">
              <div className="bg-slate-900/60 rounded-[2rem] border border-brand-primary/20 p-6 relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:rotate-12 transition-transform">
                  <Flame size={120} />
                </div>
                
                <div className="flex items-center justify-between mb-6 relative z-10">
                  <div className="flex items-center gap-3">
                    <div className="bg-brand-primary/10 p-2 rounded-xl">
                      <Sparkles size={20} className="text-brand-primary animate-pulse" />
                    </div>
                    <div>
                      <h4 className="text-white font-black text-xs uppercase tracking-widest">AI Expert Tips</h4>
                      <p className="text-brand-primary text-[8px] font-black uppercase tracking-widest">Verified by Gemini AI</p>
                    </div>
                  </div>
                  <button 
                    onClick={updateAITips}
                    disabled={tipsLoading}
                    className="p-2.5 bg-slate-800 rounded-xl text-slate-400 hover:text-white transition-all disabled:opacity-50 active:scale-95 border border-slate-700 shadow-lg"
                  >
                    <RefreshCw size={16} className={tipsLoading ? 'animate-spin' : ''} />
                  </button>
                </div>

                <div className="space-y-4 relative z-10">
                  {tipsLoading ? (
                    <div className="py-8 flex flex-col items-center justify-center gap-3">
                      <div className="w-8 h-8 border-4 border-brand-primary border-t-transparent rounded-full animate-spin"></div>
                      <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Analyzing Markets...</span>
                    </div>
                  ) : tips.length > 0 ? (
                    tips.map((tip, i) => (
                      <div key={i} className="bg-slate-950/40 p-4 rounded-2xl border border-white/5 group/tip hover:border-brand-primary/30 transition-all">
                        <div className="flex justify-between items-start mb-2">
                          <span className="text-[10px] font-bold text-slate-100 uppercase tracking-tight">{tip.match}</span>
                          <span className="text-[10px] font-black text-emerald-500">{tip.odds}x</span>
                        </div>
                        <div className="flex items-center gap-2 mb-2">
                          <div className="bg-emerald-500/10 px-2 py-0.5 rounded text-[9px] font-black text-emerald-400 uppercase tracking-widest">
                            {tip.prediction}
                          </div>
                          <div className="text-[9px] font-black text-slate-500 uppercase tracking-widest">
                            Conf: {tip.confidence}%
                          </div>
                        </div>
                        <p className="text-[9px] text-slate-500 italic leading-relaxed">"{tip.reasoning}"</p>
                      </div>
                    ))
                  ) : (
                    <div className="py-4 text-center">
                      <p className="text-[10px] text-slate-600 font-black uppercase tracking-widest">Click refresh to load expert tips</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Category Header */}
            <div className="bg-[#e9f0f6] px-4 py-3 flex items-center justify-between border-y border-slate-300">
              <div className="flex items-center gap-3">
                <CircleDot size={20} className="text-[#3b679b]" />
                <span className="text-[#3b679b] font-black text-sm uppercase">Football</span>
              </div>
              <ChevronUp size={20} className="text-[#3b679b]" />
            </div>

            {/* Tournament List */}
            <div className="bg-[#1a2c4e]">
              {filteredTournaments.map((t) => (
                <div key={t.id} className="border-b border-white/5">
                  <button 
                    onClick={() => toggleTournament(t.id)}
                    className="w-full px-5 py-4 flex items-center justify-between hover:bg-white/5 transition-colors group"
                  >
                    <span className="text-xs font-bold text-slate-200 text-left group-hover:text-brand-primary transition-colors pr-4">{t.name}</span>
                    {t.isOpen ? <ChevronUp size={18} className="text-slate-500" /> : <ChevronDown size={18} className="text-slate-500" />}
                  </button>

                  {t.isOpen && (
                    <div className="bg-slate-950/40 p-4 space-y-4 animate-slide-down">
                      {/* Outright Section */}
                      <div>
                        <div className="flex items-center gap-2 mb-3">
                          <Trophy size={14} className="text-brand-primary" />
                          <span className="text-[10px] font-black text-white uppercase tracking-widest">Outright Winner Odds</span>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          {(OUTRIGHTS_MAP[t.id] || OUTRIGHTS_MAP['ucl']).map(opt => (
                            <button 
                              key={opt.team}
                              onClick={() => handleOutrightBet(t.id, opt.team, opt.odds)}
                              className="bg-[#0d1b31] border border-white/5 p-3 rounded-xl flex justify-between items-center group hover:border-brand-primary transition-all"
                            >
                              <span className="text-[10px] font-bold text-slate-300 group-hover:text-white truncate">{opt.team}</span>
                              <span className="text-xs font-black text-brand-primary">{opt.odds}</span>
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Regular Matches Section */}
                      <div className="pt-2 border-t border-white/5">
                        <div className="flex items-center gap-2 mb-3">
                          <Timer size={14} className="text-emerald-500" />
                          <span className="text-[10px] font-black text-white uppercase tracking-widest">Upcoming Matches</span>
                        </div>
                        {matches.filter(m => m.tournamentId === t.id).map(m => (
                          <div key={m.id} className="bg-[#2c446e]/40 p-4 rounded-xl border border-white/5 mb-3">
                            <div className="flex justify-between items-center mb-3">
                              <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">{m.time} • TODAY</span>
                              <div className="flex gap-2">
                                  <span className="text-[8px] bg-emerald-500/10 text-emerald-400 px-1.5 py-0.5 rounded uppercase font-black border border-emerald-500/20">Verified</span>
                              </div>
                            </div>
                            <div className="flex items-center justify-between mb-4">
                              <div className="flex-1 text-center font-black text-xs text-white">{m.home}</div>
                              <div className="px-4 text-[10px] text-slate-500 font-black">VS</div>
                              <div className="flex-1 text-center font-black text-xs text-white">{m.away}</div>
                            </div>
                            <div className="grid grid-cols-3 gap-2">
                              <button onClick={() => handlePlaceBet(m.id, 'HOME', m.odds.home)} className="bg-[#0d1b31] hover:bg-[#1a2c4e] border border-white/5 py-2 rounded-lg flex flex-col items-center">
                                <span className="text-[8px] text-slate-500 uppercase font-bold">1</span>
                                <span className="text-xs font-black text-brand-primary">{m.odds.home}</span>
                              </button>
                              <button onClick={() => handlePlaceBet(m.id, 'DRAW', m.odds.draw)} className="bg-[#0d1b31] hover:bg-[#1a2c4e] border border-white/5 py-2 rounded-lg flex flex-col items-center">
                                <span className="text-[8px] text-slate-500 uppercase font-bold">X</span>
                                <span className="text-xs font-black text-brand-primary">{m.odds.draw}</span>
                              </button>
                              <button onClick={() => handlePlaceBet(m.id, 'AWAY', m.odds.away)} className="bg-[#0d1b31] hover:bg-[#1a2c4e] border border-white/5 py-2 rounded-lg flex flex-col items-center">
                                <span className="text-[8px] text-slate-500 uppercase font-bold">2</span>
                                <span className="text-xs font-black text-brand-primary">{m.odds.away}</span>
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'LIVE' && (
          <div className="p-4 space-y-4">
            <div className="bg-slate-900 rounded-[2rem] p-6 border border-white/5 shadow-xl mb-6">
                <div className="flex justify-between items-center mb-4 px-1">
                    <label className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em]">Stake Amount ({currency})</label>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => setBetAmount(prev => Math.max(0, Number(prev) - 1000).toString())} className="p-4 bg-slate-950 border border-slate-800 rounded-2xl text-slate-400 active:scale-90">-</button>
                  <input 
                      type="number" 
                      value={betAmount}
                      onChange={(e) => setBetAmount(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-2xl py-4 px-6 text-white font-black text-xl text-center outline-none focus:border-brand-primary transition-all shadow-inner"
                  />
                  <button onClick={() => setBetAmount(prev => (Number(prev) + 1000).toString())} className="p-4 bg-slate-950 border border-slate-800 rounded-2xl text-slate-400 active:scale-90">+</button>
                </div>
            </div>

            {matches.filter(m => m.status === 'LIVE').length === 0 ? (
                <div className="text-center py-20">
                    <Zap className="mx-auto text-slate-700 opacity-20 mb-4" size={48} />
                    <p className="text-xs font-black text-slate-500 uppercase tracking-widest">No Live Matches</p>
                    <button onClick={() => setActiveTab('BROWSE')} className="mt-4 text-brand-primary text-[10px] font-black uppercase tracking-widest">Browse Tournaments</button>
                </div>
            ) : (
                matches.filter(m => m.status === 'LIVE').map(m => (
                    <div key={m.id} className="bg-slate-900 rounded-[2rem] border border-red-500/10 overflow-hidden shadow-2xl">
                        <div className="bg-red-600/10 px-6 py-2 flex justify-between items-center border-b border-white/5">
                            <span className="flex items-center gap-2 text-[9px] font-black text-red-500 uppercase tracking-widest">
                                <div className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse"></div>
                                Live {m.clock}'
                            </span>
                            <span className="text-[8px] text-slate-500 font-bold uppercase">{m.id.split('-')[0].toUpperCase()}</span>
                        </div>
                        <div className="p-8">
                            <div className="flex items-center justify-between mb-6">
                                <div className="flex-1 text-center">
                                    <div className="text-2xl font-black text-white">{m.score.home}</div>
                                    <div className="text-[10px] font-bold text-slate-400 uppercase mt-1">{m.home}</div>
                                </div>
                                <div className="px-4 text-slate-800 font-black">-</div>
                                <div className="flex-1 text-center">
                                    <div className="text-2xl font-black text-white">{m.score.away}</div>
                                    <div className="text-[10px] font-bold text-slate-400 uppercase mt-1">{m.away}</div>
                                </div>
                            </div>
                            <div className="bg-slate-950 p-4 rounded-xl flex justify-between items-center border border-white/5">
                                <div className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Your Bet: {m.betSelection}</div>
                                <div className="text-xs font-black text-brand-primary">{formatAmount(m.betAmount!)}</div>
                            </div>
                        </div>
                    </div>
                ))
            )}
          </div>
        )}

        {activeTab === 'BETS' && (
            <div className="p-4 space-y-4">
                <div className="bg-slate-900 rounded-[2rem] p-8 border border-white/5 text-center">
                    <Trophy className="mx-auto text-brand-primary mb-4" size={48} />
                    <h3 className="text-xl font-black text-white uppercase tracking-tighter">Bet History</h3>
                    <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest mt-1">Settled & Pending Wagers</p>
                </div>
                {matches.filter(m => m.betAmount).length === 0 ? (
                    <div className="text-center py-10 opacity-30 uppercase font-black text-[10px] tracking-widest">No bet history found</div>
                ) : (
                    matches.filter(m => m.betAmount).map(m => (
                        <div key={m.id} className="bg-slate-900/40 p-5 rounded-2xl border border-white/5 flex items-center justify-between">
                            <div>
                                <div className="text-xs font-black text-white uppercase">{m.home} vs {m.away}</div>
                                <div className="text-[9px] text-slate-500 font-bold uppercase tracking-widest mt-1">{m.status} • STAKE: {formatAmount(m.betAmount!)}</div>
                            </div>
                            <div className={`text-xs font-black uppercase ${m.status === 'FINISHED' ? 'text-emerald-500' : 'text-brand-primary'}`}>
                                {m.status === 'FINISHED' ? 'Settled' : 'Pending'}
                            </div>
                        </div>
                    ))
                )}
            </div>
        )}
      </div>

      {/* Floating Stake HUD */}
      <div className="fixed bottom-24 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-[#0d1b31]/90 backdrop-blur-xl border border-white/10 px-6 py-3 rounded-full shadow-2xl z-40">
        <Activity size={14} className="text-brand-primary" />
        <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Bet:</span>
        <span className="text-xs font-black text-white">{formatAmount(Number(betAmount) * CURRENCY_CONFIG[currency].rate)}</span>
      </div>
    </div>
  );
};

export default Sports;
