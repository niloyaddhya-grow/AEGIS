export class AudioPlayer {
  private audioCtx: AudioContext | null = null;
  private nextStartTime: number = 0;
  private activeSources: Set<AudioBufferSourceNode> = new Set();
  
  public onSpeakingStarted?: () => void;
  public onSpeakingEnded?: () => void;

  public init() {
    this.audioCtx = new AudioContext({ sampleRate: 24000 });
    if (this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
    this.nextStartTime = this.audioCtx.currentTime;
  }

  public playChunk(base64Audio: string) {
    if (!this.audioCtx) return;

    const binary = atob(base64Audio);
    const length = binary.length - (binary.length % 2);
    const bytes = new Uint8Array(length);
    for (let i = 0; i < length; i++) {
        bytes[i] = binary.charCodeAt(i);
    }
    
    const pcm16 = new Int16Array(bytes.buffer);
    if (pcm16.length === 0) return;
    
    const audioBuffer = this.audioCtx.createBuffer(1, pcm16.length, 24000);
    const channelData = audioBuffer.getChannelData(0);
    for (let i = 0; i < pcm16.length; i++) {
        channelData[i] = pcm16[i] / 32768.0;
    }
    
    const source = this.audioCtx.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(this.audioCtx.destination);
    this.activeSources.add(source);

    if (this.activeSources.size === 1 && this.onSpeakingStarted) {
        this.onSpeakingStarted();
    }
    
    const currentTime = this.audioCtx.currentTime;
    if (this.nextStartTime < currentTime) {
        this.nextStartTime = currentTime + 0.05; 
    }
    
    source.start(this.nextStartTime);
    this.nextStartTime += audioBuffer.duration;

    source.onended = () => {
        this.activeSources.delete(source);
        if (this.activeSources.size === 0 && this.onSpeakingEnded) {
            this.onSpeakingEnded();
        }
    };
  }

  public interrupt() {
      if (!this.audioCtx) return;
      for (const source of this.activeSources) {
          source.stop();
          source.disconnect();
      }
      this.activeSources.clear();
      this.nextStartTime = this.audioCtx.currentTime;
      if (this.onSpeakingEnded) {
          this.onSpeakingEnded();
      }
  }

  public stop() {
    this.interrupt();
    if (this.audioCtx) {
      this.audioCtx.close().catch(console.error);
      this.audioCtx = null;
    }
  }
}
