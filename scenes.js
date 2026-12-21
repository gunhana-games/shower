// 調整する数値
const PARAM = {
  goal: 40.0,      // 目標の温度
  delay: 0.5,      // 蛇口を回してから温度が動き始めるまで（秒）
  lag: 0.45,       // 温度が追いつくゆっくりさ（秒）
  settle: 1.0,     // 「浴びる」を押してから、残りのお湯が届くまで（秒）
  turn: 300,       // 蛇口が回る角度
  checks: 3,       // 「手で確かめる」の回数
  full: [100, 95, 90, 85],   // 確かめた回数（0〜3回）ごとの満点
  minus: 1,        // 40℃から0.1℃ずれるごとに引く点
  freeTime: 5,     // この秒数までは時間で引かない
  perSec: 1,       // そのあと1秒ごとに引く点
  peek: 1.0,       // 確かめた温度が見えている秒数
  coldBelow: 32,   // これより下は「凍結」
  goodMin: 39, goodMax: 41,   // この間は「極楽」（その下は「ぬるい」）
  hotAbove: 46,    // これより上は「熱湯」（極楽との間は「あちち」）
  steamFrom: 46,   // 湯気が出はじめる温度
  slow: 30,        // これ以上迷うと「湯冷め」（秒）
  fast: 1.0,       // これ以内に浴びると「せっかち」（秒）
  coldMin: 0,  coldMax: 18,   // 水の温度（毎回この間で変わる）
  hotMin: 50,  hotMax: 100    // お湯の温度（毎回この間で変わる）
};

// 結果の場面。img は絵（null なら蛇口のお風呂場に tint の色をのせる）、sounds は鳴らす音
const SCENES = {
  cold:     { name: '凍結', img: 'images/cold.webp',    tint: '#1440b080', sounds: ['cold'], words: ['つめたっ！！！', '心臓が止まる', '修行かな？', 'ヒィッ！！', '滝行はじめました', '息ができない', '給湯器、寝てる？', 'お湯の方ひねった？'] },
  lukewarm: { name: 'ぬるい', img: 'images/lukewarm.webp',tint: '#5a8fd04d', sounds: ['good'], words: ['ぬるっ……', '風邪ひくやつ', 'プールの帰りかな', '出るに出られない', '給湯器の本気が見たい', '体温に負けてる', 'あと一歩の勇気', 'これはこれで…いや寒い'] },
  perfect:  { name: '極楽', img: 'images/perfect.webp', tint: '#ffd06b4d', sounds: ['perfect'], words: ['極楽〜〜〜', 'いい湯だな〜', '生き返る〜', '今日の疲れ、流れた', 'ずっとここにいたい', '温度の職人', '思わず鼻歌'] },
  warm:     { name: 'あちち', img: 'images/warm.webp',    tint: '#ff6a1a55', sounds: ['good'], words: ['あちちっ', '肌が赤くなってきた', '我慢くらべかな', '江戸っ子の湯', '背中がヒリヒリ', '1回よけた', '足の先から慣らそう', 'おじいちゃんの好きな温度'] },
  hot:      { name: '熱湯', img: 'images/hot.webp',     tint: '#d9200066', sounds: ['hot'], words: ['あっっっつ！！！', '皮がむける！！', 'ゆでだこ完成', '殺菌されてる', 'カップ麺が作れる', 'ぎゃああああ', '浴槽まで逃げた', '誰か水！！！'] },
  god:      { name: '神の湯加減', img: 'images/god.webp'    , tint: '#ffd06b4d', sounds: ['perfect', 'good'], words: ['給湯器の生まれ変わり', '全人類が認めた', '後光がさしている'] }
};

// 隠し結果（条件はゲームの中では教えない）。上にあるものほど優先
// img は専用の絵（null なら温度の段階の絵のまま）
const SECRETS = {
  miracle:  { name: '野生の勘',           img: 'images/miracle.webp', words: ['手が温度を覚えている', 'もはや給湯器'] },              // 確かめずに40.0℃
  full:     { name: '水道代が泣いている', img: 'images/full.webp', words: ['滝かな？', '今月の請求がこわい'] },                    // 両方全開
  dry:      { name: '何もしてない',       img: 'images/dry.webp', words: ['ただ裸で立っている', '何しに来たの？'] },              // 両方閉めて浴びる
  // ↓ m: 1 の3つは、月額メンバー（おやつプランから）だけに出る。入れていない人には出ないので、今までの結果は変わらない
  gensen:   { name: '源泉かけ流し',       m: 1, img: 'images/gensen.webp', words: ['加水なし、加減もなし', '効能：やけど'] },       // お湯だけを出して浴びる
  mizuburo: { name: '水風呂',             m: 1, img: 'images/mizuburo.webp', words: ['ととのった〜', 'サウナ、入ってないよね？'] }, // 水だけを出して浴びる
  kamihitoe:{ name: '紙一重',             m: 1, img: 'images/kamihitoe.webp', words: ['あと0.1℃だった', '指1本ぶんの差'] },        // 40.0℃から0.1℃だけずれる
  yuzame:   { name: '湯冷め',             img: null, words: ['迷いすぎた', '裸で30秒は長い'] },                      // 30秒以上
  sekkachi: { name: 'せっかち',           img: null, words: ['反射で浴びた', '考える前に浴びた'] },                  // 1秒以内
  nandatta: { name: '確認とは何だったのか', img: null, words: ['3回も確かめたのに', '手の感覚、どこへ'] },           // 3回確認して凍結か熱湯
  zorome:   { name: 'ゾロ目の湯',         img: null, words: ['なんか得した', '今日はいい日かも'] },                  // 33.3℃など
  seven:    { name: 'ラッキーセブン',     img: null, words: ['時間だけは大当たり', '運をここで使った'] }             // 秒の小数が .77
};

// 場所。m は要る段（0＝だれでも、2＝月額メンバーのごはんプランから）。best は記録の保存キー（場所ごとに別）
// room はハンドルなしの絵、handles はハンドルの絵（cut: true なら、ハンドルだけを切り抜いてある絵）、taps はハンドルの中心（お湯・水。絵の上の位置）
// shift は絵を左へずらす量（蛇口をまん中に見せる）、water はお湯の出る所と落ち方（画面の上の位置。r＝出口の半径、wide＝広がり、fall＝落ちる長さ）
// cold は水の温度の幅（なければ PARAM のまま）。hint は回す前に出す一言。go はボタン、pour は浴びている間の文字
const PLACES = {
  bath:  { name: 'お風呂場', m: 0, best: 'shower-best7', room: 'images/room.webp', handles: 'images/handles.webp', taps: [[349, 1081], [810, 1080]], shift: 0,
           water: { x: 559, y: 236, r: 70, wide: 330, fall: 1220 }, go: '浴びる', pour: 'ジャーーー……' },
  // 朝の洗面台：お湯の管に、夜のあいだに冷えた水がたまっている。お湯の蛇口から pipe ぶん（全開で何秒か。毎回この間で変わる）流しきるまで、お湯の側からも水が出る
  //   warm は流しきってからお湯になりきるまでの量。お湯が来ると、fog の所（鏡。at は四すみ、bottom は下の端）がくもる
  basin: { name: '朝の洗面台', m: 2, best: 'shower-best7-basin', room: 'images/basin.webp', handles: 'images/basin-handles.webp', cut: true, taps: [[336, 766.5], [794, 766.5]], shift: 0,
           water: { x: 568, y: 985, r: 14, wide: 20, fall: 330 }, go: '顔を洗う', pour: 'バシャバシャ……',
           cold: [0, 8], pipe: { min: 1.5, max: 2.5, warm: .7 }, fog: { bottom: 523, at: [[211, 0], [911, 0], [911, 523], [211, 523]] },
           hint: 'お湯の蛇口も、はじめは冷たい' },
  // 露天風呂のかけ湯：風が吹いている間は、お湯が体に届くまでに chill ℃（毎回この間で変わる）冷める。風は gust 秒吹いて、calm 秒やむ。ramp は強まる・弱まるゆっくりさ
  roten: { name: '露天風呂', m: 2, best: 'shower-best7-roten', room: 'images/roten.webp', handles: 'images/roten-handles.webp', cut: true, taps: [[254.5, 735.5], [868, 735]], shift: 58,
           water: { x: 496, y: 995, r: 16, wide: 24, fall: 290 }, go: 'かけ湯する', pour: 'ザバーーー……',
           cold: [0, 6], wind: { chill: [3, 7], gust: [2.2, 3.4], calm: [1.8, 2.6], ramp: .35 },
           hint: '風が吹くと、お湯が冷める' }
};

// お風呂場でない場所の、結果の光（blend は重ね方、colors は上から下への色）
const LIGHTS = {
  cold:     { blend: 'multiply', colors: ['#9cc8ff', '#2c5cc4'] },
  lukewarm: { blend: 'multiply', colors: ['#d6e8fb', '#7ba2cf'] },
  perfect:  { blend: 'hard-light', colors: ['#ffc85099', '#ff9a2099'] },
  warm:     { blend: 'multiply', colors: ['#ffc49a', '#dd6a30'] },
  hot:      { blend: 'multiply', colors: ['#ff7d5c', '#b41a08'] },
  god:      { blend: 'hard-light', colors: ['#ffe070cc', '#ffb020cc'] }
};

// 浴室の明かり（月額メンバーのおやつプランから）。blend は重ね方、alpha は濃さ、colors は上から下への色（round なら、まん中から外への色）
const LAMPS = {
  yuhi:   { name: 'いつもの', m: 0 },
  tsuki:  { name: '月夜', m: 1, blend: 'color', alpha: .78, colors: ['#3f6fd8', '#23408f'] },
  neon:   { name: 'ネオン', m: 1, blend: 'color', alpha: .8, colors: ['#ff3fb4', '#8a4dff', '#19d3ff'] },
  rosoku: { name: 'ろうそく', m: 1, blend: 'multiply', alpha: 1, round: true, colors: ['#ffd9a0', '#b0642a', '#2a1206'] }
};

// 効果音（sounds フォルダの mp3。効果音ラボ https://soundeffect-lab.info/ ）
// volume は 0〜1。素材の大きさを測って控えめにそろえた値
const SOUNDS = {
  turn:    { file: 'wipe1',           volume: .35 },   // 蛇口を回す
  shower:  { file: 'bath-shower1',    volume: .6 },    // お湯が出ている間
  pour:    { file: 'sprinkle-water1', volume: .8 },    // 浴びる
  hot:     { file: 'scream1',         volume: .5 },    // 熱湯
  cold:    { file: 'shivering1',      volume: .8 },    // 冷水
  good:    { file: 'bath-thapon1',    volume: .8 },    // 惜しい
  perfect: { file: 'bathtub1',        volume: 1 }      // 40.0℃ぴったり
};
