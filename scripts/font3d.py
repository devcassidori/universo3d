# Gera src/three/montserrat.json (fonte 3D do chaveiro) a partir da Montserrat 800.
# Uso: pip install fonttools && python scripts/font3d.py
import json
from fontTools.ttLib import TTFont
from fontTools.pens.basePen import BasePen

f = TTFont('node_modules/@fontsource/montserrat/files/montserrat-latin-800-normal.woff')
gs, cmap = f.getGlyphSet(), f.getBestCmap()

class P(BasePen):
    def __init__(s): super().__init__(gs); s.o = []
    def a(s, *v): s.o += [str(x) if isinstance(x, str) else str(round(x)) for x in v]
    def _moveTo(s, p): s.a('m', *p)
    def _lineTo(s, p): s.a('l', *p)
    # o formato typeface traz primeiro o ponto final, depois os de controle
    def _qCurveToOne(s, c, p): s.a('q', *p, *c)
    def _curveToOne(s, c, d, p): s.a('b', *p, *c, *d)

glyphs = {}
for cp, n in cmap.items():
    if 32 <= cp <= 255:
        p = P(); gs[n].draw(p)
        glyphs[chr(cp)] = {'ha': round(gs[n].width), 'o': ' '.join(p.o)}
h = f['head']
json.dump({'glyphs': glyphs, 'familyName': 'Montserrat', 'resolution': h.unitsPerEm, 'ascender': f['hhea'].ascent, 'descender': f['hhea'].descent,
  'underlineThickness': 50, 'boundingBox': {'xMin': h.xMin, 'xMax': h.xMax, 'yMin': h.yMin, 'yMax': h.yMax}},
  open('src/three/montserrat.json', 'w'), separators=(',', ':'))
print(len(glyphs))
