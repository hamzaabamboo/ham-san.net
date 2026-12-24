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

export const audioReady = () => Boolean(audio);

export const audioContext = () => {
  audio ??= new AudioContext();
  if (audio.state === 'suspended') void audio.resume();
  return audio;
};

export const wakeSound = () => {
  if (!muted()) audioContext();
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

let hiss: AudioBuffer | undefined;
export const playBrush = (duration: number, volume: number) => {
  if (muted()) return;
  const context = audioContext();
  if (!hiss) {
    hiss = context.createBuffer(1, context.sampleRate, context.sampleRate);
    const samples = hiss.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  }
  const start = context.currentTime;
  const source = context.createBufferSource();
  source.buffer = hiss;
  const band = context.createBiquadFilter();
  band.type = 'bandpass';
  band.frequency.value = 900 + Math.random() * 500;
  band.Q.value = 0.8;
  const gain = context.createGain();
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + duration * 0.3);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  source.connect(band).connect(gain).connect(context.destination);
  source.start(start, Math.random() * 0.7, duration);
};
