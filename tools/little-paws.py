"""Build the single-file store edit on top of a clean homepage revision."""
from pathlib import Path
from html import escape
import sys,json,re
from urllib.parse import urlsplit
from decimal import Decimal

base=Path(sys.argv[2] if len(sys.argv)>2 else 'original.html').read_text()
out=Path(sys.argv[3] if len(sys.argv)>3 else 'index.html')
shop='https://adognamedfrog-shop.fourthwall.com/products/'
garments={'body':'Baby bodysuit','baby':'Baby tee','toddler':'Toddler tee','hoodie':'Toddler hoodie'}
teams={'frog':'Team Frog','blaze':'Team Blaze','classic':'Hitch a Ride'}
order='frog-body blaze-body frog-baby blaze-baby classic-body classic-toddler frog-toddler blaze-toddler frog-hoodie blaze-hoodie'.split()
data=json.loads(Path(sys.argv[1] if len(sys.argv)>1 else 'products.json').read_text())
assert set(order)==set(data)
assert len({d['slug'] for d in data.values()})==10
assert len({d['image'] for d in data.values()})==10
for key, item in data.items():
    kind=key.split('-')[1]
    assert not item['slug'].startswith(('example-', 'copy-of-'))
    assert '/example/' not in item['image']
    item.setdefault('sizes', {'baby':'6M–24M','body':'6M–24M','toddler':'2, 3, 4, 5/6','hoodie':'2T, 4T, 5–6T'}[kind])
assert 'choose-little' not in base
old=base[base.index('        <fieldset class="gift-catalog">'):base.index('        </fieldset>')+len('        </fieldset>')]
old_cards=dict(re.findall(r'(<li(?: class="gift-pack")?>\s*<a class="gift-product" href="[^"]+/products/([^"]+)".*?</li>)',old,re.S))
old_cards={v:k for k,v in old_cards.items()}
assert len(old_cards)==22 and set(old_cards)==set(['complete-sticker-pack', 'frog-friend-adult-embroidered-cap', 'frog-friend-youth-embroidered-cap', 'hitch-a-ride-printed-cap', 'my-reading-journal-lined-hardcover', 'one-more-page-11-oz-ceramic-mug', 'pond-pasture-eight-sticker-sheet', 'read-to-a-dog-organic-cotton-tote', 'team-blaze-adult-embroidered-cap', 'team-blaze-adult-tee', 'team-blaze-four-sticker-sheet', 'team-blaze-youth-embroidered-cap', 'team-blaze-youth-tee', 'team-frog-adult-embroidered-cap', 'team-frog-adult-tee', 'team-frog-four-sticker-sheet', 'team-frog-youth-embroidered-cap', 'team-frog-youth-tee', 'the-big-barnyard-race-book-tote', 'the-big-barnyard-race-eight-sticker-sheet', 'the-big-barnyard-race-race-day-mug', 'the-big-barnyard-race-youth-tee']), 'Changed shop assortment, reconcile before building'
def matches(word):
    return [card for slug,card in old_cards.items() if word in slug]
def product(key):
    d=data[key]
    assert out.name=='sample.html' or ('example-' not in d['slug'] and '/example/' not in d['image'])
    assert re.fullmatch(r'[a-z0-9-]+',d['slug']) and d['slug'] not in old_cards
    img=urlsplit(d['image'])
    assert img.scheme=='https' and img.hostname=='cdn.fourthwall.com'
    amount=Decimal(str(d['price']))
    assert 0<amount<100 and amount==amount.quantize(Decimal('0.01'))
    price=('From ' if d.get('from') else '')+'$'+(str(int(amount)) if amount%1==0 else f'{amount:.2f}')
    team,kind=key.split('-')
    design=escape(d.get('design') or teams[team])
    garment=garments[kind]
    sizes='<span>'+escape(d['sizes'])+'</span>' if d.get('sizes') else ''
    if kind=='body' and '6M' in d.get('sizes','') and 'white' not in d['sizes'].lower():
        sizes+='<span>6M in white only</span>'
    return f'''<li>
                <a class="gift-product" href="{shop}{d['slug']}">
                  <img src="{escape(d['image'])}" width="1536" height="2048" loading="lazy" decoding="async" alt="">
                  <span class="gift-info"><strong>{design}</strong> <span class="gift-price">{price}</span> <small><b>{garment}</b>{sizes}</small></span>
                </a>
              </li>'''

def family(team):
    items=[(data[team+'-'+k]['slug'],g) for k,g in garments.items()]+[(f'team-{team}-{k}-tee', k.title()+' tee') for k in ('youth','adult')]
    row='\n                  '.join(f'<a href="{shop}{slug}"><span class="sr-only">{teams[team]} </span>{name}</a>' for slug,name in items)
    return f'''<div>
                  <b>{teams[team]}</b>
                  {row}
                </div>'''

cats={
'little':('Baby &amp; Toddler',[product(key) for key in order]),
'kids':('Kids',matches('youth-tee')),
'adults':('Adults',matches('adult-tee')),
'hats':('Hats',matches('-cap')),
'gifts':('Books &amp; Gifts',matches('-tote')+matches('-mug')+matches('journal')),
'stickers':('Stickers',matches('sticker'))}
assert [len(cards) for title,cards in cats.values()]==[10,3,2,7,5,5]
html=['''        <fieldset class="gift-catalog">
          <legend class="sr-only">Choose a product category</legend>
          <div class="gift-choices">''']
for cat,(title,cards) in cats.items():
    checked=' checked' if cat=='little' else ''
    html.append(f'''            <input class="gift-tab" id="choose-{cat}" type="radio" name="gift-kind" value="{cat}" aria-controls="items-{cat}"{checked}>
            <label for="choose-{cat}">{title}</label>''')
html.append(f'''            <div class="little-intro">
              <div>
                <p class="eyebrow">Little Paws</p>
                <h3>For Our Littlest Readers</h3>
              </div>
              <details class="family-shop">
                <summary>Same team. Every size. <span>Shop matching outfits</span></summary>
                <div class="family-links">
                {family('frog')}
                {family('blaze')}
                </div>
              </details>
            </div>
            <div class="gift-books">
              <a class="text-link" href="#book-one">A Dog Named Frog</a>
              <a class="text-link" href="#book-two-formats">The Big Barnyard Race</a>
            </div>''')
for cat,(title,cards) in cats.items():
    html.append(f'            <ul class="gift-list" id="items-{cat}" aria-label="{title}">')
    html.extend('              '+c for c in cards)
    html.append('            </ul>')
html.append('''          </div>
        </fieldset>''')
new='\n'.join(html)
css='''  <style>
    /* A failed book preview must not widen the touch viewport above the shop. */
    .story-image { min-width:0 }
    .story-image button, .story-image img { width:100% }
    /* Gift shop categories and family size links work without scripts. */
    .gift-tab + label { text-align:center; line-height:1.25; text-wrap:balance }
    #choose-little:not(:checked) ~ :is(.little-intro,#items-little),
    #choose-kids:not(:checked) ~ #items-kids,
    #choose-adults:not(:checked) ~ #items-adults,
    #choose-gifts:not(:checked) ~ :is(.gift-books,#items-gifts) { display:none }
    .little-intro,.gift-books { grid-column:1/-1; margin-top:1.1rem; display:flex; flex-wrap:wrap; gap:1rem; align-items:center; justify-content:space-between }
    .gift-books { justify-content:center; gap:0 2rem }
    .little-intro h3 { font-size:clamp(1.55rem,3vw,2.15rem) }
    .family-shop { background:var(--paper); border:1px solid #173f383b; border-radius:.8rem; min-width:0 }
    .family-shop[open] { flex-basis:100% }
    .family-shop summary { font-weight:700; padding:.7rem 1rem; min-height:48px; line-height:1.35; color:var(--deep) }
    .family-shop summary span { display:block; margin-left:1.3rem; color:var(--red); text-decoration:underline; text-underline-offset:.18em; font-size:.92rem }
    .family-links { padding:0 .75rem .75rem }
    .family-links div { display:grid; grid-template-columns:1.1fr repeat(6,minmax(0,1fr)); align-items:center; gap:.3rem; text-align:center; font-size:1rem }
    .family-links div+div { margin-top:.45rem; color:#853917 }
    .family-links b { font:700 1.15rem/1.2 var(--serif) }
    .family-links a { display:flex; align-items:center; justify-content:center; min-height:46px; height:100%; line-height:1.2; padding:.35rem; border-radius:.5rem; background:#e1eddb; font-weight:700; text-decoration:none; overflow-wrap:anywhere }
    .family-links div+div a { background:#fae7cf }
    .family-links a:hover { text-decoration:underline }
    #items-little .gift-info { flex:1; grid-template-columns:1fr; grid-template-rows:auto 1fr auto }
    #items-little .gift-price { grid-row:3 }
    #items-little small span { display:block; margin-top:.13rem }
    #items-little small b { color:var(--ink); font-size:.94rem }
    @media(min-width:991px) { #items-little,#items-gifts { --columns:5 } #items-gifts .gift-info { grid-template-columns:1fr } #items-gifts .gift-price { grid-row:3 } }
    @media(max-width:990px) {
      #items-little { --columns:2 }
      .family-links { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:.5rem }
      .family-links div { grid-template-columns:1fr; grid-template-rows:auto repeat(6,1fr); font-size:.94rem }
      .family-links div+div { margin-top:0 }
      .family-links b { padding-block:.5rem }
    }
    @media(min-width:791px) and (max-width:990px) {
      #items-little { --columns:4 }
    }
    @media(max-width:790px) {
      .gift-choices { grid-template-columns:repeat(3,minmax(0,1fr)) }
      .family-shop { width:100% }
      .little-intro { gap:.7rem }
      .family-shop summary { font-size:1rem }
      .family-shop summary span { display:inline-block; margin-left:.35rem; font-size:.88rem }
    }
    @media(max-width:489px) {
      .family-shop summary span { display:block; margin-left:1.2rem }
      .gift-tab + label { min-height:52px }
    }
  </style>'''
assert base.count('  <noscript><style>')==1
page=base.replace(old,new).replace('  <noscript><style>',css+'\n  <noscript><style>')
assert set(re.findall(r'class="gift-product" href="[^"]+/products/([^"]+)"',page))==set(old_cards)|{d['slug'] for d in data.values()}
assert len(re.findall('class="gift-product"',page)) == 32
assert all(page.count('/products/'+v['slug']+'"') == (1 if k.startswith('classic-') else 2) for k,v in data.items())
assert re.findall('<script.*?</script>',base,re.S)==re.findall('<script.*?</script>',page,re.S)
out.write_text(page)
print(f'{out}: {len(page)} chars')
