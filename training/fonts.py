"""Squares with the chess signs of the fonts of this computer, for variety: fonts.py <out folder> [folder of piece sets, each with wK.png … bP.png]."""
import glob
import random
import sys

import numpy as np
from fontTools.ttLib import TTCollection, TTFont
from PIL import Image, ImageDraw, ImageFont

SIGNS = {**dict(zip('KQRBNP', '♔♕♖♗♘♙')), **dict(zip('kqrbnp', '♚♛♜♝♞♟'))}
LETTERS = '.PNBRQKpnbrqk'
CELL = 24
BIG = 96


def ground(rng):
    dark = rng.random() < 0.5
    im = Image.new('L', (BIG, BIG), 255)
    d = ImageDraw.Draw(im)
    if dark:
        if rng.random() < 0.5:
            step = rng.choice([6, 9, 12])
            for i in range(-BIG, BIG, step):
                d.line([(i, BIG), (i + BIG, 0)], fill=rng.choice([0, 90, 160]), width=rng.choice([1, 2, 3]))
        else:
            d.rectangle([0, 0, BIG, BIG], fill=rng.randint(130, 235))
    return im, d


def drawn(pieces, letter, rng):
    im, _ = ground(rng)
    if letter != '.':
        side = rng.randint(80, 100)
        piece = pieces[letter].resize((side, side), Image.LANCZOS)
        im.paste(piece.convert('L'), ((BIG - side) // 2, (BIG - side) // 2 + rng.randint(-3, 3)), piece.getchannel('A'))
    return np.asarray(im.resize((CELL, CELL), Image.BOX), np.uint8)


def square(font, letter, rng):
    im, d = ground(rng)
    if letter != '.':
        box = d.textbbox((0, 0), SIGNS[letter], font=font)
        x, y = (BIG - box[0] - box[2]) / 2, (BIG - box[1] - box[3]) / 2 + rng.uniform(-3, 5)
        if letter.isupper():
            # The inside of a white piece is white, whatever the square: the sign of the black one covers it.
            d.text((x, y), SIGNS[letter.lower()], font=font, fill=255)
        d.text((x, y), SIGNS[letter], font=font, fill=0)
    return np.asarray(im.resize((CELL, CELL), Image.BOX), np.uint8)


def write(name, make, rng):
    y = [LETTERS.index(c) for c in LETTERS for _ in range(24)]
    y += [0] * (64 - len(y) % 64)
    x = [make(LETTERS[k], rng) for k in y]
    np.savez_compressed(name, x=np.array(x).reshape(-1, 64, CELL, CELL), y=np.array(y, np.uint8).reshape(-1, 64))
    print(name)


def main(out, sets=None):
    rng = random.Random(3)
    for folder in sorted(glob.glob(sets + '/*')) if sets else []:
        pieces = {c: Image.open(f"{folder}/{'w' if c.isupper() else 'b'}{c.upper()}.png").convert('RGBA') for c in SIGNS}
        write(f'{out}/set-{folder.rsplit("/", 1)[1]}.npz', lambda c, r, p=pieces: drawn(p, c, r), rng)
    done = 0
    for path in sorted(glob.glob('/System/Library/Fonts/**/*.tt[cf]', recursive=True) + glob.glob('/Library/Fonts/*.tt[cf]') + glob.glob('/System/Library/Fonts/**/*.otf', recursive=True)):
        try:
            if 'LastResort' in path:
                continue
            f = TTCollection(path).fonts[0] if path.endswith('ttc') else TTFont(path)
            if not all(ord(c) in f.getBestCmap() for c in SIGNS.values()):
                continue
            font = ImageFont.truetype(path, 100)
            tall = max(font.getbbox(SIGNS[c])[3] - font.getbbox(SIGNS[c])[1] for c in 'KQ')
            sizes = [ImageFont.truetype(path, int(100 * BIG * part / tall)) for part in (0.72, 0.8, 0.88)]
        except Exception as e:  # a font that cannot be read is one less
            print(path, e)
            continue
        write(f'{out}/font-{done}.npz', lambda c, r, z=sizes: square(r.choice(z), c, r), rng)
        print(path)
        done += 1


if __name__ == '__main__':
    main(*sys.argv[1:])
