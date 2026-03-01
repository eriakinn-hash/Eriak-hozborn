
type PriceUpdateCallback = (data: { symbol: string; price: number; timestamp: number }) => void;

class MarketFeed {
  private subscribers: Map<string, Set<PriceUpdateCallback>> = new Map();
  private prices: Map<string, number> = new Map();
  private timers: Map<string, number> = new Map();
  private active: Map<string, boolean> = new Map();

  constructor() {
    this.prices.set('EK/USD', 120.00);
    this.prices.set('BTC/USD', 65000.00);
    this.prices.set('ETH/USD', 3500.00);
    this.prices.set('SOL/USD', 145.00);
  }

  public subscribe(symbol: string, callback: PriceUpdateCallback) {
    if (!this.subscribers.has(symbol)) {
      this.subscribers.set(symbol, new Set());
      this.active.set(symbol, true);
      this.startSocketStream(symbol);
    }
    this.subscribers.get(symbol)?.add(callback);

    // Initial push
    const currentPrice = this.prices.get(symbol) || 100;
    callback({ symbol, price: currentPrice, timestamp: Date.now() });

    return () => this.unsubscribe(symbol, callback);
  }

  private unsubscribe(symbol: string, callback: PriceUpdateCallback) {
    this.subscribers.get(symbol)?.delete(callback);
    if (this.subscribers.get(symbol)?.size === 0) {
      this.active.set(symbol, false);
      const timer = this.timers.get(symbol);
      if (timer) clearTimeout(timer);
      this.timers.delete(symbol);
    }
  }

  private startSocketStream(symbol: string) {
    const volatilityMap: Record<string, number> = {
      'EK/USD': 0.3,
      'BTC/USD': 80,
      'ETH/USD': 8,
      'SOL/USD': 1.5
    };

    const stream = () => {
      if (!this.active.get(symbol)) return;

      const currentPrice = this.prices.get(symbol) || 100;
      const volatility = volatilityMap[symbol] || 1;
      
      // Calculate more realistic price movement
      const direction = Math.random() > 0.5 ? 1 : -1;
      const momentum = Math.random() * 0.5;
      const change = direction * volatility * momentum;
      const newPrice = Math.max(0.01, currentPrice + change);
      
      this.prices.set(symbol, newPrice);
      
      const update = {
        symbol,
        price: newPrice,
        timestamp: Date.now()
      };

      this.subscribers.get(symbol)?.forEach(cb => cb(update));

      // Simulate network jitter for real-time feel
      // High-frequency updates: 150ms to 600ms
      const jitter = Math.floor(Math.random() * 450) + 150;
      const timer = window.setTimeout(stream, jitter);
      this.timers.set(symbol, timer);
    };

    stream();
  }
}

export const marketFeed = new MarketFeed();
