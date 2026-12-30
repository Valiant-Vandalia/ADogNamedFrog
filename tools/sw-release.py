"""Test the upgrade of an active tab, cache migration and an offline return."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import os, sys, re
old, new = Path(sys.argv[1]), Path('_site').resolve()
keys = [re.search(r'farm-cache" content="([^"]+)', (p/'farm-dash/index.html').read_text()).group(1) for p in (old,new)]
assert keys[0]!=keys[1]
link = Path(sys.argv[2])
address = 'http://127.0.0.1:8313/farm-dash/'
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=os.environ['CHROMIUM'],args=['--disable-dev-shm-usage'])
    ctx = b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True)
    p = ctx.new_page()
    errors=[]
    p.on('pageerror',lambda e: errors.append(str(e)))
    p.goto(address)
    p.locator('#games28').tap()
    p.locator('#cup28').wait_for()
    p.wait_for_function('!!navigator.serviceWorker.controller')
    assert keys[0] in p.evaluate('caches.keys()')
    p.evaluate("localStorage.setItem('frogMute','1')")
    link.unlink()
    link.symlink_to(new, target_is_directory=True)
    p.evaluate("async()=>{const r=await navigator.serviceWorker.ready;await r.update()}")
    p.wait_for_function('async()=>!!(await navigator.serviceWorker.ready).waiting')
    assert p.locator('meta[name=farm-cache]').get_attribute('content')==keys[0]
    p.close()
    q=ctx.new_page()
    q.on('pageerror',lambda e: errors.append(str(e)))
    q.wait_for_timeout(1500)
    q.goto(address)
    q.wait_for_function('async keys=>{const all=await caches.keys();return all.includes(keys[1])&&!all.includes(keys[0])}',arg=keys)
    assert q.evaluate("localStorage.frogMute")=='1'
    ctx.set_offline(True)
    q.reload()
    q.locator('#start23').wait_for()
    assert q.locator('meta[name=farm-cache]').get_attribute('content')==keys[1]
    assert not errors,errors
    print('PASS: worker update waits for active race tab, retains preferences, refreshes shell and opens offline',keys)
    b.close()
