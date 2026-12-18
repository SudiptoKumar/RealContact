#!/usr/bin/env python3
"""Deterministically generate the RealContact taxonomy seed from supplied CSV inputs."""
from __future__ import annotations
import argparse, csv, json, re, sys
from collections import Counter, defaultdict
from pathlib import Path

TIERS = {"manual", "exact", "parent", "child", "fuzzy", "section"}

def slugify(value: str) -> str:
    value = value.lower().strip()
    value = re.sub(r"[^a-z0-9]+", "-", value).strip("-")
    return value or "category"

def read_csv(path: Path):
    with path.open("r", encoding="utf-8-sig", newline="") as handle:
        return list(csv.DictReader(handle))

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--source", default="data/google-business-categories_0_7p2n.txt")
    parser.add_argument("--mapping", default="data/category-mapping.csv")
    parser.add_argument("--output", default="lib/taxonomy.generated.json")
    args = parser.parse_args()
    source, mapping = read_csv(Path(args.source)), read_csv(Path(args.mapping))
    if len(source) != 4053 or len(mapping) != 4053:
        raise SystemExit(f"Expected exactly 4053 source and mapping rows; got {len(source)} and {len(mapping)}")
    source_by_id = {row["gcid"]: row for row in source}
    mapping_by_id = {row["gcid"]: row for row in mapping}
    if len(source_by_id) != 4053 or len(mapping_by_id) != 4053 or source_by_id.keys() != mapping_by_id.keys():
        raise SystemExit("Source and mapping GCID sets must be unique and identical")
    for gcid, mapped in mapping_by_id.items():
        original = source_by_id[gcid]
        for field in ("category", "world_businesses"):
            if original[field] != mapped[field]:
                raise SystemExit(f"Input mismatch for {gcid}: {field}")
        if mapped["method"] not in TIERS:
            raise SystemExit(f"Unknown mapping tier {mapped['method']} for {gcid}")
        if not mapped["group"] or not mapped["overture_code"]:
            raise SystemExit(f"Missing section or Overture category for {gcid}")
    groups = sorted({r["group"] for r in mapping}, key=str.casefold)
    if len(groups) != 25:
        raise SystemExit(f"Expected 25 sections; got {len(groups)}")
    category_name_counts = Counter(r["category"] for r in mapping)
    categories, sections = [], []
    by_group = defaultdict(list)
    for row in mapping:
        by_group[row["group"]].append(row)
    for group in groups:
        section_slug = slugify(group)
        entries = sorted(by_group[group], key=lambda r: (r["category"].casefold(), r["gcid"]))
        sections.append({
            "name": group, "slug": section_slug, "categoryCount": len(entries)
        })
        for row in entries:
            base = slugify(row["category"])
            category_slug = base if category_name_counts[row["category"]] == 1 else f"{base}-{row['gcid'].split(':',1)[-1]}"
            categories.append({
                "gcid": row["gcid"], "name": row["category"], "section": group,
                "sectionSlug": section_slug, "slug": category_slug,
                "worldCount": int(row["world_businesses"]) if row["world_businesses"] else None,
                "overtureCategory": row["overture_code"], "mappingTier": row["method"],
                "overturePath": [part for part in row["overture_path"].split(",") if part]
            })
    payload = {
        "schemaVersion": 1,
        "sourceRows": len(source), "categoryRows": len(categories),
        "sections": sections, "categories": categories,
        "mappingTierCounts": dict(sorted(Counter(r["mappingTier"] for r in categories).items()))
    }
    output = Path(args.output)
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"sections={len(sections)} categories={len(categories)}")
    print("mapping_tiers=" + json.dumps(payload["mappingTierCounts"], sort_keys=True))
    print(f"output={output}")
if __name__ == "__main__":
    main()
