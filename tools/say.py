# もちゃのせりふを VOICEVOX CORE で読み上げて、001_v.wav … に書き出す
# 使い方: python3 tools/say.py <書き出すフォルダ> <libvoicevox_onnxruntime.so> <open_jtalk_dic のフォルダ> <0.vvm>
# そのあと python3 tools/voice.py <書き出したフォルダ> でゲームに入れる。声は「VOICEVOX:ずんだもん」（クレジットの表記が必要）
import os, sys
from voicevox_core.blocking import Onnxruntime, OpenJtalk, Synthesizer, VoiceModelFile
STYLE, SPEED, PITCH, INTON = 1, 1.06, 0.045, 1.3  # 1=ずんだもん（あまあま）
KANA = """モチャポ'ンニャ
ハジメル'ニャ
イッショニ'/ポ'ンスルニャ
ガンバ'ルニャ
イ'イニャ
ソノチョオシニャ'
ジョオズ'ニャ
ロケ'ット/デ'キタニャ
ロケ'ットニャ
バクダンニャ'
ニジダマニャ'、スゴ'イニャ
ハッシャニャ'ア
イクニャ'ア
ドッカ'アンニャ
ミンナ'/アツマ'ルニャア
ガッタイニャ'ア
スゴスギ'ルニャ
イッパイ'/キエタニャ'
キモチイ'イニャア
コワ'レタニャ
オサカナニャ'ア
ヒト'ツ/デ'キタニャ
ア'ト/チョ'ットニャ
ア'ト/ゴテ'ニャ
サ'イゴノ/イ'ッテニャ
ソコワ'/キエナ'イニャ
チガウ'ニャ？
ココ'、ド'オニャ？
ユック'リデ/イ'イニャ
ネムイニャ'ア
フ'ミフミニャア
エ'イニャ
ヤッタニャ'ア
クリ'アニャ
ホシ'/ミッツ'ニャ、テンサイニャ'
クヤシ'イニャ、モオ'/イッカイ'ニャ
ナ'ンニャ？
クスグッタ'イニャア
ニャ'ッ""".split('\n')
if __name__ == '__main__':
    out, so, dic, vvm = sys.argv[1:5]; os.makedirs(out, exist_ok=True)
    s = Synthesizer(Onnxruntime.load_once(filename=so), OpenJtalk(dic))
    with VoiceModelFile.open(vvm) as m: s.load_voice_model(m)
    for i, k in enumerate(KANA, 1):
        q = s.create_audio_query_from_kana(k, STYLE); q.speed_scale, q.pitch_scale, q.intonation_scale, q.pre_phoneme_length, q.post_phoneme_length = SPEED, PITCH, INTON, 0.05, 0.1
        open(os.path.join(out, f'{i:03d}_v.wav'), 'wb').write(s.synthesis(q, STYLE))
    print(len(KANA), '個')
