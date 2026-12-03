# Checks a categorical palette: WCAG contrast against the figure background, and the smallest
# pairwise distance (CAM02-UCS) between any two colors under normal vision and simulated
# protanopia, deuteranopia and tritanopia (Machado 2009, severity 100).
import itertools, sys, json
import numpy as np
from colorspacious import cspace_convert

def hex2rgb(h): h=h.lstrip('#'); return np.array([int(h[i:i+2],16) for i in (0,2,4)])/255
def lum(c):
    c=np.where(c<=0.04045,c/12.92,((c+0.055)/1.055)**2.4); return 0.2126*c[0]+0.7152*c[1]+0.0722*c[2]
def contrast(a,b):
    la,lb=sorted([lum(hex2rgb(a)),lum(hex2rgb(b))],reverse=True); return (la+0.05)/(lb+0.05)
CVD={'normal':None,'protanopia':'protanomaly','deuteranopia':'deuteranomaly','tritanopia':'tritanomaly'}
def sim(h,kind):
    rgb=hex2rgb(h)
    if kind is None: return np.clip(rgb,0,1)
    return np.clip(cspace_convert(rgb,{"name":"sRGB1+CVD","cvd_type":kind,"severity":100},"sRGB1"),0,1)
def dist(a,b): return float(np.linalg.norm(cspace_convert(a,"sRGB1","CAM02-UCS")-cspace_convert(b,"sRGB1","CAM02-UCS")))
def report(name,bg,pal):
    print(f"\n{name}: background {bg}")
    for h in pal: print(f"  {h}  contrast {contrast(h,bg):.2f}:1")
    worst={}
    for label,kind in CVD.items():
        s=[sim(h,kind) for h in pal]
        pairs=[(dist(s[i],s[j]),pal[i],pal[j]) for i,j in itertools.combinations(range(len(pal)),2)]
        worst[label]=min(pairs)
        print(f"  {label:13s} closest pair {min(pairs)[1]} / {min(pairs)[2]}: {min(pairs)[0]:.1f}")
    return worst
if __name__=='__main__':
    for arg in sys.argv[1:]:
        d=json.loads(arg); report(d['name'],d['bg'],d['pal'])
