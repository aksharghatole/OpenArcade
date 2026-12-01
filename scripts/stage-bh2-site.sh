#!/usr/bin/env bash
set -euo pipefail
test -s candidate-bh2/assets/bullet-heaven-2.swf
test -s candidate-bh2/vendor/ruffle/ruffle.js
test ! -e candidate-site
mkdir candidate-site
for file in index.html play.html style.css catalogue.mjs library.mjs player.mjs flash-player.mjs release.mjs sw.js LICENSE; do
 cp "$file" candidate-site/
done
cp -r candidate-bh2/assets candidate-bh2/vendor candidate-site/
cp candidate-bh2/PROVENANCE.md candidate-site/
# Only an experimental preview; source release gates remain false.
python3 - <<'PY'
from pathlib import Path
p=Path('candidate-site/release.mjs')
text=p.read_text()
assert 'gameDistributionApproved:false' in text
assert 'bulletHeavenVerified:false' in text
assert text.count('bulletHeavenPreview:false')==1
p.write_text(text.replace('bulletHeavenPreview:false','bulletHeavenPreview:true'))
PY
touch candidate-site/.nojekyll
