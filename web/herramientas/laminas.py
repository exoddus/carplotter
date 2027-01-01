"""Saca los seis formatos y las vistas sueltas de cada coche a partir de sus planos en C:/Projects/plotter (solo lectura).
Uso: py -3.10 laminas.py [clave…]   (necesita numpy). Para un pedido con matrícula: MATRICULA="1234 BCD" (se escribe bajo el
año, o en el cajetín del plano completo, y los archivos acaban en -1234BCD para no pisar los de la web). Escribe en ../../recursos/laminas. Otras carpetas: PLANOS (la de los
planos), FUENTES (con bahnschrift.ttf, arial.ttf y arialbd.ttf) y SALIDA, terminadas en /. Adaptado de plotter/web/propuestas/arte.py."""
import re,sys,os,numpy as np
from letra import Letra
AQUI=os.path.dirname(os.path.abspath(__file__)); OUT=os.environ.get('SALIDA',AQUI+'/../../recursos/laminas/'); PL=os.environ.get('PLANOS','C:/Projects/plotter/'); FU=os.environ.get('FUENTES','C:/Windows/Fonts/')
FN=Letra(FU+'bahnschrift.ttf'); FA=Letra(FU+'arial.ttf'); FB=Letra(FU+'arialbd.ttf')
W={'G':.8,'M':.42,'F':.24}
MAT=os.environ.get('MATRICULA','').strip().upper(); SUF='-'+re.sub(r'[^A-Z0-9]','',MAT) if MAT else ''
# Dónde va la matrícula en cada formato: x, y, tamaño y alineación. La web la pinta en el mismo sitio (MATRICULA en src/coches.js)
D=PL+'Lancia Delta HF Integrale Grupo A 1992/planos/'; G=PL+'Volkswagen Golf R32 Mk4/planos/'; S=PL+'Seat 127 1972/planos/'
planos=lambda d,det:dict(gen=PL+d+'/planos/01_general.svg',det=PL+d+'/planos/'+det+'.svg')
# L, F, R, P: ventana de cada vista en la lámina general (x0, x1, y0, y1). rued: centro y radio del neumático en la de detalles; llanta: radio de la llanta.
# varilla: puntos donde arranca la antena suelta, para quitarla del plano completo. fuera: dónde arranca la que cruza la planta, para quitarla también de «Desde arriba». cota: x donde empieza la cota de longitud, si algo sobresale por delante.
# eje: x de la vista frontal e y de la planta por donde pasa el eje del coche, si un solo retrovisor lo descentra. vias: ancho de vía (mm), para quitar
# los ejes de las ruedas de frente. campo: rótulo del tercer dato, si no es la potencia. alto: altura máxima de cada cara en la lámina 4. ancho: el del dibujo en la lámina 2, si el coche es corto y alto.
C={
 'delta':dict(gen=D+'01_general.svg',det=D+'02_detalles_1.svg',rued=(89.6,215.4,58.8),llanta=43,varilla=[(190.22,44.87),(190.22,185.03),(350.78,44.87),(350.78,153.59)],
   L=(42,237.1,41.9,112.17),F=(304.6,396.9,41.9,112.17),R=(304.6,396.9,153.6,223.84),P=(42,237.1,138.9,231.1),dl=764,b=2480,l=3900,h=1405,n='Lancia Delta HF Integrale',a='1992',t=['4 cil. turbo, 16 v','1.995 cm³','330 CV']),
 'golf':dict(gen=G+'01_general.svg',det=G+'03_detalles_2.svg',rued=(97.9,94.3,64),llanta=48,antena=[(41,251,43.1,115),(298,397,43.1,115),(298,397,156.8,229)],
   L=(41.4,250.9,43.1,114.19),F=(298.6,396.9,43.1,114.19),R=(298.6,396.9,156.8,227.87),P=(41.4,250.9,139.6,237.8),dl=872,b=2511,l=4176,h=1419,n='Volkswagen Golf R32',a='2002',t=['VR6, 24 válvulas','3.189 cm³','241 CV']),
 '127':dict(gen=S+'01_general.svg',det=S+'03_detalles_zaga.svg',rued=(87,221.7,53.5),llanta=36,
   L=(42,221.8,39.6,106.22),F=(320.4,396.9,39.6,106.22),R=(320.4,396.9,145.3,211.94),P=(42,221.8,149.2,225.7),dl=648,b=2225,l=3595,h=1330,n='Seat 127',a='1972',t=['4 cilindros','903 cm³','47 CV']),
 'm3':dict(planos('BMW M3 E30 Sport Evolution 1990','03_detalles_2'),rued=(108.7,104,76.1),llanta=58.7,varilla=[(140.64,41.85),(351.94,41.85),(351.94,151.79)],
   L=(42,259.5,43.1,110.44),F=(307.1,396.8,43.1,110.44),R=(307.1,396.8,153.05,220.4),P=(42,259.5,140.3,230.1),dl=786,b=2562,l=4346,h=1346,n='BMW M3 E30',a='1990',t=['4 cil. en línea, 16 v','2.467 cm³','238 CV']),
 'f40':dict(planos('Ferrari F40 1987','03_detalles_2'),rued=(95.2,91.2,62.8),llanta=46.2,
   L=(42,260,35.05,91.25),F=(296.2,396.8,35.05,91.25),R=(296.2,396.8,125.8,182),P=(42,260,127.3,228),vias=(1594,1606),dl=1047,b=2450,l=4357,h=1124,n='Ferrari F40',a='1987',t=['V8 biturbo, 32 v','2.936 cm³','478 CV']),
 'countach':dict(planos('Lamborghini Countach LP400 1974','03_detalles_2'),rued=(95,93.8,62),llanta=43.6,
   L=(42,248.1,39.8,90.38),F=(304.8,396.8,39.8,90.38),R=(304.8,396.8,129.7,180.26),P=(42,248.1,133.6,225.6),dl=910,b=2450,l=4122,h=1011,n='Lamborghini Countach LP400',a='1974',t=['V12 a 60°','3.929 cm³','375 CV']),
 'r4':dict(planos('Renault 4 GTL 1984','04_detalles_rueda_y_costado'),rued=(123.7,119.7,91),llanta=65,
   L=(42,225.45,34.2,110.4),F=(313.6,396.8,34.2,110.4),R=(313.6,396.8,144.05,220.25),P=(42,225.45,145.2,228.4),alto=144,dl=526,b=2401,l=3669,h=1523,n='Renault 4 GTL',a='1984',t=['4 cilindros','1.108 cm³','34 CV']),
 'supra':dict(planos('Toyota Supra RZ JZA80 1993','04_detalles_3'),rued=(111.2,107,78.9),llanta=58.7,cota=42,
   L=(41,268,33.3,97.02),F=(298.4,396.8,33.3,97.02),R=(298.4,396.8,129.8,193.55),P=(41,268,130.45,228.85),dl=964,b=2550,l=4520,h=1275,n='Toyota Supra RZ',a='1993',t=['6 cil. biturbo, 24 v','2.997 cm³','280 CV']),
 'gti':dict(planos('Volkswagen Golf GTI Mk1 1976','03_detalles_2'),rued=(105,98,71.9),llanta=53.3,varilla=[(93.52,61.29),(387.34,61.29),(320.74,160.7)],
   L=(42,225.45,37.7,107.38),F=(313.3,396.8,37.7,107.38),R=(311.3,394.8,144.55,214.27),P=(42,225.45,144.2,227.7),eje=(354.04,184.96),dl=703,b=2400,l=3669,h=1394,n='Volkswagen Golf GTI Mk1',a='1976',t=['4 cil., inyección','1.588 cm³','110 CV']),
 's1':dict(planos('Audi Sport Quattro S1 E2 1985','06_detalles_5'),rued=(122.6,118.9,80.1),llanta=56,
   L=(42,255.8,32.6,103.05),F=(302.95,396.8,32.6,103.05),R=(302.95,396.8,135.12,205.57),P=(42,255.8,135.4,229.2),vias=(1465,1502),dl=1104,b=2224,l=4276,h=1383,n='Audi Sport Quattro S1 E2',a='1985',t=['5 cil. turbo, 20 v','2.110 cm³','476 CV']),
 '787b':dict(planos('Mazda 787B 1991','04_detalles_3'),rued=(295.9,117.1,88.9),llanta=86,varilla=[(140.05,49.38),(156.4,46.59),(346.95,49.38),(346.95,46.59),(346.95,146.51),(346.95,146.64)],
   L=(42,278.1,46.5,100.57),F=(297.1,396.8,46.5,100.57),R=(297.1,396.8,146.55,200.62),P=(42,278.1,130.35,230.05),vias=(1534,1504),dl=947,b=2662,l=4722,h=997,n='Mazda 787B',a='1991',t=['4 rotores','2.616 cm³','700 CV']),
 'mini':dict(planos('Morris Mini Cooper S 1965','05_detalles_4'),rued=(103.5,99.2,63.6),llanta=36.5,
   L=(42,195,42.4,109.77),F=(238.1,308.7,42.4,109.77),R=(326.2,396.8,42.4,109.77),P=(42,195,152.7,223.25),ancho=250,alto=146,vias=(1207,1176),dl=527,b=2035,l=3059,h=1347,n='Morris Mini Cooper S',a='1965',t=['4 cilindros','1.275 cm³','79 CV']),
 'r5':dict(planos('Renault 5 Turbo Montecarlo 1981','04_detalles_3'),rued=(90.3,86.1,58.6),llanta=43.5,cota=53.17,varilla=[(172.76,41.92),(131.9,44.46),(342.01,41.92),(341.01,44.37),(342.01,151.24),(343.01,152.75),(131.82,184.64)],fuera=(131.82,184.64),
   L=(48.7,236.25,41.95,109.83),F=(298.35,385.65,41.95,109.83),R=(298.35,385.65,151.27,219.15),P=(48.7,236.25,142,229.28),vias=(1346,1474),dl=582,b=2430,l=3661,h=1327,n='Renault 5 Turbo',a='1981',campo='Categoría',t=['4 cil. turbo, central','1.397 cm³','Grupo 4']),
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
        o+='</svg>'; f=OUT+n+SUF+'.svg'; open(f,'w').write(o); print(n,len(o)//1024,'KB')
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
    L,T=carga(c['gen']); ENT=L; L=sin_antena(L,c.get('antena',[])); x0,x1,y0,yg=c['L']; xc=c.get('cota',x0); ax=[xc+c['dl']/20+.0,xc+(c['dl']+c['b'])/20]
    # centros reales de rueda: segmentos de eje
    cxw=sorted({round(p[0,0],2) for g,p,_,_ in L if len(p)==2 and abs(p[0,0]-p[1,0])<.002 and min(abs(p[0,0]-a) for a in ax)<1.2 and y0<p[:,1].mean()<yg+6 and abs(p[0,1]-p[1,1])>1.5})
    cyw=sorted({round(p[0,1],2) for g,p,_,_ in L if len(p)==2 and abs(p[0,1]-p[1,1])<.002 and any(abs(p[:,0].mean()-a)<20 for a in ax) and yg-20<p[0,1]<yg-12})
    print(id,'ejes',cxw,cyw)
    lat=rec(L,c['L'],cxw,cyw)
    fx=c.get('eje',[(c['F'][0]+c['F'][1])/2])[0]; vias=[fx+z*v/40 for v in c.get('vias',[]) for z in(-1,1)]; cen=vias+sorted({round(p[0,0],2) for g,p,_,_ in L if len(p)==2 and abs(p[0,0]-p[1,0])<.002 and abs(p[0,0]-fx)<.6})
    rx=fx if abs(c['F'][0]-c['R'][0])<20 else (c['R'][0]+c['R'][1])/2; fr=rec(L,c['F'],cen); re_=rec(L,c['R'],[v+rx-fx for v in cen])
    py=c.get('eje',[0,(c['P'][2]+c['P'][3])/2])[1]; ce2=sorted({round(p[0,1],2) for g,p,_,_ in L if len(p)==2 and abs(p[0,1]-p[1,1])<.002 and abs(p[0,1]-py)<.8})
    pl=[q for q in rec(L,c['P'],None,ce2) if 'fuera' not in c or np.abs(q[1][0]-c['fuera']).max()>.02]
    lw=x1-x0; lh=yg-y0; n=c['n']; a=c['a']
    # sueltas
    for nm,V,b in(('lat',lat,c['L']),('sup',pl,c['P']),('fre',fr,c['F']),('tra',re_,c['R'])):
        h=H(b[1]-b[0]+2,b[3]-b[2]+2); h.add(V,esc(1,b[0],b[2],1,1)); h.save(id+'_'+nm,.62)
    # 1 perfil
    k=330/lw; h=H(420,297); h.add(lat,esc(k,x0,yg,45,178)); h.li('M',(30,178),(390,178)); h.tx(45,205,n,9); h.tx(375,205,a,9,'end')
    if MAT: h.tx(375,217,MAT,6,'end')
    h.save(id+'_1')
    # 2 medidas
    an=c.get('ancho',300); k=an/lw; h=H(420,297); X=52+(300-an)/2; Y=150; h.add(lat,esc(k,x0,yg,X,Y)); h.li('M',(X-14,Y),(X+an+26,Y))
    kk=k/20 if 'cota' in c else an/c['l']; X+=(xc-x0)*k; Z=X+c['l']*kk; r1=X+c['dl']*kk; r2=r1+c['b']*kk; YD=Y+17
    for x in(X,Z,r1,r2): h.li('F',(x,Y+3),(x,YD+(17 if x in(X,Z) else 3)))
    dim(h,r1,r2,YD,'%d'%c['b']); dim(h,X,r1,YD,'%d'%c['dl']); dim(h,r2,Z,YD,'%d'%(c['l']-c['b']-c['dl'])); dim(h,X,Z,YD+14,'%d mm'%c['l'])
    xr=Z+16; yt=Y-c['h']*kk; h.li('F',(xr,yt-2),(xr,Y+2)); h.li('F',(X+an*.63,yt),(xr+3,yt))
    for y in(yt,Y): h.li('M',(xr-1.3,y+1.3),(xr+1.3,y-1.3))
    h.tx(xr-2,(yt+Y)/2,'%d'%c['h'],4.6,'middle',-90)
    h.li('G',(18,18),(402,18),(402,279),(18,279),(18,18)); h.li('M',(18,238),(402,238)); h.tx(30,262,n,min(12,12*150/FN.texto(n,12)[1])); h.li('M',(190,238),(190,279))
    for i,(q,z) in enumerate(zip(('Motor','Cilindrada',c.get('campo','Potencia'),'Año'),c['t']+[a])): h.tx(200+i*54-(0),252,q,4.2); h.tx(200+i*54,266,z,5.2)
    if MAT: h.tx(30,273,MAT,5.2)
    h.save(id+'_2')
    # 3 desde arriba
    pw=c['P'][3]-c['P'][2]; k=300/lw; h=H(297,420); h.add(pl,esc(k,x0,py,148.5,34,True)); h.tx(148.5,372,n,10,'middle'); h.tx(148.5,386,a,7,'middle')
    if MAT: h.tx(148.5,397,MAT,6,'middle')
    h.save(id+'_3')
    # 4 delante y detras
    fw=c['F'][1]-c['F'][0]; k=min(175/fw,c.get('alto',153)/(c['F'][3]-c['F'][2])); h=H(297,420); mx=fx
    h.add(fr,esc(k,mx,c['F'][3],148.5,172)); h.li('M',(45,172),(252,172)); h.add(re_,esc(k,rx,c['R'][3],148.5,328)); h.li('M',(45,328),(252,328)); h.tx(45,372,n,10); h.tx(252,372,a,10,'end')
    if MAT: h.tx(252,385,MAT,7,'end')
    h.save(id+'_4')
    # 5 completo
    h=H(420,297); vr=c.get('varilla',[])  # antena suelta: trazos finos que arrancan en esos puntos
    es=[g=='F' and len(p)<20 and any(np.abs(p[0]-v).max()<.02 and np.ptp(p,axis=0).max()>4 for v in vr) for g,p,_,_ in ENT]; print('varilla',sum(es),'de',len(vr))
    h.add([q for q,e in zip(ENT,es) if not e],lambda p:p)
    for A,t in T:
        m=re.search(r'rotate\((-?[\d.]+)',A.get('transform','')); t=t.replace('&amp;','&')
        h.tx(float(A['x']),float(A['y']),t,float(A['font-size']),A.get('text-anchor','start'),float(m[1]) if m else 0,FB if A.get('font-weight')=='bold' else FA)
    # en el cajetín, como un campo más: parte en dos la casilla de la denominación
    if MAT: h.li('F',(300,258),(300,267.5)); h.tx(301.5,260.4,'MATRÍCULA',1.5,font=FA); h.tx(301.5,265.6,MAT,2.7,font=FB)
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
    k2=110/lw; h.add(lat,esc(k2,x0,yg,36.5,374),.02); h.tx(260.5,366,n,min(8.5,8.5*106/FN.texto(n,8.5)[1]),'end'); h.tx(260.5,376,a,6.5,'end')
    if MAT: h.tx(260.5,385,MAT,5.5,'end')
    h.save(id+'_6')
