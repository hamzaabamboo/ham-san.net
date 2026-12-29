import type { Hobby, Tutorial } from './types';

const yt = (
  id: string,
  by: string,
  title: string,
  seconds: number,
  show?: [number, number]
): Tutorial => ({ url: `https://www.youtube.com/watch?v=${id}`, by, title, seconds, show });
const typingo = (id: string, title: string, seconds: number, show?: [number, number]) =>
  yt(id, 'typingo', title, seconds, show);
const ja = (
  id: string,
  by: string,
  title: string,
  seconds: number,
  show?: [number, number]
): Tutorial => ({ ...yt(id, by, title, seconds, show), lang: 'ja' });

export const typing: Hobby = {
  id: 'typing',
  name: 'Typing',
  ja: 'タイピング',
  tracks: [
    { id: 'keys', name: 'Keys' },
    { id: 'technique', name: 'Technique' },
    { id: 'speed', name: 'Speed' },
    { id: 'japanese', name: 'Japanese', ja: 'ローマ字入力' },
    { id: 'layouts', name: 'Layouts' }
  ],
  stages: [
    { name: 'Home row', basis: 'TypingClub 7th grade course, lessons 1 to 23' },
    { name: 'All the letters', basis: 'TypingClub 7th grade course, lessons 24 to 178' },
    {
      name: 'Marks and numbers',
      basis: 'TypingClub 7th grade course, from lesson 179: Shift, marks, numbers, symbols'
    },
    { name: 'Everyday speed', basis: '日本情報処理検定協会 English speed test, 2級 to 1級' },
    { name: 'Fast', basis: 'The same speed test, 初段' },
    { name: 'Contests', basis: 'The same speed test, 特段, and contests' }
  ],
  sources: {
    ratatype: { title: 'Ratatype: how to touch type', url: 'https://www.ratatype.com/learn/' },
    typingclub: {
      title: 'TypingClub 7th grade typing handbook: lesson order and pass marks',
      url: 'https://static.typingclub.com/m/edclubdocs/media/pdf/Grade7_Typing_Handbook.pdf'
    },
    osha: {
      title: 'OSHA: good working positions at a computer',
      url: 'https://www.osha.gov/etools/computer-workstations/positions'
    },
    hse: {
      title: 'HSE: good posture when using display screen equipment',
      url: 'https://www.hse.gov.uk/msd/dse/good-posture.htm'
    },
    fingers: {
      title: 'RiteType: which finger types which key',
      url: 'https://ritetype.com/learn/finger-placement/'
    },
    jis: {
      title: 'CoreSpec: Japanese and US keyboards, sign by sign',
      url: 'https://corespec-pc.com/en/jis-vs-us-keyboard-japan.html'
    },
    netwpm: {
      title: 'TypeSpeedTest: how typing tests count speed and mistakes',
      url: 'https://www.typespeedtest.com/blog/how-typing-tests-work/'
    },
    aalto: {
      title: 'Aalto University: typing behaviour from 136 million keystrokes (CHI 2018)',
      url: 'https://userinterfaces.aalto.fi/136Mkeystrokes/resources/chi-18-analysis.pdf'
    },
    nikkenEn: {
      title: '日本情報処理検定協会: 文章入力スピード認定試験 英語',
      url: 'https://www.goukaku.ne.jp/test_pcspeed_eg.html'
    },
    nikkenJp: {
      title: '日本情報処理検定協会: 文章入力スピード認定試験 日本語',
      url: 'https://www.goukaku.ne.jp/test_pcspeed.html'
    },
    nikkenRules: {
      title: '日本情報処理検定協会: 文章入力スピード認定試験 採点規則',
      url: 'https://www.goukaku.ne.jp/image/dlfile/jisshiyoko/R08/saiten_BS.pdf'
    },
    keytouch: {
      title: '日本商工会議所: キータッチ2000テスト',
      url: 'https://www.kentei.ne.jp/keytouch'
    },
    keyrange: {
      title: '日本商工会議所: キータッチ2000 出題範囲',
      url: 'https://www.kentei.ne.jp/keytouch/range'
    },
    typingo: { title: 'Typingo: the order of its 30 day course', url: 'https://typingo.net/' },
    keytips: {
      title: '日本商工会議所: タッチタイピング上達法',
      url: 'https://www.kentei.ne.jp/keytouch/typing'
    },
    etyping: { title: 'e-typing: level table', url: 'https://www.e-typing.ne.jp/help/015.asp' },
    sushida: { title: '寿司打: official page', url: 'https://sushida.net/' },
    sushidatips: {
      title: 'pc-memo-kids: 寿司打 plates, times and bonus seconds',
      url: 'https://www.pc-memo-kids.com/sushida'
    },
    intersteno: {
      title: 'Intersteno: internet keyboarding contest rules 2026',
      url: 'https://www.intersteno.org/docs/2026/Rules_Internet_Contest_2026-EN.pdf'
    },
    rtc: {
      title: '東プレ: REALFORCE TYPING CHAMPIONSHIP 2025 release',
      url: 'https://www.realforce.co.jp/news/20250324/20250324_RTC2025_rls04.pdf'
    },
    rtc26: {
      title: 'ab-index: REALFORCE TYPING CHAMPIONSHIP 2026 qualifier results',
      url: 'https://ab-index.com/realforce-typing-championship-2026-online-qualifying-result/'
    },
    colemak: { title: 'Colemak: learn', url: 'https://colemak.com/Learn' },
    colemakrow: { title: 'Typing Hero: Colemak', url: 'https://typingheroapp.com/colemak/' },
    dvorak: {
      title: 'Learn Dvorak: five lessons with whole words',
      url: 'https://learn.dvorak.nl/'
    },
    thaimap: {
      title: 'ThaiTyper: Thai keyboard layout and finger map',
      url: 'https://www.th-typer.com/guide/thai-keyboard-layout-finger-map'
    },
    chording: {
      title: 'Art of Chording: how steno works',
      url: 'https://www.artofchording.com/introduction/how-steno-works.html'
    },
    mynavi: {
      title: 'マイナビニュース: speed techniques from a national contest winner',
      url: 'https://news.mynavi.jp/article/20180809-672162/'
    },
    welame: {
      title: 'うぇるたいぷろぐ: what 最適化 covers',
      url: 'https://welame.hatenadiary.com/entry/2025/02/09/151158'
    },
    swaps: {
      title: 'のんびり優先探索: five 最適化 for beginners',
      url: 'https://scitan.net/entry/typing-adaptation-for-beginners'
    },
    romajitable: {
      title: 'dynabook: ローマ字入力一覧表',
      url: 'https://dynabook.com/assistpc/faq/pcdata/%E3%83%AD%E3%83%BC%E3%83%9E%E5%AD%97%E5%85%A5%E5%8A%9B%E4%B8%80%E8%A6%A7%E8%A1%A8.pdf'
    },
    noenter: {
      title: '実タイ: questions about typing with conversion',
      url: 'https://sanarome-typing.com/jitsutyping-qa/'
    },
    apple: {
      title: 'Apple: Mac keyboard shortcuts',
      url: 'https://support.apple.com/en-us/102650'
    },
    applejp: {
      title: 'Apple: switch to a Japanese input source on Mac',
      url: 'https://support.apple.com/guide/japanese-input-method/switch-the-input-source-jpimf6ffb247/mac'
    },
    applejpset: {
      title: 'Apple: set up a Japanese input source on Mac',
      url: 'https://support.apple.com/guide/japanese-input-method/set-up-the-input-source-jpim10267/mac'
    },
    applejptext: {
      title: 'Apple: enter Japanese text on Mac',
      url: 'https://support.apple.com/guide/japanese-input-method/enter-japanese-text-jpim10265/mac'
    },
    applekeys: {
      title: 'Apple: keyboard shortcuts for Japanese conversions on Mac',
      url: 'https://support.apple.com/guide/japanese-input-method/keyboard-shortcuts-jpim10263/mac'
    },
    applekana: {
      title: 'Apple: Roman characters and corresponding kana on Mac',
      url: 'https://support.apple.com/guide/japanese-input-method/roman-characters-and-corresponding-kana-jpim10277/mac'
    },
    applelang: {
      title: 'Apple: write in another language on Mac',
      url: 'https://support.apple.com/guide/mac-help/write-in-another-language-on-mac-mchlp1406/mac'
    },
    ipad: {
      title: 'Apple: add or change keyboards on iPad',
      url: 'https://support.apple.com/guide/ipad/add-or-change-keyboards-ipad1aa5a19a/ipados'
    },
    iphone: {
      title: 'Apple: add or change keyboards on iPhone',
      url: 'https://support.apple.com/guide/iphone/add-or-change-keyboards-iph73b71eb/ios'
    },
    ime: {
      title: 'Microsoft: Japanese IME',
      url: 'https://support.microsoft.com/en-us/windows/hardware/input-devices/microsoft-japanese-ime'
    },
    winkeys: {
      title: 'Microsoft: keyboard shortcuts in Windows',
      url: 'https://support.microsoft.com/en-us/accessibility/windows/keyboard-shortcuts-in-windows'
    },
    day2: {
      title: 'typingo day 2: ring and little fingers',
      url: 'https://www.youtube.com/watch?v=HSeOu8SjBVY'
    },
    day10: {
      title: 'typingo day 10: C and comma',
      url: 'https://www.youtube.com/watch?v=4Kj5_-9jYlY'
    },
    day18: { title: 'Typingo day 18: letter pairs', url: 'https://typingo.net/day/18/' },
    day20: {
      title: 'typingo day 20: weak letters',
      url: 'https://www.youtube.com/watch?v=4zbu9vstQjE'
    },
    day23: { title: 'Typingo day 23: numbers 6 to 0', url: 'https://typingo.net/day/23/' },
    day24: { title: 'Typingo day 24: rhythm and speed bursts', url: 'https://typingo.net/day/24/' },
    day22: {
      title: 'typingo day 22: numbers 1 to 5',
      url: 'https://www.youtube.com/watch?v=rDfL9FchLCo'
    }
  },
  skills: [
    {
      id: 'posture',
      name: 'Sitting',
      ja: '姿勢',
      track: 'keys',
      stage: 0,
      what: 'How to sit so that your arms, wrists and eyes can keep typing without strain.',
      steps: [
        'Sit upright with your back supported and your feet on the floor.',
        'Set the keyboard so your elbows stay at your sides, bent 90 to 120 degrees.',
        'Keep your wrists straight, in line with your forearms.',
        'Screen an arm’s length away, its top at eye level or a little lower.',
        'Get up and move often.'
      ],
      wrong: [
        [
          'Your shoulders or back ache',
          'Lower the keyboard, or sit higher. Too high makes you lift your shoulders.'
        ]
      ],
      needs: {},
      levels: [['keytips', 'Point 1 of 3']],
      read: ['osha', 'hse', 'ratatype'],
      tutorial: yt(
        'kY6H2bHHv5M',
        'TypingTraining.com',
        'Typing: Ergonomics, Posture, and Seating',
        74,
        [41, 50]
      )
    },
    {
      id: 'home-keys',
      name: 'F and J',
      ja: 'ホームポジション',
      track: 'keys',
      stage: 0,
      what: 'Find the two bumps by touch and lay your fingers on A S D F and J K L ;.',
      steps: [
        'Put your index fingers on the little bars on F and J.',
        'Let the other fingers fall on A S D and K L ;, curved as if holding a small ball.',
        'Rest both thumbs over the space bar.',
        'Tap F J D K slowly, eyes on the screen.'
      ],
      wrong: [['You hit the keys hard', 'Tap lightly. A hard press tires your hands.']],
      needs: { posture: 'tutorial' },
      levels: [
        ['typingclub', 'Lessons 1 to 23, home row'],
        ['typingo', 'Day 1 of 30']
      ],
      tutorial: typingo(
        'LzW1U9qlhcs',
        'Day 1: Home Row and the F and J Bumps (Typing for Beginners)',
        56,
        [13, 22]
      )
    },
    {
      id: 'home-row',
      name: 'Home row',
      track: 'keys',
      stage: 0,
      what: 'The whole middle row, including G and H, with the hands staying put.',
      steps: [
        'Ring fingers take S and L. Little fingers take A and ;.',
        'Move only the finger. The others stay resting on their keys.',
        'Index fingers step inwards to G and H, then straight back to the bump.',
        'Type short words: glad, flash, hall, salad.'
      ],
      wrong: [
        ['Your whole hand drifts to reach A', 'Keep F and J anchored.'],
        ['The middle finger takes G', 'G and H belong to the index fingers.']
      ],
      needs: { 'home-keys': 'tutorial' },
      levels: [
        ['typingclub', 'Lessons 1 to 23, home row'],
        ['typingo', 'Day 3 of 30']
      ],
      goal: ['80% accuracy at 6 words a minute passes a home row lesson', 'typingclub'],
      read: ['day2'],
      tutorial: typingo(
        'ccE8u45FltY',
        'Day 3: G and H - The Complete Home Row by Touch',
        35,
        [3, 12]
      )
    },
    {
      id: 'finger-map',
      name: 'Which finger',
      track: 'keys',
      stage: 0,
      what: 'Every key has a finger. Each covers one slanted column, the index fingers two.',
      steps: [
        'Left index: F G R T V B 4 5. Left middle: D E C 3.',
        'Left ring: S W X 2. Left little: A Q Z 1 and Shift.',
        'Right index: J H U Y M N 6 7. Right middle: K I , 8.',
        'Right ring: L O . 9. Right little: ; P / 0, the signs beside them, Enter and Shift.',
        'Thumbs take the space bar.'
      ],
      wrong: [['You look down to choose a finger', 'Learn one finger’s column at a time.']],
      needs: { 'home-row': 'tutorial' },
      levels: [],
      read: ['fingers', 'ratatype'],
      tutorial: yt('vXsutlz0GIQ', 'Howcast', 'How to Type', 132, [45, 56])
    },
    {
      id: 'top-row',
      name: 'Top row',
      track: 'keys',
      stage: 1,
      what: 'Reach up from the home row for Q to P and come straight back.',
      steps: [
        'Left: little Q, ring W, middle E, index R and T.',
        'Right: index Y and U, middle I, ring O, little P.',
        'Stretch one finger up, press, and return it to its home key.'
      ],
      wrong: [
        ['The other fingers leave the home row', 'Keep them resting there while one reaches.']
      ],
      needs: { 'home-row': 'tutorial' },
      levels: [['typingclub', 'Lessons 24 to 51, top row']],
      goal: ['80% accuracy at 6 words a minute passes a top row lesson', 'typingclub'],
      tutorial: yt(
        'Y6d4aw7KDeM',
        'ultimatetyping',
        'Learn How To Type The Top Row Keys',
        168,
        [101, 111]
      )
    },
    {
      id: 'bottom-row',
      name: 'C, V and M',
      track: 'keys',
      stage: 1,
      what: 'The first reaches down: curl the finger in towards your palm.',
      steps: [
        'Middle fingers: C down from D, comma down from K.',
        'Index fingers: V down from F, M down from J.',
        'Curl, press, go home.'
      ],
      wrong: [
        ['You mix up M and N', 'M is down and a little right of J. N is down and left.'],
        ['The index finger takes C', 'C is the middle finger’s key.']
      ],
      needs: { 'top-row': 'typingclub' },
      levels: [
        ['typingclub', 'Lessons 52 to 85, bottom row'],
        ['typingo', 'Day 11 of 30']
      ],
      read: ['day10'],
      tutorial: typingo('6qbfRRaFZMs', 'Day 11: V and M - Index Fingers Reach Down', 23, [7, 16])
    },
    {
      id: 'b-and-n',
      name: 'B and N',
      track: 'keys',
      stage: 1,
      what: 'B is the longest reach to any letter. N is a short one. Index fingers take both.',
      steps: [
        'Left index finger: B, down from F and well to the right.',
        'Right index finger: N, down from J and a little left.',
        'Bring the finger back to its bump before the next letter.',
        'Go slowly today. Correct matters more than fast.'
      ],
      wrong: [['The right hand takes B', 'Always use the left, before the habit sets.']],
      needs: { 'bottom-row': 'typingo' },
      levels: [
        ['typingclub', 'Lessons 52 to 85, bottom row'],
        ['typingo', 'Day 12 of 30']
      ],
      read: ['fingers'],
      tutorial: typingo(
        'kC51y-6GlwU',
        'Day 12: B and N - The Two Hardest Reaches on the Keyboard',
        27,
        [6, 13]
      )
    },
    {
      id: 'alphabet',
      name: 'All 26 letters',
      track: 'keys',
      stage: 1,
      what: 'Add X, Z, full stop and slash, and every letter can be typed by touch.',
      steps: [
        'Ring finger: X down from S, full stop down from L.',
        'Little finger: Z down from A, slash down from ;.',
        'Then type ordinary sentences without looking at your hands.'
      ],
      wrong: [['The middle finger grabs X', 'It belongs to the ring finger.']],
      needs: { 'b-and-n': 'typingclub' },
      levels: [
        ['typingclub', 'Lessons 101 to 139, all letters'],
        ['typingo', 'Day 13 of 30']
      ],
      tutorial: typingo(
        '4qAkzlMdlqQ',
        'Day 13: X, Z, Full Stop and Slash - The Last Letters',
        29,
        [16, 27]
      )
    },
    {
      id: 'shift',
      name: 'Shift',
      track: 'keys',
      stage: 2,
      what: 'Capitals with the little finger of the hand that is not typing the letter.',
      steps: [
        'For a left hand letter, hold the right Shift.',
        'For a right hand letter, hold the left Shift.',
        'Shift down, tap the letter, let go, both hands home.'
      ],
      wrong: [
        ['One hand does both', 'The wrist twists. Use the opposite hand every time.'],
        ['Caps Lock for one capital', 'Use Shift.']
      ],
      needs: { alphabet: 'typingclub' },
      levels: [
        ['typingclub', 'Lessons 179 to 247, Shift'],
        ['typingo', 'Day 15 of 30']
      ],
      tutorial: typingo(
        'YCxIFU9714k',
        'Day 15: Shift and Capital Letters - Never Use Caps Lock Again',
        47,
        [7, 13]
      )
    },
    {
      id: 'punctuation',
      name: 'Punctuation',
      track: 'keys',
      stage: 2,
      what: 'Apostrophe, hyphen, question mark and exclamation mark by touch.',
      steps: [
        'Right little finger: apostrophe beside ;, and the hyphen at the top right.',
        'Question mark: left Shift, then the slash key.',
        'Exclamation mark: right Shift, then left little finger up to 1.',
        'On a Japanese keyboard the apostrophe is Shift and 7.'
      ],
      wrong: [['Shift on the same side', 'Hold it with the other hand, as for capitals.']],
      needs: { shift: 'tutorial' },
      levels: [
        ['typingclub', 'Lessons 248 to 260, special keys'],
        ['typingo', 'Day 16 of 30']
      ],
      read: ['jis'],
      tutorial: typingo(
        'tnNXdEmyThU',
        'Day 16: Apostrophe, Question Mark, Exclamation Mark and Hyphen',
        46,
        [5, 12]
      )
    },
    {
      id: 'numbers',
      name: 'Number row',
      track: 'keys',
      stage: 2,
      what: 'The digits above the letters, without looking down.',
      steps: [
        'Left: little 1, ring 2, middle 3, index 4 and 5.',
        'Right: index 6 and 7, middle 8, ring 9, little 0.',
        'Some typists take 6 with the left index. Pick one finger and keep it.',
        'Check the screen, not your hands.'
      ],
      wrong: [
        ['The middle finger reaches for 5', 'The index finger has two numbers. Let it stretch.']
      ],
      needs: { alphabet: 'typingclub' },
      levels: [
        ['typingclub', 'Lessons 298 to 310, 350 to 362 and 414 to 425, numbers'],
        ['typingo', 'Day 23 of 30']
      ],
      read: ['day22', 'day23', 'fingers'],
      tutorial: typingo(
        'ip_FLjp8gek',
        'Day 23: Numbers 6 to 0 - The Whole Number Row by Touch',
        29,
        [2, 9]
      )
    },
    {
      id: 'symbols',
      name: 'Symbols',
      track: 'keys',
      stage: 2,
      what: 'The signs on the number keys, typed with Shift.',
      steps: [
        'Hold Shift with the other hand first.',
        'Press the number key with the finger that owns that number.',
        'Let go of both and go home.',
        'Japanese keyboards carry other signs: Shift and 2 is ", not @, and ( is on 8, not 9.'
      ],
      wrong: [['You hunt for the sign', 'Think of the number it sits on, then use that finger.']],
      needs: { numbers: 'tutorial', shift: 'tutorial' },
      levels: [['typingclub', 'From lesson 555, number row symbols']],
      read: ['jis'],
      tutorial: yt('-AAsBeZqsio', 'ultimatetyping', 'Learn How To Type Symbols', 46, [25, 34])
    },
    {
      id: 'numpad',
      name: 'Number pad',
      track: 'keys',
      stage: 2,
      what: 'Enter numbers on the keypad by touch with the right hand.',
      steps: [
        'Index, middle and ring on 4 5 6. Feel for the bump on 5.',
        'Each finger moves up and down its own column and comes back.',
        'Thumb takes 0, ring finger the decimal point, little finger Enter and +.',
        'Keep your eyes on what you are copying.'
      ],
      wrong: [
        ['The keys move the cursor', 'On a Windows keyboard, turn Num Lock on.'],
        ['Digits swap places', 'Slow down on long numbers and read them in small groups.']
      ],
      needs: { 'home-row': 'own' },
      levels: [],
      tutorial: {
        url: 'https://keypadtest.com/blog/10-key-data-entry-guide/',
        title: '10 Key Data Entry Technique, Practice and Ergonomics',
        by: 'KeypadTest'
      }
    },

    {
      id: 'no-look',
      name: 'Eyes off keys',
      ja: 'タッチタイピング',
      track: 'technique',
      stage: 1,
      what: 'Keep your eyes on the screen and let your fingers find the keys.',
      steps: [
        'Find F and J with your index fingers, by feel.',
        'Learn which finger goes where, then stop looking down.',
        'Practise every day, watching only the screen.'
      ],
      wrong: [['You peek to go faster', 'It only feels faster. Keep looking up.']],
      needs: { 'home-row': 'tutorial' },
      levels: [],
      read: ['ratatype'],
      tutorial: yt(
        'soYGESxy76g',
        'Best Video Tutorials and Help from HowTech',
        'How to Type Without Looking at the Keyboard',
        95
      )
    },
    {
      id: 'accuracy',
      name: 'Accuracy first',
      track: 'technique',
      stage: 1,
      what: 'Type at a pace where you make few mistakes, and let speed follow.',
      steps: [
        'Read the word you are on as you type it.',
        'Pick a pace at which your hands stay relaxed.',
        'Put the phone and other distractions away while you practise.'
      ],
      wrong: [
        ['You push for speed', 'Slow down until the mistakes stop.'],
        ['You type the word you expected', 'Read what is really there.']
      ],
      needs: { 'home-row': 'own' },
      levels: [],
      tutorial: yt('v4nAkK99iNc', 'Speed Typing', 'Do this to improve your typing accuracy!', 178)
    },
    {
      id: 'delete-word',
      name: 'Delete a word',
      track: 'technique',
      stage: 2,
      what: 'Option and Delete removes a whole word. On Windows it is Ctrl and Backspace.',
      steps: [
        'When a word goes wrong, hold Option. On Windows, hold Ctrl.',
        'Tap Delete once. On Windows that key is Backspace.',
        'Type the word again.'
      ],
      wrong: [
        ['You hammer Delete letter by letter', 'One press with Option or Ctrl takes the word.']
      ],
      needs: { accuracy: 'own' },
      levels: [],
      read: ['apple'],
      tutorial: yt(
        'hVYfUbyxbk4',
        'Realty Tech Guru',
        'The Keyboard Shortcut You Didn’t Know You Needed: Delete Whole Words with CTRL + Backspace',
        80,
        [32, 45]
      )
    },
    {
      id: 'read-ahead',
      name: 'Read ahead',
      track: 'technique',
      stage: 2,
      what: 'Your eyes stay a word or two in front of your fingers.',
      steps: [
        'Look at the next word while you finish this one.',
        'Tap space with whichever thumb feels natural.',
        'After a mistake in a sentence, fix it calmly and carry on.'
      ],
      wrong: [['You stop to be annoyed', 'That costs more than the mistake did.']],
      needs: { 'no-look': 'tutorial' },
      levels: [['typingo', 'Day 19 of 30']],
      read: ['ratatype'],
      tutorial: typingo(
        'ljSl1jjRJbI',
        'Day 19: Full Sentences - Typing Without Looking Down',
        37,
        [12, 22]
      )
    },
    {
      id: 'common-words',
      name: 'Common words',
      track: 'technique',
      stage: 2,
      what: 'Type words like the, and, that as one movement instead of letter by letter.',
      steps: [
        'Drill the hundred commonest English words.',
        'Think of each as one action, not a spelling.',
        'Let your fingers stop spelling and start writing.'
      ],
      wrong: [['You type teh for the', 'Slow down a little on the easy words.']],
      needs: { alphabet: 'tutorial' },
      levels: [['typingo', 'Day 17 of 30']],
      tutorial: typingo(
        'F3W4fZvm6yI',
        'Day 17: The 100 Most Common English Words, Typed by Touch',
        45,
        [3, 12]
      )
    },
    {
      id: 'letter-pairs',
      name: 'Letter pairs',
      track: 'technique',
      stage: 2,
      what: 'Type th, he, in, er, an and re without a pause between the two letters.',
      steps: [
        'Practise the six pairs on their own.',
        'th, he and an use both hands. Start the second key as the first finger finishes.',
        'in, er and re stay in one hand. Let the first key come up, then press the second at once.',
        'If you need to pause, pause after the pair.'
      ],
      wrong: [['A stop between every letter', 'It caps your speed. Roll through the pair.']],
      needs: { 'common-words': 'tutorial' },
      levels: [
        ['typingclub', 'Lessons 285 to 297, common letter combinations'],
        ['typingo', 'Day 18 of 30']
      ],
      read: ['day18'],
      tutorial: typingo(
        'U_9N9vkh7Rk',
        'Day 18: The Top 200 Words and the Letter Pairs Behind Them',
        34,
        [10, 20]
      )
    },
    {
      id: 'rhythm',
      name: 'Speed bursts',
      track: 'technique',
      stage: 3,
      what: 'Short, even sprints a little above your usual pace, with rests between.',
      steps: [
        'Type one short line slightly faster than is comfortable.',
        'Rest, then do it again.',
        'Keep hands relaxed and low, keystrokes evenly spaced.'
      ],
      wrong: [
        [
          'You tense up during the burst',
          'Shake out your hands in the rest. Relaxed fingers are fast.'
        ],
        ['Accuracy slips', 'Slow the next burst down.']
      ],
      needs: { accuracy: 'tutorial' },
      levels: [['typingo', 'Day 24 of 30']],
      read: ['day24', 'ratatype'],
      tutorial: typingo(
        'CPFtn6tzoPw',
        'Day 24: Rhythm and Speed Bursts - Where Your WPM Jumps',
        38,
        [17, 23]
      )
    },
    {
      id: 'weak-keys',
      name: 'Weak keys',
      track: 'technique',
      stage: 3,
      what: 'Find the keys you hesitate on and drill just those.',
      steps: [
        'Note the letters, numbers or marks that make you pause.',
        'Practise words and lines full of them.',
        'Check again later, because the weak ones move.'
      ],
      wrong: [
        ['You practise what you are good at', 'It changes nothing. Work on the annoying keys.']
      ],
      needs: { accuracy: 'typingo' },
      levels: [['typingo', 'Day 26 of 30']],
      read: ['day20'],
      tutorial: typingo(
        '_zA_cVHATjI',
        'Day 26: Weak-Key Session - Fix the Letters Slowing You Down',
        25,
        [8, 16]
      )
    },
    {
      id: 'stamina',
      name: 'Long passages',
      track: 'technique',
      stage: 3,
      what: 'Hold the same pace from the first line of a long text to the last.',
      steps: [
        'Pick a speed you could hold for five minutes.',
        'Type a three minute passage at that pace.',
        'Halfway, check your shoulders and drop them.'
      ],
      wrong: [
        [
          'A fast start and a tired finish',
          'Start at the pace you can still hold in the last line.'
        ]
      ],
      needs: { rhythm: 'typingo' },
      levels: [['typingo', 'Day 29 of 30']],
      tutorial: typingo(
        'zjSSJDA3x9A',
        'Day 29: Stamina - Three-Minute Typing Passages',
        28,
        [8, 18]
      )
    },
    {
      id: 'rollover',
      name: 'Rollover',
      track: 'technique',
      stage: 4,
      what: 'Press the next key before the last one is back up, as fast typists do.',
      steps: [
        'Give successive letters to different fingers where you can.',
        'While one finger types, start pressing with the next.',
        'Use it first on combinations you know by heart, eyes off the keys.'
      ],
      wrong: [['One finger hops from key to key', 'Hand the next letter to another finger.']],
      needs: { 'letter-pairs': 'tutorial', 'no-look': 'tutorial' },
      levels: [['aalto', 'Fast typists overlap 40 to 70% of keys']],
      tutorial: {
        url: 'https://www.sciencedaily.com/releases/2018/04/180405101720.htm',
        title: 'The traits of fast typists discovered by analyzing 136 million keystrokes',
        by: 'ScienceDaily, Aalto University'
      }
    },

    {
      id: 'first-test',
      name: 'First test',
      track: 'speed',
      stage: 1,
      what: 'Measure words a minute and accuracy, so you have a number to beat.',
      steps: [
        'Take a one minute test on new text.',
        'Note words a minute and accuracy. A word counts as five characters.',
        'A simple way to join them is to multiply: 80 words at 85% makes 68.',
        'Many tests instead take off one word for each mistake left in. Compare only results of the same test.'
      ],
      wrong: [['You quote the raw speed', 'Count accuracy in, or the number flatters you.']],
      needs: { alphabet: 'own' },
      levels: [],
      read: ['aalto', 'netwpm'],
      tutorial: yt(
        'vz7K2a0SKsQ',
        'Anson Alexander',
        'How is Typing Speed Measured?',
        166,
        [113, 123]
      )
    },
    {
      id: 'speed-2kyu',
      name: '2級: 24 WPM',
      ja: '2級',
      track: 'speed',
      stage: 3,
      what: 'Ten minutes of English copying at about 24 words a minute after mistakes.',
      steps: [
        'Unclench: drop your shoulders and loosen your jaw.',
        'Type as if you had all afternoon.',
        'Score ten minutes: keys typed minus two for each mistake.',
        'A word with several wrong letters is one mistake. A word left out is three.',
        'Type two spaces after a full stop. The rules ask for it.'
      ],
      wrong: [['You force the speed', 'Hold your accuracy. Speed arrives on its own.']],
      needs: { 'first-test': 'own' },
      levels: [
        ['nikkenEn', '2級'],
        ['typingo', 'Day 21 of 30']
      ],
      goal: ['1,200 net keystrokes in 10 minutes for 2級', 'nikkenEn'],
      read: ['nikkenRules'],
      tutorial: typingo(
        '0tReyPAWTSc',
        'Day 21: Three-Week Checkpoint - How Far You Have Come',
        29,
        [12, 22]
      )
    },
    {
      id: 'speed-1kyu',
      name: '1級: 40 WPM',
      ja: '1級',
      track: 'speed',
      stage: 3,
      what: 'Ten minutes at about 40 words a minute after mistakes.',
      steps: [
        'Warm up, then sit still a moment with your fingers on the bumps.',
        'Keep your rhythm from start to finish.',
        'After a mistake, breathe and carry on.'
      ],
      wrong: [['One mistake rattles you', 'It is not a problem. Losing your rhythm is.']],
      needs: { 'speed-2kyu': 'nikkenEn' },
      levels: [
        ['nikkenEn', '1級'],
        ['typingo', 'Day 30 of 30']
      ],
      goal: ['2,000 net keystrokes in 10 minutes for 1級', 'nikkenEn'],
      tutorial: typingo(
        'cpg37dQQucY',
        'Day 30: Graduation Test - 40 WPM and Your Certificate',
        56,
        [9, 14]
      )
    },
    {
      id: 'speed-shodan',
      name: '初段: 60 WPM',
      ja: '初段',
      track: 'speed',
      stage: 4,
      what: 'Ten minutes at about 60 words a minute after mistakes.',
      steps: [
        'See how many characters you can type with no mistake at all.',
        'Lift your fingers as little as you can between keys.',
        'Practise tests with punctuation and numbers, then return to plain ones.'
      ],
      wrong: [['Fast and full of mistakes', 'Get it right slowly first, then speed up.']],
      needs: { 'speed-1kyu': 'nikkenEn' },
      levels: [['nikkenEn', '初段']],
      goal: ['3,000 net keystrokes in 10 minutes for 初段', 'nikkenEn'],
      tutorial: yt(
        'mhRrzGYWIXU',
        'Vince Sol',
        'How To Double Your Keyboard Typing Speed (50 wpm to 100wpm)',
        287,
        [117, 129]
      )
    },
    {
      id: 'keytouch',
      name: 'Keytouch 2000',
      ja: 'キータッチ2000',
      track: 'speed',
      stage: 4,
      what: 'A Japanese certificate test: 2,000 letters, digits and symbols in ten minutes.',
      steps: [
        'Back straight, elbows bent, wrists not dropped, fingers curved.',
        'Return to A S D F and J K L ; after every other key.',
        'Practise every day, 30 to 60 minutes, without looking.'
      ],
      wrong: [
        [
          'The cursor will not move',
          'It waits for the right key. Look at the screen, then retype.'
        ],
        ['Rare long sessions', 'Daily practice does more.']
      ],
      needs: { symbols: 'keyrange', numbers: 'keyrange' },
      levels: [],
      goal: [
        'All 2,000 characters within 10 minutes earns the gold holder certificate',
        'keytouch'
      ],
      tutorial: {
        url: 'https://www.kentei.ne.jp/keytouch/typing',
        title: 'キータッチ2000 タッチタイピング上達法',
        by: '日本商工会議所',
        lang: 'ja'
      }
    },
    {
      id: 'speed-tokudan',
      name: '特段: 80 WPM',
      ja: '特段',
      track: 'speed',
      stage: 5,
      what: 'Ten minutes at about 80 words a minute, the top grade of the speed test.',
      steps: [
        'Know the layout by heart and never look down.',
        'Find your slower hand and keys, and train those.',
        'Practise a little every day and take breaks.'
      ],
      wrong: [['Your speed stops rising', 'Plateaus happen. Rest, then stay with it.']],
      needs: { 'speed-shodan': 'nikkenEn' },
      levels: [
        ['nikkenEn', '特段'],
        ['aalto', 'Above about 78: the fastest tenth of 168,000']
      ],
      goal: ['4,000 net keystrokes in 10 minutes for 特段', 'nikkenEn'],
      tutorial: yt(
        'DKMqTYEKHc4',
        'Keo Tsang',
        'I learned to TYPE Fast | 40 to 120 WPM',
        316,
        [175, 187]
      )
    },
    {
      id: 'speed-120',
      name: '120 WPM',
      track: 'speed',
      stage: 5,
      what: 'Type whole words at a time, reading further ahead as you go.',
      steps: [
        'Think of a word as one chord, or split it into big chunks.',
        'Read one word ahead, later two to four.',
        'Practise accuracy and raw speed in separate sessions.'
      ],
      wrong: [['Two letters in a row on one finger', 'Find a finger change that avoids it.']],
      needs: { 'speed-tokudan': 'tutorial' },
      levels: [['aalto', 'The fastest reach 120 or more']],
      tutorial: yt(
        'oOdfefV2R1I',
        'NoThisIsJohn',
        'Everything you need to know to get from 0 to 200 WPM!',
        519,
        [360, 370]
      )
    },
    {
      id: 'intersteno',
      name: 'World contest',
      track: 'speed',
      stage: 5,
      what: 'Intersteno’s yearly online contest: ten minutes of copying, ranked by age.',
      steps: [
        'Train with the free practice texts on the Intersteno site.',
        'Register through a school or your national group.',
        'You get one ten minute attempt in each language.'
      ],
      wrong: [
        [
          'Fast but too many errors',
          'Seniors, everyone over 20, may miss at most 0.50%. Younger groups may miss 1%.'
        ]
      ],
      needs: { 'speed-shodan': 'own' },
      levels: [['intersteno', 'Internet contest']],
      goal: ['Seniors qualify at 240 characters a minute with at most 0.50% errors', 'intersteno'],
      tutorial: {
        url: 'https://www.intersteno.org/docs/2026/Rules_Internet_Contest_2026-EN.pdf',
        title: 'Regulations for the 24th International keyboarding competition by Internet',
        by: 'Intersteno'
      }
    },

    {
      id: 'romaji',
      name: 'Romaji input',
      ja: 'ローマ字入力',
      track: 'japanese',
      stage: 1,
      what: 'Type Japanese kana by spelling each sound with Latin letters.',
      steps: [
        'Mac: System Settings, Keyboard, Text Input, Edit. Add Japanese - Romaji.',
        'Control-Space switches to it. Japanese keyboards have かな and 英数, Windows ones 半角/全角.',
        'Learn where the five vowels a i u e o are.',
        'Add a consonant in front: ka, sa, ta and so on.'
      ],
      wrong: [['All fifty sounds at once', 'Vowels first, then one consonant row at a time.']],
      needs: { 'home-row': 'own', 'switch-language': 'own' },
      levels: [],
      read: ['applejpset', 'applejp', 'ime'],
      tutorial: ja(
        'o3pG2aNxlOI',
        'らすパソコンハウツー',
        '【パソコンキーボード覚え方】初心者向け文字の打ち方解説【ローマ字入力】',
        364,
        [241, 252]
      )
    },
    {
      id: 'small-kana',
      name: 'Small kana',
      ja: '小さい文字',
      track: 'japanese',
      stage: 2,
      what: 'Type きゃ, しゃ and the small っ without extra keys.',
      steps: [
        'Put y between consonant and vowel: kya, kyu, kyo.',
        'For っ, double the next consonant: kitte.',
        'For a small letter alone, start with l or x: ltu.'
      ],
      wrong: [['You type ltu for every っ', 'Double the consonant that follows.']],
      needs: { romaji: 'own' },
      levels: [],
      read: ['applekana'],
      tutorial: ja(
        'hP8whX7lSRw',
        'たかしのしかた',
        '【入力練習】小さい文字の入力をマスターしよう【YouTubeパソコン教室】',
        695,
        [340, 352]
      )
    },
    {
      id: 'convert',
      name: 'Conversion',
      ja: '変換',
      track: 'japanese',
      stage: 2,
      what: 'Turn kana into the right kanji with as few conversions as possible.',
      steps: [
        'Mac: Live Conversion turns kana into kanji as you type. Its switch is in the Input menu.',
        'Space shows other choices, Return confirms. Without Live Conversion, Space converts.',
        'Shift with the left or right arrow changes how much is converted.',
        'Give a word its context: かぜがふく in one go finds 風が吹く, かぜ alone may give 風邪.'
      ],
      wrong: [
        ['You convert after every phrase', 'Take longer pieces.'],
        ['Enter after each conversion', 'Just keep typing. The text is fixed for you.']
      ],
      needs: { romaji: 'own' },
      levels: [],
      read: ['applejptext', 'applekeys', 'mynavi', 'noenter'],
      tutorial: ja(
        'bYIZvWionDI',
        'けんぴのタイピング解説ch',
        'これでタイピング速度爆上がり！「変換」と「消去」を爆速にする神テク8選！',
        625,
        [276, 288]
      )
    },
    {
      id: 'function-keys',
      name: 'Kana shortcuts',
      ja: 'カタカナ変換',
      track: 'japanese',
      stage: 2,
      what: 'Turn what you typed straight into katakana or Latin letters.',
      steps: [
        'Before you confirm: F7 for katakana, F6 for hiragana. On a Mac also Control-K and Control-J.',
        'F10 turns it into plain letters, F9 into wide ones. On a Mac Control-L does the same as F9.',
        'On a Mac an F key may need Fn held down with it.',
        'F8 makes half width katakana on Windows. On a Mac it does so only with that mode on in settings.'
      ],
      wrong: [
        [
          'Scrolling through candidates for a product name',
          'Control-K gets the katakana at once. On Windows press F7.'
        ]
      ],
      needs: { convert: 'own' },
      levels: [],
      read: ['applekeys', 'ime'],
      tutorial: ja(
        'zTsnl_PlgRw',
        'ゼロからパソコン',
        '【Ｆ7～Ｆ10】カタカナ変換も全角半角もラクラク♪【ファンクションキー】',
        244,
        [159, 167]
      )
    },
    {
      id: 'sushida-3000',
      name: 'Sushida 3,000',
      ja: '寿司打3000円コース',
      track: 'japanese',
      stage: 3,
      what: 'Clear the easy course of the sushi belt typing game.',
      steps: [
        'Finish cheap plates cleanly, well before the end of the belt.',
        'On dearer plates, type to the very end so none gets away.',
        'Practise ー, ! and ? beforehand.'
      ],
      wrong: [['A dear plate slips past', 'Each one lost means another plate to type.']],
      needs: { alphabet: 'tutorial', 'small-kana': 'own' },
      levels: [],
      goal: ['Get your money’s worth: eat at least the 3,000 yen the course costs', 'sushida'],
      tutorial: ja(
        'v_JJMHoDCa8',
        'Yumiのタイピング教室',
        '【タイピング】寿司打3000円コースをクリアするにはコツがあった！タイピング初心者向け',
        559,
        [49, 59]
      )
    },
    {
      id: 'etyping-s',
      name: 'e-typing S',
      ja: '腕試しレベルチェック',
      track: 'japanese',
      stage: 4,
      what: 'Reach level S in e-typing’s short romaji check.',
      steps: [
        'Take the check every day without looking at your hands.',
        'Redo only the missed lines until you miss nothing.',
        'Then aim for two clean rounds in a row.'
      ],
      wrong: [['You overreach for speed', 'The score is speed times accuracy cubed.']],
      needs: { 'sushida-3000': 'own', 'no-look': 'tutorial' },
      levels: [['etyping', 'S, 260 to 276 points']],
      goal: ['260 points is level S', 'etyping'],
      tutorial: {
        url: 'https://qiita.com/hy_z/items/00658db2265c3320cd44',
        title: 'タイピング初心者が、3か月でe-typingのレベルSを達成した話',
        by: 'hy_z on Qiita',
        lang: 'ja'
      }
    },
    {
      id: 'sushida-10000',
      name: 'Sushida 10,000',
      ja: '寿司打10000円コース',
      track: 'japanese',
      stage: 4,
      what: 'Clear the long-word course of the sushi belt game.',
      steps: [
        'Learn the key positions exactly, marks included.',
        'Let the longest plates go if you cannot finish them.',
        'Take the 380 yen plates.',
        'Type cleanly: about 28 keys in a row without a mistake add a second, longer runs add more.'
      ],
      wrong: [['You try to go fast', 'Mistakes cost more. Accuracy first, daily.']],
      needs: { 'sushida-3000': 'own' },
      levels: [],
      goal: ['Get your money’s worth: eat at least the 10,000 yen the course costs', 'sushida'],
      read: ['sushidatips'],
      tutorial: ja(
        '9uunhjuihMM',
        'Yumiのタイピング教室',
        '【タイピング】寿司打10000円コースをクリアするコツ！早打ちのコツとは？',
        899,
        [30, 40]
      )
    },
    {
      id: 'nikken-jp',
      name: 'Japanese 1級',
      ja: '日本語 1級',
      track: 'japanese',
      stage: 4,
      what: 'Copy 1,000 characters of Japanese text in ten minutes, mistakes taken off.',
      steps: [
        'Copy a past paper for ten minutes.',
        'Convert several phrases at once.',
        'Watch for wrong kanji and extra commas. Each costs a character.',
        'Copy kana as kana: 様々 for さまざま costs four characters.'
      ],
      wrong: [['Homonyms slip through', 'Read what the conversion gave before moving on.']],
      needs: { convert: 'own' },
      levels: [['nikkenJp', '1級']],
      goal: ['1,000 net characters in 10 minutes for 1級', 'nikkenJp'],
      read: ['nikkenRules', 'mynavi'],
      tutorial: ja(
        '5AeHaoNdveY',
        'パソ活',
        '文章入力スピード認定試験（旧パソコンスピード認定試験）「初段」(和文10分1500文字以上のスピード目安 )',
        657,
        [40, 50]
      )
    },
    {
      id: 'optimise',
      name: 'Fingering swaps',
      ja: '最適化',
      track: 'japanese',
      stage: 4,
      what: 'Break the standard fingering where one finger would have to press twice.',
      steps: [
        'Type ん with one n before most consonants. Before a vowel, n or y, and at the end, type nn.',
        'For で, try D with the left index and E with the middle.',
        'Add one change at a time and drill words that use it.'
      ],
      wrong: [['Swaps before touch typing is solid', 'Learn the standard fingers first.']],
      needs: { 'no-look': 'tutorial', 'small-kana': 'own' },
      levels: [],
      read: ['welame', 'romajitable', 'swaps'],
      tutorial: ja(
        '_FXGAhTY0ds',
        'タイピングマスター ROKU CHANNEL',
        '【最適化】タイピングがもっと早くなりたい人だけ見てください！【タイピング攻略法】',
        1017,
        [385, 397]
      )
    },
    {
      id: 'spellings',
      name: 'Pick a spelling',
      ja: '打ち分け',
      track: 'japanese',
      stage: 4,
      what: 'Many sounds have two romaji spellings. Take the one your fingers like.',
      steps: [
        'Type ふ as hu or fu, whichever spreads the work.',
        'Type ん as nn or xn, whichever avoids a repeated finger.',
        'Windows also takes c for か, く and こ. Apple’s table lists only k.'
      ],
      wrong: [['The same spelling everywhere', 'Choose by what comes before and after.']],
      needs: { optimise: 'own' },
      levels: [],
      read: ['welame', 'applekana', 'romajitable'],
      tutorial: {
        url: 'https://news.mynavi.jp/article/20180809-672162/',
        title: '5分で理解するタッチタイピングのスゴ技 - 3つの超絶テクニック',
        by: 'マイナビニュース',
        lang: 'ja'
      }
    },
    {
      id: 'flow',
      name: 'Flow strokes',
      ja: '流れ打ち',
      track: 'japanese',
      stage: 5,
      what: 'When letters fall to different fingers, strike them almost together.',
      steps: [
        'Take a run like OKU and hit it in one sweep.',
        'Treat SOUSOU as the same sweep twice.',
        'Look for such runs inside English words too.'
      ],
      wrong: [['A breath between every letter', 'Where fingers differ, let them overlap.']],
      needs: { optimise: 'own', rollover: 'own' },
      levels: [],
      tutorial: {
        url: 'https://typing.cleef.info/renshu/choujou.html',
        title: '超上級者への道',
        by: 'タイピング練習広場',
        lang: 'ja'
      }
    },
    {
      id: 'championship',
      name: 'Japan contest',
      ja: 'タイピング日本一決定戦',
      track: 'japanese',
      stage: 5,
      what: 'Enter the online qualifier of Japan’s REALFORCE championship.',
      steps: [
        'Practise on e-typing’s level check, which the qualifier uses.',
        'Look up this year’s dates and entry rules.',
        'Play within the qualifying window: spring in 2025, 21 July to 3 August in 2026.',
        'In 2025 six romaji typists and two kana typists reached the live final.'
      ],
      wrong: [
        ['You go by last year’s page', 'The rules can change. Read the current ones.'],
        [
          'You expect level S to be enough',
          'In 2026 the last romaji place took 935 points in the first round and 848 in the second.'
        ]
      ],
      needs: { 'etyping-s': 'own' },
      levels: [['rtc', 'National championship']],
      read: ['rtc26'],
      tutorial: {
        url: 'https://www.realforce.co.jp/news/20250324/20250324_RTC2025_rls04.pdf',
        title: '東プレ、タイピング日本一を決める「REALFORCE TYPING CHAMPIONSHIP 2025」大会を開催',
        by: '東プレ',
        lang: 'ja'
      }
    },

    {
      id: 'switch-language',
      name: 'Switch language',
      track: 'layouts',
      stage: 1,
      what: 'Go between English, Japanese and Thai without leaving the keyboard.',
      steps: [
        'Mac: Control-Space goes back to the last language, Control-Option-Space to the next.',
        'Hold Control and keep tapping Space to pick from the list.',
        'iPad with a keyboard: hold Control, press Space. On the screen: hold the globe or emoji key.',
        'Windows: Windows key and Space.'
      ],
      wrong: [
        [
          'You cycle through three languages every time',
          'Let Caps Lock switch to English and back: Keyboard settings, Text Input, Edit.'
        ]
      ],
      needs: { 'home-row': 'own' },
      levels: [],
      read: ['applejp', 'ipad', 'iphone', 'winkeys'],
      tutorial: {
        url: 'https://support.apple.com/guide/mac-help/write-in-another-language-on-mac-mchlp1406/mac',
        title: 'Write in another language on Mac',
        by: 'Apple'
      }
    },
    {
      id: 'thai',
      name: 'Thai Kedmanee',
      track: 'layouts',
      stage: 2,
      what: 'The home row of the standard Thai layout: ฟ ห ก ด and ่ า ส ว.',
      steps: [
        'Mac: add the layout called Thai, not Thai – Pattachote or Thai – QWERTY.',
        'Left little to index on ฟ ห ก ด. Right index to little on ่ า ส ว.',
        'The index fingers also step inwards, to เ and ้. The right little finger also takes ง.',
        'Lost? Input menu, Show Keyboard Viewer draws the layout on the screen.',
        'Tap space with either thumb.'
      ],
      wrong: [
        ['Every letter comes out one column off', 'The bumps are under ด and ่. Start from them.']
      ],
      needs: { 'finger-map': 'thaimap', 'switch-language': 'own' },
      levels: [],
      read: ['thaimap', 'applelang'],
      tutorial: yt(
        '_sUip5pXmoQ',
        'สาธิต จันทร์อู่',
        'EP1. การพิมพ์อักษรตามแป้นเหย้า (Home Key)',
        102,
        [34, 44]
      )
    },
    {
      id: 'dvorak',
      name: 'Dvorak',
      track: 'layouts',
      stage: 3,
      what: 'A layout with all the vowels under the left hand on the home row.',
      steps: [
        'Practise on a trainer that maps your keys, or switch the layout in your system settings.',
        'Keep a picture of it beside the screen.',
        'Start with A O E U and H T N S.',
        'Go on when a lesson of 100 words takes about 15 minutes.'
      ],
      wrong: [['You search the keys for letters', 'Learn from the picture, not from the keycaps.']],
      needs: { 'no-look': 'own' },
      levels: [],
      read: ['dvorak'],
      tutorial: yt(
        'QmQ4vIphRC8',
        'NoThisIsJohn',
        'Typing Tutorial 1: How to Learn Dvorak',
        238,
        [113, 125]
      )
    },
    {
      id: 'colemak',
      name: 'Colemak',
      track: 'layouts',
      stage: 3,
      what: 'Learn a newer layout without losing your QWERTY.',
      steps: [
        'Home row: A R S T D H N E I O. The index fingers rest on T and N.',
        'Practise about ten minutes a day on a Colemak tutor.',
        'Repeat each lesson until it is steady before the next.',
        'Watch the screen or a layout picture, never the keys.',
        'Keep typing QWERTY for five to ten minutes every day.'
      ],
      wrong: [
        ['You move the keycaps around', 'It tempts you to look and moves the F and J bumps.']
      ],
      needs: { 'no-look': 'tutorial' },
      levels: [],
      goal: ['97% accuracy without hesitating before the next lesson', 'colemak'],
      read: ['colemakrow'],
      tutorial: { url: 'https://colemak.com/Learn', title: 'Learn - Colemak', by: 'Colemak' }
    },
    {
      id: 'steno',
      name: 'Stenography',
      track: 'layouts',
      stage: 5,
      what: 'Press several keys at once to write syllables and whole words.',
      steps: [
        'Install Plover, the free steno software.',
        'Use a keyboard that registers many keys at once.',
        'Learn the steno layout with drills.',
        'Then work through a theory textbook.'
      ],
      wrong: [
        ['Keys go missing from a chord', 'Your keyboard needs n-key rollover.'],
        ['You expect quick gains', 'Matching your old speed takes about six months to a year.']
      ],
      needs: { 'speed-1kyu': 'own' },
      levels: [['chording', 'Court reporters are certified at 225 words a minute']],
      tutorial: yt(
        'FvPUdZLJg_c',
        'Anna Sohn',
        'How to teach yourself STENOGRAPHY for the complete beginner (for free)',
        381,
        [62, 71]
      )
    }
  ]
};
