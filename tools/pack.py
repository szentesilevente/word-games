"""Creates docs/source.zip and five-letters-pwa.zip. Run after build.js."""
import os,zipfile
R=os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
def pack(dst,items):
    with zipfile.ZipFile(dst,'w',zipfile.ZIP_DEFLATED) as z:
        for d in items:
            p=os.path.join(R,d)
            for f in ([p] if os.path.isfile(p) else [os.path.join(p,x) for x in sorted(os.listdir(p))]):
                if os.path.isfile(f) and not f.endswith('source.zip' if 'source' in dst else '\0'): z.write(f,os.path.relpath(f,os.path.join(R,'docs') if d=='docs' and 'pwa' in dst else R))
pack(os.path.join(R,'docs','source.zip'),['src','src/de','tools','build.js','README.md','LICENSE.txt','THIRD-PARTY.txt']+['docs/icon-%d.png'%n for n in(180,192,512)])
pack(os.path.join(R,'five-letters-pwa.zip'),['docs'])
