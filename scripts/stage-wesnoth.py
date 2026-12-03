"""Prepare a standalone, runner-local site. Does not publish."""
import json, shutil, sys
from pathlib import Path
source,dest,evidence=map(Path,sys.argv[1:])
dest.mkdir()
for name in ("index.html","wesnoth.js","wesnoth.wasm","wesnoth.data","wesnoth.data.js"):
    f=source/name
    assert f.is_file() and f.stat().st_size>0
    shutil.copy2(f,dest/name)
p=dest/"index.html"
html=p.read_text()
anchor="function wesnothImportSaves() {"
assert html.count(anchor)==1
html=html.replace(anchor,anchor+'\n        alert("Save import disabled pending security review."); return;')
# Insert a visible return link without changing canvas dimensions.
assert html.count("</body>")==1
html=html.replace("</body>",'<a style="position:fixed;top:8px;left:8px;z-index:9999;background:#172034;color:white;padding:8px;text-decoration:none" href="https://aksharghatole.github.io/OpenArcade/">Back to OpenArcade</a>\n</body>')
p.write_text(html)
(dest/".nojekyll").touch()
report={"total_bytes":sum(f.stat().st_size for f in dest.rglob("*") if f.is_file()),"status":"local candidate, not distribution approval"}
evidence.mkdir(parents=True,exist_ok=True)
(evidence/"size.json").write_text(json.dumps(report,indent=2))
print(json.dumps(report))
assert report["total_bytes"]<1000000000,"Standalone site exceeds 1 GB"
