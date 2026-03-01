
import React from 'react';

export const Logo = ({ className = "h-10" }: { className?: string }) => (
  <div className={`flex items-center gap-3 ${className}`}>
    <div className="relative h-full aspect-square group">
        <svg viewBox="0 0 100 100" className="h-full w-auto drop-shadow-[0_4px_10px_rgba(245,158,11,0.3)] transition-transform group-hover:scale-110" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="coinGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#b45309" />
            </linearGradient>
            <filter id="glow">
                <feGaussianBlur stdDeviation="2.5" result="coloredBlur"/>
                <feMerge>
                    <feMergeNode in="coloredBlur"/>
                    <feMergeNode in="SourceGraphic"/>
                </feMerge>
            </filter>
          </defs>
          
          <circle cx="50" cy="50" r="48" fill="url(#coinGrad)" />
          <circle cx="50" cy="50" r="42" stroke="#0f172a" strokeWidth="2" fill="none" />
          <circle cx="50" cy="50" r="38" stroke="#ffffff" strokeWidth="0.5" strokeDasharray="2 4" fill="none" opacity="0.3" />

          <text x="50" y="62" textAnchor="middle" className="fill-slate-950 font-black text-5xl" style={{ fontFamily: 'Impact, sans-serif' }}>EK</text>
          
          <circle cx="30" cy="30" r="8" fill="white" opacity="0.4" filter="url(#glow)" />
        </svg>
    </div>
    <div className="flex flex-col justify-center">
        <div className="flex items-center gap-2">
            <span className="font-black text-brand-primary text-xl leading-none tracking-tighter drop-shadow-sm" style={{ fontFamily: 'Impact, sans-serif' }}>EK WORLD COIN</span>
        </div>
        <div className="flex items-center gap-2 mt-0.5">
            <span className="bg-emerald-500 text-[7px] text-white font-black px-1.5 py-0.5 rounded-sm uppercase tracking-widest">Live in Uganda</span>
            <span className="text-[0.6rem] text-slate-500 font-bold uppercase tracking-tight">Secured by Spribe</span>
        </div>
    </div>
  </div>
);

export default Logo;
