"""Genera golf/geo_<campo>.js dai dati OpenStreetMap salvati in JSON (Overpass, "out body geom").
pip install requests shapely pillow numpy ; python3 golf/strumenti/esporta_osm.py arzaga dati.json [vialetti.json]
Linee, green, tee, bunker e acqua: OpenStreetMap. Rilievo: Terrain Tiles. Par e hcp: cartellini dei circoli. Metri: misurati sulla linea della mappa.
Dove gli alberi non sono mappati (Arzaga, Chervò, Tolcinasco) se ne aggiungono di decorativi nel rough, a più di 24 m dalla linea di gioco."""
import math,json,os,io,sys,re
import requests,numpy as np
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
from shapely import affinity
from shapely.ops import unary_union,polygonize,linemerge
from shapely.geometry import LineString,Point,Polygon,box
CAMPI=dict(
 arzaga=dict(ref=[str(i) for i in range(1,19)],par=[4,3,5,4,4,4,3,5,4,4,5,4,3,5,4,4,3,4],hcp=[16,18,4,2,14,10,12,6,8,15,9,13,11,5,3,1,17,7]),
 robinie=dict(ref=[str(i) for i in range(1,19)],par=[4,4,3,4,5,4,4,3,5,4,3,4,5,4,4,3,5,4],hcp=[9,17,15,3,13,7,1,11,5,16,18,2,10,8,6,14,12,4]),
 chervo=dict(ref=[f'{n} {i}' for n in('Benaco','Solferino') for i in range(1,10)],par=[4,5,4,4,3,4,4,3,5,4,3,4,5,3,5,4,4,4],hcp=[4,14,6,16,8,10,2,18,12,1,13,3,5,15,17,11,9,7]),
 tolcinasco=dict(ref=[str(i) for i in range(1,19)],par=[5,4,4,4,3,4,4,3,5,4,4,5,4,3,5,3,4,4],hcp=[13,7,5,1,17,3,9,15,11,16,6,12,8,18,10,14,4,2]))
K=sys.argv[1];C=CAMPI[K];E=json.load(open(sys.argv[2]))['elements']
h=lambda a,b:math.hypot(a[0]-b[0],a[1]-b[1])
conf=[e for e in E if e['tags'].get('leisure')=='golf_course']
hole={(e['tags'].get('ref') or e['tags'].get('name')):e for e in E if e['tags'].get('golf')=='hole'}
hole.update({e['tags']['name']:e for e in E if e['tags'].get('golf')=='hole' and 'name' in e['tags']})
Q=[p for r in C['ref'] for p in hole[r]['geometry']];x0=sum(p['lon'] for p in Q)/len(Q);y0=sum(p['lat'] for p in Q)/len(Q)
kx=111320*math.cos(math.radians(y0));ky=111160;M=lambda G:[((p['lon']-x0)*kx,(p['lat']-y0)*ky) for p in G if p]
def forma(e):
    if e['type']=='node':return Point((e['lon']-x0)*kx,(e['lat']-y0)*ky)
    if e['type']=='way':
        g=M(e['geometry']);return Polygon(g).buffer(0) if len(g)>3 and h(g[0],g[-1])<.01 else LineString(g)
    P={r:unary_union(list(polygonize(linemerge([LineString(M(m['geometry'])) for m in e['members'] if m.get('geometry') and m['role']==r and len(m['geometry'])>1] or [LineString([(0,0),(0,1)])]))) or [Polygon()]) for r in('outer','inner')}
    return P['outer'].difference(P['inner'])
F=[]
for e in E:
    t=e['tags'];g=t.get('golf');n=t.get('natural');k=None
    if g in('green','tee','fairway','bunker'):k=g
    elif g in('water_hazard','lateral_water_hazard') or n=='water' or t.get('waterway'):k='water'
    elif n in('wood','scrub') or t.get('landuse')=='forest':k='forest'
    elif n=='tree':k='tree'
    elif g in('cartpath','path') or t.get('highway'):k='path'
    if not k and n!='tree_row':continue
    s=forma(e)
    if n=='tree_row':F+=[('tree',s.interpolate(d)) for d in range(0,int(s.length),7)];continue
    if s.is_empty or k!='tree' and s.geom_type=='Point':continue
    if 'Line' in s.geom_type:
        if k not in('water','path'):continue
        s=s.buffer(1.3 if k=='path' else 1)
    F.append((k,s))
if len(sys.argv)>3:F+=[('path',LineString([((a-x0)*kx,(b-y0)*ky) for a,b in L]).buffer(1.3)) for L in json.load(open(sys.argv[3]))]
L=[]
for r in C['ref']:
    l=M(hole[r]['geometry']);G=[g for k,g in F if k=='green'];d=lambda p:min(g.distance(Point(p)) for g in G)
    if d(l[0])<d(l[-1]):l=l[::-1]
    L.append(l)
CONF=unary_union([forma(e) for e in conf] or [LineString(l).buffer(80) for l in L]);CONF=unary_union([CONF,*[LineString(l).buffer(35) for l in L]])
if sum(k=='tree' for k,g in F)<100:
    rd=np.random.default_rng(7);no=unary_union([g for k,g in F if k!='forest']).buffer(5).union(unary_union([LineString(l).buffer(24) for l in L]));si=unary_union([LineString(l).buffer(75) for l in L]);b=si.bounds;T=[]
    while len(T)<620:
        c=(rd.uniform(b[0],b[2]),rd.uniform(b[1],b[3]))
        if not si.contains(Point(c)) or no.contains(Point(c)):continue
        for _ in range(rd.integers(1,5)): # piccoli gruppi
            p=Point(c[0]+rd.normal(0,6),c[1]+rd.normal(0,6))
            if si.contains(p) and not no.contains(p) and all(h(p.coords[0],q)>3.5 for q in T[-6:]):T.append(p.coords[0])
    F+=[('tree',Point(t)) for t in T]
Z=14;tx=lambda lon:(lon+180)/360*2**Z;ty=lambda lat:(1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2*2**Z
P=20;b=CONF.bounds;gx0,gy0=b[0]-420,b[1]-420;nx,ny=int((b[2]-b[0]+840)/P)+1,int((b[3]-b[1]+840)/P)+1
def tile(k):
    im=np.asarray(Image.open(io.BytesIO(requests.get(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{Z}/{k[0]}/{k[1]}.png',timeout=60).content)).convert('RGB')).astype(float);return k,im[...,0]*256+im[...,1]+im[...,2]/256-32768
u=lambda x:tx(x/kx+x0)*256-.5;v=lambda y:ty(y/ky+y0)*256-.5
TT=[(i,j) for i in range(int(u(gx0))//256,int(u(gx0+nx*P)+1)//256+1) for j in range(int(v(gy0+ny*P))//256,int(v(gy0)+1)//256+1)]
with ThreadPoolExecutor(6) as ex:tiles=dict(ex.map(tile,TT))
def quota(x,y):
    a,c=u(x),v(y);i,j=math.floor(a),math.floor(c);f,g=a-i,c-j;px=lambda i,j:tiles[i//256,j//256][j%256,i%256]
    return(px(i,j)*(1-f)+px(i+1,j)*f)*(1-g)+(px(i,j+1)*(1-f)+px(i+1,j+1)*f)*g
H=np.array([[quota(gx0+i*P,gy0+j*P) for i in range(nx)] for j in range(ny)])
for _ in range(2):q=np.pad(H,1,'edge');H=sum(q[1+a:ny+1+a,1+e:nx+1+e]*w for a,e,w in[(0,0,.25)]+[(a,e,.125) for a,e in((0,1),(0,-1),(1,0),(-1,0))]+[(a,e,.0625) for a in(-1,1) for e in(-1,1)])
def z(x,y):
    a,c=(x-gx0)/P,(y-gy0)/P;i,j=int(a),int(c);f,g=a-i,c-j;return(H[j,i]*(1-f)+H[j,i+1]*f)*(1-g)+(H[j+1,i]*(1-f)+H[j+1,i+1]*f)*g
def polis(g,m=2):return[[[round(v,1) for xy in q.coords[:-1] for v in xy] for q in[p.exterior,*p.interiors]] for p in getattr(g,'geoms',[g]) if p.geom_type=='Polygon' and p.area>=m]
KK=('fairway','green','tee','bunker','water','forest','path');UN={k:unary_union([g.buffer(0) for q,g in F if q==k] or [Polygon()]) for k in KK}
UN['forest']=UN['forest'].difference(unary_union([UN[k] for k in('fairway','green','tee','bunker','water')]).buffer(3))
out=[]
for n,(l,par,hcp) in enumerate(zip(L,C['par'],C['hcp']),1):
    G=min((g for k,g in F if k=='green'),key=lambda g:g.distance(Point(l[-1])));gc=G.centroid.coords[0];l=[*l[:-1],gc];p=l[0];ln=LineString(l)
    nuovo=None if UN['tee'].distance(Point(p))<1 else Point(p).buffer(4)
    ang=90-math.degrees(math.atan2(gc[1]-p[1],gc[0]-p[0]));R=lambda g:affinity.rotate(affinity.translate(g,-p[0],-p[1]),ang,origin=(0,0));clip=ln.buffer(150)
    o=dict(n=n,par=par,m=round(ln.length),hcp=hcp,gioco=round(ln.length),o=[round(p[0],1),round(p[1],1),round(ang,2)],line=[[round(v,1) for v in q] for q in R(ln).coords],nord=round(ang),dz=round(z(*gc)-z(*p),1))
    for k in KK:
        q=UN[k].intersection(clip)
        if k=='tee' and nuovo:q=q.union(nuovo)
        o[k]=polis(R(q).simplify(.35))
    o['trees']=[[round(v,1) for v in R(g).coords[0]] for q,g in F if q=='tree' and clip.contains(g)]
    gg=R(G).centroid;o['green'].sort(key=lambda s:min((s[0][i]-gg.x)**2+(s[0][i+1]-gg.y)**2 for i in range(0,len(s[0]),2)))
    out.append(o);print(n,'par',par,o['m'],'dz',o['dz'],'tee nuovo' if nuovo else '','fine linea-green',round(G.distance(Point(L[n-1][-1])),1),{k:len(o[k]) for k in('fairway','bunker','water','forest','trees')})
mappa=dict(conf=polis(CONF.simplify(1)),buche=[[[round(v) for v in q] for q in l] for l in L],**{k:polis(UN[k].intersection(CONF).simplify(1)) for k in KK})
zmin=float(H.min());ril=dict(x=round(gx0,1),y=round(gy0,1),p=P,nx=nx,ny=ny,z=[round(float(v)-zmin,1) for r in H for v in r])
s='// Forme © contributori OpenStreetMap (ODbL). Rilievo: Terrain Tiles, AWS Open Data. Generato da strumenti/esporta_osm.py\nexport default '+json.dumps(dict(buche=out,mappa=mappa,rilievo=ril),separators=(',',':'))+';\n'
open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..',f'geo_{K}.js'),'w').write(s);print(K,len(s),'par',sum(C['par']),'metri',sum(o['m'] for o in out),'dislivello campo',round(float(H.max())-zmin))
