# もちゃの声をまとめる。python3 tools/voice.py <録音の入ったフォルダ>（ffmpeg と numpy が必要）
# 録音は、下の表の2番目と同じ名前（やったーー！.mp3 など。記号は無視）で置く。録音がないせりふは、吹き出しだけになる
import json, os, re, subprocess, sys, unicodedata
import numpy as np
# 種類: [(吹き出しの文字, 録音の名前)]
LINES = {
 'title': [('やっほー！', 'やっほー')],
 'start': [('始まるよ〜！', '始まるよ'), ('準備はいいかな？', '準備はいいかな')],
 'good': [('その調子、その調子！', 'その調子その調子'), ('わお！', 'わお'), ('うわあ♪', 'うわあ')],
 'dash': [('ロケットできた！', 'おっ'), ('ひらめいた！ロケット！', 'ひらめいた')],
 'yarn': [('ばくだん、できたよ！', 'おおー')],
 'bell': [('大当たり〜！にじ玉！', '大当たり')],
 'fly': [('えい！', 'えい'), ('とー！', 'とー'), ('ゴー！', 'ゴー')],
 'boom': [('ひゃーっ！', 'ひゃーっ')],
 'beam': [('ぱんぱかぱーん！', 'ぱんぱかぱーん')],
 'combo': [('すごい、すごい！', 'すごいすごい'), ('エクセレント！', 'エクセレント')],
 'big': [('ばんざーい！', 'ばんざーい'), ('嬉しい！', '嬉しい')],
 'box': [('よっ！', 'よっ')],
 'fish': [('いっただっきまーす！', 'いっただっきまーす')],
 'goal': [('やったね！', 'やったね')],
 'five': [('あとちょっと〜！', 'あとちょっと')],
 'one': [('ちょっとマズイかも…', 'ちょっとマズイかも')],
 'no': [('あれっ？', 'あれっ'), ('ん〜？', 'ん')],
 'idle': [('ヒントだよ', 'ヒントだよ')],
 'sleep': [('ふわ〜あ…', 'ふわあ')],
 'mix': [('ちょっと待って！', 'ちょっと待って')],
 'punch': [('えい！', 'えい')],
 'win': [('やったーー！', 'やったーー'), ('よくできました！', 'よくできました')],
 'three': [('満点！', '満点'), ('大正解！', '大正解')],
 'lose': [('そんなあー…', 'そんなあー'), ('残念…', '残念')],
 'poke': [('にゃー', 'にゃー'), ('はいは〜い♪', 'はいはい'), ('えへへ…', 'えへへ')],
}
norm = lambda s: re.sub(r'[^\w]', '', unicodedata.normalize('NFKC', s)).replace('ー', '').replace('_', '')
SR, out, idx, t, miss = 32000, [], {}, 0.0, []
src = sys.argv[1] if len(sys.argv) > 1 else None
have = {norm(os.path.splitext(f)[0]): os.path.join(r, f) for r, _, fs in os.walk(src) for f in fs if re.search(r'\.(mp3|wav|ogg|m4a)$', f, re.I)} if src else {}
for key, rows in LINES.items():
    idx[key] = []
    for text, name in rows:
        f = have.get(norm(name))
        if not f: miss.append(name); idx[key].append([text, None, round(0.35 + len(text) * 0.09, 2), None]); continue
        raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'], capture_output=True, check=True).stdout
        x = np.frombuffer(raw, np.int16).astype(float) / 32768; on = np.where(np.abs(x) > 0.012)[0]; x = x[max(0, on[0] - 300): on[-1] + 1600]; x = x / np.abs(x).max() * 0.85
        n = SR // 20; env = [round(float(min(1, np.sqrt((x[i:i + n] ** 2).mean()) * 4)), 2) for i in range(0, len(x), n)]
        idx[key].append([text, round(t, 3), round(len(x) / SR, 3), env]); x = np.concatenate([x, np.zeros(int(SR * 0.2))]); out.append(x); t += len(x) / SR
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
if out: subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '80k', os.path.join(root, 'snd/voice.mp3')], input=(np.concatenate(out) * 32000).astype(np.int16).tobytes(), check=True)
open(os.path.join(root, 'voice.js'), 'w').write('// tools/voice.py が書き出す。種類: [[文字, 録音の始まり(秒)か null, 長さ, 口の開き(1/20秒ごと)か null]]\nexport const VOICE = ' + json.dumps(idx, ensure_ascii=False).replace(']], "', ']],\n "') + ';\n')
print('録音なし:', '、'.join(dict.fromkeys(miss)) or 'なし')
