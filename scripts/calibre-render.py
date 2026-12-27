"""Renders an EPUB with calibre itself: calibre-debug scripts/calibre-render.py <book.epub> <folder>. Used to check src/server/render.ts."""
import json
import os
import sys

from calibre.srv.render_book import render

if __name__ == '__main__':
    book, out = sys.argv[-2:]
    os.makedirs(out, exist_ok=True)
    render(book, out, serialize_metadata=True)
    names = sorted(os.path.relpath(os.path.join(d, f), out) for d, _, fs in os.walk(out) for f in fs)
    print(json.dumps(names))
