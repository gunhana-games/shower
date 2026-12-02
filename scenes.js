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
  yuzame:   { name: '湯冷め',             img: null, words: ['迷いすぎた', '裸で30秒は長い'] },                      // 30秒以上
  sekkachi: { name: 'せっかち',           img: null, words: ['反射で浴びた', '考える前に浴びた'] },                  // 1秒以内
  nandatta: { name: '確認とは何だったのか', img: null, words: ['3回も確かめたのに', '手の感覚、どこへ'] },           // 3回確認して凍結か熱湯
  zorome:   { name: 'ゾロ目の湯',         img: null, words: ['なんか得した', '今日はいい日かも'] },                  // 33.3℃など
  seven:    { name: 'ラッキーセブン',     img: null, words: ['時間だけは大当たり', '運をここで使った'] }             // 秒の小数が .77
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
