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
    notationrules: {
      title: 'Japan Shogi Association: 棋譜の表記方法, how moves are written',
      url: 'https://www.shogi.or.jp/faq/kihuhyouki/'
    },
    handicaps: {
      title: 'Japan Shogi Association: rule questions, with the table of handicaps',
      url: 'https://www.shogi.or.jp/faq/rules/'
    },
    handicapwiki: {
      title: 'Wikipedia: 将棋の手合割',
      url: 'https://ja.wikipedia.org/wiki/%E5%B0%86%E6%A3%8B%E3%81%AE%E6%89%8B%E5%90%88%E5%89%B2'
    },
    sixoff: {
      title: 'ゼロから始める将棋研究所: 6枚落ち定跡',
      url: 'https://shogi-joutatsu.com/archives/4779'
    },
    rangingbase: {
      title: 'ゼロから始める将棋研究所: 対振り飛車の基本、最初の駒組み',
      url: 'https://shogi-joutatsu.com/archives/7238'
    },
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
    jsa: {
      title: 'Japan Shogi Association: 対局規則, the official rules',
      url: 'https://www.shogi.or.jp/match/taikyoku_rules/'
    },
    haragin: {
      title: '将棋講座ドットコム: 腹銀',
      url: 'https://xn--pet04dr1n5x9a.com/%E6%89%8B%E7%AD%8B/%E8%85%B9%E9%8A%80.html'
    },
    minocastle: {
      title: 'Wikipedia: 美濃囲い',
      url: 'https://ja.wikipedia.org/wiki/%E7%BE%8E%E6%BF%83%E5%9B%B2%E3%81%84'
    },
    boatcastle: {
      title: 'Wikipedia: 舟囲い',
      url: 'https://ja.wikipedia.org/wiki/%E8%88%9F%E5%9B%B2%E3%81%84'
    },
    yaguracastle: {
      title: 'Wikipedia: 矢倉囲い',
      url: 'https://ja.wikipedia.org/wiki/%E7%9F%A2%E5%80%89%E5%9B%B2%E3%81%84'
    },
    anagumacastle: {
      title: 'Wikipedia: 穴熊囲い',
      url: 'https://ja.wikipedia.org/wiki/%E7%A9%B4%E7%86%8A%E5%9B%B2%E3%81%84'
    },
    sidepawn: {
      title: 'Wikipedia: 横歩取り',
      url: 'https://ja.wikipedia.org/wiki/%E6%A8%AA%E6%AD%A9%E5%8F%96%E3%82%8A'
    },
    exchange: {
      title: 'Wikipedia: 角換わり',
      url: 'https://ja.wikipedia.org/wiki/%E8%A7%92%E6%8F%9B%E3%82%8F%E3%82%8A'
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
        'Pawn: one step ahead. Lance: straight ahead as far as it likes.',
        'Knight: two rows up and one to the side. Only the knight jumps over pieces.',
        'Gold: one step ahead, diagonally ahead, sideways or straight back.',
        'Silver: one step ahead or on any of the four diagonals.',
        'Bishop slides on diagonals, rook on lines, the king steps one square anywhere.'
      ],
      wrong: [
        [
          'Mixing up gold and silver',
          'The silver steps diagonally back, never sideways. The gold does the opposite.'
        ]
      ],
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
        'The rook keeps its moves and gains one step diagonally.',
        'The bishop keeps its moves and gains one step straight or sideways.',
        'Pawn, lance, knight and silver now move like a gold. King and gold never promote.',
        'You may decline, unless the piece could never move again. A silver often stays a silver.'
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
        'To give mate, find the check that leaves none of the three.',
        'A piece right next to the king needs a protector, or the king takes it.'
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
        'Never give mate by dropping a pawn (打ち歩詰め). Pushing one is fine.',
        'Never repeat a position four times by checking every move. The checking side loses.'
      ],
      wrong: [['Two pawns on a file', 'Look along the whole file before you drop a pawn.']],
      needs: { checkmate: 'gym' },
      levels: [['ranks', '15級 to 10級']],
      read: ['gym', 'jsa'],
      tutorial: read(813, '禁じ手って？将棋の反則負けの一覧')
    },
    {
      id: 'notation',
      name: 'Squares and game records',
      ja: '棋譜の読み方',
      track: 'rules',
      stage: 0,
      what: 'Every square has a name of two signs: its file and its row. The sheets here use it too.',
      steps: [
        'Files run from 1 to 9. File 1 is at the right hand of the player who starts.',
        'Rows run from the far side to that player: 一 to 九 in Japanese, a to i here. So 7六 is 7f.',
        'Read ▲7六歩 in order: the player who starts, square 7f, pawn. △ is the other player.',
        '同 means the square of the move before: a piece takes there.',
        'Could two golds go there? 右, 左 and 直 name the piece, 上, 寄 and 引 its way: up, sideways, back.',
        '打 is a drop, 成 a promotion, 不成 a move that could promote and does not.'
      ],
      wrong: [
        [
          'Your squares are the wrong way round',
          'Count from the right of the player who starts. That player’s bishop begins on 8h, the rook on 2h.'
        ],
        [
          'You turn the numbers round for the other player',
          'The board keeps its names. Both players use the same ones.'
        ]
      ],
      needs: { moves: 'own', drops: 'own', promotion: 'own' },
      levels: [],
      read: ['gym'],
      tutorial: {
        url: 'https://www.shogi.or.jp/faq/kihuhyouki/',
        by: '日本将棋連盟',
        title: '棋譜の表記方法',
        lang: 'ja'
      }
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
        'Push the king back to its last row.',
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
      what: 'A quiet move that says: ignore this and you get mated.',
      steps: [
        'Do not check. Bring a piece close first.',
        'Make sure you could really mate from there if they do nothing.',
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
        'Give a piece on a square two defenders cover. Whoever takes lets go of something.',
        'Give a piece to pull the king down to its last row.',
        'Drop rook and bishop from a distance, so there is room to promote with check.',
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
      tutorial: read(2418, '詰将棋の効果とは？読みの力を鍛える勉強法'),
      practice: tsume
    },
    {
      id: 'counter-tsumero',
      name: 'Defend with a threat',
      ja: '詰めろ逃れの詰めろ',
      track: 'mate',
      stage: 5,
      what: 'One move that stops the mate against you and threatens mate against them.',
      steps: [
        'Name their threat: which move mates you, and which piece do they need for it?',
        'Try a rook or bishop drop whose line covers your king and points into their camp.',
        'Or take the piece that they need for the mate and use it yourself.',
        'Or bring an attacker closer so that it opens a way out for your king.',
        'Check both sides: you are no longer mated, and you mate if they do nothing.'
      ],
      wrong: [
        [
          'You only defend',
          'They renew the threat, and you are a move behind. Look for the move that does both.'
        ],
        [
          'Your threat is none',
          'Read the mate to its end before you trust it. If it is not there, they simply mate you.'
        ]
      ],
      needs: { 'long-mate': 'own', race: 'own' },
      levels: [],
      tutorial: {
        url: 'https://xn--pet04dr1n5x9a.com/%E5%B0%86%E6%A3%8B%E7%94%A8%E8%AA%9E/%E8%A9%B0%E3%82%81%E3%82%8D%E9%80%83%E3%82%8C%E3%81%AE%E8%A9%B0%E3%82%81%E3%82%8D.html',
        by: '将棋講座ドットコム',
        title: '詰めろ逃れの詰めろ',
        lang: 'ja'
      }
    },

    {
      id: 'fork',
      name: 'Fork',
      ja: '両取り',
      track: 'tesuji',
      stage: 1,
      what: 'One piece attacks two. They can save only one.',
      steps: [
        'Look for two enemy pieces that one of yours could hit from a single square.',
        'Find the square that hits both.',
        'Check that your piece cannot be taken there.',
        'Best targets: king and rook, or two pieces without a protector.'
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
        'If it takes, the target it guarded is free. If it stays, take it.'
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
      what: 'Drop a pawn that attacks nothing yet, but promotes next move.',
      steps: [
        'Find an empty square one step before the last three rows. Inside them works too.',
        'Check that nothing can simply take the pawn.',
        'Drop it. Next move it becomes a tokin.'
      ],
      wrong: [
        ['The pawn gets taken', 'Drop it where nothing reaches it, or where a friend protects it.']
      ],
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
      what: 'Drop a silver behind two pieces on one row, usually a gold and a rook.',
      steps: [
        'Look for two pieces on one row with one square between them.',
        'Drop the silver on the row behind, in the gap.',
        'It hits both diagonally backwards, where gold and rook cannot take it.'
      ],
      wrong: [
        [
          'The rook runs and the silver gets taken',
          'Take the gold first. Silver for gold still gains, and their castle is torn open.'
        ],
        ['The silver gets caught', 'Look first at who covers that square.']
      ],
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
      what: 'One knight hits two pieces on the same row with one square between them.',
      steps: [
        'Look for two pieces on one row, one square apart.',
        'Drop or jump the knight two rows below the gap.',
        'Take the bigger one.'
      ],
      wrong: [
        [
          'A pawn takes the knight',
          'Its weak spot is its head. Check the square right in front of it.'
        ]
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
        'The front one must not be able to take straight ahead: a bishop or a knight is ideal.',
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
      what: 'Three pawns in hand open the file in front of your rook.',
      steps: [
        'Your rook is on 2h and the file is free of your pawns. Drop a pawn on 2d. Their pawn takes.',
        'Drop the second on 2e, right in front of it: 継ぎ歩. It takes again.',
        'Drop the third on 2d, behind their pawn: 垂れ歩.',
        'Next come rook takes 2e and a tokin on 2c.'
      ],
      wrong: [
        ['You run out of pawns', 'Count to three before you start.'],
        [
          'You drop the third pawn on 2c',
          'The bishop steps away and the attack is over. 2d is the square.'
        ]
      ],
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
      what: 'Drop a silver right beside the king. No check, but it shuts the exits.',
      steps: [
        'Do not check yet. A check would let the king run upwards.',
        'Put the silver right next to the king, on the same row.',
        'Look for two mates at once, from above and from below. They can stop only one.'
      ],
      wrong: [
        ['The king takes the silver', 'It needs a protector: the king stands right next to it.']
      ],
      needs: { 'splitting-silver': 'own', tsumero: 'own' },
      levels: [['ranks', '5級 to 1級, tesuji']],
      read: ['haragin'],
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
      id: 'early-escape',
      name: 'Move the king in time',
      ja: '玉の早逃げ',
      track: 'tesuji',
      stage: 3,
      what: 'Step out of the net before the first check. The proverb says that it gains eight moves.',
      steps: [
        'Ask before every attack of your own: how would they close in on my king?',
        'Find your last way out. They will shut it before they give check.',
        'Go there now, or away from their nearest gold, while no check forces you.',
        'Before you trade rooks, leave the back row: from 7i step up to 8h.',
        'After the step, count again who mates first.'
      ],
      wrong: [
        [
          'You wait for the check',
          'Then they win a piece or shut the last exit with every check. Move one turn earlier.'
        ],
        [
          'The king runs into their pieces',
          'Step away from their strongest attacker, towards your own golds.'
        ]
      ],
      needs: { tsumero: 'own', yose: 'own' },
      levels: [],
      tutorial: {
        url: 'https://xn--pet04dr1n5x9a.com/%E6%89%8B%E7%AD%8B/%E6%97%A9%E9%80%83%E3%81%92.html',
        by: '将棋講座ドットコム',
        title: '早逃げ',
        lang: 'ja'
      }
    },
    {
      id: 'pin',
      name: 'Pin',
      ja: 'ピン',
      track: 'tesuji',
      stage: 3,
      what: 'A piece in front of its king cannot leave the bishop’s line.',
      steps: [
        'Line up your bishop with an enemy piece and the king behind it.',
        'Attack the stuck piece with a pawn. It cannot take the pawn off the line.',
        'Remember: a pinned piece cannot take back anywhere off the line.'
      ],
      wrong: [
        [
          'The king steps off the line',
          'Then the pin is gone. Pin only when you can attack the stuck piece next.'
        ]
      ],
      needs: { skewer: 'own' },
      levels: [['ranks', '5級 to 1級, tesuji']],
      read: ['gym'],
      tutorial: {
        url: 'https://note.com/anaakeki/n/n829ac18b1b3e',
        by: 'あなあき',
        title: '１手詰の解き方 ③: ピン',
        lang: 'ja'
      },
      practice: tesuji
    },
    {
      id: 'dragon-gap',
      name: 'Dragon, one gap away',
      ja: '一間龍',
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
          'Unprotected there, it gets taken. From one gap away it also covers a square next to the king.'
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
        'King diagonally up to 6h, away from your own rook.',
        'King one more step left, to 7h.',
        'Right gold diagonally up to 5h.'
      ],
      wrong: [
        ['The square above the king is hit', 'Answer early when a pawn or knight comes near it.']
      ],
      needs: { fouls: 'own' },
      levels: [],
      read: ['gym', 'boatcastle'],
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
        'King over 4h and 3h to 2h.',
        'Silver up to 3h.',
        'Left gold to 5h. The gold on 4i stays home.'
      ],
      wrong: [
        ['Mate from the edge', 'Push the edge pawn once, so the king can breathe.'],
        [
          'A knight dropped on 3f gives check',
          'A bishop on the king’s diagonal pins the pawn on 3g, so it cannot take. Guard that line.'
        ]
      ],
      needs: { boat: 'own' },
      levels: [['ranks', '10級 to 5級, one castle']],
      read: ['gym', 'minocastle'],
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
        'Pawn to 7f. Left silver over 6h to 7g.',
        'Left gold to 7h.',
        'Pawn to 6f. Right gold over 5h to 6g.',
        'Bishop out of the way, over 7i to 6h.',
        'King by 6i and 7i to 8h.'
      ],
      wrong: [
        [
          'It falls from the side or the edge',
          'Strong in front only. Before you open those files, count the moves your attack needs and the moves theirs needs.'
        ]
      ],
      needs: { boat: 'own' },
      levels: [['ranks', '10級 to 5級, one castle']],
      read: ['gym', 'yaguracastle'],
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
        'Build the Boat first: king to 7h, right gold to 5h.',
        'Pawn to 7f, then bishop to 7g.',
        'King to 8h, where the bishop was.',
        'Left silver up to 7h. The gold on 6i stays home.'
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
        'High Mino: push the pawn to 4f, then the left gold from 5h to 4g.',
        'Silver Crown: push the pawn to 2f, then the silver from 3h to 2g, above the king.',
        'Right gold from 4i to 3h, next to the king.'
      ],
      wrong: [
        [
          'Caught halfway',
          'While the silver moves, the castle is open. Do it when nothing is happening.'
        ],
        [
          'A rook drops in from the side',
          'A High Mino is weaker there. With a rook in their hand, keep the gold on 5h.'
        ]
      ],
      needs: { mino: 'own' },
      levels: [],
      read: ['gym', 'minocastle'],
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
        'Rook on the right: bishop to 7g, king over 6h and 7h to 8h.',
        'Lance up to 9h. King into the corner on 9i.',
        'Close the lid: silver to 8h.',
        'Golds to 7i and 7h.',
        'Rook on the left: the same in the other corner. King 1i, lance 1h, silver 2h.'
      ],
      wrong: [
        ['They attack before the lid is shut', 'Close it before you start a fight.'],
        [
          'A knight mates you',
          'A king in the corner has nowhere to run. Watch the edge and 8g: a knight there gives check. In the other corner it is 2g.'
        ]
      ],
      needs: { mino: 'own', yagura: 'own' },
      levels: [],
      read: ['gym', 'anagumacastle'],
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
        'Put your bishop on the diagonal to their king on 8b, for example on 5e.',
        'Drop a knight on 7d: check. The pawn on 7c is pinned and cannot take it.',
        'The king runs to 7a or 9b. With their edge pawn on 9d it also has 9c, and this mate fails.',
        'Drop a gold on 8b, the square it left. The knight protects it: mate.'
      ],
      wrong: [
        ['The pawn takes the knight', 'Then your bishop was not on the king’s line.'],
        ['You have a silver and no gold', 'Then the king escapes on 9b. This mate needs the gold.']
      ],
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
        'Aim at 2c, in front of the silver lid.',
        'Drop a pawn on 2d. When their pawn takes, drop the next on 2c.',
        'If the silver leaves the lid, your rook or dragon takes the gold on 3a.',
        'Dragon attacked? Look for the next blow first. Running gives them time to rebuild.'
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
        'Push the edge pawn against theirs. They take.',
        'Drop a pawn right in front of their lance. If it takes, it stands forward and loose.',
        'Break in with knight and lance.'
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
        'Move the king to the other side, away from your own rook.'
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
      id: 'handicap',
      name: 'Handicap games',
      ja: '駒落ち',
      track: 'opening',
      stage: 2,
      what: 'The stronger player leaves pieces in the box, so that both have to think.',
      steps: [
        'Count the gap in grades. 1: the weaker player starts. 2: the stronger one leaves out the left lance.',
        '3: without the bishop. 4: without the rook. 5: without rook and lance.',
        '6 or 7: without rook and bishop. 8 or 9: the lances go as well. 10 or more: the knights too.',
        'The stronger player makes the first move.',
        'Six pieces off: aim bishop, lance and rook at an edge. Nobody guards it.',
        'Two pieces off: push pawns to 4e and 3e early, bring a silver to 4g behind them, then attack there.'
      ],
      wrong: [
        [
          'Your edge attack dies',
          'Leave the bishop a way back first: pawn to 5f, so that it can go from 6f to 5g.'
        ],
        ['They block your bishop', 'With two pieces off, take 4e before their pawn reaches 4d.']
      ],
      needs: { 'first-moves': 'own', 'dangling-pawn': 'sixoff' },
      levels: [],
      read: ['handicaps', 'handicapwiki', 'sixoff'],
      tutorial: read(4878, '2枚落ち定跡')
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
        'Bring the right silver over 3h and 2g to 2f.',
        'Aim rook and silver at one square.',
        'Go in when you have more attackers than they have guards.'
      ],
      wrong: [
        ['The door is shut', 'Open the third file with the pawn there, or bring one more attacker.']
      ],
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
      id: 'against-ranging-rook',
      name: 'Against a ranging rook',
      ja: '対振り飛車',
      track: 'opening',
      stage: 2,
      what: 'Their rook swings to your side of the board. You castle small and attack with the right silver.',
      steps: [
        'They close the bishop’s line with a pawn on 4d? Expect the rook to swing. Play your right silver to 4h.',
        'Boat castle: king over 6h to 7h, pawn to 5f, right gold to 5h.',
        'Pawn to 2e, silver to 5g, pawn to 3f.',
        'Their silver stands on 4c: silver to 4f first, then push the pawn to 3e.',
        'Their silver is still on 3b: push the pawn to 3e first, then the silver to 4f.',
        'Once they take your pawn on 3e, take back with the silver. From there it attacks with the rook behind it.'
      ],
      wrong: [
        [
          'Your silver is chased back',
          'The order was wrong. Look where their silver stands before you start.'
        ],
        [
          'You are mated in the middle',
          'Castle first. The attack without a castle is the usual failure.'
        ],
        [
          'You do not like quick fights',
          'Keep the Boat and build on: a Left Mino or an Anaguma grows out of it.'
        ]
      ],
      needs: { 'climbing-silver': 'own', boat: 'tutorial' },
      levels: [['ranks', '10級 to 5級, one strategy']],
      read: ['rangingbase'],
      tutorial: read(7254, '対振り棒銀')
    },
    {
      id: 'fourth-file-rook',
      name: 'Fourth File Rook',
      ja: '四間飛車',
      track: 'opening',
      stage: 2,
      what: 'Rook to the fourth file from the left, king into a Mino on the right.',
      steps: [
        'Open the bishop’s line. Once they open theirs, close it with a pawn on 6f.',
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
        'Open the bishop’s line and leave it open.',
        'Push the middle pawn.',
        'Rook behind it, on the middle file.',
        'King to the right into a Mino, then attack the centre.'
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
        'Bishop to 7g, silver to 8h. When they take on 7g, take back with the silver.',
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
      read: ['gym', 'exchange'],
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
        'From the Bishop Exchange, bring the right silver by 4h and 4g to 5f.',
        'Castle fully first: king on 8h, silver on 7g, golds on 7h and 5h.',
        'Give up pawns one after another. The first, on 4e, opens the knight’s road.'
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
        'Left gold to 7h first.',
        'Push the pawn to 2d. They take, your rook takes back.',
        'After their trade on 8f, slide the rook to 3d and take the pawn.',
        'Bring the rook back to safety before you attack.'
      ],
      wrong: [['Your rook gets trapped', 'You won a pawn and lost time. Go home first.']],
      needs: { 'bishop-exchange': 'own' },
      levels: [['ranks', '初段 to 三段, joseki']],
      read: ['gym', 'sidepawn'],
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
        'Protect the bishop’s head: left gold to 7h.',
        'Then trade the pawn. Rest the rook on 2f, or go home to 2h.'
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
      wrong: [
        [
          'Equal numbers, and the attack stops',
          'Equal is not enough: the defender holds. Bring one more, then go.'
        ]
      ],
      needs: { 'piece-values': 'own' },
      levels: [['ranks', '15級 to 10級']],
      read: ['gym'],
      tutorial: {
        url: 'https://www.shogi-rule.com/senryaku_komakazu/',
        by: '将棋ルール.com',
        title: '攻めの基本は数の攻め',
        lang: 'ja'
      }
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
        [
          'You just start the next game',
          'Playing without looking back rarely helps. Do it right away.'
        ]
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
        'Behind: defend, but the defence must cost them two moves. One only puts it off.',
        'Best of all is a defence that threatens mate as well.'
      ],
      wrong: [
        ['You defend when you were faster', 'Look for a mate with checks only before you defend.']
      ],
      needs: { 'four-factors': 'own', hisshi: 'own' },
      levels: [],
      read: ['gym'],
      tutorial: {
        url: 'https://www.hekotarou.work/entry/2015/01/10/235957',
        by: 'へこたろう',
        title: '終盤の受けのざっくりとした考え',
        lang: 'ja'
      }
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
        'Both kings in? Count your pieces on the board and in hand: rook and bishop 5, the rest 1, the king 0.',
        'Professional rules: under 24 loses, and 24 to 30 on both sides is played again.',
        'Many amateur events use 27: under it loses, and 27 each is a win for the player who moved second.'
      ],
      wrong: [['You run too late', 'Go before the check comes, while the road is open.']],
      needs: { race: 'own' },
      levels: [],
      read: ['gym', 'jsa'],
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
