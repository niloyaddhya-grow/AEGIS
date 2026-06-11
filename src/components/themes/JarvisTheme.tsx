import React, { useEffect, useRef } from 'react';
import { Mic, MicOff, Loader2, Code, Terminal, Cpu } from 'lucide-react';
import { AssistantState } from '../../types';
import { LogEntry } from '../../hooks/useLiveSession';

interface JarvisThemeProps {
  state: AssistantState;
  logs: LogEntry[];
  volume: number;
  toggleSession: () => void;
}

export default function JarvisTheme({ state, logs, volume, toggleSession }: JarvisThemeProps) {
  const isDisconnected = state === 'disconnected';
  const isConnecting = state === 'connecting';
  const isListening = state === 'listening';
  const isSpeaking = state === 'speaking';
  const logsEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    logsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  return (
    <div className="absolute inset-0 bg-[#02040a] text-cyan-50 font-mono flex">
      {/* Background grids */}
      <div className="absolute inset-0 pointer-events-none opacity-20" style={{ backgroundImage: 'linear-gradient(#06b6d4 1px, transparent 1px), linear-gradient(90deg, #06b6d4 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_transparent_20%,_#02040a_80%)] pointer-events-none"></div>

      {/* Left Sidebar - Protocols */}
      <aside className="w-64 border-r border-cyan-900/50 bg-[#050b18]/80 p-4 pt-28 flex flex-col z-10 hidden md:flex">
        <div className="flex items-center gap-2 mb-6 text-cyan-400 border-b border-cyan-900/50 pb-2">
          <Cpu size={16} />
          <span className="text-xs font-bold tracking-widest uppercase">System Core</span>
        </div>
        <div className="space-y-4">
          <div className="bg-cyan-950/30 p-3 rounded border border-cyan-900/50">
            <div className="text-[10px] text-cyan-600 mb-1">NETWORK UPLINK</div>
            <div className="text-xs text-cyan-300 font-bold flex justify-between">
              <span>BANDWIDTH</span> <span>{Math.floor(Math.random() * 50 + 50)} Gbps</span>
            </div>
          </div>
          <div className="bg-cyan-950/30 p-3 rounded border border-cyan-900/50">
            <div className="text-[10px] text-cyan-600 mb-1">COGNITIVE MODULE</div>
            <div className="text-xs text-cyan-300 font-bold flex justify-between">
              <span>STATUS</span> <span>{isDisconnected ? 'OFFLINE' : 'ONLINE'}</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Center - Orb */}
      <main className="flex-1 flex flex-col items-center justify-center relative z-10">
        <div className="relative flex flex-col items-center">
            <div onClick={toggleSession} className={`w-32 h-32 sm:w-48 sm:h-48 rounded-full bg-[#0a1120] border-2 shadow-[0_0_50px_rgba(34,211,238,0.3)] flex items-center justify-center cursor-pointer transition-all duration-300 group ${state !== 'disconnected' && state !== 'connecting' ? 'border-cyan-400 hover:bg-cyan-900/20' : 'border-cyan-900 hover:border-cyan-700'}`}>
              <div className={`w-24 h-24 sm:w-40 sm:h-40 rounded-full border border-dashed flex items-center justify-center transition-colors border-cyan-700/50 group-hover:border-cyan-400/80`}>
                <div 
                  className={`w-20 h-20 sm:w-32 sm:h-32 rounded-full flex flex-col items-center justify-center transition-all bg-cyan-500/10`}
                  style={{
                    transform: isListening ? `scale(${1 + volume * 0.3})` : isSpeaking ? 'scale(1.1)' : 'scale(1)',
                    boxShadow: isSpeaking ? '0 0 40px rgba(34,211,238,0.6)' : isListening ? `0 0 ${20 + volume*40}px rgba(34,211,238,0.4)` : 'none'
                  }}
                >
                  <div className={`w-6 h-6 sm:w-8 sm:h-8 rounded-full flex items-center justify-center transition-all duration-300 ${isDisconnected ? 'bg-cyan-900 text-cyan-950' : 'bg-cyan-400 text-cyan-900 shadow-[0_0_20px_#06b6d4]'}`}>
                     {isDisconnected ? <MicOff size={16} /> : <Mic size={16} />}
                  </div>
                </div>
              </div>
            </div>
            <div className="mt-8 text-center bg-[#02040a]/80 p-2 border border-cyan-900/50 rounded backdrop-blur">
              <h2 className="text-xl font-bold tracking-[0.3em] uppercase text-cyan-400">
                {isDisconnected ? 'STANDBY' : isConnecting ? 'INITIALIZING' : isSpeaking ? 'TRANSMITTING' : 'LISTENING'}
              </h2>
            </div>
        </div>
      </main>

      {/* Right Sidebar - Terminal History */}
      <aside className="w-72 border-l border-cyan-900/50 bg-[#050b18]/80 p-4 pt-28 flex flex-col z-10 hidden lg:flex">
        <div className="flex items-center gap-2 mb-4 border-b border-cyan-900/50 pb-2 text-cyan-400">
          <Terminal size={16} />
          <span className="text-xs font-bold tracking-widest uppercase">Console Logs</span>
        </div>
        <div className="flex-1 overflow-y-auto space-y-2 text-[10px] pr-2">
          {logs.length === 0 ? <div className="text-cyan-800 italic">No output...</div> : logs.map(log => (
            <div key={log.id} className="border-l-2 border-cyan-700 pl-2 py-1">
              <div className="text-cyan-600 mb-0.5">{log.time}</div>
              <div className="text-cyan-300">{log.message}</div>
            </div>
          ))}
          <div ref={logsEndRef} />
        </div>
      </aside>
    </div>
  );
}
