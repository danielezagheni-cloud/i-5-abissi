"""Rigenera golf/geo.js: Golf Brianza, 18 buche, nell'ordine e con i dati ufficiali del circolo.
pip install pyarrow requests shapely pillow numpy ; python3 golf/strumenti/esporta_campi.py
Geometrie: OpenStreetMap via Overture Maps. Rilievo: Terrain Tiles (AWS Open Data). Par, metri, hcp: brianzagolf.it"""
import math,json,os,io,warnings;warnings.filterwarnings('ignore')
import requests,numpy as np
from PIL import Image
from overture import scan
import pyarrow.compute as pc
from shapely import wkb,affinity
from shapely.ops import transform,unary_union
from shapely.geometry import LineString,Point,box
NOME='Golf Brianza Country Club';BOX=(9.34,45.636,9.365,45.649)
# par, metri uomini, hcp, tee (indice o coordinate), fairway in ordine di gioco, green
BUCHE=[(4,316,6,27,[16],12),(5,466,10,25,[7],0),(3,167,14,0,[],2),(4,345,4,5,[1],3),(3,125,18,3,[],4),(5,471,8,6,[4],9),(4,351,2,14,[11],17),(3,159,16,17,[],10),(4,306,12,14,[12,18],14),
(4,284,11,28,[15],15),(5,503,7,31,[14],7),(3,162,17,11,[],1),(5,511,1,2,[3],5),(4,373,3,None,[5],6),(5,450,13,7,[8],11),(3,162,15,23,[],8),(4,295,5,12,[13],16),(4,329,9,None,[17],13)]
from asse import axis
h=lambda a,b:math.hypot(a[0]-b[0],a[1]-b[1])
def righe(t):
    o=t.to_pylist()
    for r in o:r['g']=wkb.loads(r.pop('geometry'));r['name']=(r.pop('names') or {}).get('primary')
    return o
COL=['id','names','subtype','class','geometry']
land,water,seg,rows=[righe(scan(t,BOX,COL)) for t in('theme=base/type=land/','theme=base/type=water/','theme=transportation/type=segment/','theme=base/type=land_use/')]
c=next(r for r in rows if r['name']==NOME and r['class']=='golf_course');x0,y0=c['g'].centroid.coords[0];kx=111320*math.cos(math.radians(y0));ky=111160
T=lambda g:transform(lambda x,y,z=None:((x-x0)*kx,(y-y0)*ky),g)
A=c['g'].buffer(.0004);ix=dict(green=[],tee=[],fairway=[]);F=[]
G0=[r for r in rows if r['subtype']=='golf' and r is not c];G0.sort(key=lambda r:r['id'])
for r in water+land+G0:
    if not A.intersects(r['g']) or r['class'] in('golf_course','land','valley','mountain_range','peninsula'):continue
    k=r['class'];g=T(r['g'])
    if k in ix:ix[k].append(g.buffer(0))
    if r in water or 'water' in k:
        k='water'
        if g.geom_type=='Point':continue
        if 'Line' in g.geom_type:g=g.buffer(1.5)
    elif k in('wood','scrub'):k='forest'
    elif k=='tree_row':F+=[('tree',g.interpolate(d)) for d in range(0,int(g.length),7)];continue
    if k in('fairway','green','tee','bunker','water','forest','tree'):F.append((k,g if 'Point' in g.geom_type else g.buffer(0)))
for r in seg:
    if r['class'] in('service','path','track','footway','unclassified','cycleway','residential') and A.intersects(r['g']):F.append(('path',T(r['g']).buffer(1.3)))
CONF=T(c['g'])
# indici stabili: riconosco le forme dalla posizione del baricentro usata quando ho abbinato le buche
RIF=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'brianza_indici.json')))
def trova(k,i):
    p=RIF[k][i];return min(ix[k],key=lambda g:h(g.centroid.coords[0],p))
# --- rilievo
Z=14;tx=lambda lon:(lon+180)/360*2**Z;ty=lambda lat:(1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2*2**Z
tiles={}
def quota(x,y):
    u,v=tx(x/kx+x0)*256-.5,ty(y/ky+y0)*256-.5
    def px(i,j):
        k=(i//256,j//256)
        if k not in tiles:
            im=np.asarray(Image.open(io.BytesIO(requests.get(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{Z}/{k[0]}/{k[1]}.png',timeout=60).content)).convert('RGB')).astype(float);tiles[k]=im[...,0]*256+im[...,1]+im[...,2]/256-32768
        return tiles[k][j%256,i%256]
    i,j=math.floor(u),math.floor(v);f,g=u-i,v-j
    return (px(i,j)*(1-f)+px(i+1,j)*f)*(1-g)+(px(i,j+1)*(1-f)+px(i+1,j+1)*f)*g
P=20;b=CONF.bounds;gx0,gy0=b[0]-420,b[1]-420;nx,ny=int((b[2]-b[0]+840)/P)+1,int((b[3]-b[1]+840)/P)+1
H=np.array([[quota(gx0+i*P,gy0+j*P) for i in range(nx)] for j in range(ny)])
for _ in range(2):q=np.pad(H,1,'edge');H=sum(q[1+a:ny+1+a,1+e:nx+1+e]*w for a,e,w in[(0,0,.25)]+[(a,e,.125) for a,e in((0,1),(0,-1),(1,0),(-1,0))]+[(a,e,.0625) for a in(-1,1) for e in(-1,1)])
def z(x,y):
    u,v=(x-gx0)/P,(y-gy0)/P;i,j=int(u),int(v);f,g=u-i,v-j;return(H[j,i]*(1-f)+H[j,i+1]*f)*(1-g)+(H[j+1,i]*(1-f)+H[j+1,i+1]*f)*g
def polis(u,m=2):
    o=[]
    for p in getattr(u,'geoms',[u]):
        if p.geom_type=='Polygon' and p.area>=m:o.append([[round(v,1) for xy in q.coords[:-1] for v in xy] for q in[p.exterior,*p.interiors]])
    return o
KK=('fairway','green','tee','bunker','water','forest','path');out=[]
UN={k:unary_union([g.buffer(0) for q,g in F if q==k]) for k in KK}
for n,(par,m,hcp,t,fw,gi) in enumerate(BUCHE,1):
    G=trova('green',gi);gc=G.centroid.coords[0];ax=[];cur=gc
    for k in reversed(fw):
        a=axis(trova('fairway',k));a=a if h(a[-1],cur)<h(a[0],cur) else a[::-1];ax=a+ax;cur=a[0]
    nuovo=None
    if n==18:t=min((18,19,20),key=lambda q:abs(LineString([trova('tee',q).centroid.coords[0],*ax,gc]).length-m)) # i tre battitori vicini: quello che dà i metri giusti
    if t is None: # battitore non mappato: messo alla distanza ufficiale, in linea col fairway
        r=m-LineString([*ax,gc]).length;d=h(ax[0],ax[1]);p=(ax[0][0]+(ax[0][0]-ax[1][0])/d*r,ax[0][1]+(ax[0][1]-ax[1][1])/d*r)
        an=math.degrees(math.atan2(ax[0][1]-p[1],ax[0][0]-p[0]));nuovo=affinity.rotate(box(p[0]-6,p[1]-4,p[0]+6,p[1]+4),an).buffer(1.2)
    else:p=trova('tee',t).centroid.coords[0]
    ln=LineString([p,*ax,gc]);ang=90-math.degrees(math.atan2(gc[1]-p[1],gc[0]-p[0]))
    R=lambda g:affinity.rotate(affinity.translate(g,-p[0],-p[1]),ang,origin=(0,0));clip=ln.buffer(150)
    o=dict(n=n,par=par,m=m,hcp=hcp,gioco=round(ln.length),o=[round(p[0],1),round(p[1],1),round(ang,2)],line=[[round(v,1) for v in q] for q in R(ln).coords],nord=round(ang),dz=round(z(*gc)-z(*p),1))
    for k in KK:
        u=UN[k].intersection(clip)
        if k=='tee' and nuovo:u=u.union(nuovo)
        o[k]=polis(R(u).simplify(.35))
    o['trees']=[[round(v,1) for v in R(g).coords[0]] for q,g in F if q=='tree' and clip.contains(g)]
    gg=R(G).centroid;o['green'].sort(key=lambda s:min((s[0][i]-gg.x)**2+(s[0][i+1]-gg.y)**2 for i in range(0,len(s[0]),2)))
    out.append(o);print(n,'par',par,'ufficiali',m,'mappa',o['gioco'],'dislivello',o['dz'],'tee nuovo' if nuovo else '',[(k,len(o[k])) for k in('bunker','water','forest','trees')])
mappa=dict(conf=polis(CONF.simplify(1)),buche=[[[round(v) for v in q] for q in LineString([affinity.translate(affinity.rotate(Point(*q),-o['o'][2],origin=(0,0)),*o['o'][:2]).coords[0] for q in o['line']]).coords] for o in out],**{k:polis(UN[k].intersection(CONF).simplify(1)) for k in KK})
zmin=float(H.min());ril=dict(x=round(gx0,1),y=round(gy0,1),p=P,nx=nx,ny=ny,z=[round(float(v)-zmin,1) for r in H for v in r])
s='// Forme © contributori OpenStreetMap (ODbL), via Overture Maps 2026-12-16. Rilievo: Terrain Tiles, AWS Open Data (Mapzen e fonti).\n// Metri; ogni buca ha il tee in (0,0) e il green verso +y. Generato da strumenti/esporta_campi.py\nexport const GEO='+json.dumps(dict(brianza=dict(buche=out,mappa=mappa,rilievo=ril)),separators=(',',':'))+';\n'
open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','geo.js'),'w').write(s);print(len(s),'alt',zmin,float(H.max()))
