# 40.0℃にして浴びろ

赤と青の蛇口を回して、シャワーを40.0℃にして浴びろ。お湯は遅れて変わる。確かめるほど点が減る。
ブラウザで遊べる無料ゲームです。

▶ **遊ぶ：https://gunhana.com/shower/**

## ファイル

- `index.html` … ゲーム本体
- `scenes.js` … 数値・結果の場面・隠し結果のデータ
- `images/` … 背景・ハンドル・結果の絵（くわしくは下の表）
- `sounds/` … 効果音（[効果音ラボ](https://soundeffect-lab.info/)）
- `ogp.png` / `icon.png` … SNSのカード画像とアイコン（`tools/make_ogp.py` で作成）

## 素材

| 素材 | 作者・作り方 | ライセンス・出どころ |
|---|---|---|
| `room` `handles` と、結果の絵（`cold` `lukewarm` `perfect` `warm` `hot` `god` `miracle` `full` `dry`） | 画像生成AIで作成 | 自作 |
| かくし結果の絵（`gensen` 源泉かけ流し・`mizuburo` 水風呂・`kamihitoe` 紙一重） | ChatGPT の画像生成で作成 | 自作 |
| 新しい場所の絵（`basin` `basin-handles` 朝の洗面台・`roten` `roten-handles` 露天風呂） | ChatGPT の画像生成で作成（ハンドルは切り抜き） | 自作 |
| 効果音（`sounds/`） | 効果音ラボ | [効果音ラボ](https://soundeffect-lab.info/) の利用規約による（表示は任意） |

## ほかの言語（英語・中国語・韓国語）

- 最初の画面のボタン（`data-gh-lang`）で切りかわる。`lang/` と `howto/<言語>/` は道具で作った物なので、手で直さない。
- 訳の元は `アプリ/tools/lang/dict/shower-game/`。作り方は `アプリ/tools/lang/書き方.md`。文や遊び方を変えたら、訳も足して作り直す。
- `lang/` の書体は Google Fonts の物（SIL Open Font License 1.1 など。作者と出どころは `lang/LICENSE.txt`）。
