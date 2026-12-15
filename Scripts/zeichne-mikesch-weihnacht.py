#!/usr/bin/env python3
"""
Zeichnet Mikeschs Weihnachtskleider als deckungsgleiche Ebenen (320 x 425).

    python3 Scripts/zeichne-mikesch-weihnacht.py

Schreibt nach assets/bild/mikesch/:
    weihnacht-a.webp   rote Zipfelmuetze mit weissem Bommel
    weihnacht-b.webp   dieselbe Muetze und ein gestrickter Schal
    weihnacht-c.webp   Haarreif mit Rentiergeweih und Gloeckchen

Gezeichnet, nicht erzeugt: Kein Bilddienst im Netz, keine Credits. Damit die
Ebene zum Foto passt, wird viermal so gross gerechnet und dann verkleinert,
die Flaechen bekommen Licht von links oben (wie im Portraet), Pelz und
Bommel fransige Raender, und wo die Muetze auf dem Fell sitzt, faellt ein
weicher Schatten nur aufs Fell (Alphakanal von kopf.webp).

Lagen, die man kennen muss (in 320 x 425):
    Scheitel           waagerecht bei y = 91, von x = 112 bis 200
    rechtes Ohr        eigene Ebene ab x = 198, zuckt um (245, 120) —
                       nichts hier darf darueber reichen
    Ohrenspitzen       y = 35 … 40 (im Zustand „weg“ ragen sie ins Bild)

Braucht Pillow, NumPy und SciPy.
"""
import pathlib

import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage

S = 4                      # Rechenmassstab
B, H = 320, 425
W4, H4 = B * S, H * S
ORDNER = pathlib.Path(__file__).resolve().parent.parent / 'assets' / 'bild' / 'mikesch'
rng = np.random.default_rng(1216)


# ── Werkzeuge ──────────────────────────────────────────────────────

def bezier(p0, p1, p2, p3, n=40):
    t = np.linspace(0, 1, n)[:, None]
    p0, p1, p2, p3 = map(np.array, (p0, p1, p2, p3))
    return ((1 - t) ** 3 * p0 + 3 * (1 - t) ** 2 * t * p1 + 3 * (1 - t) * t ** 2 * p2 + t ** 3 * p3).tolist()


def maske(punkte):
    """Polygon in 320er-Koordinaten -> Maske 0..1 im Rechenmassstab."""
    m = Image.new('L', (W4, H4), 0)
    ImageDraw.Draw(m).polygon([(x * S, y * S) for x, y in punkte], fill=255)
    return np.asarray(m, dtype=np.float32) / 255


def striche(linien, breite):
    """Linienzuege mit runden Enden; breite in 320er-Punkten, darf je Punkt schwanken."""
    m = Image.new('L', (W4, H4), 0)
    d = ImageDraw.Draw(m)
    for zug in linien:
        for (x0, y0, b0), (x1, y1, b1) in zip(zug, zug[1:]):
            for i in range(8):
                f = i / 8
                x, y, b = x0 + (x1 - x0) * f, y0 + (y1 - y0) * f, b0 + (b1 - b0) * f
                r = b * S / 2
                d.ellipse((x * S - r, y * S - r, x * S + r, y * S + r), fill=255)
        x, y, b = zug[-1]
        r = b * S / 2
        d.ellipse((x * S - r, y * S - r, x * S + r, y * S + r), fill=255)
    return np.asarray(m, dtype=np.float32) / 255


def rauschen(grob, staerke=1.0):
    n = rng.standard_normal((H4, W4)).astype(np.float32)
    n = ndimage.gaussian_filter(n, grob)
    return n / (n.std() + 1e-6) * staerke


def fransig(m, laenge=2.2, grob=1.2):
    """Pelzrand: Der Rand der Maske franst um etwa `laenge` Punkte aus."""
    innen = ndimage.distance_transform_edt(m > 0.5)
    aussen = ndimage.distance_transform_edt(m <= 0.5)
    sd = (innen - aussen) / S
    n = rauschen(grob * S) * laenge + rauschen(0.6 * S) * laenge * 0.6
    return np.clip((sd + n) / 0.9 + 0.5, 0, 1)


def licht(m, weich=3.0, staerke=1.0):
    """Lambert-Licht von links oben auf der als Wulst gedachten Maske."""
    h = ndimage.gaussian_filter(m, weich * S)
    gy, gx = np.gradient(h)
    k = 1.0 / (np.abs(gx).max() + np.abs(gy).max() + 1e-6) * 3.0
    nx, ny, nz = -gx * k * staerke, -gy * k * staerke, np.ones_like(h)
    laenge = np.sqrt(nx ** 2 + ny ** 2 + nz ** 2)
    lx, ly, lz = -0.55, -0.6, 0.58
    return np.clip((nx * lx + ny * ly + nz * lz) / laenge, 0, 1)


def farbe(rgb, hell, rau=None):
    """Grundfarbe mal Helligkeit (0..~1.3), dazu feines Korn."""
    f = np.array(rgb, dtype=np.float32)[None, None, :] / 255
    hell = hell[..., None]
    if rau is not None:
        hell = hell * (1 + rau[..., None])
    return np.clip(f * hell, 0, 1)


class Ebene:
    def __init__(self):
        self.rgb = np.zeros((H4, W4, 3), np.float32)
        self.a = np.zeros((H4, W4), np.float32)

    def lege(self, rgb, a):
        """Ueber das Bisherige legen (normal)."""
        a = np.clip(a, 0, 1)
        neu = a + self.a * (1 - a)
        sicher = np.where(neu > 0, neu, 1)
        self.rgb = (rgb * a[..., None] + self.rgb * (self.a * (1 - a))[..., None]) / sicher[..., None]
        self.a = neu

    def bild(self):
        rgba = np.dstack([self.rgb, self.a])
        im = Image.fromarray((rgba * 255 + 0.5).astype(np.uint8), 'RGBA')
        return im.resize((B, H), Image.LANCZOS)


FELL = np.asarray(Image.open(ORDNER / 'kopf.webp').convert('RGBA').resize((W4, H4), Image.LANCZOS),
                  dtype=np.float32)[..., 3] / 255


def schatten(ebene, m, dx=0.6, dy=3.2, weich=3.0, staerke=0.5):
    """Weicher Schatten der Maske m, nur dort, wo Fell ist."""
    v = ndimage.shift(m, (dy * S, dx * S), order=1)
    v = ndimage.gaussian_filter(v, weich * S) * FELL * staerke
    ebene.lege(np.broadcast_to(np.array([0.16, 0.07, 0.03], np.float32), (H4, W4, 3)), v)


# ── Teile ──────────────────────────────────────────────────────────

def muetze(ebene):
    # Stulpe: ein gebogenes Band, das auf der Stirn aufsitzt.
    unten = bezier((99, 97), (122, 113), (178, 113), (199, 96))
    oben = bezier((198, 79), (178, 92), (122, 92), (101, 80))
    stulpe = maske(unten + oben)
    stulpe = ndimage.gaussian_filter(stulpe, 2.5 * S) > 0.45
    stulpe = stulpe.astype(np.float32)

    # Zipfel: steigt von der Stulpe auf und knickt nach links (vom Betrachter) um.
    rechts = bezier((194, 86), (195, 52), (170, 31), (132, 31)) + \
        bezier((132, 31), (100, 31), (76, 42), (58, 58))[1:]
    links = bezier((58, 58), (74, 53), (92, 55), (101, 63))[1:] + \
        bezier((101, 63), (107, 69), (108, 77), (107, 88))[1:]
    zipfel = maske(rechts + links)
    zipfel = ndimage.gaussian_filter(zipfel, 0.8 * S)

    bommel = np.zeros((H4, W4), np.float32)
    yy, xx = np.mgrid[0:H4, 0:W4]
    bommel[((xx - 55 * S) ** 2 + (yy - 61 * S) ** 2) < (15 * S) ** 2] = 1

    schatten(ebene, np.maximum(stulpe, zipfel * 0), dy=3.5, weich=3.5, staerke=0.55)

    # Samt: dunkles Rot, Licht von links oben, Knickfalte, feines Korn.
    hell = 0.42 + 0.78 * licht(zipfel, weich=5, staerke=1.4)
    falte = np.exp(-(((xx / S - 108) * 0.55 + (yy / S - 46)) ** 2) / 40) * \
        np.clip((150 - xx / S) / 60, 0, 1) * np.clip((xx / S - 80) / 30, 0, 1)
    hell = hell * (1 - 0.38 * falte)
    rau = rauschen(0.35 * S, 0.06)
    ebene.lege(farbe((176, 24, 30), hell, rau), zipfel)

    # Schatten der Stulpe auf den Zipfel und des Bommels auf die Spitze.
    schatten_zipfel = ndimage.gaussian_filter(ndimage.shift(stulpe, (-2.5 * S, 0), order=1), 2.5 * S) * zipfel
    ebene.lege(np.zeros((H4, W4, 3), np.float32), schatten_zipfel * 0.0)

    # Pelz: warmes Weiss (das Portraet hat goldenes Licht), fransig.
    for m, weich in ((stulpe, 4), (bommel, 6)):
        a = fransig(m, laenge=1.1, grob=1.0)
        hell = 0.62 + 0.5 * licht(m, weich=weich, staerke=1.2)
        rau = rauschen(0.5 * S, 0.035) + rauschen(1.6 * S, 0.04)
        if m is bommel:
            schatten(ebene, m, dx=1.5, dy=2.5, weich=2.5, staerke=0.35)
        ebene.lege(farbe((250, 240, 224), hell, rau), a)


def schal(ebene):
    # Ein Strickschal um den Hals, Knoten auf der linken Seite (vom Betrachter).
    oben = bezier((56, 282), (118, 296), (196, 296), (262, 281))
    unten = bezier((266, 309), (198, 324), (118, 324), (52, 311))
    band = maske(oben + unten)
    ende = maske(bezier((82, 302), (79, 330), (84, 360), (90, 388)) +
                 bezier((119, 388), (116, 360), (114, 330), (116, 308)))
    yy, xx = np.mgrid[0:H4, 0:W4]
    for m, streifen_y in ((band, None), (ende, True)):
        m = ndimage.gaussian_filter(m, 1.2 * S) > 0.5
        m = m.astype(np.float32)
        schatten(ebene, m, dx=0.5, dy=4, weich=4, staerke=0.45)
        a = fransig(m, laenge=0.7, grob=0.6)
        hell = 0.5 + 0.7 * licht(m, weich=4, staerke=1.2)
        # Rippen: senkrechte Maschenreihen im Band, waagerechte am Ende.
        if streifen_y:
            rippe = 0.5 + 0.5 * np.sin(yy / S * 2 * np.pi / 3.4)
            bahn = ((yy / S - 300) // 14) % 2
        else:
            rippe = 0.5 + 0.5 * np.sin((xx / S + (yy / S) * 0.15) * 2 * np.pi / 3.4)
            bahn = (np.floor((xx / S - 40) / 18) % 2)
            hell = hell * (1 - 0.45 * np.clip(np.abs(xx / S - 160) / 105, 0, 1) ** 3)
        hell = hell * (0.85 + 0.2 * rippe)
        gruen = np.array([34, 96, 64], np.float32) / 255
        creme = np.array([238, 226, 204], np.float32) / 255
        grund = np.where(bahn[..., None] > 0.5, creme, gruen)
        rau = rauschen(0.4 * S, 0.06)
        ebene.lege(np.clip(grund * (hell * (1 + rau))[..., None], 0, 1), a)
    # Fransen am Ende
    fr = striche([[(x, 386, 1.6), (x + rng.uniform(-1.5, 1.5), 397 + rng.uniform(-2, 2), 1.2)]
                  for x in np.arange(84, 120, 3.2)], 1)
    ebene.lege(farbe((236, 222, 198), 0.7 + 0.3 * licht(fr, weich=1)), fr)


def geweih(ebene):
    # Haarreif: schmal, folgt dem Scheitel.
    reif = striche([[(98, 100, 5.5), (112, 92, 5.5), (150, 88.5, 5.5), (188, 92, 5.5), (200, 98, 5.5)]], 1)
    schatten(ebene, reif, dy=2.5, weich=2, staerke=0.5)
    ebene.lege(farbe((122, 18, 26), 0.5 + 0.7 * licht(reif, weich=1.5)), reif)

    # Zwei Stangen mit Enden, Filz; links (vom Betrachter) und spiegelbildlich rechts.
    def stange(sx, richtung):
        r = richtung
        return [
            [(sx, 90, 6.5), (sx - 3 * r, 74, 6), (sx - 7 * r, 58, 5.2), (sx - 9 * r, 44, 4.4), (sx - 8 * r, 36, 3.6)],
            [(sx - 4 * r, 72, 5), (sx - 13 * r, 66, 4.2), (sx - 19 * r, 56, 3.6)],
            [(sx - 7.5 * r, 56, 4.4), (sx - 16 * r, 49, 3.6), (sx - 20 * r, 41, 3.0)],
            [(sx - 8.5 * r, 46, 3.8), (sx - 2 * r, 40, 3.2), (sx + 1 * r, 34, 2.8)],
        ]
    g = striche(stange(128, 1) + stange(174, -1), 1)
    g = ndimage.gaussian_filter(g, 0.5 * S)
    schatten(ebene, g, dx=1, dy=2, weich=2, staerke=0.4)
    hell = 0.48 + 0.72 * licht(g, weich=1.6, staerke=1.3)
    ebene.lege(farbe((146, 96, 58), hell, rauschen(0.5 * S, 0.07)), g)

    # Gloeckchen in der Mitte des Reifs.
    yy, xx = np.mgrid[0:H4, 0:W4]
    gl = (((xx - 151 * S) ** 2 + (yy - 92 * S) ** 2) < (6 * S) ** 2).astype(np.float32)
    gl = ndimage.gaussian_filter(gl, 0.4 * S)
    schatten(ebene, gl, dy=2, weich=1.5, staerke=0.5)
    hell = 0.35 + 1.0 * licht(gl, weich=1.5, staerke=1.6) ** 2.2
    ebene.lege(farbe((214, 168, 70), hell), gl)
    schlitz = striche([[(147.5, 94.5, 1.1), (154.5, 94.5, 1.1)]], 1)
    ebene.lege(farbe((60, 36, 10), np.ones((H4, W4), np.float32)), schlitz * 0.9)


def speichere(ebene, name):
    ebene.bild().save(ORDNER / name, 'WEBP', quality=90, method=6)
    print(ORDNER / name)


if __name__ == '__main__':
    a = Ebene(); muetze(a); speichere(a, 'weihnacht-a.webp')
    b = Ebene(); schal(b); muetze(b); speichere(b, 'weihnacht-b.webp')
    c = Ebene(); geweih(c); speichere(c, 'weihnacht-c.webp')
