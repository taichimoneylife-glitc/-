"""フォントマイスターの試し書き画像から、必要な字の形（アウトライン）だけを取り出して保存する。
使い方: python3 scripts/fm_glyphs.py 288 "信頼なんてされないバンバン"
保存先: public/private/glyphs/<id>.json（個人用。コミットしない）  {字: {"d": パス, "adv": 送り幅}}（1字=1000単位、基準線=0、上が負）
288=玉ねぎ楷書「激」 750=零ゴシック
"""
import sys, re, json, os, urllib.parse, subprocess
fid, text = sys.argv[1], sys.argv[2]
out = f'public/private/glyphs/{fid}.json'; os.makedirs(os.path.dirname(out), exist_ok=True)
db = json.load(open(out)) if os.path.exists(out) else {}
chars = [c for c in dict.fromkeys(text) if c not in db and not c.isspace()]
for i in range(0, len(chars), 20):
    part = chars[i:i + 20]; q = ''.join(c + '口' for c in part)  # 各字のうしろに「口」を置いて送り幅を測る
    svg = subprocess.run(['curl', '-s', f'https://font-meister.com/api/fonts/preview/{fid}.svg?text=' + urllib.parse.quote(q) + '&size=100'], capture_output=True, text=True).stdout
    body = svg.split('transform="scale(1,-1)">', 1)[1].rsplit('</g>', 1)[0]
    items = re.findall(r'<g transform="translate\(([-\d.]+), ?0\)">(.*?)</g>|<path d="([^"]*)" ?/>', body, re.S)
    gl = []
    for tx, inner, bare in items:
        if bare: gl.append((0.0, [bare]))
        else: gl.append((float(tx), re.findall(r'd="([^"]*)"', inner)))
    if len(gl) != 2 * len(part): print('字数が合わない', part, len(gl)); continue
    for k, c in enumerate(part):
        x0, d = gl[2 * k]; x1 = gl[2 * k + 1][0]
        if 'M50 0L50 700L450 700L450 0Z' in ''.join(d): print('この書体に無い字:', c); continue
        db[c] = {'d': ' '.join(d), 'x': x0, 'adv': x1 - x0}
json.dump(db, open(out, 'w'), ensure_ascii=False)
print(out, len(db), '字')
