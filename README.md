# もちゃポン！

猫のシルエットのブロックをタップで消す、縦持ちスマホ向けのパズルゲーム。三毛猫もちゃが左下から見守り、必殺を発動した時とクリアした時に声を出します。全60ステージのパズルで稼いだコインで、猫と犬の町を作れます。広告・課金なし。

遊ぶ：<https://knoro-hue.github.io/mocha-pon/>

## 動かし方

ビルド不要です。手元では `python3 -m http.server` を実行し、表示された番号を `http://localhost:8000/` のように開きます（ファイルを直接開くと動きません）。

| ファイル | 役割 |
|---|---|
| `engine.js` | ルール（画面に触れない） |
| `levels.js` / `moves.js` | ステージの形と仕掛け / 手数 |
| `game.js` | 画面と進行 |
| `art.js` / `sound.js` | 絵（すべてコードで描画） / 音 |
| `voice.js` / `snd/voice.mp3` | もちゃのせりふと口の動き / 声（まとめたとき） |
| `tools/voice.py` | せりふの表と、書き出した声をまとめる |
| `wear.js` / `room.js` | 着せ替えの服 / 友達・家具の一覧と、3Dが使えない端末用の平らな部屋 |
| `room3.js` / `owner.js` | 3Dのおへや（もちゃのひとり遊び） / かいぬしの3Dモデル |
| `story.js` | 町づくりのお話（全10章・46施設の順番と、その後ずっと続くランクアップ、せりふ、値段、場所）と、町の設計図 |
| `inside.js` / `inside2.js` | 施設の内装と、住民がいられる場所（席・カウンター・ベッドなど） |
| `town.js` / `lib/three.js` | まち（主画面。斜め見下ろしの3D、アニメ塗り。住民は二足歩行で、行き先を自分で選ぶ） / 3D表示のライブラリ（three.js r188 から必要分を抜粋、MIT License） |
| `stages.js` | 21〜50面の盤・目標・手数・難しさ（`tools/make.mjs` が書き出す） |
| `tools/make.mjs` / `tools/bots.mjs` / `tools/report.json` | 面の自動生成と選別（`node tools/make.mjs 21 50`、約7分。3つ目に `24,31` と書くとその面だけ作り直す） / 上手なAIと大きい塊を押すだけのAI / 面ごとの勝率の一覧 |
| `tools/test.mjs` | ルールの自動テスト |
| `tools/tune.mjs` | 自動プレイで `moves.js` を作り直す（`node tools/tune.mjs`、数分） |

進行は、遊んだ端末のブラウザに保存されます。

## 素材の出典

- 猫「もちゃ」の元の姿：[出勤無双](https://github.com/knoro-hue/shukkin-musou)
- BGM（すべて CC0、メニューの「BGMをえらぶ」で町とパズル別々に切り替え）
  - おうちじかん（`snd/home2.mp3`）：heartade [Children's Game Music 3 - Home](https://opengameart.org/content/childrens-game-music-3-home)
  - ひなたぼっこ（`snd/cozy.mp3`）：MintoDog [Cozy Puzzle In-Game 1](https://opengameart.org/content/cozy-puzzle-in-game-1)
  - だんろのそば（`snd/guitar.mp3`）：ShggothSlave [Calm fireplace guitar song](https://opengameart.org/content/calm-fireplace-guitar-song)
  - ピクニック（`snd/picnic.mp3`）：heartade [Children's Game Music 1 - Picnic](https://opengameart.org/content/childrens-game-music-1-picnic)
  - おんせんの町（`snd/onsen.mp3`）：Kistol [Hot Springs Town](https://opengameart.org/content/hot-springs-town)
  - こうえんの一日（`snd/park.mp3`）：SterlingRay [Day in the Park](https://opengameart.org/content/day-in-the-park)
  - よふかしローファイ（`snd/home.mp3`）：omfgdude（ループ編集 qubodup） [Chill lofi inspired](https://opengameart.org/content/chill-lofi-inspired)
  - うきうき（`snd/result.mp3`）：MintoDog [Joyfully](https://opengameart.org/content/joyfully)
  - 曲の追加：`sound.js` の `SONGS` に1行足す。前後0.3秒の余白をつけたファイルはループの長さ（秒）、余白なしは0を書く

## テストモードとセーブ
- メニューの「テストモード」：コイン無限、お話の途中や完成した町への移動、住民の全員配置、負荷テスト。保存先は本番と別（`mocha-pon-test`）
- セーブ：`save.js`。端末への自動保存（`mocha-pon-1`）のほか、引き継ぎリンク・コード・ファイルで別のブラウザへ移せる。リンクの `#` より後ろはサーバーへ送られない。サーバー保存はしていないので、GitHub 版は端末どうしの自動同期はしない
- 画質：自動／きれい／ふつう／かるい。自動は、カクつきが続くと1段ずつ下げる

## 声
もちゃの声は、フリーボイス素材屋すぱらんど。/すぱるな瀟洒（https://soalunashosya.jimdofree.com/）のボイス。素材だけの再配布は禁止されているため、`snd/voice.mp3` をゲームの外で使ったり配ったりしないでください。`tools/voice.py` で `snd/voice.mp3` と `voice.js` にまとめる。
