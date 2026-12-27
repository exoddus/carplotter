"""Contornos de letras TrueType sin dependencias (solo tabla glyf, instancia por defecto)."""
import struct
class Letra:
    def __init__(s,f):
        s.b=b=open(f,'rb').read(); n=struct.unpack('>H',b[4:6])[0]
        s.T={b[12+16*i:16+16*i].decode():struct.unpack('>II',b[20+16*i:28+16*i]) for i in range(n)}
        h=s.T['head'][0]; s.em=struct.unpack('>H',b[h+18:h+20])[0]; largo=struct.unpack('>h',b[h+50:h+52])[0]
        s.nh=struct.unpack('>H',b[s.T['hhea'][0]+34:s.T['hhea'][0]+36])[0]
        ng=struct.unpack('>H',b[s.T['maxp'][0]+4:s.T['maxp'][0]+6])[0]; l=s.T['loca'][0]
        s.loca=struct.unpack('>%dI'%(ng+1),b[l:l+4*ng+4]) if largo else [2*v for v in struct.unpack('>%dH'%(ng+1),b[l:l+2*ng+2])]
        c=s.T['cmap'][0]; s.m={}
        for i in range(struct.unpack('>H',b[c+2:c+4])[0]):
            p,e,o=struct.unpack('>HHI',b[c+4+8*i:c+12+8*i]); o+=c
            if (p,e)==(3,1) and struct.unpack('>H',b[o:o+2])[0]==4:
                sc=struct.unpack('>H',b[o+6:o+8])[0]//2; u=lambda k,t='H':struct.unpack('>%d%s'%(sc,t),b[k:k+2*sc])
                fin,ini,dl,ro=u(o+14),u(o+16+2*sc),u(o+16+4*sc),u(o+16+6*sc); br=o+16+6*sc
                for j in range(sc):
                    for ch in range(ini[j],min(fin[j],0xFFFE)+1):
                        if ro[j]:
                            q=br+2*j+ro[j]+2*(ch-ini[j]); g=struct.unpack('>H',b[q:q+2])[0]; g=(g+dl[j])&65535 if g else 0
                        else: g=(ch+dl[j])&65535
                        if g: s.m[ch]=g
    def ancho(s,g): o=s.T['hmtx'][0]+4*min(g,s.nh-1); return struct.unpack('>H',s.b[o:o+2])[0]
    def glifo(s,g):
        b=s.b;o=s.T['glyf'][0]+s.loca[g]
        if s.loca[g]==s.loca[g+1]: return []
        nc=struct.unpack('>h',b[o:o+2])[0]; o+=10
        if nc<0:
            r=[]
            while 1:
                fl,gi=struct.unpack('>HH',b[o:o+4]);o+=4
                if fl&1: dx,dy=struct.unpack('>hh',b[o:o+4]);o+=4
                else: dx,dy=struct.unpack('>bb',b[o:o+2]);o+=2
                a,bb,c,d=1,0,0,1; f=lambda k:struct.unpack('>h',b[k:k+2])[0]/16384
                if fl&8: a=d=f(o);o+=2
                elif fl&64: a,d=f(o),f(o+2);o+=4
                elif fl&128: a,bb,c,d=f(o),f(o+2),f(o+4),f(o+6);o+=8
                r+=[[(x*a+y*c+dx,x*bb+y*d+dy,z) for x,y,z in k] for k in s.glifo(gi)]
                if not fl&32: return r
        fin=struct.unpack('>%dH'%nc,b[o:o+2*nc]);o+=2*nc; o+=2+struct.unpack('>H',b[o:o+2])[0]; n=fin[-1]+1; F=[]
        while len(F)<n:
            f=b[o];o+=1;F.append(f)
            if f&8: F+=[f]*b[o];o+=1
        E=[]
        for corto,ig in ((2,16),(4,32)):
            v=0;L=[]
            for f in F:
                if f&corto: v+=b[o] if f&ig else -b[o];o+=1
                elif not f&ig: v+=struct.unpack('>h',b[o:o+2])[0];o+=2
                L.append(v)
            E.append(L)
        r=[];i=0
        for e in fin: r.append([(E[0][k],E[1][k],F[k]&1) for k in range(i,e+1)]);i=e+1
        return r
    def texto(s,t,h):
        """Devuelve (órdenes [(letra, puntos)], ancho) con cuerpo h y la y hacia arriba."""
        x=0;R=[];k=h/s.em
        for ch in t:
            g=s.m.get(ord(ch),0)
            for c in s.glifo(g):
                P=[(p[0]*k+x,p[1]*k,p[2]) for p in c]; Q=[]
                for i,p in enumerate(P):
                    q=P[(i+1)%len(P)]; Q.append(p)
                    if not p[2] and not q[2]: Q.append(((p[0]+q[0])/2,(p[1]+q[1])/2,1))
                j=next(i for i,p in enumerate(Q) if p[2]); Q=Q[j:]+Q[:j]; R.append(('M',[Q[0][:2]])); i=1
                while i<len(Q):
                    if Q[i][2]: R.append(('L',[Q[i][:2]]));i+=1
                    else: R.append(('Q',[Q[i][:2],Q[(i+1)%len(Q)][:2]]));i+=2
                R.append(('Z',[]))
            x+=s.ancho(g)*k
        return R,x
