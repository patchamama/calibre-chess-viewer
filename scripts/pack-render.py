"""Puts what scripts/calibre-render.py wrote in one JSON file, to compare: pack-render.py <folder> <out.json>."""
import json
import os
import sys

folder, out = sys.argv[1:]
manifest = json.load(open(os.path.join(folder, 'calibre-book-manifest.json')))
manifest.pop('metadata', None)
manifest['texts'] = {n: open(os.path.join(folder, n), encoding='utf-8').read() for n, f in manifest['files'].items() if f['is_html'] or f['mimetype'] == 'text/css'}
json.dump(manifest, open(out, 'w'), ensure_ascii=False, indent=1)
