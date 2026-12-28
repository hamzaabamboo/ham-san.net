import type { Hobby, Tutorial } from './types';

const read = (id: number, title: string): Tutorial => ({
  url: `https://shogi-joutatsu.com/archives/${id}`,
  by: 'ゼロから始める将棋研究所',
  title,
  lang: 'ja'
});
const gym = (path: string, label: string) => ({
  url: `https://hamproductions.github.io/shogigym/${path}/`,
  label
});
const tesuji = gym('tesuji', 'Tesuji drills');
const tsume = gym('tsume', 'Mate puzzles');

export const shogi: Hobby = {
  id: 'shogi',
  name: 'Shogi',
  ja: '将棋',
  tracks: [
    { id: 'rules', name: 'Rules', ja: 'ルール' },
    { id: 'mate', name: 'Mate', ja: '詰み・寄せ' },
    { id: 'tesuji', name: 'Tesuji', ja: '手筋' },
    { id: 'castle', name: 'Castles', ja: '囲い' },
    { id: 'opening', name: 'Openings', ja: '戦法' },
    { id: 'think', name: 'Judgement', ja: '大局観' }
  ],
  stages: [
    { name: 'The rules', basis: 'Everything needed for a legal game' },
    { name: 'First games', basis: '15級 to 10級: rules, mate in one, keeping your pieces' },
    { name: 'One plan', basis: '10級 to 5級: mate in three, one castle, one strategy' },
    { name: 'Real tactics', basis: '5級 to 1級: mate in five, simple hisshi, tesuji' },
    { name: 'Shodan', basis: '初段 to 三段: mate in seven to eleven, joseki' },
    { name: 'Beyond', basis: '四段 and up: long mates, exact endgames' }
  ],
  sources: {
    ranks: {
      title: 'shogi.numberplace20.com: what each rank can do',
      url: 'https://shogi.numberplace20.com/learn/ranks'
    },
    order: {
      title: 'shogistudy.com: study order up to 初段',
      url: 'https://shogistudy.com/shogi-beginner-study-order/'
    },
    gym: { title: 'Shogi Gym lessons', url: 'https://hamproductions.github.io/shogigym/' },
    tesujiwiki: {
      title: 'Wikipedia: 手筋 (将棋)',
      url: 'https://ja.wikipedia.org/wiki/%E6%89%8B%E7%AD%8B_(%E5%B0%86%E6%A3%8B)'
    },
    edge: {
      title: 'Wikipedia: 端攻め',
      url: 'https://ja.wikipedia.org/wiki/%E7%AB%AF%E6%94%BB%E3%82%81'
    },
    entering: { title: 'Wikipedia: 入玉', url: 'https://ja.wikipedia.org/wiki/%E5%85%A5%E7%8E%89' }
  },
  skills: [
    {
      id: 'moves',
      name: 'How pieces move',
      ja: '駒の動き',
      track: 'rules',
      stage: 0,
      what: 'Eight kinds of pieces, each with its own steps.',
      steps: [
        'Pawn and lance go straight ahead. The knight jumps two rows up, one to the side.',
        'Gold: forward, sideways, straight back. Silver: forward and all four diagonals.',
        'Bishop slides on diagonals, rook on lines, the king steps one square anywhere.'
      ],
      wrong: [['Mixing up gold and silver', 'Only the silver can step diagonally back.']],
      needs: {},
      levels: [['ranks', '15級 to 10級']],
      read: ['gym'],
      tutorial: read(615, '将棋の駒の名前と動き')
    },
    {
      id: 'drops',
      name: 'Drops',
      ja: '持ち駒',
      track: 'rules',
      stage: 0,
      what: 'A piece you take joins your side. Put it on an empty square instead of moving.',
      steps: [
        'Take a piece and keep it in hand, unpromoted.',
        'On a later turn, drop it on any empty square where it could still move.',
        'Use it to attack two things, or as a shield.'
      ],
      wrong: [
        [
          'Dropping where it can never move',
          'No pawn or lance on the last row, no knight on the last two.'
        ]
      ],
      needs: { moves: 'gym' },
      levels: [['ranks', '15級 to 10級']],
      read: ['gym'],
      tutorial: read(738, '将棋の駒の取り方と持ち駒の使い方')
    },
    {
      id: 'promotion',
      name: 'Promotion',
      ja: '成り',
      track: 'rules',
      stage: 0,
      what: 'Flip a piece when it moves into, inside or out of the last three rows.',
      steps: [
        'Rook and bishop keep their moves and gain a step to every side.',
        'Pawn, lance, knight and silver turn into golds.',
        'You may also decline. A silver often stays a silver.'
      ],
      wrong: [
        [
          'Expecting a dropped piece to be promoted',
          'It lands unpromoted and can flip on its next move.'
        ]
      ],
      needs: { drops: 'gym' },
      levels: [['ranks', '15級 to 10級']],
      read: ['gym'],
      tutorial: read(722, '将棋の駒を成るってどういうこと？')
    },
    {
      id: 'checkmate',
      name: 'Check and mate',
      ja: '王手と詰み',
      track: 'rules',
      stage: 0,
      what: 'Threaten the king is check. No way out is mate, and the game ends.',
      steps: [
        'In check, look for three answers: take, block, run.',
        'If none works, it is mate.',
        'To give mate, close the last exit with a protected piece.'
      ],
      wrong: [['Running at once', 'First see whether you can take the attacker.']],
      needs: { promotion: 'gym' },
      levels: [['ranks', '15級 to 10級']],
      read: ['gym'],
      tutorial: read(746, '王手と詰み、勝敗の決め方')
    },
    {
      id: 'fouls',
      name: 'Illegal moves',
      ja: '反則',
      track: 'rules',
      stage: 0,
      what: 'An illegal move loses the game on the spot.',
      steps: [
        'Never leave your king where it can be taken.',
        'Never have two of your unpromoted pawns on one file (二歩).',
        'Never give mate by dropping a pawn (打ち歩詰め). Pushing one is fine.'
      ],
      wrong: [['Two pawns on a file', 'Look along the whole file before you drop a pawn.']],
      needs: { checkmate: 'gym' },
      levels: [['ranks', '15級 to 10級']],
      read: ['gym'],
      tutorial: read(813, '禁じ手って？将棋の反則負けの一覧')
    },

    {
      id: 'mate-in-one',
      name: 'Mate in one',
      ja: '1手詰',
      track: 'mate',
      stage: 1,
      what: 'One check, and the king has no answer.',
      steps: [
        'Look only at checks.',
        'Pick the square, then see what protects your piece there.',
        'Check that the king cannot take, block or run.'
      ],
      wrong: [['The king takes your piece', 'Find its protector before you drop.']],
      needs: { checkmate: 'ranks' },
      levels: [['ranks', '15級 to 10級']],
      read: ['gym'],
      tutorial: read(1854, '初心者向け簡単な1手詰問題'),
      practice: tsume
    },
    {
      id: 'gold-head',
      name: 'Gold on the head',
      ja: '頭金',
      track: 'mate',
      stage: 1,
      what: 'A protected gold right in front of the king. The most common mate.',
      steps: [
        'Push the king to the edge of the board.',
        'Get a pawn or another friend covering the square in front of it.',
        'Drop the gold there.'
      ],
      wrong: [
        ['You spent the gold too early', 'Start with silvers and keep a gold for the last move.']
      ],
      needs: { 'mate-in-one': 'own' },
      levels: [],
      read: ['gym'],
      tutorial: read(1783, '金はトドメに残せ'),
      practice: tsume
    },
    {
      id: 'mate-in-three',
      name: 'Mate in three',
      ja: '3手詰',
      track: 'mate',
      stage: 2,
      what: 'Your check, their reply, your finish.',
      steps: [
        'List your checks.',
        'For each, find the one reply that hurts most.',
        'See if you have a mate in one after it.',
        'Repeat easy ones until you see them at once.'
      ],
      wrong: [
        ['You only read your own moves', 'Read their best answer, not the one you hope for.']
      ],
      needs: { 'mate-in-one': 'ranks' },
      levels: [
        ['ranks', '10級 to 5級'],
        ['order', 'Step 1']
      ],
      read: ['gym'],
      tutorial: read(4633, '初級者向け、3手詰の問題①'),
      practice: tsume
    },
    {
      id: 'tsumero',
      name: 'Mate threat',
      ja: '詰めろ',
      track: 'mate',
      stage: 2,
      what: 'A quiet move that says: ignore this and the next move is mate.',
      steps: [
        'Do not check. Bring a piece close first.',
        'Make sure the next move would really be mate.',
        'Best of all, attack a second thing at the same time.'
      ],
      wrong: [
        ['You keep checking and the king escapes', 'If the check is not mate, close in instead.']
      ],
      needs: { 'gold-head': 'own', 'mate-in-one': 'own' },
      levels: [['order', 'Step 3']],
      read: ['gym'],
      tutorial: read(1821, '王手、詰み、詰めろ、必至って？')
    },
    {
      id: 'mate-in-five',
      name: 'Mate in five',
      ja: '5手詰',
      track: 'mate',
      stage: 3,
      what: 'A mate in three with one more check in front.',
      steps: [
        'Look for the check that leaves a mate in three.',
        'Try giving up a big piece to pull the king out.',
        'Close the side it would run to.'
      ],
      wrong: [['You get lost in the branches', 'Take the check with the fewest answers first.']],
      needs: { 'mate-in-three': 'ranks' },
      levels: [['ranks', '5級 to 1級']],
      read: ['gym'],
      tutorial: read(109, '詰将棋で覚える寄せの手筋①'),
      practice: tsume
    },
    {
      id: 'hisshi',
      name: 'Hisshi',
      ja: '必至',
      track: 'mate',
      stage: 3,
      what: 'A mate threat that no defence can stop.',
      steps: [
        'Prepare two different mates at once.',
        'Check every defence: fill the square, add a guard, open a way out.',
        'Make sure you are not mated first.'
      ],
      wrong: [
        ['They find one defence', 'Then it was only a threat. Look for the move with two mates.']
      ],
      needs: { tsumero: 'own', 'mate-in-three': 'own' },
      levels: [['ranks', '5級 to 1級']],
      read: ['gym'],
      tutorial: read(7368, '詰めろ、必至のコツ')
    },
    {
      id: 'yose',
      name: 'Closing in',
      ja: '寄せ',
      track: 'mate',
      stage: 3,
      what: 'Take the castle apart and catch the king without chasing it.',
      steps: [
        'No direct way to the king? Attack the gold next to it.',
        'Come from both sides and close the exits first.',
        'Push the king back towards the edge, never out into the open.'
      ],
      wrong: [
        [
          'The king runs away upwards',
          'Stop checking from below. Put a piece where it wants to go.'
        ],
        ['You hand over mating material', 'Do not give pieces away when your own king is thin.']
      ],
      needs: { tsumero: 'order' },
      levels: [['order', 'Step 3']],
      read: ['gym'],
      tutorial: read(2375, '終盤、寄せから詰みまでの考え方')
    },
    {
      id: 'mate-tactics',
      name: 'Mating tactics',
      ja: '詰みの手筋',
      track: 'mate',
      stage: 4,
      what: 'Sacrifices, discovered checks and double checks inside a longer mate.',
      steps: [
        'Give a piece to move the defender away.',
        'Move the blocker with an attack of its own: discovered check.',
        'Two checkers at once: the king has to move.'
      ],
      wrong: [
        ['They block and it is over', 'Before a distant check, look at the pieces in their hand.']
      ],
      needs: { 'mate-in-five': 'own' },
      levels: [],
      read: ['gym'],
      tutorial: read(5325, '詰将棋で覚える寄せの手筋②'),
      practice: tsume
    },
    {
      id: 'mate-in-nine',
      name: 'Mate in seven to eleven',
      ja: '7〜11手詰',
      track: 'mate',
      stage: 4,
      what: 'Read a whole mate to the end without moving a piece.',
      steps: [
        'Keep the board in your head and follow one line to its end.',
        'Then go back one reply and check the other branch.',
        'Mix short game-like ones for speed with long ones for depth.'
      ],
      wrong: [
        ['You guess the first move', 'Do not look up the answer before you have a full line.']
      ],
      needs: { 'mate-in-five': 'ranks' },
      levels: [['ranks', '初段 to 三段']],
      tutorial: read(2418, '詰将棋の効果とは？読みの力を鍛える勉強法'),
      practice: tsume
    },
    {
      id: 'long-mate',
      name: 'Long mates',
      ja: '長手数の詰将棋',
      track: 'mate',
      stage: 5,
      what: 'Mates beyond eleven moves, and exact endgames in real games.',
      steps: [
        'Use long puzzles to train reading, short ones against oversights.',
        'After a game, look for the mate that you or they missed.'
      ],
      wrong: [['You drop out halfway', 'Go back to a length you can finish, then add two moves.']],
      needs: { 'mate-in-nine': 'ranks', 'mate-tactics': 'own' },
      levels: [['ranks', '四段 and up']],
      tutorial: read(580, '将棋の終盤力を鍛える'),
      practice: tsume
    },

    {
      id: 'fork',
      name: 'Fork',
      ja: '両取り',
      track: 'tesuji',
      stage: 1,
      what: 'One piece attacks two. They can save only one.',
      steps: [
        'Look for two enemy pieces with a gap between them.',
        'Find the square that hits both.',
        'Check that your piece cannot be taken there.'
      ],
      wrong: [['They save one with an attack', 'A fork with check leaves them no time.']],
      needs: { drops: 'own', checkmate: 'own' },
      levels: [['order', 'Step 2']],
      read: ['gym'],
      tutorial: read(1067, '両取りの6パターン'),
      practice: tesuji
    },
    {
      id: 'striking-pawn',
      name: 'Striking pawn',
      ja: '叩きの歩',
      track: 'tesuji',
      stage: 2,
      what: 'Drop a pawn right in front of a defender to pull it out of place.',
      steps: [
        'Find the piece that protects your target.',
        'Drop a pawn on its head.',
        'If it takes, the target behind it is free.'
      ],
      wrong: [
        ['Nothing happens after they take', 'Strike only when you have the next move ready.']
      ],
      needs: { fork: 'own' },
      levels: [['order', 'Step 2']],
      read: ['gym', 'tesujiwiki'],
      tutorial: read(1629, '歩兵の手筋と使い方'),
      practice: tesuji
    },
    {
      id: 'dangling-pawn',
      name: 'Dangling pawn',
      ja: '垂れ歩',
      track: 'tesuji',
      stage: 2,
      what: 'Drop a pawn just outside the camp, so it promotes next move.',
      steps: [
        'Find an empty square one step before the last three rows.',
        'Check that nothing can simply take the pawn.',
        'Drop it. Next move it becomes a tokin.'
      ],
      wrong: [['The pawn gets taken', 'Drop it where a friend watches the square.']],
      needs: { 'striking-pawn': 'own', promotion: 'own' },
      levels: [['order', 'Step 2']],
      read: ['gym', 'tesujiwiki'],
      tutorial: read(1629, '歩兵の手筋と使い方'),
      practice: tesuji
    },
    {
      id: 'splitting-silver',
      name: 'Splitting silver',
      ja: '割り打ちの銀',
      track: 'tesuji',
      stage: 2,
      what: 'Drop a silver behind a gold and a rook on the same row.',
      steps: [
        'Look for two pieces on one row with one square between them.',
        'Drop the silver on the row behind, in the gap.',
        'It hits both diagonally.'
      ],
      wrong: [['The silver gets caught', 'Look first at who covers that square.']],
      needs: { fork: 'own' },
      levels: [['order', 'Step 2']],
      read: ['gym', 'tesujiwiki'],
      tutorial: read(1313, '銀将の手筋と使い方、割打ちの銀に腹銀'),
      practice: tesuji
    },
    {
      id: 'knight-fork',
      name: 'Knight fork',
      ja: 'ふんどしの桂',
      track: 'tesuji',
      stage: 2,
      what: 'One knight hits two pieces that stand side by side with a gap.',
      steps: [
        'Look for two pieces on one row, one square apart.',
        'Drop or jump the knight two rows below the gap.',
        'Take the bigger one.'
      ],
      wrong: [
        ['A pawn takes the knight', 'Its weak spot is its head. Check the file in front of it.']
      ],
      needs: { fork: 'own' },
      levels: [['order', 'Step 2']],
      read: ['gym', 'tesujiwiki'],
      tutorial: read(1331, '桂馬の手筋と使い方'),
      practice: tesuji
    },
    {
      id: 'skewer',
      name: 'Lance skewer',
      ja: '田楽刺し',
      track: 'tesuji',
      stage: 2,
      what: 'Drop a lance below two pieces standing in a line.',
      steps: [
        'Look up each file for two pieces above one another.',
        'Drop the lance from below, with nothing in between.',
        'Whatever moves, you take the other.'
      ],
      wrong: [['A pawn blocks it', 'Look at whether they can drop a pawn on that file.']],
      needs: { fork: 'own' },
      levels: [['order', 'Step 2']],
      read: ['gym', 'tesujiwiki'],
      tutorial: read(1486, '香車の手筋と使い方'),
      practice: tesuji
    },
    {
      id: 'bottom-pawn',
      name: 'Bottom pawn',
      ja: '底歩',
      track: 'tesuji',
      stage: 3,
      what: 'A pawn on your last row, right under a gold. Harder than rock.',
      steps: [
        'A rook or dragon attacks along your back row.',
        'Find the file where you have no pawn yet.',
        'Drop the pawn right under the gold.'
      ],
      wrong: [['It is an illegal move', 'Check the file for another pawn of yours.']],
      needs: { 'dangling-pawn': 'own', fouls: 'own' },
      levels: [['ranks', '5級 to 1級, tesuji']],
      read: ['gym', 'tesujiwiki'],
      tutorial: read(1629, '歩兵の手筋と使い方'),
      practice: tesuji
    },
    {
      id: 'joined-pawns',
      name: 'Three pawns in hand',
      ja: '継ぎ歩と垂れ歩',
      track: 'tesuji',
      stage: 3,
      what: 'Three pawns in hand make an attack against the rook’s file.',
      steps: [
        'Offer one pawn and let them take.',
        'Drop the next one right in front of it: 継ぎ歩.',
        'Drop the last one to wait outside the camp: 垂れ歩.'
      ],
      wrong: [['You run out of pawns', 'Count to three before you start.']],
      needs: { 'dangling-pawn': 'tutorial', 'striking-pawn': 'own' },
      levels: [['ranks', '5級 to 1級, tesuji']],
      read: ['gym'],
      tutorial: read(8322, '三歩持ったら継ぎ歩に垂れ歩'),
      practice: tesuji
    },
    {
      id: 'belly-silver',
      name: 'Belly silver',
      ja: '腹銀',
      track: 'tesuji',
      stage: 3,
      what: 'Drop a silver beside the king. It closes the exits, mate comes next.',
      steps: [
        'Do not check yet.',
        'Put the silver right next to the king, on its side.',
        'Finish with a gold from the front or behind.'
      ],
      wrong: [
        [
          'The king takes the silver',
          'It needs a protector, or the king must be unable to reach it.'
        ]
      ],
      needs: { 'splitting-silver': 'own', tsumero: 'own' },
      levels: [['ranks', '5級 to 1級, tesuji']],
      read: ['gym'],
      tutorial: read(1313, '銀将の手筋と使い方、割打ちの銀に腹銀'),
      practice: tesuji
    },
    {
      id: 'reserve-knight',
      name: 'Waiting knight',
      ja: '控えの桂',
      track: 'tesuji',
      stage: 3,
      what: 'Drop the knight one jump away from the good square.',
      steps: [
        'Find the square where a knight would hurt.',
        'If you cannot drop there, drop one jump earlier.',
        'Next move it lands with support or with a fork.'
      ],
      wrong: [['A pawn attacks it first', 'Make sure the square in front of the knight is safe.']],
      needs: { 'knight-fork': 'own' },
      levels: [['ranks', '5級 to 1級, tesuji']],
      read: ['gym', 'tesujiwiki'],
      tutorial: read(1331, '桂馬の手筋と使い方'),
      practice: tesuji
    },
    {
      id: 'cross-rook',
      name: 'Cross rook',
      ja: '十字飛車',
      track: 'tesuji',
      stage: 3,
      what: 'The rook attacks up and sideways at the same moment.',
      steps: [
        'Trade the pawn in front of your rook.',
        'Look for a loose piece on the row and one on the file.',
        'Put the rook where both roads cross.'
      ],
      wrong: [['One target is protected', 'It only works when both would really be lost.']],
      needs: { fork: 'own' },
      levels: [['ranks', '5級 to 1級, tesuji']],
      read: ['gym', 'tesujiwiki'],
      tutorial: read(1541, '飛車の手筋と使い方'),
      practice: tesuji
    },
    {
      id: 'pin',
      name: 'Pin',
      ja: '角でしばる',
      track: 'tesuji',
      stage: 3,
      what: 'A piece in front of its king cannot leave the bishop’s line.',
      steps: [
        'Line up your bishop with an enemy piece and the king behind it.',
        'Attack the stuck piece with a pawn.',
        'Remember: a pinned piece protects nothing.'
      ],
      wrong: [
        [
          'They block with something cheap',
          'Pin from a distance only if you can add a second attacker.'
        ]
      ],
      needs: { skewer: 'own' },
      levels: [['ranks', '5級 to 1級, tesuji']],
      read: ['gym'],
      tutorial: read(1586, '角行の手筋と使い方'),
      practice: tesuji
    },
    {
      id: 'dragon-gap',
      name: 'Dragon, one gap away',
      ja: '一間竜',
      track: 'tesuji',
      stage: 4,
      what: 'A dragon checks with exactly one square between it and the king.',
      steps: [
        'Leave one empty square and give check on the line.',
        'Whatever blocks in the gap is stuck there.',
        'Drop a gold or silver beside the king to finish.'
      ],
      wrong: [
        [
          'You check from right next to it',
          'One gap also covers the squares diagonal to the dragon.'
        ]
      ],
      needs: { pin: 'own', 'mate-in-three': 'own' },
      levels: [],
      read: ['gym', 'tesujiwiki'],
      tutorial: read(1541, '飛車の手筋と使い方'),
      practice: tesuji
    },

    {
      id: 'boat',
      name: 'Boat castle',
      ja: '舟囲い',
      track: 'castle',
      stage: 1,
      what: 'Three moves and your king is out of the way. Quick, a little thin.',
      steps: [
        'King up and to the left, away from the rook.',
        'One more step left.',
        'Right gold up one, next to the other pieces.'
      ],
      wrong: [
        ['The square above the king is hit', 'Answer early when a pawn or knight comes near it.']
      ],
      needs: { fouls: 'own' },
      levels: [],
      read: ['gym'],
      tutorial: read(6068, '将棋初心者向けのオススメの囲い')
    },
    {
      id: 'mino',
      name: 'Mino castle',
      ja: '美濃囲い',
      track: 'castle',
      stage: 2,
      what: 'The house for players whose rook goes left. Strong against side attacks.',
      steps: [
        'Rook to the left first.',
        'King three steps right, to 2h.',
        'Silver up to 3h.',
        'Left gold to 5h. The gold on 4i never moves.'
      ],
      wrong: [
        ['Mate from the edge', 'Push the edge pawn once, so the king can breathe.'],
        ['A knight on the king’s diagonal', 'Watch the pawn on 3g. It is the sore spot.']
      ],
      needs: { boat: 'own' },
      levels: [['ranks', '10級 to 5級, one castle']],
      read: ['gym'],
      tutorial: read(5985, '美濃囲いの種類、発展形一覧')
    },
    {
      id: 'yagura',
      name: 'Yagura castle',
      ja: '矢倉',
      track: 'castle',
      stage: 2,
      what: 'A wall of golds and silver in front of the king, when both rooks stay home.',
      steps: [
        'Left silver to 7g.',
        'Golds to 7h and 6g.',
        'Move the bishop out of the way.',
        'King into 8h.'
      ],
      wrong: [
        [
          'It falls from the side or the edge',
          'Strong in front only. Count the moves before you open those files.'
        ]
      ],
      needs: { boat: 'own' },
      levels: [['ranks', '10級 to 5級, one castle']],
      read: ['gym'],
      tutorial: read(5958, '矢倉囲いの種類、発展形一覧')
    },
    {
      id: 'left-mino',
      name: 'Left Mino',
      ja: '左美濃',
      track: 'castle',
      stage: 3,
      what: 'A Mino on the left, for a rook that stays on the right.',
      steps: [
        'King two left, right gold up.',
        'Bishop up one.',
        'King takes the bishop’s old square.',
        'Silver beside the king.'
      ],
      wrong: [
        [
          'The bishop’s head is attacked',
          'That is the weak spot. Grow into a Silver Crown to cover it.'
        ]
      ],
      needs: { mino: 'own', boat: 'own' },
      levels: [],
      read: ['gym'],
      tutorial: read(6007, '左美濃の種類、発展形一覧')
    },
    {
      id: 'silver-crown',
      name: 'High Mino and Silver Crown',
      ja: '高美濃・銀冠',
      track: 'castle',
      stage: 3,
      what: 'Two upgrades of the Mino that also hold against attacks from above.',
      steps: [
        'High Mino: raise the left gold one row.',
        'Silver Crown: bring the silver above the king.',
        'Move the gold next to the king when you have time.'
      ],
      wrong: [
        [
          'Caught halfway',
          'While the silver moves, the castle is open. Do it when nothing is happening.'
        ]
      ],
      needs: { mino: 'own' },
      levels: [],
      read: ['gym'],
      tutorial: read(5985, '美濃囲いの種類、発展形一覧')
    },
    {
      id: 'anaguma',
      name: 'Anaguma',
      ja: '穴熊',
      track: 'castle',
      stage: 3,
      what: 'The king in the corner with a silver as the lid. Far away from everything.',
      steps: [
        'Lance up one.',
        'King into the corner behind it.',
        'Close the lid with the silver.',
        'Bring the golds close.'
      ],
      wrong: [
        ['They attack before the lid is shut', 'Close it before you start a fight.'],
        [
          'A knight mates you',
          'A king in the corner has nowhere to run. Watch its shoulder and the edge.'
        ]
      ],
      needs: { mino: 'own', yagura: 'own' },
      levels: [],
      read: ['gym'],
      tutorial: read(6021, '穴熊囲いの種類、発展形一覧')
    },
    {
      id: 'break-mino',
      name: 'Break a Mino',
      ja: '美濃崩し',
      track: 'castle',
      stage: 4,
      what: 'Attack the king’s diagonal, called the kobin.',
      steps: [
        'Get your bishop on the line to the king.',
        'Drop a knight with check. The pawn may not take it.',
        'Drop a gold where the king ran.'
      ],
      wrong: [['The pawn takes the knight', 'Then your bishop was not on the king’s line.']],
      needs: { 'silver-crown': 'own', yose: 'own', pin: 'own' },
      levels: [],
      read: ['gym'],
      tutorial: read(2615, '美濃囲い崩しの手筋② コビン攻め')
    },
    {
      id: 'break-anaguma',
      name: 'Break an Anaguma',
      ja: '穴熊崩し',
      track: 'castle',
      stage: 4,
      what: 'Go for the file next to the corner, with pawns, lance and knight.',
      steps: [
        'Collect pieces on the second file.',
        'Offer a pawn, then strike with the next one.',
        'Take the gold or silver that answers.',
        'Keep the dragon there. Do not run.'
      ],
      wrong: [
        ['Your attack stops', 'Leave it only one way to defend, and always threaten something.']
      ],
      needs: { anaguma: 'own', yose: 'own', 'joined-pawns': 'own' },
      levels: [],
      read: ['gym'],
      tutorial: read(3014, '穴熊崩しの手筋')
    },
    {
      id: 'edge-attack',
      name: 'Edge attack',
      ja: '端攻め',
      track: 'castle',
      stage: 4,
      what: 'Open the edge, where every castle has the fewest guards.',
      steps: [
        'Point lance, knight and bishop at the edge first.',
        'Push the edge pawn and give it up.',
        'Drop a pawn to pull the lance forward, then break in.'
      ],
      wrong: [['You open your own edge', 'Count what they can drop there in return.']],
      needs: { 'joined-pawns': 'own', anaguma: 'own' },
      levels: [],
      read: ['gym'],
      tutorial: {
        url: 'https://ja.wikipedia.org/wiki/%E7%AB%AF%E6%94%BB%E3%82%81',
        by: 'Wikipedia',
        title: '端攻め',
        lang: 'ja'
      }
    },

    {
      id: 'first-moves',
      name: 'The first ten moves',
      ja: '序盤の基本',
      track: 'opening',
      stage: 1,
      what: 'Three jobs: wake rook and bishop, protect what is attacked, move the king.',
      steps: [
        'Open the bishop’s line.',
        'Push the pawn in front of the rook, or swing the rook left.',
        'Bring up a silver.',
        'Take the king away from the rook.'
      ],
      wrong: [
        ['Your bishop is taken for free', 'When the line is open, keep the bishop protected.']
      ],
      needs: { fouls: 'own' },
      levels: [['ranks', '15級 to 10級']],
      read: ['gym'],
      tutorial: read(3156, '序盤の指し方とその意味'),
      practice: gym('openings', 'Openings')
    },
    {
      id: 'climbing-silver',
      name: 'Climbing Silver',
      ja: '棒銀',
      track: 'opening',
      stage: 2,
      what: 'Walk a silver straight up in front of the rook and break through.',
      steps: [
        'Push the rook’s pawn.',
        'Bring the right silver up behind it.',
        'Aim rook and silver at one square.',
        'Go in when you have more attackers than they have guards.'
      ],
      wrong: [['The door is shut', 'Take the next file, or bring one more attacker.']],
      needs: { 'first-moves': 'own' },
      levels: [
        ['ranks', '10級 to 5級, one strategy'],
        ['order', 'Step 4']
      ],
      read: ['gym'],
      tutorial: read(2676, '棒銀戦法の基本と定跡まとめ'),
      practice: gym('openings/bougin', 'Climbing Silver')
    },
    {
      id: 'fourth-file-rook',
      name: 'Fourth File Rook',
      ja: '四間飛車',
      track: 'opening',
      stage: 2,
      what: 'Rook to the fourth file from the left, king into a Mino on the right.',
      steps: [
        'Open the bishop’s line, then close it with the next pawn.',
        'Rook to 6h.',
        'Build the Mino.',
        'Wait for their attack and trade pieces.'
      ],
      wrong: [['Their rook pawn breaks in', 'Bishop to 7g before it arrives.']],
      needs: { 'first-moves': 'own', mino: 'own' },
      levels: [
        ['ranks', '10級 to 5級, one strategy'],
        ['order', 'Step 4']
      ],
      read: ['gym'],
      tutorial: read(2426, '四間飛車の基本の駒組みと序盤の指し方'),
      practice: gym('openings/shikenbisha', 'Fourth File Rook')
    },
    {
      id: 'central-rook',
      name: 'Central Rook',
      ja: '中飛車',
      track: 'opening',
      stage: 3,
      what: 'Rook to the middle file and fight there, with the bishop’s line open.',
      steps: [
        'Push the middle pawn.',
        'Rook behind it.',
        'King to the right, then attack the centre.'
      ],
      wrong: [
        [
          'A bishop drops into your camp',
          'After a bishop trade, look at which squares you left open.'
        ]
      ],
      needs: { 'fourth-file-rook': 'own' },
      levels: [],
      read: ['gym'],
      tutorial: read(5040, 'ゴキゲン中飛車の基本、最初の駒組み'),
      practice: gym('openings/nakabisha', 'Central Rook')
    },
    {
      id: 'bishop-exchange',
      name: 'Bishop Exchange',
      ja: '角換わり',
      track: 'opening',
      stage: 3,
      what: 'Trade bishops early and play with one in hand.',
      steps: [
        'Trade the bishops on 7g and take back with the silver.',
        'Build a shape without holes.',
        'Watch for holes in their camp and drop your bishop there.'
      ],
      wrong: [
        [
          'Their bishop hits two pieces',
          'Before each move, look for the drop squares in your own camp.'
        ]
      ],
      needs: { 'climbing-silver': 'own', yagura: 'own' },
      levels: [],
      read: ['gym'],
      tutorial: read(2865, '角換わりの出だしと基本の駒組み'),
      practice: gym('openings/kakugawari', 'Bishop Exchange')
    },
    {
      id: 'reclining-silver',
      name: 'Reclining Silver',
      ja: '腰掛け銀',
      track: 'opening',
      stage: 4,
      what: 'The silver sits in front of the centre pawn. The classic line is the Kimura joseki.',
      steps: [
        'From the Bishop Exchange, bring the silver to 5f.',
        'Castle fully first.',
        'Give up pawns in order to open a road for the knight.'
      ],
      wrong: [
        ['You know the moves, not the reasons', 'For each pawn you give up, say what it opens.']
      ],
      needs: { 'bishop-exchange': 'tutorial' },
      levels: [['ranks', '初段 to 三段, joseki']],
      read: ['gym'],
      tutorial: read(6677, '角換わり腰掛け銀 木村定跡'),
      practice: gym('openings/kakugawari', 'Bishop Exchange')
    },
    {
      id: 'side-pawn',
      name: 'Side Pawn Capture',
      ja: '横歩取り',
      track: 'opening',
      stage: 4,
      what: 'The rook steps aside and takes a loose pawn. Sharp from the first move.',
      steps: [
        'Trade the rook’s pawn.',
        'Take the pawn on 3d.',
        'Bring the rook home safely before you attack.'
      ],
      wrong: [['Your rook gets trapped', 'You won a pawn and lost time. Go home first.']],
      needs: { 'bishop-exchange': 'own' },
      levels: [['ranks', '初段 to 三段, joseki']],
      read: ['gym'],
      tutorial: read(3783, '横歩取りの基本、最初の駒組み'),
      practice: gym('openings/yokofudori', 'Side Pawn Capture')
    },
    {
      id: 'double-wing',
      name: 'Double Wing Attack',
      ja: '相掛かり',
      track: 'opening',
      stage: 4,
      what: 'Both sides push the pawn in front of the rook and attack head on.',
      steps: [
        'Push the rook’s pawn at once.',
        'Protect the bishop’s head with the left gold.',
        'Then trade the pawn and choose where the rook rests.'
      ],
      wrong: [['You trade before the gold is up', 'Gold to 7h first, then the pawn.']],
      needs: { 'climbing-silver': 'own' },
      levels: [['ranks', '初段 to 三段, joseki']],
      read: ['gym'],
      tutorial: read(5873, '相掛かりの基本、最初の駒組み'),
      practice: gym('openings/aigakari', 'Double Wing Attack')
    },

    {
      id: 'piece-values',
      name: 'What pieces are worth',
      ja: '駒の価値',
      track: 'think',
      stage: 1,
      what: 'Win more than you give. Free pieces come first.',
      steps: [
        'Before you take, look for the protector.',
        'Rook and bishop first, then gold and silver, then knight and lance, then pawns.',
        'Compare what you give with what you get.'
      ],
      wrong: [['You trade a big piece for a small one', 'Count to the end of the exchange.']],
      needs: { fouls: 'own' },
      levels: [['ranks', '15級 to 10級']],
      read: ['gym'],
      tutorial: read(1512, '駒の価値と特徴、強さや使い方')
    },
    {
      id: 'count',
      name: 'Count attackers',
      ja: '数の攻め',
      track: 'think',
      stage: 1,
      what: 'More attackers than defenders on one square, and you break through.',
      steps: [
        'Pick the square where pieces meet.',
        'Count yours, count theirs.',
        'One short? Bring a friend first.',
        'Capture with the cheapest piece.'
      ],
      wrong: [['You attack with two pieces', 'Call a third, then go.']],
      needs: { 'piece-values': 'own' },
      levels: [['ranks', '15級 to 10級']],
      read: ['gym'],
      tutorial: read(3271, '攻め方と受け方の基本のキ')
    },
    {
      id: 'three-questions',
      name: 'Before every move',
      ja: '指し手の決め方',
      track: 'think',
      stage: 2,
      what: 'Is my king in danger? Is something free? Which piece is asleep?',
      steps: [
        'Look at what their last move attacks and opens.',
        'Mate first, then safety, then free pieces.',
        'Nothing there? Wake up the piece that does the least.'
      ],
      wrong: [['You overlook a threat', 'Ask what their move wants before you think about yours.']],
      needs: { count: 'own', 'mate-in-one': 'own' },
      levels: [],
      read: ['gym'],
      tutorial: read(2911, '指し方の基本方針')
    },
    {
      id: 'review',
      name: 'Review your games',
      ja: '振り返り',
      track: 'think',
      stage: 2,
      what: 'Lost games teach the most. Find the one move that turned it.',
      steps: [
        'Play it again and stop where it felt wrong.',
        'Ask the engine only after your own guess.',
        'Keep one lesson per game.'
      ],
      wrong: [
        ['You just start the next game', 'Playing alone rarely helps. Look back right away.']
      ],
      needs: { 'three-questions': 'own' },
      levels: [['order', 'Step 5']],
      tutorial: {
        url: 'https://shogistudy.com/shogi-beginner-study-order/',
        by: 'shogistudy.com',
        title: '初段までのおすすめ勉強順',
        lang: 'ja'
      },
      practice: gym('analyze', 'Analyze a game')
    },
    {
      id: 'four-factors',
      name: 'Who is winning?',
      ja: '形勢判断',
      track: 'think',
      stage: 3,
      what: 'Four looks: pieces won, king safety, active pieces, whose turn.',
      steps: [
        'Compare the pieces won and lost.',
        'Compare the guards round both kings.',
        'Count the pieces that take part.',
        'The side to move gets a plus.'
      ],
      wrong: [
        ['Only material counts for you', 'In the endgame, speed and king safety matter more.']
      ],
      needs: { 'three-questions': 'own', boat: 'own' },
      levels: [],
      read: ['gym'],
      tutorial: {
        url: 'https://bookplus.nikkei.com/atcl/column/031000478/031000001/',
        by: '日経BOOKプラス',
        title: '形勢判断',
        lang: 'ja'
      }
    },
    {
      id: 'race',
      name: 'Who is faster?',
      ja: '速度計算',
      track: 'think',
      stage: 4,
      what: 'Count how many moves both kings are from mate, then attack or defend.',
      steps: [
        'Count your moves to mate, then theirs.',
        'Equal count: the player to move wins.',
        'Behind by one: defend, best with check.'
      ],
      wrong: [
        ['You defend when you were faster', 'Look for a mate with checks only before you defend.']
      ],
      needs: { 'four-factors': 'own', hisshi: 'own' },
      levels: [],
      read: ['gym'],
      tutorial: read(3239, '初心者のための終盤の考え方')
    },
    {
      id: 'entering-king',
      name: 'Entering king',
      ja: '入玉',
      track: 'think',
      stage: 5,
      what: 'Run your king into their camp, where it is very hard to mate.',
      steps: [
        'Send tokins ahead, then the king.',
        'Run forward. Most pieces are weak backwards.',
        'Know the counting rules when both kings get in.'
      ],
      wrong: [['You run too late', 'Go before the check comes, while the road is open.']],
      needs: { race: 'own' },
      levels: [],
      read: ['gym'],
      tutorial: {
        url: 'https://ja.wikipedia.org/wiki/%E5%85%A5%E7%8E%89',
        by: 'Wikipedia',
        title: '入玉',
        lang: 'ja'
      }
    },
    {
      id: 'own-repertoire',
      name: 'Know your joseki',
      ja: '定跡を一通り',
      track: 'opening',
      stage: 5,
      what: 'One answer for every opening you meet, from your own games.',
      steps: [
        'List the openings you lose to.',
        'Learn one line against each, with the reason for every move.',
        'Update it after each game.'
      ],
      wrong: [['You memorise and forget', 'Tie each move to what it stops or threatens.']],
      needs: { 'reclining-silver': 'own', 'side-pawn': 'own', review: 'own' },
      levels: [['ranks', '初段 to 三段 already know the main joseki']],
      tutorial: {
        url: 'https://shogistudy.com/shogi-beginner-study-order/',
        by: 'shogistudy.com',
        title: '初段までのおすすめ勉強順',
        lang: 'ja'
      },
      practice: gym('openings', 'Openings')
    }
  ]
};
