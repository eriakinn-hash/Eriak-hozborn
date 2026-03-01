
import React from 'react';
import { 
  MessageSquare, 
  Mail, 
  Globe, 
  ArrowLeft, 
  ShieldCheck, 
  ExternalLink, 
  Clock, 
  CheckCircle2,
  Headphones,
  Zap
} from 'lucide-react';
import { AppView } from '../types';

interface SupportProps {
  setView: (view: AppView) => void;
}

const Support: React.FC<SupportProps> = ({ setView }) => {
  const contactMethods = [
    {
      id: 'whatsapp',
      title: 'WhatsApp Support',
      value: '+256 709 081 751',
      description: 'Official WhatsApp support for instant help. Messages only.',
      link: 'https://wa.me/256709081751',
      icon: MessageSquare,
      color: 'text-emerald-500',
      bgColor: 'bg-emerald-500/10',
      borderColor: 'border-emerald-500/20',
      cta: 'Chat Now'
    },
    {
      id: 'email',
      title: 'Email Us',
      value: 'eriaktechnologiesuganda@gmail.com',
      description: 'Send us your inquiries, feedback, or verification documents.',
      link: 'mailto:eriaktechnologiesuganda@gmail.com',
      icon: Mail,
      color: 'text-blue-400',
      bgColor: 'bg-blue-400/10',
      borderColor: 'border-blue-400/20',
      cta: 'Send Email'
    },
    {
      id: 'website',
      title: 'Official Website',
      value: 'eriaktechnologies.com',
      description: 'Visit our portal for news, legal documentation, and more.',
      link: 'https://eriaktechnologies.com',
      icon: Globe,
      color: 'text-brand-primary',
      bgColor: 'bg-brand-primary/10',
      borderColor: 'border-brand-primary/20',
      cta: 'Visit Site'
    }
  ];

  return (
    <div className="p-4 pb-24 max-w-2xl mx-auto animate-fade-in">
      <div className="flex items-center gap-4 mb-8">
        <button 
          onClick={() => setView(AppView.DASHBOARD)}
          className="p-2.5 bg-slate-900 border border-slate-800 rounded-xl text-slate-400 hover:text-white hover:border-slate-700 transition-all shadow-lg active:scale-95"
        >
          <ArrowLeft size={22} />
        </button>
        <h2 className="text-3xl font-black text-white uppercase tracking-tighter">Help & Support</h2>
      </div>

      {/* Hero Section */}
      <div className="bg-slate-900/60 rounded-[2.5rem] p-8 border border-white/5 shadow-2xl mb-8 relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-32 h-32 bg-brand-primary/10 rounded-full blur-3xl -mr-16 -mt-16"></div>
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-brand-primary/10 p-3 rounded-2xl border border-brand-primary/20">
              <Headphones size={28} className="text-brand-primary" />
            </div>
            <div>
              <h3 className="text-xl font-black text-white uppercase tracking-tight">Customer Care</h3>
              <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em] mt-1">Available 24/7 Global Hub</p>
            </div>
          </div>
          <p className="text-slate-400 text-sm leading-relaxed mb-6">
            We are here to assist you with trading, betting, and wallet issues. Connect with our official channels below for verified support.
          </p>
          <div className="flex items-center gap-3 bg-slate-950/60 px-4 py-3 rounded-2xl border border-white/5">
            <ShieldCheck size={16} className="text-emerald-500" />
            <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">End-to-End Encrypted Support</span>
          </div>
        </div>
      </div>

      {/* Contact Cards */}
      <div className="space-y-4">
        {contactMethods.map((method) => (
          <a 
            key={method.id}
            href={method.link}
            target="_blank"
            rel="noopener noreferrer"
            className="block group"
          >
            <div className={`bg-slate-900/40 backdrop-blur-md rounded-[2rem] p-6 border ${method.borderColor} hover:bg-slate-900/60 transition-all duration-300 relative overflow-hidden`}>
              <div className="flex items-start justify-between relative z-10">
                <div className="flex gap-5">
                  <div className={`w-14 h-14 rounded-2xl ${method.bgColor} ${method.color} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                    <method.icon size={28} />
                  </div>
                  <div className="flex-1">
                    <h4 className="text-white font-black text-sm uppercase tracking-tight mb-1">{method.title}</h4>
                    <p className="text-slate-200 font-bold text-xs mb-2">{method.value}</p>
                    <p className="text-[10px] text-slate-500 leading-relaxed font-medium uppercase tracking-wide">
                      {method.description}
                    </p>
                  </div>
                </div>
                <div className={`p-2 rounded-xl bg-slate-950/40 ${method.color} border border-white/5`}>
                  <ExternalLink size={16} />
                </div>
              </div>
              
              <div className="mt-6 flex items-center justify-end">
                <div className={`flex items-center gap-2 text-[10px] font-black uppercase tracking-widest ${method.color} group-hover:translate-x-1 transition-transform`}>
                  {method.cta} <Zap size={14} />
                </div>
              </div>
            </div>
          </a>
        ))}
      </div>

      {/* Security Notice */}
      <div className="mt-12 p-8 bg-slate-900/40 rounded-[2.5rem] border border-white/5 text-center">
        <CheckCircle2 size={32} className="mx-auto text-emerald-500/20 mb-4" />
        <p className="text-slate-500 text-[9px] font-black uppercase tracking-[0.3em] leading-relaxed mb-4">
          Never share your OTP or Password with anyone, even our support staff.<br/>
          Official EK WORLD COIN support will never ask for your private keys.
        </p>
        <div className="flex justify-center gap-4">
          <div className="w-1.5 h-1.5 bg-slate-800 rounded-full"></div>
          <div className="w-1.5 h-1.5 bg-brand-primary/40 rounded-full animate-pulse"></div>
          <div className="w-1.5 h-1.5 bg-slate-800 rounded-full"></div>
        </div>
      </div>
    </div>
  );
};

export default Support;
