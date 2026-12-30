# もちゃの声をまとめる（ffmpeg と numpy が必要）
# 1. python3 tools/voice.py --script せりふ.txt  … VOICEVOX の「テキスト読み込み」用の表を書き出す
# 2. VOICEVOX で読み込み、「音声書き出し」（1つずつ）で保存する。先頭の番号 001_ 002_ … が下の表の順番になる
# 3. python3 tools/voice.py <保存したフォルダ>  … snd/voice.mp3 と voice.js を作る。声がないせりふは吹き出しだけになる
import json, os, re, subprocess, sys
import numpy as np
WHO = 'ずんだもん（あまあま）'
# 種類: [(吹き出しの文字, 読み)]
LINES = {
 'title': [('もちゃポンにゃ！', 'もちゃぽん、にゃ！')],
 'start': [('はじめるにゃ！', 'はじめるにゃ！'), ('いっしょにポンするにゃ！', 'いっしょに、ぽんするにゃ！'), ('がんばるにゃ！', 'がんばるにゃ！')],
 'good': [('いいにゃ！', 'いいにゃ！'), ('その調子にゃ！', 'そのちょうしにゃ！'), ('じょうずにゃ！', 'じょうずにゃ！')],
 'dash': [('ロケットできたにゃ！', 'ろけっと、できたにゃ！'), ('ロケットにゃ！', 'ろけっとにゃ！')],
 'yarn': [('ばくだんにゃ！', 'ばくだんにゃ！')],
 'bell': [('にじ玉にゃ！すごいにゃ！', 'にじだまにゃ！すごいにゃ！')],
 'fly': [('発射にゃー！', 'はっしゃにゃー！'), ('いくにゃー！', 'いくにゃー！')],
 'boom': [('どっかーんにゃ！', 'どっかーん、にゃ！')],
 'beam': [('みんな集まるにゃー！', 'みんな、あつまるにゃー！')],
 'combo': [('合体にゃー！', 'がったいにゃー！'), ('すごすぎるにゃ！', 'すごすぎるにゃ！')],
 'big': [('いっぱい消えたにゃ！', 'いっぱい、きえたにゃ！'), ('気持ちいいにゃー！', 'きもちいいにゃー！')],
 'box': [('こわれたにゃ！', 'こわれたにゃ！')],
 'fish': [('おさかなにゃー！', 'おさかなにゃー！')],
 'goal': [('ひとつできたにゃ！', 'ひとつ、できたにゃ！'), ('あとちょっとにゃ！', 'あと、ちょっとにゃ！')],
 'five': [('あと5手にゃ！', 'あと、ごてにゃ！')],
 'one': [('さいごの1手にゃ…！', 'さいごの、いってにゃ！')],
 'no': [('そこは消えないにゃ', 'そこは、きえないにゃ'), ('ちがうにゃ？', 'ちがうにゃ？')],
 'idle': [('ここ、どうにゃ？', 'ここ、どうにゃ？'), ('ゆっくりでいいにゃ', 'ゆっくりで、いいにゃ')],
 'sleep': [('ねむいにゃ…', 'ねむいにゃあ')],
 'mix': [('まぜまぜにゃー！', 'まぜまぜにゃー！')],
 'punch': [('えいにゃ！', 'えい、にゃ！')],
 'win': [('やったにゃー！', 'やったにゃー！'), ('クリアにゃ！', 'くりあにゃ！')],
 'three': [('星みっつにゃ！天才にゃ！', 'ほし、みっつにゃ！てんさいにゃ！')],
 'lose': [('くやしいにゃ…もう1回にゃ！', 'くやしいにゃ。もういっかいにゃ！')],
 'poke': [('なんにゃ？', 'なんにゃ？'), ('くすぐったいにゃ〜', 'くすぐったいにゃー'), ('にゃっ！', 'にゃっ！')],
}
if len(sys.argv) > 2 and sys.argv[1] == '--script':
    open(sys.argv[2], 'w', encoding='utf-8', newline='\r\n').write(''.join(f'{WHO},{y}\n' for r in LINES.values() for _, y in r)); sys.exit()
SR, out, idx, t, miss, no = 32000, [], {}, 0.0, [], 0
src = sys.argv[1] if len(sys.argv) > 1 else None
have = {int(m[1]): os.path.join(r, f) for r, _, fs in os.walk(src) for f in fs if (m := re.match(r'(\d+)_.*\.(mp3|wav|ogg|m4a)$', f, re.I))} if src else {}
for key, rows in LINES.items():
    idx[key] = []
    for text, _ in rows:
        no += 1; f = have.get(no)
        if not f: miss.append(text); idx[key].append([text, None, round(0.35 + len(text) * 0.09, 2), None]); continue
        raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'], capture_output=True, check=True).stdout
        x = np.frombuffer(raw, np.int16).astype(float) / 32768; on = np.where(np.abs(x) > 0.012)[0]; x = x[max(0, on[0] - 300): on[-1] + 1600]; x = x / np.abs(x).max() * 0.85
        n = SR // 20; env = [round(float(min(1, np.sqrt((x[i:i + n] ** 2).mean()) * 4)), 2) for i in range(0, len(x), n)]
        idx[key].append([text, round(t, 3), round(len(x) / SR, 3), env]); x = np.concatenate([x, np.zeros(int(SR * 0.2))]); out.append(x); t += len(x) / SR
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
if out: subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '80k', os.path.join(root, 'snd/voice.mp3')], input=(np.concatenate(out) * 32000).astype(np.int16).tobytes(), check=True)
open(os.path.join(root, 'voice.js'), 'w').write('// tools/voice.py が書き出す。種類: [[文字, 録音の始まり(秒)か null, 長さ, 口の開き(1/20秒ごと)か null]]\nexport const VOICE = ' + json.dumps(idx, ensure_ascii=False).replace(']], "', ']],\n "') + ';\n')
print('声なし:', '、'.join(dict.fromkeys(miss)) or 'なし')
