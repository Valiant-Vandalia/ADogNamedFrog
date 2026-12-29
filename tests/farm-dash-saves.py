"""Farm Dash title, upgrade and storage regression. Local test sites only.

Requires Playwright for Python and Chromium. Serve the two built _site
directories on separate loopback origins. Example:
  python tests/farm-dash-saves.py --before http://127.0.0.1:8310/farm-dash/ \
    --url http://127.0.0.1:8312/farm-dash/ --output qa-saves
Use CHROMIUM to select an installed browser. The baseline fixture is earned
in a new disposable context. Never use an existing browser profile.
"""
import argparse
import json
import os
import time
import traceback
from pathlib import Path
from urllib.parse import urlparse

from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--url', default='http://127.0.0.1:8312/farm-dash/')
parser.add_argument('--before', default='http://127.0.0.1:8310/farm-dash/')
parser.add_argument('--output', default='qa-saves')
parser.add_argument('--only', nargs='*', help='Subset of test function names')
args = parser.parse_args()
for address in [args.url, args.before]:
    if urlparse(address).hostname not in ('localhost', '127.0.0.1', '::1'):
        raise ValueError('Use local test sites only')
out = Path(args.output)
out.mkdir(exist_ok=True, parents=True)
tests, errors, results = [], [], []


def case(func):
    tests.append(func)
    return func


def wait_intercept(tab, held):
    # Poll the network route, since a slow renderer may display Cancel before
    # the browser has dispatched the corresponding preloaded request.
    deadline = time.monotonic() + 12
    while not held and time.monotonic() < deadline:
        tab.wait_for_timeout(40)
    assert held, 'Required network request did not start'


def db(tab):
    return tab.evaluate("JSON.parse(localStorage.getItem('farmLiving6'))")


def open_tab(context, initial=None, url=args.url, init=None):
    tab = context.new_page()
    tab.on('pageerror', lambda err: errors.append(str(err)))
    tab.set_default_timeout(28000)
    if init:
        tab.add_init_script(init)
    if initial:
        tab.goto(url)
        tab.evaluate('(items)=>Object.assign(localStorage,items)', initial)
    tab.goto(url)
    tab.locator('#start23').wait_for()
    return tab


def screenshot(tab, name):
    tab.screenshot(path=out / (name + '.png'))


def earned_profile(ctx):
    """Generate a genuine closed pre-upgrade run with a first-time bonus."""
    tab = open_tab(ctx, url=args.before)
    tab.locator('#start23').tap()
    # The previous public release already had one-tap Practice.
    if tab.locator('#action11').count() == 0:
        tab.locator('[data-open=play]').tap()
        tab.locator('#quick22').tap()
    tab.wait_for_function("typeof state!=='undefined'&&state==='run'&&g.time>0", timeout=40000)
    while True:
        tab.wait_for_function("""state!=='run'||(!g.jumps&&g.items.some(o=>
          o.kind==='hay'&&o.x-g.scroll>20&&o.x-g.scroll<130))""")
        if tab.evaluate("state!=='run'"):
            break
        tab.keyboard.down('Space')
        tab.wait_for_timeout(275)
        tab.keyboard.up('Space')
        tab.wait_for_timeout(130)
    tab.locator('#practiceAgain').wait_for()
    result = db(tab)
    assert result['slots'][0]['extras']['seven']['claims']['practice'] == 1
    assert result['slots'][0]['extras']['seven']['bonus'] == 20
    return json.dumps(result, separators=(',', ':'))


@case
def cancel_before_play(ctx):
    t = open_tab(ctx)
    held = []
    t.route('**/hay.webp', lambda route: held.append(route))
    t.locator('#start23').dblclick()
    t.locator('#cancelTrail24').wait_for()
    wait_intercept(t,held)
    assert t.evaluate("!extra6.welcome25&&!extra6.tutorial")
    screenshot(t, 'held-bale')
    t.locator('#cancelTrail24').tap()
    t.locator('#start23').wait_for()
    for route in held:
        route.continue_()
    t.wait_for_timeout(700)
    assert t.evaluate("state==='cover'&&!extra6.welcome25&&!extra6.tutorial")
    assert t.locator('#start23').get_attribute('data-open') == 'play'
    t.reload()
    assert t.locator('#start23').get_attribute('data-open') == 'play'
    assert not db(t)['slots'][0]['extras'].get('welcome25')
    t.unroute('**/hay.webp')
    t.locator('#start23').focus()
    t.keyboard.press('Space')
    t.wait_for_function("typeof state!=='undefined'&&state==='run'&&extra6.welcome25&&g.time>0")
    assert t.evaluate("g.jumps===0&&g.inputs20===0&&runKind6==='practice'&&extra6.tutorial")
    t.wait_for_function("JSON.parse(localStorage.farmLiving6).slots[0].extras.welcome25")
    t.reload()
    assert t.locator('#start23').get_attribute('data-open') == 'continue'
    return 'Delayed bale + rapid click + Cancel + late response left tutorial unacknowledged. Space started a single Practice with zero jump inputs and Continue after the playable tick'


@case
def conflict_while_loading(ctx):
    b = open_tab(ctx)
    a = open_tab(ctx)
    held = []
    a.route('**/hay.webp', lambda route: held.append(route))
    a.locator('#start23').tap()
    a.locator('#cancelTrail24').wait_for()
    wait_intercept(a,held)
    b.evaluate("data=>localStorage.setItem('farmLiving6',data)",profile)
    a.locator('#conflict23').wait_for()
    for route in held:
        route.continue_()
    a.keyboard.press('Escape')
    a.locator('#conflict23').wait_for(state='hidden')
    a.locator('#start23').wait_for()
    a.wait_for_timeout(400)
    assert a.evaluate("state==='cover'&&!extra6.welcome25&&g===null")
    assert a.evaluate("localStorage.farmLiving6") == profile
    a.locator('#start23').click()
    with a.expect_navigation():
        a.locator('#reload23').click()
    assert a.locator('#start23').get_attribute('data-open') == 'continue'
    return 'Another tab replaced a pending Practice. Conflict dismissal returned to title, no ghost race, reload selected the new farm'


@case
def cancel_during_boot(ctx):
    t = open_tab(ctx)
    held = []
    t.route('**/v6.js*',lambda route: held.append(route),times=1)
    t.locator('#start23').tap()
    t.locator('#cancel24').wait_for()
    wait_intercept(t,held)
    t.locator('#cancel24').tap()
    for route in held:
        route.continue_()
    t.unroute('**/v6.js*')
    t.wait_for_function("typeof window.cover21.open==='function'")
    assert t.evaluate("state==='cover'&&!extra6.welcome25&&g===null")
    assert t.locator('#start23').get_attribute('data-open') == 'play'
    t.locator('#explore11').tap()
    t.locator('#skip21').wait_for()
    assert t.evaluate("state==='menu'&&!extra6.welcome25&&g===null")
    return 'A canceled script preload completed after Back. Begin adventure remained usable and no race started'


@case
def valid_upgrade(ctx):
    t = open_tab(ctx, {'farmLiving6': profile, 'frogMute': '1'})
    assert t.locator('#start23').get_attribute('data-open') == 'continue'
    assert 'Farm 1' in t.locator('#start23').inner_text()
    assert t.locator('#audio23').get_attribute('aria-pressed') == 'false'
    assert t.locator('#action11').inner_text().strip() == 'Continue Adventure'
    assert t.evaluate("document.querySelector('#music').paused")
    t.locator('#start23').focus()
    t.keyboard.press('Enter')
    t.locator('#options7').wait_for()
    t.locator('#options7').tap()
    t.locator('#title21').tap()
    t.locator('#start23').wait_for()
    t.reload()
    actual = db(t)['slots'][0]
    before = json.loads(profile)['slots'][0]
    for key in ('profile', 'p', 'records', 'best'):
        assert actual[key] == before[key], key
    for key in ('bonus', 'claims', 'lastRun24', 'ward15', 'read'):
        assert actual['extras']['seven'][key] == before['extras']['seven'][key], key
    assert t.locator('#start23').get_attribute('data-open') == 'continue'
    assert t.locator('#audio23').get_attribute('aria-pressed') == 'false'
    return 'Baseline runner, coins, records, cosmetics, Practice reward and mute preserved'


@case
def multiple_farms(ctx):
    t = open_tab(ctx, {'farmLiving6': profile})
    t.locator('[data-open=new]').tap()
    t.locator('#slot210').tap()
    t.locator('#keepFarm21').tap()
    t.locator('#slot211').tap()
    t.locator('#skip21').tap()
    t.locator('#options7').wait_for()
    t.reload()
    assert 'Farm 2' in t.locator('#start23').inner_text()
    assert db(t)['slots'][0] == json.loads(profile)['slots'][0]
    t.locator('[data-open=load]').tap()
    t.locator('#slot210').tap()
    t.locator('#options7').wait_for()
    t.reload()
    assert 'Farm 1' in t.locator('#start23').inner_text()
    assert db(t)['slots'][1]['extras']['welcome25']
    return 'Replacement declined, empty Farm 2 started, Farm 1 reselected, both retained'


@case
def damaged_with_backup(ctx):
    t = open_tab(ctx, {'farmLiving6': '{bad', 'farmLiving7backup': profile})
    assert t.locator('#start23').get_attribute('data-open') == 'review'
    t.locator('#start23').tap()
    t.locator('#salvage25').wait_for()
    screenshot(t, 'recovery')
    assert t.evaluate('localStorage.farmLiving6') == '{bad'
    with t.expect_download() as item:
        t.locator('#download24').click()
    export = json.loads(item.value.path().read_text())
    assert export['copies'][:2] == ['{bad', profile]
    t.on('dialog', lambda d: d.accept())
    with t.expect_navigation():
        t.locator('#salvage25').click()
    assert t.locator('#start23').get_attribute('data-open') == 'continue'
    assert db(t) == json.loads(profile)
    assert t.evaluate("""Object.keys(localStorage).some(key=>key.startsWith('archive25.')
       && JSON.parse(localStorage[key]).copies[0]==='{bad')""")
    return 'Corrupt bytes exported and archived before explicit mirror recovery'


@case
def incompatible(ctx):
    missing_record = json.loads(profile)
    del missing_record['slots'][1]['records']
    t = open_tab(ctx, {'farmLiving6': json.dumps(missing_record)})
    assert t.locator('#start23').get_attribute('data-open') == 'review'
    t.locator('#start23').click()
    t.locator('#closeSave11').click()
    assert t.locator('#start23').get_attribute('data-open') == 'review'
    assert db(t) == missing_record
    t.close()
    old = '{"version":888,"active":0,"slots":[]}'
    t = open_tab(ctx, {'farmLiving6': old})
    assert t.locator('#start23').get_attribute('data-open') == 'review'
    t.locator('#start23').tap()
    t.locator('#fresh24').wait_for()
    t.keyboard.press('Escape')
    t.locator('#unsaved24').wait_for(state='hidden')
    assert t.locator('#start23').is_visible()
    t.locator('#start23').click()
    t.locator('#fresh24').click()
    t.locator('#quick22').wait_for()
    assert t.evaluate('localStorage.farmLiving6') == old
    assert t.evaluate("JSON.parse(localStorage['fresh24.farmLiving6']).version") == 6
    return 'Unsupported generation preserved in original namespace after explicit fresh start'


@case
def denied_then_guest(ctx):
    t = open_tab(ctx, init="""const orig=Storage.prototype.getItem;
      Storage.prototype.getItem=function(key){
        if(!window.restored)throw new DOMException('Storage unavailable','SecurityError');
        return orig.call(this,key)
      }""")
    assert t.locator('#start23').get_attribute('data-open') == 'review'
    t.locator('#start23').click()
    t.locator('#stay24').click()
    t.locator('#skip21').wait_for()
    assert t.evaluate("!performance.getEntriesByType('resource').some(e=>e.name.includes('/world/'))")
    t.locator('#skip21').click()
    t.locator('#options7').click()
    t.locator('#saveGuest25').click()
    with t.expect_download() as item:
        t.locator('#guestCopy25').click()
    assert json.loads(item.value.path().read_text())['version'] == 7
    t.evaluate('window.restored=true')
    t.locator('#refreshGuest25').click()
    t.on('dialog', lambda d: d.accept())
    t.locator('#guestSlot251').click()
    t.locator('#options7').wait_for()
    t.close()
    t = open_tab(ctx)
    assert 'Farm 2' in t.locator('#start23').inner_text()
    assert db(t)['active'] == 1
    return 'Denied read → guest → valid backup → permission restored → confirmed save to Farm 2'


@case
def quota_retry(ctx):
    t = open_tab(ctx, init="""const orig=Storage.prototype.setItem;
      Storage.prototype.setItem=function(key,value){
        if(!window.restored)throw new DOMException('Full','QuotaExceededError');
        return orig.call(this,key,value)
      }""")
    t.locator('#start23').click()
    t.locator('#retrySave24').wait_for()
    assert db(t) is None
    assert t.evaluate("state==='cover'")
    t.evaluate('window.restored=true')
    t.locator('#retrySave24').click()
    t.locator('#unsaved24').wait_for(state='hidden')
    assert db(t)['active'] == 0
    assert t.locator('#start23').get_attribute('data-open') == 'play'
    return 'Full storage stopped launch, retry saved clean farm after space restored'


@case
def tab_conflict(ctx):
    a = open_tab(ctx, {'farmLiving6': profile})
    a.locator('[data-open=settings]').tap()
    a.locator('#prefs210').wait_for()
    b = open_tab(ctx)
    b.locator('#audio23').tap()
    a.wait_for_function("muted && music.paused")
    b.locator('#audio23').tap()
    assert a.evaluate("muted && music.paused")
    b.locator('[data-open=new]').click()
    b.locator('#slot211').click()
    b.locator('#skip21').click()
    b.locator('#options7').click()
    b.locator('#title21').click()
    b.locator('#start23').wait_for()
    expected = db(b)
    assert expected['active'] == 1
    a.bring_to_front()
    a.locator('#copy23').wait_for()
    screenshot(a, 'conflict')
    with a.expect_download() as item:
        a.locator('#copy23').click()
    assert json.loads(item.value.path().read_text())['active'] == 0
    a.locator('#stay23').click()
    assert a.evaluate('farmStore23.guest')
    a.reload()
    assert db(a) == expected
    assert 'Farm 2' in a.locator('#start23').inner_text()
    return 'Newer tab saved a second farm, stale tab exported and played as guest without overwrite'


@case
def script_failure_and_backup(ctx):
    t = open_tab(ctx, {'farmLiving6': profile})
    t.route('**/v6.js*', lambda route: route.abort())
    t.locator('#start23').click()
    t.locator('#retry24').wait_for()
    with t.expect_download() as item:
        t.locator('#copy24').click()
    assert json.loads(item.value.path().read_text())['copies'][0] == profile
    t.unroute('**/v6.js*')
    with t.expect_navigation():
        t.locator('#retry24').click()
    t.locator('#start23').tap()
    t.locator('#options7').wait_for()
    assert db(t)['slots'][0]['p']['coins'] == json.loads(profile)['slots'][0]['p']['coins']
    return 'Script failure supplied raw recovery export and a clean reload retry'


@case
def title_keyboard_and_back(ctx):
    t = open_tab(ctx)
    assert not t.evaluate("performance.getEntriesByType('resource').some(e=>e.name.includes('.mp3'))")
    assert t.locator('#explore11').inner_text().strip() == 'Begin adventure'
    t.locator('#explore11').focus()
    t.keyboard.press('Space')
    t.locator('#quick22').wait_for()
    screenshot(t, 'explore')
    assert t.locator('#watchStory31').is_visible()
    assert not t.evaluate("performance.getEntriesByType('resource').some(e=>e.name.includes('/cinema31/'))")
    # Missing movie must leave an accessible way back, even on a fresh farm.
    t.route('**/cinema31/1.mp4*', lambda route: route.abort())
    t.locator('#watchStory31').focus()
    t.keyboard.press('Enter')
    t.locator('.cinemaError31').wait_for()
    t.keyboard.press('Escape')
    t.locator('#storyDialog31').wait_for(state='detached')
    assert t.evaluate("state==='menu'&&g===null&&!extra6.welcome25&&document.activeElement.id==='watchStory31'")
    t.locator('.a31brief button').first.click()
    t.locator('#storyDialog31 .a31input').wait_for()
    t.keyboard.press('Escape')
    t.locator('#storyDialog31').wait_for(state='detached')
    assert t.evaluate("state==='menu'&&g===null&&!extra6.welcome25&&!extra6.tutorial")

    t.locator('#goBack21').click()
    assert t.locator('#start23').get_attribute('data-open') == 'play'
    t.locator('[data-open=guide]').focus()
    t.keyboard.press('Enter')
    t.locator('#modal').wait_for()
    t.keyboard.press('Escape')
    t.locator('#start23').wait_for()
    assert t.evaluate("state==='cover'&&document.activeElement.id==='start23'")
    return 'No audio before intent, Space opened Begin adventure, unavailable film and lesson closed without advancing the farm, Enter opened Help, Back restored title focus'


@case
def responsive_titles(ctx):
    samples = []
    dimensions = [(320,568),(375,556),(390,690),(430,790),(844,330),(810,940),(1024,650),(1366,768)]
    for saved in (False,True):
        t = open_tab(ctx, {'farmLiving6':profile} if saved else None)
        for w,h in dimensions:
            t.set_viewport_size({'width':w,'height':h})
            t.wait_for_timeout(150)
            controls = t.evaluate("""[...document.querySelectorAll('#cover21 button,#cover21 a')]
              .filter(el=>el.getClientRects().length).map(el=>{
               const {left,top,right,bottom,width,height}=el.getBoundingClientRect()
               return {name:el.id||el.textContent.trim(),left,top,right,bottom,width,height,
                 hits:el.contains(document.elementFromPoint(left+width/2,top+height/2))}
              })""")
            for control in controls:
                assert control['width']>=44 and control['height']>=44, (w,h,control)
                assert control['left']>=0 and control['top']>=0 and control['right']<=w+.5 and control['bottom']<=h+.5, (w,h,control)
                assert control['hits'], (w,h,control)
            samples.append(dict(width=w,height=h,saved=saved,controls=controls))
            if w in (320,390,844,810,1366):
                t.wait_for_timeout(550)
                screenshot(t, f'{"return" if saved else "fresh"}-{w}')
        t.close()
    (out/'title-layouts.json').write_text(json.dumps(samples,indent=2))
    return 'All visible title targets on both fresh and saved layouts hit-tested at 8 viewports, minimum 44 CSS px'


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),
        args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
    def new_context():
        return browser.new_context(viewport={'width':390,'height':690},is_mobile=True,has_touch=True,
            service_workers='block')
    profile_context = new_context()
    profile = earned_profile(profile_context)
    profile_context.close()
    assert not errors, errors
    for test in tests:
        if args.only and test.__name__ not in args.only:
            continue
        errors.clear()
        ctx = new_context()
        result = {'name':test.__name__}
        start = time.monotonic()
        try:
            result['evidence'] = test(ctx)
            assert not errors, errors
            result['status'] = 'pass'
        except Exception as exc:
            result['status'] = 'fail'
            result['details'] = str(exc)
            traceback.print_exc()
            for i,page in enumerate(ctx.pages):
                if not page.is_closed():
                    screenshot(page, 'failed-'+test.__name__+str(i))
        finally:
            result['seconds'] = round(time.monotonic()-start,2)
            results.append(result)
            print(result,flush=True)
            ctx.close()
            (out/'save-results.json').write_text(json.dumps(
                dict(browser=browser.version,tests=results),indent=2))
    browser.close()
assert results and all(test['status']=='pass' for test in results)
