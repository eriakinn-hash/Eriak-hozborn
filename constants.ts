
import { Currency } from './types';

export const MERCHANTS = {
  AIRTEL_ID: '7015184',
  AIRTEL_NAME: 'EK WORLD TREASURY',
  MTN_ID: '7015184', // Using same ID for simulation flow
  MTN_NAME: 'EK WORLD TREASURY',
};

export const INITIAL_BALANCE = 0;

export const MOCK_TASKS = [
  { id: '1', title: 'Watch Intro Video', reward: 500, completed: false, type: 'VIDEO', duration: 10, url: 'https://youtu.be/gMXRt7FiRCk?si=541wuzlUmt-3eEV2' },
  { id: 'special_video_01', title: 'Watch EK World Exclusive', reward: 5000, completed: false, type: 'VIDEO', duration: 15, url: 'https://youtube.com/shorts/WP2LojtJ81w?feature=shared' },
  { id: '2', title: 'Daily Login Bonus', reward: 100, completed: false, type: 'DAILY' },
  { id: '3', title: 'Share on WhatsApp', reward: 250, completed: false, type: 'DAILY' },
  { id: '4', title: 'Watch Trading Tutorial', reward: 1000, completed: false, type: 'VIDEO', duration: 10 },
  { id: '5', title: 'Customer Feedback Survey', reward: 1500, completed: false, type: 'SURVEY', duration: 15 },
  { id: '6', title: 'Market Trends Survey', reward: 2000, completed: false, type: 'SURVEY', duration: 20 },
  { id: 'ad_video_1', title: 'Watch Sponsored Ad', reward: 500, completed: false, type: 'AD_VIDEO', duration: 30 },
  { id: 'social_1', title: 'Follow on Twitter', reward: 1000, completed: false, type: 'SOCIAL', duration: 3 },
  { id: 'social_2', title: 'Join Telegram Channel', reward: 1500, completed: false, type: 'SOCIAL', duration: 5 },
  { id: 'social_3', title: 'Subscribe on YouTube', reward: 2000, completed: false, type: 'SOCIAL', duration: 5 },
  { id: 'daily_7', title: 'Visit Partner Site', reward: 300, completed: false, type: 'DAILY', duration: 10 },
] as const;

export const CURRENCY_CONFIG: Record<Currency, { symbol: string; rate: number }> = {
  [Currency.UGX]: { symbol: 'UGX', rate: 1 },
  [Currency.USD]: { symbol: '$', rate: 3700 },
  [Currency.EUR]: { symbol: '€', rate: 4000 },
};
