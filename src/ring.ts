// A school bell made with Web Audio: no sound file.
let context: AudioContext | null = null;
/** Browsers allow sound only after a tap. */
export const allowSound = (): void => {
  try {
    context ??= new AudioContext();
    void context.resume();
  } catch {
    // No sound on this device.
  }
};
export const ring = (): void => {
  if (!context || context.state !== 'running') return;
  const start = context.currentTime + 0.02;
  for (let i = 0; i < 9; i++) {
    for (const [hz, volume] of [[1480, 0.12], [2210, 0.07], [3320, 0.04]]) {
      const at = start + i * 0.11;
      const tone = context.createOscillator();
      const gain = context.createGain();
      tone.frequency.value = hz;
      gain.gain.setValueAtTime(0, at);
      gain.gain.linearRampToValueAtTime(volume, at + 0.005);
      gain.gain.exponentialRampToValueAtTime(0.0008, at + (i === 8 ? 0.9 : 0.16));
      tone.connect(gain).connect(context.destination);
      tone.start(at);
      tone.stop(at + 1);
    }
  }
};
