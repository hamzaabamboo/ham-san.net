const storageKey = 'room-sound';
let audio: AudioContext | undefined;
let silent: boolean | undefined;

const stored = () => {
  try {
    return localStorage.getItem(storageKey) === 'off';
  } catch {
    return false;
  }
};

export const muted = () => (silent ??= stored());

export const setMuted = (value: boolean) => {
  silent = value;
  try {
    localStorage.setItem(storageKey, value ? 'off' : 'on');
  } catch {}
};

export const audioContext = () => {
  audio ??= new AudioContext();
  if (audio.state === 'suspended') void audio.resume();
  return audio;
};

export const playTone = (
  frequency: number,
  duration = 0.08,
  volume = 0.1,
  delay = 0,
  glide = frequency
) => {
  if (muted()) return;
  const context = audioContext();
  const start = context.currentTime + delay;
  const gain = context.createGain();
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  const oscillator = context.createOscillator();
  oscillator.frequency.setValueAtTime(frequency, start);
  if (glide !== frequency)
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(20, glide), start + duration);
  oscillator.connect(gain).connect(context.destination);
  oscillator.start(start);
  oscillator.stop(start + duration);
};

export const playNotes = (frequencies: number[], gap = 0.08, volume = 0.07) =>
  frequencies.forEach((frequency, index) => playTone(frequency, 0.22, volume, index * gap));
