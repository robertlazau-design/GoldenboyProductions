"""Step 4: all the drawings into one small clip, and the first one, finished, as a still (for reduced motion)."""
import sys, os; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); WORK = os.environ.get('FLAGGER_WORK', os.path.join(HERE, 'work')); os.makedirs(WORK, exist_ok=True)
import subprocess,cv2,base64
import paint
ROOT=os.path.join(HERE,'../../..'); out=ROOT+'/public/home/gold/flagger.mp4'; N=int(sys.argv[1]) if len(sys.argv)>1 else 96
q=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{paint.W}x{paint.H*2}','-r','12','-i','-','-c:v','libx264','-preset','slower','-crf','23','-g','48','-x264-params','deblock=-1,-1','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-vf','scale=out_color_matrix=bt709','-movflags','+faststart','-an',out],stdin=subprocess.PIPE)
for k in range(N):
    s=paint.sheet(k); q.stdin.write(s.tobytes())
    if k==0: cv2.imwrite(WORK+'/s0.png',s[...,::-1])
q.stdin.close(); q.wait()
from playwright.sync_api import sync_playwright
from PIL import Image
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--ignore-gpu-blocklist','--enable-unsafe-swiftshader'])
    pg=b.new_page(viewport={'width':950,'height':1070},device_scale_factor=1.4)
    tsx=open(ROOT+'/src/flagger.tsx').read(); frag=tsx.split('const FRAG = `')[1].split('`;')[0]   # the same crayon as the page
    pg.set_content(open(HERE+'/still.html').read()); pg.evaluate('([f,i])=>draw(f,i)',[frag,'data:image/png;base64,'+base64.b64encode(open(WORK+'/s0.png','rb').read()).decode()]); pg.wait_for_selector('body[data-ok]',timeout=60000); pg.screenshot(path=WORK+'/still.png',omit_background=True); b.close()
im=Image.open(WORK+'/still.png'); im.save(out.replace('.mp4','.webp'),quality=78,method=6)
import os; print([ (f,os.path.getsize(f)//1024) for f in (out,out.replace('.mp4','.webp'))])
