
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { 
  TrendingUp, 
  TrendingDown, 
  BrainCircuit, 
  ChevronDown, 
  ChevronUp,
  Clock, 
  X, 
  AlertCircle, 
  Plus, 
  Minus, 
  Wifi, 
  Activity, 
  Zap,
  Info,
  ShieldCheck,
  ZapOff,
  BarChart2,
  CheckCircle2,
  Receipt,
  ArrowRight,
  ArrowLeft,
  Calculator,
  Wallet,
  Tag,
  Target,
  ArrowDown,
  Scale,
  Percent,
  Coins,
  ShieldX,
  ListFilter,
  Network,
  Sparkles,
  ArrowUpRight,
  ArrowDownLeft,
  RefreshCw,
  Layout,
  Layers,
  MousePointer2,
  Gauge,
  History,
  ShieldAlert,
  Lock
} from 'lucide-react';
import { getMarketAnalysis, MarketSignal } from '../services/gemini';
import { marketFeed } from '../services/market';
import { UserState, Transaction, StockData, Currency } from '../types';
import { CURRENCY_CONFIG } from '../constants';

interface TradingProps {
  user: UserState;
  updateBalance: (amount: number, type: Transaction['type'], desc: string) => void;
  formatAmount: (amount: number) => string;
  currency: Currency;
}

interface TradingPair {
  symbol: string;
  name: string;
  basePrice: number;
  volatility: number;
}

interface PendingOrder {
  id: string;
  pair: string;
  type: 'LONG' | 'SHORT';
  orderType: 'MARKET' | 'LIMIT';
  amount: number; 
  entryPrice: number; 
  targetPrice: number; 
  takeProfit?: number;
  stopLoss?: number;
  status: 'PENDING' | 'OPEN';
  timestamp: string;
}

interface CompletedTrade {
  id: string;
  pair: string;
  type: 'LONG' | 'SHORT';
  amount: number;
  entryPrice: number;
  exitPrice: number;
  pnl: number;
  timestamp: string;
}

interface PendingTrade {
  type: 'LONG' | 'SHORT';
  orderType: 'MARKET' | 'LIMIT';
  amount: number; 
  price: number;
  takeProfit?: number;
  stopLoss?: number;
  fee: number; 
  potentialProfit: number; 
  totalCommitment: number; 
  roi: number; 
}

interface OrderBookLevel {
  price: number;
  amount: number;
  total: number;
}

const TRADING_PAIRS: TradingPair[] = [
  { symbol: 'EK/USD', name: 'EK World Coin', basePrice: 120, volatility: 5 },
  { symbol: 'BTC/USD', name: 'Bitcoin', basePrice: 65000, volatility: 500 },
  { symbol: 'ETH/USD', name: 'Ethereum', basePrice: 3500, volatility: 30 },
  { symbol: 'SOL/USD', name: 'Solana', basePrice: 145, volatility: 8 },
];

const Trading: React.FC<TradingProps> = ({ user, updateBalance, formatAmount, currency }) => {
  const [selectedPair, setSelectedPair] = useState<TradingPair>(TRADING_PAIRS[0]);
  const [data, setData] = useState<StockData[]>([]);
  const [currentPrice, setCurrentPrice] = useState(selectedPair.basePrice);
  const [priceDirection, setPriceDirection] = useState<'UP' | 'DOWN' | null>(null);
  const [pricePulse, setPricePulse] = useState(false);
  const [inputAmount, setInputAmount] = useState<string>('5000');
  const [limitPrice, setLimitPrice] = useState<string>('');
  const [takeProfit, setTakeProfit] = useState<string>('');
  const [stopLoss, setStopLoss] = useState<string>('');
  const [orderType, setOrderType] = useState<'MARKET' | 'LIMIT'>('MARKET');
  const [pendingOrders, setPendingOrders] = useState<PendingOrder[]>([]);
  const [completedTrades, setCompletedTrades] = useState<CompletedTrade[]>([]);
  const [analyzing, setAnalyzing] = useState(false);
  const [marketSignal, setMarketSignal] = useState<MarketSignal | null>(null);
  const [showPairSelector, setShowPairSelector] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [latency, setLatency] = useState(24);
  
  const [pendingTrade, setPendingTrade] = useState<PendingTrade | null>(null);
  const [pinValue, setPinValue] = useState('');
  const [showPinEntry, setShowPinEntry] = useState(false);

  // Grouped Section Visibility States
  const [openSections, setOpenSections] = useState({
    analysis: true,
    execution: true,
    book: false,
    portfolio: true,
    history: false
  });

  const toggleSection = (section: keyof typeof openSections) => {
    setOpenSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const pendingOrdersRef = useRef<PendingOrder[]>([]);
  useEffect(() => { pendingOrdersRef.current = pendingOrders; }, [pendingOrders]);

  useEffect(() => {
    setIsConnected(false);
    setMarketSignal(null);
    const timer = setTimeout(() => setIsConnected(true), 1200);

    const unsubscribe = marketFeed.subscribe(selectedPair.symbol, (update) => {
      setLatency(Math.floor(Math.random() * 40) + 15);
      
      setCurrentPrice(prev => {
        if (update.price > prev) setPriceDirection('UP');
        else if (update.price < prev) setPriceDirection('DOWN');
        setPricePulse(true);
        setTimeout(() => setPricePulse(false), 150);
        return update.price;
      });

      const newTime = new Date(update.timestamp).toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
      
      setData(prev => {
        const newData = [...prev, { time: newTime, value: update.price }];
        return newData.length > 30 ? newData.slice(1) : newData;
      });

      checkPendingOrders(update.price);
    });

    return () => {
      clearTimeout(timer);
      unsubscribe();
    };
  }, [selectedPair]);

  const archiveTrade = (order: PendingOrder, exitPrice: number) => {
    const ratio = (exitPrice - order.entryPrice) / order.entryPrice;
    const pnl = order.type === 'LONG' ? ratio * order.amount : -ratio * order.amount;
    
    const completed: CompletedTrade = {
      id: order.id,
      pair: order.pair,
      type: order.type,
      amount: order.amount,
      entryPrice: order.entryPrice,
      exitPrice: exitPrice,
      pnl: pnl,
      timestamp: new Date().toLocaleTimeString()
    };
    setCompletedTrades(prev => [completed, ...prev].slice(0, 20));
  };

  const checkPendingOrders = (price: number) => {
    const activeOrders = pendingOrdersRef.current;
    if (activeOrders.length === 0) return;
    
    let ordersChanged = false;
    const updatedOrders = activeOrders.map(order => {
      if (order.pair !== selectedPair.symbol) return order;

      if (order.status === 'PENDING') {
        const triggered = order.type === 'LONG' ? price <= order.targetPrice : price >= order.targetPrice;
        if (triggered) {
          ordersChanged = true;
          return { ...order, status: 'OPEN' as const, entryPrice: price };
        }
        return order;
      }

      if (order.status === 'OPEN') {
        let isClosed = false;
        if (order.type === 'LONG') {
          if (order.takeProfit && price >= order.takeProfit) {
            updateBalance(order.amount * 1.85, 'TRADE_WIN', `TP Hit: ${order.pair} Long @ ${price.toFixed(2)}`);
            isClosed = true;
          } else if (order.stopLoss && price <= order.stopLoss) {
            isClosed = true;
          }
        } else {
          if (order.takeProfit && price <= order.takeProfit) {
            updateBalance(order.amount * 1.85, 'TRADE_WIN', `TP Hit: ${order.pair} Short @ ${price.toFixed(2)}`);
            isClosed = true;
          } else if (order.stopLoss && price >= order.stopLoss) {
            isClosed = true;
          }
        }

        if (isClosed) {
          archiveTrade(order, price);
          ordersChanged = true;
          return null;
        }
      }
      return order;
    }).filter((o): o is PendingOrder => o !== null);

    if (ordersChanged) setPendingOrders(updatedOrders);
  };

  const handleAnalysis = async () => {
    if (analyzing) return;
    setAnalyzing(true);
    const history = data.map(d => d.value);
    if (history.length > 0) {
      const signal = await getMarketAnalysis(currentPrice, history);
      setMarketSignal(signal);
    }
    setAnalyzing(false);
  };

  const adjustAmount = (delta: number) => setInputAmount(prev => Math.max(0, (Number(prev) || 0) + delta).toString());
  const adjustLimitPrice = (delta: number) => setLimitPrice(prev => Math.max(0, (Number(prev) || 0) + (delta * (selectedPair.volatility / 10))).toFixed(2));

  const initiateTrade = (type: 'LONG' | 'SHORT') => {
    const amount = Number(inputAmount) || 0;
    const price = orderType === 'MARKET' ? currentPrice : Number(limitPrice);
    const tp = takeProfit ? Number(takeProfit) : undefined;
    const sl = stopLoss ? Number(stopLoss) : undefined;

    const tradeAmountInUGX = amount * CURRENCY_CONFIG[currency].rate;
    const feeInUGX = tradeAmountInUGX * 0.001;
    
    if ((tradeAmountInUGX + feeInUGX) > user.balance) return alert("Insufficient balance!");

    setPendingTrade({
      type, orderType, amount, price, takeProfit: tp, stopLoss: sl,
      fee: amount * 0.001, potentialProfit: amount * 0.85,
      totalCommitment: amount + (amount * 0.001), roi: 85
    });
    setPinValue('');
    setShowPinEntry(false);
  };

  const handleConfirmOrder = () => {
    setShowPinEntry(true);
  };

  const finalizeTrade = () => {
    if (!pendingTrade || pinValue.length < 4) return;
    
    const tradeAmountInUGX = pendingTrade.amount * CURRENCY_CONFIG[currency].rate;
    updateBalance(-(tradeAmountInUGX + (tradeAmountInUGX * 0.001)), 'TRADE_LOSS', `${pendingTrade.orderType} Position: ${selectedPair.symbol}`);

    if (pendingTrade.orderType === 'LIMIT') {
      setPendingOrders(prev => [...prev, {
        id: Math.random().toString(36).substr(2, 9),
        pair: selectedPair.symbol,
        type: pendingTrade.type,
        orderType: 'LIMIT',
        amount: tradeAmountInUGX,
        entryPrice: 0, 
        targetPrice: pendingTrade.price,
        takeProfit: pendingTrade.takeProfit,
        stopLoss: pendingTrade.stopLoss,
        status: 'PENDING',
        timestamp: new Date().toLocaleTimeString()
      }]);
    } else {
      setPendingOrders(prev => [...prev, {
        id: Math.random().toString(36).substr(2, 9),
        pair: selectedPair.symbol,
        type: pendingTrade.type,
        orderType: 'MARKET',
        amount: tradeAmountInUGX,
        entryPrice: currentPrice,
        targetPrice: 0,
        takeProfit: pendingTrade.takeProfit,
        stopLoss: pendingTrade.stopLoss,
        status: 'OPEN',
        timestamp: new Date().toLocaleTimeString()
      }]);
    }
    
    setPendingTrade(null);
    setShowPinEntry(false);
    setPinValue('');
    setOpenSections(prev => ({ ...prev, portfolio: true }));
  };

  const addPinDigit = (digit: string) => {
    if (pinValue.length < 4) setPinValue(prev => prev + digit);
  };

  const deletePinDigit = () => {
    setPinValue(prev => prev.slice(0, -1));
  };

  const cancelOrder = (id: string) => {
    setPendingOrders(prev => {
      const order = prev.find(o => o.id === id);
      if (order) {
        if (order.status === 'PENDING') {
          updateBalance(order.amount, 'TRADE_WIN', `Refund: Order Canceled`);
        } else if (order.status === 'OPEN') {
          const pnl = calculatePNL(order);
          updateBalance(Math.max(0, order.amount + pnl), 'TRADE_WIN', `Position Closed`);
          archiveTrade(order, currentPrice);
        }
      }
      return prev.filter(o => o.id !== id);
    });
  };

  const calculatePNL = (order: PendingOrder) => {
    if (order.status !== 'OPEN') return 0;
    const ratio = (currentPrice - order.entryPrice) / order.entryPrice;
    return order.type === 'LONG' ? ratio * order.amount : -ratio * order.amount;
  };

  const orderBookData = useMemo(() => {
    const levels = 6;
    const spread = currentPrice * 0.0004;
    const asks: OrderBookLevel[] = [];
    const bids: OrderBookLevel[] = [];
    let askT = 0, bidT = 0;
    for (let i = 0; i < levels; i++) {
      const ap = currentPrice + spread + (i * spread * 2);
      const aa = Math.random() * 5 + 0.1;
      askT += aa;
      asks.unshift({ price: ap, amount: aa, total: askT });
      const bp = currentPrice - spread - (i * spread * 2);
      const ba = Math.random() * 5 + 0.1;
      bidT += ba;
      bids.push({ price: bp, amount: ba, total: bidT });
    }
    return { asks, bids, maxTotal: Math.max(askT, bidT) };
  }, [currentPrice]);

  return (
    <div className="p-4 pb-24 h-full overflow-y-auto animate-fade-in bg-[#0f172a]">
      {/* Network HUD */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        <div className="bg-slate-900/60 p-3 rounded-2xl border border-white/5 flex flex-col justify-center">
          <div className="flex items-center gap-2 mb-1">
            <Network size={12} className={isConnected ? "text-emerald-500" : "text-rose-500"} />
            <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Connectivity</span>
          </div>
          <p className="text-[10px] font-mono font-bold text-slate-300">{isConnected ? 'SECURED' : 'OFFLINE'}</p>
        </div>
        <div className="bg-slate-900/60 p-3 rounded-2xl border border-white/5 flex flex-col justify-center">
          <div className="flex items-center gap-2 mb-1">
            <Activity size={12} className="text-brand-primary" />
            <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Latency</span>
          </div>
          <p className="text-[10px] font-mono font-bold text-slate-300">{latency}ms</p>
        </div>
        <div className="bg-slate-900/60 p-3 rounded-2xl border border-white/5 flex flex-col justify-center">
          <div className="flex items-center gap-2 mb-1">
            <Gauge size={12} className="text-blue-500" />
            <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Uptime</span>
          </div>
          <p className="text-[10px] font-mono font-bold text-slate-300">99.98%</p>
        </div>
        <div className="bg-slate-900/60 p-3 rounded-2xl border border-white/5 flex flex-col justify-center">
          <div className="flex items-center gap-2 mb-1">
            <ShieldCheck size={12} className="text-emerald-500" />
            <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Status</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></div>
            <span className="text-[10px] font-black text-emerald-500 uppercase">Live</span>
          </div>
        </div>
      </div>

      {/* Symbol Selector Header */}
      <div className="flex justify-between items-center mb-6 bg-slate-900/40 p-4 rounded-[2rem] border border-white/5 shadow-2xl backdrop-blur-md">
        <div className="relative">
          <button 
            onClick={() => setShowPairSelector(!showPairSelector)} 
            className="flex items-center gap-4 group"
          >
            <div className="w-12 h-12 bg-slate-800 rounded-2xl flex items-center justify-center border border-white/10 group-hover:bg-brand-primary/10 transition-colors">
              <TrendingUp size={24} className="text-brand-primary" />
            </div>
            <div className="text-left">
              <h2 className="text-2xl font-black text-white flex items-center gap-2 leading-none">{selectedPair.symbol} <ChevronDown size={18} className="text-slate-500" /></h2>
              <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest mt-1">{selectedPair.name}</p>
            </div>
          </button>
          
          {showPairSelector && (
            <div className="absolute top-full left-0 mt-4 w-64 bg-slate-900 border border-slate-800 rounded-[2rem] shadow-[0_20px_60px_rgba(0,0,0,0.5)] z-50 overflow-hidden backdrop-blur-xl">
              {TRADING_PAIRS.map(pair => (
                <button 
                  key={pair.symbol} 
                  onClick={() => { setSelectedPair(pair); setShowPairSelector(false); setData([]); }} 
                  className={`w-full text-left px-6 py-4 hover:bg-white/5 flex justify-between items-center transition-all ${selectedPair.symbol === pair.symbol ? 'bg-brand-primary/10' : ''}`}
                >
                  <div>
                    <div className="font-black text-sm text-white">{pair.symbol}</div>
                    <div className="text-[9px] text-slate-500 font-bold uppercase">{pair.name}</div>
                  </div>
                  {selectedPair.symbol === pair.symbol && <CheckCircle2 size={16} className="text-brand-primary" />}
                </button>
              ))}
            </div>
          )}
        </div>
        
        <div className="text-right">
             <p className={`font-mono text-4xl font-black tabular-nums transition-all duration-150 ${pricePulse ? 'scale-105' : 'scale-100'} ${priceDirection === 'UP' ? 'text-emerald-400' : 'text-rose-400'}`}>
               ${currentPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
             </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        
        {/* Market Analysis Group */}
        <div className="space-y-4">
          <button onClick={() => toggleSection('analysis')} className="w-full flex items-center justify-between p-5 bg-slate-900/60 rounded-[2rem] border border-white/5 shadow-lg">
            <div className="flex items-center gap-4">
              <div className="p-2.5 bg-brand-primary/10 rounded-xl border border-brand-primary/20">
                <BarChart2 size={20} className="text-brand-primary" />
              </div>
              <h3 className="text-white font-black text-xs uppercase tracking-[0.2em]">Market Intelligence</h3>
            </div>
            {openSections.analysis ? <ChevronUp size={20} className="text-slate-500" /> : <ChevronDown size={20} className="text-slate-500" />}
          </button>

          {openSections.analysis && (
            <div className="space-y-4 animate-slide-down">
              <div className="bg-slate-900/40 rounded-[2.5rem] p-6 h-80 border border-white/5 shadow-2xl relative overflow-hidden">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data}>
                    <defs>
                      <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={priceDirection === 'UP' ? '#10b981' : '#f43f5e'} stopOpacity={0.4}/>
                        <stop offset="95%" stopColor="#000" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#ffffff03" vertical={false} />
                    <XAxis dataKey="time" hide />
                    <YAxis domain={['auto', 'auto']} hide />
                    <Area type="monotone" dataKey="value" stroke={priceDirection === 'UP' ? '#10b981' : '#f43f5e'} strokeWidth={3} fillOpacity={1} fill="url(#chartGrad)" isAnimationActive={false} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              {/* AI Insight Card */}
              <div className="bg-slate-900/40 rounded-[2.5rem] p-6 border border-white/5">
                {!marketSignal ? (
                  <button onClick={handleAnalysis} disabled={analyzing || !isConnected} className="w-full flex items-center justify-between">
                    <div className="flex items-center gap-5">
                      <div className="w-16 h-16 bg-brand-primary/10 rounded-2xl flex items-center justify-center border border-brand-primary/20">
                        <BrainCircuit size={32} className={`text-brand-primary ${analyzing ? 'animate-pulse' : ''}`} />
                      </div>
                      <div className="text-left">
                        <h4 className="text-white font-black text-sm uppercase">AI Technical Scan</h4>
                        <p className="text-[10px] text-slate-500 font-bold uppercase mt-1 tracking-widest">{analyzing ? 'Processing patterns...' : 'Analyze market volatility'}</p>
                      </div>
                    </div>
                    {analyzing ? <div className="w-8 h-8 border-4 border-brand-primary border-t-transparent rounded-full animate-spin"></div> : <ArrowRight size={20} className="text-slate-500" />}
                  </button>
                ) : (
                  <div className="animate-fade-in space-y-4">
                    <div className="flex items-center justify-between">
                      <div className={`px-4 py-1.5 rounded-full border text-[10px] font-black uppercase tracking-widest ${marketSignal.signal.includes('BUY') ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border-rose-500/20'}`}>
                        Gemini Signal: {marketSignal.signal.replace('_', ' ')}
                      </div>
                      <button onClick={handleAnalysis} className="text-slate-500 hover:text-white"><RefreshCw size={14} /></button>
                    </div>
                    <p className="text-xs text-slate-300 font-medium leading-relaxed italic">"{marketSignal.reasoning}"</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Execution Terminal Group */}
        <div className="space-y-4">
          <button onClick={() => toggleSection('execution')} className="w-full flex items-center justify-between p-5 bg-slate-900/60 rounded-[2rem] border border-white/5 shadow-lg">
            <div className="flex items-center gap-4">
              <div className="p-2.5 bg-emerald-500/10 rounded-xl border border-emerald-500/20">
                <Layout size={20} className="text-emerald-500" />
              </div>
              <h3 className="text-white font-black text-xs uppercase tracking-[0.2em]">Execution Terminal</h3>
            </div>
            {openSections.execution ? <ChevronUp size={20} className="text-slate-500" /> : <ChevronDown size={20} className="text-slate-500" />}
          </button>

          {openSections.execution && (
            <div className="space-y-4 animate-slide-down">
              <div className="bg-slate-900/40 rounded-[2.5rem] p-8 border border-white/5 shadow-2xl space-y-8">
                
                {/* Visual Tab Switcher */}
                <div className="grid grid-cols-2 gap-4 p-1.5 bg-slate-950 rounded-[1.8rem] border border-slate-800">
                    <button 
                        onClick={() => setOrderType('MARKET')} 
                        className={`py-4 rounded-[1.4rem] text-[11px] font-black uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-2 ${orderType === 'MARKET' ? 'bg-emerald-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-400'}`}
                    >
                        <Zap size={16} /> Market
                    </button>
                    <button 
                        onClick={() => setOrderType('LIMIT')} 
                        className={`py-4 rounded-[1.4rem] text-[11px] font-black uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-2 ${orderType === 'LIMIT' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-400'}`}
                    >
                        <Target size={16} /> Limit Order
                    </button>
                </div>

                <div className="space-y-6">
                    {/* Amount Input Block */}
                    <div className="space-y-3">
                        <div className="flex justify-between items-center px-1">
                            <label className="text-slate-500 text-[10px] font-black uppercase tracking-widest">Stake Amount ({currency})</label>
                            <span className="text-[9px] text-slate-600 font-bold">Balance: {formatAmount(user.balance)}</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <button onClick={() => adjustAmount(-1000)} className="w-16 h-16 bg-slate-950 border border-slate-800 rounded-2xl text-slate-500 hover:text-white transition-all"><Minus size={24} /></button>
                            <input 
                                type="number" 
                                value={inputAmount} 
                                onChange={(e) => setInputAmount(e.target.value)} 
                                className="flex-1 bg-slate-950 border border-slate-800 rounded-3xl py-6 text-white font-black text-3xl text-center outline-none focus:border-brand-primary transition-all shadow-inner tabular-nums" 
                            />
                            <button onClick={() => adjustAmount(1000)} className="w-16 h-16 bg-slate-950 border border-slate-800 rounded-2xl text-slate-500 hover:text-white transition-all"><Plus size={24} /></button>
                        </div>
                    </div>

                    {/* Limit Price Input (Only if Limit) */}
                    {orderType === 'LIMIT' && (
                        <div className="space-y-3 animate-fade-in">
                            <label className="text-slate-500 text-[10px] font-black uppercase tracking-widest ml-1">Target Entry Price ($)</label>
                            <div className="flex items-center gap-3">
                                <button onClick={() => adjustLimitPrice(-1)} className="w-14 h-14 bg-slate-950 border border-slate-800 rounded-2xl text-slate-500"><Minus size={18} /></button>
                                <input type="number" value={limitPrice} onChange={(e) => setLimitPrice(e.target.value)} className="flex-1 bg-slate-950 border border-slate-800 rounded-2xl py-5 text-brand-primary font-black text-xl text-center shadow-inner" placeholder="0.00" />
                                <button onClick={() => adjustLimitPrice(1)} className="w-14 h-14 bg-slate-950 border border-slate-800 rounded-2xl text-slate-500"><Plus size={18} /></button>
                            </div>
                        </div>
                    )}

                    {/* Risk Management Group: TP / SL */}
                    <div className="bg-slate-950/60 p-6 rounded-[2rem] border border-white/5 space-y-5">
                        <div className="flex items-center gap-2 mb-1 px-1">
                            <ShieldCheck size={16} className="text-brand-primary" />
                            <h4 className="text-[10px] font-black text-white uppercase tracking-widest">Risk Management (Optional)</h4>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-emerald-500/60 text-[9px] font-black uppercase tracking-widest ml-1">Take Profit ($)</label>
                                <input 
                                    type="number" 
                                    value={takeProfit} 
                                    onChange={e => setTakeProfit(e.target.value)} 
                                    placeholder="High" 
                                    className="w-full bg-slate-900 border border-slate-800 rounded-xl py-3 px-4 text-emerald-400 font-bold text-sm focus:border-emerald-500 outline-none"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-rose-500/60 text-[9px] font-black uppercase tracking-widest ml-1">Stop Loss ($)</label>
                                <input 
                                    type="number" 
                                    value={stopLoss} 
                                    onChange={e => setStopLoss(e.target.value)} 
                                    placeholder="Low" 
                                    className="w-full bg-slate-900 border border-slate-800 rounded-xl py-3 px-4 text-rose-400 font-bold text-sm focus:border-rose-500 outline-none"
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Execution Buttons */}
                <div className="grid grid-cols-2 gap-5">
                    <button onClick={() => initiateTrade('LONG')} className="h-32 bg-emerald-600 rounded-[2rem] shadow-2xl active:scale-95 transition-all flex flex-col items-center justify-center border-b-4 border-emerald-700">
                        <span className="text-white font-black text-2xl uppercase tracking-[0.1em]">BUY</span>
                        <span className="text-[9px] text-white/60 font-black uppercase mt-1 tracking-widest">Long Position</span>
                    </button>
                    <button onClick={() => initiateTrade('SHORT')} className="h-32 bg-rose-600 rounded-[2rem] shadow-2xl active:scale-95 transition-all flex flex-col items-center justify-center border-b-4 border-rose-700">
                        <span className="text-white font-black text-2xl uppercase tracking-[0.1em]">SELL</span>
                        <span className="text-[9px] text-white/60 font-black uppercase mt-1 tracking-widest">Short Position</span>
                    </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Portfolios and History sections stay relatively same structure but must follow PIN logic */}
        <div className="space-y-4">
            <button onClick={() => toggleSection('portfolio')} className="w-full flex items-center justify-between p-5 bg-slate-900/60 rounded-[2rem] border border-white/5 shadow-lg">
                <div className="flex items-center gap-4">
                    <div className="p-2.5 bg-blue-500/10 rounded-xl border border-blue-500/20">
                        <Layers size={20} className="text-blue-500" />
                    </div>
                    <h3 className="text-white font-black text-xs uppercase tracking-[0.2em]">Open Positions</h3>
                </div>
                {openSections.portfolio ? <ChevronUp size={20} className="text-slate-500" /> : <ChevronDown size={20} className="text-slate-500" />}
            </button>
            {openSections.portfolio && (
                <div className="animate-slide-down space-y-4">
                    {pendingOrders.length === 0 ? (
                        <div className="bg-slate-900/40 rounded-[2.5rem] p-12 border border-white/5 text-center opacity-60">
                            <ShieldX size={48} className="text-slate-800 mx-auto mb-4" />
                            <p className="text-[10px] text-slate-600 font-bold uppercase tracking-widest">No active market risk</p>
                        </div>
                    ) : (
                        pendingOrders.map(order => (
                            <div key={order.id} className="p-6 rounded-[2rem] border border-white/5 bg-slate-900/40 flex items-center justify-between relative overflow-hidden group">
                                <div className="absolute inset-y-0 left-0 w-1.5" style={{ backgroundColor: order.type === 'LONG' ? '#10b981' : '#f43f5e' }}></div>
                                <div>
                                    <div className="flex items-center gap-3">
                                        <span className="text-sm font-black text-white uppercase">{order.pair}</span>
                                        <span className={`text-[9px] font-black px-1.5 py-0.5 rounded ${order.type === 'LONG' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'}`}>{order.type}</span>
                                    </div>
                                    <p className="text-[9px] text-slate-500 font-bold uppercase mt-1">Entry: ${order.status === 'PENDING' ? order.targetPrice : order.entryPrice.toFixed(2)}</p>
                                </div>
                                <div className="flex items-center gap-4">
                                    <div className="text-right">
                                        <div className={`text-lg font-black tabular-nums ${calculatePNL(order) >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                                            {formatAmount(calculatePNL(order))}
                                        </div>
                                        <div className="text-[8px] font-black text-slate-600 uppercase tracking-widest">Floating P&L</div>
                                    </div>
                                    <button onClick={() => cancelOrder(order.id)} className="w-10 h-10 bg-slate-800 rounded-xl text-slate-500 hover:text-white hover:bg-rose-600 transition-all flex items-center justify-center">
                                        <X size={18} />
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            )}
        </div>

        {/* Trade History */}
        <div className="space-y-4">
          <button onClick={() => toggleSection('history')} className="w-full flex items-center justify-between p-5 bg-slate-900/60 rounded-[2rem] border border-white/5 shadow-lg">
            <div className="flex items-center gap-4">
              <div className="p-2.5 bg-amber-500/10 rounded-xl border border-amber-500/20">
                <History size={20} className="text-amber-500" />
              </div>
              <h3 className="text-white font-black text-xs uppercase tracking-[0.2em]">Trade History</h3>
            </div>
            {openSections.history ? <ChevronUp size={20} className="text-slate-500" /> : <ChevronDown size={20} className="text-slate-500" />}
          </button>
          {openSections.history && (
            <div className="animate-slide-down space-y-3">
              {completedTrades.length === 0 ? (
                <div className="text-center py-10 opacity-30 uppercase font-black text-[10px] tracking-widest">No settled trades found</div>
              ) : (
                completedTrades.map(trade => (
                  <div key={trade.id} className="p-5 rounded-3xl border border-white/5 bg-slate-950/20 flex items-center justify-between">
                    <div>
                      <div className="text-xs font-black text-white uppercase">{trade.pair} • {trade.type}</div>
                      <p className="text-[9px] text-slate-600 font-bold mt-1">Entry: ${trade.entryPrice.toFixed(2)} • Exit: ${trade.exitPrice.toFixed(2)}</p>
                    </div>
                    <div className="text-right">
                      <div className={`text-sm font-black tabular-nums ${trade.pnl >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {trade.pnl >= 0 ? '+' : ''}{formatAmount(trade.pnl)}
                      </div>
                      <div className="text-[8px] font-bold text-slate-700 uppercase tracking-widest">{trade.timestamp}</div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>

      {/* Trade Confirm Modal with PIN Entry */}
      {pendingTrade && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/95 backdrop-blur-2xl animate-fade-in">
              <div className="bg-slate-900 w-full max-w-md rounded-[3rem] border border-white/10 p-10 relative overflow-hidden shadow-2xl">
                  {!showPinEntry ? (
                      <div className="animate-fade-in">
                        <button onClick={() => setPendingTrade(null)} className="absolute top-8 right-8 p-3 bg-slate-800 rounded-2xl text-slate-500 hover:text-white"><X size={22} /></button>
                        <div className="text-center mb-10">
                            <div className={`w-24 h-24 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-2xl ${pendingTrade.type === 'LONG' ? 'bg-emerald-500 text-slate-950' : 'bg-rose-500 text-white'}`}>
                                {pendingTrade.type === 'LONG' ? <TrendingUp size={48} /> : <TrendingDown size={48} />}
                            </div>
                            <h3 className="text-3xl font-black text-white uppercase tracking-tighter">Confirm Position</h3>
                            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-[0.2em] mt-2">Verified Network Terminal</p>
                        </div>

                        <div className="bg-slate-950/80 p-8 rounded-[2.5rem] border border-white/5 space-y-6 shadow-inner mb-10">
                            <div className="flex justify-between px-2">
                                <span className="text-[10px] font-black text-slate-500 uppercase">Stake</span>
                                <span className="text-white font-black text-sm">{formatAmount(pendingTrade.amount * CURRENCY_CONFIG[currency].rate)}</span>
                            </div>
                            <div className="flex justify-between px-2">
                                <span className="text-[10px] font-black text-slate-500 uppercase">Settlement</span>
                                <span className="text-brand-primary font-black text-sm">{formatAmount(pendingTrade.totalCommitment * CURRENCY_CONFIG[currency].rate)}</span>
                            </div>
                        </div>

                        <button 
                            onClick={handleConfirmOrder} 
                            className={`w-full py-6 rounded-2xl font-black uppercase text-sm tracking-[0.2em] shadow-2xl transition-all active:scale-95 ${pendingTrade.type === 'LONG' ? 'bg-emerald-500 text-slate-950' : 'bg-rose-500 text-white'}`}
                        >
                            Confirm & Next
                        </button>
                      </div>
                  ) : (
                      <div className="animate-fade-in space-y-8">
                          <button onClick={() => setShowPinEntry(false)} className="flex items-center gap-2 text-slate-500 hover:text-white text-xs font-black uppercase"><ArrowLeft size={16} /> Back</button>
                          <div className="text-center">
                              <div className="w-16 h-16 bg-emerald-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-emerald-500/20">
                                  <Lock size={28} className="text-emerald-500" />
                              </div>
                              <h2 className="text-xl font-black text-white uppercase tracking-tighter">Secure Approval</h2>
                              <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em] mt-1">Enter Mobile Money PIN</p>
                          </div>

                          <div className="bg-slate-950/80 p-5 rounded-[2rem] border border-white/5 space-y-8 shadow-2xl">
                              <div className="flex justify-center gap-3">
                                  {[0, 1, 2, 3].map((i) => (
                                      <div key={i} className={`w-12 h-14 rounded-xl border-2 transition-all flex items-center justify-center ${pinValue.length > i ? 'border-brand-primary bg-brand-primary/10' : 'border-slate-800 bg-slate-900'}`}>
                                          {pinValue[i] ? <div className="w-3 h-3 bg-brand-primary rounded-full animate-in zoom-in"></div> : null}
                                      </div>
                                  ))}
                              </div>

                              <div className="grid grid-cols-3 gap-2">
                                  {['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '✓'].map((key) => (
                                      <button
                                          key={key}
                                          type="button"
                                          onClick={() => {
                                              if (key === 'C') deletePinDigit();
                                              else if (key === '✓') finalizeTrade();
                                              else addPinDigit(key);
                                          }}
                                          className={`h-12 rounded-xl flex items-center justify-center font-black text-lg ${key === '✓' ? 'bg-emerald-600 text-white' : key === 'C' ? 'bg-slate-800 text-slate-400' : 'bg-slate-900/50 text-white'}`}
                                      >
                                          {key === '✓' ? <CheckCircle2 size={20} /> : key}
                                      </button>
                                  ))}
                              </div>
                          </div>
                      </div>
                  )}
              </div>
          </div>
      )}
    </div>
  );
};

export default Trading;
