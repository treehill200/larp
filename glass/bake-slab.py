# Renders the glass slab edge as a 9-slice sprite (transparent middle) from a rounded-rect distance field.
import numpy as np, sys
from PIL import Image
S=4                      # samples per css px, downsampled to 2x
OUT,IN,MID=44,64,150     # css px: outside cast area, inside edge area, stretchable middle
R=22; WALL=9             # corner radius, slab thickness visible under the lower edge
N=(OUT+IN)*2+MID
def sdf(x,y,x0,y0,x1,y1,r):
    cx,cy=(x0+x1)/2,(y0+y1)/2; qx=np.abs(x-cx)-(x1-x0)/2+r; qy=np.abs(y-cy)-(y1-y0)/2+r
    return np.hypot(np.maximum(qx,0),np.maximum(qy,0))+np.minimum(np.maximum(qx,qy),0)-r
g=(np.arange(N*S)+.5)/S; X,Y=np.meshgrid(g,g)
a,b=OUT,N-OUT
top=sdf(X,Y,a,a,b,b-WALL,R)            # face of the slab
wall=np.minimum(top,sdf(X,Y,a,a+WALL,b,b,R))  # face + thickness
gy,gx=np.gradient(top); n=np.hypot(gx,gy)+1e-6; nx,ny=gx/n,gy/n
lr=.5+.5*(nx*.72+ny*.69)               # 1 on the lower right, 0 on the upper left
u=(X-a)/(b-a); v=(Y-a)/(b-a)
def blur(m,s):                         # gaussian via fft, keeps interior light free of corner creases
    f=np.fft.rfftfreq(N*S); h=np.fft.fftfreq(N*S)
    return np.fft.irfft2(np.fft.rfft2(m)*np.exp(-2*(np.pi*s)**2*(h[:,None]**2+f[None]**2)),m.shape)
soft=blur(lr,11*S)
sm=lambda e0,e1,x:(lambda t:t*t*(3-2*t))(np.clip((x-e0)/(e1-e0),0,1))
band=lambda t,c,w:np.exp(-((t-c)/w)**2)
rgb=np.zeros((N*S,N*S,3)); al=np.zeros((N*S,N*S))
def over(col,m):
    global rgb,al
    m=np.clip(m,0,1); col=np.array(col)/255.
    o=m+al*(1-m); rgb[:]=np.where(o[...,None]>1e-5,(col*m[...,None]+rgb*(al*(1-m))[...,None])/np.maximum(o,1e-5)[...,None],0); al=o
dark=len(sys.argv)>1 and sys.argv[1]=='night'
deep=(4,16,28) if dark else (16,52,84); glow=(92,186,255) if dark else (70,168,245); pale=(196,232,255); white=(255,255,255)
inside=top<0; t=-top
# --- cast outside: contact shadow then a caustic band thrown to the lower right
sh=sdf(X,Y,a+8,a+14,b+8,b+12,R+4)
over(deep,(.42 if dark else .30)*np.exp(-np.maximum(sh,0)/11)*(wall>0))
c=sdf(X,Y,a+10,a+12,b+10,b+11,R+8)
fade=sm(.30,.98,(u+v)/2)
over(glow,(wall>0)*fade*((.40 if dark else .34)*band(c,8,8.5)+.16*np.exp(-np.maximum(c-8,0)/10)*(c>8)))
over(pale,(wall>0)*fade*.15*band(c,12,2.4))
# --- thickness: the visible lower wall
w=(wall<0)&(top>=0); k=np.clip(top/WALL,0,1)
over((60,130,186) if not dark else (38,96,146),w*.78)
over(pale,w*(.25+.75*sm(.15,1,u))*band(k,.62,.26)*.95)
over(white,w*sm(.62,.98,u)*band(k,.55,.30))
over(deep,w*.55*band(k,.0,.12)); over(deep,w*.35*band(k,1,.10))
# --- face, from the rim inwards
over(glow,inside*(.06+.66*soft**1.6)*np.exp(-np.maximum(t-9,0)/17)*sm(8.5,10,t)*.85)     # light gathering inside
over(pale,inside*(t<10)*(.07+.20*lr))                                          # bevel
over(glow,inside*(t<10)*(.08+.36*lr)*sm(2,9,t))
over(deep,inside*band(t,6.6,1.3)*(.05+.17*(1-lr)))                             # refraction groove
over(deep,inside*band(t,.5,.75)*(.86-.30*lr))                                   # outer ink line
over(white,inside*band(t,2.2,.75)*(.50+.42*lr))                                # rim light
over(white,inside*band(t,10.2,.55)*(.34+.60*lr))                               # inner line
over(pale,inside*band(t,13.6,.5)*(.10+.40*lr))
spec=np.clip(nx*.70+ny*.71,0,1)**10
over(white,inside*spec*band(t,5.4,3.4)*.95)
spec2=np.clip(-nx*.6-ny*.8,0,1)**6
over(white,inside*spec2*band(t,3.4,1.6)*.75)
rng=np.random.default_rng(1)
img=np.dstack([rgb*al[...,None],al]).reshape(N*2,2,N*2,2,4).mean((1,3))
A=img[...,3:]; C=np.where(A>1e-4,img[...,:3]/np.maximum(A,1e-4),0)
o=np.dstack([C,A]); o[...,:3]+=(rng.random(o[...,:3].shape)-.5)/255
im=Image.fromarray((np.clip(o,0,1)*255).round().astype('uint8'),'RGBA')
name='slab-night' if dark else 'slab-day'
im.save(f'{name}.webp',quality=90,alpha_quality=95,method=6)
print(name,im.size,(OUT+IN)*2)
