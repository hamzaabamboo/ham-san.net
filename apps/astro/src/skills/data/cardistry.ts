import { cardistryMore } from './cardistry-more';
import type { Hobby, Tutorial } from './types';

const yt = (
  id: string,
  by: string,
  title: string,
  seconds: number,
  show?: [number, number]
): Tutorial => ({ url: `https://www.youtube.com/watch?v=${id}`, by, title, seconds, show });
const soc = (id: string, title: string, seconds: number, show?: [number, number]) =>
  yt(id, 'School Of Cardistry', `Cardistry for Beginners: ${title}`, seconds, show);
const grips = (show: [number, number]) => soc('e8PAMLgLcfY', 'Basics - Grips', 156, show);
const lotus = (id: string, name: string, seconds: number, show: [number, number]) =>
  yt(id, 'lotusinhand', `Cardistry Bootcamp - Basics / ${name} Tutorial`, seconds, show);

export const cardistry: Hobby = {
  id: 'cardistry',
  name: 'Cardistry',
  ja: 'カーディストリー',
  tracks: [
    { id: 'hand', name: 'Handling' },
    { id: 'one', name: 'One hand', ja: 'ワンハンド' },
    { id: 'two', name: 'Two hands', ja: 'ツーハンド' },
    { id: 'fan', name: 'Fans', ja: 'ファン' },
    { id: 'air', name: 'Aerials' },
    { id: 'card', name: 'One card' }
  ],
  stages: [
    { name: 'First hold', basis: 'Cardistry Base, level 1: Basic Grips' },
    { name: 'Beginner', basis: 'Cardistry Base level 1 and CRDSTRY, Getting started' },
    { name: 'Easy', basis: 'Cardistry Base, level 2' },
    { name: 'Medium', basis: 'Cardistry Base, level 3; the rest by this app' },
    { name: 'Advanced', basis: 'Cardistry Base, level 4; the rest by this app' },
    { name: 'Expert', basis: 'Cardistry Base, levels 5 and 6; the rest by this app' },
    { name: 'Pro', basis: 'Cardistry Base, level 7 and up' }
  ],
  sources: {
    cb: { title: 'Cardistry Base: moves with levels', url: 'https://cardistrybase.com/moves' },
    crd: {
      title: 'CRDSTRY tutorial list, copied by The Babbit’s Grimoire',
      url: 'https://babbitsgrimoire.com/2022/05/curated-cardistry-tutorial-collection'
    },
    jh: {
      title: 'The Joker House: 30 tricks by level',
      url: 'https://thejokerhouse.com/en/content/56-cardistry-tricks'
    },
    wired: {
      title: 'WIRED: Dan and Dave, 22 levels',
      url: 'https://www.youtube.com/watch?v=tMaagZXYhJQ'
    },
    dd: {
      title: 'Dan and Dave: What is cardistry?',
      url: 'https://dananddave.com/blogs/news/what-is-cardistry'
    },
    c54: {
      title: 'The54Club: beginner move list',
      url: 'https://www.the54club.com/2025/02/19/1-5%e3%80%80%e5%88%9d%e5%bf%83%e8%80%85%e5%90%91%e3%81%91%e3%83%a0%e3%83%bc%e3%83%96%e3%83%aa%e3%82%b9%e3%83%88/'
    },
    c54grip: { title: 'The54Club: グリップ', url: 'https://www.the54club.com/2023/03/28/grip/' },
    c54regrip: {
      title: 'The54Club: デックの持ち替え',
      url: 'https://www.the54club.com/2023/03/28/regrip/'
    },
    guide: {
      title: '52Kards: beginner’s guide to cardistry',
      url: 'https://shop.52kards.com/blogs/posts/beginners-guide-to-learning-cardistry-v2'
    },
    charlier: {
      title: '52Kards: Charlier Cut',
      url: 'https://52kards.com/blogs/tutorials/charlier-cut'
    },
    rev: {
      title: '52Kards: One Handed Revolution Cut',
      url: 'https://52kards.com/blogs/tutorials/card-tricks-one-handed-revolution-cut'
    },
    thumb: {
      title: '52Kards: The Thumb Fan',
      url: 'https://52kards.com/blogs/tutorials/thumb-fan'
    },
    ribbon: {
      title: '52Kards: Ribbon Spread and Flip',
      url: 'https://52kards.com/blogs/tutorials/ribbon-spread'
    },
    fall: { title: '52Kards: Waterfall', url: 'https://52kards.com/blogs/tutorials/waterfall' },
    cbGuide: { title: 'Cardistry Base: beginner’s guide', url: 'https://cardistrybase.com/guide' },
    selfish: {
      title: 'SQUAREUP: The Selfish Creator',
      url: 'https://squareup.substack.com/p/the-selfish-creator'
    },
    dilemma: {
      title: 'Who Shuffles Like That?: learn new moves or make your own',
      url: 'https://whoshuffleslikethat.com/p/the-cardists-dilemma-should-you-learn'
    },
    phoneFilm: {
      title: 'RecruitMyGame: filming fast movement with a phone',
      url: 'https://www.recruitmygame.com/blog/how-to-film-sports-highlights-with-a-smartphone-settings-positioning-and-the-mistakes-that-ruin-footage-how-to-make-a-highlight-video'
    },
    hot: { title: '52Kards: Hot Shot Cut', url: 'https://52kards.com/blogs/tutorials/hot-shot-cut' }
  },
  skills: [
    {
      id: 'mechanics',
      name: 'Mechanic’s grip',
      ja: 'ディーラーズグリップ',
      track: 'hand',
      stage: 0,
      what: 'The resting hold: the deck lies in your left hand, thumb on one long side and fingers on the other.',
      steps: [
        'Hold the deck in your left hand, thumb along the left long edge. Mirror the recipe for your right hand.',
        'Put your index finger on the far short end.',
        'Put the other three fingers along the right long edge.',
        'Keep a small gap between the deck and your palm.'
      ],
      wrong: [
        ['The thumb bows the cards', 'Hold loosely, with your fingertips.'],
        ['The cards fan and cut badly', 'Use a smooth paper deck, not a plastic one.']
      ],
      needs: {},
      levels: [
        ['cb', 'Level 1, Basic Grips'],
        ['jh', 'Beginner']
      ],
      read: ['c54grip', 'guide'],
      tutorial: grips([27, 33])
    },
    {
      id: 'straddle',
      name: 'Straddle grip',
      ja: 'ストラドルグリップ',
      track: 'hand',
      stage: 0,
      what: 'Mechanic’s grip with the little finger moved round the end, so the deck stands up off the palm.',
      steps: [
        'Start in mechanic’s grip.',
        'Curl your little finger round to the near short end.',
        'Straighten it, so the deck lifts off your palm.',
        'Hold the long edges with your thumb and fingertips.'
      ],
      wrong: [
        ['The deck sits on your palm', 'Nothing can drop from there. Lift it to the fingertips.']
      ],
      needs: { mechanics: 'c54grip' },
      levels: [['cb', 'Level 1, Basic Grips']],
      read: ['charlier'],
      tutorial: grips([12, 20])
    },
    {
      id: 'biddle',
      name: 'Biddle grip',
      ja: 'ビドルグリップ',
      track: 'hand',
      stage: 0,
      what: 'Your right hand holds the deck from above by its short ends. Mirror the recipe for your left hand.',
      steps: [
        'Come over the deck with your right hand.',
        'Put your thumb on the near short end.',
        'Put your fingers on the far short end.',
        'Hold it lightly with the fingertips.'
      ],
      wrong: [['Your hand is tense', 'Stay on the fingertips and do not squeeze.']],
      needs: { mechanics: 'own' },
      levels: [['cb', 'Level 1, Basic Grips']],
      read: ['c54grip'],
      tutorial: grips([51, 60])
    },
    {
      id: 'square-up',
      name: 'Square up',
      track: 'hand',
      stage: 1,
      what: 'Roll the deck sideways between your hands, finishing in left mechanic’s grip with even edges.',
      steps: [
        'Hold the deck from above in right Biddle grip, thumb and fingers on the short ends.',
        'Roll it sideways half a turn in your right hand, keeping hold of the short ends.',
        'Turn your left hand over to take the deck, then turn it back into mechanic’s grip.'
      ],
      wrong: [['It comes out in jerks', 'Learn the parts slowly, then join them into one turn.']],
      needs: { biddle: 'c54regrip', mechanics: 'c54regrip' },
      levels: [['wired', 'Basic handling, before level 1']],
      read: ['c54regrip'],
      tutorial: {
        ...yt(
          'hcKs-wNXbjU',
          'THE54CLUB | カーディストリーメディア',
          '持ち替え横 (All Around Square Up)',
          29,
          [0, 4]
        ),
        lang: 'ja'
      }
    },
    {
      id: 'riffle-shuffle',
      name: 'Riffle shuffle',
      ja: 'リフルシャッフル',
      track: 'hand',
      stage: 2,
      what: 'Split the deck, let the corners weave off your thumbs, then bridge the halves back together.',
      steps: [
        'Hold the deck in right Biddle grip and swing cut half into your left hand; square both packets.',
        'Grip each half with middle and ring fingers, then press your index fingers down to bow the cards.',
        'Release cards off both thumbs, one at a time, so the corners at the thumb ends weave together.',
        'Hold the top card down with a thumb and bend the interlocked deck into a bridge.',
        'Ease the fingers supporting the bridge from below and slowly move your hands apart so the cards fall together.'
      ],
      wrong: [['The bridge breaks apart', 'Keep your thumb pressing on the top card.']],
      needs: { 'swing-cut': 'tutorial', biddle: 'tutorial' },
      levels: [
        ['cb', 'Level 2'],
        ['jh', 'Beginner']
      ],
      tutorial: soc('f6ZD1lDbW3M', 'Shuffles - Riffle Shuffle Tutorial', 149, [10, 16])
    },
    {
      id: 'faro',
      name: 'Faro shuffle',
      ja: 'ファロー',
      track: 'hand',
      stage: 3,
      what: 'The perfect shuffle: two halves pushed end to end until the cards interlock one by one.',
      steps: [
        'Hold high left mechanic’s grip; separate half with your thumb and take it in your right hand.',
        'Square both halves so the ends are flat and tight.',
        'Line the two ends up and tilt your hands inwards.',
        'Push them together while moving them a little against each other.'
      ],
      wrong: [
        ['It will not weave', 'Make both ends flat, with no gaps, and exactly level.'],
        ['The cards get damaged', 'Never force them in.']
      ],
      needs: { 'riffle-shuffle': 'own' },
      levels: [
        ['cb', 'Level 3'],
        ['jh', 'Beginner+'],
        ['wired', 'Level 8 of 22']
      ],
      tutorial: soc('T0yO2n8x_DI', 'Shuffles - Faro Shuffle Tutorial', 127, [10, 19])
    },

    {
      id: 'charlier',
      name: 'Charlier cut',
      ja: 'シャーリアカット',
      track: 'one',
      stage: 1,
      what: 'The first one-handed cut: the bottom half drops, your index finger lifts it and the halves swap.',
      steps: [
        'Hold the deck in left straddle grip, with your little finger at the near end.',
        'Ease your thumb so the bottom half drops to the base of your fingers.',
        'Keep hold of the outer packet as your index finger pushes the fallen half up and past its long edge.',
        'Lower the original top half on your curled index finger, then close the original bottom half onto it.'
      ],
      wrong: [
        ['Too many cards drop', 'Aim for half. Ease the thumb off more slowly.'],
        ['The cards bend and spray', 'Use only enough pressure to hold them.']
      ],
      needs: { straddle: 'tutorial' },
      levels: [
        ['cb', 'Level 1'],
        ['crd', 'Getting started'],
        ['wired', 'Level 2 of 22']
      ],
      read: ['charlier'],
      tutorial: soc('YdBdW0OlLpQ', 'One-handed Cuts - Charlier Cut Tutorial', 84, [10, 14])
    },
    {
      id: 'thumb-cut',
      name: 'Thumb cut',
      track: 'one',
      stage: 2,
      what: 'A one-handed cut where your thumb lifts off the top half and the index finger swaps the packets.',
      steps: [
        'Rest the deck between your left fingers’ joints nearest the tips and mid-palm, with space by the wrist.',
        'Clip it between fingertips and palm; reach your thumb over the far long edge and lift the top half.',
        'Push the bottom half up with your index; clip it against middle and ring fingers, little finger at its side.',
        'Release the thumb-held half into your palm, between the bases of thumb and index finger.',
        'Push the other half over it with middle and ring fingers, then square in mechanic’s grip.'
      ],
      wrong: [['The packets are too much for your hand', 'Practise with a smaller packet.']],
      needs: { charlier: 'own', mechanics: 'tutorial' },
      levels: [['cb', 'Level 2']],
      tutorial: soc('p8yYTy-5cFo', 'One-handed Cuts - Thumb Cut Tutorial', 119, [10, 13])
    },
    {
      id: 'revolution',
      name: 'Revolution cut',
      ja: 'レボリューションカット',
      track: 'one',
      stage: 2,
      what: 'Brian Tudor’s move: a Charlier where the top packet turns half a circle on its way down.',
      steps: [
        'In left straddle grip, lift the top half with your thumb, as for a Charlier.',
        'Turn it over your ring finger with thumb and index; lift slightly to leave room for the ring finger.',
        'When your ring finger grips the packet’s edge, release your thumb.',
        'Your index turns the top packet and lifts the bottom one at once. Stretch your middle finger out of the way.',
        'Finish the half-turn, curl your index down and let the original bottom packet close on top.'
      ],
      wrong: [
        ['The packet drops half way', 'Keep the thumb on until the ring finger has the corner.'],
        ['The corners catch', 'Push the other packet up to make room.']
      ],
      needs: { charlier: 'tutorial' },
      levels: [
        ['cb', 'Level 2'],
        ['jh', 'Beginner+'],
        ['wired', 'Level 6 of 22']
      ],
      read: ['rev'],
      tutorial: soc('YWUHUFNR2Tc', 'One-handed Cut - Revolution Cut Tutorial', 137, [16, 23])
    },
    {
      id: 'scissor',
      name: 'Scissor cut',
      ja: 'シザーカット',
      track: 'one',
      stage: 2,
      what: 'A one-handed cut that stretches lengthways, so it looks bigger than a Charlier.',
      steps: [
        'Hold left straddle grip, index and little finger on the short ends, with the deck clear of your palm.',
        'Move your thumb to the near corner and split off the top half.',
        'Push that half to your left until it clears the bottom packet’s corner.',
        'Press down with middle and ring fingers to raise the bottom packet.',
        'Bring the thumb-held half in underneath; square with your index and little finger.'
      ],
      wrong: [
        [
          'Your thumb cannot reach',
          'Open it as wide as it goes. Your hand stretches with practice.'
        ]
      ],
      needs: { charlier: 'own', straddle: 'tutorial' },
      levels: [['cb', 'Level 2']],
      tutorial: soc('1E0n6kamKFo', 'One-handed Cut - Scissor Cut Tutorial', 139, [7, 13])
    },
    {
      id: 'triangle',
      name: 'Charlier triangle',
      ja: 'トリプルシャーリア',
      track: 'one',
      stage: 2,
      what: 'A one-handed display: three packets held as a triangle, then closed like a Charlier.',
      steps: [
        'Open a left-hand Charlier with the bottom third dropped and your little finger at the near end.',
        'Use your index finger to split the thicker raised packet into two.',
        'Pinch one packet with index and thumb; support the other packets with middle, ring and little fingers.',
        'Open your hand so the packet against your index nail slides down, then keep opening until it falls.',
        'Press that packet against the other two with your thumb to form the triangle.',
        'Relax your index on the top packet; push the bottom packet towards the far end with your little finger.',
        'Push the bottom packet up with your index until it clears the edge of the one above. That one falls in. Close.'
      ],
      wrong: [['Cards fall out of the back', 'Keep your little finger against the back end.']],
      needs: { charlier: 'tutorial' },
      levels: [['cb', 'Level 2']],
      tutorial: soc('W1_k50kNLw4', 'One-handed Cut - Charlier Triangle Tutorial', 205, [8, 14])
    },
    {
      id: 'deck-flip',
      name: 'Deck flip',
      ja: 'デックフリップ',
      track: 'one',
      stage: 3,
      what: 'Flick the whole deck so that it turns over in the air and lands in the same hand.',
      steps: [
        'In mechanic’s grip, curl your index finger under the deck.',
        'Put your thumb on the far left corner, the other fingers on top.',
        'Press down with those and up with the index finger.',
        'Flick the index finger out as you let the other fingers go.'
      ],
      wrong: [['The top card flies off', 'Cut the deck first, so a new card is on top.']],
      needs: { mechanics: 'tutorial' },
      levels: [
        ['cb', 'Level 3'],
        ['crd', 'Easy']
      ],
      tutorial: lotus('DFIf1ZC1lY4', 'Deck Flip', 196, [8, 11])
    },
    {
      id: 'trigger',
      name: 'Trigger',
      track: 'one',
      stage: 3,
      what: 'A small packet swivels round behind your middle finger. Nikolaj Pedersen made it popular.',
      steps: [
        'Start with about half a deck in left mechanic’s grip; lift a thin packet crosswise with your thumb.',
        'Grip it at thumb and index fingertips, thumb at the exposed near-left corner.',
        'Pivot the small packet clockwise between thumb and index, seen from above, until it clears the base.',
        'As you turn, curl your little finger in to pull the base packet down and make space.',
        'Reverse into a counterclockwise turn; hook your middle finger round the small packet’s long edge.',
        'Once middle and index hold it, move your thumb clear and continue that counterclockwise turn.',
        'Slide the small packet behind and underneath the base packet, then square the deck.'
      ],
      wrong: [
        ['Your middle finger cannot get round', 'Hold the packet right at the fingertips.'],
        ['The packets fall apart', 'While learning, put a rubber band round each one.']
      ],
      needs: { scissor: 'tutorial' },
      levels: [['cb', 'Level 3']],
      tutorial: yt('wER7Ivwvq_4', 'X-Decks', 'Cardistry Tutorial: Trigger (One-Hand)', 690, [4, 12])
    },
    {
      id: 'retrigger',
      name: 'Retrigger',
      track: 'one',
      stage: 4,
      what: 'Oliver Sogard’s follow-up to Trigger: small packets split off one after another in one hand.',
      steps: [
        'Hold a raised packet by its long-edge centres with left thumb and index; keep a base packet below.',
        'Let the base sit deeper in your palm; bring your middle finger to meet your thumb.',
        'Push in with your index so middle takes a thin layer from the raised packet’s underside, near its first joint.',
        'Press thumb and middle together further, splitting that thin layer between your index and middle fingers.',
        'Draw your index towards yourself onto the base packet’s long edge, guiding the split packet underneath.',
        'Open your thumb and hand slightly to keep that small packet flat under the base.',
        'Place the raised remainder underneath to close, or repeat the split with small packets for a running cut.'
      ],
      wrong: [
        ['The small packet will not split', 'Press thumb and middle finger harder together.'],
        ['You cannot keep it running', 'Split off smaller packets.']
      ],
      needs: { trigger: 'tutorial' },
      levels: [
        ['cb', 'Level 4'],
        ['crd', 'Intermediate']
      ],
      tutorial: yt(
        '5MiqDxD_SJg',
        'dealersgrip',
        'Cardistry Tutorial - RETRIGGER by Oliver Sogard',
        585,
        [5, 16]
      )
    },
    {
      id: 'kryptonite',
      name: 'Kryptonite',
      track: 'one',
      stage: 4,
      what: 'Dan and Dave’s one-handed false cut with three packets, one of them turning.',
      steps: [
        'Hold left straddle grip. Lift with your thumb while your index pulls a second packet down.',
        'As three packets separate, slide your thumb down the long edge to regrip the raised packet.',
        'Slide the upper packet down your index nail until it is clipped between index and middle.',
        'Now the other one, still between thumb and index: turn it as in Revolution until your ring finger reaches it.',
        'Release your thumb; keep turning until middle reaches that edge, little finger supporting the short end.',
        'Keep the turned packet above the bottom packet’s corner; straighten your index to let it fall back on top.',
        'Curl your index to clamp that packet; press with ring and little fingers to pivot the lowest packet up.',
        'Pull your index down as middle and ring move the upper cards aside, letting the lower packet fold on top.',
        'Square the three packets in mechanic’s grip.'
      ],
      wrong: [
        ['The packet cannot come back', 'Do not turn it so far that it clears the bottom packet.']
      ],
      needs: { revolution: 'tutorial' },
      levels: [
        ['cb', 'Level 4'],
        ['wired', 'Level 16 of 22']
      ],
      read: ['wired'],
      tutorial: yt(
        'hn-GCqp2e4c',
        'CardisTree',
        'INTERMEDIATE One-Handed Cut KRYPTONITE || Cardistry Troubleshooting',
        936
      )
    },
    {
      id: 'l-cut',
      name: 'L cut',
      track: 'one',
      stage: 5,
      what: 'Jerry Cestkowski’s running cut: small packets keep peeling down and climbing back up in one hand.',
      steps: [
        'Hold half a deck in left mechanic’s grip, little finger underneath.',
        'Stand it on your palm with middle and ring fingers; put your thumb behind it.',
        'Slide it towards your ring finger with your thumb until thumb and ring can meet across the deck.',
        'Pull one to five cards down with your ring finger, then pivot them up with your little finger.',
        'Catch them with your index and clip with your middle finger; repeat, squaring each small packet.',
        'To finish, pull down all remaining thumb-held cards with your ring finger.',
        'Push that last packet up with your little finger onto the collected cards.'
      ],
      wrong: [
        ['You run out of cards at once', 'Pull down only one to five cards each time.'],
        ['The packets land crooked', 'Turn your wrist a little to help them into place.']
      ],
      needs: { 'thumb-cut': 'own' },
      levels: [['cb', 'Level 6']],
      tutorial: soc('ghvrY7vzDWA', 'One-handed Cut - L Cut Tutorial', 512, [272, 290])
    },
    {
      id: 'one-hand-shuffle',
      name: 'One hand shuffle',
      ja: 'ワンハンドシャッフル',
      track: 'one',
      stage: 5,
      what: 'Cut, weave and bridge the deck with one hand.',
      steps: [
        'Hold left straddle grip, with your little finger at the near end.',
        'Looking down, move your index to the deck’s right long edge and pull half down.',
        'Slide the bottom half out with index and thumb; balance the top half on your index nail and other fingers.',
        'Bring the freed half back up so the two ends meet, with your index between them as a pivot.',
        'Grip near the far ends with thumb, middle and ring fingers, leaving the near ends free to weave.',
        'Put your little finger on the right packet’s near corner; pull down, then push up until the cards weave.',
        'Push the halves together while pressing your index down to bow the interlocked cards.',
        'Turn sideways or upside down; remove your index and ease your grip to let the cards bridge together.'
      ],
      wrong: [
        ['The cards fight gravity', 'Turn the hand so the cards can fall into each other.'],
        ['The deck stays bent', 'Straighten it with springs and waterfalls.']
      ],
      needs: { faro: 'tutorial', scissor: 'wired' },
      levels: [
        ['cb', 'Level 6'],
        ['wired', 'Level 18 of 22']
      ],
      tutorial: yt(
        'TlfbxprcyMo',
        'Chandler Henry',
        'CARDISTRY TUTORIAL // ONE HANDED SHUFFLE',
        814,
        [3, 13]
      )
    },

    {
      id: 'z-grip',
      name: 'Z grip',
      ja: 'Zグリップ',
      track: 'two',
      stage: 1,
      what: 'Three packets stacked in a zigzag between both hands. Many two-handed cuts start here.',
      steps: [
        'Left hand in mechanic’s grip, right hand over it in Biddle grip.',
        'Lift the upper two-thirds with your right thumb, pivoting on your left index.',
        'Split that raised part with your right index or middle finger, making three packets of about equal size.',
        'Hold the middle packet near your fingertips, not at the joints.'
      ],
      wrong: [
        ['The packets are uneven', 'Aim for three equal thirds.'],
        ['The middle packet slips', 'Find a relaxed hold. Do not squeeze it.']
      ],
      needs: { biddle: 'tutorial', mechanics: 'tutorial' },
      levels: [['wired', 'Level 1 of 22']],
      read: ['wired', 'c54grip'],
      tutorial: grips([84, 92])
    },
    {
      id: 'swing-cut',
      name: 'Swing cut',
      ja: 'スイングカット',
      track: 'two',
      stage: 1,
      what: 'Your index finger lifts a packet off the top and swings it into the other hand.',
      steps: [
        'Hold the deck in Biddle grip.',
        'Lift a small packet with your index finger.',
        'Carry it over into the web of your other thumb.',
        'Grip it there and settle into mechanic’s grip.'
      ],
      wrong: [['The packet slides off', 'Clamp it with your thumb as soon as it arrives.']],
      needs: { biddle: 'tutorial' },
      levels: [
        ['cb', 'Level 1'],
        ['crd', 'Getting started'],
        ['jh', 'Beginner']
      ],
      tutorial: soc(
        'Rn5lmEQej_k',
        'Two-handed Cuts - Swing Cut & Swivel Cut Tutorial',
        82,
        [31, 41]
      )
    },
    {
      id: 'swivel-cut',
      name: 'Swivel cut',
      ja: 'スイベルカット',
      track: 'two',
      stage: 1,
      what: 'A swing cut where the packet turns between two fingers on its way over.',
      steps: [
        'Start a swing cut.',
        'Put your other index finger on the opposite short end of the packet.',
        'Pivot the packet between the two index fingers.',
        'Bring it to rest in mechanic’s grip.'
      ],
      wrong: [
        [
          'The pivot stalls or drops',
          'Keep the packet lightly pinched between both index fingers and push gently.'
        ]
      ],
      needs: { 'swing-cut': 'tutorial' },
      levels: [
        ['cb', 'Level 1'],
        ['jh', 'Beginner']
      ],
      read: ['c54'],
      tutorial: soc(
        'Rn5lmEQej_k',
        'Two-handed Cuts - Swing Cut & Swivel Cut Tutorial',
        82,
        [46, 57]
      )
    },
    {
      id: 'three-packet',
      name: 'Three packet cut',
      track: 'two',
      stage: 2,
      what: 'A two-handed cut that moves packets across while one thin packet bridges your hands.',
      steps: [
        'Hold right Biddle grip; draw a thin packet down with your left index to bridge between the hands.',
        'Split a packet from the bottom of the remaining deck with your right middle finger.',
        'Turn your right hand down; take that packet’s long edges with left middle finger and thumb.',
        'Pull it away into left mechanic’s grip, keeping the thin bridge packet between your hands.',
        'Repeat the transfer with the remaining original packet, landing it on the cards in your left hand.',
        'Drop the bridge packet on top and square the deck.'
      ],
      wrong: [['The shape looks uneven', 'Break packets of about the same size.']],
      needs: { 'swivel-cut': 'own' },
      levels: [],
      tutorial: soc('FsASMg_-7nM', 'Two-handed Cuts - 3 Packet Cut Tutorial', 127, [9, 20])
    },
    {
      id: 'kalush',
      name: 'Kalush cut',
      track: 'two',
      stage: 2,
      what: 'Bill Kalush’s three-packet cut swaps the top and bottom packets while the middle folds through.',
      steps: [
        'From left mechanic’s grip, lift a third with right middle, then another third with right thumb for Z grip.',
        'Move your right hand out until the middle packet stands up; pinch it with right ring finger and thumb.',
        'Keep moving out; pinch the bottom packet’s far-left corner with left thumb and index. Open the other fingers.',
        'Let the middle packet fold under your left index, then bring your left fingers under to catch it.',
        'Turn your right hand from palm up to palm down, drop its cards onto your left hand and square.'
      ],
      wrong: [['The middle packet falls', 'Pinch it firmly before the left hand lets go.']],
      needs: { 'z-grip': 'tutorial' },
      levels: [
        ['cb', 'Level 2'],
        ['wired', 'Level 7 of 22']
      ],
      read: ['dd'],
      tutorial: yt(
        'EzjpW19aT9Y',
        '52Kards',
        'Kalushes Cut Card Flourish Tutorial [HD]',
        274,
        [2, 12]
      )
    },
    {
      id: 'werm',
      name: 'The Werm',
      ja: 'ワーム',
      track: 'two',
      stage: 2,
      what: 'Dan and Dave’s display: a square of packets that stretches into a long row of five.',
      steps: [
        'Use left straddle grip. Lift two-thirds with right thumb; split that packet with right middle for Z grip.',
        'Push the top card’s far-right corner with right index, pivoting it 90 degrees round right middle.',
        'Keep finger grips fixed; rotate right wrist to your right and left wrist to your left.',
        'Set left little finger on the extended card, opposite right middle; keep right index lightly on top.',
        'Rock the packets together as left thumb peels the bottom card of the upper packet up.',
        'Clip that single between left little and right thumb; replace right thumb’s packet grip with left thumb.',
        'Lift with left thumb, drop the two lower packets and extend the top card with right index to display five.',
        'To close, bring the packets together by reversing those opening movements.'
      ],
      wrong: [
        ['The card will not turn', 'Touch it very lightly. Practise with half the deck.'],
        ['Cards drop as you rock it', 'Keep your right index finger resting on top.']
      ],
      needs: { 'z-grip': 'tutorial' },
      levels: [
        ['cb', 'Level 2'],
        ['crd', 'Easy'],
        ['wired', 'Level 13 of 22']
      ],
      read: ['dd'],
      tutorial: yt(
        'LywWQm0ivUE',
        'Chris Ramsay',
        'THE WERM - Beginner Tutorial by Dave Buck',
        481,
        [17, 28]
      )
    },
    {
      id: 'easy-bridge',
      name: 'Bridge display',
      track: 'two',
      stage: 2,
      what: 'Four packets opened side by side between your crossed hands.',
      steps: [
        'Face up in left mechanic’s grip: take the whole deck right and kick half back left, turning it face down.',
        'Lay the right packet over the base; clip its right long edge: left ring below, middle and little above.',
        'Lift half that packet with right thumb and index; carry it left, crossing your right hand over left.',
        'Split the middle packet again between your right little finger and the base of your right palm.',
        'Cross right further left until three face-up packets line up; open all four together, keeping them parallel.',
        'Stack the middle two in your left fingers and curl those into your palm. The stack lies face up on the base.',
        'Press left thumb down and left ring up to flip that stack face down onto the base.',
        'Place the last right-hand packet face up on left fingertips; flip it face down the same way and square.'
      ],
      wrong: [['The display looks messy', 'Keep every packet parallel.']],
      needs: { 'swing-cut': 'own' },
      levels: [['cb', 'Level 2, Easy Bridge Display']],
      tutorial: soc('orfjkaeqTks', 'Two-handed Cuts - Easy Bridge Display Tutorial', 191, [10, 19])
    },
    {
      id: 'combo',
      name: 'Combo 101',
      track: 'two',
      stage: 2,
      what: 'Fontaine’s first combo: ten classic moves run together without a stop.',
      steps: [
        'Spring, then swing cut until about half the deck remains in your right hand for the fan.',
        'Cross arms for a right-hand smear fan; uncross while your left hand performs a one-handed cut.',
        'Close and twirl the right fan onto the deck; keep it raised with left thumb for a Charlier, then close.',
        'Thumb fan left; take the top card right and cross arms, right pirouetting as left closes the fan.',
        'Uncross; twirl the card in your right hand and replace it on the deck in left straddle grip.',
        'Release left thumb and index; curl middle and ring round the edge, little finger supporting the near end.',
        'Turn left wrist until the far edge meets right middle; pivot the deck between it and left little.',
        'Regrip with left thumb and index, return to mechanic’s grip, then waterfall from right to left.'
      ],
      wrong: [['The one hand fan looks thin', 'Keep about half the deck for it.']],
      needs: {
        spring: 'tutorial',
        'swing-cut': 'tutorial',
        'one-hand-fan': 'tutorial',
        charlier: 'tutorial',
        'thumb-fan': 'tutorial',
        pirouette: 'tutorial',
        'card-twirl': 'tutorial',
        waterfall: 'tutorial'
      },
      levels: [],
      tutorial: yt(
        'ao3IL4SmYOY',
        'Fontaine Cards',
        'Combo 101 // Cardistry Tutorial // the Classics',
        251,
        [8, 28]
      )
    },
    {
      id: 'sybil',
      name: 'Five faces of Sybil',
      ja: 'ファイブフェイスシビル',
      track: 'two',
      stage: 3,
      what: 'Chris Kenner’s classic: open the deck into a five-packet display, then gather it back into one.',
      steps: [
        'Start in Z grip and begin a Three Packet Cut with your right middle finger.',
        'Take the lowered packet by its long edges with left middle finger and thumb.',
        'Turn right palm towards you; take that packet back between right middle and little, ring on its far short end.',
        'Turn right palm down and split a small packet from the thumb/index-held packet with left middle and thumb.',
        'Extend both hands to display five packets, each held close to the fingertips.',
        'Bring the packets together in the centre and land them all in left mechanic’s grip.'
      ],
      wrong: [
        ['Your hands feel too full', 'Hold the packets with your fingertips.'],
        ['The packets look uneven', 'Aim for a fifth of the deck in each grip.']
      ],
      needs: { 'three-packet': 'tutorial', 'z-grip': 'tutorial' },
      levels: [
        ['cb', 'Level 3'],
        ['jh', 'Beginner+'],
        ['wired', 'Level 17 of 22']
      ],
      read: ['dd', 'wired', 'c54'],
      tutorial: soc('JHQ1ToMV4Ro', 'Two-handed Cuts - Five Faces of Sybil Tutorial', 91, [10, 17])
    },
    {
      id: 'spin-sybil',
      name: 'Spin Sybil',
      track: 'two',
      stage: 3,
      what: 'Jaspas’s Sybil where one packet spins down between your two middle fingers.',
      steps: [
        'Start in Z grip; lower a packet with your right middle finger as in Sybil.',
        'Take it with left thumb and middle, then pass it back right, as in steps 2 and 3 of Sybil.',
        'Rotate that packet down between your left and right middle fingers.',
        'Replace your right middle finger with your left thumb to take the spinning packet.',
        'Drop it onto the base packet in your left hand.',
        'Repeat the transfers and spin once more, then gather the packets into left mechanic’s grip.'
      ],
      wrong: [['The spin collapses', 'Practise it first with that packet alone.']],
      needs: { sybil: 'tutorial' },
      levels: [
        ['cb', 'Level 3'],
        ['jh', 'Advanced']
      ],
      tutorial: soc('uOFnZ8fzowE', 'Two-handed Cut - Spin Sybil Tutorial', 132, [6, 13])
    },
    {
      id: 'tornado',
      name: 'Tornado cut',
      track: 'two',
      stage: 3,
      what: 'A classic: a small packet spins round and round between your two hands.',
      steps: [
        'Hold left mechanic’s grip, the deck’s near-left corner against the fleshy base of your thumb.',
        'Lift four or five top cards with your left little finger; pinch them against that thumb base.',
        'Nudge the thin packet aside with the deck’s corner, and take the rest into your right hand.',
        'Split the rest with right thumb and index; pin the thin packet between right middle and left thumb base.',
        'Pull its short edge through 180° with your right ring finger, then its long edge through another 180°.',
        'Repeat that pair three more times with light pressure so the packet keeps spinning.',
        'Bring the upper right-hand packet onto the spinning middle packet.',
        'Place both onto the left base packet and square.'
      ],
      wrong: [
        [
          'The packet creeps out of place',
          'Turn your right hand until you find the angle where it stays.'
        ],
        [
          'The spin looks stiff',
          'Touch it lightly; keep right hand higher and to the right of left, with the spinning packet nearly flat.'
        ]
      ],
      needs: { 'swivel-cut': 'own' },
      levels: [
        ['cb', 'Level 3'],
        ['jh', 'Intermediate']
      ],
      tutorial: soc('xcz0KAOPs0g', 'Two-handed Cut - Tornado Cut Tutorial', 611, [314, 329])
    },
    {
      id: 'mockingbird',
      name: 'Mockingbird',
      track: 'two',
      stage: 6,
      what: 'Daren Yeow’s spinning false cut, built on the Tornado Cut.',
      steps: [
        'Start in left mechanic’s grip; lift a very small top packet with your left little finger.',
        'Pivot it against the flesh below your left thumb, as in Tornado.',
        'Tuck your left ring finger underneath; clip that same packet between left middle and little fingers.',
        'Lift another packet by opposite corners with your right thumb and middle finger.',
        'Turn the middle packet face up, then face down with your ring fingers as in Tornado.',
        'Unfold your left index as you extend the display; keep the small middle packet gripped.',
        'Bring the hands back, curl your left index and bring your left thumb against the packet’s back.',
        'Roll it onto the left-hand packet and gather the deck.'
      ],
      wrong: [
        ['The middle packet slips away', 'Use a smaller packet while learning.'],
        ['Nothing grips', 'Cold dry hands fail here. Get some moisture on them.']
      ],
      needs: { tornado: 'tutorial' },
      levels: [
        ['cb', 'Level 7'],
        ['crd', 'Intermediate']
      ],
      tutorial: yt('iNshScb6Z1s', 'Ekaterina', 'CARDISTRY BASICS - MOCKINGBIRD', 589, [549, 566])
    },
    {
      id: 'freestyle',
      name: 'Freestyle',
      track: 'two',
      stage: 6,
      what: 'Make up your own ways through the moves you know. The last of 22 levels in the WIRED video of Dan and Dave.',
      steps: [
        'Take one move you own and try doing a part of it another way.',
        'Join it to the next move, so one grip leads into the other.',
        'Keep what feels like you and drop the rest.'
      ],
      wrong: [
        ['It looks like a list of tricks', 'Find a rhythm and let one move flow into the next.']
      ],
      needs: { combo: 'own' },
      levels: [['wired', 'Level 22 of 22']],
      tutorial: yt(
        'tMaagZXYhJQ',
        'WIRED',
        '22 Levels of Card Juggling: Easy to Complex | WIRED',
        1396,
        [1317, 1348]
      )
    },

    {
      id: 'thumb-fan',
      name: 'Thumb fan',
      ja: 'サムファン',
      track: 'fan',
      stage: 1,
      what: 'Your other thumb sweeps round the deck and opens it into an even round fan.',
      steps: [
        'Hold the deck near your left fingertips, left thumb on a corner above and fingers supporting below.',
        'Tilt the deck towards the web of your left thumb.',
        'Sweep your right thumb round: tip first, then pad, then flat on top.',
        'Continue until the long edge reaches your left palm; close with the same sweep of your right index.'
      ],
      wrong: [
        ['The cards clump together', 'Press more lightly and use a smooth deck.'],
        ['The fan stays small', 'Move your whole arm in the arc, not only the thumb.']
      ],
      needs: { mechanics: 'thumb' },
      levels: [
        ['cb', 'Level 2'],
        ['crd', 'Getting started'],
        ['wired', 'Level 4 of 22']
      ],
      read: ['thumb'],
      tutorial: soc('2Rxky5ilkSo', 'Spreads - Thumb Fan Tutorial', 85, [10, 17])
    },
    {
      id: 'one-hand-fan',
      name: 'One hand fan',
      ja: 'ワンハンドファン',
      track: 'fan',
      stage: 1,
      what: 'The smear fan: the thumb of the holding hand spreads the cards by itself.',
      steps: [
        'Use right straddle grip on the short ends, with middle and ring fingers supporting underneath.',
        'Press your right thumb at the corner by your little finger; move your index beside your middle finger.',
        'Push the thumb out as far as it goes while curling the fingers in to spread the cards.',
        'Reverse thumb and finger motions to close, then transfer the squared packet into your left hand.'
      ],
      wrong: [['The fan is narrow', 'Push the thumb as far as it goes.']],
      needs: { straddle: 'tutorial' },
      levels: [
        ['cb', 'Level 1'],
        ['crd', 'Getting started'],
        ['c54', 'Beginner list']
      ],
      tutorial: soc('8MF9m9A_Cpg', 'Spreads - Smear Fan Tutorial', 78, [11, 17])
    },
    {
      id: 'ribbon',
      name: 'Ribbon spread',
      ja: 'リボンスプレッド',
      track: 'fan',
      stage: 2,
      what: 'Lay the deck on the table in one even line, then flip it over like dominoes.',
      steps: [
        'Hold the deck in right Biddle grip and set it on the table to your left.',
        'Put your index finger on the long side and press down.',
        'Drag to the right while the index finger feeds the cards out.',
        'Lift the bottommost end card and pivot it on its edge against the table to turn the row over.'
      ],
      wrong: [
        ['The spacing is uneven', 'Keep the same light pressure all the way.'],
        ['It slides instead of turning', 'Use a soft surface, not a hard table.']
      ],
      needs: { biddle: 'tutorial' },
      levels: [
        ['cb', 'Level 2'],
        ['jh', 'Beginner']
      ],
      read: ['ribbon'],
      tutorial: soc('0gGONQKuM5s', 'Spreads - Table Spread Tutorial', 101, [11, 21])
    },
    {
      id: 'pressure-fan',
      name: 'Pressure fan',
      ja: 'プレッシャーファン',
      track: 'fan',
      stage: 3,
      what: 'A big round fan opened under tension, with the cards springing off the corner.',
      steps: [
        'Use right spring grip, with your thumb shifted slightly to the right.',
        'Rest the deck on left index and middle fingers; put your left thumb on top.',
        'Pivot the deck inwards with your right hand until it sits against the web of your left thumb.',
        'Press down with right index, middle and ring fingers as your left index pushes upwards.',
        'Keep those opposing pressures as you sweep the cards into a circle, as in a thumb fan.',
        'Bring your right index under the beginning of the fan and fold the cards closed.'
      ],
      wrong: [
        [
          'The fan is uneven',
          'Match the right-hand downward pressure with support from your left index.'
        ],
        [
          'The fan stops short',
          'Start with the deck against the web of your left thumb, then sweep as in a thumb fan.'
        ]
      ],
      needs: { 'thumb-fan': 'tutorial', spring: 'tutorial' },
      levels: [['cb', 'Level 3']],
      read: ['c54'],
      tutorial: lotus('-GN_azvuYH4', 'Pressure Fan', 171, [9, 13])
    },
    {
      id: 'giant-fan',
      name: 'Giant fan',
      ja: 'ジャイアントファン',
      track: 'fan',
      stage: 3,
      what: 'A faro followed by a thumb fan of the woven halves makes a much larger fan.',
      steps: [
        'Faro the deck as evenly as possible, pushing the two halves together only part way.',
        'Grip the packet nearer your body with right thumb and middle; leave the farther packet woven into it.',
        'Set the near packet’s near-left corner against your left thumb web, with left fingers supporting below.',
        'Push the cards round with your right thumb, as in a thumb fan.',
        'Bring the web of your right thumb to the fan’s start and use your right thumb to sweep it closed.',
        'Realign the woven halves and bridge them closed as in the riffle shuffle.'
      ],
      wrong: [
        ['The outer half falls off', 'Push the halves deeper into each other.'],
        [
          'The wrong card sits under your thumb',
          'Split 27 and 25; keep the longer packet nearer you when weaving, so it supplies both outermost cards.'
        ]
      ],
      needs: { faro: 'tutorial', 'thumb-fan': 'tutorial' },
      levels: [['cb', 'Level 3']],
      tutorial: soc('hTtppxCDugk', 'Spreads - Giant Fan Tutorial', 481, [13, 25])
    },
    {
      id: 'lepaul',
      name: 'LePaul spread',
      track: 'fan',
      stage: 4,
      what: 'Cards spring off your left thumb into an even ribbon held between both hands. After Paul LePaul.',
      steps: [
        'Hold the deck in left mechanic’s grip, high enough on your index that the cards clear it.',
        'Keep your left thumb on the near-left corner and bend the deck into your palm.',
        'Let the cards spring off your left thumb one by one towards your right hand.',
        'Catch the first cards between right thumb and fingers; move right outwards as the spread opens.',
        'Bring your hands together to gather and square the cards.'
      ],
      wrong: [
        ['Cards catch on your finger', 'Hold the deck higher on the index finger.'],
        ['It is too stiff to bend', 'Use a soft deck or only half of it.']
      ],
      needs: { spring: 'tutorial' },
      levels: [
        ['cb', 'Level 4'],
        ['jh', 'Beginner+']
      ],
      tutorial: soc('pT5BrGDe_Ts', 'Spreads - Lepaul Spread Tutorial', 147, [10, 15])
    },
    {
      id: 'side-fan',
      name: 'Side pressure fan',
      track: 'fan',
      stage: 4,
      what: 'A bigger fan: bend the deck first, then let the cards spring off your thumb.',
      steps: [
        'Hold one long edge with your right thumb, the opposite long edge with right index and middle.',
        'Use your left hand to help bow the deck, then hold its base in left thumb-fan grip.',
        'Pull the deck back against the web of your left thumb.',
        'Sweep the cards round, letting them spring off your right thumb as in a LePaul spread.',
        'Continue until the fan’s final cards reach the little-finger side of your left palm.',
        'Bring your right hand to the fan’s beginning and sweep it closed as for a thumb fan.'
      ],
      wrong: [['A gap shows near the base', 'That is normal. Cover it with your fingers.']],
      needs: { lepaul: 'tutorial', 'thumb-fan': 'tutorial' },
      levels: [['cb', 'Level 4']],
      tutorial: soc(
        'iz8egMNka_k',
        'Spreads - Side Pressure Fan Tutorial (Create bigger fans!)',
        129,
        [9, 15]
      )
    },
    {
      id: 'carnahan',
      name: 'Carnahan fan',
      track: 'fan',
      stage: 4,
      what: 'Dan and Dave’s one hand fan that flips open almost straight from mechanic’s grip.',
      steps: [
        'Hold half a deck in a deep left mechanic’s grip.',
        'Curl your index under the deck and press with your thumb, clipping the cards between them.',
        'Open middle, ring and little fingers; extend your index, then curl it around the top of your thumb.',
        'Reverse that index movement to close, using your other three fingers to square the deck.'
      ],
      wrong: [
        ['Cards hit your fingers', 'Open the three fingers further before the fan comes round.'],
        ['One card keeps dropping', 'Try another starting spot for the index finger.']
      ],
      needs: { 'one-hand-fan': 'own' },
      levels: [
        ['cb', 'Level 4'],
        ['wired', 'Level 14 of 22']
      ],
      tutorial: soc('Jhi_YgKXJR8', 'Fans - Carnahan Fan Tutorial', 377, [10, 19])
    },

    {
      id: 'dribble',
      name: 'Dribble',
      ja: 'ドリブル',
      track: 'air',
      stage: 1,
      what: 'Cards drop one at a time from the upper hand into the lower one.',
      steps: [
        'Hold the short ends from above in your right hand, middle and ring fingers underneath.',
        'Right thumb on a corner, index on top: bow the deck slightly upwards.',
        'Slide your right thumb up, releasing one card at a time.',
        'Catch in your cupped left hand, little finger as a stopper, with the hand tilted towards yourself.'
      ],
      wrong: [['The stream is messy', 'Do not over-bend the cards.']],
      needs: { biddle: 'own' },
      levels: [
        ['cb', 'Level 1'],
        ['crd', 'Getting started'],
        ['jh', 'Beginner']
      ],
      tutorial: soc('OhpGcjCzL5g', 'Aerials & Drops - Dribble Tutorial', 83, [11, 14])
    },
    {
      id: 'spring',
      name: 'Spring',
      ja: 'スプリング',
      track: 'air',
      stage: 1,
      what: 'The deck bends and shoots card by card across to your other hand.',
      steps: [
        'Hold opposite corners in your right hand: thumb at the near-left, four fingers at the far-right.',
        'Bend the deck into your right hand. Its little finger is the stopper that keeps the cards in.',
        'Slowly straighten your right thumb so the cards spring off the bottom.',
        'Catch in your left hand as for a dribble. Start with a short gap.'
      ],
      wrong: [
        ['The cards end up creased', 'Do not bend them until they look folded.'],
        ['The last cards fly off', 'Ease the pressure as the packet gets thinner.']
      ],
      needs: { dribble: 'tutorial' },
      levels: [
        ['cb', 'Level 3'],
        ['crd', 'Getting started'],
        ['wired', 'Level 9 of 22']
      ],
      tutorial: soc('VhWmAgi5MRE', 'Aerials & Drops - Card Spring Tutorial', 88, [10, 14])
    },
    {
      id: 'waterfall',
      name: 'Waterfall',
      ja: 'カスケード',
      track: 'air',
      stage: 1,
      what: 'Cards peel off the squeezed deck and fall straight down into your other hand.',
      steps: [
        'Take the deck from above in your right hand: thumb at the near short end, fingers at the far end.',
        'Set that far edge on the creases where your fingers leave the palm. The palm itself stays off the cards.',
        'Squeeze the ends together until the cards bow and even air gaps appear.',
        'Turn the bowed deck upright above your left hand, its face towards the catching hand.',
        'Cup left as for dealing, tilted forwards so cards land on your fingertips and slide into the hand.',
        'Begin opening the finger joints nearest the tips, then slowly open the whole right hand.',
        'Ease fingers and thumb apart so the cards fall one by one, from the front of the deck to the back.',
        'Catch the last card and square the deck in your left hand.'
      ],
      wrong: [
        ['Cards fall in clumps', 'Squeeze until they separate, then let go more slowly.'],
        ['Cards bounce out', 'Curl the catching fingers a little.']
      ],
      needs: { dribble: 'own' },
      levels: [['cb', 'Level 1']],
      read: ['fall'],
      tutorial: soc('jhtLZ0t6WWs', 'Aerials & Drops - Waterfall', 221, [5, 9])
    },
    {
      id: 'hot-shot',
      name: 'Hot shot',
      ja: 'ホットショット',
      track: 'air',
      stage: 2,
      what: 'Daryl’s cut that fires a spinning card out of the deck into your other hand.',
      steps: [
        'Hold the deck clear of your left palm: index at the left long edge, middle at the right, thumb free for now.',
        'Curl middle slightly to turn the deck clockwise; use your thumb to pull the upper half round your index.',
        'Lift the lower half with middle and ring until the halves clear. The little finger supports the near end.',
        'Close this Knuckle Cut, leaving your left index between the two packets.',
        'Pivot one card out 90° with the index tip; leave only a sixth to an eighth of it inside the squared deck.',
        'Clamp the deck with your left thumb; reach left middle to the exposed card’s lower-right corner.',
        'Push that corner up and out with your middle finger while flicking your left wrist.',
        'Hold your right palm open about shoulder-width away and catch the spinning card.'
      ],
      wrong: [
        ['The card does not spin out', 'Leave less of it inside the deck.'],
        ['The cut itself falls apart', 'Make the cut smooth before you add the shot.']
      ],
      needs: { charlier: 'own' },
      levels: [
        ['cb', 'Level 2'],
        ['crd', 'Easy'],
        ['jh', 'Beginner+']
      ],
      read: ['hot'],
      tutorial: soc('ENTgs9pxzEE', 'Aerials & Drops - Hot Shot Card Shoot Tutorial', 84, [10, 17])
    },
    {
      id: 'cascade',
      name: 'Faro cascade',
      track: 'air',
      stage: 3,
      what: 'After a faro, the two woven halves pour down into your other hand as one stream.',
      steps: [
        'Faro the deck, leaving the two halves partly woven together.',
        'Use your left hand to rotate the upper half upwards, opening a V between the packets.',
        'Place your right index between the halves and right thumb beneath the upper half.',
        'Keep the woven deck in your right hand; hold your left below in waterfall catching grip.',
        'Release your right index slowly so the cards fall one by one into your left hand.',
        'Catch the last cards and square the deck.'
      ],
      wrong: [
        ['They fall too fast', 'Tilt the whole shape slightly upwards.'],
        [
          'The stream breaks up',
          'Keep the V between the woven halves neither tightly closed nor stretched wide.'
        ]
      ],
      needs: { faro: 'tutorial', waterfall: 'tutorial' },
      levels: [['cb', 'Level 3']],
      tutorial: lotus('H0uZAZ537kI', 'Cascade', 173, [9, 13])
    },
    {
      id: 'anaconda',
      name: 'Anaconda',
      track: 'air',
      stage: 6,
      what: 'Bone Ho’s giant dribble: a long curved column of cards in mid air.',
      steps: [
        'Hold in your right hand: thumb at a lower short-end corner, middle at the upper end, index on the backs.',
        'Start close to your left hand. Cup it as for catching a spring, its little finger low as a stopper.',
        'Build firm right-index pressure, aiming for a bowed stream without bursting the cards out.',
        'Release one card at a time from your right thumb as the pressing index moves towards it.',
        'Lift right middle, ring and little clear as the deck empties; keep index pressure steady.',
        'Raise your right hand straight upwards while lowering your left, keeping the cards aligned.',
        'Follow the final card down with your right hand so both hands come together again.',
        'Catch the whole stream in your left hand and square the deck.'
      ],
      wrong: [
        ['The cards fall sideways', 'Thumb right on the edge, and the same pressure all through.'],
        ['The stream breaks into clumps', 'Use a newer deck.']
      ],
      needs: { dribble: 'own', spring: 'tutorial' },
      levels: [
        ['cb', 'Level 7'],
        ['jh', 'Advanced']
      ],
      tutorial: yt(
        'DP0uGdiwPxg',
        'Chris Ramsay',
        'Learn the ANACONDA DRIBBLE - Tutorial',
        675,
        [13, 19]
      )
    },

    {
      id: 'angel',
      name: 'Angel',
      ja: 'エンジェル',
      track: 'card',
      stage: 1,
      what: 'Bone Ho’s move: one card stands on the tip of your thumb, as if stuck there.',
      steps: [
        'Hold left mechanic’s grip; put your left thumb at the top card’s centre and slide that card out a little.',
        'Curl your left index under it and use its nail to press the card’s centre firmly into your thumb.',
        'Lower the deck in your left fingers, letting the single card balance on your left thumb.',
        'Lean that card forwards and let it drop back onto the deck.'
      ],
      wrong: [
        [
          'The card will not stay on your thumb',
          'Free it from the card below and press it harder to the thumb.'
        ]
      ],
      needs: { mechanics: 'tutorial' },
      levels: [['cb', 'Level 1']],
      tutorial: soc('aNnBRUzCtyY', 'One-card Moves - Angel Tutorial', 191, [7, 13])
    },
    {
      id: 'card-shot',
      name: 'Card shot',
      track: 'card',
      stage: 1,
      what: 'Bend a single card until it flicks off the deck and spins away.',
      steps: [
        'Start in left mechanic’s grip; move your index to the right edge and your ring and little fingers clear.',
        'Use your middle-finger pad to drag the top card to the right at an angle.',
        'Hold that card with your index while withdrawing your middle finger and tucking it underneath.',
        'Press down with your index and up with your middle to flex the card and build tension.',
        'Extend your middle finger quickly to shoot; point it where the card should fly, never at a face.'
      ],
      wrong: [['The card barely flies', 'Build more tension and push up faster.']],
      needs: { mechanics: 'tutorial' },
      levels: [['wired', 'Level 3 of 22']],
      read: ['wired'],
      tutorial: yt(
        'I0GuV9rRhjY',
        '52Kards',
        'Slick Card Shooting Technique Tutorial [HD]',
        202,
        [3, 10]
      )
    },
    {
      id: 'pirouette',
      name: 'Pirouette',
      ja: 'ピルエット',
      track: 'card',
      stage: 2,
      what: 'One card spins flat on your fingertip.',
      steps: [
        'Place your right middle fingertip at the card’s centre, with your right thumb opposite it.',
        'Rest your right index at the far long edge; push and pull a little to practise wiggling the card.',
        'Curl that index towards your palm and release your thumb together, spinning the card on middle.',
        'Lower your right thumb to catch the card against your middle fingertip.'
      ],
      wrong: [['It will not balance', 'Put both fingers right on the middle of the card.']],
      needs: { angel: 'own' },
      levels: [
        ['cb', 'Level 2'],
        ['wired', 'Level 5 of 22']
      ],
      tutorial: soc(
        'HDbxF6ONp5I',
        'Basics - Pirouette Tutorial (How to spin a card on your fingertip)',
        125,
        [9, 13]
      )
    },
    {
      id: 'card-twirl',
      name: 'One card twirl',
      track: 'card',
      stage: 2,
      what: 'Roll one card between your fingers, showing its face as you open and its back as you close.',
      steps: [
        'Hold one card in left mechanic’s grip.',
        'Curl middle under the far-right corner and extend: index and ring hold the top, middle supports underneath.',
        'Release your index, leaving the card clipped between middle and ring fingers.',
        'Replace your ring finger with your thumb, so thumb and middle now hold the card.',
        'Return to mechanic’s grip, turning your hand to show the card’s back.'
      ],
      wrong: [
        ['It barely looks like a twirl', 'Show the face as you open and the back as you close.']
      ],
      needs: { mechanics: 'tutorial' },
      levels: [],
      tutorial: soc('aScUHcsIrvI', 'Card Twirl - One Card Twirl Tutorial', 119, [10, 16])
    },
    {
      id: 'palm-shift',
      name: 'Palm shift',
      track: 'card',
      stage: 2,
      what: 'Jaspas’s isolation: your hand slides round a card that seems to stay still in the air.',
      steps: [
        'Use one card in your right hand; bend the middle and tip joints, keeping your palm knuckles straight.',
        'Hook one long edge under your curled fingertips, so the card lies across your fingers.',
        'Set your right thumb against one short end, close enough to reach it comfortably.',
        'Push that short end with your thumb, sliding the card across to the other side of your fingers.',
        'Move your right hand the opposite way so the card stays fixed against a background reference point.',
        'Turn the whole hand with the card, regrip the long edge and return slowly to the starting position.'
      ],
      wrong: [['The card drifts', 'Watch it against a mark behind it, or use a mirror.']],
      needs: { pirouette: 'own' },
      levels: [['cb', 'Level 2']],
      tutorial: soc('yh6y9duc9sI', 'Isolation - Palm Shift Tutorial', 161, [8, 13])
    },
    {
      id: 'top-shot',
      name: 'Top shot',
      track: 'card',
      stage: 3,
      what: 'Lennart Green’s shot: the top card flips over and flies into your other hand.',
      steps: [
        'Rest the deck’s left edge on the base of your left thumb, leaving space underneath.',
        'Lay your thumb along that edge, its tip barely touching the top card’s corner; index on the right edge.',
        'Pull down with your left thumb, then little finger, to flex the deck slightly.',
        'Keep little-finger contact on the top card and flick it down past your thumb, clearing the other fingers.',
        'Let it turn over into your waiting right hand; reset the grip before the next shot if needed.'
      ],
      wrong: [
        ['Your finger slips off the card', 'Very dry skin misses. Moisten the fingertip a little.'],
        ['It gets harder and harder', 'Gather the cards and start again with a full deck.']
      ],
      needs: { 'card-shot': 'own' },
      levels: [['cb', 'Level 3']],
      tutorial: yt(
        'LgoPxN5dnRg',
        '52Kards',
        'Top Shot Card Trick Tutorial - Lennart Green',
        346,
        [3, 11]
      )
    },
    ...cardistryMore
  ]
};
