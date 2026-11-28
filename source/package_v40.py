"""Rebuild a COMPLETE package without filtering assets or authoring files."""
from pathlib import Path
import argparse, hashlib, json, zipfile
root = Path(__file__).resolve().parent.parent
parser = argparse.ArgumentParser()
parser.add_argument('--output', type=Path, default=root / 'dist' / 'NamChenXi_V44_COMPLETE_250x250.zip')
args = parser.parse_args()
destination = args.output.resolve()
excluded = {root / 'ASSET_MANIFEST.json', destination}
def files():
    return sorted(p for p in root.rglob('*') if p.is_file() and p not in excluded
                  and p.relative_to(root).parts[0] not in {'dist', 'qa-output', '.git'}
                  and '__pycache__' not in p.parts)
entries = [{'path': p.relative_to(root).as_posix(), 'bytes': p.stat().st_size,
            'sha256': hashlib.sha256(p.read_bytes()).hexdigest()} for p in files()]
manifest = {'version': 'V44 COMPLETE', 'map_metres': [250,250], 'algorithm': 'SHA-256',
            'note': 'Manifest excludes itself, dist/, qa-output/ and .git/. All shipped source and assets included.',
            'files': entries}
(root / 'ASSET_MANIFEST.json').write_text(json.dumps(manifest, ensure_ascii=False, indent=2)+'\n', encoding='utf-8')
destination.parent.mkdir(parents=True, exist_ok=True)
with zipfile.ZipFile(destination, 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as z:
    for directory in sorted(p for p in root.rglob('*') if p.is_dir() and p.relative_to(root).parts[0] not in {'dist','qa-output','.git'} and '__pycache__' not in p.parts):
        z.write(directory, directory.relative_to(root).as_posix()+'/')
    for p in files() + [root / 'ASSET_MANIFEST.json']:
        z.write(p, p.relative_to(root).as_posix())
with zipfile.ZipFile(destination) as z:
    if z.testzip(): raise RuntimeError('ZIP CRC check failed')
print(f'{destination}: {destination.stat().st_size} bytes; {len(entries)} hashed files + manifest')
