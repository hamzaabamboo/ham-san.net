import type { Hobby } from './types';

import { pianoPlaying } from './piano-playing';
import {
  chordVideo,
  inversionVideo,
  pianoPage as page,
  pianoSources as sources,
  pianoVideo
} from './piano-sources';

export const piano: Hobby = {
  id: 'piano',
  name: 'Piano & chords',
  ja: 'ピアノ・コード',
  tracks: [
    { id: 'keys', name: 'Keys & touch' },
    { id: 'chords', name: 'Chords', ja: 'コード' },
    { id: 'time', name: 'Rhythm', ja: 'リズム' },
    { id: 'backing', name: 'Backing', ja: '伴奏' },
    { id: 'ear', name: 'Ear' },
    { id: 'arrange', name: 'Arranging', ja: '編曲' }
  ],
  stages: [
    { name: 'First keys', basis: 'Pianote beginner guide, chapters 3 and 4; grouping by this app' },
    {
      name: 'Notes & triads',
      basis: 'Pianote pop beginner skills and Musicca lessons; grouping by this app'
    },
    {
      name: 'Chord changes',
      basis: 'Pianote inversions and technique lessons; grouping by this app'
    },
    { name: 'Pop', basis: 'Pianote pop intermediate skills; remaining placements by this app' },
    {
      name: 'Arrange & listen',
      basis: 'Pianote harmony, ear training and voicings lessons; grouping by this app'
    },
    {
      name: 'On stage',
      basis:
        'Pianote pop advanced skills and arranging lessons; no professional qualification implied'
    }
  ],
  sources,
  skills: [
    {
      id: 'posture',
      name: 'Piano posture',
      track: 'keys',
      stage: 0,
      what: 'Sit so your arms can move without stiff shoulders or collapsed wrists.',
      steps: [
        'Face the keyboard centre with both feet supported.',
        'Set the bench so your elbows are about level with the keys, and sit so they bend comfortably.',
        'Keep fingers curved and wrists level.'
      ],
      wrong: [['Shoulders creep up', 'Lower them and reset your distance before playing.']],
      needs: {},
      levels: [],
      tutorial: pianoVideo('posture', [31, 73]),
      read: ['start', 'bench']
    },
    {
      id: 'keyboard',
      name: 'Keyboard geography',
      track: 'keys',
      stage: 0,
      what: 'Find notes from the repeating groups of two and three black keys.',
      steps: [
        'Find a group of two black keys.',
        'C is the white key immediately to its left.',
        'Name the white keys through G, then A and B.'
      ],
      wrong: [
        [
          'Every C seems different',
          'The name repeats each octave; the pitch gets higher to the right.'
        ]
      ],
      needs: { posture: 'own' },
      levels: [],
      tutorial: pianoVideo('keyboard', [141, 183]),
      read: ['notes']
    },
    {
      id: 'five-finger',
      name: 'Five-finger position',
      track: 'keys',
      stage: 0,
      what: 'Play five neighbouring keys evenly with one finger on each.',
      steps: [
        'Number each hand from thumb 1 to little finger 5.',
        'Put the right thumb on middle C; fingers 2, 3, 4, 5 take D, E, F, G.',
        'Put the left little finger on the C below middle C; fingers 4, 3, 2, 1 take D, E, F, G.',
        'Play C to G and back, one hand at a time.'
      ],
      wrong: [['Two fingers strike together', 'Slow down until each note sounds alone.']],
      needs: { keyboard: 'own' },
      levels: [],
      tutorial: pianoVideo('fingers', [61, 85]),
      read: ['start']
    },
    {
      id: 'hands-together',
      name: 'Hands together',
      track: 'keys',
      stage: 0,
      what: 'Make both hands play the same five-note movement together.',
      steps: [
        'Put right thumb on middle C and left little finger on the C below.',
        'Ascend C to G: right 1-2-3-4-5, left 5-4-3-2-1, matching each note.',
        'Descend G to C: right 5-4-3-2-1, left 1-2-3-4-5.'
      ],
      wrong: [['One hand leads', 'Practise each hand’s part separately before combining them.']],
      needs: { 'five-finger': 'own' },
      levels: [],
      tutorial: pianoVideo('fingers', [76, 95]),
      read: ['start']
    },
    {
      id: 'half-steps',
      name: 'Half steps & whole steps',
      ja: '半音・全音',
      track: 'keys',
      stage: 1,
      what: 'Measure keyboard distance with adjacent keys, including the black ones.',
      steps: [
        'Move from any key to its immediate neighbour: one half step.',
        'Move two half steps for one whole step.',
        'Check E to F and B to C: both are half steps.'
      ],
      wrong: [['You count white keys only', 'Include every black key you pass.']],
      needs: { keyboard: 'own' },
      levels: [],
      tutorial: pianoVideo('steps', [76, 141]),
      read: ['notes']
    },
    {
      id: 'accidentals',
      name: 'Sharps, flats & naturals',
      track: 'keys',
      stage: 1,
      what: 'Read the signs that raise, lower or restore a note.',
      steps: [
        'A sharp raises a note by half a step. A flat lowers it by half a step.',
        'A natural cancels either sign.',
        'A sign before a note lasts on its line or space until changed or the bar ends. Tied notes keep their pitch.',
        'The key signature applies in every octave until a new one appears or the piece ends.'
      ],
      wrong: [['A sharp always means a black key', 'E sharp and B sharp land on white keys.']],
      needs: { 'half-steps': 'own' },
      levels: [],
      tutorial: pianoVideo('accidentals', [44, 193]),
      read: ['accidentals']
    },
    {
      id: 'intervals',
      name: 'Intervals',
      ja: '音程',
      track: 'chords',
      stage: 1,
      what: 'Name the distance between two notes by letter count and half steps.',
      steps: [
        'Count note letters, including both ends, for the interval number.',
        'Count half steps for its quality.',
        'Try it from C: E flat is three half steps up, a minor third. E is four, a major third.'
      ],
      wrong: [
        ['The number ignores the starting note', 'C to E spans three letters, so it is a third.']
      ],
      needs: { 'half-steps': 'own' },
      levels: [],
      tutorial: pianoVideo('intervals', [224, 238]),
      read: ['intervals']
    },
    {
      id: 'major-scale',
      name: 'Major scales',
      ja: 'メジャースケール',
      track: 'keys',
      stage: 1,
      what: 'Build a major scale and learn the first one-octave C major fingering.',
      steps: [
        'Build the scale with whole, whole, half, whole, whole, whole, half steps.',
        'For C major ascending, right hand: 1-2-3, thumb under, 1-2-3-4-5.',
        'Left hand ascending: 5-4-3-2-1, then cross finger 3 over the thumb and play 3-2-1.',
        'Learn each hand separately before combining them.'
      ],
      wrong: [
        ['The pattern changes in another key', 'Keep the distances and change the sharps or flats.']
      ],
      needs: { accidentals: 'own', 'hands-together': 'own' },
      levels: [['ability', 'Pop: beginner, basic scales']],
      tutorial: pianoVideo('major', [610, 646]),
      read: ['start', 'scales']
    },
    {
      id: 'natural-minor',
      name: 'Natural minor scales',
      ja: 'ナチュラル・マイナー',
      track: 'keys',
      stage: 1,
      what: 'Build the minor scale and hear how its third differs from major.',
      steps: [
        'Start on the chosen tonic.',
        'Use whole, half, whole, whole, half, whole, whole steps.',
        'Compare its third with the same tonic’s major scale.'
      ],
      wrong: [
        [
          'You assume minor means only white keys',
          'A minor uses white keys; other minor keys need accidentals.'
        ]
      ],
      needs: { 'major-scale': 'own' },
      levels: [],
      tutorial: pianoVideo('minor', [48, 61]),
      read: ['scales']
    },
    {
      id: 'major-triad',
      name: 'Major triads',
      ja: 'メジャーコード',
      track: 'chords',
      stage: 1,
      what: 'Build a three-note chord from a root, major third and perfect fifth.',
      steps: [
        'From C, count four half steps to E, then three to G.',
        'Place right fingers 1-3-5 on C-E-G.',
        'Sound the three notes together with a relaxed hand.'
      ],
      wrong: [
        [
          'You include the starting key when counting',
          'Count moves between keys, not the first key.'
        ]
      ],
      needs: { intervals: 'theory', 'major-scale': 'theory' },
      levels: [['ability', 'Pop: beginner, basic chords']],
      tutorial: chordVideo([32, 54]),
      read: ['theory', 'start']
    },
    {
      id: 'minor-triad',
      name: 'Minor triads',
      ja: 'マイナーコード',
      track: 'chords',
      stage: 1,
      what: 'Lower a major triad’s third while keeping its root and fifth.',
      steps: [
        'Place right fingers 1-3-5 on C-E-G.',
        'Move finger 3 from E to E flat, keeping C and G.',
        'Sound C-E flat-G, then compare it with C major.'
      ],
      wrong: [['The whole chord slides down', 'Keep the two outer notes still.']],
      needs: { 'major-triad': 'own', 'natural-minor': 'theory' },
      levels: [['ability', 'Pop: beginner, basic chords']],
      tutorial: chordVideo([55, 91]),
      read: ['theory', 'triadfingers']
    },
    {
      id: 'pulse',
      name: 'Quarter-note pulse',
      track: 'time',
      stage: 1,
      what: 'Keep an even beat before adding faster notes.',
      steps: [
        'Choose a familiar one-octave scale and a slow metronome pulse.',
        'Play one scale note per click.',
        'Line up every attack with the click.'
      ],
      wrong: [
        ['The notes do not line up with the click', 'Use a slower tempo before increasing speed.']
      ],
      needs: { 'major-scale': 'own' },
      levels: [],
      tutorial: pianoVideo('pulse', [27, 60]),
      read: ['rhythm', 'technique']
    },
    {
      id: 'grand-staff',
      name: 'Grand staff',
      track: 'keys',
      stage: 1,
      what: 'Read the treble and bass staves as one map of the keyboard.',
      steps: [
        'Find G on the treble clef’s second line.',
        'Find F between the bass clef’s dots.',
        'Locate middle C between the staves, then read nearby steps.'
      ],
      wrong: [
        ['You treat the staves as separate keyboards', 'Use middle C to connect their pitches.']
      ],
      needs: { keyboard: 'own' },
      levels: [],
      tutorial: pianoVideo('staff', [25, 120]),
      read: ['clefs']
    },
    {
      id: 'inversions',
      name: 'Triad inversions',
      ja: '転回形',
      track: 'chords',
      stage: 2,
      what: 'Reorder the same three chord tones with a different note at the bottom.',
      steps: [
        'With the right hand, play C-E-G using 1-3-5.',
        'First inversion: E-G-C above, using 1-2-5.',
        'Second inversion: G-C-E above, using 1-3-5.',
        'Move the lowest note up an octave each time; keep the three note names.'
      ],
      wrong: [
        ['You change the chord’s notes', 'Keep the same three note names in every position.']
      ],
      needs: { 'major-triad': 'tutorial', 'minor-triad': 'own' },
      levels: [['ability', 'Pop: intermediate, inversions']],
      tutorial: inversionVideo([62, 136]),
      read: ['inversions', 'triadfingers']
    },
    {
      id: 'voice-leading',
      name: 'Voice leading',
      ja: 'ボイスリーディング',
      track: 'arrange',
      stage: 2,
      what: 'Connect chords with small movements and shared notes.',
      steps: [
        'Play C-E-G in the right hand with 1-3-5.',
        'Keep G in place; move C down to B and E down to D.',
        'Play B-D-G with 1-2-5, then compare this G inversion with a root-position jump.'
      ],
      wrong: [
        [
          'Every change jumps to a new root position',
          'Compare the nearby inversions before moving the hand.'
        ]
      ],
      needs: { inversions: 'tutorial' },
      levels: [],
      tutorial: inversionVideo([239, 286]),
      read: ['inversions']
    },
    {
      id: 'key-signatures',
      name: 'Key signatures',
      ja: '調号',
      track: 'ear',
      stage: 2,
      what: 'Apply a key’s sharps or flats throughout the keyboard.',
      steps: [
        'Read the signs beside the clef.',
        'Apply them to every octave of those note names.',
        'Check whether the music centres on the relative major or minor tonic.'
      ],
      wrong: [
        ['The signature names only one possible key', 'Relative major and minor share a signature.']
      ],
      needs: { accidentals: 'own', 'grand-staff': 'own' },
      levels: [],
      tutorial: page('keys')
    },
    {
      id: 'metronome',
      name: 'Metronome practice',
      track: 'time',
      stage: 2,
      what: 'Use a steady reference to expose rushing and uneven changes.',
      steps: [
        'Pick a tempo slow enough for the hardest change.',
        'Practise a short section with the click.',
        'Raise the tempo a little only after the section stays even.'
      ],
      wrong: [
        [
          'You always stop at a hard change',
          'Slow the whole section until the change fits the beat.'
        ]
      ],
      needs: { pulse: 'own' },
      levels: [],
      tutorial: pianoVideo('eighths', [137, 160]),
      read: ['technique']
    },
    {
      id: 'eighths',
      name: 'Eighth-note subdivision',
      track: 'time',
      stage: 2,
      what: 'Place two even notes inside each quarter-note beat.',
      steps: [
        'Keep the metronome on the main beat.',
        'Count each beat and its halfway point aloud.',
        'Play a familiar scale with two notes per click.'
      ],
      wrong: [
        [
          'The second note is late',
          'Slow the scale down and keep its notes aligned with the metronome.'
        ]
      ],
      needs: { metronome: 'own', 'major-scale': 'rhythm' },
      levels: [],
      tutorial: pianoVideo('eighths', [22, 74]),
      read: ['rhythm']
    },
    {
      id: 'legato',
      name: 'Legato',
      ja: 'レガート',
      track: 'keys',
      stage: 2,
      what: 'Connect notes smoothly with the fingers.',
      steps: [
        'Set right fingers 1-2-3-4-5 on C-D-E-F-G, without pedal.',
        'Sound C, then D; release C as D takes over.',
        'Continue to G, listening for connected notes without gaps.'
      ],
      wrong: [['All the notes overlap', 'Release each old key as the next one sounds.']],
      needs: { 'five-finger': 'own' },
      levels: [],
      tutorial: pianoVideo('legato', [42, 49]),
      read: ['glossary', 'technique', 'start']
    },
    {
      id: 'staccato',
      name: 'Staccato',
      ja: 'スタッカート',
      track: 'keys',
      stage: 2,
      what: 'Play short, separated notes without changing the beat.',
      steps: [
        'Set right fingers 1-2-3-4-5 on C-D-E-F-G.',
        'Play upward, releasing each key soon after sounding it.',
        'Keep the attacks evenly spaced while leaving gaps between notes.'
      ],
      wrong: [
        ['Short notes become faster notes', 'Shorten their length, not the distance between beats.']
      ],
      needs: { legato: 'own', pulse: 'own' },
      levels: [],
      tutorial: pianoVideo('legato', [49, 64]),
      read: ['glossary', 'start']
    },
    {
      id: 'dynamics',
      name: 'Dynamics',
      ja: 'ダイナミクス',
      track: 'keys',
      stage: 2,
      what: 'Control loudness and gradual changes in volume.',
      steps: [
        'Set both hands on C through G as in Hands together.',
        'Play softly in the left hand and loudly in the right, then swap.',
        'Try gradually louder and softer playing without changing the pulse.'
      ],
      wrong: [['Louder also gets faster', 'Keep the pulse steady while changing the touch.']],
      needs: { legato: 'own' },
      levels: [],
      tutorial: page('glossary'),
      read: ['start']
    },
    {
      id: 'diatonic',
      name: 'Diatonic chords',
      ja: 'ダイアトニックコード',
      track: 'chords',
      stage: 2,
      what: 'Find the family of chords built from one scale.',
      steps: [
        'Write the notes of a major scale.',
        'Stack alternate scale notes above each degree.',
        'Name each triad: I, IV and V are major, ii, iii and vi minor, vii° diminished.',
        'In C: C, Dm, Em, F, G, Am, B diminished.'
      ],
      wrong: [
        [
          'Every triad becomes major',
          'Use only that scale’s notes before naming the chord quality.'
        ]
      ],
      needs: { 'minor-triad': 'own', 'major-scale': 'theory' },
      levels: [],
      tutorial: pianoVideo('diatonic', [143, 274]),
      read: ['theory']
    },
    {
      id: 'bass-chords',
      name: 'Bass notes & block chords',
      track: 'backing',
      stage: 2,
      what: 'Put the root in the left hand and the chord in the right.',
      steps: [
        'Put right fingers 1-3-5 on C-E-G.',
        'Play a lower C with the left hand beneath that chord.',
        'For the next chord, put its root in the left hand even if the right hand uses an inversion.'
      ],
      wrong: [
        ['You copy the inversion’s bottom note into the bass', 'Find the chord’s root by its name.']
      ],
      needs: { 'voice-leading': 'own', pulse: 'own' },
      levels: [],
      tutorial: pianoVideo('bassChords', [48, 74]),
      read: ['patterns', 'start']
    },
    {
      id: 'broken-chords',
      name: 'Broken chords',
      track: 'backing',
      stage: 2,
      what: 'Turn a chord into separate notes while keeping the harmony clear.',
      steps: [
        'Put right fingers 1-3-5 on C-E-G.',
        'Play the tones separately with an even pulse instead of sounding the whole chord.',
        'Let the arm and shoulder relax as you move between shapes.'
      ],
      wrong: [
        ['The wrist feels tired', 'Relax the arm and shoulder as you move through the chord tones.']
      ],
      needs: { 'bass-chords': 'own', eighths: 'own' },
      levels: [],
      tutorial: pianoVideo('brokenChords', [90, 128]),
      read: ['technique', 'start', 'patterns']
    },
    {
      id: 'sevenths',
      name: 'Seventh-chord families',
      ja: 'セブンスコード',
      track: 'chords',
      stage: 3,
      what: 'Distinguish major seventh, minor seventh and dominant seventh chords.',
      steps: [
        'Right hand: try C-E-G-B for Cmaj7 with 1-2-3-5.',
        'Lower B to B flat for C7; keep C-E-G.',
        'For Cm7, also lower E to E flat.',
        'Compare the major third/minor third and major seventh/minor seventh in each shape.'
      ],
      wrong: [['7 and maj7 get confused', 'Compare their top notes over the same major triad.']],
      needs: { 'minor-triad': 'own', intervals: 'own' },
      levels: [['ability', 'Pop: intermediate, seventh chords']],
      tutorial: chordVideo([145, 200]),
      read: ['chords', 'cmaj7', 'c7', 'fingering']
    },
    {
      id: 'sus',
      name: 'Suspended chords',
      ja: 'サスペンデッドコード',
      track: 'chords',
      stage: 3,
      what: 'Replace a chord’s third with a second or fourth.',
      steps: [
        'Keep C and G while replacing the triad’s E.',
        'Right hand: C-D-G with 1-2-5 gives Csus2.',
        'Right hand: C-F-G with 1-4-5 gives Csus4.'
      ],
      wrong: [
        [
          'The third stays in the chord',
          'A simple sus chord replaces the third rather than adding to it.'
        ]
      ],
      needs: { 'major-triad': 'own' },
      levels: [],
      tutorial: pianoVideo('sus', [1, 29]),
      read: ['csus', 'chords']
    },
    {
      id: 'add9',
      name: 'Add9 chords',
      track: 'chords',
      stage: 3,
      what: 'Add the ninth’s colour to a triad without adding a seventh.',
      steps: [
        'Start from the C major tones C-E-G; the added ninth is D.',
        'Try the compact Cadd2 voicing C-D-E-G with right fingers 1-2-3-5.',
        'Compare it with Cadd9’s wider C-E-G-D; both contain the same notes and no seventh.'
      ],
      wrong: [['You read add9 as 9', 'A 9 chord implies a seventh; add9 alone does not.']],
      needs: { 'minor-triad': 'own', intervals: 'own' },
      levels: [],
      tutorial: pianoVideo('add9', [12, 25]),
      read: ['cadd', 'chords']
    },
    {
      id: 'slash',
      name: 'Slash chords',
      ja: '分数コード',
      track: 'backing',
      stage: 3,
      what: 'Read the chord before the slash and its bass note after it.',
      steps: [
        'Read C/E as a C major chord over an E bass.',
        'Right hand: C-E-G with 1-3-5.',
        'Left hand: play an E below that chord, then compare it with a C bass.'
      ],
      wrong: [['You play two full chords', 'The right side of a slash chord names a bass note.']],
      needs: { 'bass-chords': 'own', inversions: 'own' },
      levels: [],
      tutorial: pianoVideo('slash', [45, 99]),
      read: ['inversions', 'triadfingers']
    },
    {
      id: 'arpeggios',
      name: 'Arpeggios',
      ja: 'アルペジオ',
      track: 'backing',
      stage: 3,
      what: 'Carry a broken chord across an octave with a moving arm.',
      steps: [
        'Play the A minor arpeggio A-C-E-A from low to high, one hand at a time.',
        'Going up, use 1-2-3-5 with your right hand. With your left, use 5-4-2-1 or 5-3-2-1.',
        'Release old notes as the arm travels towards the next ones.',
        'For longer arpeggios, cross or tuck fingers without holding a stretched hand.'
      ],
      wrong: [
        [
          'You stretch and lock the wrist',
          'Let the whole forearm travel and release the previous note.'
        ]
      ],
      needs: { 'broken-chords': 'own' },
      levels: [['ability', 'Pop: intermediate, arpeggios']],
      tutorial: pianoVideo('brokenChords', [174, 214]),
      read: ['arpeggios', 'arpfingers']
    },
    {
      id: 'octaves',
      name: 'Octave intervals',
      ja: 'オクターブ',
      track: 'keys',
      stage: 1,
      what: 'Identify the distance from one note to its next higher or lower namesake.',
      steps: [
        'Choose a note on the keyboard.',
        'Find the nearest higher key with the same name.',
        'Count the half steps between them: always twelve. The name repeats, the pitch is higher.'
      ],
      wrong: [
        [
          'You stop at a different note name',
          'Find the next matching name, such as C to the next C.'
        ]
      ],
      needs: { keyboard: 'own' },
      levels: [],
      tutorial: pianoVideo('intervals', [31, 45]),
      read: ['notes']
    },
    {
      id: 'triplets',
      name: 'Triplets',
      track: 'time',
      stage: 3,
      what: 'Fit three evenly spaced notes into one beat.',
      steps: [
        'Keep a slow click as the beat.',
        'Speak three equal syllables inside every click.',
        'Play the same division on a scale you already know.'
      ],
      wrong: [
        [
          'The notes rush together',
          'Practise the triplet scale one hand at a time before combining hands.'
        ]
      ],
      needs: { eighths: 'own' },
      levels: [],
      tutorial: page('rhythm')
    },
    {
      id: 'sixteenths',
      name: 'Sixteenth-note subdivision',
      track: 'time',
      stage: 3,
      what: 'Fit four even notes into each quarter-note beat.',
      steps: [
        'Slow the click before doubling your eighth notes.',
        'Count four equal places per beat.',
        'Play one hand first and keep the downbeat easy to hear.'
      ],
      wrong: [['The last notes squeeze in', 'Reduce the tempo and count all four places aloud.']],
      needs: { eighths: 'own', 'major-scale': 'tutorial' },
      levels: [],
      tutorial: page('rhythm')
    },
    {
      id: 'sustain',
      name: 'Sustain pedal',
      ja: 'ダンパーペダル',
      track: 'backing',
      stage: 3,
      what: 'Carry resonance between notes without mixing unrelated harmonies.',
      steps: [
        'Rest your right heel on the floor, the ball of the foot on the rightmost pedal.',
        'Play a chord, then press the pedal. The sound stays when your fingers leave the keys.',
        'Play the next chord. Just after it sounds, lift the pedal and press it again at once.',
        'Hold the new keys down until the pedal is down again.'
      ],
      wrong: [
        [
          'A gap opens between the chords',
          'You lifted too early. Change the pedal after the new chord, not before it.'
        ],
        [
          'Everything sounds blurred',
          'Release the pedal more often and practise the passage without it.'
        ]
      ],
      needs: { 'bass-chords': 'own', legato: 'pedals' },
      levels: [],
      tutorial: pianoVideo('sustain', [85, 116]),
      read: ['pedals', 'pedalchange']
    },
    {
      id: 'independence',
      name: 'Hand independence',
      track: 'backing',
      stage: 3,
      what: 'Give each hand its own articulation or movement.',
      steps: [
        'Use the C-to-G five-finger positions in each hand.',
        'Play legato with the right hand and staccato with the left.',
        'Combine the hands slowly, then swap their articulations.'
      ],
      wrong: [
        ['Both hands copy the same touch', 'Learn each hand’s touch separately, then combine them.']
      ],
      needs: { 'hands-together': 'own', staccato: 'own', legato: 'own' },
      levels: [],
      tutorial: pianoVideo('legato', [55, 75]),
      read: ['independence', 'start']
    },
    {
      id: 'lead-sheet',
      name: 'Lead sheets',
      ja: 'リードシート',
      track: 'backing',
      stage: 3,
      what: 'Read a melody and chord symbols, then supply your own accompaniment.',
      steps: [
        'Use a sheet you own or an original melody.',
        'Learn the melody and chord changes separately.',
        'Combine melody in the right hand with simple left-hand chords.'
      ],
      wrong: [
        ['Decoration hides the tune', 'Start with the simplest accompaniment and add detail later.']
      ],
      needs: { 'grand-staff': 'own', 'bass-chords': 'own', independence: 'own' },
      levels: [],
      tutorial: page('jazz')
    },
    {
      id: 'pop-progression',
      name: 'I–V–vi–IV progression',
      track: 'backing',
      stage: 3,
      what: 'Follow a common pop chord family by scale degree rather than fixed letters.',
      steps: [
        'Find degrees one, five, six and four in a major key.',
        'Use major, major, minor and major triads. In C: C, G, Am, F.',
        'Connect them with nearby inversions and an even pulse.'
      ],
      wrong: [['The vi chord becomes major', 'Check its third against the key signature.']],
      needs: { diatonic: 'own', 'voice-leading': 'own' },
      levels: [['ability', 'Pop: beginner, common chord progressions']],
      tutorial: pianoVideo('bassChords', [23, 37]),
      read: ['patterns', 'theory']
    },
    {
      id: 'royal-road',
      name: 'Royal Road progression',
      ja: '王道進行・4536進行',
      track: 'backing',
      stage: 3,
      what: 'Recognize the IV–V–iii–vi chord family used in Japanese pop.',
      steps: [
        'In C major, practise the left-hand roots F-G-E-A below middle C.',
        'Right hand, fingers 1-3-5: F-A-C, then G-B-D.',
        'With the same fingers, play E-G-B, then A-C-E; these last two chords are minor.',
        'Add the matching left-hand roots, then try closer right-hand inversions.'
      ],
      wrong: [['You assume the first chord is the tonic', 'The progression begins on IV, not I.']],
      needs: { diatonic: 'own', 'voice-leading': 'own' },
      levels: [],
      tutorial: page('oudou'),
      read: ['fingering']
    },
    {
      id: 'pentatonic',
      name: 'Pentatonic scales',
      ja: 'ペンタトニックスケール',
      track: 'ear',
      stage: 3,
      what: 'Use a five-note scale for simple ear work and improvisation.',
      steps: [
        'For major pentatonic, take degrees 1, 2, 3, 5 and 6 of a major scale. In C: C-D-E-G-A.',
        'For minor, use 1, flat 3, 4, 5 and flat 7 relative to major. In A: A-C-D-E-G.',
        'Compare each scale with its matching tonic chord.'
      ],
      wrong: [
        [
          'Extra notes creep into major pentatonic',
          'Remove degrees four and seven from the major scale.'
        ]
      ],
      needs: { 'natural-minor': 'own', 'major-scale': 'own' },
      levels: [['ability', 'Pop: intermediate, pentatonic scales']],
      tutorial: pianoVideo('pentatonic', [43, 138]),
      read: ['scales']
    },
    {
      id: 'open-voicing',
      name: 'Open voicings',
      ja: 'オープンヴォイシング',
      track: 'arrange',
      stage: 4,
      what: 'Spread chord tones across the hands instead of packing them together.',
      steps: [
        'Start with a chord you know, such as C-E-G.',
        'Move the middle note up an octave: C and G in the left hand, E above in the right.',
        'Listen for space between bass and upper voices.'
      ],
      wrong: [['The shape is too wide for one hand', 'Divide the notes between hands.']],
      needs: { inversions: 'own', octaves: 'own' },
      levels: [],
      tutorial: pianoVideo('openVoicing', [67, 91]),
      read: ['voicings']
    },
    {
      id: 'shell',
      name: 'Shell voicings',
      ja: 'シェルヴォイシング',
      track: 'arrange',
      stage: 4,
      what: 'Outline harmony with fewer notes to leave room for a melody.',
      steps: [
        'Choose a seventh chord.',
        'Play only its root and seventh in the left hand. For Cmaj7: C and B.',
        'Without the third you cannot tell major from minor. Let the melody or right hand play it.'
      ],
      wrong: [
        ['The accompaniment masks the melody', 'Remove inner notes and lighten the left hand.']
      ],
      needs: { sevenths: 'own', 'open-voicing': 'own' },
      levels: [],
      tutorial: page('voicings')
    },
    {
      id: 'harmonize',
      name: 'Harmonizing a melody',
      track: 'arrange',
      stage: 4,
      what: 'Support a melody note with tones from the chord beneath it.',
      steps: [
        'Use an original melody or a sheet you own.',
        'Identify the current chord and its tones.',
        'Place one or two chord tones below the melody.'
      ],
      wrong: [
        ['Every note gets a thick chord', 'Use fewer harmony notes where the line needs space.']
      ],
      needs: { 'lead-sheet': 'own', inversions: 'harmony' },
      levels: [['ability', 'Pop: intermediate, melody harmonization']],
      tutorial: pianoVideo('harmonize', [391, 462]),
      read: ['harmony']
    },
    {
      id: 'melody-balance',
      name: 'Melody voicing',
      track: 'arrange',
      stage: 4,
      what: 'Make the melody sound clearly above a softer accompaniment.',
      steps: [
        'Play the melody alone to settle its sound.',
        'Add the other hand at a lower volume.',
        'Listen for an unbroken melody, then swap which hand leads.'
      ],
      wrong: [
        [
          'Both hands get louder together',
          'Practise the volume difference on a short, easy figure.'
        ]
      ],
      needs: { dynamics: 'own', independence: 'own', harmonize: 'own' },
      levels: [],
      tutorial: page('independence')
    },
    {
      id: 'swing',
      name: 'Swing rhythm',
      ja: 'スウィング',
      track: 'time',
      stage: 4,
      what: 'Shape paired eighth notes with a long-short feel.',
      steps: [
        'Keep a steady underlying beat.',
        'Use a triplet subdivision to begin feeling long-short pairs.',
        'Listen to the style and adjust rather than forcing a rigid ratio.'
      ],
      wrong: [
        [
          'Swing becomes uneven rushing',
          'Keep the main beats steady while changing the subdivision.'
        ]
      ],
      needs: { triplets: 'own' },
      levels: [],
      tutorial: page('jazz')
    },
    {
      id: 'comping',
      name: 'Comping',
      ja: 'コンピング',
      track: 'arrange',
      stage: 4,
      what: 'Accompany with chord attacks and rests that leave space for the lead.',
      steps: [
        'Choose a familiar chord sequence.',
        'Keep time while placing some chord attacks between beats.',
        'Leave rests and listen to the melody’s rhythm.'
      ],
      wrong: [['You fill every gap', 'Repeat a simpler rhythm with deliberate rests.']],
      needs: { eighths: 'own', sevenths: 'own', 'melody-balance': 'own' },
      levels: [],
      tutorial: page('jazz')
    },
    {
      id: 'two-five-one',
      name: 'ii–V–I',
      ja: 'ツーファイブ',
      track: 'arrange',
      stage: 4,
      what: 'Recognize and play the second-to-fifth-to-tonic harmonic movement.',
      steps: [
        'Find ii, V and I in a major key.',
        'Build a minor seventh, a dominant seventh and a major seventh. In C: Dm7, G7, Cmaj7.',
        'Use inversions to connect their voices smoothly.'
      ],
      wrong: [
        ['All three chords get the same seventh quality', 'Check the chord tones against the key.']
      ],
      needs: { sevenths: 'own', 'voice-leading': 'own', diatonic: 'own' },
      levels: [],
      tutorial: pianoVideo('twoFiveOne', [50, 71]),
      read: ['jazz']
    },
    {
      id: 'chords-by-ear',
      name: 'Recognizing chords by ear',
      track: 'ear',
      stage: 4,
      what: 'Compare chord qualities and root movements before checking their names.',
      steps: [
        'Learn the diatonic chord family in one key.',
        'Associate familiar chord movements with music you already know.',
        'Practise hearing and playing those movements in other keys.'
      ],
      wrong: [['You guess from mood alone', 'Check the root movement and chord tones as well.']],
      needs: { diatonic: 'tutorial', intervals: 'own' },
      levels: [],
      tutorial: page('ear')
    },
    {
      id: 'borrowed',
      name: 'Borrowed chords',
      ja: '借用和音',
      track: 'arrange',
      stage: 4,
      what: 'Add a chord from the parallel minor to a major-key passage.',
      steps: [
        'Start with a major-key harmony.',
        'Swap its IV for the parallel minor’s iv. In C: F-A-C becomes F-A flat-C.',
        'Check the changed note against the melody before using it.'
      ],
      wrong: [
        [
          'Any outside chord gets called borrowed',
          'Identify the parallel key that supplies its notes.'
        ]
      ],
      needs: { 'chords-by-ear': 'own', 'natural-minor': 'own', harmonize: 'own' },
      levels: [],
      tutorial: page('ear'),
      read: ['mixture', 'oudou']
    },
    {
      id: 'sixths',
      name: 'Sixth chords',
      track: 'chords',
      stage: 4,
      what: 'Add a major sixth above the root of a major or minor triad.',
      steps: [
        'Start with C-E-G and add A, a major sixth above C.',
        'Right hand: play C-E-G-A using 1-2-3-4 for C6.',
        'For Cm6, lower E to E flat while keeping the added A natural.'
      ],
      wrong: [
        [
          'A minor sixth chord gets a flat sixth',
          'The triad is minor; the added sixth stays major.'
        ]
      ],
      needs: { sevenths: 'own', intervals: 'own' },
      levels: [],
      tutorial: pianoVideo('sixths', [11, 28]),
      read: ['chords', 'c6']
    },
    {
      id: 'diminished',
      name: 'Diminished chords',
      ja: 'ディミニッシュコード',
      track: 'chords',
      stage: 4,
      what: 'Build a diminished triad and extend it to a diminished seventh.',
      steps: [
        'Stack minor thirds from C to E flat to G flat.',
        'Play that C diminished triad with right fingers 1-3-5.',
        'Add B double-flat for dim7; use B flat instead for the half-diminished seventh.'
      ],
      wrong: [['dim7 and m7 flat 5 get mixed up', 'Their sevenths differ by one half step.']],
      needs: { sevenths: 'own', intervals: 'own' },
      levels: [],
      tutorial: chordVideo([256, 281]),
      read: ['chords', 'cdim']
    },
    {
      id: 'augmented',
      name: 'Augmented triads',
      ja: 'オーギュメントコード',
      track: 'chords',
      stage: 4,
      what: 'Raise a major triad’s fifth to make an augmented chord.',
      steps: [
        'Start from C-E-G in the right hand.',
        'Raise G to G sharp, giving C-E-G sharp with fingers 1-3-5.',
        'Check the two stacked major thirds: C to E, then E to G sharp.'
      ],
      wrong: [
        ['The third gets raised instead', 'Name root, third and fifth before changing the fifth.']
      ],
      needs: { 'major-triad': 'own', intervals: 'own' },
      levels: [],
      tutorial: chordVideo([114, 135]),
      read: ['caug', 'chords']
    },
    {
      id: 'rootless',
      name: 'Rootless voicings',
      ja: 'ルートレスヴォイシング',
      track: 'arrange',
      stage: 5,
      what: 'Leave out the root when another part already supplies the bass.',
      steps: [
        'Choose a seventh chord with a clear bass part.',
        'Remove the root from your upper chord.',
        'Add the ninth on top. For Cmaj7: E-G-B-D over a C in the bass.',
        'Keep the third and seventh. They tell the listener which chord it is.'
      ],
      wrong: [
        ['The harmony loses its foundation', 'Check that the bass really supplies the root.']
      ],
      needs: { shell: 'own', 'two-five-one': 'own', add9: 'own' },
      levels: [],
      tutorial: page('voicings'),
      read: ['guidetones']
    },
    {
      id: 'drop-two',
      name: 'Drop-2 voicings',
      ja: 'ドロップ2ヴォイシング',
      track: 'arrange',
      stage: 5,
      what: 'Open a four-note chord by lowering its second-highest voice an octave.',
      steps: [
        'Arrange four chord tones close together.',
        'Find the second note from the top.',
        'Move only that note down an octave. C-E-G-B becomes G-C-E-B, split between the hands.'
      ],
      wrong: [
        ['You lower the second note from the bottom', 'Count voices down from the highest note.']
      ],
      needs: { 'open-voicing': 'own', sevenths: 'own' },
      levels: [],
      tutorial: pianoVideo('dropTwo', [145, 180]),
      read: ['voicings']
    },
    {
      id: 'secondary-dominants',
      name: 'Secondary dominants',
      ja: 'セカンダリードミナント',
      track: 'arrange',
      stage: 5,
      what: 'Approach a target chord using that chord’s own dominant.',
      steps: [
        'Choose a target chord within the key.',
        'Find the dominant seventh a fifth above its root. In C, E7 leads to Am, with G sharp as the new note.',
        'Place it before the target and check its altered notes against the melody.'
      ],
      wrong: [
        ['The altered chord has no destination', 'Name its target before choosing the dominant.']
      ],
      needs: { 'two-five-one': 'own', harmonize: 'own' },
      levels: [],
      tutorial: page('arrange')
    },
    {
      id: 'pedal-point',
      name: 'Pedal point',
      ja: 'ペダルポイント',
      track: 'arrange',
      stage: 5,
      what: 'Keep one bass pitch while the harmony above it changes.',
      steps: [
        'Choose a sustained bass note.',
        'Move through upper chords while keeping that bass.',
        'Listen for tension and choose where it resolves.'
      ],
      wrong: [
        ['The bass changes with every chord', 'Practise the upper changes over a held bass first.']
      ],
      needs: { slash: 'own', 'open-voicing': 'own' },
      levels: [],
      tutorial: pianoVideo('pedalPoint', [311, 338]),
      read: ['arrange']
    },
    {
      id: 'transpose',
      name: 'Transposition',
      ja: '移調',
      track: 'ear',
      stage: 5,
      what: 'Move harmony to another key while preserving its degrees and chord qualities.',
      steps: [
        'Name the original key and each chord’s scale degree.',
        'Find those degrees in the new key.',
        'Keep each chord’s quality. C-G-Am-F in C becomes D-A-Bm-G in D.'
      ],
      wrong: [
        ['Only the chord roots move correctly', 'Check thirds, sevenths and slash basses too.']
      ],
      needs: { 'key-signatures': 'own', diatonic: 'own', 'voice-leading': 'own' },
      levels: [['ability', 'Pop: advanced, transposition']],
      tutorial: pianoVideo('twoFiveOne', [50, 91]),
      read: ['keys']
    },
    {
      id: 'modulation',
      name: 'Modulation',
      ja: '転調',
      track: 'arrange',
      stage: 5,
      what: 'Establish a new tonal centre within an arrangement.',
      steps: [
        'Choose the destination key.',
        'Compare a direct change with a chord shared by both keys.',
        'Confirm the new key with a cadence: its dominant, then its tonic.'
      ],
      wrong: [
        [
          'A brief outside chord gets called a new key',
          'Listen for a sustained change of tonal centre.'
        ]
      ],
      needs: { transpose: 'own', 'secondary-dominants': 'own' },
      levels: [],
      tutorial: page('keys'),
      read: ['openmodulation']
    },
    {
      id: 'polyrhythm',
      name: 'Three against two',
      ja: 'ポリリズム',
      track: 'time',
      stage: 5,
      what: 'Fit three equal attacks in one hand against two in the other.',
      steps: [
        'Play three evenly spaced attacks in the right hand.',
        'Fit two evenly spaced left-hand attacks into the same span.',
        'Count six even pulses: right hand on 1, 3 and 5, left hand on 1 and 4.',
        'The order you hear: together, right, left, right.'
      ],
      wrong: [['You alternate the hands mechanically', 'Keep each hand’s own spacing even.']],
      needs: { triplets: 'own', independence: 'own' },
      levels: [],
      tutorial: pianoVideo('polyrhythm', [160, 212]),
      read: ['rhythm', 'crossrhythm']
    },
    {
      id: 'relative-substitution',
      name: 'Relative minor substitution',
      track: 'arrange',
      stage: 5,
      what: 'Try a major chord’s relative minor as a different harmony for the same melody.',
      steps: [
        'Find a major chord in an arrangement.',
        'Try its relative minor and compare their shared tones. C and Am share C and E.',
        'Keep the substitution only if it supports the melody and phrase.'
      ],
      wrong: [
        [
          'Shared tones seem to guarantee a good replacement',
          'Listen to the bass and destination as well as the melody.'
        ]
      ],
      needs: { harmonize: 'own', 'chords-by-ear': 'own', diatonic: 'own' },
      levels: [],
      tutorial: page('arrange')
    },
    ...pianoPlaying
  ]
};
