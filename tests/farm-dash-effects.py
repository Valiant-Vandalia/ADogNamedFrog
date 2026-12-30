"""Phone-sized touch + audio checks against a temporary loopback copy of Farm Dash."""
import json, os, sys
from playwright.sync_api import sync_playwright, expect

url='http://127.0.0.1:8312/farm-dash/'
webkit='--webkit' in sys.argv
# Only observe the game's actual decoded samples. A parallel AnalyserNode has
# no output, so it doesn't change or duplicate the signal sent to speakers.
probe="""
(() => {
 const rows = window.fourProbe = [];
 const orig = AudioBufferSourceNode.prototype.start;
 AudioBufferSourceNode.prototype.start = function(...args) {
  if (typeof liveCall36 === 'undefined' || liveCall36?.src !== this)
   return orig.apply(this,args);
  const {gain}=liveCall36, i=lastCall36.i;
  const ev={i,kind:lastCall36.event, gain:gain.gain.value, state:this.context.state,
            file:'',length:this.buffer.length, peak:0, ended:false};
  rows.push(ev);
  for (const [file,pending] of Object.entries(samples))
   Promise.resolve(pending).then(b=>{if (b===this.buffer) ev.file=file});
  const an=this.context.createAnalyser(); an.fftSize=4096;
  const a=new Float32Array(an.fftSize); gain.connect(an);
  function meter(){
   an.getFloatTimeDomainData(a);
   for (let i=0;i<a.length;i++) ev.peak=Math.max(ev.peak,Math.abs(a[i]));
  }
  let timer=setInterval(meter,16);
  this.addEventListener('ended',()=>{meter();clearInterval(timer);ev.ended=true},{once:true});
  return orig.apply(this,args);
 }
})();
"""
steps=[['Jump','Jump again','Leap!'],['Sprint!'],['Snatch!'],['Guard!']]
files=[['sounds/5.41','sounds/6.20','sounds/7.11'],['zip'],['croak'],['clop']]
gains={'sounds/5.41':.66,'sounds/6.20':.52,'sounds/7.11':.50,'zip':.54,'croak':.86,'clop':.61}
errors=[]
with sync_playwright() as pw:
 browser=pw.webkit.launch() if webkit else pw.chromium.launch(
    executable_path=os.environ.get('CHROMIUM') or None,
    args=['--disable-gpu','--disable-dev-shm-usage'],ignore_default_args=['--mute-audio'])
 print('Phone-sized browser', 'WebKit' if webkit else 'Chromium', browser.version,flush=True)
 p=browser.new_page(viewport={'width':390,'height':844},device_scale_factor=2,
                    has_touch=True,is_mobile=True,service_workers='block')
 p.set_default_timeout(15000)
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.add_init_script(probe)
 def go(muted=False):
  assert p.goto(url,wait_until='domcontentloaded').ok
  if muted:p.locator('#audio23').tap()
  p.locator('#games28').tap()
  p.locator('[data-learn="school"]').tap()
  p.locator('.a31shelf').wait_for()
 def practice(i):
  p.locator('[data-topic="runner-%d"]'%i).tap()
  button=p.locator('.a31input')
  # Let one demonstration play to the point where the live control is ready.
  for label in steps[i]:
   expect(p.locator('.a31flag')).to_have_text('Your turn',timeout=10000)
   expect(button).to_have_text(label,timeout=10000)
   button.scroll_into_view_if_needed()
   r=button.bounding_box()
   assert r['width']>=44 and r['height']>=44 and r['x']>=-1 and r['x']+r['width']<=391,r
   button.tap()
  expect(button).to_have_text('Try again',timeout=10000)
 def read():
  return p.evaluate('window.fourProbe')
 try:
  go()
  for i in range(4):
   practice(i)
   p.wait_for_function('(i)=>fourProbe[i]?.peak>0.001 && !!fourProbe[i].file',arg=i,timeout=5000)
   row=read()[i]
   print(json.dumps(row),flush=True)
   assert row['kind']=='lesson' and row['i']==i and row['state']=='running'
   assert row['file'] in files[i] and row['length']>1000
   assert abs(row['gain']-.75*gains[row['file']])<.0001
   p.locator('.a31row button',has_text='Back').tap()
  assert len(read())==4
  p.locator('#close31').tap()
  go(True)
  practice(2)
  assert p.evaluate("muted && !liveCall36 && window.fourProbe.length===0")
  p.locator('#close31').tap()
  print('Muted lesson stayed silent',flush=True)
  assert not errors,errors
  print('PASS: all four interactive lessons and decoded effects, mute and 390x844 touch layout.',flush=True)
 except Exception:
  print('Browser exceptions:',errors,'Samples:',read(),flush=True)
  print(p.evaluate("""()=>({visible:document.body.innerText.slice(-550),ac:typeof ac==='undefined'?null:ac?.state,mp3:new Audio().canPlayType('audio/mpeg')})"""),flush=True)
  raise
 finally:
  browser.close()
