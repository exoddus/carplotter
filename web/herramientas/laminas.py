"""Saca los seis formatos y las vistas sueltas de cada coche a partir de sus planos en C:/Projects/plotter (solo lectura).
Uso: py -3.10 laminas.py   (necesita numpy). Escribe en ../../recursos/laminas. Adaptado de plotter/web/propuestas/arte.py."""
import re,sys,os,numpy as np
from letra import Letra
AQUI=os.path.dirname(os.path.abspath(__file__)); OUT=AQUI+'/../../recursos/laminas/'; PL='C:/Projects/plotter/'
FN=Letra('C:/Windows/Fonts/bahnschrift.ttf'); FA=Letra('C:/Windows/Fonts/arial.ttf'); FB=Letra('C:/Windows/Fonts/arialbd.ttf')
W={'G':.8,'M':.42,'F':.24}
D=PL+'Lancia Delta HF Integrale Grupo A 1992/planos/'; G=PL+'Volkswagen Golf R32 Mk4/planos/'; S=PL+'Seat 127 1972/planos/'
# L, F, R, P: ventana de cada vista en la lámina general (x0, x1, y0, y1). rued: centro y radio del neumático en la de detalles; llanta: radio de la llanta.
C={
 'delta':dict(gen=D+'01_general.svg',det=D+'02_detalles_1.svg',rued=(89.6,215.4,58.8),llanta=43,varilla=[(190.22,44.87),(190.22,185.03),(350.78,44.87),(350.78,153.59)],
   L=(42,237.1,41.9,112.17),F=(304.6,396.9,41.9,112.17),R=(304.6,396.9,153.6,223.84),P=(42,237.1,138.9,231.1),dl=764,b=2480,l=3900,h=1405,n='Lancia Delta HF Integrale',a='1992',t=['4 cil. turbo, 16 v','1.995 cm³','330 CV']),
 'golf':dict(gen=G+'01_general.svg',det=G+'03_detalles_2.svg',rued=(97.9,94.3,64),llanta=48,antena=[(41,251,43.1,115),(298,397,43.1,115),(298,397,156.8,229)],
   L=(41.4,250.9,43.1,114.19),F=(298.6,396.9,43.1,114.19),R=(298.6,396.9,156.8,227.87),P=(41.4,250.9,139.6,237.8),dl=872,b=2511,l=4176,h=1419,n='Volkswagen Golf R32',a='2002',t=['VR6, 24 válvulas','3.189 cm³','241 CV']),
 '127':dict(gen=S+'01_general.svg',det=S+'03_detalles_zaga.svg',rued=(87,221.7,53.5),llanta=36,
   L=(42,221.8,39.6,106.22),F=(320.4,396.9,39.6,106.22),R=(320.4,396.9,145.3,211.94),P=(42,221.8,149.2,225.7),dl=648,b=2225,l=3595,h=1330,n='Seat 127',a='1972',t=['4 cilindros','903 cm³','47 CV']),
}
def trazo(g,w,ancho,suelo):
    # En pantalla el trazo real se queda en décimas de píxel y se ve gris y borroso: se le pone un mínimo en píxeles.
    # non-scaling-stroke mide en píxeles; 100vw es el ancho al que se muestra la lámina, así que w/ancho*100vw es el grosor real.
    # El mínimo baja con la lámina (suelo, en vw) para no empastar las miniaturas.
    px,r={'G':(.82,2.2),'M':(.54,1.45),'F':(.36,1)}[g]
    return 'stroke-width="%g" style="vector-effect:non-scaling-stroke;stroke-width:max(%.4gvw,min(%spx,%.3gvw))"'%(w,w/ancho*100,('%g'%px).lstrip('0'),suelo*r)
SUELO=lambda n: .28 if n.endswith('_lat') else .16 if n.endswith('_5') else .2
def carga(f):
    s=open(f,encoding='utf-8').read(); out=[];txt=[]
    for gid,body in re.findall(r'<g id="(\w)\w+_\d+"[^>]*>(.*?)</g>',s,re.S):
        for tag,attrs in re.findall(r'<(polyline|polygon)([^>]*)/>',body):
            p=np.array([list(map(float,q.split(','))) for q in re.search(r'points="([^"]*)"',attrs)[1].split()])
            fill=re.search(r'fill="([^"]*)"',attrs); out.append((gid,p,tag=='polygon',fill and fill[1] not in('none',)))
        for a,t in re.findall(r'<text([^>]*)>(.*?)</text>',body): txt.append((dict(re.findall(r'([\w-]+)="([^"]*)"',a)),t))
    return out,txt
def rec(L,box,cx=None,cy=None,rad=None,e=.35):
    x0,x1,y0,y1=box; o=[]
    for g,p,c,f in L:
        a,b=p.min(0),p.max(0)
        if a[0]<x0-e or b[0]>x1+e or a[1]<y0-e or b[1]>y1+e: continue
        d=b-a
        if len(p)==2 and min(d)<.002:
            if d[0]<.002 and any(abs(p[0,0]-c_)<.12 for c_ in (cx or [])): continue
            if d[1]<.002 and any(abs(p[0,1]-c_)<.12 for c_ in (cy or [])): continue
        o.append((g,p,c,f))
    return o
def simp(p,t=.012):
    if len(p)<3: return p
    k=np.zeros(len(p),bool);k[0]=k[-1]=1;st=[(0,len(p)-1)]
    while st:
        i,j=st.pop()
        if j<=i+1: continue
        a,b=p[i],p[j];d=b-a;n=np.hypot(*d);q=p[i+1:j]-a
        r=np.abs(q[:,0]*d[1]-q[:,1]*d[0])/n if n>1e-9 else np.hypot(q[:,0],q[:,1])
        m=r.argmax()
        if r[m]>t: m+=i+1;k[m]=1;st+=[(i,m),(m,j)]
    return p[k]
class H:
    def __init__(s,w,h): s.w,s.h=w,h; s.d={'G':[],'M':[],'F':[]}; s.t=[]
    def add(s,L,f,tol=.012):
        for g,p,c,fl in L:
            q=simp(f(p),tol); u=np.round(q*100).astype(int)
            z='M%g %g'%(u[0,0]/100,u[0,1]/100); 
            dd=np.diff(u,axis=0); z+='l'+' '.join('%g %g'%(a/100,b/100) for a,b in dd) if len(dd) else ''
            s.d[g].append(z+('z' if c else ''))
            if fl: s.t.append(z+'z')
    def li(s,g,*pts): s.add([(g,np.array(pts,float),False,False)],lambda p:p)
    def tx(s,x,y,t,h,an='start',rot=0,font=FN,ls=0):
        R_,wd=font.texto(t,h); ox={'start':0,'middle':-wd/2,'end':-wd}[an]; r=np.radians(rot);R=np.array([[np.cos(r),-np.sin(r)],[np.sin(r),np.cos(r)]])
        s.t.append(''.join(c+' '.join('%.2f'%v for v in ((np.array(p)*[1,-1]+[ox,0])@R.T+[x,y]).ravel()) if p else c for c,p in R_))
    def save(s,n,k=1):
        o='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 %g %g" width="%g" height="%g">'%(s.w,s.h,s.w*4,s.h*4)
        for g in 'GMF':
            if s.d[g]: o+='<path d="%s" fill="none" stroke="#000" %s stroke-linecap="round" stroke-linejoin="round"/>'%(''.join(s.d[g]),trazo(g,W[g]*k,s.w,SUELO(n)))
        if s.t: o+='<path d="%s" fill="#000"/>'%''.join(s.t)
        o+='</svg>'; f=OUT+n+'.svg'; open(f,'w').write(o); print(n,len(o)//1024,'KB')
def esc(k,ox,oy,x,y,giro=False):
    if giro: return lambda p: np.c_[(-(p[:,1]-oy))*k+x,(p[:,0]-ox)*k+y]
    return lambda p:(p-[ox,oy])*k+[x,y]
def dim(h,x0,x1,y,t,g='F'):
    h.li(g,(x0-2,y),(x1+2,y))
    for x in(x0,x1): h.li('M',(x-1.3,y+1.3),(x+1.3,y-1.3))
    h.tx((x0+x1)/2,y-2,t,4.6,'middle')
def sin_antena(L,V):
    # la antena forma parte del contorno: se quitan sus puntos y se cierra el hueco
    o=[]
    for g,p,c,f in L:
        for a,b,y,z in V:
            if p[:,0].min()>=a and p[:,0].max()<=b and p[:,1].max()<=z and p[:,1].min()>y-20 and (p[:,1]<y).any() and (len(p)>40 or p[:,1].max()<y+1.5) and p[:,1].max()>y-1:
                p=p[p[:,1]>=y]
                if len(p)>40: p=np.r_[p,p[:1]]
        if len(p)>1: o.append((g,p,c,f))
    return o
SOLO=sys.argv[1:]
for id,c in C.items():
    if SOLO and id not in SOLO: continue
    L,T=carga(c['gen']); ENT=L; L=sin_antena(L,c.get('antena',[])); x0,x1,y0,yg=c['L']; ax=[x0+c['dl']/20+.0,x0+(c['dl']+c['b'])/20]
    # centros reales de rueda: segmentos de eje
    cxw=sorted({round(p[0,0],2) for g,p,_,_ in L if len(p)==2 and abs(p[0,0]-p[1,0])<.002 and min(abs(p[0,0]-a) for a in ax)<1.2 and y0<p[:,1].mean()<yg+6 and abs(p[0,1]-p[1,1])>1.5})
    cyw=sorted({round(p[0,1],2) for g,p,_,_ in L if len(p)==2 and abs(p[0,1]-p[1,1])<.002 and any(abs(p[:,0].mean()-a)<20 for a in ax) and yg-20<p[0,1]<yg-12})
    print(id,'ejes',cxw,cyw)
    lat=rec(L,c['L'],cxw,cyw)
    fx=(c['F'][0]+c['F'][1])/2; cen=sorted({round(p[0,0],2) for g,p,_,_ in L if len(p)==2 and abs(p[0,0]-p[1,0])<.002 and abs(p[0,0]-fx)<.6})
    fr=rec(L,c['F'],cen); re_=rec(L,c['R'],cen)
    py=(c['P'][2]+c['P'][3])/2; ce2=sorted({round(p[0,1],2) for g,p,_,_ in L if len(p)==2 and abs(p[0,1]-p[1,1])<.002 and abs(p[0,1]-py)<.8})
    pl=rec(L,c['P'],None,ce2)
    lw=x1-x0; lh=yg-y0; n=c['n']; a=c['a']
    # sueltas
    for nm,V,b in(('lat',lat,c['L']),('sup',pl,c['P']),('fre',fr,c['F']),('tra',re_,c['R'])):
        h=H(b[1]-b[0]+2,b[3]-b[2]+2); h.add(V,esc(1,b[0],b[2],1,1)); h.save(id+'_'+nm,.62)
    # 1 perfil
    k=330/lw; h=H(420,297); h.add(lat,esc(k,x0,yg,45,178)); h.li('M',(30,178),(390,178)); h.tx(45,205,n,9); h.tx(375,205,a,9,'end'); h.save(id+'_1')
    # 2 medidas
    k=300/lw; h=H(420,297); X=52; Y=150; h.add(lat,esc(k,x0,yg,X,Y)); h.li('M',(X-14,Y),(X+300+26,Y))
    kk=300/c['l']; r1=X+c['dl']*kk; r2=r1+c['b']*kk; YD=Y+17
    for x in(X,X+300,r1,r2): h.li('F',(x,Y+3),(x,YD+(17 if x in(X,X+300) else 3)))
    dim(h,r1,r2,YD,'%d'%c['b']); dim(h,X,r1,YD,'%d'%c['dl']); dim(h,r2,X+300,YD,'%d'%(c['l']-c['b']-c['dl'])); dim(h,X,X+300,YD+14,'%d mm'%c['l'])
    xr=X+300+16; yt=Y-c['h']*kk; h.li('F',(xr,yt-2),(xr,Y+2)); h.li('F',(X+190,yt),(xr+3,yt))
    for y in(yt,Y): h.li('M',(xr-1.3,y+1.3),(xr+1.3,y-1.3))
    h.tx(xr-2,(yt+Y)/2,'%d'%c['h'],4.6,'middle',-90)
    h.li('G',(18,18),(402,18),(402,279),(18,279),(18,18)); h.li('M',(18,238),(402,238)); h.tx(30,262,n,12); h.li('M',(190,238),(190,279))
    for i,(q,z) in enumerate(zip(('Motor','Cilindrada','Potencia','Año'),c['t']+[a])): h.tx(200+i*54-(0),252,q,4.2); h.tx(200+i*54,266,z,5.2)
    h.save(id+'_2')
    # 3 desde arriba
    pw=c['P'][3]-c['P'][2]; k=300/lw; h=H(297,420); h.add(pl,esc(k,x0,(c['P'][2]+c['P'][3])/2,148.5,34,True)); h.tx(148.5,372,n,10,'middle'); h.tx(148.5,386,a,7,'middle'); h.save(id+'_3')
    # 4 delante y detras
    fw=c['F'][1]-c['F'][0]; k=175/fw; h=H(297,420); mx=fx
    h.add(fr,esc(k,mx,c['F'][3],148.5,172)); h.li('M',(45,172),(252,172)); h.add(re_,esc(k,mx,c['R'][3],148.5,328)); h.li('M',(45,328),(252,328)); h.tx(45,372,n,10); h.tx(252,372,a,10,'end'); h.save(id+'_4')
    # 5 completo
    h=H(420,297); vr=c.get('varilla',[])  # antena suelta: trazos finos que arrancan en esos puntos
    es=[g=='F' and len(p)<4 and any(np.abs(p[0]-v).max()<.02 and np.ptp(p,axis=0).max()>11 for v in vr) for g,p,_,_ in ENT]; print('varilla',sum(es),'de',len(vr))
    h.add([q for q,e in zip(ENT,es) if not e],lambda p:p)
    for A,t in T:
        m=re.search(r'rotate\((-?[\d.]+)',A.get('transform','')); t=t.replace('&amp;','&')
        h.tx(float(A['x']),float(A['y']),t,float(A['font-size']),A.get('text-anchor','start'),float(m[1]) if m else 0,FB if A.get('font-weight')=='bold' else FA)
    h.save(id+'_5',.72)
    # 6 rueda
    D,_=carga(c['det']); cr=c['rued']
    # centro exacto: ajuste de circunferencia sobre las líneas largas y redondas
    aj=[]
    for g,p,_,_ in D:
        if len(p)<24: continue
        A=np.c_[2*p,np.ones(len(p))]; u=np.linalg.lstsq(A,(p**2).sum(1),rcond=None)[0]; rr=np.sqrt(max(u[2]+u[0]**2+u[1]**2,0))
        if np.hypot(u[0]-cr[0],u[1]-cr[1])<3 and rr>8 and abs(np.hypot(p[:,0]-u[0],p[:,1]-u[1])-rr).max()<.25: aj.append((len(p),u[0],u[1],rr))
    print('rueda',sorted((round(q[3],2),round(q[1],2),round(q[2],2),q[0]) for q in aj))
    if aj: m=np.array(aj); cr=(np.median(m[:,1]),np.median(m[:,2]),cr[2])
    ru=[]
    for g,p,cl,f in D:
        r=np.hypot(p[:,0]-cr[0],p[:,1]-cr[1]); eje=len(p)==2 and min(np.abs(p[0]-p[1]))<.002 and min(abs(p[0,0]-cr[0]),abs(p[0,1]-cr[1]))<.6
        if eje or r.max()>cr[2]*.985: continue
        if r.max()<=c['llanta'] or np.ptp(r)<.5 or np.ptp(p,axis=0).max()<9: ru.append((g,p,cl,f))
    w=np.linspace(0,2*np.pi,181); ru.append(('G',np.c_[cr[0]+cr[2]*np.cos(w),cr[1]+cr[2]*np.sin(w)],True,False))
    k=112/cr[2]; h=H(297,420); h.add(ru,esc(k,cr[0],cr[1],148.5,160)); 
    k2=110/lw; h.add(lat,esc(k2,x0,yg,36.5,374),.02); h.tx(260.5,366,n,8.5,'end'); h.tx(260.5,376,a,6.5,'end'); h.save(id+'_6')
