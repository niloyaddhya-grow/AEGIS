export class AudioStreamer {
  private inputAudioCtx: AudioContext | null = null;
  private source: MediaStreamAudioSourceNode | null = null;
  private processor: ScriptProcessorNode | null = null;
  private stream: MediaStream | null = null;
  
  public onAudioData?: (base64Data: string) => void;
  public onVolumeChange?: (volume: number) => void;

  public async start() {
    this.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    this.inputAudioCtx = new AudioContext({ sampleRate: 16000 });
    this.source = this.inputAudioCtx.createMediaStreamSource(this.stream);
    
    this.processor = this.inputAudioCtx.createScriptProcessor(4096, 1, 1);
    this.processor.onaudioprocess = (e) => {
      const inputData = e.inputBuffer.getChannelData(0);
      const base64 = this.pcmToBase64(inputData);
      if (this.onAudioData) {
        this.onAudioData(base64);
      }
      if (this.onVolumeChange) {
        let sum = 0;
        for (let i = 0; i < inputData.length; i++) {
          sum += inputData[i] * inputData[i];
        }
        const rms = Math.sqrt(sum / inputData.length);
        this.onVolumeChange(Math.min(1, rms * 10)); // Scale up volume
      }
    };

    this.source.connect(this.processor);
    this.processor.connect(this.inputAudioCtx.destination);
  }

  public stop() {
    if (this.processor) {
      this.processor.disconnect();
      this.processor = null;
    }
    if (this.source) {
      this.source.disconnect();
      this.source = null;
    }
    if (this.stream) {
      this.stream.getTracks().forEach(track => track.stop());
      this.stream = null;
    }
    if (this.inputAudioCtx) {
      this.inputAudioCtx.close().catch(console.error);
      this.inputAudioCtx = null;
    }
  }

  private pcmToBase64(pcmData: Float32Array): string {
    const pcm16 = new Int16Array(pcmData.length);
    for (let i = 0; i < pcmData.length; i++) {
      const s = Math.max(-1, Math.min(1, pcmData[i]));
      pcm16[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
    }
    const buffer = new ArrayBuffer(pcm16.length * 2);
    const view = new DataView(buffer);
    for (let i = 0; i < pcm16.length; i++) {
        view.setInt16(i * 2, pcm16[i], true); // little endian
    }
    let binary = '';
    const bytes = new Uint8Array(buffer);
    for (let i = 0; i < bytes.byteLength; i++) {
        binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  }
}
