# もちゃの声を作る。pip install pyopenjtalk-plus scipy のあと python3 tools/voice.py（ffmpeg も必要）
# せりふを変えたらこれを実行し直す。別の声の録音に差し替えるときは、同じ並びで voice.mp3 と voice.js を作ればよい
import json, os, subprocess
import numpy as np, pyopenjtalk
from scipy.io import wavfile
from scipy.signal import resample_poly
# 種類: [(画面の文字, 読み)]
LINES = {
 'title': [('もちゃポン！', 'もちゃ、ぽん！')],
 'start': [('いくよー！', 'いくよお！'), ('よーし、がんばろう！', 'よおし、がんばろう！'), ('今日もポンポンするよ！', 'きょうも、ぽんぽんするよ！')],
 'good': [('いいね！', 'いいねえ！'), ('その調子！', 'そのちょうし！'), ('じょうずー！', 'じょうず！'), ('ポンっ！', 'ぽん！')],
 'dash': [('ロケットできた！', 'ロケット、できた！'), ('ロケット、とうじょう！', 'ロケット、とうじょう！')],
 'yarn': [('ばくだん、できたよ！', 'ばくだん、できたよ！')],
 'bell': [('にじ玉！すごーい！', 'にじだま！すごおい！')],
 'fly': [('はっしゃー！', 'はっしゃあ！'), ('とんでけー！', 'とんでけえ！'), ('びゅーん！', 'びゅうん！')],
 'boom': [('どっかーん！', 'どっかあん！')],
 'beam': [('みんな、あつまれー！', 'みんな、あつまれえ！')],
 'combo': [('がったい！', 'がったい！'), ('すごいの来たー！', 'すごいの、きたあ！')],
 'big': [('いっぱい消えたー！', 'いっぱい、きえたあ！'), ('きもちいいー！', 'きもちいい！')],
 'box': [('箱、こわれた！', 'はこ、こわれた！')],
 'fish': [('おさかな、ゲット！', 'おさかな、ゲット！')],
 'goal': [('ひとつ達成！', 'ひとつ、たっせい！'), ('あとちょっと！', 'あと、ちょっと！')],
 'five': [('のこり5手だよ！', 'のこり、ごて、だよ！')],
 'one': [('さいごの1手…！', 'さいごの、いって！')],
 'no': [('そこは消えないよ', 'そこわ、きえないよ'), ('となりに仲間がいないよ', 'となりに、なかまが、いないよ')],
 'idle': [('ここ、どうかな？', 'ここ、どうかな？'), ('ゆっくりでいいよ', 'ゆっくりで、いいよ')],
 'sleep': [('ねむくなってきた…', 'ねむく、なってきた')],
 'mix': [('まぜまぜー！', 'まぜまぜえ！')],
 'punch': [('えいっ！', 'えい！')],
 'win': [('クリアー！やったね！', 'クリアー！やったね！'), ('やったー！', 'やったあ！')],
 'three': [('星みっつ！天才！', 'ほし、みっつ！てんさい！')],
 'lose': [('くやしいー！もう1回！', 'くやしい！もういっかい！')],
 'poke': [('なあに？', 'なあに？'), ('くすぐったいよー', 'くすぐったいよお'), ('にゃっ！', 'にゃ！')],
}
SR, out, idx, t = 24000, [], {}, 0.0
for key, rows in LINES.items():
    idx[key] = []
    for text, read in rows:
        x, sr = pyopenjtalk.tts(read, speed=0.98, half_tone=4.5)
        x = resample_poly(x, 100, 236).astype(np.float64)  # 48k→24k と同時に約1.18倍へ。声を小さな子の太さにする
        on = np.where(np.abs(x) > 250)[0]; x = x[max(0, on[0] - 240): on[-1] + 1200]
        x = x / np.abs(x).max() * 0.85; x = np.tanh(x * 1.6) / np.tanh(1.6)
        n = SR // 20; env = [round(float(min(1, np.sqrt((x[i:i + n] ** 2).mean()) * 3.2)), 2) for i in range(0, len(x), n)]
        idx[key].append([text, round(t, 3), round(len(x) / SR, 3), env])
        x = np.concatenate([x, np.zeros(int(SR * 0.2))]); out.append(x); t += len(x) / SR
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
wav = os.path.join(root, 'voice.tmp.wav'); wavfile.write(wav, SR, (np.concatenate(out) * 32000).astype(np.int16))
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', wav, '-b:a', '64k', os.path.join(root, 'snd/voice.mp3')], check=True); os.remove(wav)
open(os.path.join(root, 'voice.js'), 'w').write('// tools/voice.py が書き出す。種類: [[文字, 始まり(秒), 長さ, 口の開き(1/20秒ごと)]]\nexport const VOICE = ' + json.dumps(idx, ensure_ascii=False).replace('], [[', '],\n[[').replace('"], "', '"],\n "') + ';\n')
print(round(t, 1), 'sec', sum(map(len, LINES.values())), 'lines')
