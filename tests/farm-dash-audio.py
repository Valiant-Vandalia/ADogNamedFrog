"""Ensure tapping before the initial pageshow does not change race music.
Use an isolated local test build, Python Playwright and Chromium with MP3 support.
Example: CHROMIUM=/path/to/chromium python tests/farm-dash-audio.py 8312
"""
from playwright.sync_api import sync_playwright
import sys,os
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/tmp/chromium'),args=['--disable-gpu','--disable-dev-shm-usage'])
 p=b.new_page(viewport=dict(width=390,height=690),has_touch=True,is_mobile=True,service_workers='block')
 p.add_init_script("""(()=>{
 let desc=Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype,'src')
 window.changes=[];
 Object.defineProperty(HTMLMediaElement.prototype,'src',{...desc,set:function(src){
  if(src.includes('music-'))changes.push([performance.now(),src,window.cover21?.raceTheme,new Error().stack.slice(0,840)])
  desc.set.call(this,src)
 }})
 })()""")
 dev=p.context.new_cdp_session(p);dev.send('Network.enable')
 dev.send('Network.emulateNetworkConditions',dict(offline=False,latency=150,downloadThroughput=500000,uploadThroughput=125000))
 p.goto('http://127.0.0.1:'+str(int(sys.argv[1]))+'/farm-dash/',wait_until='domcontentloaded')
 p.locator('#start23').tap()
 p.wait_for_function("typeof state!=='undefined'&&state==='run'&&g.m>4")
 for item in p.evaluate('changes'):print(item)
 print(p.evaluate("performance.getEntriesByType('resource').filter(e=>e.name.includes('music')).map(e=>[e.name,e.startTime,e.transferSize])"))
 assert p.evaluate("changes.length===1 && changes[0][1]==='sounds/music-race-10.mp3' && !music.paused")
 b.close()
