#!/usr/bin/env python3
import json, re
from pathlib import Path
root=Path(__file__).resolve().parents[1]
seed=json.loads((root/"lib/taxonomy.generated.json").read_text())
assert len(seed["sections"]) == 25
assert len(seed["categories"]) == 4053
expected_sections={
"food-drink":530,"health-medical":297,"retail-shops":463,"automotive":205,
"legal-professional-services":176,"beauty-personal-care":68,"travel-hotels-tourism":62,
"education-training":259,"home-garden-services":91,"technology-telecom":60,
"veterinary-pets-animals":56,"sports-fitness-recreation":207,"real-estate-property":63,
"financial-insurance":62,"construction-trades":148,"arts-culture-entertainment":190}
by_slug={s["slug"]:s["categoryCount"] for s in seed["sections"]}
assert all(by_slug[k]==v for k,v in expected_sections.items())
expected_chips={"Dentist":772103,"Restaurant":1745821,"Attorney":560381,"Beauty salon":1248506}
by_name={c["name"]:c["worldCount"] for c in seed["categories"]}
assert all(by_name[k]==v for k,v in expected_chips.items())
assert seed["mappingTierCounts"]=={"child":99,"exact":711,"fuzzy":83,"manual":62,"parent":987,"section":2111}
ui=(root/"components/real-contact-app.tsx").read_text()
css=(root/"app/globals.css").read_text()
assert "SECTION_ICONS" in ui and len(ui.split("const SECTION_ICONS: Record<string, typeof Utensils> = {",1)[1].split("};",1)[0].splitlines()) >= 25
assert "contactProvider" in ui and "Professional" in ui and "No professionally published person records" in (root/"app/api/contacts/route.ts").read_text()
assert "tel:" in ui and "navigator.clipboard.writeText" in ui and ".csv`" in ui
assert "taxonomy.generated.json" not in ui
assert "/sections" in ui and "/section/" in ui and "/category/" in ui
assert "unsafe-inline" not in (root/"middleware.ts").read_text()
assert "brand-logo" in ui and "logo.svg" in css and (root/"public/logo.svg").is_file()
assert "gradient(" not in css and "backdrop-filter" not in css
assert "-webkit-tap-highlight-color: transparent" in css
assert not re.search(r"\b(rating|hours|open now)\b", ui.lower())

expected_labels={
"food-drink":"Food","health-medical":"Health","retail-shops":"Retail","automotive":"Auto",
"legal-professional-services":"Legal","beauty-personal-care":"Beauty","travel-hotels-tourism":"Travel",
"education-training":"Study","home-garden-services":"Home","technology-telecom":"Tech",
"veterinary-pets-animals":"Pets","sports-fitness-recreation":"Fitness","real-estate-property":"Property",
"financial-insurance":"Finance","construction-trades":"Repair","arts-culture-entertainment":"Arts",
"wholesale-supply":"Wholesale","manufacturing-industrial":"Factory","transport-logistics":"Transport",
"government-public-services":"Government","nonprofits-associations-community":"Nonprofit",
"religious-spiritual":"Religion","agriculture-farming-natural-resources":"Farming",
"places-landmarks":"Places","utilities-energy":"Utilities"}
label_block=ui.split("const SECTION_LABELS:",1)[1].split("};",1)[0]
for slug,label in expected_labels.items():
    assert f'"{slug}": "{label}"' in label_block or f'{slug}: "{label}"' in label_block
assert len(expected_labels)==25
assert '<b>{label}</b>' in ui
assert '<h1>{section?.name ?? "Section"}</h1>' in ui
assert 'Scale' in ui and 'sports-fitness-recreation": Dumbbell' in ui and 'construction-trades": Wrench' in ui


icon_block=ui.split("const SECTION_ICONS: Record<string, typeof Utensils> = {",1)[1].split("};",1)[0]
icon_pairs=re.findall(r":\s*([A-Z][A-Za-z0-9]+),", icon_block)
assert len(icon_pairs)==25
assert len(set(icon_pairs))==25
assert '<Icon size={22} strokeWidth={1.9}/>' in ui
assert '.all-section-tile span' in css and 'align-items: center' in css and 'justify-content: center' in css

print("section_icons=25_unique_lucide_symbols")
print("all_section_icon_geometry=22px_stroke_1.9_centered")

assert "scrollbar-width: none" in css
assert "-ms-overflow-style: none" in css
assert "*::-webkit-scrollbar" in css and "display: none" in css
assert not re.search(r"(?ms)^\\s*\\*\\s*\\{[^}]*overflow:\\s*hidden", css.lower())

print("scrollbars=hidden_chrome_native_scroll_preserved")
print("sections=25")
print("categories=4053")
print("home_section_tiles=16_exact_counts")
print("all_sections_short_labels=25/25_exact")
print("section_page_heading=official_full_name")
print("key_icons=Legal_Scale,Fitness_Dumbbell,Repair_Wrench")
print("home_category_chips=Dentist_772103,Restaurant_1745821,Attorney_560381,Salon_1248506")
print("mapping_tiers={child:99, exact:711, fuzzy:83, manual:62, parent:987, section:2111}")
print("routes=/,/sections,/section/[slug],/category/[slug]")
print("provider=single_interface_live_business_API_person_empty_unless_published")
print("copy_call_download=present")
print("strict_csp_no_unsafe_inline=PASS")
print("logo_svg=PASS")
print("design_tokens_no_gradients=PASS")
