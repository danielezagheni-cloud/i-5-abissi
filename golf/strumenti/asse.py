import math,heapq
from shapely.geometry import Point,LineString
def axis(F,step=6):
    # estremi e linea centrale del fairway
    x0,y0,x1,y1=F.bounds;P={}
    for i in range(int((x1-x0)/step)+2):
        for j in range(int((y1-y0)/step)+2):
            p=Point(x0+i*step,y0+j*step)
            if F.contains(p):P[i,j]=(p.x,p.y,F.exterior.distance(p))
    if len(P)<3:return None
    def dij(s):
        D={s:0};pr={};q=[(0,s)]
        while q:
            d,u=heapq.heappop(q)
            if d>D[u]:continue
            for a in(-1,0,1):
                for b in(-1,0,1):
                    v=(u[0]+a,u[1]+b)
                    if v in P and v!=u:
                        e=d+math.hypot(a,b)*step*(1+(7/(1+P[v][2]))**2)
                        if e<D.get(v,1e9):D[v]=e;pr[v]=u;heapq.heappush(q,(e,v))
        return D,pr
    s=max(P,key=lambda k:P[k][2]);D,_=dij(s);a=max(D,key=D.get);D,pr=dij(a);b=max(D,key=D.get);w=[b]
    while w[-1]!=a:w.append(pr[w[-1]])
    return list(LineString([P[k][:2] for k in w]).simplify(7).coords) if len(w)>1 else None
