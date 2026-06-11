import { useState, useEffect, useRef, useCallback } from 'react';
import { AssistantState } from '../types';
import { LiveSession } from '../modules/LiveSession';

export interface LogEntry {
  id: string;
  time: string;
  message: string;
}

export function useLiveSession() {
  const [state, setState] = useState<AssistantState>('disconnected');
  const [recentUrl, setRecentUrl] = useState<string | null>(null);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [volume, setVolume] = useState(0);
  const [popupBlocked, setPopupBlocked] = useState(false);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [activeGame, setActiveGame] = useState<string | null>(null);
  const [aiMove, setAiMove] = useState<number | null>(null);
  
  const sessionRef = useRef<LiveSession | null>(null);
  const screenStreamRef = useRef<MediaStream | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const screenIntervalRef = useRef<number | null>(null);

  useEffect(() => {
    sessionRef.current = new LiveSession((url) => {
      setRecentUrl(url);
      setPopupBlocked(false);
      setLogs(prev => [...prev, { id: Date.now().toString(), time: new Date().toLocaleTimeString(), message: `Opened URL: ${url}` }]);
    });

    sessionRef.current.onVolumeChange = (vol) => {
      setVolume(vol);
    };

    sessionRef.current.onPopupBlocked = () => {
      setPopupBlocked(true);
      setLogs(prev => [...prev, { id: Date.now().toString(), time: new Date().toLocaleTimeString(), message: `Warning: Popup blocked!` }]);
    };
    
    sessionRef.current.onGameStarted = (gameName) => {
      setActiveGame(gameName);
      setAiMove(null);
      setLogs(prev => [...prev, { id: Date.now().toString(), time: new Date().toLocaleTimeString(), message: `Started Game: ${gameName}` }]);
    };
    
    sessionRef.current.onAiMove = (pos) => {
      setAiMove(pos);
      setLogs(prev => [...prev, { id: Date.now().toString(), time: new Date().toLocaleTimeString(), message: `AI Move: ${pos}` }]);
    };

    const unsubscribe = sessionRef.current.stateManager.subscribe((newState) => {
      setState(newState);
      setLogs(prev => [...prev, { id: Date.now().toString(), time: new Date().toLocaleTimeString(), message: `State changed to ${newState}` }]);
    });

    return () => {
      unsubscribe();
      sessionRef.current?.stop();
    };
  }, []);

  const toggleSession = useCallback(() => {
    sessionRef.current?.toggle();
  }, []);

  const stopScreenShare = useCallback(() => {
    if (screenIntervalRef.current) {
        clearInterval(screenIntervalRef.current);
        screenIntervalRef.current = null;
    }
    if (screenStreamRef.current) {
        screenStreamRef.current.getTracks().forEach(t => t.stop());
        screenStreamRef.current = null;
    }
    if (videoRef.current) {
        videoRef.current.srcObject = null;
        videoRef.current = null;
    }
    setIsScreenSharing(false);
  }, []);

  const toggleScreenShare = useCallback(async () => {
    if (isScreenSharing) {
        stopScreenShare();
        return;
    }
    
    try {
        const stream = await navigator.mediaDevices.getDisplayMedia({ video: true });
        screenStreamRef.current = stream;
        
        const video = document.createElement('video');
        video.srcObject = stream;
        video.play();
        videoRef.current = video;
        
        setIsScreenSharing(true);
        
        stream.getVideoTracks()[0].onended = () => {
            stopScreenShare();
        };

        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        screenIntervalRef.current = window.setInterval(() => {
            if (video.videoWidth > 0 && ctx && sessionRef.current?.stateManager.getState() !== 'disconnected') {
                 const scale = Math.min(640 / video.videoWidth, 480 / video.videoHeight, 1);
                 canvas.width = Math.floor(video.videoWidth * scale);
                 canvas.height = Math.floor(video.videoHeight * scale);
                 ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
                 const base64Data = canvas.toDataURL('image/jpeg', 0.5).split(',')[1];
                 sessionRef.current?.sendVideoFrame(base64Data);
            }
        }, 1000); // 1 FPS
        
    } catch(err) {
        console.error("Screen Share failed", err);
    }
  }, [isScreenSharing, stopScreenShare]);

  const sendClientEvent = useCallback((text: string) => {
    sessionRef.current?.sendClientEvent(text);
  }, []);

  const closeGame = useCallback(() => {
    setActiveGame(null);
  }, []);

  return {
    state,
    recentUrl,
    toggleSession,
    isScreenSharing,
    toggleScreenShare,
    volume,
    popupBlocked,
    logs,
    activeGame,
    aiMove,
    sendClientEvent,
    closeGame
  };
}
