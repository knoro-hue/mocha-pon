# もちゃポン！

同じ毛色の猫をタップで消す、縦持ちスマホ向けのパズルゲーム。全60ステージ、広告・課金なし。

遊ぶ：<https://knoro-hue.github.io/mocha-pon/>

## 動かし方

ビルド不要です。手元では `python3 -m http.server` を実行し、表示された番号を `http://localhost:8000/` のように開きます（ファイルを直接開くと動きません）。

| ファイル | 役割 |
|---|---|
| `engine.js` | ルール（画面に触れない） |
| `levels.js` / `moves.js` | ステージの形と仕掛け / 手数 |
| `game.js` | 画面と進行 |
| `art.js` / `sound.js` | 絵 / 音 |
| `tools/tune.mjs` | 自動プレイで `moves.js` を作り直す（`node tools/tune.mjs`、数分） |

進行は、遊んだ端末のブラウザに保存されます。

## 素材の出典

- 猫の3Dモデル「もちゃ」：[出勤無双](https://github.com/knoro-hue/shukkin-musou)
- 猫の歩き・走りの動き：Khronos [glTF Sample Assets の Fox](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/Fox)（動き tomkranis、変換 @AsoboStudio・@scurest）を猫に合わせて加工。[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。**表示が必要なので消さないこと**
- BGM（CC0）：omfgdude [Chill lofi inspired](https://opengameart.org/content/chill-lofi-inspired)（ループ編集 qubodup）、MintoDog [Joyfully](https://opengameart.org/content/joyfully)
