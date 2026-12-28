# Runs the room's own light maker in headless Chrome on a GPU machine. usage: bake_remote.py <room.zip> <out.bin> <spp>
import sys,os,subprocess,time,zipfile,shutil,urllib.request
z,out,spp=sys.argv[1],sys.argv[2],int(sys.argv[3]); D='/content/lr_'+str(int(time.time())); log=lambda *a:print(time.strftime('%H:%M:%S'),*a,flush=True)
zipfile.ZipFile(z).extractall(D); os.makedirs(D+'/data',exist_ok=True); os.makedirs(D+'/shots',exist_ok=True)
sh=lambda c:subprocess.run(c,shell=True,stdout=subprocess.DEVNULL,stderr=subprocess.STDOUT)
if not shutil.which('google-chrome-stable'):
    log('getting chrome'); urllib.request.urlretrieve('https://dl.google.com/linux/direct/google-chrome-stable_current_amd64.deb','/content/chrome.deb'); sh('apt-get update; apt-get install -y /content/chrome.deb libvulkan1')
try: import playwright
except ImportError: log('getting playwright'); sh(sys.executable+' -m pip install -q playwright')
from playwright.sync_api import sync_playwright
srv=subprocess.Popen([sys.executable,'serve.py','8461'],cwd=D,env={**os.environ,'SHOTS':D+'/shots'}); time.sleep(1)
try:
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path=shutil.which('google-chrome-stable'),headless=False,args=['--headless=new','--no-sandbox','--use-angle=vulkan','--enable-features=Vulkan','--disable-vulkan-surface','--ignore-gpu-blocklist','--enable-gpu','--disable-gpu-watchdog','--window-size=900,700'])
        g=b.new_page(); g.on('console',lambda m:log('|',m.text[:200])); g.on('pageerror',lambda e:log('ERR',str(e)[:400]))
        g.goto('http://localhost:8461/?nobake'); g.wait_for_function('window.READY||window.ERR',timeout=300000)
        log('gpu',g.evaluate("(()=>{const x=renderer.getContext(),e=x.getExtension('WEBGL_debug_renderer_info');return x.getParameter(e.UNMASKED_RENDERER_WEBGL)+' err='+window.ERR})()"))
        g.evaluate("W.pause=true;window.BD=0;window.bake({spp:%d}).then(()=>BD=1,e=>BD='FAIL '+(e.stack||e));0"%spp)
        while True:
            time.sleep(10); d=g.evaluate('[window.BD,window.BSTAT]'); log(d)
            if d[0]: break
        if d[0]==1: shutil.copy(D+'/data/bake.bin',out); log('DONE',out,os.path.getsize(out))
        b.close()
finally: srv.kill()
