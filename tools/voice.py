# もちゃの声をまとめる（ffmpeg と numpy が必要）
# 使い方: python3 tools/voice.py <音声ファイルのフォルダ>  … snd/voice.mp3 と voice.js を作る
# 声: フリーボイス素材屋すぱらんど。「少女元気め」、dohade だけ「少年あざとい」 https://soalunashosya.jimdofree.com/ （素材だけの再配布は禁止。元のファイルはこのリポジトリに置かない）
import json, os, subprocess, sys
import numpy as np
# 場面: [(吹き出しの文字, ファイル名)]
LINES = {
 'dash': [('おっけー！', 'ok')], 'yarn': [('いくよ！', 'ikuyo')], 'bell': [('いきましょう！', 'ikimasyo')],
 'dash2': [('とりゃ！', 'torya')], 'yarnDash': [('えいや！', 'eiya')], 'yarn2': [('たあ！', 'ta')],
 'bellDash': [('ド派手にいくよ！', 'dohade')], 'bellYarn': [('ド派手にいくよ！', 'dohade')], 'nova': [('ド派手にいくよ！', 'dohade')],
 'win': [('やりました！', 'yarimashita')], 'three': [('やりました！', 'yarimashita')],
}
SR, out, at, t, idx = 44100, [], {}, 0.0, {}
for key, rows in LINES.items():
    idx[key] = []
    for text, name in rows:
        if name not in at:
            f = next(os.path.join(sys.argv[1], n) for n in os.listdir(sys.argv[1]) if n in (f'g_{name}.mp3', f'shozyo2-{name}.mp3'))
            x = np.frombuffer(subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'], capture_output=True, check=True).stdout, np.int16) / 32768
            on = np.where(np.abs(x) > 0.006)[0]; x = x[max(0, on[0] - 1300): on[-1] + 3000]; loud = np.sqrt((x[np.abs(x) > 0.02] ** 2).mean()); x = x * min(0.95 / np.abs(x).max(), 0.24 / loud)
            n = SR // 20; env = [round(float(min(1, np.sqrt((x[i:i + n] ** 2).mean()) * 4)), 2) for i in range(0, len(x), n)]
            at[name] = [round(t, 3), round(len(x) / SR, 3), env]; x = np.concatenate([x, np.zeros(int(SR * 0.25))]); out.append(x); t += len(x) / SR
        idx[key].append([text, *at[name]])
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '112k', os.path.join(root, 'snd/voice.mp3')], input=(np.concatenate(out) * 32000).astype(np.int16).tobytes(), check=True)
open(os.path.join(root, 'voice.js'), 'w').write('// tools/voice.py が書き出す。場面: [[文字, 録音の始まり(秒), 長さ, 口の開き(1/20秒ごと)]]\nexport const VOICE = ' + json.dumps(idx, ensure_ascii=False).replace(']], "', ']],\n "') + ';\n')
