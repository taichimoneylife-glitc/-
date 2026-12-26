# クローン声を本物に近づける処理（12/26）
本物（zairoku-narration.wav）と、同じ台本をクローンv3で読ませた声を比べて作った手順。

## 分かった違い（本物 → 直す前の偽物）
| 項目 | 本物 | 偽物 | 意味 |
|---|---|---|---|
| 声の高さ（中央） | 155Hz | 170Hz | 偽物は約1.5半音高い |
| 高さの細かいブレ | 0.23 | 0.32 | 偽物は高さが小刻みに揺れる（機械っぽさ） |
| F1（口の開き） | 477Hz | 441Hz | 偽物は口が閉じた響き＝こもる原因 |
| 400Hz あたり | — | +2dB | 箱の中のような響き |
| CPPS（声のくっきりさ） | 9.0 | 8.2 | 偽物は倍音がぼやける |
| 3〜8kHz | — | -2〜-4dB | 子音の輪郭が弱い |
| 無音の所の音 | -36dB（部屋の音） | -55dB（完全な無音） | 本物はスマホ録音の空気感がある |
| 話す速さ・抑揚の幅 | 7.0字/秒・15.7半音 | 7.05・16.5 | ほぼ同じ（直さなくてよい） |

## 手順
1. world.py 入力 出力 -1.5 1.12 1.5 … 高さを1.5半音下げる・ブレをならす・F1を上げる・倍音をくっきり（WORLD）
   uv run -q --with pyworld --with "setuptools<70" --with soundfile --with scipy --with numpy python world.py in.wav out.wav -1.5 1.12 1.5
2. voicefixer_run.py … こもった高音をAIで戻す（uv run -q --python 3.10 --with voicefixer --with "numpy<2" python voicefixer_run.py in.wav out.wav）
3. ffmpeg -af "highpass=f=80,firequalizer=gain_entry='<match.txtの中身>',agate=threshold=0.012:ratio=4:attack=3:release=45:range=0.05,loudnorm=I=-16:TP=-1.5"
   match.txt＝本物との帯域の差を埋めるEQ（本物と同じ音色にそろえる）
4. ana.py 本物 偽物 … 比べる（praat-parselmouth）
結果：高さ 156Hz・F1 467Hz・CPPS 8.3 まで本物に近づいた。

## 結果（12/26 たいちさん）
- world.py（WORLDで作り直す）をかけると「逆にだめだめ」。**声を分解して作り直す処理は使わない**。数字が本物に近づいても、耳ではブツブツ・機械っぽくなる。
- 良かったのは「AI補正（VoiceFixer）だけ」。そこから足すのは、壊れにくい処理だけにする：
  - 4：AI補正 → match_vf.txt のEQ（音色だけ本物に合わせる）
  - 5：4 ＋ rubberband=pitch=0.944:formant=preserved:pitchq=quality（1半音低く）
