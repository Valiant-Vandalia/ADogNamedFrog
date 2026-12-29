"""Start every mode with real taps from a clean browser context. No save fixture or in-game cheats.
Run with Python Playwright and CHROMIUM set to an installed Chromium. Pass a loopback
game URL and an output directory. --public verifies the production domain instead.
"""
import argparse
import json
import os
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--url', default='http://127.0.0.1:8312/farm-dash/')
parser.add_argument('--public', action='store_true')
parser.add_argument('--output', type=Path, default=Path('mode-check'))
args = parser.parse_args()
if args.public:
    args.url = 'https://adognamedfrog.com/farm-dash/'
elif urlsplit(args.url).hostname not in ('127.0.0.1', 'localhost'):
    parser.error('Use a loopback site or --public')
args.output.mkdir(parents=True, exist_ok=True)
errors, failures, evidence = [], [], []
proxy = os.environ.get('https_proxy') if args.public else None
with sync_playwright() as pw:
    browser = pw.chromium.launch(
        executable_path=os.environ.get('CHROMIUM') or None,
        args=['--disable-dev-shm-usage', '--disable-background-networking', '--disable-gpu'],
        proxy={'server': proxy} if proxy else None,
    )
    page = browser.new_page(viewport={'width': 390, 'height': 690}, is_mobile=True, has_touch=True,
                            service_workers='block', ignore_https_errors=bool(proxy))
    page.set_default_timeout(60000)
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('response', lambda r: failures.append([r.status, r.url]) if r.status >= 400 else None)
    response = page.goto(args.url, wait_until='domcontentloaded')
    assert response.status == 200
    meta = page.locator('meta[name=farm-cache]').get_attribute('content')

    def hit(name):
        page.locator('#' + name).tap()

    def shot(name):
        page.screenshot(path=args.output / (name + '.jpg'), quality=90)

    def report():
        data = dict(url=args.url, build=meta, browser=browser.version, starts=evidence,
                    exceptions=errors, httpErrors=failures)
        (args.output / 'starts.json').write_text(json.dumps(data, indent=2))

    def check_menu():
        page.locator('#cup28').wait_for()
        visible = page.locator('.modes28 button:visible').evaluate_all('buttons => buttons.map(b => b.id)')
        assert visible == [
            'cup28', 'adventure28', 'practice28', 'challenges28', 'daily28',
            'relay28', 'step28', 'trails28', 'runner28', 'explore28',
            'albumButton30', 'gazetteButton30',
        ], visible

    page.locator('#games28').wait_for()
    page.evaluate('document.fonts.ready')
    shot('title')
    hit('games28')
    check_menu()
    shot('menu')
    assert page.locator('.study31 [data-learn]').count() == 3
    page.locator('[data-learn="story"]').tap()
    page.locator('#albumPages30[aria-label="Story"]').wait_for()
    assert page.locator('#albumPages30 [data-film]').count() == 1
    assert page.locator('#albumPages30 .locked31').count() == 4
    assert not page.evaluate(r"performance.getEntriesByType('resource').some(r=>/\.(?:mp4|vtt)(?:\?|$)/.test(r.name))")
    page.locator('#panel button.return21', has_text='Back').tap()
    check_menu()
    for kind, label in [('school', 'Racing School'), ('films', 'Gold Academy')]:
        page.locator('[data-learn="' + kind + '"]').tap()
        page.locator('#storyDialog31 .a31shelf').wait_for()
        assert page.locator('#dialogTitle31').inner_text() == label
        hit('close31')
        check_menu()

    for button, destination in (
        ('albumButton30', '#album30 #albumPages30[aria-label="Awards"]'),
        ('gazetteButton30', '#gazette30 #daily7'),
    ):
        hit(button)
        page.locator(destination).wait_for()
        shot(button)
        # The default page button and custom action rows use different IDs.
        page.locator('#panel button.return21', has_text='Back').tap()
        check_menu()
    print('PASS 12 game menu buttons, Scrapbook and Gazette round trips', flush=True)

    def run(tag, mode, kind='', index=None):
        hit(tag + '28')
        if tag == 'trails':
            hit('trail28-' + str(index))
        elif tag == 'challenges':
            hit('trial' + str(index))
            hit('accept')
        elif tag in ('cup', 'daily', 'relay'):
            hit({'cup': 'raceStart', 'daily': 'dailyStart', 'relay': 'relayStart'}[tag])
        page.wait_for_function("""()=>state==='run'&&!g.wait&&!g.transition&&g.scroll>0""")
        # Observe actual motion on consecutive frames. A static speed constant cannot pass.
        row = page.evaluate("""async ()=>{
          const read=()=>({x:g.scroll,t:g.time});
          const first=read();
          while(g.time-first.t<.09 && state==='run')
            await new Promise(r=>requestAnimationFrame(r));
          const last=read();
          return {mode,kind:runKind6,runner:g.runner,course:mode==='trial'?mission:null,
            side:g.side,zone:g.zone,today:dayId6(),pace:g.pace26,first,last,rate:(last.x-first.x)/(last.t-first.t),
            rehearsal:rehearsal28?.id??null,assisted:g.assisted,ranked:!g.nonRanked};
        }""")
        row.update(tag=tag, index=index)
        evidence.append(row)
        report()
        print(tag, index, row['runner'], row['course'], round(row['rate'], 3), flush=True)
        assert row['mode'] == mode and row['kind'] == kind, row
        assert row['runner'] == ('Tortoise' if tag == 'step' else 'Frog')
        assert row['ranked'] == (tag not in ['step', 'trails', 'practice', 'relay'])
        # Special paths use their own geometry and time scale. Compare world
        # displacement to the previous course, including the night zone boost.
        if tag != 'trails':
            previous = (245 if tag == 'step' else 219.76 if tag == 'practice'
                        else 335 * (1.13 if row['zone'] == 11 else 1))
            assert abs(row['pace'] - 1.35) < .0001, row
            assert 1.349 < row['rate'] / previous < 1.39, row
        if tag == 'challenges':
            assert row['course'] == index
        elif tag == 'daily':
            assert row['course'] == row['today']
        elif tag == 'trails':
            previous = [360, 325, 347, 397, 330, 350][index]
            assert row['side'] == row['rehearsal'] == index
            assert abs(row['rate'] / previous - 1.35) < .0001
        elif tag == 'step':
            assert row['rehearsal'] == -1
        if tag in ('cup', 'practice', 'trails', 'step'):
            shot(tag + str(index if index is not None else ''))
        hit('hold')
        hit('switch28')
        if tag == 'cup':
            hit('keep21')
            hit('switch28')
        hit('leave21')
        check_menu()
        assert page.locator('#runner28 small').inner_text() == 'Frog'

    run('cup', 'cup')
    run('adventure', 'run')
    run('practice', 'trial', 'practice')
    run('daily', 'trial', 'daily')
    run('relay', 'trial', 'relay')
    run('step', 'step')
    for i in range(6):
        run('trails', 'run', index=i)
    for i in range(20):
        run('challenges', 'trial', index=i)
    hit('goBack21')
    page.reload(wait_until='domcontentloaded')
    page.locator('#start23[data-open=continue]').wait_for()
    shot('returning')
    hit('games28')
    hit('runner28')
    hit('pet0')
    hit('choose')
    hit('explore28')
    page.locator('#options7').wait_for()
    hit('options7')
    hit('farmGames28')
    check_menu()
    report()
    assert not errors and not failures and len(evidence) == 32, (errors, failures)
    print('PASS', len(evidence), 'starts, returning title, runner and farm navigation', meta)
    browser.close()
