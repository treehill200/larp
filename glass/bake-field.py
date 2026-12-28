# Soft light field behind the glass: pale upper left, falling to slate, with refracted beams.
import numpy as np
from PIL import Image
W,H=1600,1100
y,x=np.mgrid[0:H,0:W]; u=x/W; v=y/H
def beam(ang,off,w,soft=1.0):
    a=np.deg2rad(ang); d=(u-.5)*1.45*np.sin(a)-(v-.5)*np.cos(a)-off
    return np.exp(-np.abs(d/w)**2.2)
sm=lambda e0,e1,t:(lambda s:s*s*(3-2*s))(np.clip((t-e0)/(e1-e0),0,1))
def field(tl,mid,br,beams):
    tl,mid,br=[np.array(c,float) for c in (tl,mid,br)]
    t=np.clip(.62*u+.52*v,0,1)[...,None]
    im=np.where(t<.5,tl+(mid-tl)*sm(0,.5,t),mid+(br-mid)*sm(.5,1,t))
    for c,ang,off,w,k,m in beams:
        im+=(np.array(c,float)-im)*(k*beam(ang,off,w)*m)[...,None]
    return im
lo=sm(.45,1,v); hi=1-sm(0,.6,v); right=sm(.35,1,u)
day=field((226,236,243),(184,203,217),(134,157,176),[
  ((255,255,255),52,.02,.10,.42,lo),((150,205,244),52,.15,.05,.42,lo),((233,240,250),52,-.30,.09,.36,lo*right),
  ((126,186,232),118,.30,.16,.34,hi),((246,250,255),118,.10,.10,.5,hi),((196,206,236),118,-.22,.13,.30,hi)])
night=field((74,98,120),(43,63,82),(20,33,47),[
  ((134,180,214),52,.02,.10,.30,lo),((40,120,186),52,.15,.05,.42,lo),((92,120,152),52,-.30,.09,.26,lo*right),
  ((40,110,170),118,.30,.16,.36,hi),((104,138,166),118,.10,.10,.36,hi),((62,76,122),118,-.22,.13,.30,hi)])
rng=np.random.default_rng(3); g=rng.normal(0,1.5,(H,W,1))
for n,f in(('field-day',day),('field-night',night)):
    Image.fromarray(np.clip(f+g,0,255).astype('uint8')).save(f'{n}.webp',quality=82,method=6)
