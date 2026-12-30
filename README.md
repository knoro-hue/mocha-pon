# もちゃポン！

猫のシルエットのブロックをタップで消す、縦持ちスマホ向けのパズルゲーム。三毛猫もちゃが右下から実況します。全60ステージ、広告・課金なし。

遊ぶ：<https://knoro-hue.github.io/mocha-pon/>

## 動かし方

ビルド不要です。手元では `python3 -m http.server` を実行し、表示された番号を `http://localhost:8000/` のように開きます（ファイルを直接開くと動きません）。

| ファイル | 役割 |
|---|---|
| `engine.js` | ルール（画面に触れない） |
| `levels.js` / `moves.js` | ステージの形と仕掛け / 手数 |
| `game.js` | 画面と進行 |
| `art.js` / `sound.js` | 絵（すべてコードで描画） / 音 |
| `voice.js` / `snd/voice.mp3` | もちゃのせりふと口の動き / 声 |
| `tools/voice.py` | せりふと声を作り直す |
| `tools/tune.mjs` | 自動プレイで `moves.js` を作り直す（`node tools/tune.mjs`、数分） |

進行は、遊んだ端末のブラウザに保存されます。

## 素材の出典

- 猫「もちゃ」の元の姿：[出勤無双](https://github.com/knoro-hue/shukkin-musou)
- もちゃの声：Open JTalk（[pyopenjtalk-plus](https://pypi.org/project/pyopenjtalk-plus/)）と HTS Voice "Mei"（MMDAgent Project Team、名古屋工業大学、[CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)）で合成し、高さを加工。**表示が必要なので消さないこと**
- BGM（CC0）：omfgdude [Chill lofi inspired](https://opengameart.org/content/chill-lofi-inspired)（ループ編集 qubodup）、MintoDog [Joyfully](https://opengameart.org/content/joyfully)
