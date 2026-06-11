import { StateManager } from './StateManager';
import { AudioPlayer } from './AudioPlayer';
import { AudioStreamer } from './AudioStreamer';
import { ActionLogger } from './ActionLogger';

export class LiveSession {
  private ws: WebSocket | null = null;
  private audioStreamer: AudioStreamer;
  private audioPlayer: AudioPlayer;
  public stateManager: StateManager;
  private logger: ActionLogger;
  public onVolumeChange?: (volume: number) => void;
  public onPopupBlocked?: () => void;
  public onGameStarted?: (gameName: string) => void;
  public onAiMove?: (position: number) => void;

  constructor(
      private onWebsiteOpened: (url: string) => void
  ) {
      this.stateManager = new StateManager();
      this.audioStreamer = new AudioStreamer();
      this.audioPlayer = new AudioPlayer();
      this.logger = new ActionLogger();

      this.audioStreamer.onAudioData = (base64) => {
          if (this.ws?.readyState === WebSocket.OPEN) {
              this.ws.send(JSON.stringify({ audio: base64 }));
          }
      };

      this.audioStreamer.onVolumeChange = (vol) => {
          if (this.onVolumeChange) {
              this.onVolumeChange(vol);
          }
      };

      this.audioPlayer.onSpeakingStarted = () => {
          if (this.stateManager.getState() !== 'disconnected') {
              this.stateManager.setState('speaking');
          }
      };
      
      this.audioPlayer.onSpeakingEnded = () => {
          if (this.stateManager.getState() !== 'disconnected') {
              this.stateManager.setState('listening');
          }
      };
  }

  public async start() {
      this.stateManager.setState('connecting');
      try {
          this.audioPlayer.init();
          await this.audioStreamer.start();

          const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
          this.ws = new WebSocket(`${protocol}//${window.location.host}/live`);

          this.ws.onopen = () => {
              this.stateManager.setState('listening');
          };

          this.ws.onclose = () => {
              this.stop();
          };

          this.ws.onerror = (e) => {
              console.error("WS Error", e);
              this.stop();
          };

          this.ws.onmessage = (event) => {
              const msg = JSON.parse(event.data);
              if (msg.action === "openWebsite") {
                  this.logger.logAction('openWebsite', { url: msg.url });
                  this.onWebsiteOpened(msg.url);
                  const newWindow = window.open(msg.url, 'MyraaMiniBrowser', 'popup=yes,width=1024,height=768,left=100,top=100');
                  if (newWindow) {
                      newWindow.focus();
                  } else {
                      if (this.onPopupBlocked) this.onPopupBlocked();
                  }
              } else if (msg.action === "startGame") {
                  this.logger.logAction('startGame', { gameName: msg.gameName });
                  if (this.onGameStarted) this.onGameStarted(msg.gameName);
              } else if (msg.action === "ticTacToeMove") {
                  this.logger.logAction('ticTacToeMove', { position: msg.position });
                  if (this.onAiMove) this.onAiMove(msg.position);
              } else if (msg.audio) {
                  this.audioPlayer.playChunk(msg.audio);
              } else if (msg.interrupted) {
                  this.audioPlayer.interrupt();
              }
          };
      } catch (err) {
          console.error("Failed to start session:", err);
          this.stop();
      }
  }

  public sendClientEvent(text: string) {
      if (this.ws?.readyState === WebSocket.OPEN) {
          this.ws.send(JSON.stringify({ clientEvent: { text } }));
      }
  }

  public stop() {
      this.stateManager.setState('disconnected');
      this.audioStreamer.stop();
      this.audioPlayer.stop();
      if (this.ws) {
          this.ws.close();
          this.ws = null;
      }
  }

  public toggle() {
      if (this.stateManager.getState() === 'disconnected') {
          this.start();
      } else {
          this.stop();
      }
  }

  public sendVideoFrame(base64: string) {
      if (this.ws?.readyState === WebSocket.OPEN) {
          this.ws.send(JSON.stringify({ video: base64 }));
      }
  }
}
