import type { Skill } from './types';
import { stock, yt } from './pen-spinning-tutorial';

export const penSpinningTricks: Skill[] = [
  {
    id: 'charge',
    name: 'Charge',
    ja: 'フェイクトソニック',
    track: 'sonic',
    stage: 1,
    what: 'The pen draws a circle while the same two fingers keep holding it.',
    steps: [
      'Hold the pen at its centre in 12 with your palm sideways and your fingers loosely bent.',
      'Straighten your fingers quickly, with your middle finger moving slightly faster than your index.',
      'Move your index finger in front of your middle finger, then behind it, so the ends draw circles.'
    ],
    wrong: [
      [
        'It only shakes side to side',
        'Move your index further in front of and behind your middle finger to make a wider circle.'
      ],
      [
        'It creeps out of the slot',
        'Wait until the displaced end points up. Loosen briefly so the pen drops back towards its centre.'
      ]
    ],
    needs: { thumbaround: 'org' },
    levels: [
      ['lime', 'Fundamentals'],
      ['order', 'Phase 1'],
      ['shiryo', 'Difficulty 1.0, as フェイクトソニック'],
      ['fen', 'Medium']
    ],
    read: ['shiryoSonic'],
    tutorial: stock(
      'XddJ_YiNyJI',
      'HOW TO CHARGE (and continuous) - BASIC PEN SPINNING TRICK FOR BEGINNERS',
      456,
      [57, 67]
    )
  },
  {
    id: 'sonic',
    name: 'Sonic',
    ja: 'ソニック',
    track: 'sonic',
    stage: 1,
    what: 'Sonic 23-12: one full turn behind the middle finger, moving up a slot.',
    steps: [
      'Hold the pen in 23, palm sideways, with one end in the thumb flap and your fingers bent.',
      'Move your thumb away. Push with your middle finger while raising your ring finger.',
      'Bring your index and ring fingers together as the pen passes behind your middle finger.',
      'Lift your middle finger after the pen passes it to catch in 12.'
    ],
    wrong: [
      [
        'The pen shoots away',
        'Close index to ring as it passes, and keep the middle low until it is by.'
      ],
      ['It will not start', 'Practise slowly, guiding one end round with your other hand.']
    ],
    needs: { charge: 'tutorial' },
    levels: [
      ['lime', 'Fundamentals'],
      ['order', 'Phase 1'],
      ['shiryo', 'Difficulty 1.0'],
      ['fen', 'Easy']
    ],
    read: ['shiryoSonic'],
    tutorial: stock('lNeTo-uUd2k', 'Pen Spinning SONIC. Basic Trick tutorial', 348, [36, 48])
  },
  {
    id: 'charge-rev',
    name: 'Charge Reverse',
    ja: 'フェイクトソニックリバース',
    track: 'sonic',
    stage: 2,
    what: 'The Charge circle in the other direction.',
    steps: [
      'Hold the pen at its centre in 12 with your palm sideways and the upper end tipped towards you.',
      'Straighten your fingers sharply to push the pen out.',
      'Lead with your index finger. Raise it above your middle finger, then move it below.'
    ],
    wrong: [
      ['The circle dies', 'Keep the other fingers still and move mostly the index, loosely.']
    ],
    needs: { charge: 'tutorial' },
    levels: [
      ['coffee', 'Four fundamentals plus their reverses'],
      ['order', 'Phase 1']
    ],
    tutorial: stock(
      'Xl09X2tzmiw',
      'CHARGE REVERSE! BASIC PEN SPINNING TRICK TUTORIAL',
      264,
      [12, 21]
    )
  },
  {
    id: 'sonic-rev',
    name: 'Sonic Reverse',
    ja: 'ソニックリバース',
    track: 'sonic',
    stage: 2,
    what: 'Sonic Reverse 12-23: one turn the other way, moving down a slot.',
    steps: [
      'Hold the pen in 12 with your palm sideways. Tip it upright with a small index-finger push.',
      'Straighten your fingers while keeping your middle finger low.',
      'Push with your index finger and raise your ring finger to meet it.',
      'Move your index finger away. Lift your middle finger to catch in 23.'
    ],
    wrong: [
      [
        'The pen hits your middle finger',
        'Keep that finger lower than the others until the pen is past.'
      ]
    ],
    needs: { sonic: 'tutorial', 'charge-rev': 'tutorial' },
    levels: [
      ['coffee', 'Four fundamentals plus their reverses'],
      ['order', 'Phase 1'],
      ['shiryo', 'Difficulty 1.5']
    ],
    read: ['shiryoSonic'],
    tutorial: stock(
      'ViKX4T-prOw',
      'SONIC REVERSE / DETAILED PEN SPINNING TRICK TUTORIAL',
      349,
      [47, 53]
    )
  },
  {
    id: 'sonic-rise',
    name: 'Sonic rise, fall and harmonic',
    ja: 'フルーエントソニック',
    track: 'sonic',
    stage: 2,
    what: 'Two Sonics in a row up the hand, two reverses down, then both without a break.',
    steps: [
      'For Rise, do a Sonic 34-23 followed immediately by a Sonic 23-12.',
      'For Fall, do a Sonic Reverse 12-23 followed immediately by a Sonic Reverse 23-34.',
      'For Harmonic, do Rise and begin Fall as soon as the pen reaches 12.'
    ],
    wrong: [
      [
        'There is a stop in the middle',
        'A pause is fine at first. Shorten it until the second Sonic takes over.'
      ]
    ],
    needs: { sonic: 'tutorial', 'sonic-rev': 'tutorial' },
    levels: [['shiryoCombo', 'Difficulty 1.0, harmonic 1.5']],
    read: ['shiryoSonicCombo'],
    tutorial: yt(
      '5suosGJddoE',
      '⚫️羅碁夢⚪️囲碁チャンネル',
      'Sonic Rise Fall Harmonic Tutorial by Eso converted to right hand',
      230,
      [83, 93]
    )
  },
  {
    id: 'twisted',
    name: 'Twisted Sonic',
    ja: 'ソニックひねり',
    track: 'sonic',
    stage: 3,
    what: 'A Charge joined to a Pass Reverse, moving from 23 to 12 in one and a half turns.',
    steps: [
      'Hold the pen in 23 with relaxed fingers and the longer end pointing up.',
      'Straighten your fingers into a Charge.',
      'Lower your index finger so the pen can swing behind it.',
      'Lift your index finger to take the pen in 12 while keeping the circle moving.'
    ],
    wrong: [
      ['It looks flat', 'Practise a Charge holding the pen near one end, to draw a rounder circle.']
    ],
    needs: { charge: 'tutorial', 'fingerpass-rev': 'tutorial' },
    levels: [
      ['lime', 'Basics'],
      ['order', 'Phase 2'],
      ['coffee', 'Phase two'],
      ['shiryo', 'Difficulty 1.5']
    ],
    read: ['fenTwisted'],
    tutorial: stock(
      'Pij3diiitcg',
      'TWISTED SONIC IN 1 HOUR - QUICK AND DETAILED PEN SPINNING TUTORIAL',
      229,
      [6, 15]
    )
  },
  {
    id: 'shadow',
    name: 'Shadow',
    ja: 'シャドウ',
    track: 'sonic',
    stage: 3,
    what: 'One and a half turns with the pen spinning free on the back of your fingers. Start 12 to 12.',
    steps: [
      'Hold near one cap in 12 with your palm down and the long end pointing away.',
      'Swing your hand right, then sharply left as you lift your middle finger to release the pen.',
      'Raise your index finger so the pen can spin on the back of your fingers.',
      'Keep your index and middle fingers together as a flat platform while the pen spins.',
      'Lower your middle finger to open the landing slot.',
      'Raise your index and middle fingers in turn to catch the pen in 12.'
    ],
    wrong: [
      [
        'You cannot let go',
        'Practise only the release until dropping the pen no longer worries you.'
      ],
      [
        'It falls off the hand',
        'Use a gentler swing and keep index and middle together as a bigger landing.'
      ]
    ],
    needs: { sonic: 'own' },
    levels: [
      ['lime', 'Basics'],
      ['coffee', 'Phase two'],
      ['order', 'Phase 4'],
      ['shiryo', 'Difficulty 1.5 for 23-12. This tutorial teaches 12-12.']
    ],
    read: ['fenShadow', 'shiryoSonic'],
    tutorial: stock('FIBjJDPIC8w', 'Your next level / Shadow pen spinning trick', 442, [1, 8])
  },
  {
    id: 'warped',
    name: 'Warped Sonic',
    track: 'sonic',
    stage: 4,
    what: 'A Twisted Sonic that goes down the hand: Charge in 12, then pass 12-23.',
    steps: [
      'Start a Charge in 12.',
      'Bend your ring finger just before the circle closes.',
      'Push with your index finger and pass the pen into 23.'
    ],
    wrong: [
      [
        'The pass cuts the circle',
        'Wait for almost the whole turn, and bend the ring finger further.'
      ]
    ],
    needs: { twisted: 'fenTwisted', charge: 'tutorial', fingerpass: 'tutorial' },
    levels: [
      ['lime', 'Intermediate'],
      ['order', 'Phase 2'],
      ['coffee', 'Phase two']
    ],
    read: ['fenTwisted'],
    tutorial: stock(
      'C7W1IPnoAD0',
      'WARPED SONIC - GOOD LOOKING HYBRID TRICK WITH A PEN.  PEN SPINNING TUTORIAL',
      189,
      [43, 49]
    )
  },
  {
    id: 'inverse-sonic',
    name: 'Inverse Sonic',
    track: 'sonic',
    stage: 4,
    what: 'A Sonic 23-12 that crosses in front of the middle finger, with two full turns.',
    steps: [
      'Turn your palm up. Hold the pen at its centre in 23, with your index covering it.',
      'First practise holding the pen in 13 in front of your middle finger.',
      'Start a Charge in 23.',
      'Lower your middle finger as the pen crosses the front of it, letting the pen pass through 13.',
      'Finish with a second Charge in 12.'
    ],
    wrong: [
      [
        'You do a normal Sonic',
        'Old habit. Think of it as a relative of Twisted Sonic and go slowly.'
      ]
    ],
    needs: { twisted: 'tutorial', sonic: 'tutorial' },
    levels: [
      ['lime', 'Intermediate'],
      ['coffee', 'Phase two']
    ],
    tutorial: stock('9XK_eadrXIY', 'Inverse Sonic - Pen Spinning tutorial', 273, [10, 18])
  },
  {
    id: 'demon-sonic',
    name: "Demon's Sonic",
    ja: 'デーモンズソニック',
    track: 'sonic',
    stage: 4,
    what: 'Half a Sonic, then half a Twisted Sonic: 34 to 12, one and a half turns.',
    steps: [
      'Hold the pen in 34 with your palm up or down and most of the weight towards you.',
      'Start a Sonic 34-23.',
      'Bend your index and ring fingers as the pen passes behind your ring finger.',
      'Let it circle half a turn over your ring finger, then take it onto your index finger in 12.'
    ],
    wrong: [
      [
        'It goes round, then slides flat into 12',
        'Keep the circle up to the end, like the finish of a Twisted Sonic.'
      ]
    ],
    needs: { twisted: 'tutorial', sonic: 'tutorial' },
    levels: [
      ['lime', 'Intermediate'],
      ['coffee', 'Phase three'],
      [
        'shiryoCombo',
        'Difficulty 2.0 for the Japanese hybrid ending in Sonic 1.5, with two total turns.'
      ]
    ],
    read: ['shiryoSonicCombo'],
    tutorial: stock(
      '8cA2B6snwDk',
      "Demon's Sonic - learn in one evening / Pen Spinning tutorial",
      140,
      [16, 24]
    )
  },
  {
    id: 'double-charge',
    name: 'Double Charge',
    ja: 'ダブルチャージ',
    track: 'sonic',
    stage: 4,
    what: 'Twisted Sonic 23-12 and Warped Sonic 12-23, looped so the pen never stops.',
    steps: [
      'Do a Twisted Sonic 23-12.',
      'Bend your ring finger as the pen reaches 12.',
      'Push back with a Warped Sonic and finish the circle in 23.',
      'Continue straight into another Twisted Sonic.'
    ],
    wrong: [
      [
        'It dies in 12',
        'Keep every part circular. A straight pass has no speed left for the next one.'
      ],
      ['It drifts to one end', 'Keep hold near the centre throughout.']
    ],
    needs: { warped: 'tutorial', twisted: 'tutorial' },
    levels: [
      ['coffee', 'Phase three'],
      ['shiryoCombo', 'Difficulty 1.5']
    ],
    read: ['shiryoSonicCombo', 'fenTwisted'],
    tutorial: stock(
      'wc3wECKfVQU',
      'Stop doing Charge - do Double Charge Continuous / Pen Spinning tutorial',
      422,
      [14, 23]
    )
  },
  {
    id: 'flush-sonic',
    name: 'Flush Sonic',
    ja: 'フラッシュソニック',
    track: 'sonic',
    stage: 5,
    what: 'A four-finger Sonic where index and little finger hold the pen by themselves for a moment.',
    steps: [
      'Practise Sonic Clip by keeping a Charge moving in 24, between your middle and little fingers.',
      'Start a Sonic from 34 and bring your middle and little fingers together.',
      'Bend your ring finger fully and let the pen swing outwards until it has passed your index finger.',
      'Bring your index finger to the pen and move your middle finger away.',
      'Push with your index finger while raising your little finger. Keep your middle and ring fingers clear.',
      'Close into 23 as the pen passes your middle finger. Finish with a Charge.'
    ],
    wrong: [
      [
        'The pen catches on a finger',
        'Keep the middle far from it and the ring fully bent. Spin nearer the tips.'
      ],
      ['Your hand aches', 'The position is hard on fingers. Warm up, and stop when it hurts.']
    ],
    needs: { 'inverse-sonic': 'tutorial', sonic: 'tutorial' },
    levels: [
      ['lime', 'Advanced'],
      ['shiryo', 'Difficulty 2.0']
    ],
    read: ['shiryoSonic', 'fenSonic'],
    tutorial: stock('gKnXZtutTIo', 'Flush Sonic Explained / Pen Spinning trick', 249, [8, 17])
  },
  {
    id: 'inverse-shadow',
    name: 'Inverse Shadow',
    track: 'sonic',
    stage: 6,
    what: 'The Shadow on the palm side: the pen spins free over your upturned fingers.',
    steps: [
      'Turn your palm up at a slight tilt. Bend your hand and fingers back to make a flat spinning surface.',
      'Start a Charge in 12 with most of the pen towards you.',
      'As the pen flattens across your palm, lift your middle finger to free it; lower the finger flat again.',
      'Lift your index finger and close on the pen as it rolls into 12.'
    ],
    wrong: [
      [
        'The pen hits your palm',
        'Flatten the hand more and tilt it so the pen drifts towards the fingers.'
      ],
      [
        'You cannot tell if it was 1.5 turns',
        'Use a pen with two different ends and check which one faces you.'
      ]
    ],
    needs: { shadow: 'tutorial', charge: 'tutorial' },
    levels: [['lime', 'Expert']],
    read: ['fenShadow'],
    tutorial: yt('R8vVE7j-cJI', 'KTrinh93', '[REMASTERED] Inverse Shadow Tutorial', 537, [4, 15])
  },

  {
    id: 'neosonic',
    name: 'Neo Sonic',
    ja: 'ネオソニック',
    track: 'around',
    stage: 3,
    what: 'Half a turn over the index finger, from 12 to thumb and index. Despite the name, not a Sonic.',
    steps: [
      'Hold the pen level in 12, resting on your middle finger with your index on top.',
      'Jab up with your middle finger and nudge with your index, keeping your index low.',
      'Stop the pen with your thumb on the far side.'
    ],
    wrong: [
      ['The pen does not clear the index', 'Jab harder with the middle and keep the index down.'],
      ['The middle finger blocks it', 'Move it up and out after the jab.']
    ],
    needs: { thumbaround: 'own' },
    levels: [
      ['lime', 'Basics'],
      ['order', 'Phase 2'],
      ['coffee', 'Needs no other trick']
    ],
    read: ['fenAround'],
    tutorial: stock(
      'IXgBq0yLs_4',
      '2 EASIEST BEGINNER PEN SPINNING TRICKS. NEO SONIC & NEO SONIC REVERSE TUTORIAL',
      413,
      [94, 105]
    )
  },
  {
    id: 'indexaround',
    name: 'IndexAround',
    ja: 'ガンマンリバース',
    track: 'around',
    stage: 3,
    what: 'A full turn around the index finger, from 12 back to 12.',
    steps: [
      'Hold near one cap in 12 with your palm down and the long end towards you.',
      'Sway the pen and turn your palm sideways. Push with your middle finger over your index.',
      'Bend your middle finger out of the way as the pen passes.',
      'Turn your palm down again. Straighten your middle finger to catch in 12.'
    ],
    wrong: [
      [
        'The pen hits your middle finger',
        'Fold that finger further until the pen has gone past it.'
      ],
      [
        'It falls on the way up',
        'Push harder than for a ThumbAround. Gravity works against you here.'
      ]
    ],
    needs: { thumbaround: 'tutorial' },
    levels: [
      ['lime', 'Basics'],
      ['order', 'Phase 3'],
      ['coffee', 'Phase two'],
      ['shiryo', 'Difficulty 1.5']
    ],
    read: ['shiryoGunman'],
    tutorial: stock(
      'nDQNln8T9IY',
      'EXPLAINED PEN SPINNING TRICK - INDEX AROUND TUTORIAL',
      292,
      [52, 60]
    )
  },
  {
    id: 'indexaround-rev',
    name: 'IndexAround Reverse',
    ja: 'ガンマン',
    track: 'around',
    stage: 3,
    what: 'The turn around the index finger in the other direction.',
    steps: [
      'Hold the pen in 12 with your palm sideways.',
      'Push outwards with your middle finger as if starting a Sonic.',
      'Let the pen circle your index finger once instead of landing on the next finger.',
      'Catch it in 12 as it returns to the palm side of your index finger.'
    ],
    wrong: [
      [
        'You catch too early or too late',
        'Timing is the whole trick. Repeat the turn alone until you know when to close.'
      ]
    ],
    needs: { indexaround: 'own', sonic: 'tutorial' },
    levels: [['shiryo', 'Difficulty 1.5']],
    read: ['shiryoGunman', 'fenAround'],
    tutorial: stock(
      'DL20TUPdrdA',
      'Index Around Reverse - Pen Spinning trick tutorial',
      304,
      [28, 37]
    )
  },
  {
    id: 'backaround',
    name: 'BackAround',
    ja: 'バックアラウンド',
    track: 'around',
    stage: 3,
    what: 'A turn backwards around the index finger, started by a flick of the wrist instead of a finger push.',
    steps: [
      'Hold the pen in 12 with your palm sideways and more of the pen away from you.',
      'Wind your hand in slightly, then flick your wrist to send the pen backwards around your index finger.',
      'Bring your hand back up and catch in 12.'
    ],
    wrong: [
      [
        'The pen falls towards your little finger',
        'Flick a bit harder. Falling towards the thumb means the force is right.'
      ],
      [
        'It goes under the middle finger',
        'Keep your palm sideways. Dip palm down only just after release, then bring it back up.'
      ]
    ],
    needs: { indexaround: 'tutorial' },
    levels: [
      ['lime', 'Basics'],
      ['coffee', 'Phase two'],
      ['shiryo', 'Difficulty 1.5']
    ],
    read: ['shiryoGunman'],
    tutorial: yt('rUPsGpD-Y4Q', 'KTrinh93', '[REMASTERED] Backaround Tutorial', 447, [5, 16])
  },
  {
    id: 'index-bak',
    name: 'Index Bak (Korean BackAround)',
    track: 'around',
    stage: 3,
    what: 'The bak used in modern combos: the hand rolls over and the pen circles the index.',
    steps: [
      'Hold near one cap with your thumb, index and middle finger, palm up and long end pointing away.',
      'Turn your palm down in a small arc with your middle finger bent.',
      'Let the pen travel around the top of your index finger.',
      'Lift your thumb and middle finger to stop the pen in 12.'
    ],
    wrong: [
      [
        'The pen will not clear the finger',
        'Add a small circle to the wrist turn for more momentum.'
      ],
      ['The thumb blocks it', 'Move the thumb away the moment the pen needs to pass.']
    ],
    needs: { backaround: 'own' },
    levels: [['order', 'Phase 3']],
    tutorial: stock(
      '8qCitjI3Dx4',
      'Index Bak / Korean backaround / Pen Spinning trick tutorial',
      274,
      [8, 17]
    )
  },
  {
    id: 'middlearound',
    name: 'MiddleAround and RingAround',
    track: 'around',
    stage: 4,
    what: 'The IndexAround moved down the hand, to the middle and then the ring finger.',
    steps: [
      'For MiddleAround, hold in 23 with more of the pen towards you. Push with your ring finger.',
      'For RingAround, hold in 34 and push with your little finger.',
      "Fold the pushing finger out of the pen's path, then extend it to catch again.",
      'For RingAround, tilt your hand outwards so the pen can drop into the slot.'
    ],
    wrong: [
      [
        'You cannot judge the force',
        'Push and let it fall a few times until it lands right under your hand.'
      ],
      ['The little finger cannot reach', 'Tilt the hand further outward.']
    ],
    needs: { indexaround: 'tutorial' },
    levels: [
      ['lime', 'Intermediate'],
      ['order', 'Phase 3'],
      ['coffee', 'Phase two']
    ],
    read: ['fenAround'],
    tutorial: yt(
      '1lnE2fKbfXw',
      'KTrinh93',
      '[REMASTERED] Around Tutorial (Index, Middle, Ring)',
      590,
      [4, 16]
    )
  },
  {
    id: 'finger-baks',
    name: 'Middle, ring and pinky bak',
    track: 'around',
    stage: 4,
    what: 'The index bak on each of the other three fingers.',
    steps: [
      'For Middle Bak, start palm up with your middle finger above the pen and your index and ring below it.',
      'Turn your wrist over and bend your index and ring fingers. Raise your ring finger again to catch.',
      'Start Ring Bak palm up, with your ring finger above the pen and your middle and little fingers below it.',
      'Turn your wrist over and lower your middle and little fingers, keeping your ring finger raised.',
      'Let the pen circle your ring finger, then catch it between your ring and little fingers.',
      'For Pinky Bak, hold in 34 with your little finger above your ring finger and your palm angled down.',
      'Turn your wrist and bend your other fingers. Press down with your little finger to catch the pen.'
    ],
    wrong: [
      [
        'Ring and little finger move together',
        'Practise lowering your straight little and middle fingers from the knuckles while keeping your ring finger up.'
      ]
    ],
    needs: { 'index-bak': 'tutorial' },
    levels: [
      ['lime', 'Intermediate'],
      ['order', 'Phase 3']
    ],
    tutorial: yt(
      'sy1d1ksfLjQ',
      'DawaSmood',
      'Pen Spinning: I learned the Mid, Ring, and Pinky Baks',
      362
    )
  },
  {
    id: 'twisted-bust',
    name: 'Twisted Sonic Bust',
    track: 'around',
    stage: 4,
    what: 'A Twisted Sonic that keeps going into a turn around the back of the index finger.',
    steps: [
      'Hold in 23 with the longer end away from you. Do a Twisted Sonic with your palm down.',
      'Keep the long end away as the pen reaches 12.',
      'Turn your palm sideways and curve your index finger so the pen travels once around it.',
      'Turn your palm down again and catch in 12.'
    ],
    wrong: [
      [
        'The pen does not get over the index',
        'Keep the long part away from you and give a small shake of the hand.'
      ],
      ['You cannot find the force', 'Throw it over the index a few times without trying to catch.']
    ],
    needs: { twisted: 'tutorial', indexaround: 'own' },
    levels: [
      ['lime', 'Intermediate'],
      ['order', 'Phase 3']
    ],
    read: ['fenAround'],
    tutorial: stock(
      '-3Dym3Rx-38',
      'It impressed my friends - Twisted Sonic Bust / Pen Spinning tutorial',
      323,
      [3, 10]
    )
  },
  {
    id: 'multiple-bust',
    name: 'Multiple Busts',
    track: 'around',
    stage: 5,
    what: 'Bust after bust around the index finger, palm down. A favourite power finisher.',
    steps: [
      'Start an Extended ThumbAround and turn your palm down as the pen passes your index finger.',
      "Bump the pen's centre with your curled middle finger to send it around again.",
      "Move your index finger towards the pen's tip, then back to guide the next turn.",
      'Add one Bust at a time and catch in 12.'
    ],
    wrong: [
      ['You hit it with the index', 'The middle finger does the work. The index only steers.'],
      ['The hand twists side to side', 'Keep it flat, palm down, and only shake it a little.']
    ],
    needs: { 'twisted-bust': 'tutorial', 'extended-thumbaround': 'tutorial' },
    levels: [['lime', 'Advanced']],
    read: ['fenAround'],
    tutorial: stock('ZF2D8VLl_Ks', 'Bust Continuous / Pen Spinning tutorial', 418, [246, 258])
  },
  {
    id: 'bakfall',
    name: 'BackAround Fall',
    track: 'around',
    stage: 5,
    what: 'Four baks in a row, index to little finger, taking the pen from 12 to 34.',
    steps: [
      'Do an Index Bak and stop it near one cap with your middle finger, keeping your thumb bent.',
      'Keep your index bent as the pen continues over your middle finger.',
      'Carry the momentum into Ring Bak, using more wrist movement as your palm turns further down.',
      'Lower your middle finger while the pen passes over your ring finger, then raise it again.',
      'Practise Pinky Bak alone before adding it after Ring Bak.',
      'Catch with your little finger at the end. There is no finger beyond it to stop the pen.'
    ],
    wrong: [
      [
        'The pen stalls at the ring finger',
        'Carry the speed over from the middle bak with a bigger hand movement.'
      ],
      ['You drop the last catch', 'That is the hardest part. Drill ring to pinky by itself.']
    ],
    needs: { 'finger-baks': 'tutorial', 'index-bak': 'tutorial' },
    levels: [['lime', 'Advanced']],
    read: ['fenAround'],
    tutorial: stock(
      'aNWz3VIYfzI',
      'Time to learn Bak Fall finally / Pen Spinning trick tutorial',
      704,
      [29, 38]
    )
  },
  {
    id: 'hai-tua',
    name: 'Hai Tua',
    ja: 'ハイツア',
    track: 'around',
    stage: 6,
    what: 'The pen travels round the whole hand: an extended ThumbAround, over the back, over the thumb.',
    steps: [
      'Start an Extended ThumbAround. Close index and middle so the pen rolls over them instead of entering 12.',
      'Turn your hand towards you so the pen travels across the back of your hand to your little finger.',
      'Flip from palm down to palm up as the pen nears its cap at the edge of your hand.',
      'Keep the toss low and the pen roughly perpendicular to your fingers.',
      'Move your thumb out to meet the pen and let it continue over your thumb in a Fingerless ThumbAround.'
    ],
    wrong: [
      ['It flies all over', 'Flip your hand instead of waving it up and down. Keep the pen low.'],
      [
        'It spins too wildly to control',
        'Learn the hand flip from Extended ThumbAround first. Then try the less spin-heavy Twisted Sonic Bust entry.'
      ]
    ],
    needs: {
      'extended-thumbaround': 'tutorial',
      'twisted-bust': 'tutorial',
      'fingerless-thumbaround': 'tutorial'
    },
    levels: [['lime', 'Expert']],
    read: ['fenAround'],
    tutorial: stock(
      '2coMA5HkkbU',
      'Hai Tua - easy way to master hard Pen Spinning trick',
      477,
      [14, 24]
    )
  },
  {
    id: 'pun-kan',
    name: 'Pun Kan (arm around)',
    ja: 'プンカン',
    track: 'around',
    stage: 6,
    what: 'The pen goes once around your forearm and lands back in the thumb flap.',
    steps: [
      'Toss from a ThumbAround so the pen makes half a turn before it reaches your forearm.',
      'Meet the pen on your forearm, usually in the third nearest your wrist, and circle your arm around it.',
      'Bring your hand underneath as the pen completes one turn in the air.',
      'Catch in the thumb flap and let it turn another half-turn, like a Fingerless ThumbAround.'
    ],
    wrong: [
      ['It flies straight up', 'Toss it so it rotates away from you, at about 45 degrees.'],
      [
        'The arm chases the pen and misses',
        'Bring the arm to the pen, swinging from the elbow in a small circle.'
      ]
    ],
    needs: { thumbaround: 'tutorial', 'fingerless-thumbaround': 'own' },
    levels: [],
    read: ['kayArm', 'fenAround'],
    tutorial: yt('2U03tOJLCmM', 'SuperVValrus', 'Pun Kan Tutorial', 253, [3, 12])
  },
  {
    id: 'pinky-spread',
    name: 'Pinky Spread',
    ja: 'スプレッド',
    track: 'around',
    stage: 6,
    what: 'A PowerPass whose last push from the little finger sends the pen into the air.',
    steps: [
      'Do a PowerPass and carry it beyond your little finger.',
      "Push near the pen's cap with the middle section of your straight little finger.",
      'Lift your hand sharply as you curl that finger to send the pen into a low, level aerial.',
      'Let the pen turn once in the air.',
      'Turn your hand and lift your index finger as the pen returns, then catch in 12.'
    ],
    wrong: [
      ['You slap the pen', 'Push it, gently. An aerial is about control, not force.'],
      ['It flies vertically or at you', 'Adjust the push until it rotates level with the floor.']
    ],
    needs: { powerpass: 'tutorial' },
    levels: [['lime', 'Expert']],
    read: ['fenAround'],
    tutorial: stock('ntUGecjN5qU', 'EASY WAY TO MASTER PINKY SPREAD / Pen Spinning Tutorial', 428)
  }
];
