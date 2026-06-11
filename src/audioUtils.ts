function pcmToBase64(pcmData: Float32Array): string {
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

export function playAudioChunk(audioCtx: AudioContext, base64Audio: string, nextStartTimeRef: { current: number }) {
  const binary = atob(base64Audio);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  
  const pcm16 = new Int16Array(bytes.buffer);
  if (pcm16.length === 0) return;
  
  console.log(`Received audio chunk: ${pcm16.length} samples. currentTime: ${audioCtx.currentTime.toFixed(3)}, nextStart: ${nextStartTimeRef.current.toFixed(3)}`);
  
  const audioBuffer = audioCtx.createBuffer(1, pcm16.length, 24000);
  const channelData = audioBuffer.getChannelData(0);
  for (let i = 0; i < pcm16.length; i++) {
    channelData[i] = pcm16[i] / 32768.0;
  }
  
  const source = audioCtx.createBufferSource();
  source.buffer = audioBuffer;
  source.connect(audioCtx.destination);
  
  const currentTime = audioCtx.currentTime;
  if (nextStartTimeRef.current < currentTime) {
    console.log(`Adjusting start time due to underrun: ${nextStartTimeRef.current.toFixed(3)} < ${currentTime.toFixed(3)}`);
    // Slight buffer to prevent popping
    nextStartTimeRef.current = currentTime + 0.05; 
  }
  
  source.start(nextStartTimeRef.current);
  nextStartTimeRef.current += audioBuffer.duration;
}

export { pcmToBase64 };
