import { holdCopy } from './hold-copy';

export const playCopy = {
  en: {
    exit: 'Back to the room',
    sound: 'Sound',
    openPage: 'Open page',
    hold: holdCopy.en,
    dog: {
      intro:
        'Drag to turn it, scroll to come closer. Move over it to pet it. Space squeezes it, Enter lets it fall. On the floor, drag any part of it to pick it up or throw it.',
      touchIntro:
        'Stroke it to pet it, drag beside it to turn it. Let it go, then drag any part of it to pick it up or throw it.',
      pet: 'Pet',
      squeeze: 'Squeeze',
      drop: 'Let go',
      lift: 'Pick up',
      pats: 'Pats {n}'
    },
    namecard: {
      intro:
        'Drag to turn it, Space or a double click flips it. Left and right arrows change the card. Scroll to read the small print.',
      touchIntro:
        'Drag the card to turn it, double tap to flip it. Swipe beside it for the next one, pinch to read the small print.',
      previous: 'Previous',
      turn: 'Turn over',
      next: 'Next',
      count: '{n} / {total} · {name}'
    },
    photos: {
      title: 'Camera',
      intro:
        'Drag to aim, scroll to zoom, click to take a photo. Keyboard: arrows aim, + and − zoom, Space takes the photo. Click a print to save it.',
      touchIntro: 'Drag to aim, pick a focal length, tap to take a photo. Tap a print to save it.',
      shoot: 'Take photo',
      save: 'Save photo {n}'
    },
    penlight: {
      intro:
        'Drag a penlight to pick it up and wave it. Enter toggles its glow; C changes color. Use left/right arrows to select and Space to pick up or release.',
      touchIntro:
        'Drag a penlight to pick it up and wave it. The buttons change its glow and color.',
      toggleGlow: 'Toggle glow',
      cycleColor: 'Change color',
      picked: 'Pick a penlight'
    },
    cardistry: {
      intro:
        'Watch the highlighted card, then shuffle and follow it. Click a card or press 1–3 to choose. Enter reveals your choice; Space shuffles or reveals.',
      touchIntro:
        'Watch the highlighted card, press Shuffle and follow it. Tap a card, then Reveal.',
      shuffle: 'Shuffle',
      reveal: 'Reveal',
      find: 'Find the highlighted card',
      win: 'Found it!',
      miss: 'Try again'
    },
    penspinning: {
      intro:
        'Pick up the pen, hold Space to charge, then release to spin. Press Space in the catch window. Drag to move or flick the pen; R resets.',
      touchIntro:
        'Tap the pen to pick it up. Hold Charge and let go to spin it, then press Catch in time.',
      pickUp: 'Pick up',
      charge: 'Charge',
      sonic: 'Release to spin',
      catch: 'Catch',
      drop: 'Drop',
      reset: 'Reset',
      spinning: 'Spinning',
      dropped: 'Dropped',
      caught: 'Caught'
    },
    kendama: {
      intro:
        'Pull the mouse up quickly, or click, to swing the ball up. Move under the amber ring and it drops into the cup. Keyboard: Space pulls, ← → move, 1–4 choose a cup.',
      touchIntro: 'Swipe up to swing the ball, then slide the cup under the amber ring.',
      pull: 'Pull up ↑',
      big: 'Big cup',
      small: 'Small cup',
      base: 'Base cup',
      spike: 'Spike',
      full: 'All four in a row!',
      next: 'Next:',
      streak: 'Streak',
      best: 'Best',
      close: 'So close',
      miss: 'Missed'
    },
    juggling: {
      intro:
        'Catch each ball as its ring closes on the hand: click, or press F for left and J for right. Every catch throws the ball on. The rhythm speeds up, then you get another ball.',
      touchIntro: 'Tap each time a ring closes on a hand. Every catch throws the ball on.',
      start: 'Press to start',
      reset: 'Start over',
      streak: 'Streak',
      best: 'Best',
      balls: 'Balls',
      perfect: 'Perfect',
      more: 'One more ball!',
      oops: ['Whoops!', 'Slippery hands!', 'Gravity wins!']
    },
    darts: {
      intro:
        'Aim with the mouse, hold to steady your hand, let go to throw. The dart lands on the ring. Keyboard: arrows aim, Space throws, H hides the aim helper. 301, finish on a double.',
      touchIntro:
        'Drag anywhere to aim, hold until the ring shrinks, lift to throw. 301, finish on a double.',
      remaining: 'Left',
      round: 'Round',
      bust: 'Bust',
      win: 'Checkout!',
      newGame: 'New game',
      miss: 'Miss',
      helper: 'Aim helper'
    },
    piano: {
      intro:
        'Click or tap a key, or drag for a glissando. On a keyboard, Z–M plays from C3 and Q–U from C4, with the black keys on S D G H J and 2 3 5 6 7. Hold Space to sustain, press ← or → to change octave. The chord buttons play full chords.',
      touchIntro: 'Tap the keys or slide across them. The chord buttons play full chords.',
      chord: 'Chord',
      octave: 'Octave',
      sustain: 'Sustain'
    },
    typing: {
      intro:
        'Race three typists on the monitor. Type the passage exactly; mistakes turn red and must be fixed with Backspace. Enter starts the next race.',
      touchIntro:
        'Tap the screen to open the keyboard and race three typists. Fix red letters with Backspace.',
      ready: 'Get ready',
      go: 'Go!',
      you: 'You',
      finished: 'Finished',
      place: 'Place',
      wpm: 'WPM',
      accuracy: 'Accuracy',
      best: 'Best',
      newRace: 'New race'
    },
    yoyo: {
      intro:
        'The yoyo hangs from your hand, which follows the pointer. Click or press Space to throw; it sleeps at the end of the string. Click again or flick the hand up to bind it back. Swing the hand in circles for around-the-worlds, drop it to the floor while it spins to walk the dog.',
      touchIntro:
        'Tap to throw, tap again to bring it back. Drag to swing your hand: circles go around the world, and lowering it to the floor walks the dog.',
      sleep: 'Sleeping',
      best: 'Best sleep',
      around: 'Around the world',
      walk: 'Walk the dog',
      binds: 'Binds',
      dead: 'Out of spin',
      rewind: 'Rewind'
    },
    rubik: {
      intro:
        "Drag a face to turn it, drag beside the cube to look around it. Space scrambles; the timer starts on your first turn. csTimer keys: J F = U U', I K = R R', D E = L L', H G = F F', S L = D D', W O = B B'. Backspace undoes.",
      touchIntro:
        'Swipe a face to turn it, swipe beside the cube to look around it. The timer starts on your first turn.',
      scramble: 'Scramble',
      undo: 'Undo',
      reset: 'Reset',
      time: 'Time',
      best: 'Best',
      ao5: 'ao5',
      solved: 'Solved',
      moves: 'Moves'
    }
  },
  ja: {
    exit: '部屋に戻る',
    sound: '音',
    openPage: 'ページを開く',
    hold: holdCopy.ja,
    dog: {
      intro:
        'ドラッグで向きを変え、スクロールで近づきます。犬の上でマウスを動かすとなでられます。Spaceでぎゅっと握り、Enterで手を離します。床に落ちたら、好きなところをつかんで持ち上げたり投げたりできます。',
      touchIntro:
        '犬をなぞるとなでられます。犬の外側をドラッグすると向きが変わります。手を離したあとは、好きなところをつかんで持ち上げたり投げたりできます。',
      pet: 'なでる',
      squeeze: '握る',
      drop: '手を離す',
      lift: '持ち上げる',
      pats: 'なでた回数 {n}'
    },
    namecard: {
      intro:
        'ドラッグで傾け、Spaceかダブルクリックで裏返します。左右の矢印キーで別の名刺へ。スクロールで近づくと小さな文字も読めます。',
      touchIntro:
        '名刺をドラッグで傾け、ダブルタップで裏返します。名刺の外側をスワイプすると次へ、ピンチで近づけます。',
      previous: '前へ',
      turn: '裏返す',
      next: '次へ',
      count: '{n} / {total} · {name}'
    },
    photos: {
      title: 'カメラ',
      intro:
        'ドラッグで構図を決め、スクロールでズーム、クリックで撮影。キーボードでは矢印キーで向きを変え、＋と−でズーム、Spaceで撮影。写真をクリックすると保存できます。',
      touchIntro:
        'ドラッグで構図を決め、焦点距離を選び、タップで撮影。写真をタップすると保存できます。',
      shoot: '撮る',
      save: '写真{n}を保存'
    },
    penlight: {
      intro:
        'ペンライトをドラッグすると、持ち上げて振れます。Enterで点灯・消灯、Cで色を変更。左右キーで選び、Spaceで持つ・離す。',
      touchIntro:
        'ペンライトをドラッグすると、持ち上げて振れます。点灯・消灯と色の変更はボタンでできます。',
      toggleGlow: 'つける・消す',
      cycleColor: '色を変える',
      picked: 'ペンライトを選ぶ'
    },
    cardistry: {
      intro:
        '光っているカードを覚え、シャッフル中も目で追ってください。クリックか1〜3で選び、Enterで答え合わせ。Spaceでもシャッフルと答え合わせができます。',
      touchIntro:
        '光っているカードを覚え、「シャッフル」を押して目で追います。カードをタップして「答え合わせ」。',
      shuffle: 'シャッフル',
      reveal: '答え合わせ',
      find: '光っていたカードを探す',
      win: '正解！',
      miss: 'もう一度'
    },
    penspinning: {
      intro:
        'ペンを持ち、Spaceを長押しして離すと回転。キャッチのタイミングでSpaceを押します。ドラッグで移動・フリック、Rでリセット。',
      touchIntro:
        'ペンをタップして持ちます。「力をためる」を長押しして離すと回転。タイミングよく「キャッチ」。',
      pickUp: '持つ',
      charge: '力をためる',
      sonic: '離して回す',
      catch: 'キャッチ',
      drop: '落とす',
      reset: 'リセット',
      spinning: '回転中',
      dropped: '落下',
      caught: 'キャッチ成功'
    },
    kendama: {
      intro:
        'マウスを素早く上に動かすか、クリックすると玉を引き上げます。黄色い輪の下に皿を動かすと玉が乗ります。キーボード：Spaceで引き上げ、← → で移動、1〜4で皿を選択。',
      touchIntro: '上にスワイプして玉を引き上げ、黄色い輪の下に皿を動かします。',
      pull: '上に引く ↑',
      big: '大皿',
      small: '小皿',
      base: '中皿',
      spike: 'けん先',
      full: '4つ連続成功！',
      next: '次は',
      streak: '連続',
      best: 'ベスト',
      close: '惜しい',
      miss: '失敗'
    },
    juggling: {
      intro:
        '輪が手に重なる瞬間にクリックでキャッチ。キーボードなら左手はF、右手はJ。キャッチしたボールは自動で投げ上げます。だんだん速くなり、ボールが1個増えます。',
      touchIntro: '輪が手に重なるたびにタップ。キャッチしたボールは自動で投げ上げます。',
      start: '押して開始',
      reset: '最初から',
      streak: '連続',
      best: 'ベスト',
      balls: 'ボール',
      perfect: 'ぴったり',
      more: 'もう1個追加！',
      oops: ['おっと！', '手がすべった！', '重力の勝ち！']
    },
    darts: {
      intro:
        'マウスで狙い、押し続けて手ぶれを抑え、離して投げます。矢は輪の位置に刺さります。キーボード：矢印で狙い、Spaceで投げ、Hで照準ガイドを切り替え。301、ダブルで上がり。',
      touchIntro:
        '画面のどこをドラッグしても狙えます。輪が小さくなるまで押し続け、指を離すと投げます。301、ダブルで上がり。',
      remaining: '残り',
      round: 'ラウンド',
      bust: 'バースト',
      win: 'フィニッシュ！',
      newGame: '新しいゲーム',
      miss: 'ミス',
      helper: '照準ガイド'
    },
    piano: {
      intro:
        '鍵盤はクリックかタップで鳴り、ドラッグでグリッサンドになります。キーボード：Z〜M の列が C3、Q〜U の列が C4、黒鍵は S D G H J と 2 3 5 6 7。Space長押しでサステイン、← → でオクターブ移動。コードボタンで和音を鳴らせます。',
      touchIntro: '鍵盤をタップするか、指をすべらせて弾きます。コードボタンで和音を鳴らせます。',
      chord: 'コード',
      octave: 'オクターブ',
      sustain: 'サステイン'
    },
    typing: {
      intro:
        'モニターで3人のタイピストと競争します。文章を正確に入力し、赤い文字はBackspaceで直します。Enterで次のレースへ。',
      touchIntro:
        '画面をタップするとキーボードが開き、3人のタイピストと競争できます。赤い文字はBackspaceで直します。',
      ready: '用意',
      go: 'スタート！',
      you: 'あなた',
      finished: 'ゴール',
      place: '順位',
      wpm: 'WPM',
      accuracy: '正確率',
      best: 'ベスト',
      newRace: '新しいレース'
    },
    yoyo: {
      intro:
        '手はマウスに合わせて動きます。クリックかSpaceで投げると、ストリングの先でスリープします。もう一度クリックするか、手を上に振るとバインドで戻ります。手を回せば世界一周、回転中に床へ下ろせば犬の散歩。',
      touchIntro:
        'タップで投げ、もう一度タップで戻します。ドラッグで手を振り、回せば世界一周、床まで下げれば犬の散歩。',
      sleep: 'スリープ中',
      best: '最長スリープ',
      around: '世界一周',
      walk: '犬の散歩',
      binds: 'バインド',
      dead: '回転切れ',
      rewind: 'ストリングを巻く'
    },
    rubik: {
      intro:
        "面をドラッグすると回り、キューブの外をドラッグすると見る向きが変わります。Spaceでスクランブル、最初の一手で計測開始。csTimerキー：J F = U U'、I K = R R'、D E = L L'、H G = F F'、S L = D D'、W O = B B'。Backspaceで1手戻します。",
      touchIntro:
        '面をスワイプすると回り、キューブの外をスワイプすると見る向きが変わります。最初の一手で計測開始。',
      scramble: 'スクランブル',
      undo: '1手戻す',
      reset: 'リセット',
      time: 'タイム',
      best: 'ベスト',
      ao5: 'ao5',
      solved: '完成',
      moves: '手数'
    }
  },
  th: {
    exit: 'กลับไปที่ห้อง',
    sound: 'เสียง',
    openPage: 'เปิดหน้าเว็บ',
    hold: holdCopy.th,
    dog: {
      intro:
        'ลากเพื่อหมุน เลื่อนล้อเมาส์เพื่อเข้าใกล้ เลื่อนเมาส์บนตัวเพื่อลูบ กด Space เพื่อบีบ กด Enter เพื่อปล่อยให้ตก พอตกถึงพื้นแล้ว ลากส่วนไหนก็ได้เพื่อหยิบขึ้นมาหรือโยน',
      touchIntro:
        'ปาดนิ้วบนตัวน้องหมาเพื่อลูบ ลากข้าง ๆ ตัวเพื่อหมุน กดปุ่ม “ปล่อย” ให้ตกถึงพื้น แล้วลากตรงไหนก็ได้เพื่อหยิบขึ้นมาหรือโยน',
      pet: 'ลูบ',
      squeeze: 'บีบ',
      drop: 'ปล่อย',
      lift: 'หยิบขึ้นมา',
      pats: 'ลูบแล้ว {n} ครั้ง'
    },
    namecard: {
      intro:
        'ลากเพื่อหมุนบัตร กด Space หรือดับเบิลคลิกเพื่อพลิก ปุ่มลูกศรซ้ายขวาเปลี่ยนใบ เลื่อนล้อเมาส์เพื่ออ่านตัวหนังสือเล็ก',
      touchIntro:
        'ลากบัตรเพื่อหมุน แตะสองครั้งเพื่อพลิก ปัดข้าง ๆ บัตรเพื่อดูใบถัดไป ใช้สองนิ้วซูมอ่านตัวหนังสือเล็ก ๆ',
      previous: 'ก่อนหน้า',
      turn: 'พลิกบัตร',
      next: 'ถัดไป',
      count: '{n} / {total} · {name}'
    },
    photos: {
      title: 'กล้อง',
      intro:
        'ลากเพื่อจัดมุม เลื่อนล้อเมาส์เพื่อซูม คลิกเพื่อถ่าย แล้วคลิกที่รูปเพื่อบันทึก คีย์บอร์ด: ลูกศรหันกล้อง + และ − ซูม Space ถ่ายรูป',
      touchIntro: 'ลากเพื่อจัดมุม เลือกทางยาวโฟกัส แล้วแตะเพื่อถ่าย แตะที่รูปเพื่อบันทึก',
      shoot: 'ถ่ายรูป',
      save: 'บันทึกรูปที่ {n}'
    },
    penlight: {
      intro:
        'ลากแท่งไฟเพื่อหยิบและโบก กด Enter เพื่อเปิดหรือปิดไฟ กด C เพื่อเปลี่ยนสี ใช้ลูกศรซ้ายขวาเพื่อเลือก และ Space เพื่อหยิบหรือปล่อย',
      touchIntro: 'ลากแท่งไฟเพื่อหยิบและโบก ใช้ปุ่มเพื่อเปิดปิดไฟและเปลี่ยนสี',
      toggleGlow: 'เปิดหรือปิดไฟ',
      cycleColor: 'เปลี่ยนสี',
      picked: 'เลือกแท่งไฟ'
    },
    cardistry: {
      intro:
        'จำไพ่ที่เรืองแสง แล้วมองตามตอนสับไพ่ คลิกไพ่หรือกด 1–3 เพื่อเลือก กด Enter เพื่อเฉลย หรือ Space เพื่อสับไพ่และเฉลย',
      touchIntro: 'จำไพ่ที่เรืองแสง กดสับไพ่แล้วมองตาม แตะไพ่ที่เลือก แล้วกดเฉลย',
      shuffle: 'สับไพ่',
      reveal: 'เฉลย',
      find: 'หาไพ่ที่เรืองแสง',
      win: 'ถูกต้อง!',
      miss: 'ลองอีกครั้ง'
    },
    penspinning: {
      intro:
        'หยิบปากกา กด Space ค้างแล้วปล่อยเพื่อหมุน กด Space ในจังหวะรับ ลากเพื่อขยับหรือสะบัดปากกา กด R เพื่อเริ่มใหม่',
      touchIntro: 'แตะปากกาเพื่อหยิบ กดสะสมแรงค้างไว้แล้วปล่อยเพื่อหมุน จากนั้นกดรับให้ทันจังหวะ',
      pickUp: 'หยิบ',
      charge: 'สะสมแรง',
      sonic: 'ปล่อยเพื่อหมุน',
      catch: 'รับ',
      drop: 'ปล่อยให้ตก',
      reset: 'เริ่มใหม่',
      spinning: 'กำลังหมุน',
      dropped: 'ตกแล้ว',
      caught: 'รับได้'
    },
    kendama: {
      intro:
        'ตวัดเมาส์ขึ้นเร็ว ๆ หรือคลิก เพื่อดึงลูกขึ้น แล้วเลื่อนถ้วยไปใต้วงสีเหลือง ลูกจะลงถ้วยเอง คีย์บอร์ด: Space ดึงลูก ← → เลื่อน 1–4 เลือกถ้วย',
      touchIntro: 'ปัดขึ้นเพื่อดึงลูก แล้วเลื่อนถ้วยไปใต้วงสีเหลือง',
      pull: 'ดึงขึ้น ↑',
      big: 'ถ้วยใหญ่',
      small: 'ถ้วยเล็ก',
      base: 'ถ้วยฐาน',
      spike: 'ปลายแหลม',
      full: 'ครบสี่แบบติดกัน!',
      next: 'ต่อไป:',
      streak: 'คอมโบ',
      best: 'สถิติดีสุด',
      close: 'เกือบแล้ว',
      miss: 'พลาด'
    },
    juggling: {
      intro:
        'พอวงหดมาซ้อนกับมือให้รับลูก โดยคลิกหรือกด F (มือซ้าย) กับ J (มือขวา) รับแล้วจะโยนต่อให้ทันที จังหวะจะเร็วขึ้นเรื่อย ๆ แล้วจะมีลูกเพิ่ม',
      touchIntro: 'แตะทุกครั้งที่วงหดมาซ้อนกับมือ รับแล้วจะโยนต่อให้ทันที',
      start: 'กดเพื่อเริ่ม',
      reset: 'เริ่มใหม่',
      streak: 'คอมโบ',
      best: 'สถิติดีสุด',
      balls: 'ลูกบอล',
      perfect: 'เป๊ะ',
      more: 'เพิ่มอีกหนึ่งลูก!',
      oops: ['อุ๊ย!', 'มือลื่น!', 'แพ้แรงโน้มถ่วง!']
    },
    darts: {
      intro:
        'เล็งด้วยเมาส์ กดค้างให้มือนิ่ง แล้วปล่อยเพื่อปา ลูกดอกจะปักตรงวง คีย์บอร์ด: ลูกศรเล็ง Space ปา H เปิดหรือปิดตัวช่วยเล็ง เกม 301 ต้องจบด้วยช่องดับเบิล',
      touchIntro:
        'ลากตรงไหนก็ได้เพื่อเล็ง แตะค้างจนวงเล็กลง แล้วยกนิ้วเพื่อปา เกม 301 ต้องจบด้วยช่องดับเบิล',
      remaining: 'เหลือ',
      round: 'รอบ',
      bust: 'บัสต์',
      win: 'ปิดเกม!',
      newGame: 'เริ่มใหม่',
      miss: 'พลาด',
      helper: 'ตัวช่วยเล็ง'
    },
    piano: {
      intro:
        'คลิกหรือแตะคีย์ ลากผ่านคีย์เพื่อเล่นกลิสซานโด คีย์บอร์ด: แถว Z–M คือ C3 แถว Q–U คือ C4 คีย์ดำคือ S D G H J และ 2 3 5 6 7 กด Space ค้างให้เสียงยาว ← → เลื่อนอ็อกเทฟ ปุ่มคอร์ดเล่นทั้งคอร์ด',
      touchIntro: 'แตะคีย์หรือลากนิ้วผ่านคีย์ ปุ่มคอร์ดเล่นทั้งคอร์ด',
      chord: 'คอร์ด',
      octave: 'อ็อกเทฟ',
      sustain: 'ซัสเทน'
    },
    typing: {
      intro:
        'แข่งพิมพ์กับอีกสามคนบนจอ พิมพ์ข้อความให้ตรง ตัวที่ผิดจะเป็นสีแดงและต้องแก้ด้วย Backspace กด Enter เพื่อเริ่มรอบใหม่',
      touchIntro:
        'แตะหน้าจอเพื่อเปิดคีย์บอร์ด แล้วแข่งพิมพ์กับอีกสามคน ตัวไหนแดงให้ลบด้วย Backspace แล้วพิมพ์ใหม่',
      ready: 'เตรียมตัว',
      go: 'เริ่ม!',
      you: 'คุณ',
      finished: 'เข้าเส้นชัย',
      place: 'อันดับ',
      wpm: 'WPM',
      accuracy: 'ความแม่นยำ',
      best: 'สถิติดีสุด',
      newRace: 'แข่งใหม่'
    },
    yoyo: {
      intro:
        'มือจะขยับตามเมาส์ คลิกหรือกด Space เพื่อโยนโยโย่ ลูกจะหมุนค้างที่ปลายเชือก คลิกอีกครั้งหรือสะบัดมือขึ้นเพื่อดึงกลับ ถ้าหมุนมือเป็นวงจะได้ท่า around the world ถ้าหย่อนให้แตะพื้นตอนลูกยังหมุนอยู่จะได้ท่า walk the dog',
      touchIntro:
        'แตะเพื่อโยน แตะอีกครั้งเพื่อดึงกลับ ลากเพื่อแกว่งมือ ถ้าหมุนเป็นวงจะได้ท่า around the world ถ้าหย่อนให้แตะพื้นจะได้ท่า walk the dog',
      sleep: 'กำลังหมุนค้าง',
      best: 'หมุนค้างนานสุด',
      around: 'Around the world',
      walk: 'Walk the dog',
      binds: 'ดึงกลับ',
      dead: 'หมดแรงหมุน',
      rewind: 'ม้วนกลับ'
    },
    rubik: {
      intro:
        "ลากบนหน้ารูบิกเพื่อหมุนหน้านั้น ลากด้านนอกเพื่อเปลี่ยนมุมมอง กด Space เพื่อสแครมเบิล เริ่มจับเวลาเมื่อหมุนครั้งแรก คีย์แบบ csTimer: J F = U U', I K = R R', D E = L L', H G = F F', S L = D D', W O = B B' กด Backspace เพื่อย้อนกลับ",
      touchIntro:
        'ปัดบนหน้ารูบิกเพื่อหมุนหน้านั้น ปัดด้านนอกเพื่อเปลี่ยนมุมมอง เริ่มจับเวลาเมื่อหมุนครั้งแรก',
      scramble: 'สแครมเบิล',
      undo: 'ย้อนกลับ',
      reset: 'รีเซ็ต',
      time: 'เวลา',
      best: 'สถิติดีสุด',
      ao5: 'ao5',
      solved: 'สำเร็จ',
      moves: 'จำนวนครั้งที่หมุน'
    }
  }
};

export type PlayCopy = (typeof playCopy)['en'];
