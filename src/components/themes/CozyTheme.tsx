import React, { useState, useEffect } from 'react';
import { Mic, MicOff, Loader2, MapPin, ThermometerSun, Calendar as CalendarIcon, ExternalLink } from 'lucide-react';
import { AssistantState } from '../../types';

interface CozyThemeProps {
  state: AssistantState;
  recentUrl: string | null;
  volume: number;
  toggleSession: () => void;
}

export default function CozyTheme({ state, recentUrl, volume, toggleSession }: CozyThemeProps) {
  const isDisconnected = state === 'disconnected';
  const isConnecting = state === 'connecting';
  const isListening = state === 'listening';
  const isSpeaking = state === 'speaking';

  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="absolute inset-0 bg-[#292524] text-stone-100 font-serif flex flex-col p-8 pt-28">
      {/* Soft warm gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#431407]/40 via-[#292524] to-[#1c1917] pointer-events-none"></div>

      <div className="relative z-10 flex-1 flex flex-col max-w-5xl mx-auto w-full">
        {/* Top Ambient Widgets */}
        <header className="flex flex-col md:flex-row justify-between items-start w-full gap-6">
          <div className="flex flex-col gap-1">
            <h1 className="text-4xl font-normal tracking-wide text-amber-50">Hey there.</h1>
            <p className="text-stone-400 font-sans tracking-wide text-sm">
              It is {time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}.
            </p>
          </div>
          <div className="flex flex-wrap gap-4 md:gap-6 text-amber-200/80 font-sans text-sm">
            <div className="flex items-center gap-2 bg-stone-900/40 px-4 py-2 rounded-full border border-stone-700/50">
              <MapPin size={16} />
              <span>San Francisco</span>
            </div>
            <div className="flex items-center gap-2 bg-stone-900/40 px-4 py-2 rounded-full border border-stone-700/50">
              <ThermometerSun size={16} />
              <span>72°F</span>
            </div>
          </div>
        </header>

        {/* Center Canvas */}
        <main className="flex-1 flex items-center justify-center relative">
          <button
            onClick={toggleSession}
            disabled={isConnecting}
            className={`w-32 h-32 md:w-48 md:h-48 rounded-full flex items-center justify-center transition-all duration-700 ease-out outline-none ${isDisconnected ? 'hover:scale-105 opacity-50' : 'scale-100 opacity-100'}`}
            style={{ 
              backgroundColor: isSpeaking ? '#f59e0b' : isListening ? '#d97706' : '#57534e',
              boxShadow: isSpeaking ? `0 0 60px rgba(245, 158, 11, 0.4)` : isListening ? `0 0 40px rgba(217, 119, 6, 0.3)` : 'none',
              transform: isListening ? `scale(${1 + volume * 0.2})` : isSpeaking ? 'scale(1.05)' : 'scale(1)',
            }}
          >
            <div className="text-stone-950">
              {isConnecting ? <Loader2 size={32} className="animate-spin" /> : isDisconnected ? <MicOff size={32} /> : <Mic size={32} />}
            </div>
          </button>
        </main>

        {/* Action Bar (Calendar, etc) */}
        <footer className="w-full flex justify-center mt-auto">
          <div className="bg-stone-900/60 backdrop-blur-md border border-stone-700/50 p-4 rounded-2xl flex gap-4 w-full max-w-2xl font-sans relative overflow-hidden">
             
             {/* Left Section - Static widget */}
             <a href="https://calendar.google.com" target="_blank" rel="noopener noreferrer" className="flex-1 flex items-center gap-3 p-3 bg-stone-800/50 rounded-xl hover:bg-stone-800 transition-colors cursor-pointer group">
               <div className="bg-orange-900/30 p-2 rounded-lg text-orange-400 group-hover:text-orange-300">
                 <CalendarIcon size={20} />
               </div>
               <div className="flex flex-col">
                 <span className="text-sm font-medium text-stone-200">Open Calendar</span>
                 <span className="text-[10px] text-stone-400 uppercase tracking-wider">Quick Action</span>
               </div>
             </a>

             {/* Right Section - Recent URL */}
             {recentUrl && (
               <div className="flex-1 flex items-center justify-between gap-3 p-3 bg-amber-900/20 border border-amber-900/50 rounded-xl">
                 <div className="truncate text-sm text-amber-200 flex-1">
                   {recentUrl}
                 </div>
                 <ExternalLink size={16} className="text-amber-400 flex-none" />
               </div>
             )}
          </div>
        </footer>
      </div>
    </div>
  );
}
