# もちゃのせりふを VOICEVOX CORE で読み上げて、001_v.wav … に書き出す
# 使い方: python3 tools/say.py <書き出すフォルダ> <libvoicevox_onnxruntime.so> <open_jtalk_dic のフォルダ> <0.vvm> <15.vvm>
# そのあと python3 tools/voice.py <書き出したフォルダ> でゲームに入れる。声は「VOICEVOX:ずんだもん」（クレジットの表記が必要）
import math, os, re, sys, wave
import numpy as np
# 1行 = 読み | 1音ごとの高さ 0〜9（ッ は -） | 1音ごとの長さ（ - 短い . ふつう + 長い * とても長い） | 速さ | 声の種類
# 声の種類: 3=元気 1=あまえる 7=すねる 75=ねむい 76=なきそう
LINES = """
ロケ'ット/デ'キタニャアア | 28-1 731962 | .*.. +..*++ | 1.16 | 3
ロケ'ットニャアア | 29-3 962 | .*.. +++ | 1.10 | 3
バクダンニャ'アア | 1344 962 | .... *++ | 1.10 | 3
ニジダマニャ'ア、スゴ'イニャアア | 134483 29 4851 | ....+. .*.+++ | 1.14 | 3
ヤッタニャ'アアア | 1-5 9962 | ...+*++ | 1.10 | 3
クリ'アニャアア | 294 962 | .*. +++ | 1.10 | 3
ホシ'/ミッツ'ニャア、テンサイ'ニャアア | 15 2-6 83 1349962 | .. ... +. ...*+++ | 1.15 | 3
""".strip().split('\n')
LEN = {'-': 0.8, '.': 1.0, '+': 1.45, '*': 2.0}
LOW, STEP = math.log(205), math.log(2) * 1.85 / 12  # 高さ0の声と、1段の幅（半音1.85個）。9 がこの声で出せる上限
if __name__ == '__main__':
    from voicevox_core.blocking import Onnxruntime, OpenJtalk, Synthesizer, VoiceModelFile
    out, so, dic, *vvms = sys.argv[1:]; os.makedirs(out, exist_ok=True)
    s = Synthesizer(Onnxruntime.load_once(filename=so), OpenJtalk(dic))
    for v in vvms:
        with VoiceModelFile.open(v) as m: s.load_voice_model(m)
    for no, line in enumerate(LINES, 1):
        kana, hi, ln, sp, st = [c.strip() for c in line.split('|')]; st = int(st); q = s.create_audio_query_from_kana(kana, st)
        mora = [m for a in q.accent_phrases for m in a.moras]; hi = hi.replace(' ', ''); ln = (ln.replace(' ', '') + '.' * 40)[:len(mora)]
        assert len(hi) == len(mora), (no, kana, len(hi), len(mora))
        gain, t = [(0, 0.8)], 0.05
        for m, h, l in zip(mora, hi, ln):
            m.vowel_length *= LEN[l]; lv = 3 if h == '-' else int(h)
            if h != '-': m.pitch = LOW + lv * STEP
            d = (m.consonant_length or 0) + m.vowel_length; gain.append(((t + d / 2) / float(sp), 0.72 + lv * 0.045)); t += d
        q.speed_scale, q.pitch_scale, q.intonation_scale, q.pre_phoneme_length, q.post_phoneme_length = float(sp), 0, 1, 0.05, 0.1
        p = os.path.join(out, f'{no:03d}_v.wav'); open(p, 'wb').write(s.synthesis(q, st))
        with wave.open(p) as w: P, x = w.getparams(), np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float)
        x *= np.interp(np.arange(len(x)) / P.framerate, *zip(*gain))  # 高い所は強く、低い所は弱く
        with wave.open(p, 'wb') as w: w.setparams(P); w.writeframes(np.clip(x / max(1, abs(x).max()) * 28000, -32767, 32767).astype(np.int16).tobytes())
    print(len(LINES), '個')
