import React, { useState, useEffect } from 'react';
import { useLiveSession } from '../hooks/useLiveSession';
import { Mic, MicOff, Loader2, ExternalLink, User as UserIcon, LogOut, Palette, Gamepad2 } from 'lucide-react';
import { auth, signIn, logOut } from '../firebaseUtils';
import { onAuthStateChanged, User } from 'firebase/auth';
import { AppTheme } from '../types';

import MyraaTheme from './themes/MyraaTheme';
import JarvisTheme from './themes/JarvisTheme';
import CozyTheme from './themes/CozyTheme';
import TicTacToeGame from './TicTacToeGame';

export default function MyraaUI() {
  const { state, recentUrl, toggleSession, isScreenSharing, toggleScreenShare, volume, popupBlocked, logs, activeGame, aiMove, sendClientEvent, closeGame } = useLiveSession();
  const [user, setUser] = useState<User | null>(null);
  const [theme, setTheme] = useState<AppTheme>('myraa');
  const [showThemeMenu, setShowThemeMenu] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => setUser(u));
    return () => unsubscribe();
  }, []);

  if (!user) {
    return (
      <div className="h-screen w-full bg-slate-950 text-slate-50 flex flex-col items-center justify-center relative overflow-hidden font-sans">
        <div className="absolute inset-0 opacity-20 pointer-events-none bg-[radial-gradient(circle_at_center,_#3b0764_0%,_transparent_60%)]"></div>
        <div className="flex flex-col items-center z-10 p-10 bg-slate-900/40 backdrop-blur-3xl rounded-3xl border border-white/10 shadow-2xl">
          <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-purple-600 to-pink-500 mb-6 flex items-center justify-center shadow-[0_0_30px_rgba(168,85,247,0.4)]">
            <Mic className="text-white h-8 w-8" />
          </div>
          <h1 className="text-3xl font-light tracking-widest text-white mb-2">MYRAA</h1>
          <p className="text-slate-400 text-sm mb-8 tracking-wide">Intelligent Voice Companion</p>
          <button 
            onClick={signIn}
            className="w-full py-4 px-8 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl transition-all text-white font-medium flex items-center justify-center gap-3 backdrop-blur-md"
          >
            <UserIcon size={18} className="text-purple-400" />
            Continue with Google
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen w-full bg-slate-950 flex flex-col relative overflow-hidden font-sans">
      
      {/* Header layered above everything */}
      <header className="absolute top-0 left-0 right-0 p-6 flex justify-between items-center z-50 pointer-events-none">
        <div className="flex flex-col">
          <span className="text-xl font-light tracking-[0.3em] text-white/90 drop-shadow-md">MYRAA</span>
          <span className="text-[10px] uppercase tracking-widest text-white/60">Live Audio Interface</span>
        </div>
        <div className="pointer-events-auto flex items-start gap-4">
          <button 
            onClick={toggleScreenShare}
            className={`px-4 py-2 mt-1 text-xs uppercase tracking-widest border rounded-full transition-all backdrop-blur-md flex items-center gap-2 ${
              isScreenSharing 
                ? 'bg-purple-500/20 border-purple-500/50 text-purple-200' 
                : 'bg-white/5 border-white/10 text-white/80 hover:text-white'
            }`}
          >
            {isScreenSharing ? 'Stop Sharing' : 'Share Screen'}
          </button>
          
          <div className="flex flex-col gap-2 relative">
            <button onClick={logOut} className="p-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-full transition-all text-white/80 hover:text-white backdrop-blur-md" title="Logout">
              <LogOut size={16} />
            </button>
            <button 
              onClick={() => setShowThemeMenu(!showThemeMenu)} 
              className={`p-3 border rounded-full transition-all backdrop-blur-md ${showThemeMenu ? 'bg-white/20 border-white/40 text-white' : 'bg-white/5 hover:bg-white/10 border-white/10 text-white/80 hover:text-white'}`}
              title="Change Theme"
            >
              <Palette size={16} />
            </button>
            
            {showThemeMenu && (
              <div className="absolute top-full mt-2 right-0 w-48 bg-slate-900/90 backdrop-blur-xl border border-white/10 rounded-2xl flex flex-col overflow-hidden shadow-2xl p-1 z-50 transform origin-top transition-all" style={{ animation: 'slideDown 0.2s ease-out' }}>
                <style>{`
                  @keyframes slideDown {
                    from { opacity: 0; transform: translateY(-10px) scale(0.95); }
                    to { opacity: 1; transform: translateY(0) scale(1); }
                  }
                `}</style>
                <button onClick={() => { setTheme('myraa'); setShowThemeMenu(false); }} className={`px-4 py-3 text-left hover:bg-white/10 transition-colors text-sm font-medium ${theme === 'myraa' ? 'text-purple-400 bg-white/5 rounded-lg' : 'text-slate-300'}`}>Myraa (Default)</button>
                <div className="h-[1px] bg-white/5 mx-2"></div>
                <button onClick={() => { setTheme('jarvis'); setShowThemeMenu(false); }} className={`px-4 py-3 text-left hover:bg-white/10 transition-colors text-sm font-medium ${theme === 'jarvis' ? 'text-cyan-400 bg-white/5 rounded-lg' : 'text-slate-300'}`}>Jarvis (Sci-Fi)</button>
                <div className="h-[1px] bg-white/5 mx-2"></div>
                <button onClick={() => { setTheme('cozy'); setShowThemeMenu(false); }} className={`px-4 py-3 text-left hover:bg-white/10 transition-colors text-sm font-medium ${theme === 'cozy' ? 'text-amber-400 bg-white/5 rounded-lg' : 'text-slate-300'}`}>Cozy (Ambient)</button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Render active theme */}
      <div className="flex-1 relative z-10 w-full h-full">
        {theme === 'myraa' && <MyraaTheme state={state} recentUrl={recentUrl} volume={volume} popupBlocked={popupBlocked} toggleSession={toggleSession} />}
        {theme === 'jarvis' && <JarvisTheme state={state} logs={logs} volume={volume} toggleSession={toggleSession} />}
        {theme === 'cozy' && <CozyTheme state={state} recentUrl={recentUrl} volume={volume} toggleSession={toggleSession} />}
      </div>

      {/* Game Overlay */}
      {activeGame && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          {activeGame.toLowerCase() === 'tic-tac-toe' || activeGame.toLowerCase() === 'tictactoe' ? (
             <TicTacToeGame onClose={closeGame} aiMove={aiMove} sendClientEvent={sendClientEvent} />
          ) : (
            <div className="bg-slate-900 border border-slate-700 p-8 rounded-2xl shadow-xl flex flex-col items-center max-w-sm w-full text-center">
               <Gamepad2 size={48} className="text-purple-400 mb-4" />
               <h3 className="text-2xl font-bold tracking-wide text-slate-100 mb-2 capitalize">{activeGame}</h3>
               <p className="text-slate-400 mb-6">I am currently learning how to play {activeGame}. Let's play Tic-Tac-Toe for now!</p>
               <button onClick={() => {
                 closeGame();
                 sendClientEvent(`I closed the ${activeGame} window. Let's play Tic-Tac-Toe instead. Please open Tic-Tac-Toe.`);
               }} className="px-6 py-3 bg-purple-600 hover:bg-purple-500 rounded-full text-white font-medium transition-colors w-full">
                 Play Tic-Tac-Toe
               </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
