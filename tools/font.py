#!/usr/bin/env python3
"""把三套像素字型裡遊戲用得到的字挑出來,做成 src/08_font.js。

只有加了新的中文字、遊戲說缺字的時候才需要重跑:
  1. 下載字型(都是免費、可以放進遊戲的 OFL 授權):
       npm pack @fontsource/fusion-pixel-10px-proportional-tc
       npm pack @fontsource/fusion-pixel-12px-proportional-tc
     再加上 GNU Unifont 的 unifont.otf(https://unifoundry.com/unifont/)
  2. pip install fonttools brotli
  3. python3 tools/font.py 10px.woff2 12px.woff2 unifont.otf OFL.txt

OFL.txt 是 Fusion Pixel 附的 LICENSE 檔,授權全文會放進輸出檔的開頭。
"""
import base64, math, os, re, sys
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.ttLib import TTFont

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SRC = os.path.join(ROOT, 'src')
SKIP = ('05_pixelfx.js', '06_sndbank.js', '08_font.js')


def used():
    s = set(map(chr, range(33, 127))) | {' ', '\u3000'}
    for f in sorted(os.listdir(SRC)):
        if f.endswith('.js') and f not in SKIP:
            s |= {c for c in open(os.path.join(SRC, f), encoding='utf8').read() if ord(c) > 126}
    return ''.join(sorted(c for c in s if c not in '\ufeff\n\r\t'))


def load(path, px):
    """讀一套字型,回傳:字 → (寬, {(x, y) 有點的格子}),y 從 em 框的最上面往下數"""
    font = TTFont(path)
    cmap, glyphs, unit = font.getBestCmap(), font.getGlyphSet(), font['head'].unitsPerEm / px
    asc = round(font['hhea'].ascent / unit)

    def glyph(ch):
        name = cmap.get(ord(ch))
        if not name:
            return None
        pen = DecomposingRecordingPen(glyphs)
        glyphs[name].draw(pen)
        edges, cont = [], []
        for op, a in pen.value:
            if op == 'moveTo':
                cont = [a[0]]
            elif op in ('lineTo', 'qCurveTo', 'curveTo'):
                cont.append(a[-1])
            elif op in ('closePath', 'endPath'):
                for (x0, y0), (x1, y1) in zip(cont, cont[1:] + cont[:1]):
                    if y0 != y1:
                        edges.append((x0 / unit, y0 / unit, x1 / unit, y1 / unit))
        pts = set()
        if edges:
            xs = [v for e in edges for v in (e[0], e[2])]
            ys = [v for e in edges for v in (e[1], e[3])]
            for y in range(math.floor(min(ys)), math.ceil(max(ys))):
                for x in range(math.floor(min(xs)), math.ceil(max(xs))):
                    wind = 0
                    for x0, y0, x1, y1 in edges:
                        if (y0 <= y + .5) != (y1 <= y + .5) and x0 + (y + .5 - y0) * (x1 - x0) / (y1 - y0) > x + .5:
                            wind += 1 if y1 > y0 else -1
                    if wind:
                        pts.add((x, asc - 1 - y))
        return round(glyphs[name].width / unit), pts

    return glyph


def pack(chars, glyph, px):
    got = {c: glyph(c) for c in chars}
    miss = [c for c, g in got.items() if not g]
    rows = [y for g in got.values() if g for _, y in g[1]]
    top, bottom = min(rows), max(rows)
    widths, bits = '', []
    for c in chars:
        adv, pts = got[c] or (0, set())
        widths += '0123456789abcdefghijklmnopqrstuvwxyz'[adv]
        bits += [1 if (x, y) in pts else 0 for y in range(top, bottom + 1) for x in range(adv)]
        assert all(0 <= x < adv for x, _ in pts), c
    bits += [0] * (-len(bits) % 8)
    data = bytes(int(''.join(map(str, bits[i:i + 8])), 2) for i in range(0, len(bits), 8))
    cjk = [y for c in chars if 0x4e00 <= ord(c) < 0xa000 and got[c] for _, y in got[c][1]]
    mid = (min(cjk) + max(cjk) + 1) / 2 - top  # 中文字的正中間在第幾列
    return {'px': px, 'h': bottom - top + 1, 'mid': mid, 'w': widths, 'd': base64.b64encode(data).decode()}, miss


def main():
    f10, f12, uni, lic = sys.argv[1:5]
    chars = used()
    text = open(lic, encoding='utf8').read()
    ofl = text[text.index('-----------------------------------------------------------'):]
    ofl = ofl[:ofl.index('OTHER DEALINGS IN THE FONT SOFTWARE.') + len('OTHER DEALINGS IN THE FONT SOFTWARE.')]
    out = []
    for path, px in ((f10, 10), (f12, 12), (uni, 16)):
        o, miss = pack(chars, load(path, px), px)
        print(px, '高', o['h'], '中線', o['mid'], '資料', len(o['d']) // 1024, 'KB', '缺字:' + ''.join(miss) if miss else '沒有缺字')
        out.append("{ px: %d, h: %d, mid: %g, w: '%s',\n  d: '%s' }" % (o['px'], o['h'], o['mid'], o['w'], o['d']))
    q = chars.replace('\\', '\\\\').replace("'", "\\'")
    with open(os.path.join(SRC, '08_font.js'), 'w', encoding='utf8') as f:
        f.write('/* 像素字(由 tools/font.py 產生,不要手改)。只挑出遊戲用到的字,存成一格一格的點。\n\n'
                '10、12 點:取自 Fusion Pixel(縫合像素字體)的繁體中文版\n'
                '  Copyright (c) 2022, TakWolf (https://takwolf.com), with Reserved Font Name \'Fusion Pixel\'.\n'
                '  Copyright (c) 2021, TakWolf (https://takwolf.com), with Reserved Font Name \'Ark Pixel\'.\n'
                '  Copyright (c) 2019-2023 Minseo Lee (itoupluk427@gmail.com)\n'
                '  Cubic 11 / M+ BITMAP FONTS Copyright (C) 2002-2004 COZ, Copyright (C) 2005 M+ FONTS PROJECT\n'
                '16 點:取自 GNU Unifont\n'
                '  Copyright (c) 1998-2023 Roman Czyborra, Paul Hardy, Qianqian Fang, Andrew Miller, Johnnie Weaver,\n'
                '  David Corbett, Nils Moskopp, Rebecca Bettencourt, Minseo Lee, Ho-Seok Ee, et al.\n\n'
                'This Font Software is licensed under the SIL Open Font License, Version 1.1.\n' + ofl.replace('*/', '* /') + '\n*/\n')
        f.write("const FNT = { cs: '" + q + "',\n f: [" + ', '.join(out) + '] };\n')
    print('字數', len(chars), os.path.getsize(os.path.join(SRC, '08_font.js')) // 1024, 'KB')


if __name__ == '__main__':
    main()
