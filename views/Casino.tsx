
import React, { useState, useEffect, useRef } from 'react';
import { UserState, Transaction, Currency } from '../types';
import { 
  Dices, 
  ArrowUp, 
  ArrowDown, 
  Rocket, 
  Flame, 
  Target, 
  ShieldCheck, 
  BadgeCheck, 
  Info, 
  ChevronRight, 
  History, 
  Search, 
  Filter, 
  ArrowLeft,
  Zap,
  Star,
  Trophy,
  Sparkles,
  Coins,
  RefreshCw,
  Hand,
  RotateCcw,
  CirclePlay,
  LayoutGrid,
  Gamepad
} from 'lucide-react';
import { CURRENCY_CONFIG } from '../constants';

interface CasinoProps {
  user: UserState;
  updateBalance: (amount: number, type: Transaction['type'], desc: string) => void;
  formatAmount: (amount: number) => string;
  currency: Currency;
}

type GameId = 'AVIATOR' | 'HIGHLOW' | 'CHICKEN' | 'SPACE' | 'FIGHTING' | 'FIREWORKS' | 'AZTEC' | 'PUMPY' | 'NEKO' | 'LIGHTNING' | 'DICEDUEL' | 'ROULETTE' | 'BLACKJACK' | 'LUCKYWHEEL' | 'POKER' | 'BACCARAT' | 'MINES';

interface GameInfo {
  id: GameId;
  name: string;
  category: 'Crash' | 'Slots' | 'Arcade' | 'Casual' | 'Board' | 'Table';
  image: string;
  isNew?: boolean;
  provider?: string;
}

const GAMES: GameInfo[] = [
  { id: 'AVIATOR', name: 'Aviator Pro', category: 'Crash', image: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&q=80', provider: 'Spribe', isNew: true },
  { id: 'LUCKYWHEEL', name: 'Lucky Wheel', category: 'Arcade', image: 'https://images.unsplash.com/photo-1596838132731-dd93c85d824d?auto=format&fit=crop&q=80', provider: 'EK Originals', isNew: true },
  { id: 'MINES', name: 'Diamond Mines', category: 'Arcade', image: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&q=80', isNew: true },
  { id: 'ROULETTE', name: 'Elite Roulette', category: 'Table', image: 'https://images.unsplash.com/photo-1596838132731-dd93c85d824d?auto=format&fit=crop&q=80', isNew: true },
  { id: 'BLACKJACK', name: 'Blackjack 21', category: 'Table', image: 'https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?auto=format&fit=crop&q=80', isNew: true },
  { id: 'POKER', name: 'Video Poker', category: 'Table', image: 'https://images.unsplash.com/photo-1511193311914-0346f16efe90?auto=format&fit=crop&q=80', isNew: true },
  { id: 'BACCARAT', name: 'Baccarat Squeeze', category: 'Table', image: 'https://images.unsplash.com/photo-1511193311914-0346f16efe90?auto=format&fit=crop&q=80', isNew: true },
  { id: 'AZTEC', name: 'Aztec Gold Slots', category: 'Slots', image: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&q=80', isNew: true },
  { id: 'DICEDUEL', name: 'Dice Duel', category: 'Table', image: 'https://images.unsplash.com/photo-1511193311914-0346f16efe90?auto=format&fit=crop&q=80', isNew: true },
  { id: 'CHICKEN', name: 'Mad West Chicken', category: 'Slots', image: 'https://images.unsplash.com/photo-1588127333419-b9d7de223dcf?auto=format&fit=crop&q=80', isNew: false },
  { id: 'SPACE', name: 'Space Colonization', category: 'Slots', image: 'https://images.unsplash.com/photo-1614728894747-a83421e2b9c9?auto=format&fit=crop&q=80', isNew: false },
  { id: 'FIGHTING', name: 'King Of Fighting', category: 'Arcade', image: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&q=80', isNew: true },
  { id: 'PUMPY', name: 'Pumpy', category: 'Casual', image: 'https://images.unsplash.com/photo-1611606063065-ee7946f0787a?auto=format&fit=crop&q=80', isNew: true },
  { id: 'NEKO', name: 'Neko\'s Marbles Blitz', category: 'Board', image: 'https://images.unsplash.com/photo-1593085512500-5d55148d6f0d?auto=format&fit=crop&q=80', isNew: true },
  { id: 'LIGHTNING', name: 'Lightning Rush', category: 'Arcade', image: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&q=80', isNew: true },
  { id: 'HIGHLOW', name: 'High/Low Extreme', category: 'Table', image: 'https://images.unsplash.com/photo-1502086223501-7ea2443f84fd?auto=format&fit=crop&q=80', isNew: false },
];

const SLOT_SYMBOLS = ['🍋', '🍒', '🔔', '💎', '7️⃣', '🎰', '🍇', '🍉'];

const Casino: React.FC<CasinoProps> = ({ user, updateBalance, formatAmount, currency }) => {
  const [view, setView] = useState<'LOBBY' | 'PLAYING'>('LOBBY');
  const [selectedGame, setSelectedGame] = useState<GameInfo | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Universal Betting State
  const [betAmount, setBetAmount] = useState<string>('5000');
  const [multiplier, setMultiplier] = useState(1.00);
  
  // Aviator Specific
  const [aviatorState, setAviatorState] = useState<'IDLE' | 'FLYING' | 'CRASHED' | 'CASHED_OUT'>('IDLE');
  const [aviatorHistory, setAviatorHistory] = useState<number[]>([1.24, 4.56, 1.02, 12.89, 2.33, 1.50]);
  
  // HighLow Specific
  const [baseNumber, setBaseNumber] = useState<number>(50);
  const [hlResult, setHlResult] = useState<string | null>(null);
  const [hlSpinning, setHlSpinning] = useState(false);

  // Slot Specific
  const [reels, setReels] = useState<string[][]>([['💎', '💎', '💎'], ['💎', '💎', '💎'], ['💎', '💎', '💎']]);
  const [isSpinning, setIsSpinning] = useState(false);
  const [slotResult, setSlotResult] = useState<{ win: boolean; amount: number } | null>(null);

  // Dice Duel Specific
  const [dicePlayer, setDicePlayer] = useState<number[]>([1, 1]);
  const [diceDealer, setDiceDealer] = useState<number[]>([1, 1]);
  const [diceRolling, setDiceRolling] = useState(false);

  // Roulette Specific
  const [rouletteSpinning, setRouletteSpinning] = useState(false);
  const [rouletteTarget, setRouletteTarget] = useState<{ number: number; color: 'RED' | 'BLACK' | 'GREEN' } | null>(null);
  const [rouletteBet, setRouletteBet] = useState<'RED' | 'BLACK' | 'EVEN' | 'ODD' | null>(null);

  // Blackjack Specific
  const [bjPlayerHand, setBjPlayerHand] = useState<number[]>([]);
  const [bjDealerHand, setBjDealerHand] = useState<number[]>([]);
  const [bjStatus, setBjStatus] = useState<'IDLE' | 'PLAYING' | 'WON' | 'LOST' | 'PUSH'>('IDLE');

  // Poker Specific
  const [pokerHand, setPokerHand] = useState<{ suit: string; value: number; label: string; held: boolean }[]>([]);
  const [pokerStatus, setPokerStatus] = useState<'IDLE' | 'DEALT' | 'FINISHED'>('IDLE');
  const [pokerResult, setPokerResult] = useState<string>('');

  // Baccarat Specific
  const [bacPlayerHand, setBacPlayerHand] = useState<number[]>([]);
  const [bacBankerHand, setBacBankerHand] = useState<number[]>([]);
  const [bacStatus, setBacStatus] = useState<'IDLE' | 'PLAYING' | 'FINISHED'>('IDLE');
  const [bacResult, setBacResult] = useState<'PLAYER' | 'BANKER' | 'TIE' | null>(null);
  const [bacBet, setBacBet] = useState<'PLAYER' | 'BANKER' | 'TIE' | null>(null);

  // Mines Specific
  const [minesGrid, setMinesGrid] = useState<{ isMine: boolean; revealed: boolean }[]>([]);
  const [minesCount, setMinesCount] = useState(3);
  const [minesStatus, setMinesStatus] = useState<'IDLE' | 'PLAYING' | 'WON' | 'LOST'>('IDLE');
  const [minesGemsFound, setMinesGemsFound] = useState(0);

  // Lucky Wheel Specific
  const [wheelSpinning, setWheelSpinning] = useState(false);
  const [wheelRotation, setWheelRotation] = useState(0);
  const [wheelResult, setWheelResult] = useState<{ multiplier: number; label: string } | null>(null);

  const WHEEL_SEGMENTS = [
    { multiplier: 0, label: '0x', color: 'bg-slate-800' },
    { multiplier: 1.5, label: '1.5x', color: 'bg-emerald-600' },
    { multiplier: 0.5, label: '0.5x', color: 'bg-slate-700' },
    { multiplier: 2, label: '2x', color: 'bg-blue-600' },
    { multiplier: 0, label: '0x', color: 'bg-slate-800' },
    { multiplier: 5, label: '5x', color: 'bg-brand-primary' },
    { multiplier: 1.2, label: '1.2x', color: 'bg-emerald-500' },
    { multiplier: 0, label: '0x', color: 'bg-slate-800' },
  ];

  const requestRef = useRef<number>(0);
  const startTimeRef = useRef<number>(0);
  const crashPointRef = useRef<number>(0);

  const filteredGames = GAMES.filter(g => 
    g.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    g.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const convertToUGX = (val: string) => {
    const config = CURRENCY_CONFIG[currency];
    return Math.max(0, Number(val)) * config.rate;
  };

  const handleGameSelect = (game: GameInfo) => {
    setSelectedGame(game);
    setView('PLAYING');
    setSlotResult(null);
    setHlResult(null);
    setBjStatus('IDLE');
    setPokerStatus('IDLE');
    setBacStatus('IDLE');
    setMinesStatus('IDLE');
    setRouletteTarget(null);
    setRouletteBet(null);
    setWheelResult(null);
  };

  // --- AVIATOR ---
  const startAviator = () => {
    const betUGX = convertToUGX(betAmount);
    if (betUGX > user.balance) return alert("Insufficient funds.");
    if (betUGX <= 0) return;
    updateBalance(-betUGX, 'GAME_LOSS', 'Aviator Bet Placed');
    setAviatorState('FLYING');
    setMultiplier(1.00);
    crashPointRef.current = Math.random() > 0.05 ? Math.max(1.01, 0.99 / Math.max(Math.random(), 0.01)) : 1.00;
    if (crashPointRef.current > 50) crashPointRef.current = 50; 
    startTimeRef.current = Date.now();
    requestRef.current = requestAnimationFrame(aviatorLoop);
  };

  const aviatorLoop = () => {
    const now = Date.now();
    const elapsed = (now - startTimeRef.current) / 1000;
    const currentMult = 1 + (elapsed * 0.1) + (elapsed * elapsed * 0.05);
    if (currentMult >= crashPointRef.current) {
      setMultiplier(crashPointRef.current);
      setAviatorState('CRASHED');
      setAviatorHistory(prev => [crashPointRef.current, ...prev].slice(0, 10));
      cancelAnimationFrame(requestRef.current);
    } else {
      setMultiplier(currentMult);
      requestRef.current = requestAnimationFrame(aviatorLoop);
    }
  };

  const cashOut = () => {
    if (aviatorState !== 'FLYING') return;
    cancelAnimationFrame(requestRef.current);
    const winAmountUGX = convertToUGX(betAmount) * multiplier;
    setAviatorState('CASHED_OUT');
    updateBalance(winAmountUGX, 'GAME_WIN', `Aviator Cashout @ ${multiplier.toFixed(2)}x`);
  };

  // --- ROULETTE ---
  const playRoulette = (bet: 'RED' | 'BLACK' | 'EVEN' | 'ODD') => {
    const betUGX = convertToUGX(betAmount);
    if (betUGX > user.balance) return alert("Insufficient funds.");
    setRouletteSpinning(true);
    setRouletteTarget(null);
    setRouletteBet(bet);
    updateBalance(-betUGX, 'GAME_LOSS', `Roulette Bet: ${bet}`);
    
    setTimeout(() => {
      const num = Math.floor(Math.random() * 37);
      const isRed = [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36].includes(num);
      const isGreen = num === 0;
      const targetColor = isGreen ? 'GREEN' : isRed ? 'RED' : 'BLACK';
      
      setRouletteTarget({ number: num, color: targetColor });
      setRouletteSpinning(false);

      let won = false;
      if (bet === 'RED' && targetColor === 'RED') won = true;
      if (bet === 'BLACK' && targetColor === 'BLACK') won = true;
      if (bet === 'EVEN' && num !== 0 && num % 2 === 0) won = true;
      if (bet === 'ODD' && num % 2 !== 0) won = true;

      if (won) {
        updateBalance(betUGX * 2, 'GAME_WIN', 'Roulette Win');
      }
    }, 2000);
  };

  // --- BLACKJACK ---
  const startBlackjack = () => {
    const betUGX = convertToUGX(betAmount);
    if (betUGX > user.balance) return alert("Insufficient funds.");
    updateBalance(-betUGX, 'GAME_LOSS', 'Blackjack Ante');
    const p1 = Math.floor(Math.random() * 10) + 1;
    const p2 = Math.floor(Math.random() * 10) + 1;
    const d1 = Math.floor(Math.random() * 10) + 1;
    setBjPlayerHand([p1, p2]);
    setBjDealerHand([d1]);
    setBjStatus('PLAYING');
  };

  const bjHit = () => {
    const card = Math.floor(Math.random() * 10) + 1;
    const newHand = [...bjPlayerHand, card];
    setBjPlayerHand(newHand);
    const sum = newHand.reduce((a, b) => a + b, 0);
    if (sum > 21) setBjStatus('LOST');
  };

  const bjStand = () => {
    let dHand = [...bjDealerHand];
    while (dHand.reduce((a, b) => a + b, 0) < 17) {
      dHand.push(Math.floor(Math.random() * 10) + 1);
    }
    setBjDealerHand(dHand);
    const pSum = bjPlayerHand.reduce((a, b) => a + b, 0);
    const dSum = dHand.reduce((a, b) => a + b, 0);
    const betUGX = convertToUGX(betAmount);

    if (dSum > 21 || pSum > dSum) {
      setBjStatus('WON');
      updateBalance(betUGX * 2, 'GAME_WIN', 'Blackjack Win');
    } else if (pSum === dSum) {
      setBjStatus('PUSH');
      updateBalance(betUGX, 'GAME_WIN', 'Blackjack Push');
    } else {
      setBjStatus('LOST');
    }
  };

  // --- POKER ---
  const SUITS = ['♠', '♣', '♥', '♦'];
  const VALUES = [
    { v: 2, l: '2' }, { v: 3, l: '3' }, { v: 4, l: '4' }, { v: 5, l: '5' },
    { v: 6, l: '6' }, { v: 7, l: '7' }, { v: 8, l: '8' }, { v: 9, l: '9' },
    { v: 10, l: '10' }, { v: 11, l: 'J' }, { v: 12, l: 'Q' }, { v: 13, l: 'K' }, { v: 14, l: 'A' }
  ];

  const generateCard = () => {
    const suit = SUITS[Math.floor(Math.random() * SUITS.length)];
    const valObj = VALUES[Math.floor(Math.random() * VALUES.length)];
    return { suit, value: valObj.v, label: valObj.l, held: false };
  };

  const startPoker = () => {
    const betUGX = convertToUGX(betAmount);
    if (betUGX > user.balance) return alert("Insufficient funds.");
    updateBalance(-betUGX, 'GAME_LOSS', 'Video Poker Bet');
    const newHand = Array.from({ length: 5 }, () => generateCard());
    setPokerHand(newHand);
    setPokerStatus('DEALT');
    setPokerResult('');
  };

  const toggleHold = (index: number) => {
    if (pokerStatus !== 'DEALT') return;
    setPokerHand(prev => prev.map((c, i) => i === index ? { ...c, held: !c.held } : c));
  };

  const drawPoker = () => {
    const finalHand = pokerHand.map(c => c.held ? c : generateCard());
    setPokerHand(finalHand);
    setPokerStatus('FINISHED');
    evaluatePokerHand(finalHand);
  };

  const evaluatePokerHand = (hand: any[]) => {
    const values = hand.map(c => c.value).sort((a, b) => a - b);
    const suits = hand.map(c => c.suit);
    const counts: any = {};
    values.forEach(v => counts[v] = (counts[v] || 0) + 1);
    const freq = Object.values(counts).sort((a: any, b: any) => b - a);

    const isFlush = new Set(suits).size === 1;
    let isStraight = true;
    for (let i = 0; i < values.length - 1; i++) {
      if (values[i + 1] !== values[i] + 1) isStraight = false;
    }
    // Ace low straight
    if (!isStraight && values[4] === 14 && values[0] === 2 && values[1] === 3 && values[2] === 4 && values[3] === 5) {
      isStraight = true;
    }

    const betUGX = convertToUGX(betAmount);
    let multiplier = 0;
    let resultName = 'No Pair';

    if (isFlush && isStraight && values[0] === 10) { multiplier = 250; resultName = 'Royal Flush'; }
    else if (isFlush && isStraight) { multiplier = 50; resultName = 'Straight Flush'; }
    else if (freq[0] === 4) { multiplier = 25; resultName = 'Four of a Kind'; }
    else if (freq[0] === 3 && freq[1] === 2) { multiplier = 9; resultName = 'Full House'; }
    else if (isFlush) { multiplier = 6; resultName = 'Flush'; }
    else if (isStraight) { multiplier = 4; resultName = 'Straight'; }
    else if (freq[0] === 3) { multiplier = 3; resultName = 'Three of a Kind'; }
    else if (freq[0] === 2 && freq[1] === 2) { multiplier = 2; resultName = 'Two Pair'; }
    else if (freq[0] === 2) {
      const pairValue = parseInt(Object.keys(counts).find(k => counts[k] === 2) || '0');
      if (pairValue >= 11) { multiplier = 1; resultName = 'Jacks or Better'; }
      else { resultName = 'Low Pair'; }
    }

    setPokerResult(resultName);
    if (multiplier > 0) {
      updateBalance(betUGX * multiplier, 'GAME_WIN', `Poker Win: ${resultName}`);
    }
  };

  // --- BACCARAT ---
  const getBacValue = (val: number) => (val >= 10 ? 0 : val);
  const calcBacTotal = (hand: number[]) => hand.reduce((a, b) => a + getBacValue(b), 0) % 10;

  const playBaccarat = (bet: 'PLAYER' | 'BANKER' | 'TIE') => {
    const betUGX = convertToUGX(betAmount);
    if (betUGX > user.balance) return alert("Insufficient funds.");
    
    setBacStatus('PLAYING');
    setBacBet(bet);
    setBacResult(null);
    updateBalance(-betUGX, 'GAME_LOSS', `Baccarat Bet: ${bet}`);

    setTimeout(() => {
      const p1 = Math.floor(Math.random() * 13) + 1;
      const p2 = Math.floor(Math.random() * 13) + 1;
      const b1 = Math.floor(Math.random() * 13) + 1;
      const b2 = Math.floor(Math.random() * 13) + 1;

      let pHand = [p1, p2];
      let bHand = [b1, b2];

      let pTotal = calcBacTotal(pHand);
      let bTotal = calcBacTotal(bHand);

      // Simplified 3rd card rules
      if (pTotal <= 5 && bTotal < 8) {
        pHand.push(Math.floor(Math.random() * 13) + 1);
        pTotal = calcBacTotal(pHand);
      }
      if (bTotal <= 5 && pTotal < 8) {
        bHand.push(Math.floor(Math.random() * 13) + 1);
        bTotal = calcBacTotal(bHand);
      }

      setBacPlayerHand(pHand);
      setBacBankerHand(bHand);
      setBacStatus('FINISHED');

      let result: 'PLAYER' | 'BANKER' | 'TIE';
      if (pTotal > bTotal) result = 'PLAYER';
      else if (bTotal > pTotal) result = 'BANKER';
      else result = 'TIE';

      setBacResult(result);

      if (bet === result) {
        let mult = result === 'TIE' ? 9 : 2;
        updateBalance(betUGX * mult, 'GAME_WIN', `Baccarat Win: ${result}`);
      }
    }, 1500);
  };

  // --- MINES ---
  const startMines = () => {
    const betUGX = convertToUGX(betAmount);
    if (betUGX > user.balance) return alert("Insufficient funds.");
    
    const grid = Array.from({ length: 25 }, () => ({ isMine: false, revealed: false }));
    let placed = 0;
    while (placed < minesCount) {
      const idx = Math.floor(Math.random() * 25);
      if (!grid[idx].isMine) {
        grid[idx].isMine = true;
        placed++;
      }
    }
    
    setMinesGrid(grid);
    setMinesStatus('PLAYING');
    setMinesGemsFound(0);
    updateBalance(-betUGX, 'GAME_LOSS', 'Mines Bet Placed');
  };

  const revealMine = (idx: number) => {
    if (minesStatus !== 'PLAYING' || minesGrid[idx].revealed) return;
    
    const newGrid = [...minesGrid];
    newGrid[idx].revealed = true;
    setMinesGrid(newGrid);

    if (newGrid[idx].isMine) {
      setMinesStatus('LOST');
    } else {
      const found = minesGemsFound + 1;
      setMinesGemsFound(found);
      // If all gems found (unlikely but possible)
      if (found === 25 - minesCount) {
        cashOutMines();
      }
    }
  };

  const cashOutMines = () => {
    if (minesStatus !== 'PLAYING' || minesGemsFound === 0) return;
    
    const betUGX = convertToUGX(betAmount);
    // Exponential multiplier based on gems found and mines count
    const mult = Math.pow(1.15 + (minesCount * 0.05), minesGemsFound);
    const winAmount = betUGX * mult;
    
    setMinesStatus('WON');
    updateBalance(winAmount, 'GAME_WIN', `Mines Cashout @ ${mult.toFixed(2)}x`);
  };

  // --- SLOTS ---
  const spinSlots = () => {
    const betUGX = convertToUGX(betAmount);
    if (betUGX > user.balance) return alert("Insufficient funds.");
    setIsSpinning(true);
    setSlotResult(null);
    updateBalance(-betUGX, 'GAME_LOSS', `${selectedGame?.name} Spin`);
    
    let spinCount = 0;
    const interval = setInterval(() => {
      setReels(prev => prev.map(row => row.map(() => SLOT_SYMBOLS[Math.floor(Math.random() * SLOT_SYMBOLS.length)])));
      spinCount++;
      if (spinCount >= 15) {
        clearInterval(interval);
        finalizeSlotSpin(betUGX);
      }
    }, 120);
  };

  const finalizeSlotSpin = (betUGX: number) => {
    const finalReels = reels.map(row => row.map(() => SLOT_SYMBOLS[Math.floor(Math.random() * SLOT_SYMBOLS.length)]));
    setReels(finalReels);
    setIsSpinning(false);

    // Simplified win logic: check center row
    const centerRow = finalReels[1];
    const isJackpot = centerRow[0] === centerRow[1] && centerRow[1] === centerRow[2];
    const isPartial = centerRow[0] === centerRow[1] || centerRow[1] === centerRow[2];

    if (isJackpot) {
      const win = betUGX * 15;
      updateBalance(win, 'GAME_WIN', 'SLOT JACKPOT!');
      setSlotResult({ win: true, amount: win });
    } else if (isPartial) {
      const win = betUGX * 2;
      updateBalance(win, 'GAME_WIN', 'SLOT Small Win');
      setSlotResult({ win: true, amount: win });
    } else {
      setSlotResult({ win: false, amount: 0 });
    }
  };

  // --- DICE DUEL ---
  const playDiceDuel = () => {
    const betUGX = convertToUGX(betAmount);
    if (betUGX > user.balance) return alert("Insufficient funds.");
    setDiceRolling(true);
    updateBalance(-betUGX, 'GAME_LOSS', 'Dice Duel Bet');
    setTimeout(() => {
      const p1 = Math.floor(Math.random() * 6) + 1;
      const p2 = Math.floor(Math.random() * 6) + 1;
      const d1 = Math.floor(Math.random() * 6) + 1;
      const d2 = Math.floor(Math.random() * 6) + 1;
      setDicePlayer([p1, p2]);
      setDiceDealer([d1, d2]);
      setDiceRolling(false);
      const pSum = p1 + p2;
      const dSum = d1 + d2;
      if (pSum > dSum) updateBalance(betUGX * 1.9, 'GAME_WIN', 'Won Dice Duel');
      else if (pSum === dSum) updateBalance(betUGX, 'GAME_WIN', 'Dice Duel Push');
    }, 1000);
  };

  // --- LUCKY WHEEL ---
  const spinLuckyWheel = () => {
    const betUGX = convertToUGX(betAmount);
    if (betUGX > user.balance) return alert("Insufficient funds.");
    if (wheelSpinning) return;

    setWheelSpinning(true);
    setWheelResult(null);
    updateBalance(-betUGX, 'GAME_LOSS', 'Lucky Wheel Spin');

    const randomSegment = Math.floor(Math.random() * WHEEL_SEGMENTS.length);
    const segmentAngle = 360 / WHEEL_SEGMENTS.length;
    const extraSpins = 5 + Math.floor(Math.random() * 5);
    const targetRotation = wheelRotation + (extraSpins * 360) + (randomSegment * segmentAngle);

    setWheelRotation(targetRotation);

    setTimeout(() => {
      setWheelSpinning(false);
      const result = WHEEL_SEGMENTS[(WHEEL_SEGMENTS.length - randomSegment) % WHEEL_SEGMENTS.length];
      setWheelResult(result);
      if (result.multiplier > 0) {
        updateBalance(betUGX * result.multiplier, 'GAME_WIN', `Lucky Wheel Win: ${result.label}`);
      }
    }, 4000);
  };

  useEffect(() => {
    return () => cancelAnimationFrame(requestRef.current);
  }, []);

  if (view === 'LOBBY') {
    return (
      <div className="flex flex-col h-full animate-fade-in bg-[#0f172a]">
        <div className="sticky top-0 z-20 bg-[#0f172a]/80 backdrop-blur-md border-b border-white/5 p-4 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-brand-primary p-2 rounded-xl text-slate-950 shadow-glow">
                <LayoutGrid size={24} />
              </div>
              <h2 className="text-xl font-black text-white uppercase tracking-tighter">Grand Casino</h2>
            </div>
            <div className="flex items-center gap-2">
                <div className="bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
                    <span className="text-[10px] font-black text-emerald-500 uppercase">Secure Hub</span>
                </div>
            </div>
          </div>
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-brand-primary transition-colors" size={18} />
            <input 
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search Games, Slots or Providers..."
              className="w-full bg-slate-900 border border-slate-800 rounded-2xl px-12 py-3.5 text-sm text-white focus:outline-none focus:border-brand-primary/50 transition-all placeholder:text-slate-600 font-medium"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 pb-24 no-scrollbar">
          <div className="grid grid-cols-2 gap-4">
            {filteredGames.map((game) => (
              <div 
                key={game.id}
                onClick={() => handleGameSelect(game)}
                className="group relative rounded-[2rem] overflow-hidden aspect-[3/4] bg-slate-900 border border-white/5 cursor-pointer hover:border-brand-primary/40 transition-all active:scale-95 shadow-xl hover:shadow-brand-primary/5"
              >
                <img src={game.image} alt={game.name} className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:scale-110 transition-transform duration-700" />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent"></div>
                {game.isNew && (
                  <div className="absolute top-4 left-4">
                    <div className="bg-brand-primary text-slate-950 text-[9px] font-black px-2.5 py-1 rounded-lg uppercase tracking-widest shadow-lg animate-pulse">New</div>
                  </div>
                )}
                <div className="absolute bottom-5 left-5 right-5">
                  <h4 className="text-sm font-black text-white uppercase tracking-tight truncate mb-1 group-hover:text-brand-primary transition-colors">{game.name}</h4>
                  <div className="flex items-center justify-between">
                    <p className="text-[9px] text-slate-500 font-bold uppercase tracking-widest">{game.category}</p>
                    <CirclePlay size={16} className="text-brand-primary opacity-0 group-hover:opacity-100 transition-all translate-x-4 group-hover:translate-x-0" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 pb-24 max-w-lg mx-auto animate-fade-in bg-[#0f172a] min-h-screen">
      <div className="flex items-center justify-between mb-8">
        <button 
          onClick={() => { setView('LOBBY'); setAviatorState('IDLE'); cancelAnimationFrame(requestRef.current); }} 
          className="flex items-center gap-2 p-2.5 bg-slate-900 border border-slate-800 rounded-xl text-slate-400 hover:text-white transition-all active:scale-90"
        >
          <ArrowLeft size={20} />
        </button>
        <div className="flex flex-col items-center">
            <h3 className="text-white font-black uppercase text-sm tracking-[0.2em]">{selectedGame?.name}</h3>
            <span className="text-[9px] text-slate-500 font-black uppercase tracking-widest">{selectedGame?.provider || 'EK Entertainment'}</span>
        </div>
        <div className="bg-slate-900 px-3 py-1.5 rounded-xl border border-slate-800 flex items-center gap-2">
            <ShieldCheck size={14} className="text-emerald-500" />
            <span className="text-[9px] text-slate-300 font-black uppercase tracking-widest">Provably Fair</span>
        </div>
      </div>

      {/* Game Display Areas */}
      <div className="mb-10 min-h-[400px]">
          {selectedGame?.id === 'AVIATOR' ? (
            <div className="animate-fade-in space-y-6">
                <div className="bg-slate-900 rounded-[3rem] p-12 border border-slate-800 relative overflow-hidden h-96 flex flex-col items-center justify-center shadow-2xl">
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-red-500/5 via-transparent to-transparent opacity-50"></div>
                    {aviatorState === 'FLYING' && (
                        <div className="absolute bottom-20 left-20 w-24 h-24 transition-all duration-100 ease-linear z-10" style={{ transform: `translate(${Math.min(multiplier * 20, 240)}px, -${Math.min(multiplier * 15, 140)}px)`}}>
                            <Rocket className="text-red-500 w-full h-full drop-shadow-[0_0_20px_rgba(239,68,68,0.6)] rotate-45" />
                        </div>
                    )}
                    <div className={`relative z-20 text-8xl font-black font-mono tracking-tighter ${aviatorState === 'CRASHED' ? 'text-red-600' : aviatorState === 'CASHED_OUT' ? 'text-emerald-500' : 'text-white'} transition-colors duration-300`}>
                        {multiplier.toFixed(2)}x
                    </div>
                </div>
            </div>
          ) : selectedGame?.id === 'ROULETTE' ? (
            <div className="animate-fade-in text-center space-y-10">
                <div className={`w-64 h-64 rounded-full border-[12px] border-slate-800 mx-auto flex items-center justify-center transition-all duration-2000 ease-out ${rouletteSpinning ? 'rotate-[1440deg]' : ''} relative overflow-hidden bg-slate-950 shadow-3xl`}>
                    <div className="absolute inset-0 bg-[conic-gradient(from_0deg,_#ef4444_0deg_10deg,_#0f172a_10deg_20deg)] opacity-10"></div>
                    {rouletteTarget && (
                        <div className={`absolute inset-4 rounded-full ${rouletteTarget.color === 'RED' ? 'bg-red-600' : rouletteTarget.color === 'GREEN' ? 'bg-emerald-600' : 'bg-slate-900'} flex flex-col items-center justify-center text-white border-4 border-white/20 shadow-2xl animate-in zoom-in duration-500`}>
                            <span className="text-5xl font-black">{rouletteTarget.number}</span>
                            <span className="text-[10px] font-black uppercase tracking-[0.2em] opacity-60">{rouletteTarget.color}</span>
                        </div>
                    )}
                    {!rouletteSpinning && !rouletteTarget && (
                        <div className="flex flex-col items-center animate-pulse">
                            <RotateCcw size={64} className="text-slate-800 mb-2" />
                            <span className="text-[10px] text-slate-700 font-black uppercase tracking-widest">Awaiting Bet</span>
                        </div>
                    )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <button onClick={() => playRoulette('RED')} disabled={rouletteSpinning} className={`h-24 rounded-[2rem] border transition-all flex flex-col items-center justify-center shadow-xl active:scale-95 ${rouletteBet === 'RED' ? 'bg-red-600 border-white text-white scale-105' : 'bg-red-950/40 border-red-500/20 text-red-400 hover:bg-red-900/40'}`}>
                        <span className="text-lg font-black uppercase">RED</span>
                        <span className="text-[9px] font-black opacity-60">Payout 2x</span>
                    </button>
                    <button onClick={() => playRoulette('BLACK')} disabled={rouletteSpinning} className={`h-24 rounded-[2rem] border transition-all flex flex-col items-center justify-center shadow-xl active:scale-95 ${rouletteBet === 'BLACK' ? 'bg-slate-800 border-white text-white scale-105' : 'bg-slate-950/40 border-slate-700/20 text-slate-400 hover:bg-slate-800/40'}`}>
                        <span className="text-lg font-black uppercase">BLACK</span>
                        <span className="text-[9px] font-black opacity-60">Payout 2x</span>
                    </button>
                    <button onClick={() => playRoulette('EVEN')} disabled={rouletteSpinning} className={`h-20 rounded-[2rem] border transition-all flex flex-col items-center justify-center shadow-xl active:scale-95 ${rouletteBet === 'EVEN' ? 'bg-brand-primary border-white text-slate-950 scale-105' : 'bg-slate-900 border-white/5 text-slate-500'}`}>
                        <span className="text-sm font-black uppercase">EVEN</span>
                    </button>
                    <button onClick={() => playRoulette('ODD')} disabled={rouletteSpinning} className={`h-20 rounded-[2rem] border transition-all flex flex-col items-center justify-center shadow-xl active:scale-95 ${rouletteBet === 'ODD' ? 'bg-brand-primary border-white text-slate-950 scale-105' : 'bg-slate-900 border-white/5 text-slate-500'}`}>
                        <span className="text-sm font-black uppercase">ODD</span>
                    </button>
                </div>
            </div>
          ) : selectedGame?.id === 'BLACKJACK' ? (
            <div className="animate-fade-in text-center space-y-8">
                <div className="bg-slate-900/60 rounded-[3rem] p-10 border border-white/5 relative shadow-2xl overflow-hidden">
                    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-emerald-500/5 via-transparent to-transparent opacity-50"></div>
                    
                    <div className="relative z-10 mb-12">
                        <div className="flex items-center justify-center gap-2 mb-4">
                            <span className="text-[10px] text-slate-500 font-black uppercase tracking-widest">Dealer Hub</span>
                            <div className="h-[1px] w-8 bg-slate-800"></div>
                            <span className="text-xs font-black text-white">{bjDealerHand.reduce((a, b) => a + b, 0)}</span>
                        </div>
                        <div className="flex justify-center gap-3">
                            {bjDealerHand.length === 0 ? (
                                <div className="w-16 h-24 bg-slate-950 rounded-xl border-2 border-dashed border-slate-800 flex items-center justify-center text-slate-800">?</div>
                            ) : (
                                bjDealerHand.map((c, i) => (
                                    <div key={i} className="w-16 h-24 bg-white rounded-xl border-4 border-slate-300 flex items-center justify-center text-slate-950 font-black text-2xl shadow-xl animate-in slide-in-from-top-10 duration-500">{c}</div>
                                ))
                            )}
                        </div>
                    </div>

                    <div className="relative z-10">
                        <div className="flex justify-center gap-3 mb-4">
                            {bjPlayerHand.length === 0 ? (
                                <div className="w-16 h-24 bg-slate-950 rounded-xl border-2 border-dashed border-slate-800 flex items-center justify-center text-slate-800">?</div>
                            ) : (
                                bjPlayerHand.map((c, i) => (
                                    <div key={i} className="w-16 h-24 bg-brand-primary rounded-xl border-4 border-slate-950 flex items-center justify-center text-slate-950 font-black text-2xl shadow-xl animate-in slide-in-from-bottom-10 duration-500">{c}</div>
                                ))
                            )}
                        </div>
                        <div className="flex items-center justify-center gap-2">
                            <span className="text-[10px] text-slate-500 font-black uppercase tracking-widest">Player Hand</span>
                            <div className="h-[1px] w-8 bg-slate-800"></div>
                            <span className="text-lg font-black text-brand-primary">{bjPlayerHand.reduce((a, b) => a + b, 0)}</span>
                        </div>
                    </div>

                    {bjStatus !== 'PLAYING' && bjStatus !== 'IDLE' && (
                        <div className="absolute inset-0 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm z-30 animate-in fade-in zoom-in duration-300">
                            <div className="text-center">
                                <p className={`text-4xl font-black uppercase tracking-tighter mb-2 ${bjStatus === 'WON' ? 'text-emerald-500' : bjStatus === 'LOST' ? 'text-rose-500' : 'text-slate-400'}`}>
                                    {bjStatus === 'PUSH' ? 'DEALER PUSH' : `YOU ${bjStatus}!`}
                                </p>
                                <button onClick={startBlackjack} className="px-6 py-2 bg-brand-primary text-slate-950 rounded-full font-black text-xs uppercase tracking-widest">New Deal</button>
                            </div>
                        </div>
                    )}
                </div>

                {bjStatus === 'PLAYING' ? (
                    <div className="grid grid-cols-2 gap-4">
                        <button onClick={bjHit} className="h-20 bg-emerald-600 text-white font-black rounded-3xl uppercase tracking-widest shadow-xl flex items-center justify-center gap-2 active:scale-95">
                            <Hand size={20} /> HIT
                        </button>
                        <button onClick={bjStand} className="h-20 bg-brand-primary text-slate-950 font-black rounded-3xl uppercase tracking-widest shadow-xl flex items-center justify-center gap-2 active:scale-95">
                            <Target size={20} /> STAND
                        </button>
                    </div>
                ) : (
                    <button onClick={startBlackjack} className="w-full bg-brand-primary text-slate-950 font-black py-6 rounded-[2rem] uppercase tracking-widest shadow-2xl flex items-center justify-center gap-3 active:scale-95">
                        <Gamepad size={24} /> DEAL NEW HAND
                    </button>
                )}
            </div>
          ) : selectedGame?.id === 'POKER' ? (
            <div className="animate-fade-in text-center space-y-8">
                <div className="bg-slate-900/60 rounded-[3rem] p-8 border border-white/5 relative shadow-2xl overflow-hidden">
                    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-blue-500/5 via-transparent to-transparent opacity-50"></div>
                    
                    <div className="flex justify-center gap-2 mb-8">
                        {pokerHand.length === 0 ? (
                            Array.from({ length: 5 }).map((_, i) => (
                                <div key={i} className="w-14 h-20 bg-slate-950 rounded-xl border-2 border-dashed border-slate-800 flex items-center justify-center text-slate-800">?</div>
                            ))
                        ) : (
                            pokerHand.map((c, i) => (
                                <div 
                                    key={i} 
                                    onClick={() => toggleHold(i)}
                                    className={`w-14 h-20 rounded-xl border-2 flex flex-col items-center justify-center cursor-pointer transition-all relative ${c.held ? 'border-brand-primary bg-slate-800 scale-105 shadow-glow' : 'border-slate-700 bg-white text-slate-950'}`}
                                >
                                    {c.held && (
                                        <div className="absolute -top-2 left-1/2 -translate-x-1/2 bg-brand-primary text-slate-950 text-[8px] font-black px-1.5 py-0.5 rounded-full uppercase">Held</div>
                                    )}
                                    <span className={`text-lg font-black ${c.suit === '♥' || c.suit === '♦' ? 'text-rose-600' : 'text-slate-950'}`}>{c.label}</span>
                                    <span className={`text-xl ${c.suit === '♥' || c.suit === '♦' ? 'text-rose-600' : 'text-slate-950'}`}>{c.suit}</span>
                                </div>
                            ))
                        )}
                    </div>

                    {pokerStatus === 'FINISHED' && (
                        <div className="animate-in zoom-in duration-300">
                            <p className={`text-2xl font-black uppercase tracking-tighter ${pokerResult !== 'No Pair' && pokerResult !== 'Low Pair' ? 'text-brand-primary' : 'text-slate-500'}`}>
                                {pokerResult}
                            </p>
                        </div>
                    )}
                </div>

                {pokerStatus === 'IDLE' || pokerStatus === 'FINISHED' ? (
                    <button onClick={startPoker} className="w-full bg-brand-primary text-slate-950 font-black py-6 rounded-[2rem] uppercase tracking-widest shadow-2xl flex items-center justify-center gap-3 active:scale-95">
                        <Coins size={24} /> DEAL NEW HAND
                    </button>
                ) : (
                    <button onClick={drawPoker} className="w-full bg-emerald-600 text-white font-black py-6 rounded-[2rem] uppercase tracking-widest shadow-2xl flex items-center justify-center gap-3 active:scale-95">
                        <RefreshCw size={24} /> DRAW CARDS
                    </button>
                )}

                <div className="grid grid-cols-3 gap-2">
                    <div className="bg-slate-900/40 p-2 rounded-xl border border-white/5">
                        <p className="text-[8px] text-slate-500 font-black uppercase">Royal Flush</p>
                        <p className="text-[10px] text-white font-black">250x</p>
                    </div>
                    <div className="bg-slate-900/40 p-2 rounded-xl border border-white/5">
                        <p className="text-[8px] text-slate-500 font-black uppercase">Straight Flush</p>
                        <p className="text-[10px] text-white font-black">50x</p>
                    </div>
                    <div className="bg-slate-900/40 p-2 rounded-xl border border-white/5">
                        <p className="text-[8px] text-slate-500 font-black uppercase">4 of a Kind</p>
                        <p className="text-[10px] text-white font-black">25x</p>
                    </div>
                </div>
            </div>
          ) : selectedGame?.id === 'BACCARAT' ? (
            <div className="animate-fade-in text-center space-y-8">
                <div className="bg-slate-900/60 rounded-[3rem] p-10 border border-white/5 relative shadow-2xl overflow-hidden">
                    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-500/5 via-transparent to-transparent opacity-50"></div>
                    
                    <div className="grid grid-cols-2 gap-8 mb-8 relative z-10">
                        <div className="space-y-4">
                            <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest">Player</p>
                            <div className="flex justify-center gap-2">
                                {bacPlayerHand.length === 0 ? (
                                    <div className="w-12 h-16 bg-slate-950 rounded-lg border-2 border-dashed border-slate-800 flex items-center justify-center text-slate-800">?</div>
                                ) : (
                                    bacPlayerHand.map((c, i) => (
                                        <div key={i} className="w-12 h-16 bg-white rounded-lg border-2 border-slate-200 flex items-center justify-center text-slate-950 font-black text-lg shadow-md animate-in slide-in-from-left-4">{c > 10 ? 'K' : c === 1 ? 'A' : c}</div>
                                    ))
                                )}
                            </div>
                            <p className="text-xl font-black text-brand-primary">{bacPlayerHand.length > 0 ? calcBacTotal(bacPlayerHand) : '-'}</p>
                        </div>
                        <div className="space-y-4">
                            <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest">Banker</p>
                            <div className="flex justify-center gap-2">
                                {bacBankerHand.length === 0 ? (
                                    <div className="w-12 h-16 bg-slate-950 rounded-lg border-2 border-dashed border-slate-800 flex items-center justify-center text-slate-800">?</div>
                                ) : (
                                    bacBankerHand.map((c, i) => (
                                        <div key={i} className="w-12 h-16 bg-slate-950 rounded-lg border-2 border-slate-800 flex items-center justify-center text-white font-black text-lg shadow-md animate-in slide-in-from-right-4">{c > 10 ? 'K' : c === 1 ? 'A' : c}</div>
                                    ))
                                )}
                            </div>
                            <p className="text-xl font-black text-brand-primary">{bacBankerHand.length > 0 ? calcBacTotal(bacBankerHand) : '-'}</p>
                        </div>
                    </div>

                    {bacStatus === 'FINISHED' && (
                        <div className="animate-in zoom-in duration-300">
                            <p className={`text-3xl font-black uppercase tracking-tighter ${bacResult === bacBet ? 'text-emerald-500' : 'text-slate-500'}`}>
                                {bacResult} WINS!
                            </p>
                        </div>
                    )}
                </div>

                <div className="grid grid-cols-3 gap-3">
                    <button onClick={() => playBaccarat('PLAYER')} disabled={bacStatus === 'PLAYING'} className={`h-24 rounded-[2rem] border transition-all flex flex-col items-center justify-center shadow-xl active:scale-95 ${bacBet === 'PLAYER' ? 'bg-blue-600 border-white text-white scale-105' : 'bg-blue-950/20 border-blue-500/20 text-blue-400 hover:bg-blue-900/20'}`}>
                        <span className="text-sm font-black uppercase">PLAYER</span>
                        <span className="text-[9px] font-black opacity-60">2x</span>
                    </button>
                    <button onClick={() => playBaccarat('TIE')} disabled={bacStatus === 'PLAYING'} className={`h-24 rounded-[2rem] border transition-all flex flex-col items-center justify-center shadow-xl active:scale-95 ${bacBet === 'TIE' ? 'bg-emerald-600 border-white text-white scale-105' : 'bg-emerald-950/20 border-emerald-500/20 text-emerald-400 hover:bg-emerald-900/20'}`}>
                        <span className="text-sm font-black uppercase">TIE</span>
                        <span className="text-[9px] font-black opacity-60">9x</span>
                    </button>
                    <button onClick={() => playBaccarat('BANKER')} disabled={bacStatus === 'PLAYING'} className={`h-24 rounded-[2rem] border transition-all flex flex-col items-center justify-center shadow-xl active:scale-95 ${bacBet === 'BANKER' ? 'bg-rose-600 border-white text-white scale-105' : 'bg-rose-950/20 border-rose-500/20 text-rose-400 hover:bg-rose-900/20'}`}>
                        <span className="text-sm font-black uppercase">BANKER</span>
                        <span className="text-[9px] font-black opacity-60">2x</span>
                    </button>
                </div>
            </div>
          ) : selectedGame?.id === 'MINES' ? (
            <div className="animate-fade-in text-center space-y-8">
                <div className="bg-slate-900/60 rounded-[3rem] p-8 border border-white/5 relative shadow-2xl overflow-hidden">
                    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-amber-500/5 via-transparent to-transparent opacity-50"></div>
                    
                    <div className="grid grid-cols-5 gap-2 mb-8 relative z-10">
                        {minesGrid.length === 0 ? (
                            Array.from({ length: 25 }).map((_, i) => (
                                <div key={i} className="aspect-square bg-slate-950 rounded-xl border-2 border-dashed border-slate-800 flex items-center justify-center text-slate-800">?</div>
                            ))
                        ) : (
                            minesGrid.map((tile, i) => (
                                <div 
                                    key={i} 
                                    onClick={() => revealMine(i)}
                                    className={`aspect-square rounded-xl border-2 flex items-center justify-center cursor-pointer transition-all ${tile.revealed ? (tile.isMine ? 'bg-rose-600 border-rose-400' : 'bg-emerald-600 border-emerald-400') : 'bg-slate-800 border-slate-700 hover:border-slate-500'}`}
                                >
                                    {tile.revealed && (
                                        tile.isMine ? <Flame size={20} className="text-white" /> : <Sparkles size={20} className="text-white" />
                                    )}
                                </div>
                            ))
                        )}
                    </div>

                    {minesStatus === 'PLAYING' && minesGemsFound > 0 && (
                        <div className="mb-4">
                            <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest mb-1">Current Multiplier</p>
                            <p className="text-2xl font-black text-brand-primary">
                                {Math.pow(1.15 + (minesCount * 0.05), minesGemsFound).toFixed(2)}x
                            </p>
                        </div>
                    )}

                    {minesStatus !== 'PLAYING' && minesStatus !== 'IDLE' && (
                        <div className="animate-in zoom-in duration-300">
                            <p className={`text-3xl font-black uppercase tracking-tighter ${minesStatus === 'WON' ? 'text-emerald-500' : 'text-rose-500'}`}>
                                {minesStatus === 'WON' ? 'CASHED OUT!' : 'BOOM! EXPLODED'}
                            </p>
                        </div>
                    )}
                </div>

                <div className="flex gap-4">
                    {minesStatus === 'PLAYING' ? (
                        <button 
                            onClick={cashOutMines} 
                            disabled={minesGemsFound === 0}
                            className={`flex-1 py-6 rounded-[2rem] font-black uppercase tracking-widest shadow-2xl transition-all active:scale-95 flex items-center justify-center gap-3 ${minesGemsFound === 0 ? 'bg-slate-800 text-slate-600' : 'bg-emerald-600 text-white hover:bg-emerald-500'}`}
                        >
                            <Coins size={24} /> CASH OUT
                        </button>
                    ) : (
                        <div className="flex-1 flex gap-2">
                            <div className="flex-1 bg-slate-900 border border-white/5 rounded-[2rem] p-4 flex flex-col items-center justify-center">
                                <p className="text-[8px] text-slate-500 font-black uppercase mb-1">Mines</p>
                                <div className="flex items-center gap-3">
                                    <button onClick={() => setMinesCount(prev => Math.max(1, prev - 1))} className="text-slate-500 hover:text-white">-</button>
                                    <span className="text-lg font-black text-white">{minesCount}</span>
                                    <button onClick={() => setMinesCount(prev => Math.min(24, prev + 1))} className="text-slate-500 hover:text-white">+</button>
                                </div>
                            </div>
                            <button onClick={startMines} className="flex-[2] bg-brand-primary text-slate-950 font-black py-6 rounded-[2rem] uppercase tracking-widest shadow-2xl flex items-center justify-center gap-3 active:scale-95">
                                <CirclePlay size={24} /> START GAME
                            </button>
                        </div>
                    )}
                </div>
            </div>
          ) : selectedGame?.id === 'MINES' ? (
            <div className="animate-fade-in text-center space-y-8">
                <div className="bg-slate-900/60 rounded-[3rem] p-8 border border-white/5 relative shadow-2xl overflow-hidden">
                    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-amber-500/5 via-transparent to-transparent opacity-50"></div>
                    
                    <div className="grid grid-cols-5 gap-2 mb-8 relative z-10">
                        {minesGrid.length === 0 ? (
                            Array.from({ length: 25 }).map((_, i) => (
                                <div key={i} className="aspect-square bg-slate-950 rounded-xl border-2 border-dashed border-slate-800 flex items-center justify-center text-slate-800">?</div>
                            ))
                        ) : (
                            minesGrid.map((tile, i) => (
                                <div 
                                    key={i} 
                                    onClick={() => revealMine(i)}
                                    className={`aspect-square rounded-xl border-2 flex items-center justify-center cursor-pointer transition-all ${tile.revealed ? (tile.isMine ? 'bg-rose-600 border-rose-400' : 'bg-emerald-600 border-emerald-400') : 'bg-slate-800 border-slate-700 hover:border-slate-500'}`}
                                >
                                    {tile.revealed && (
                                        tile.isMine ? <Flame size={20} className="text-white" /> : <Sparkles size={20} className="text-white" />
                                    )}
                                </div>
                            ))
                        )}
                    </div>

                    {minesStatus === 'PLAYING' && minesGemsFound > 0 && (
                        <div className="mb-4">
                            <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest mb-1">Current Multiplier</p>
                            <p className="text-2xl font-black text-brand-primary">
                                {Math.pow(1.15 + (minesCount * 0.05), minesGemsFound).toFixed(2)}x
                            </p>
                        </div>
                    )}

                    {minesStatus !== 'PLAYING' && minesStatus !== 'IDLE' && (
                        <div className="animate-in zoom-in duration-300">
                            <p className={`text-3xl font-black uppercase tracking-tighter ${minesStatus === 'WON' ? 'text-emerald-500' : 'text-rose-500'}`}>
                                {minesStatus === 'WON' ? 'CASHED OUT!' : 'BOOM! EXPLODED'}
                            </p>
                        </div>
                    )}
                </div>

                <div className="flex gap-4">
                    {minesStatus === 'PLAYING' ? (
                        <button 
                            onClick={cashOutMines} 
                            disabled={minesGemsFound === 0}
                            className={`flex-1 py-6 rounded-[2rem] font-black uppercase tracking-widest shadow-2xl transition-all active:scale-95 flex items-center justify-center gap-3 ${minesGemsFound === 0 ? 'bg-slate-800 text-slate-600' : 'bg-emerald-600 text-white hover:bg-emerald-500'}`}
                        >
                            <Coins size={24} /> CASH OUT
                        </button>
                    ) : (
                        <div className="flex-1 flex gap-2">
                            <div className="flex-1 bg-slate-900 border border-white/5 rounded-[2rem] p-4 flex flex-col items-center justify-center">
                                <p className="text-[8px] text-slate-500 font-black uppercase mb-1">Mines</p>
                                <div className="flex items-center gap-3">
                                    <button onClick={() => setMinesCount(prev => Math.max(1, prev - 1))} className="text-slate-500 hover:text-white">-</button>
                                    <span className="text-lg font-black text-white">{minesCount}</span>
                                    <button onClick={() => setMinesCount(prev => Math.min(24, prev + 1))} className="text-slate-500 hover:text-white">+</button>
                                </div>
                            </div>
                            <button onClick={startMines} className="flex-[2] bg-brand-primary text-slate-950 font-black py-6 rounded-[2rem] uppercase tracking-widest shadow-2xl flex items-center justify-center gap-3 active:scale-95">
                                <CirclePlay size={24} /> START GAME
                            </button>
                        </div>
                    )}
                </div>
            </div>
          ) : selectedGame?.id === 'LUCKYWHEEL' ? (
            <div className="animate-fade-in text-center space-y-10">
                <div className="relative w-72 h-72 mx-auto">
                    {/* Pointer */}
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-2 z-20">
                        <div className="w-6 h-8 bg-brand-primary clip-path-triangle shadow-glow"></div>
                    </div>
                    
                    {/* The Wheel */}
                    <div 
                        className="w-full h-full rounded-full border-[10px] border-slate-800 shadow-3xl relative overflow-hidden transition-transform duration-[4000ms] cubic-bezier(0.15, 0, 0.15, 1)"
                        style={{ transform: `rotate(${wheelRotation}deg)` }}
                    >
                        {WHEEL_SEGMENTS.map((seg, i) => (
                            <div 
                                key={i}
                                className={`absolute top-0 left-1/2 w-1/2 h-full origin-left flex items-center justify-end pr-8 ${seg.color}`}
                                style={{ transform: `rotate(${i * (360 / WHEEL_SEGMENTS.length)}deg) skewY(-45deg)` }}
                            >
                                <div className="transform skewY(45deg) origin-center">
                                    <span className="text-white font-black text-xs uppercase tracking-tighter rotate-90">{seg.label}</span>
                                </div>
                            </div>
                        ))}
                        {/* Center Pin */}
                        <div className="absolute inset-0 flex items-center justify-center">
                            <div className="w-12 h-12 bg-slate-900 rounded-full border-4 border-slate-800 z-10 shadow-xl flex items-center justify-center">
                                <Sparkles size={16} className="text-brand-primary" />
                            </div>
                        </div>
                    </div>
                </div>

                {wheelResult && (
                    <div className={`p-6 rounded-[2rem] font-black uppercase tracking-widest animate-in zoom-in duration-500 ${wheelResult.multiplier > 0 ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-slate-900 text-slate-600 border border-white/5'}`}>
                        {wheelResult.multiplier > 0 ? `JACKPOT: ${wheelResult.label}!` : 'BETTER LUCK NEXT TIME'}
                    </div>
                )}

                <button 
                    disabled={wheelSpinning} 
                    onClick={spinLuckyWheel} 
                    className={`w-full py-6 rounded-[2rem] font-black uppercase tracking-[0.3em] shadow-2xl transition-all active:scale-95 flex items-center justify-center gap-3 ${wheelSpinning ? 'bg-slate-800 text-slate-600' : 'bg-brand-primary text-slate-950 hover:bg-white'}`}
                >
                    <RefreshCw size={24} className={wheelSpinning ? 'animate-spin' : ''} />
                    {wheelSpinning ? 'SPINNING...' : 'SPIN THE WHEEL'}
                </button>
            </div>
          ) : selectedGame?.id === 'AZTEC' ? (
            <div className="animate-fade-in space-y-8">
                <div className="bg-slate-950 rounded-[3rem] p-8 border-4 border-slate-900 shadow-3xl relative overflow-hidden">
                    <div className="absolute inset-0 bg-[linear-gradient(to_bottom,_transparent_0%,_#000_100%)] opacity-20"></div>
                    <div className="grid grid-cols-3 gap-4 mb-8 relative z-10">
                        {reels.map((col, cIdx) => (
                            <div key={cIdx} className="space-y-4">
                                {col.map((symbol, rIdx) => (
                                    <div 
                                        key={rIdx} 
                                        className={`h-24 bg-slate-900/80 border-2 border-slate-800 rounded-3xl flex items-center justify-center text-4xl shadow-inner transition-all duration-300 ${isSpinning ? 'animate-pulse blur-[1px] translate-y-2' : ''} ${rIdx === 1 ? 'border-brand-primary bg-slate-800 shadow-[0_0_20px_rgba(245,158,11,0.1)] scale-105' : 'opacity-40'}`}
                                    >
                                        {symbol}
                                    </div>
                                ))}
                            </div>
                        ))}
                    </div>
                    {slotResult && (
                        <div className={`p-4 rounded-2xl font-black uppercase text-center animate-in slide-in-from-bottom-4 duration-500 ${slotResult.win ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-slate-900 text-slate-600'}`}>
                            {slotResult.win ? `WINNER: ${formatAmount(slotResult.amount)}!` : 'NO LUCK THIS TIME'}
                        </div>
                    )}
                </div>
                <button 
                    disabled={isSpinning} 
                    onClick={spinSlots} 
                    className={`w-full py-6 rounded-[2rem] font-black uppercase tracking-[0.3em] shadow-2xl transition-all active:scale-95 flex items-center justify-center gap-3 ${isSpinning ? 'bg-slate-800 text-slate-600' : 'bg-brand-primary text-slate-950 hover:bg-white'}`}
                >
                    <RefreshCw size={24} className={isSpinning ? 'animate-spin' : ''} />
                    {isSpinning ? 'SPINNING...' : 'SPIN & STRIKE GOLD'}
                </button>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 text-center text-slate-500 bg-slate-900/40 rounded-[3rem] border border-dashed border-slate-800">
                <Dices size={64} className="mb-4 opacity-20" />
                <p className="text-xs font-black uppercase tracking-[0.3em]">Game Implementation Pending</p>
                <p className="text-[9px] uppercase font-bold mt-2">Connecting to provider node...</p>
            </div>
          )}
      </div>

      {/* Betting Interface */}
      <div className="bg-slate-900 p-8 rounded-[3rem] border border-white/5 shadow-2xl relative">
          <div className="flex justify-between items-center mb-6 px-2">
              <label className="text-slate-500 text-[10px] font-black uppercase tracking-[0.3em]">Stake Entry</label>
              <div className="flex items-center gap-2">
                  <span className="text-[9px] text-slate-600 font-bold">Balance:</span>
                  <span className="text-[9px] text-brand-primary font-black">{formatAmount(user.balance)}</span>
              </div>
          </div>
          
          <div className="relative mb-8">
              <input 
                type="number" 
                value={betAmount} 
                onChange={(e) => setBetAmount(e.target.value)} 
                disabled={aviatorState === 'FLYING' || isSpinning || rouletteSpinning || bjStatus === 'PLAYING' || wheelSpinning || pokerStatus === 'DEALT' || bacStatus === 'PLAYING' || minesStatus === 'PLAYING'} 
                className="w-full bg-slate-950 border-2 border-slate-800 rounded-3xl py-6 px-10 text-white font-black text-3xl outline-none focus:border-brand-primary transition-all shadow-inner tabular-nums" 
              />
              <div className="absolute right-4 top-1/2 -translate-y-1/2 flex gap-2">
                  <button onClick={() => setBetAmount(prev => String(Math.max(500, Number(prev) / 2)))} className="p-2 bg-slate-800 rounded-xl text-[10px] font-black text-slate-400 hover:text-white transition-all">/2</button>
                  <button onClick={() => setBetAmount(prev => String(Number(prev) * 2))} className="p-2 bg-slate-800 rounded-xl text-[10px] font-black text-slate-400 hover:text-white transition-all">x2</button>
              </div>
          </div>

          <div className="grid grid-cols-4 gap-2 mb-8">
              {[1000, 5000, 10000, 25000].map(amt => (
                  <button 
                    key={amt} 
                    onClick={() => setBetAmount(String(amt))}
                    className={`py-3 rounded-xl text-[10px] font-black transition-all border ${Number(betAmount) === amt ? 'bg-brand-primary border-brand-primary text-slate-950 shadow-lg' : 'bg-slate-800/40 border-white/5 text-slate-500 hover:border-slate-600'}`}
                  >
                      {amt >= 1000 ? `${amt/1000}k` : amt}
                  </button>
              ))}
          </div>

          {selectedGame?.id === 'AVIATOR' && (
              <div className="space-y-4">
                  {aviatorState === 'FLYING' ? (
                      <button onClick={cashOut} className="w-full bg-emerald-500 text-slate-950 font-black text-2xl py-6 rounded-3xl shadow-[0_20px_40px_rgba(16,185,129,0.3)] uppercase tracking-tighter active:scale-95 transition-all">
                          CASH OUT ({formatAmount(convertToUGX(betAmount) * multiplier)})
                      </button>
                  ) : (
                      <button onClick={startAviator} className="w-full bg-brand-primary text-slate-950 font-black text-2xl py-6 rounded-3xl shadow-[0_20px_40px_rgba(245,158,11,0.3)] uppercase tracking-tighter active:scale-95 transition-all">
                          PLACE BET
                      </button>
                  )}
              </div>
          )}
      </div>

      {/* History Feed */}
      <div className="mt-12 space-y-4">
          <div className="flex items-center justify-between px-2">
              <h4 className="text-[10px] font-black text-slate-600 uppercase tracking-widest flex items-center gap-2">
                  <History size={14} /> Live Results
              </h4>
              <div className="flex items-center gap-1">
                  <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></div>
                  <span className="text-[8px] font-black text-slate-700 uppercase">Live Stream</span>
              </div>
          </div>
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2">
              {(selectedGame?.id === 'AVIATOR' ? aviatorHistory : [1.45, 12.02, 1.05, 3.44, 2.11]).map((h, i) => (
                  <div key={i} className={`flex-shrink-0 px-4 py-2 rounded-xl text-[10px] font-black shadow-lg ${h > 2 ? 'bg-brand-primary/10 text-brand-primary border border-brand-primary/20' : 'bg-slate-900 text-slate-500 border border-white/5'}`}>
                      {h.toFixed(2)}x
                  </div>
              ))}
          </div>
      </div>
    </div>
  );
};

export default Casino;
