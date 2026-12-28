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
    { name: 'Medium', basis: 'Cardistry Base, level 3' },
    { name: 'Advanced', basis: 'Cardistry Base, level 4' },
    { name: 'Expert', basis: 'Cardistry Base, levels 5 and 6' },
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
        'Lay the thumb along the left long edge.',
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
      what: 'The other hand holds the deck from above, by its two short ends.',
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
      what: 'Turn the deck end over end between your hands, so it lands back in mechanic’s grip with even edges.',
      steps: [
        'Hold the deck from above in your right hand.',
        'Turn the deck half way round with that hand.',
        'Turn your left hand half way, take the deck and return to mechanic’s grip.'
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
        'Swing cut half of the deck into your other hand.',
        'Bend both halves downwards with your index fingers on top.',
        'Let cards off your thumbs so that the top corners weave.',
        'Hold the top card down with a thumb, bow the deck and let go underneath.'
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
        'From a high mechanic’s grip, break off half with your thumb.',
        'Square both halves so the ends are flat and tight.',
        'Line the two ends up and tilt your hands inwards.',
        'Push them together while moving them a little against each other.'
      ],
      wrong: [
        ['It will not weave', 'Make both ends flat, with no gaps, and exactly level.'],
        ['The cards get damaged', 'Never force them in.']
      ],
      needs: { 'riffle-shuffle': 'tutorial' },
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
        'Straddle grip on the long edges.',
        'Ease your thumb so the bottom half drops to the base of your fingers.',
        'Push that packet up with your index fingertip until it clears the other.',
        'Curl the index finger down and close the top packet onto the other.'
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
        'Rest the deck between your finger joints and the middle of your palm.',
        'Reach your thumb over to the far long edge and lift off half.',
        'Push the bottom packet up with your index finger.',
        'Let the thumb’s packet drop, then push the other one over it and square.'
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
        'From straddle grip, lift off a packet with your thumb, as for a Charlier.',
        'Turn that packet over your ring finger with thumb and index finger.',
        'When the ring finger touches it, let go with your thumb.',
        'Let the index finger turn and lift it, then drop it on top.'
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
        'Straddle grip, with clear space between the deck and your hand.',
        'Put your thumb on the near corner and split off the top half.',
        'Push it along until it clears the corner of the other packet.',
        'Raise the other packet with middle and ring fingers, then close.'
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
        'Start a Charlier with only a third of the deck.',
        'Split the thick packet and slide one part down on your index finger.',
        'Push it towards your fingers with the thumb until a triangle stands.',
        'Close by lifting the lower packet round, as in a Charlier.'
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
        'Hold about half the deck in mechanic’s grip, thumb in the near corner.',
        'Lift a thin packet between your index finger and thumb.',
        'Turn it clear of the rest while your little finger pulls the rest down.',
        'Get your middle finger to its long side and swivel it round behind.'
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
        'Hold the long edges as for a Scissor Cut and separate a packet.',
        'Let the base packet sink and press thumb and middle finger together.',
        'A small packet splits off. Pull your index finger in to send it under.',
        'Close, or split off the next one and keep running.'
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
        'Break into three: lift with your thumb as your index finger pulls down.',
        'Slide the top packet on your index nail until the next one is under it.',
        'Turn it as in a Revolution Cut until your middle finger reaches it.',
        'Straighten the index finger so the packet returns on top, then close.'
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
        'Hold half a deck in mechanic’s grip, little finger moved underneath.',
        'Stand it up with middle and ring fingers, thumb behind it.',
        'Pull a few cards down with your ring finger.',
        'Push them up with your little finger and clip them with the middle finger.'
      ],
      wrong: [
        ['You run out of cards at once', 'Pull down only one to five cards each time.'],
        ['The packets land crooked', 'Turn your wrist a little to help them into place.']
      ],
      needs: { 'thumb-cut': 'tutorial' },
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
        'Pull down half with your index finger on the right side.',
        'Slide the lower packet out with index finger and thumb and line both up.',
        'Work your little finger on the bottom corner until the ends weave.',
        'Push the weave in, take the index finger away and let it bridge.'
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
        'Lift about a third with your right thumb.',
        'Lift part of that packet with your right index finger.',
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
      wrong: [['The pivot stalls or drops', 'Watch which way you push, and push gently.']],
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
        'From Biddle grip, bring a thin packet down with your left index finger.',
        'Split a packet off the bottom with your right middle finger.',
        'Turn the right hand down, grip it with the other middle finger and thumb.',
        'Land it in your left hand, repeat, then drop the bridge packet on top.'
      ],
      wrong: [['The shape looks uneven', 'Break packets of about the same size.']],
      needs: { 'swivel-cut': 'tutorial' },
      levels: [],
      tutorial: soc('FsASMg_-7nM', 'Two-handed Cuts - 3 Packet Cut Tutorial', 127, [9, 20])
    },
    {
      id: 'kalush',
      name: 'Kalush cut',
      track: 'two',
      stage: 2,
      what: 'Bill Kalush’s three packet cut: the top and bottom swap while the middle turns over.',
      steps: [
        'Get into Z grip.',
        'Move your right hand out so the middle packet stands up, and pinch it.',
        'Change your left grip so that packet can fold under your index finger.',
        'Turn your right hand palm down and drop its cards on top.'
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
        'Make a Z grip with your left hand in straddle grip.',
        'Push the top card out with your right index finger until it turns sideways.',
        'Turn both wrists apart and bring your left little finger onto that card.',
        'Peel the next card up with your left thumb, swap thumbs and stretch.'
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
        'Deck face up in your left hand. Turn about half into it face down.',
        'Clip that, then carry half the top packet across so your hands cross.',
        'Split the middle packet again with little finger and palm.',
        'Open all the packets at the same moment.'
      ],
      wrong: [['The display looks messy', 'Keep every packet parallel.']],
      needs: { 'swing-cut': 'tutorial' },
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
        'Spring, then swing cut until about half stays in your right hand.',
        'Cross your arms: one hand fan and one hand cut, then a Charlier.',
        'Thumb fan, take the top card, pirouette it and twirl it back.',
        'Flip the deck over your hand and end with a waterfall.'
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
      what: 'Chris Kenner’s classic: the deck opens into five packets in a row, then closes again.',
      steps: [
        'From Z grip, work through the three packet cut.',
        'Clip the middle packet, turn your right hand and straddle grip it.',
        'Repeat the moves and split a small packet off with your middle finger.',
        'Stretch to show all five, then gather them into your left hand.'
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
        'From Z grip, do the first two phases of Sybil.',
        'Pass the packet to your left hand and back again.',
        'Turn it downwards between your two middle fingers.',
        'Take it onto your left thumb, drop it on the base packet and close.'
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
        'In mechanic’s grip, take four or five cards off with your little finger.',
        'Push them round with the deck’s corner and take the rest in your right hand.',
        'Lift off about half of that with your right thumb and index finger.',
        'Pull the middle packet round with your ring finger, half a turn at a time.'
      ],
      wrong: [
        [
          'The packet creeps out of place',
          'Turn your right hand until you find the angle where it stays.'
        ],
        ['The spin looks stiff', 'Touch it very lightly and let it keep turning.']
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
        'From mechanic’s grip, take a very small packet with your little finger.',
        'Clip a second packet with middle and little finger, ring finger tucked under.',
        'Start the Tornado spin and turn the card round with your ring finger.',
        'Unfold, extend the display, then bring it all back round your thumb.'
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
      what: 'Make up your own ways through the moves you know. Dan and Dave put this last.',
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
        'Hold the deck by a corner, thumb on top and fingers below.',
        'Tilt the deck towards the web of that thumb.',
        'Sweep your right thumb round: tip first, then pad, then flat on top.',
        'Close by sweeping the same way with your right index finger.'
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
        'Hold the deck by its short ends, middle and ring fingers underneath.',
        'Put your thumb on the corner near your little finger.',
        'Push the thumb outwards while you curl your fingers in.',
        'Close by doing the same backwards.'
      ],
      wrong: [['The fan is narrow', 'Push the thumb as far as it goes.']],
      needs: { 'thumb-fan': 'tutorial' },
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
        'Hold the deck from above and set it down on your left.',
        'Put your index finger on the long side and press down.',
        'Drag to the right while the index finger feeds the cards out.',
        'Lift the end card and tip it, so the whole line turns over.'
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
        'Take the deck in your right hand as for a spring, thumb a little right.',
        'Set it on two left fingers, left thumb on top, and swing it into the web.',
        'Press down with right fingers while the left index pushes up.',
        'Sweep round in a circle, then square up.'
      ],
      wrong: [
        ['The fan is uneven', 'Let the left index push back just as hard.'],
        ['A new deck gets marked', 'Learn it with an older deck.']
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
      what: 'A faro, then a thumb fan of the two woven halves: a fan twice the size.',
      steps: [
        'Faro the deck and push the halves in only part way.',
        'Take the front packet between middle finger and thumb.',
        'Set the bottom left corner into the web of your other thumb.',
        'Push round with your thumb, as in a thumb fan.'
      ],
      wrong: [
        ['The outer half falls off', 'Push the halves deeper into each other.'],
        ['The wrong card sits under your thumb', 'Split 27 and 25 before the faro.']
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
      what: 'Cards spring off your thumb inside the hand and land in a wide, even spread. After Paul LePaul.',
      steps: [
        'Hold mechanic’s grip, with the deck high on your index finger.',
        'Bend the deck into your palm with your thumb.',
        'Keep the thumb on the bottom left corner.',
        'Shoot the cards out to the right one by one, as in a spring.'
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
        'Hold the long edges and bend the deck, helping with the other hand.',
        'Move that hand to the base and hold it as for a thumb fan.',
        'Draw the deck in to the base of your thumb.',
        'Let cards spring off the thumb until they reach the other palm.'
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
        'Hold half a deck in a deep mechanic’s grip.',
        'Curl your index finger under the deck and clip it with your thumb.',
        'Open three fingers as index finger and thumb slide round each other.',
        'Close by doing the whole move backwards.'
      ],
      wrong: [
        ['Cards hit your fingers', 'Open the three fingers further before the fan comes round.'],
        ['One card keeps dropping', 'Try another starting spot for the index finger.']
      ],
      needs: { 'one-hand-fan': 'tutorial' },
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
        'Hold the short ends from above, middle and ring fingers underneath.',
        'Thumb on the corner, index finger on top: bend the deck a little.',
        'Slide the thumb up, letting one card go at a time.',
        'Catch in a hand shaped like a bowl, little finger as a stopper.'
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
        'Hold opposite corners: thumb on one, four fingers on the other.',
        'Bend the deck into your hand, little finger as a stopper.',
        'Slowly straighten your thumb so the cards jump off the bottom.',
        'Catch them as in a dribble. Start with a short gap.'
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
        'Take the short ends from above, on the first joints of thumb and fingers.',
        'Squeeze until the cards bow and small gaps open.',
        'Turn the deck upright above your other hand.',
        'Open your fingers slowly so the cards fall one by one.'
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
        'Do a one-handed cut and leave your index finger between the packets.',
        'With it, turn one card out sideways so only a sliver stays in.',
        'Reach your middle finger to the corner of that card.',
        'Push it up and out with a flick of the wrist, and catch it.'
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
        'Faro the deck and turn the top half upwards with your left hand.',
        'Index finger between the halves, thumb under the top one.',
        'Hold your other hand below, as for a waterfall.',
        'Release the index finger and let the cards fall.'
      ],
      wrong: [
        ['They fall too fast', 'Tilt the whole shape slightly upwards.'],
        ['The stream breaks up', 'Make the angle neither too narrow nor too wide.']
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
        'Index finger on the back, middle finger on top, thumb down on the corner.',
        'Press hard with the index finger until the stream just starts to bow.',
        'Let single cards off the thumb as your hands move apart.',
        'Open the lower fingers, catch as in a spring and come back together.'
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
        'In mechanic’s grip, put your thumb on the middle of the top card.',
        'Press that card into your thumb with a nail from below.',
        'Take the deck away and let the card balance.',
        'Lean it forward and let it drop back onto the deck.'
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
        'From mechanic’s grip, move your index finger to the right edge.',
        'Drag the top card to the right with your middle finger.',
        'Tuck the middle finger under it while the index finger presses down.',
        'Push up with the middle finger until the card flicks out.'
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
        'Pinch the middle of a card between middle finger and thumb.',
        'Use your index finger to wiggle the card until that feels easy.',
        'Pull with the index finger and let go with the thumb.',
        'Catch it again between thumb and middle finger.'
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
      what: 'One card rolls between your fingers and shows face, back and face again.',
      steps: [
        'Hold one card in mechanic’s grip.',
        'Curl your middle finger under the corner and extend your fingers.',
        'Let go with the index finger, then swap the ring finger for the thumb.',
        'Bring the card back to mechanic’s grip.'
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
        'Curl your fingers at the joints and hold one card between them.',
        'Make sure your thumb can reach its short end.',
        'Push the card across your fingers with the thumb.',
        'Move the hand around the card while the card stays where it is.'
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
        'Rest the deck on the base of your left thumb, with space underneath.',
        'Thumb tip barely on the corner of the top card, index on the right edge.',
        'Pull down with thumb, then little finger, until the deck flexes.',
        'Flick the top card down with the little finger and catch it.'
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
    }
  ]
};
