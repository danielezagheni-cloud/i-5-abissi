"""Rigenera golf/geo.js dalle geometrie OpenStreetMap distribuite da Overture Maps (AWS, accesso libero).
pip install pyarrow requests shapely ; python3 golf/strumenti/esporta_campi.py
Per aggiungere un campo: aggiungi una riga a SEL. Tee e green sono indici nell'ordine dei dati."""
import os,collections
from overture import scan
import pyarrow.compute as pc
from shapely import wkb
BOX=(8.5,44.9,10.9,46.3) # Lombardia
def righe(t):
    o=t.to_pylist()
    for r in o: r['g']=wkb.loads(r.pop('geometry'));r['name']=(r.pop('names') or {}).get('primary')
    return o
import math,json,warnings;warnings.filterwarnings('ignore')
from shapely.ops import transform,unary_union
from shapely.geometry import LineString,Point
from shapely import affinity
# (campo, nome OSM, [(tee, punti intermedi, green, par)])
SEL=[('tolcinasco','Golf Tolcinasco',[(19,[],4,3),(62,[(508,-300),(470,-150),(410,-95)],16,4),(27,[(-150,-270),(-30,-190)],2,5)]),
('robinie','Le Robinie Golf Club',[(24,[],19,3),(20,[(278,215),(245,100)],22,4),(6,[(-545,-120),(-440,-200),(-300,-235)],32,5)]),
('vigilio','Chervò Golf San Vigilio',[(58,[],24,3),(15,[(0,-235),(110,-165)],6,4),(72,[(-370,-550),(-240,-605),(-120,-555)],23,5)])]
COL=['id','names','subtype','class','geometry']
rows=righe(scan('theme=base/type=land_use/',BOX,COL,lambda t:pc.equal(t['subtype'],'golf')))
B=[next(r for r in rows if r['name']==n)['g'].buffer(.001).bounds for _,n,_ in SEL]
def vicino(t):
    F=lambda n:pc.struct_field(t['bbox'],n);m=None
    for w,s,e,n in B:
        k=pc.and_(pc.and_(pc.less(F('xmin'),e),pc.greater(F('xmax'),w)),pc.and_(pc.less(F('ymin'),n),pc.greater(F('ymax'),s)));m=k if m is None else pc.or_(m,k)
    return m
G=(min(b[0] for b in B),min(b[1] for b in B),max(b[2] for b in B),max(b[3] for b in B))
land,water,seg=[righe(scan(t,G,COL,vicino)) for t in('theme=base/type=land/','theme=base/type=water/','theme=transportation/type=segment/')]
out={}
for key,n,holes in SEL:
    c=next(r for r in rows if r['name']==n);x0,y0=c['g'].centroid.coords[0];kx=111320*math.cos(math.radians(y0))
    T=lambda g:transform(lambda x,y,z=None:((x-x0)*kx,(y-y0)*111160),g)
    A=c['g'].buffer(.0004);ix={'green':[],'tee':[],'fairway':[]};F=[]
    for r in water+land+rows:
        if r is c or not A.intersects(r['g']) or r['class'] in('golf_course','land','valley','mountain_range','peninsula'):continue
        k=r['class'];g=T(r['g'])
        if k in ix: ix[k].append(g)
        if r in water or 'water' in k:
            k='water'
            if 'Line' in g.geom_type: g=g.buffer(1.8)
            if g.geom_type=='Point' : continue
        elif k in('wood','scrub'):k='forest'
        elif k=='tree_row':
            for d in range(0,int(g.length),7): F.append(('tree',g.interpolate(d)))
            continue
        if k in('fairway','green','tee','bunker','water','forest','tree'):F.append((k,g))
    for r in seg:
        if r['class'] in('service','path','track','footway','unclassified','cycleway') and A.intersects(r['g']): F.append(('path',T(r['g']).buffer(1.3)))
    hs=[]
    for t,mid,gi,par in holes:
        a=ix['tee'][t].centroid;G=ix['green'][gi];b=G.centroid;ln=LineString([a.coords[0],*mid,b.coords[0]])
        ang=90-math.degrees(math.atan2(b.y-a.y,b.x-a.x))
        R=lambda g:affinity.rotate(affinity.translate(g,-a.x,-a.y),ang,origin=(0,0))
        clip=ln.buffer(150);h=dict(par=par,m=round(ln.length),line=[[round(v,1) for v in p] for p in R(ln).coords],nord=round(ang),trees=[])
        for k in('fairway','green','tee','bunker','water','forest','path'):
            u=unary_union([g.buffer(0) for q,g in F if q==k and g.intersects(clip)]).intersection(clip);u=R(u).simplify(.35);ps=[]
            for p in getattr(u,'geoms',[u]):
                if p.geom_type!='Polygon' or p.area<2: continue
                ps.append([[round(v,1) for xy in q.coords[:-1] for v in xy] for q in [p.exterior,*p.interiors]])
            h[k]=ps
        h['trees']=[[round(v,1) for v in R(g).coords[0]] for q,g in F if q=='tree' and clip.contains(g)]
        # il green bersaglio è sempre il primo
        gc=R(b);h['green'].sort(key=lambda p:min((p[0][i]-gc.x)**2+(p[0][i+1]-gc.y)**2 for i in range(0,len(p[0]),2)))
        hs.append(h);print(key,par,h['m'],[(k,len(h[k])) for k in('fairway','green','tee','bunker','water','forest','path','trees')],round(G.area))
    out[key]=hs
s='// Geometrie reali © contributori OpenStreetMap (ODbL), via Overture Maps 2026-12-16.\n// Coordinate in metri: tee in (0,0), green lungo +y. Generato da strumenti/esporta_campi.py\nexport const GEO='+json.dumps(out,separators=(',',':'))+';\n'
open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','geo.js'),'w').write(s);print(len(s))
