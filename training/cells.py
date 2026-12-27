"""Cuts the squares of diagrams whose position is known: cells.py <find.mjs> <book.epub> <diagrams.json> <out.npz>.

The JSON has `diagrams`, a list of {image, fen, confirmed, scheme}. The books are not in the repository, only what is learned from them.
"""
import io
import json
import os
import re
import struct
import subprocess
import sys
import tempfile
import zipfile

import numpy as np
from PIL import Image

CELL = 24
LETTERS = '.PNBRQKpnbrqk'


def expand(fen):
    return re.sub(r'\d', lambda m: '.' * int(m.group()), fen.split()[0]).replace('/', '')


def grey(raw):
    im = Image.open(io.BytesIO(raw)).convert('RGBA')
    return Image.alpha_composite(Image.new('RGBA', im.size, 'white'), im).convert('L')


def main(finder, epub, labels, out):
    known = [d for d in json.load(open(labels))['diagrams'] if d.get('confirmed') and not d.get('scheme') and d.get('fen')]
    book = zipfile.ZipFile(epub)
    pictures, fens = [], []
    for d in known:
        try:
            pictures.append(grey(book.read(d['image'])))
            fens.append(expand(d['fen']))
        except (KeyError, OSError):
            pass
    with tempfile.NamedTemporaryFile(delete=False) as f:
        f.write(struct.pack('<I', len(pictures)))
        for im in pictures:
            scale = 128 / min(im.size)
            small = im.resize((round(im.width * scale), round(im.height * scale)), Image.BOX if scale < 1 else Image.BILINEAR)
            f.write(struct.pack('<II', *small.size) + small.tobytes())
    boxes = json.loads(subprocess.run(['node', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'boxes.mjs'), finder, f.name], capture_output=True, check=True, text=True).stdout)
    os.unlink(f.name)
    x, y = [], []
    lost = 0
    for im, fen, found in zip(pictures, fens, boxes):
        if len(found) != 1:
            lost += 1
            continue
        b = found[0]
        crop = im.resize((CELL * 8, CELL * 8), Image.BOX, box=(b['x'] * im.width, b['y'] * im.height, min(im.width, (b['x'] + b['width']) * im.width), min(im.height, (b['y'] + b['height']) * im.height)))
        a = np.asarray(crop, np.uint8).reshape(8, CELL, 8, CELL).transpose(0, 2, 1, 3).reshape(64, CELL, CELL)
        x.append(a)
        y.append([LETTERS.index(c) for c in fen])
    np.savez_compressed(out, x=np.array(x, np.uint8), y=np.array(y, np.uint8))
    print(os.path.basename(out), len(known), 'known,', len(x), 'cut,', lost, 'without one board', flush=True)


if __name__ == '__main__':
    main(*sys.argv[1:])
