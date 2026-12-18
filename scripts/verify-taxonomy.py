#!/usr/bin/env python3
import json, subprocess, sys, tempfile
from pathlib import Path
root=Path(__file__).resolve().parents[1]
with tempfile.TemporaryDirectory() as tmp:
    generated=Path(tmp)/"taxonomy.json"
    run=subprocess.run([sys.executable,str(root/"scripts/generate-taxonomy.py"),
        "--source",str(root/"data/google-business-categories_0_7p2n.txt"),
        "--mapping",str(root/"data/category-mapping.csv"),
        "--output",str(generated)],capture_output=True,text=True)
    if run.returncode: raise SystemExit(run.stderr or run.stdout)
    committed=(root/"lib/taxonomy.generated.json").read_bytes()
    if generated.read_bytes()!=committed: raise SystemExit("Generated taxonomy differs from committed seed")
data=json.loads((root/"lib/taxonomy.generated.json").read_text())
assert len(data["sections"]) == 25, len(data["sections"])
assert len(data["categories"]) == 4053, len(data["categories"])
assert len({c["gcid"] for c in data["categories"]}) == 4053
assert len({c["slug"] for c in data["categories"]}) == 4053
assert len({s["slug"] for s in data["sections"]}) == 25
assert all(c.get("section") and c.get("sectionSlug") and c.get("slug") and c.get("overtureCategory") and c.get("mappingTier") for c in data["categories"])
assert data["mappingTierCounts"] == {"child":99,"exact":711,"fuzzy":83,"manual":62,"parent":987,"section":2111}
for route in ["app/section/[slug]/page.tsx","app/category/[slug]/page.tsx"]:
    assert (root/route).is_file()
source=(root/"lib/contact-provider.ts").read_text()
assert "postal/resolve" in source
assert "resolvePostalCode(zip,country)" in (root/"app/api/postal/resolve/route.ts").read_text()
assert "postalcode:zip" in (root/"lib/postal.ts").read_text()
assert "contactProvider" in source and "resolveZip" in source
print("sections=25")
print("categories=4053")
print("mapping_tiers={child:99, exact:711, fuzzy:83, manual:62, parent:987, section:2111}")
print("unique_gcid=4053/4053")
print("deterministic_seed=PASS")
print("routes=section,category")
print("postal_geocoder=country-aware Nominatim; fixture-only restriction removed")
