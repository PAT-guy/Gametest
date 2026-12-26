# Fabrique le logo : python3 outils/logo.py dossier_de_sortie. Tout est dessiné ici, aucun fichier ni police extérieurs.
import sys
from PIL import Image, ImageDraw
OUT = sys.argv[1] + '/'; EN = 'en' in sys.argv[2:]  # python3 outils/logo.py dossier en : logo anglais
NOIR, OS, OSC, OSF = (26, 28, 44, 255), (244, 232, 193, 255), (216, 190, 140, 255), (158, 120, 82, 255)
STRATES = [(242, 193, 78, 255), (232, 134, 59, 255), (196, 69, 46, 255), (150, 54, 60, 255), (112, 62, 92, 255)]

def lisse(pts, w, h, couleur, im):  # polygone net, sans dégradé de bord
    m = Image.new('L', (w * 8, h * 8), 0); ImageDraw.Draw(m).polygon([(x * 8, y * 8) for x, y in pts], fill=255)
    m = m.resize((w, h), Image.BOX).point(lambda v: 255 if v > 127 else 0); im.paste(couleur, (0, 0), m); return m

def contour(im, c, n=1):
    a = im.split()[3]; o = Image.new('RGBA', im.size, (0, 0, 0, 0))
    for dx in range(-n, n + 1):
        for dy in range(-n, n + 1): o.paste(c, (dx, dy), a)
    o.alpha_composite(im); return o

def crane():
    W, H = 60, 50; im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    haut = [(3, 12), (7, 5), (14, 3), (20, 5), (25, 4), (33, 7), (43, 9), (51, 12), (56, 17), (57, 23), (54, 27), (46, 28), (37, 28), (28, 29), (22, 31), (19, 36), (13, 37), (11, 30), (5, 26), (2, 19)]
    bas = [(12, 36), (18, 34), (24, 37), (33, 40), (43, 41), (52, 38), (54, 41), (50, 46), (41, 48), (29, 47), (18, 44), (11, 41)]
    masque = lisse(bas, W, H, OSC, im); lisse(haut, W, H, OS, im)
    d = ImageDraw.Draw(im)
    for x in range(25, 55, 4):  # dents du haut, plus longues au milieu
        l = 7 if 32 < x < 48 else 5; y = 27; d.polygon([(x, y), (x + 3, y), (x + 1, y + l)], fill=OS); d.line([(x + 3, y), (x + 1, y + l)], fill=OSC)
    for x in range(29, 53, 4): y = 40 if x < 46 else 39; d.polygon([(x, y), (x + 2, y), (x + 1, y - 4)], fill=OS)
    # ombres sous l'os et sur la mâchoire
    d.line([(24, 28), (54, 26)], fill=OSC); d.line([(14, 43), (29, 46), (41, 47), (50, 45)], fill=OSF); d.line([(3, 20), (6, 26), (12, 30)], fill=OSC); d.line([(26, 7), (43, 11), (51, 14)], fill=(255, 250, 228, 255)); d.line([(8, 6), (14, 4), (19, 6)], fill=(255, 250, 228, 255))
    for t in ([(6, 13), (10, 11), (12, 16), (11, 24), (7, 22), (6, 18)], [(16, 9), (21, 9), (23, 13), (21, 18), (18, 21), (16, 16)], [(27, 13), (36, 14), (40, 19), (37, 23), (28, 24), (25, 20)], [(48, 14), (52, 16), (52, 19), (48, 18)], [(17, 38), (21, 38), (22, 41), (18, 40)]): lisse(t, W, H, NOIR, im)
    d.point([(19, 13), (20, 13), (19, 14), (20, 14)], fill=STRATES[1])  # une braise dans l'orbite
    d.line([(33, 8), (35, 11), (34, 13)], fill=OSF); d.line([(44, 21), (46, 24)], fill=OSF)  # deux fêlures
    return contour(im, NOIR)

G = {'B': '######..|#######.|##...##.|##...##.|######..|#######.|##...###|##....##|##...###|#######.|######..', 'A': '..####..|.######.|###..###|##....##|##....##|########|########|##....##|##....##|##....##|##....##',
 'T': '########|########|...##...|...##...|...##...|...##...|...##...|...##...|...##...|...##...|...##...', 'I': '####|####|.##.|.##.|.##.|.##.|.##.|.##.|.##.|####|####', 'L': '##.....|##.....|##.....|##.....|##.....|##.....|##.....|##.....|##.....|#######|#######',
 'E': '#######|#######|##.....|##.....|#####..|#####..|##.....|##.....|##.....|#######|#######', 'D': '######..|#######.|##...###|##....##|##....##|##....##|##....##|##....##|##...###|#######.|######..', 'N': '##....##|###...##|####..##|####..##|##.##.##|##.##.##|##..####|##..####|##...###|##....##|##....##',
 'O': '..####..|.######.|###..###|##....##|##....##|##....##|##....##|##....##|###..###|.######.|..####..', 'S': '.######.|########|##....##|##......|######..|.#######|.....###|......##|##....##|########|.######.', 'U': '##....##|##....##|##....##|##....##|##....##|##....##|##....##|##....##|###..###|.######.|..####..', 'R': '######..|#######.|##...###|##....##|##...###|#######.|######..|##.###..|##..###.|##...###|##....##'}
def mot(t, k, couleur):  # couleur(y de 0 à 1, x, y) ; k : taille d'un point
    w = sum(len(G[c].split('|')[0]) + 2 if c != ' ' else 5 for c in t) - 2; im = Image.new('RGBA', (w * k, 11 * k), (0, 0, 0, 0)); x = 0
    for c in t:
        if c == ' ': x += 5; continue
        L = G[c].split('|')
        for j, l in enumerate(L):
            for i, q in enumerate(l):
                if q == '#':
                    for a in range(k):
                        for b in range(k): im.putpixel(((x + i) * k + a, j * k + b), couleur((j * k + b) / (11 * k), (x + i) * k + a, j * k + b))
        x += len(L[0]) + 2
    return im
def strate(v, x, y):  # les lettres sont taillées dans la roche : couches légèrement plissées
    import math; q = v * 5 + 0.35 * math.sin(x * 0.055) + 0.15 * math.sin(x * 0.17); i = max(0, min(4, int(q))); c = STRATES[i]
    if i < 4 and q - i > 0.86 and (x // 2) % 5: return tuple(max(0, int(u * 0.8)) for u in c[:3]) + (255,)
    return c
def mord(im):  # une bouchée dans le dernier S
    w, h = im.size; px = im.load()
    for cx, cy, r in ((w + 1, 1, 6.2), (w - 6, -2, 4.4), (w + 2, 9, 4.2)):
        for x in range(max(0, w - 16), w):
            for y in range(h):
                if (x - cx) ** 2 + (y - cy) ** 2 < r * r: px[x, y] = (0, 0, 0, 0)
    return im
def ombre(im, dy=2):
    c = contour(im, NOIR, 2); o = Image.new('RGBA', (c.width, c.height + dy), (0, 0, 0, 0)); o.paste(NOIR, (0, dy), c.split()[3]); o.alpha_composite(c); return o
def marge(im, n): o = Image.new('RGBA', (im.width + 2 * n, im.height + 2 * n), (0, 0, 0, 0)); o.paste(im, (n, n)); return o

gros = ombre(marge(mord(mot('BATTLE' if EN else 'DINOSAURES', 2, strate)), 3)); petit = ombre(marge(mot('DINOSAUR' if EN else 'BATAILLE DE', 1, lambda v, x, y: OS if v < 0.6 else OSC), 3), 1); tete = marge(crane(), 1)
def horizontal():
    im = Image.new('RGBA', (tete.width + gros.width - 1, 54), (0, 0, 0, 0)); im.alpha_composite(tete, (0, 1)); im.alpha_composite(petit, (tete.width + 1, 2)); im.alpha_composite(gros, (tete.width - 1, 19)); return im.crop(im.getbbox())
def icone(n=64):  # l'os pris dans les couches
    im = Image.new('RGBA', (n, n), NOIR); px = im.load(); import math
    for x in range(n):
        for y in range(n):
            q = (y + 3 * math.sin(x * 0.09) + 1.2 * math.sin(x * 0.27)) / n * 5; i = max(0, min(4, int(q))); c = STRATES[i]; px[x, y] = tuple(int(u * (0.8 if i < 4 and q - i > 0.9 else 1)) for u in c[:3]) + (255,)
    t = contour(crane(), NOIR, 1); im.alpha_composite(t.crop((0, 0, 60, 50)), (2, 7)); return im
h = horizontal(); h.save(OUT + 'logo.png'); h.resize((h.width * 6, h.height * 6), Image.NEAREST).save(OUT + 'logo-grand.png'); i = icone(); i.resize((512, 512), Image.NEAREST).convert('RGB').save(OUT + 'icone.png'); i.resize((32, 32), Image.BOX).convert('RGB').save(OUT + 'favicon.png')
