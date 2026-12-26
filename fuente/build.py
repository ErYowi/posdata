# Junta los archivos de esta carpeta en ../index.html:  python3 fuente/build.py
import base64,glob,os,shutil
os.chdir(os.path.dirname(os.path.abspath(__file__)))
r=lambda p:open(p,encoding='utf-8').read()
font=base64.b64encode(open('commissioner-latin-flar-normal.woff2','rb').read()).decode()
js='\n'.join(r(p) for p in sorted(glob.glob('[0-9]-*.js')))
assert '</script' not in js
open('../index.html','w',encoding='utf-8').write(r('index.html').replace('__CSS__',r('style.css').replace('__FONT__',font)).replace('__JS__',js))
for f in('sw.js','manifest.webmanifest'):shutil.copy(f,'../'+f)
