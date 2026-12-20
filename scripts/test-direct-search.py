# Run with Python Playwright and Chromium against npm run start. The first lookup uses live data.
from playwright.sync_api import sync_playwright
from urllib.parse import urlsplit,parse_qs
import os
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get("BROWSER"),args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--no-zygote'])
 p=b.new_page(viewport={"width":393,"height":852},is_mobile=True,has_touch=True,device_scale_factor=1)
 p.set_default_timeout(12000)
 p.on("pageerror",lambda e:print("PAGE ERROR",e))
 p.on('console',lambda m:print(m.text[:160]) if m.type=='error' else None)
 p.on('response',lambda r:print(r.status,r.url) if '/api/' in r.url else None)
 home=os.environ.get('BASE_URL','http://127.0.0.1:3000/')
 def start():
  r=p.goto(home,wait_until='networkidle')
  assert 'unsafe-inline' not in r.headers['content-security-policy']
  p.wait_for_timeout(300)
 z=p.get_by_label('ZIP code')
 button=p.get_by_label('Search contacts')
 start()
 z.fill("10002")
 p.get_by_text("Pets",exact=True).tap()
 with p.expect_response('**/api/contacts?*',timeout=65000) as pending:
  p.get_by_text('Pet store',exact=True).tap()
  p.wait_for_timeout(350)
  assert 'Search this category' not in p.locator('body').inner_text()
 r=pending.value
 print(r.status,r.json().get('liveStatus'))
 assert r.ok and 'zip=10002' in r.url and 'category=pet-store' in r.url
 p.locator('.result-open').first.wait_for()
 p.wait_for_timeout(500)
 n=p.locator('.result-open').count()
 h=p.locator('h1').inner_text()
 print('results header',h)
 assert h==f'10002 · Pet store · {n}'
 assert all(x['businessType']=='Pet store' for x in r.json()['records'])
 assert not p.locator('.mapping-panel').count()
 print('scroll width',p.evaluate('document.documentElement.scrollWidth'))
 p.screenshot(path='RealContact-Pet-store-393.png')
 p.locator('.result-open').first.tap()
 p.get_by_text('Contact Card',exact=True).wait_for()
 assert 'Manual mapping' not in p.locator('body').inner_text()
 print('card PASS')
 start()
 assert z.input_value()=='10002'
 z.fill('')
 button.tap()
 assert z.evaluate('(el)=>el===document.activeElement')
 assert p.locator('.zip-hint').inner_text()=='Enter ZIP'
 print('empty ZIP focus + Enter ZIP PASS')
 z.fill('SW1A 1AA')
 p.get_by_label('Country').select_option('GB')
 p.get_by_role('button',name='Person',exact=True).tap()
 p.reload(wait_until='networkidle')
 assert z.input_value()=='SW1A 1AA'
 assert p.get_by_label('Country').input_value()=='GB'
 assert p.get_by_role('button',name='Person',exact=True).get_attribute('aria-pressed')=='true'
 print('session reload ZIP country kind PASS')
 p.route('**/api/postal/resolve?*',lambda route:route.fulfill(json={'zip':'SW1A 1AA','country':'GB','latitude':51,'longitude':0,'city':'London','state':''}))
 p.route('**/api/contacts?*',lambda route:route.fulfill(json={'records':[],'emptyReason':'No contacts'}))
 for action in [p.get_by_text('Restaurant',exact=True),button]:
  with p.expect_request('**/api/contacts?*') as req: action.tap()
  params=parse_qs(urlsplit(req.value.url).query)
  assert [params[k][0] for k in ['category','zip','country','kind']]==['restaurant','SW1A 1AA','GB','Person']
  p.locator('.empty-screen .icon-back').tap()
 print('chip + green button direct request parameters PASS (intercepted transport)')
 b.close()
