"""Build a runner-local integration candidate. Never publish from this script."""
import json, shutil, sys
from pathlib import Path
site, wesnoth, speed, evidence = map(Path, sys.argv[1:])
assert site.is_dir()
ports=site/"ports"
ports.mkdir()
w=ports/"wesnoth"
w.mkdir()
for name in ("index.html","wesnoth.js","wesnoth.wasm","wesnoth.data","wesnoth.data.js"):
    assert (wesnoth/name).stat().st_size>0
    shutil.copy2(wesnoth/name,w/name)
# The upstream save importer accepts untrusted ZIP paths. Disable import in the
# experimental candidate until path traversal and overwrite behavior are audited.
p=w/"index.html"
html=p.read_text()
anchor="function wesnothImportSaves() {"
assert html.count(anchor)==1
html=html.replace(anchor,anchor+'\n        alert("Save import is disabled in this experimental preview."); return;')
p.write_text(html)
shutil.copytree(speed,ports/"speed-dreams")
# Only the runner-local candidate receives the two test flags.
p=site/"release.mjs"
content=p.read_text()
for key in ("wesnothPreview","speedDreamsPreview"):
    assert content.count(key+":false")==1
    content=content.replace(key+":false",key+":true")
p.write_text(content)
report={"status":"private-integration-candidate-not-release","files":sum(p.is_file() for p in site.rglob("*")),"total_bytes":sum(p.stat().st_size for p in site.rglob("*") if p.is_file()),"ports":{p.name:sum(f.stat().st_size for f in p.rglob("*") if f.is_file()) for p in ports.iterdir()}}
evidence.mkdir(parents=True,exist_ok=True)
(evidence/"size-report.json").write_text(json.dumps(report,indent=2))
print(json.dumps(report))
assert report["total_bytes"]<=1_000_000_000,"Combined bundle exceeds conservative GitHub Pages 1 GB limit"
