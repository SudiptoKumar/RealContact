"""Static CSS visual harness only; not a Next.js runtime screenshot."""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
data=json.loads((root/'lib/taxonomy.generated.json').read_text())
sections=data['sections']; cats=data['categories']
def esc(v):
    return str(v).replace('&','&amp;').replace('<','&lt;').replace('>','&gt;').replace('"','&quot;')
def icon(svg): return f'<span class="section-icon"><svg viewBox="0 0 24 24" aria-hidden="true">{svg}</svg></span>'
def brand(): return '<header class="topbar"><div class="brand"><span class="brand-mark"><svg viewBox="0 0 24 24"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg></span><span>RealContact</span></div><div class="topbar-actions"><span class="fixture-label">SAMPLE DATA</span><span class="theme-button">◐</span></div></header>'
def wrap(content,theme):
    cls='app-shell dark' if theme=='dark' else 'app-shell'
    return f'<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>RealContact Gate 2</title></head><body><main class="{cls}"><div class="app-frame">{brand()}{content}</div></main></body></html>'
def home():
    folder='<path d="M3 6h7l2 2h9v11H3z"/>'
    tiles=''.join(f'<div class="section-tile">{icon(folder)}<span class="tile-name">{esc(s["name"])}</span><span class="tile-count">{s["categoryCount"]} categories</span></div>' for s in sections)
    top=sorted(cats,key=lambda c:c['worldCount'] if c['worldCount'] is not None else -1,reverse=True)[:8]
    rows=''.join(f'<div class="category-row"><span>{esc(c["name"])}</span><span class="category-count">{c["worldCount"]:,}</span><span>›</span></div>' for c in top)
    return f'''<section class="home-screen"><div class="search-panel"><label class="field-label">ZIP CODE</label><div class="zip-row"><div class="zip-input">90210</div><div class="country-select">US ▾</div></div><div class="segmented"><div class="segment active">Business</div><div class="segment">Person</div></div><label class="field-label category-select-label">CATEGORY</label><div class="category-select">Dentist · Health &amp; Medical</div><div class="primary-button search-button">Search</div></div><div class="section-heading">SECTIONS <span class="heading-count">· 25</span><span class="count-context">CATEGORY COUNTS</span></div><div class="sections-grid">{tiles}</div><div class="section-heading category-heading">CATEGORIES <span class="heading-count">· 4,053</span><span class="count-context">WORLD BUSINESS COUNTS</span></div><div class="category-list">{rows}</div></section>'''
def section_view():
    s=next(x for x in sections if x['name']=='Food & Drink')
    group=sorted([c for c in cats if c['section']==s['name']],key=lambda c:c['name'].casefold())[:18]
    rows=''.join(f'<div class="category-row"><span>{esc(c["name"])}</span><span class="category-count">{c["worldCount"]:,}</span><span>›</span></div>' for c in group)
    return f'<section class="taxonomy-screen"><div class="back-button">← All sections</div><div class="taxonomy-title"><h1>{esc(s["name"])}</h1><span>{s["categoryCount"]} categories</span></div><div class="taxonomy-list">{rows}</div></section>'
def category_view():
    c=next(x for x in cats if x['name']=='Dentist')
    tier=c['mappingTier']; label={'manual':'Manual mapping','exact':'Exact category match','parent':'Broader category match','child':'Broader category match','section':'Section-level broader results','fuzzy':'Mapping held for review'}[tier]
    name=' '.join(x.capitalize() for x in c['overtureCategory'].split('_'))
    return f'''<section class="taxonomy-screen"><div class="back-button">← {esc(c['section'])}</div><div class="taxonomy-title"><h1>{esc(c['name'])}</h1><span>{c['worldCount']:,} world businesses</span></div><div class="mapping-card"><strong>{label}</strong><span>Overture: {esc(name)} <span class="mapping-code">({esc(c['overtureCategory'])})</span></span><span>Tier: {tier}</span></div><div class="primary-button search-button">Search this category</div></section>'''
def results_view():
    names=['Example Dental Care','Sample Smile Studio','Westside Family Dental']
    rows=''.join(f'<div class="business-row {"selected" if i==0 else ""}"><span class="avatar">{n[0]}</span><span class="business-copy"><strong>{n}</strong><span>Beverly Hills, CA</span></span></div>' for i,n in enumerate(names))
    icons={
      'phone':'<svg viewBox="0 0 24 24"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.4 19.4 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7l.4 2.8a2 2 0 0 1-.6 1.7L7.6 9.5a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 1.7-.6l2.8.4a2 2 0 0 1 1.6 1.9Z"/></svg>',
      'mail':'<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',
      'globe':'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20"/></svg>',
      'pin':'<svg viewBox="0 0 24 24"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg>',
      'shield':'<svg viewBox="0 0 24 24"><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"/><path d="m9 12 2 2 4-4"/></svg>',
      'clock':'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>'}
    fields=[('PHONE','+1 (310) 555-0142','phone'),('EMAIL','contact@exampledental.test','mail'),('WEBSITE','exampledental.test','globe'),('ADDRESS','100 Example Ave, Beverly Hills, CA 90210','pin'),('SOURCE','Demonstration fixture','shield'),('LAST CHECKED','Not checked · sample only','clock')]
    fieldhtml=''.join(f'<div class="contact-field"><span class="field-icon">{icons[k]}</span><div class="contact-value"><span>{label}</span><strong>{value}</strong></div><span class="copy-button"><svg viewBox="0 0 24 24"><rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/></svg></span></div>' for label,value,k in fields)
    return f'''<section class="results-screen"><div class="back-button">← Back</div><div class="results-heading"><strong>90210</strong><span>·</span><strong>Beverly Hills, CA</strong><span>·</span><strong>Dentist</strong><span>·</span><span class="result-count">3</span></div><div class="mapping-note"><strong>Manual mapping</strong><span>Overture category: Dentist.</span></div><div class="business-list">{rows}</div><div class="contact-card"><div class="contact-title"><div><h1>Example Dental Care</h1><p>Dentist</p></div><span class="fixture-pill">SAMPLE</span></div><div class="contact-fields">{fieldhtml}</div></div><div class="result-actions"><div class="primary-button">Copy All</div><div class="secondary-button">Download</div></div><p class="fixture-disclaimer">Demonstration fixtures only · No live contact verification</p></section>'''
def empty_view():
    return '<section class="empty-screen"><div class="back-button">← Back</div><div class="empty-content"><span class="empty-icon">⌕</span><h1>No sample contacts found</h1><p>No sample contacts for Dentist in New York, NY.</p><div class="radius-control"><span>Search radius</span><strong>10 miles</strong></div><div class="radius-slider"></div><div class="primary-button widen-button">Widen radius</div><div class="text-button">Return to sample search</div></div></section>'
views={'home':home(),'section':section_view(),'category':category_view(),'results':results_view(),'empty':empty_view()}
out=root/'evidence'/'screenshots'; out.mkdir(parents=True,exist_ok=True)
css=(root/'app/globals.css').read_text()+'''\nsvg{fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}.brand-mark svg{stroke:white;width:24px;height:24px}.section-icon svg{width:23px;height:23px}.field-icon svg{width:21px;height:21px}.copy-button svg{width:17px;height:17px}a{color:inherit}'''
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    for view,content in views.items():
        for width,height in [(360,800),(393,852)]:
            for theme in ['light','dark']:
                page=browser.new_page(viewport={'width':width,'height':height},device_scale_factor=1)
                page.set_content(wrap(content,theme).replace('</head>',f'<style>{css}</style></head>'),wait_until='load')
                page.screenshot(path=str(out/f'{view}-{width}-{theme}.png'),full_page=True)
                page.close()
    browser.close()
print('Rendered 20 screenshots via Chromium static visual harness (not Next.js runtime).')
