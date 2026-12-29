import type { Skill, Tutorial } from './types';

const yt = (
  id: string,
  by: string,
  title: string,
  seconds: number,
  show?: [number, number]
): Tutorial => ({ url: `https://www.youtube.com/watch?v=${id}`, by, title, seconds, show });

/** Whole pieces, reading, improvising and the stage: what a teacher or an examiner hears, beside the chords. */
export const pianoPlaying: Skill[] = [
  {
    id: 'learn-a-piece',
    name: 'Learn a whole piece',
    track: 'keys',
    stage: 2,
    what: 'From the first look at the page to playing it through, in small sections instead of from the top every time.',
    steps: [
      'Listen twice: once for the whole, once with the page. Mark what repeats.',
      'Cut it into sections of 4 to 8 bars, ending where a phrase ends.',
      'Learn the right hand alone, slowly, then the left. Then put them together, slower again.',
      'Take the hardest bar alone until it is safe. Then add the bar before and the bar after.',
      'Go faster only when five runs in a row were clean.',
      'Practise the joins: end of one section into the start of the next.',
      'Work 5 to 10 minutes on one spot, do another, and come back. That stays in your memory better.'
    ],
    wrong: [
      [
        'The beginning is perfect, the end is not',
        'You always start at the top. Begin today with the last section.'
      ],
      [
        'It falls apart with both hands',
        'Tap both rhythms on the table first, then play at half the speed.'
      ]
    ],
    needs: { 'hands-together': 'own', 'grand-staff': 'own' },
    levels: [],
    read: ['interleaved'],
    tutorial: {
      url: 'https://themiddlec.com/posts/how-to-learn-a-new-piano-piece-from-start-to-finish',
      by: 'The Middle C',
      title: 'How to Learn a New Piano Piece from Start to Finish'
    }
  },
  {
    id: 'two-octave-scales',
    name: 'Scales over two octaves',
    ja: '2オクターブの音階',
    track: 'keys',
    stage: 2,
    what: 'C major up and down with both hands, two octaves without a gap.',
    steps: [
      'Right hand upwards: 1-2-3, 1-2-3-4, 1-2-3, 1-2-3-4-5.',
      'Left hand upwards: 5-4-3-2-1, 3-2-1, 4-3-2-1, 3-2-1.',
      'Play the same fingers backwards on the way down.',
      'Each hand alone first, until no thumb makes a bump.',
      'Then together. Your third fingers meet on every E and A, your thumbs on the middle C.',
      'Play it from memory, smoothly and evenly. That is how examiners want it.',
      'Go on with G and F major, then A and D minor.'
    ],
    wrong: [
      [
        'There is a bump when the thumb passes under',
        'Bring the thumb under early, while the finger before is still playing, but press it in time.'
      ],
      ['Your elbow flaps out', 'Let the whole arm travel along. The elbow stays quiet.']
    ],
    needs: { 'major-scale': 'own', legato: 'own' },
    levels: [['abrsm', 'Grade 2: G, F, A minor and D minor over two octaves, hands together']],
    read: ['abrsm', 'hoffman'],
    tutorial: {
      url: 'https://www.piano-lessons-info.com/c-major-scale.html',
      by: 'Piano Lessons Info',
      title: 'C Major Scale On Piano: Notes, Fingering & How To'
    }
  },
  {
    id: 'sight-reading',
    name: 'Sight-reading',
    ja: '初見演奏',
    track: 'keys',
    stage: 2,
    what: 'Play a page you have never seen, without stopping.',
    steps: [
      'Choose something much easier than what you can play.',
      'Look it over for half a minute: key, time, repeats, patterns in the left hand, the hardest bar.',
      'Try the hardest bar, then start slowly enough to hit nearly every note.',
      'Keep your eyes on the page. Feel the groups of black keys with your fingers, close to the keys.',
      'Read ahead, half a bar at first, later one or two.',
      'Take a new page every day. The second time it is no longer sight-reading.'
    ],
    wrong: [
      [
        'You look down and lose your place',
        'Find the notes by touch, from the black keys. Look only for big jumps.'
      ],
      ['You cannot read ahead at all', 'The piece is too hard. Take an easier one.'],
      ['You stop to repair a note', 'In an exam the flow counts more. Let the wrong note go.']
    ],
    needs: { 'grand-staff': 'own', 'five-finger': 'own' },
    levels: [['abrsm', 'In every grade, 21 of 150 marks']],
    read: ['abrsm'],
    tutorial: yt(
      'mysy4D23RfU',
      'Learn Piano with Jazer Lee',
      "Sightreading Like a Pro: The Beginner's Roadmap",
      801,
      [566, 670]
    )
  },
  {
    id: 'aural-test',
    name: 'Listen, clap and sing back',
    ja: '聴音・リズム',
    track: 'ear',
    stage: 2,
    what: 'What an examiner plays, you clap, sing or describe.',
    steps: [
      'Clap along with a piece at once, louder on the strong beats. Is it in two, three or four?',
      'Let somebody play two bars. Clap the rhythm back without a pause.',
      'Now sing two bars back. Begin with three neighbouring notes, later the whole octave.',
      'Hear a phrase twice with one note changed. Say where, near the beginning or the end.',
      'Say what you heard: loud or quiet, smooth or detached, faster or slower, major or minor.',
      'Alone? Record yourself and answer the recording.'
    ],
    wrong: [
      [
        'You will not sing',
        'Nobody marks your voice, only the notes and the rhythm. Hum if you like.'
      ],
      ['You answer too late', 'Start in time, even if the first note is wrong.']
    ],
    needs: { pulse: 'own', intervals: 'own' },
    levels: [['abrsm', 'Initial Grade to Grade 3']],
    tutorial: {
      url: 'https://www.abrsm.org/sites/default/files/2026-06/Piano%20Practical%20Grades%20Qualification%20Specification%202027%20&%202028.pdf',
      by: 'ABRSM',
      title: 'Piano Practical Grades 2027 & 2028: what the aural tests ask for'
    }
  },
  {
    id: 'improvise',
    name: 'Improvise',
    ja: '即興演奏',
    track: 'ear',
    stage: 4,
    what: 'Make up a melody over two chords. Rhythm first, then notes.',
    steps: [
      'Left hand: Am7 for two bars, Dm7 for two bars, round and round. Root and fifth are enough.',
      'Right hand: only the note A for two minutes. Long, short, repeated, off the beat, and rests.',
      'Add C, then D. Later the whole scale: A, C, D, E, G.',
      'Think in two bars. The first two ask and end on D or G, the next two answer and end on A.',
      'Land on a note of the chord on the strong beats.',
      'Even easier: left hand low F sharp and C sharp, right hand black keys only. Nothing sounds wrong.'
    ],
    wrong: [
      [
        'It sounds like a scale going up and down',
        'You think of notes. Take three notes and change only the rhythm.'
      ],
      ['It never breathes', 'Leave out more than you play. A rest is part of the phrase.']
    ],
    needs: { pentatonic: 'own', sevenths: 'own' },
    levels: [],
    read: ['jonny'],
    tutorial: {
      url: 'https://gissimusic.com/en/blog/how-to-start-improvising',
      by: 'GISSI Music',
      title: 'How to start improvising: a beginner’s guide'
    }
  },
  {
    id: 'perform',
    name: 'Play by heart for people',
    ja: '暗譜・本番',
    track: 'keys',
    stage: 5,
    what: 'A piece from memory, in one go, with somebody listening.',
    steps: [
      'Learn it in four ways: how it sounds, how it feels, how your hands look, and how it is built.',
      'Write down the chords of every section and learn that map. Say the names aloud as you play.',
      'Choose places all through the piece where you can begin at any time. Practise starting from each.',
      'If you get lost, jump to the next of these places. Do not go back to the beginning.',
      'Play it through once for a recording, then for a friend, then in another room.',
      'Play once, whatever happens. That is the only rehearsal for a concert.'
    ],
    wrong: [
      [
        'Your fingers forget it when you are nervous',
        'The body feels different then. The chord map is your second memory.'
      ],
      [
        'One slip and you start again from the top',
        'You only learned a chain of notes. Train the places where you can jump in.'
      ]
    ],
    needs: { 'learn-a-piece': 'own', 'melody-balance': 'own' },
    levels: [],
    read: ['fromMemory'],
    tutorial: yt(
      'HJouIL6uaoc',
      'TEDx Talks',
      'How I memorize piano music | Jocelyn Swigger | TEDxGettysburgCollege',
      928,
      [769, 822]
    )
  }
];
