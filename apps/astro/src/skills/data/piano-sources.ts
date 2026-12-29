import type { Tutorial } from './types';

export const pianoSources = {
  start: {
    title: 'How to Play Piano: The Ultimate Guide',
    url: 'https://www.pianote.com/blog/how-to-play-piano/'
  },
  notes: { title: 'Notes', url: 'https://www.musicca.com/notes' },
  clefs: { title: 'Clefs', url: 'https://www.musicca.com/clefs' },
  accidentals: { title: 'Accidentals', url: 'https://www.musicca.com/accidentals' },
  intervals: { title: 'Intervals', url: 'https://www.musicca.com/intervals' },
  chords: { title: 'Chords', url: 'https://www.musicca.com/chords' },
  scales: { title: 'Scales', url: 'https://www.musicca.com/scales' },
  keys: { title: 'Keys', url: 'https://www.musicca.com/keys' },
  theory: { title: 'Piano Chord Theory 101', url: 'https://www.pianote.com/blog/piano-chords/' },
  patterns: {
    title: 'Beautiful Piano Chord Patterns',
    url: 'https://www.pianote.com/blog/beautiful-chord-patterns/'
  },
  inversions: {
    title: 'Chord Inversions, Explained',
    url: 'https://www.pianote.com/blog/piano-chord-inversions/'
  },
  pedals: {
    title: 'How Piano Pedals Work',
    url: 'https://www.pianote.com/blog/how-piano-pedals-work/'
  },
  rhythm: {
    title: 'Piano Rhythm Exercises to Improve Your Sense of Rhythm',
    url: 'https://www.pianote.com/blog/piano-rhythm-exercises/'
  },
  technique: {
    title: 'The Ultimate Piano Technique Resource',
    url: 'https://www.pianote.com/blog/ultimate-piano-technique/'
  },
  voicings: {
    title: 'Chord Voicings for Beginners',
    url: 'https://www.pianote.com/blog/chord-voicings-101/'
  },
  arrange: {
    title: 'How to Arrange a Song: Arranging & Reharmonization Tips',
    url: 'https://www.pianote.com/blog/how-to-arrange-a-song-reharmonization/'
  },
  ear: {
    title: 'How to Identify Chords by Ear on the Piano',
    url: 'https://www.pianote.com/blog/identify-chords-by-ear/'
  },
  jazz: {
    title: 'How to Play Jazz Piano for Beginners: Learn These Skills First',
    url: 'https://www.pianote.com/blog/?p=13885'
  },
  harmony: {
    title: 'How To Add Harmony To Any Piano Melody',
    url: 'https://www.pianote.com/blog/piano-harmony-for-beginners/'
  },
  glossary: {
    title: 'The Complete Piano Terms Glossary',
    url: 'https://www.pianote.com/blog/piano-terms/'
  },
  ability: {
    title: 'Find Your Piano Skill Level (Classical, Jazz, Pop)',
    url: 'https://www.pianote.com/blog/piano-ability-levels/'
  },
  independence: {
    title: 'Hand Independence Boot Camp',
    url: 'https://www.pianote.com/blog/hand-independence-bootcamp/'
  },
  arpeggios: {
    title: 'Beginner’s Guide to Piano Arpeggios and Patterns',
    url: 'https://www.pianote.com/blog/what-is-an-arpeggio-piano/'
  },
  fingering: {
    title: 'The key to proper piano chord fingering',
    url: 'https://hearandplay.com/main/piano-chord-fingering-scales-chords/'
  },
  triadfingers: {
    title: 'Fingering Chords on Piano',
    url: 'https://pianoguidelessons.com/fingering-chords-on-piano/'
  },
  csus: { title: 'C sus chords', url: 'https://www.pianochord.org/c-sus.html' },
  cadd: { title: 'C add chords', url: 'https://www.pianochord.org/c-add.html' },
  c6: { title: 'C sixth chord', url: 'https://www.pianochord.org/c6.html' },
  cdim: { title: 'C diminished chord', url: 'https://www.pianochord.org/c-dim.html' },
  caug: { title: 'C augmented chord', url: 'https://www.pianochord.org/c-aug.html' },
  c7: { title: 'C dominant seventh chord', url: 'https://www.pianochord.org/c7.html' },
  cmaj7: { title: 'C major seventh chord', url: 'https://www.pianochord.org/cmaj7.html' },
  oudou: { title: '王道進行（4536進行）とは？', url: 'https://vrpiano.co.jp/chord/oudou/' }
};

export const pianoPage = (key: keyof typeof pianoSources): Tutorial => ({
  ...pianoSources[key],
  by: new URL(pianoSources[key].url).hostname.includes('musicca')
    ? 'Musicca'
    : key === 'oudou'
      ? 'VR Piano'
      : key === 'fingering'
        ? 'Hear & Play'
        : key === 'triadfingers'
          ? 'Piano Guide Lessons'
          : key.startsWith('c') && /pianochord/.test(pianoSources[key].url)
            ? 'Pianochord.org'
            : 'Pianote',
  ...(key === 'oudou' ? { lang: 'ja' as const } : {})
});

export const chordVideo = (show: [number, number]): Tutorial => ({
  url: 'https://www.youtube.com/watch?v=2mPS-2guHVo',
  title: 'Piano Chords for Beginners (Play Any Chord)',
  by: 'Pianote',
  seconds: 385,
  show
});
export const inversionVideo = (show: [number, number]): Tutorial => ({
  url: 'https://www.youtube.com/watch?v=l5BYWY6ZJJs',
  title: 'Piano Chord Hacks #2: Inversion Basics (Piano Lesson)',
  by: 'Pianote',
  seconds: 519,
  show
});
