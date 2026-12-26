# python3 capsules.py dossier_images logo-grand.png sortie/ : découpe l'image clé aux formats de Steam et pose le logo
import sys; from PIL import Image
D, LG, O = sys.argv[1:4]; K = Image.open(D + '/cle.png').convert('RGB'); L = Image.open(LG).convert('RGBA'); L = L.crop(L.getbbox())
def fait(nom, w, h, cx, cy, z, lw, lx, ly):  # centre et zoom du recadrage, largeur et place du logo
    H = K.height / z; W = H * w / h
    if W > K.width: W = K.width; H = W * h / w
    x = min(max(cx * K.width - W / 2, 0), K.width - W); y = min(max(cy * K.height - H / 2, 0), K.height - H)
    im = K.crop((int(x), int(y), int(x + W), int(y + H))).resize((w, h), Image.NEAREST if w > W else Image.LANCZOS)
    if lw: l = L.resize((int(w * lw), int(L.height * w * lw / L.width)), Image.NEAREST); im.paste(l, (int(w * lx), int(h * ly)), l)
    im.save(O + nom + '.png'); return im
CX, CY = float(sys.argv[4]), float(sys.argv[5])
fait('capsule_entete_920x430', 920, 430, CX - .12, CY, 1.25, .56, .03, .58); fait('capsule_petite_462x174', 462, 174, .5, CY - .06, 1.45, .48, .5, .32)
fait('capsule_principale_1232x706', 1232, 706, CX - .1, CY, 1.15, .56, .03, .66); fait('capsule_verticale_748x896', 748, 896, .37, CY, 1.05, .9, .05, .74)
fait('bibliotheque_600x900', 600, 900, .37, CY, 1, .9, .05, .78); fait('bibliotheque_fond_3840x1240', 3840, 1240, .5, CY, 1, 0, 0, 0)
L.resize((1280, int(L.height * 1280 / L.width)), Image.NEAREST).save(O + 'bibliotheque_logo.png')
