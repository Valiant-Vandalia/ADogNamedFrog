from playwright.sync_api import sync_playwright
from pathlib import Path
from json import loads
import sys
html=Path(sys.argv[1] if len(sys.argv)>1 else 'index.html')
data=loads(Path(sys.argv[2] if len(sys.argv)>2 else 'products.json').read_text())
base='https://adognamedfrog-shop.fourthwall.com/products/'
all_urls=set(base+s for s in ['complete-sticker-pack', 'frog-friend-adult-embroidered-cap', 'frog-friend-youth-embroidered-cap', 'hitch-a-ride-printed-cap', 'my-reading-journal-lined-hardcover', 'one-more-page-11-oz-ceramic-mug', 'pond-pasture-eight-sticker-sheet', 'read-to-a-dog-organic-cotton-tote', 'team-blaze-adult-embroidered-cap', 'team-blaze-adult-tee', 'team-blaze-four-sticker-sheet', 'team-blaze-youth-embroidered-cap', 'team-blaze-youth-tee', 'team-frog-adult-embroidered-cap', 'team-frog-adult-tee', 'team-frog-four-sticker-sheet', 'team-frog-youth-embroidered-cap', 'team-frog-youth-tee', 'the-big-barnyard-race-book-tote', 'the-big-barnyard-race-eight-sticker-sheet', 'the-big-barnyard-race-race-day-mug', 'the-big-barnyard-race-youth-tee'])|set(base+d['slug'] for d in data.values())
err=[]
with sync_playwright() as pw:
    chromium=pw.chromium.launch(executable_path=__import__('os').environ.get('CHROMIUM'),args=['--no-sandbox'])
    for mode,widths in [('typical',[320,375,390,430,490,640,768,820,991,1024,1440]),('none',[390,1200]),('broken',[390,1440])]:
        ctx=chromium.new_context(java_script_enabled=mode!='none',viewport={'width':widths[0],'height':844})
        # Test the grid with synthetic aspect-ratio placeholders or broken images. No remote access.
        ctx.route('https://**/*',lambda r:r.fulfill(status=200,content_type='image/svg+xml',body='<svg xmlns="http://www.w3.org/2000/svg" width="1536" height="2048"><rect x="0" y="0" width="1536" height="2048" fill="#ddd"/></svg>') if r.request.resource_type=='image' and mode!='broken' else r.abort())
        p=ctx.new_page()
        p.set_default_timeout(3000)
        p.on('pageerror',lambda e:err.append(e.message))
        p.goto(html.resolve().as_uri()+'#gift-shop')
        p.evaluate('document.fonts.ready')
        assert p.locator('#choose-little').is_checked()
        assert p.locator('#items-little').is_visible()
        assert p.locator('a.gift-product').count()==32
        assert p.locator('.family-links a').count()==12
        assert set(p.locator('a.gift-product').evaluate_all('(els)=>els.map(e=>e.href)'))==all_urls
        assert p.locator('.family-links a').evaluate_all('(els)=>els.every(e=>[...document.querySelectorAll("a.gift-product")].some(x=>x.href===e.href))')
        assert p.locator('label[for]').evaluate_all('(els)=>els.every(e=>!!e.control)')
        assert p.locator('[id]').evaluate_all('(els)=>new Set(els.map(e=>e.id)).size===els.length')
        for width in widths:
            p.set_viewport_size({'width':width,'height':844})
            def check_bounds():
                defects=p.evaluate('''()=>[...document.querySelectorAll('#gift-shop, #gift-shop label, #gift-shop h3, .gift-product, .gift-info, .family-links a, .family-shop summary')].filter(e=>e.checkVisibility()&&e.offsetWidth&&(e.scrollWidth>e.clientWidth+2||e.getBoundingClientRect().right>innerWidth||e.getBoundingClientRect().left<0||((e.matches('label, a, summary'))&&e.offsetHeight<44))).map(e=>[e.innerText,e.offsetWidth,e.scrollWidth,e.offsetHeight])''')
                if defects: print(width,mode,defects);raise AssertionError
            for cat,count in [('little',10),('kids',3),('adults',2),('hats',7),('gifts',5),('stickers',5)]:
                p.locator(f'label[for="choose-{cat}"]').click()
                assert p.locator('.gift-list:visible').count()==1
                assert p.locator(f'#items-{cat} .gift-product:visible').count()==count
                assert p.locator('.gift-books').is_visible()==(cat=='gifts')
                assert p.locator('.little-intro').is_visible()==(cat=='little')
                check_bounds()
                if cat=='little':
                    if width in (390,1440) and mode=='typical':
                        p.locator('#gift-shop').screenshot(path=f'layout-{width}.png')
                    p.locator('summary:has-text("Same team")').click()
                    assert p.locator('.family-links a:visible').count()==12
                    check_bounds()
                    if width in (390,1440) and mode=='typical':
                        p.locator('.family-shop').screenshot(path=f'family-{width}.png')
                    p.locator('summary:has-text("Same team")').click()
            if mode=='typical':
                p.locator('#choose-stickers').focus()
                p.keyboard.press('ArrowRight')
                assert p.locator('#choose-little').is_checked()
            print(width,mode,'passed')
        if mode=='broken':
            p.locator('label[for=choose-little]').click()
            p.locator('#items-little a').first.scroll_into_view_if_needed()
            p.locator('#items-little img[hidden]').first.wait_for(state='attached')
            assert p.locator('#items-little .gift-price:visible').count()==10
        ctx.close()
    for w in (320,375,390,430):
        ctx=chromium.new_context(is_mobile=True,has_touch=True,device_scale_factor=2, viewport={'width':w,'height':844})
        seen=[]
        def route(r):
            if r.request.is_navigation_request():
                seen.append(r.request.url)
                r.fulfill(status=204)
            else:
                r.abort()
        ctx.route('https://**/*',route)
        p=ctx.new_page()
        p.set_default_timeout(2500)
        p.goto(html.resolve().as_uri())
        p.locator('[data-menu]').tap()
        p.locator('a[href="#gift-shop"]').tap()
        p.wait_for_function('location.hash==="#gift-shop"')
        p.wait_for_function('document.fonts.status==="loaded"')
        assert p.evaluate('innerWidth')==w
        assert p.locator('header').bounding_box()['height']<=p.locator('#gift-title').bounding_box()['y']<300
        p.locator('.family-shop summary').tap()
        for a in p.locator('.family-links a').all():
            expected=a.get_attribute('href')
            with p.expect_request(lambda req: req.is_navigation_request()) as req:
                a.tap()
            assert req.value.url==expected,(w,req.value.url,expected)
        p.locator('.family-shop summary').tap()
        for a in p.locator('#items-little a').all():
            expected=a.get_attribute('href')
            with p.expect_request(lambda req: req.is_navigation_request()) as req:
                a.tap()
            assert req.value.url==expected,(w,req.value.url,expected)
        p.wait_for_timeout(90)
        assert len(seen)==22
        for cat in ('kids','adults','hats','gifts','stickers','little'):
            p.locator(f'label[for="choose-{cat}"]').tap()
            assert p.locator('#items-'+cat).is_visible()
        print(w,'touch simulation passed')
        ctx.close()
    chromium.close()
    assert not err,err
