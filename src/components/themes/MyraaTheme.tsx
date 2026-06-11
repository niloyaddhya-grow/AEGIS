import React from 'react';
import { Mic, MicOff, Loader2, ExternalLink } from 'lucide-react';
import { AssistantState } from '../../types';
import { LogEntry } from '../../hooks/useLiveSession';

interface MyraaThemeProps {
  state: AssistantState;
  recentUrl: string | null;
  volume: number;
  popupBlocked: boolean;
  toggleSession: () => void;
}

export default function MyraaTheme({ state, recentUrl, volume, popupBlocked, toggleSession }: MyraaThemeProps) {
  const isDisconnected = state === 'disconnected';
  const isConnecting = state === 'connecting';
  const isListening = state === 'listening';
  const isSpeaking = state === 'speaking';

  let glowColor = 'rgba(255,255,255,0.05)';
  let borderColor = 'border-white/10';
  let innerBg = 'bg-white/5';
  let icon = <MicOff size={32} className="text-slate-500" />;
  let statusText = 'Tap to wake';

  if (isConnecting) {
    statusText = 'Connecting...';
    icon = <Loader2 size={32} className="text-slate-300 animate-spin" />;
  } else if (isListening) {
    glowColor = 'rgba(168, 85, 247, 0.4)';
    borderColor = 'border-purple-500/50';
    innerBg = 'bg-purple-500/20';
    statusText = 'Listening...';
    icon = <Mic size={32} className="text-purple-300" />;
  } else if (isSpeaking) {
    glowColor = 'rgba(236, 72, 153, 0.6)';
    borderColor = 'border-pink-500/80';
    innerBg = 'bg-pink-500/30';
    statusText = 'Speaking...';
    icon = <Mic size={32} className="text-pink-300" />;
  }

  return (
    <div className="absolute inset-0 bg-slate-950 flex flex-col overflow-hidden font-sans">
      {/* Background gradients */}
      <div className="absolute inset-0 pointer-events-none transition-opacity duration-1000" style={{ 
        background: `radial-gradient(circle at center, ${isSpeaking ? '#831843' : isListening ? '#4c1d95' : '#020617'} 0%, transparent 70%)`,
        opacity: isDisconnected ? 0.3 : 1
      }}></div>

      {/* Main Interface */}
      <main className="flex-1 flex flex-col items-center justify-center relative z-10 w-full">
        
        {/* Animated Rings for active states */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          {isSpeaking && (
            <>
              <div className="absolute w-[300px] h-[300px] md:w-[500px] md:h-[500px] rounded-full border border-pink-500/30 animate-ping" style={{ animationDuration: '2s' }}></div>
              <div className="absolute w-[400px] h-[400px] md:w-[700px] md:h-[700px] rounded-full border border-pink-500/10 animate-ping" style={{ animationDuration: '3s', animationDelay: '0.5s' }}></div>
            </>
          )}
          {isListening && (
            <>
              <div className="absolute w-[250px] h-[250px] md:w-[400px] md:h-[400px] rounded-full border-t border-purple-500/40 animate-spin" style={{ animationDuration: '4s' }}></div>
              <div className="absolute w-[350px] h-[350px] md:w-[600px] md:h-[600px] rounded-full border border-purple-500/5"></div>
            </>
          )}
        </div>

        {/* Central Orb Button */}
        <div className="relative flex items-center justify-center">
          <button
            onClick={toggleSession}
            disabled={isConnecting}
            className={`relative w-40 h-40 md:w-56 md:h-56 rounded-full flex items-center justify-center transition-all duration-700 ease-out group outline-none ${isDisconnected ? 'hover:scale-105' : 'scale-100'}`}
            style={{ 
              boxShadow: `0 0 80px ${glowColor}, inset 0 0 20px ${glowColor}`,
              border: '1px solid',
              borderColor: isDisconnected ? 'rgba(255,255,255,0.1)' : 'transparent',
            }}
          >
            <div className={`absolute inset-0 rounded-full backdrop-blur-xl border ${borderColor} transition-colors duration-700`}></div>
            <div 
              className={`absolute w-[80%] h-[80%] rounded-full ${innerBg} transition-colors duration-200`}
              style={{
                transform: isListening ? `scale(${1 + volume * 0.4})` : isSpeaking ? 'scale(1.1)' : 'scale(1)',
                opacity: isSpeaking ? 0.8 : (isListening ? 0.4 + volume * 0.6 : 0.5)
              }}
            ></div>
            <div className="relative z-10 transition-transform duration-300 group-hover:scale-110">
              {icon}
            </div>
          </button>
          
          <div className="absolute top-full left-1/2 -translate-x-1/2 mt-12 text-center transition-opacity duration-500 w-max">
            <p className={`text-lg tracking-[0.2em] uppercase font-light ${isDisconnected ? 'text-white/50 animate-pulse' : 'text-white'}`}>
              <span className={`inline-block ${isDisconnected ? 'animate-[pulse_3s_ease-in-out_infinite]' : ''}`}>
                {statusText}
              </span>
            </p>
          </div>
        </div>
      </main>

      {/* Footer / Context */}
      <footer className="absolute bottom-0 left-0 right-0 p-8 flex flex-col items-center text-center z-10 pointer-events-auto">
        {recentUrl && (
          <div className="flex flex-col items-center animate-in fade-in slide-in-from-bottom-4 duration-500">
            {popupBlocked && (
              <span className="text-pink-400 text-xs tracking-wider mb-2 bg-pink-500/10 px-4 py-1.5 rounded-full border border-pink-500/30 animate-pulse">
                Popup Blocked! Please allow popups or click below.
              </span>
            )}
            <a href={recentUrl} target="_blank" rel="noopener noreferrer" onClick={(e) => {
              e.preventDefault();
              const w = window.open(recentUrl, 'MyraaMiniBrowser', 'popup=yes,width=1024,height=768,left=100,top=100');
              if (w) w.focus();
            }} className="bg-white/5 backdrop-blur border border-white/10 px-6 py-3 rounded-full flex items-center gap-3 hover:bg-white/10 hover:border-purple-500/50 hover:shadow-[0_0_15px_rgba(168,85,247,0.3)] transition-all cursor-pointer shadow-lg group">
              <span className="text-xs tracking-widest text-white/50 uppercase">ACTION:</span>
              <span className="text-sm font-medium text-purple-300 truncate max-w-[200px] md:max-w-md group-hover:text-purple-200 transition-colors">Opened {recentUrl}</span>
              <ExternalLink size={14} className="text-purple-400 ml-2 group-hover:scale-110 transition-transform" />
            </a>
          </div>
        )}
      </footer>
    </div>
  );
}
