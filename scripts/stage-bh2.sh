#!/usr/bin/env bash
set -euo pipefail
# Run from repository root. Optional argument is the original downloaded SWF.
out="$(mktemp -d "${TMPDIR:-/tmp}/openarcade-bh2.XXXXXX")"
trap 'rm -rf "$out"' EXIT
mkdir -p "$out/assets" "$out/vendor/ruffle"
if [ "$#" -gt 0 ]; then
  cp -- "$1" "$out/assets/bullet-heaven-2.swf"
else
  curl --fail --location --proto '=https' --proto-redir '=https' --retry 2 --max-time 120 'https://external.kongregate-games.com/gamez/0024/7191/live/embeddable_247191.swf' -o "$out/assets/bullet-heaven-2.swf"
fi
printf '%s  %s\n' '508cf6e0a010fb80704fb81c35aeac1424a29c3cf5e6fcaf911eb1bda13b28ec' "$out/assets/bullet-heaven-2.swf" | sha256sum -c -
python3 - "$out/assets/bullet-heaven-2.swf" <<'PY'
import pathlib, sys, struct, zlib
b=pathlib.Path(sys.argv[1]).read_bytes()
assert len(b)==23951016 and b[:3]==b'CWS' and b[3]==27
assert len(zlib.decompress(b[8:]))+8==struct.unpack_from('<I',b,4)[0]
PY
curl --fail --location --proto '=https' --proto-redir '=https' --retry 2 --max-time 120 'https://github.com/ruffle-rs/ruffle/releases/download/nightly-2026-12-01/ruffle-nightly-2026_12_01-web-selfhosted.zip' -o "$out/ruffle.zip"
printf '%s  %s\n' '190f39a0c7107e42bc9d2d5855e663d0e6bf84c037484ae1f5c34bad7046efea' "$out/ruffle.zip" | sha256sum -c -
python3 - "$out/ruffle.zip" "$out/vendor/ruffle" <<'PY'
import pathlib, shutil, stat, sys, zipfile
destination=pathlib.Path(sys.argv[2])
with zipfile.ZipFile(sys.argv[1]) as archive:
    items=archive.infolist()
    roots=[pathlib.PurePosixPath(i.filename).parent for i in items if pathlib.PurePosixPath(i.filename).name=='ruffle.js' and not i.is_dir()]
    assert len(roots)==1, 'Unexpected official release layout'
    root=roots[0]
    for item in items:
        p=pathlib.PurePosixPath(item.filename)
        assert not p.is_absolute() and '..' not in p.parts and not stat.S_ISLNK(item.external_attr >> 16), 'Unsafe archive entry'
        if item.is_dir():
            continue
        # Keep every archive file, flatten the sole runtime root if necessary.
        relative=p.relative_to(root) if p.is_relative_to(root) else p
        target=destination.joinpath(*relative.parts)
        target.parent.mkdir(parents=True, exist_ok=True)
        assert not target.exists(), 'Duplicate archive entry'
        with archive.open(item) as source, target.open('wb') as output:
            shutil.copyfileobj(source,output)
PY
rm "$out/ruffle.zip"
echo 'Official Ruffle selfhosted release verified: 190f39a0c7107e42bc9d2d5855e663d0e6bf84c037484ae1f5c34bad7046efea'
test -s "$out/vendor/ruffle/ruffle.js"
find "$out/vendor/ruffle" -name '*.wasm' -size +0c | grep -q .
cp docs/bullet-heaven-2-provenance.md "$out/PROVENANCE.md"
cp preview/bullet-heaven-2.html "$out/index.html"
cp preview/bullet-heaven-2.mjs "$out/preview.mjs"
cp flash-player.mjs "$out/flash-player.mjs"
# Refuse to overwrite prior previews or user files.
test ! -e candidate-bh2
mv "$out" candidate-bh2
trap - EXIT
echo 'Candidate staged at candidate-bh2/ (not a release).'
