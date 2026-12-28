# Junta src/ en un solo index.html:  python3 build.py [carpeta de salida]
import glob,os,shutil,sys
os.chdir(os.path.dirname(os.path.abspath(__file__)))
D=sys.argv[1] if len(sys.argv)>1 else 'dist'; S='src' if os.path.isdir('src') else '.'
r=lambda p:open(p,encoding='utf-8').read()
js='\n'.join(r(p) for p in sorted(glob.glob(S+'/[0-9]-*.js')))
assert '</script' not in js
out=r(S+'/index.html').replace('__CSS__',r(S+'/style.css')).replace('__JS__',js)
open(D+'/index.html','w',encoding='utf-8').write(out)
for f in('sw.js','manifest.webmanifest'):shutil.copy(S+'/'+f,D+'/'+f)
print(len(out)//1024,'KB')
