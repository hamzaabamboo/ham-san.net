import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { getHobbyChordItems } from '~/utils/hobby-chords';
import type { HobbyEmbedProps } from './types';
import { useReady } from './use-ready';

const names = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const middleC = 261.6256;

const pianoKeys = Array.from({ length: 24 }, (_, semitone) => {
  const name = names[semitone % 12];
  const octave = Math.floor(semitone / 12);
  const white =
    octave * 7 + names.slice(0, (semitone % 12) + 1).filter((n) => n.length === 1).length;
  return { semitone, black: name.length > 1, column: white, label: `${name}${octave + 4}` };
});
const frequencyOf = (semitone: number) => middleC * 2 ** (semitone / 12);

const getChordSemitones = (notes: number[]) =>
  new Set(
    notes.map((frequency) => {
      const semitone = Math.round(12 * Math.log2(frequency / middleC));
      return semitone >= 0 && semitone < 24 ? semitone : ((semitone % 12) + 12) % 12;
    })
  );

type Played = { name: string; semitones: Set<number>; chord: boolean };

export const PianoChordsEmbed = ({
  body = '',
  audioUnavailableLabel = 'audio unavailable',
  playedLabel = 'Played',
  audioStartsAfterTapLabel = 'Audio starts after a tap.',
  noChordsLabel = 'No chords are listed yet.',
  moduleTitle
}: HobbyEmbedProps) => {
  const ready = useReady();
  const [played, setPlayed] = useState<Played | null>(null);
  const [sounding, setSounding] = useState(false);
  const [reachable, setReachable] = useState(0);
  const [audioFailed, setAudioFailed] = useState(false);
  const audioRef = useRef<AudioContext | null>(null);
  const quietTimer = useRef(0);
  const keysRef = useRef<HTMLDivElement>(null);
  useEffect(
    () => () => {
      window.clearTimeout(quietTimer.current);
      void audioRef.current?.close();
    },
    []
  );
  const chordItems = getHobbyChordItems(body).filter((chord) => chord.notes);

  const play = (name: string, notes: number[], chord: boolean) => {
    setPlayed({ name, chord, semitones: getChordSemitones(notes) });
    setSounding(true);
    window.clearTimeout(quietTimer.current);
    quietTimer.current = window.setTimeout(() => setSounding(false), 900);
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
      setAudioFailed(true);
      return;
    }

    const audio = audioRef.current ?? (audioRef.current = new AudioContextClass());
    if (audio.state === 'suspended') void audio.resume();

    const now = audio.currentTime;
    const gain = audio.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.16, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.2);
    gain.connect(audio.destination);

    notes.forEach((frequency, index) => {
      const osc = audio.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(frequency, now + index * 0.025);
      osc.connect(gain);
      osc.start(now + index * 0.025);
      osc.stop(now + 1.25);
    });

    setAudioFailed(false);
  };

  const walk = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const next = Math.min(pianoKeys.length - 1, Math.max(0, reachable + step));
    setReachable(next);
    keysRef.current?.querySelectorAll('button')[next]?.focus();
  };

  if (chordItems.length === 0) {
    return <p className="module-empty">{noChordsLabel}</p>;
  }

  return (
    <div className="piano" data-sounding={sounding}>
      <div className="piano-chords">
        {chordItems.map((item) => (
          <button
            key={item.name}
            className="chip"
            type="button"
            disabled={!ready}
            aria-pressed={!!played?.chord && played.name === item.name}
            onClick={() => play(item.name, item.notes!, true)}
          >
            {item.name}
          </button>
        ))}
      </div>
      <div
        className="piano-keys"
        role="group"
        aria-label={moduleTitle}
        ref={keysRef}
        onKeyDown={walk}
      >
        {pianoKeys.map(({ semitone, black, column, label }) => (
          <button
            key={semitone}
            type="button"
            disabled={!ready}
            tabIndex={semitone === reachable ? 0 : -1}
            aria-label={label}
            data-tone={black ? 'sharp' : 'natural'}
            data-active={!!played?.semitones.has(semitone)}
            style={{ '--column': column } as React.CSSProperties}
            onClick={() => {
              setReachable(semitone);
              play(label, [frequencyOf(semitone)], false);
            }}
          >
            {semitone % 12 === 0 && <span aria-hidden="true">{label}</span>}
          </button>
        ))}
      </div>
      <p className="module-status" aria-live="polite">
        {audioFailed
          ? audioUnavailableLabel
          : played
            ? `${playedLabel} ${played.name}`
            : audioStartsAfterTapLabel}
      </p>
    </div>
  );
};

declare global {
  interface Window {
    webkitAudioContext?: typeof AudioContext;
  }
}
