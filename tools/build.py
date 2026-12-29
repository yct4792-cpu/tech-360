#!/usr/bin/env python3
"""Build index.html (everything in one file) plus manifest, service worker and icons."""
import json, os, subprocess, hashlib, math
from pathlib import Path
from PIL import Image, ImageDraw
R = Path(__file__).resolve().parent.parent
NM = os.environ.get('NODE_MODULES', str(R/'node_modules'))
js = subprocess.run([f'{NM}/.bin/esbuild', str(R/'src/app.js'), '--bundle', '--format=iife', '--minify', '--charset=utf8'],
                    env={**os.environ, 'NODE_PATH': NM}, capture_output=True, text=True, check=True).stdout
html = (R/'src/index.html').read_text().replace('/*CSS*/', (R/'src/style.css').read_text()).replace('/*JS*/', js.replace('</script', '<\\/script'))
app = R
(app/'index.html').write_text(html)
def icon(size, mask=False):
    S = 1024; im = Image.new('RGBA', (S, S), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle([0, 0, S-1, S-1], 0 if mask else 220, fill=(22, 103, 183, 255))
    k = .78 if mask else 1; c = S/2
    def pt(x, y): return (c+x*k, c+y*k)
    for ang in (0, 60, 120):
        ring = []
        for i in range(121):
            t = i/120*2*math.pi; x, y = 360*math.cos(t), 135*math.sin(t); a = math.radians(ang)
            ring.append(pt(x*math.cos(a)-y*math.sin(a), x*math.sin(a)+y*math.cos(a)))
        d.line(ring, fill=(255, 255, 255, 255), width=int(34*k), joint='curve')
    d.ellipse([*pt(-95, -95), *pt(95, 95)], fill=(255, 174, 0, 255))
    return im.resize((size, size), Image.LANCZOS)
icon(192).save(app/'icon-192.png'); icon(512).save(app/'icon-512.png'); icon(512, True).save(app/'icon-mask-512.png'); icon(180, True).convert('RGB').save(app/'apple-touch-icon.png')
(app/'manifest.webmanifest').write_text(json.dumps({"name": "科技 360 · Tech 360", "short_name": "Tech 360", "start_url": "./", "scope": "./", "display": "standalone", "background_color": "#f7f9fc", "theme_color": "#1667b7",
    "icons": [{"src": "icon-192.png", "sizes": "192x192", "type": "image/png"}, {"src": "icon-512.png", "sizes": "512x512", "type": "image/png"}, {"src": "icon-mask-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"}]}, ensure_ascii=False))
v = hashlib.sha1(html.encode()).hexdigest()[:8]
(app/'sw.js').write_text("""const C='tech360-%s',F=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('tech360-')&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(fetch(e.request).then(r=>{if(r.ok){const c=r.clone();caches.open(C).then(x=>x.put(e.request,c));}return r;}).catch(()=>caches.match(e.request,{ignoreSearch:true})));});
""" % v)
print('built', len(html)//1024, 'KB')
