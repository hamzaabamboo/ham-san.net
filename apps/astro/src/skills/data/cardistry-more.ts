import type { Skill, Tutorial } from './types';

const yt = (
  id: string,
  by: string,
  title: string,
  seconds: number,
  show?: [number, number]
): Tutorial => ({ url: `https://www.youtube.com/watch?v=${id}`, by, title, seconds, show });
const soc = (id: string, title: string, seconds: number, show?: [number, number]) =>
  yt(id, 'School Of Cardistry', `Cardistry for Beginners: ${title}`, seconds, show);

/** Moves other moves are made of, one of the hardest two-handed cuts, and the way to moves of your own. */
export const cardistryMore: Skill[] = [
  {
    id: 'corner-spin',
    name: 'Corner spin',
    track: 'one',
    stage: 2,
    what: 'A few cards turn between two fingertips that hold opposite corners. Many hard moves are built on it.',
    steps: [
      'Take four cards, seven at most, from the top of the deck in your left hand.',
      'Hold the small packet by two opposite corners: right thumb near right, middle finger far left.',
      'Push it against the left middle finger, so that it turns half round and off the deck.',
      'Index finger to the short edge: pull it up a quarter turn, then push it down another quarter.',
      'Turn your wrist outwards while the index finger pushes on. That gives one more half turn.',
      'Curl your index finger. Its knuckle turns the packet back until it lies flat in your palm.',
      'Square it there with the middle finger and put it back on the deck.'
    ],
    wrong: [
      ['The cards spread while they turn', 'Too many cards. Stay at about four.'],
      ['The packet bends', 'You press the corners together. Only just hold them.'],
      [
        'It wobbles between the fingers',
        'Practise the turn alone, and try other spots on the fingertips until nothing slips.'
      ]
    ],
    needs: { mechanics: 'tutorial' },
    levels: [['cb', 'Level 2']],
    tutorial: soc('KpRSNCWtz3o', 'Basic - Corner Spin Grip Tutorial', 568, [327, 383])
  },
  {
    id: 'pincho',
    name: 'Pincho',
    track: 'one',
    stage: 2,
    what: 'Oliver Sogard’s twirl: a small packet turns round the index finger of the hand that holds the deck.',
    steps: [
      'Start in left straddle grip with a small packet on top.',
      'Push it down a little with your index finger and curl the middle finger in, until the middle finger lets go.',
      'Now index finger and thumb hold it. Push up with the thumb and curl index and middle finger.',
      'Let the long edge touch the base of your palm. That is what makes the turn big.',
      'Middle finger to the short edge: it takes over and the thumb lets go.',
      'Stretch your index finger. The packet turns.',
      'Thumb to the short edge, curl the index finger again. The packet turns face down onto the deck.'
    ],
    wrong: [
      ['One card splits off', 'Your hands are damp. Dry them, the packet has to slide.'],
      ['The turn looks small', 'The long edge did not reach the palm. Curl the fingers further in.']
    ],
    needs: { straddle: 'tutorial', charlier: 'own' },
    levels: [['cb', 'Level 2']],
    tutorial: yt(
      'CiFSZ7CTVu8',
      'dealersgrip',
      'Pincho │ Cardistry Tutorial by Oliver Sogard',
      495,
      [213, 224]
    )
  },
  {
    id: 'filming',
    name: 'Film your moves',
    track: 'hand',
    stage: 3,
    what: 'Cardistry is mostly seen on video. And the slow replay shows you what your hands really do.',
    steps: [
      'Clean background, plenty of light, camera on something firm.',
      'Choose an angle that shows both hands and the deck all the time.',
      'With 60 frames a second, set the shutter to 1/120 second or shorter. Fast cards need more light then.',
      'Watch it slowly. What hides behind a finger or a packet, nobody sees.',
      'Film one move many times and keep the one without a slip.',
      'Leave effects and quick cuts out. The move has to be clear.'
    ],
    wrong: [
      [
        'It only looks good from above, where you see it',
        'Practise in front of a mirror and choose another angle.'
      ],
      [
        'The picture flickers',
        'Lamps do that. Try 1/100 second where the mains run at 50 Hz, as in Tokyo, or go to a window.'
      ]
    ],
    needs: { 'three-packet': 'own' },
    levels: [],
    read: ['cbGuide', 'selfish', 'phoneFilm'],
    tutorial: yt(
      '15CLkq-am2U',
      'X-Decks',
      'Video tutorial: How to Improve your Cardistry Videos RIGHT NOW!',
      385,
      [28, 131]
    )
  },
  {
    id: 'candice',
    name: 'Candice',
    track: 'two',
    stage: 4,
    what: 'A small display that suddenly becomes huge, built on a scissor cut in one hand.',
    steps: [
      'Break into Z grip.',
      'With your left thumb begin a scissor cut in the bottom half of the deck.',
      'At the same time put your right little finger to the bottom of its packet.',
      'Stretch right little finger and thumb and open the scissor cut together: one, two.',
      'To close, bring the right thumb to the left little finger while the left thumb closes its packet halfway.',
      'Go straight into a second scissor cut with the left hand.',
      'Meanwhile press the right packet with the little finger against the left index and turn it onto the other.',
      'Complete the scissor cut, and put the right-hand packet back on top.'
    ],
    wrong: [
      [
        'It opens in two jerks',
        'Both hands stretch in the same moment. Do each half alone, then count "one, two" with both.'
      ],
      [
        'The second scissor cut falls apart',
        'Go back to the scissor cut alone, twice in a row without a stop.'
      ]
    ],
    needs: { 'z-grip': 'tutorial', scissor: 'tutorial' },
    levels: [],
    tutorial: soc('eBMh6PjDIeQ', 'Two-handed Cut - Candice Tutorial', 165, [139, 160])
  },
  {
    id: 'squoze',
    name: 'Squoze',
    track: 'two',
    stage: 4,
    what: 'Eliot Slevin’s swirling cut: packets change hands and places without a stop. His take on the Squeeze Cut.',
    steps: [
      'From left straddle grip break into Z grip, with about half the deck in the lift.',
      'Break one more packet off the top with your right index. You hold four packets now.',
      'Turn your right hand down until its lower packet touches your left little finger.',
      'Lay your left thumb beside the packet that rests on your left index, as for a scissor cut.',
      'Break off another with the right index. Push forwards and drop the one at the left little finger on the deck.',
      'Touch your left thumb with the packet between right thumb and middle finger, and leave it there.',
      'Move the top packet forwards past the one at your left thumb and down again: the two have changed places.',
      'Take the packet between your two thumbs with right index and thumb. Then a scissor cut with the left hand.',
      'Touch your left little finger with the top packet, swivel it round and drop it on the rest.'
    ],
    wrong: [
      [
        'It looks like building blocks',
        'Break the packet off while the hand already moves forwards. No step waits for the one before.'
      ],
      [
        'You get lost in the middle',
        'Learn it in three parts: to the dropped packet, the change of places, the scissor cut with the swivel.'
      ]
    ],
    needs: { 'z-grip': 'tutorial', scissor: 'tutorial', sybil: 'own' },
    levels: [['cb', 'Level 4']],
    tutorial: yt(
      'yUcFV99CcAE',
      'Daniel Huckins',
      "'SQUOZE' Cardistry Tutorial // Intermediate Card Shuffling",
      395,
      [290, 340]
    )
  },
  {
    id: 'own-move',
    name: 'A move of your own',
    track: 'two',
    stage: 5,
    what: 'Join pieces you know in a new way, until there is something only you do.',
    steps: [
      'Decide first: for your own hands, or for people who watch? Both are fine.',
      'Take a grip in which a move ends and look for another move that begins there.',
      'Mix kinds: a cut with a fan, a display with one card.',
      'Let the camera run while you play around. Good accidents are hard to find again.',
      'Find the spot where it goes wrong most often. Change it or take it out.',
      'Take away packets and phases. Each one makes it harder and not better.',
      'Do it until it lands the first time. Only then look whether somebody did it before, and name them.'
    ],
    wrong: [
      [
        'Nobody understands what happened',
        'Too much at once, or a finger is in front. Show one idea.'
      ],
      ['Nothing comes to you', 'Learn a kind you have never tried for a week, then come back.']
    ],
    needs: { combo: 'own', filming: 'own' },
    levels: [],
    read: ['selfish', 'dilemma'],
    tutorial: {
      url: 'https://whoshuffleslikethat.com/p/practical-cardistry',
      by: 'Who Shuffles Like That?',
      title: 'Practical Cardistry'
    }
  },
  {
    id: 'pandora',
    name: 'Pandora',
    ja: 'パンドラ',
    track: 'two',
    stage: 6,
    what: 'Dan and Dave’s long cut in four parts: display, tornado, cutting, closure. One of the hardest here.',
    steps: [
      'Learn the four parts one by one. Only join two when both are safe.',
      'Display: lift a little less than half. Strip a third or half of it off with your right palm.',
      'Slide the stripped packet down with the right index. It pivots on the middle finger.',
      'Catch it with left ring and middle finger, and add the little finger at once. Before that nothing holds it.',
      'Close, strip again with the left hand, and open the display.',
      'Tornado: the right ring finger turns the packet in the middle, as often as you like.',
      'Cutting: strip a packet with your thumb and clip it between left middle and ring finger.',
      'Do a scissor cut and add the packet as it closes. Then open it again the other way.',
      'Closure: put the turning packet in the middle, lift, and let it pivot on the left middle finger.',
      'Bring all packets together on the deck.'
    ],
    phases: [
      { text: 'Display: strip, catch, open', through: 5, show: [108, 283] },
      { text: 'Tornado', through: 6, show: [284, 346] },
      { text: 'Cutting: strip, clip, scissor cut', through: 8, show: [348, 446] },
      { text: 'Closure', through: 10, show: [447, 749] }
    ],
    wrong: [
      [
        'The first packet drops',
        'You are too slow. Catch it and put the little finger on in one go.'
      ],
      [
        'The cards will not strip',
        'Cold, dry hands cannot do it. Warm them, a little moisture helps.'
      ],
      [
        'You get lost in the closure',
        'Follow the slow pictures at the end of the video, from both angles.'
      ]
    ],
    needs: { tornado: 'tutorial', scissor: 'tutorial', mockingbird: 'own' },
    levels: [
      ['cb', 'Level 8'],
      ['wired', 'Level 21 of 22']
    ],
    tutorial: yt('nHimXiGDQWE', 'Ekaterina', 'ADVANCED CARDISTRY - PANDORA', 923, [738, 800])
  }
];
