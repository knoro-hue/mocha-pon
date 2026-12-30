# もちゃのせりふを VOICEVOX CORE で読み上げて、001_v.wav … に書き出す
# 使い方: python3 tools/say.py <書き出すフォルダ> <libvoicevox_onnxruntime.so> <open_jtalk_dic のフォルダ> <0.vvm>
# そのあと python3 tools/voice.py <書き出したフォルダ> でゲームに入れる。声は「VOICEVOX:ずんだもん」（クレジットの表記が必要）
import io, math, os, sys, wave
import numpy as np
# 1行 = 読み | 1音ごとの高さ 0〜9（ッ は -） | 1音ごとの長さ（. ふつう + 長い * とても長い） | 高低の強さ, 速さ, 子音の長さ（聞き取りやすさで選んだ値）
LINES = """
ロケ'ット/デ'キタニャアア | 49-5 854876 | .+.. +..++. | 1,1,1.3
ロケ'ットニャアア | 49-5 875 | .+.. ++. | 0.8,1,1
バクダンニャ'アア | 3666 875 | .... ++. | 1,0.93,1.3
ニジダマニャ'ア、スゴ'イニャアア | 476676 39 6865 | ++...+ .+.++. | 0.6,0.93,1.3
ヤッタニャ'アア | 3-6 985 | ...++. | 1,1,1.3
クリ'アニャアア | 595 875 | .+. ++. | 0.8,1,1.3
ホシ'/ミッツ'ニャア、テンサイ'ニャアア | 36 4-7 65 3666985 | .. ... +. ....++. | 0.8,1,1
ゼ'ンブ/キエルニャ'アア | 865 366 985 | +.. ... ++. | 1,1,1.3
ニジロケ'ットニャアア | 3669-5 875 | ...+.. ++. | 1,1,1.3
ニジ'/バクダンニャ'アア | 47 4777 975 | ++ +..+ ++. | 0.8,1,1.3
バクダン'/ロケ'ットニャアア | 3666 49-5 875 | ...+ .+.. ++. | 0.6,0.93,1.3
デッカ'イ/バクダンニャ'アア | 4-96 3666 875 | ..+. .... ++. | 1,1,1.3
ダ'ブル/ロケ'ットニャアア | 865 49-5 875 | +.. .+.. ++. | 0.8,1,1
""".strip().split('\n')
LEN = {'.': 1.0, '+': 1.35, '*': 1.8}
LOW, STEP = math.log(215), math.log(2) * 1.75 / 12  # 高さ0の声と、1段の幅（半音1.75個）
def engine(so, dic, vvm):
    from voicevox_core.blocking import Onnxruntime, OpenJtalk, Synthesizer, VoiceModelFile
    s = Synthesizer(Onnxruntime.load_once(filename=so), OpenJtalk(dic))
    with VoiceModelFile.open(vvm) as m: s.load_voice_model(m)
    return s
def speak(s, line, st=3, tune=None):
    kana, hi, ln, best = [c.strip() for c in line.split('|')]; wide, speed, cons = tune or map(float, best.split(','))
    q = s.create_audio_query_from_kana(kana, st); mora = [m for a in q.accent_phrases for m in a.moras]; hi, ln = hi.replace(' ', ''), ln.replace(' ', '')
    assert len(hi) == len(mora) == len(ln), (kana, len(mora), len(hi), len(ln))
    for m, h, l in zip(mora, hi, ln):
        m.vowel_length *= LEN[l]
        if m.consonant_length: m.consonant_length *= cons
        if h != '-': m.pitch = LOW + (5.5 + (int(h) - 5.5) * wide) * STEP
    q.speed_scale, q.pitch_scale, q.intonation_scale, q.pre_phoneme_length, q.post_phoneme_length = speed, 0, 1, 0.1, 0.12
    with wave.open(io.BytesIO(s.synthesis(q, st))) as w: return np.frombuffer(w.readframes(w.getnframes()), np.int16) / 32768, w.getframerate()
if __name__ == '__main__':
    out, *rest = sys.argv[1:]; os.makedirs(out, exist_ok=True); s = engine(*rest)
    for no, line in enumerate(LINES, 1):
        x, sr = speak(s, line)
        with wave.open(os.path.join(out, f'{no:03d}_v.wav'), 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((x / abs(x).max() * 28000).astype(np.int16).tobytes())
    print(len(LINES), '個')
