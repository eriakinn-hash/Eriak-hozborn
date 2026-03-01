
import { GoogleGenAI, Type } from "@google/genai";

export interface MarketSignal {
  signal: 'STRONG_BUY' | 'BUY' | 'NEUTRAL' | 'SELL' | 'STRONG_SELL';
  confidence: number;
  reasoning: string;
  indicators: {
    rsi: string;
    trend: string;
    volatility: string;
  };
}

export interface BettingTip {
  match: string;
  prediction: string;
  odds: string;
  confidence: number;
  reasoning: string;
}

export const getMarketAnalysis = async (currentPrice: number, trendData: number[]): Promise<MarketSignal | null> => {
  try {
    if (!process.env.API_KEY) return null;

    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    const startPrice = trendData[0];
    const endPrice = trendData[trendData.length - 1];
    const trendDir = endPrice > startPrice ? 'BULLISH' : 'BEARISH';

    const prompt = `
      Perform a professional crypto technical analysis for "EK WORLD COIN".
      Current Price: $${currentPrice.toFixed(2)}
      Recent Trend: ${trendDir} (Price moved from $${startPrice.toFixed(2)} to $${endPrice.toFixed(2)})
      
      Analyze this data and provide a trading signal. Be realistic but helpful.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            signal: { 
              type: Type.STRING, 
              enum: ['STRONG_BUY', 'BUY', 'NEUTRAL', 'SELL', 'STRONG_SELL'],
              description: "The primary trading action recommended."
            },
            confidence: { 
              type: Type.INTEGER, 
              description: "Confidence level from 0 to 100."
            },
            reasoning: { 
              type: Type.STRING, 
              description: "A punchy 2-sentence explanation of the signal."
            },
            indicators: {
              type: Type.OBJECT,
              properties: {
                rsi: { type: Type.STRING },
                trend: { type: Type.STRING },
                volatility: { type: Type.STRING }
              },
              required: ["rsi", "trend", "volatility"]
            }
          },
          required: ["signal", "confidence", "reasoning", "indicators"]
        }
      }
    });

    return JSON.parse(response.text || "{}") as MarketSignal;
  } catch (error) {
    console.error("Gemini API Error:", error);
    return null;
  }
};

export const getBettingTips = async (matches: any[]): Promise<BettingTip[]> => {
  try {
    if (!process.env.API_KEY) return [];

    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    const matchesContext = matches.map(m => `${m.home} vs ${m.away} (Odds: Home ${m.odds.home}, Draw ${m.odds.draw}, Away ${m.odds.away})`).join('\n');

    const prompt = `
      You are a professional sports tipster. Based on the following football matches, generate 3 high-confidence betting tips. 
      For each tip, provide the match name, a specific prediction (e.g., Home Win, Over 2.5 Goals), the estimated odds, a confidence score (0-100), and a brief reasoning.
      
      Matches:
      ${matchesContext}
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              match: { type: Type.STRING },
              prediction: { type: Type.STRING },
              odds: { type: Type.STRING },
              confidence: { type: Type.INTEGER },
              reasoning: { type: Type.STRING }
            },
            required: ["match", "prediction", "odds", "confidence", "reasoning"]
          }
        }
      }
    });

    return JSON.parse(response.text || "[]") as BettingTip[];
  } catch (error) {
    console.error("Gemini Sports Tips Error:", error);
    return [];
  }
};
