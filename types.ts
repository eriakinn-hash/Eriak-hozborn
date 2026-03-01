
export enum AppView {
  DASHBOARD = 'DASHBOARD',
  TRADING = 'TRADING',
  CASINO = 'CASINO',
  SPORTS = 'SPORTS',
  EARN = 'EARN',
  REFERRALS = 'REFERRALS',
  WALLET = 'WALLET',
  PROFILE = 'PROFILE',
  P2P = 'P2P',
  SUPPORT = 'SUPPORT',
}

export enum Currency {
  UGX = 'UGX',
  USD = 'USD',
  EUR = 'EUR',
}

export type NetworkProvider = 'AIRTEL' | 'MTN';

export interface Transaction {
  id: string;
  type: 'DEPOSIT' | 'WITHDRAW' | 'TRADE_WIN' | 'TRADE_LOSS' | 'GAME_WIN' | 'GAME_LOSS' | 'SPORTS_WIN' | 'SPORTS_LOSS' | 'EARN' | 'BONUS' | 'P2P_BUY' | 'P2P_SELL' | 'REFERRAL_BONUS';
  amount: number; // Base amount in UGX
  date: string;
  status: 'COMPLETED' | 'PENDING' | 'FAILED';
  details?: string;
}

export interface UserState {
  balance: number; // Base balance in UGX
  username: string;
  phone?: string;
  profilePic?: string; // Base64 data string
  transactions: Transaction[];
  joinDate?: string;
  network?: NetworkProvider;
  referralCode?: string;
}

export interface StockData {
  time: string;
  value: number;
}

export interface Task {
  id: string;
  title: string;
  reward: number;
  completed: boolean;
  type: 'VIDEO' | 'DAILY' | 'SURVEY' | 'AD_VIDEO' | 'SOCIAL';
  duration?: number; // seconds
  url?: string;
}
