import requests,re
import pyarrow.parquet as pq, pyarrow as pa, pyarrow.compute as pc
from concurrent.futures import ThreadPoolExecutor
B="https://overturemaps-us-west-2.s3.amazonaws.com/";R="release/2026-12-16.0/"
S=requests.Session()
class H:
    def __init__(s,u,n): s.u,s.n,s.p,s.closed=u,n,0,False
    def seek(s,o,w=0): s.p=o if w==0 else s.p+o if w==1 else s.n+o; return s.p
    def tell(s): return s.p
    def readable(s): return True
    def seekable(s): return True
    def writable(s): return False
    def close(s): pass
    def flush(s): pass
    def read(s,k=-1):
        k=s.n-s.p if k is None or k<0 else min(k,s.n-s.p)
        if k<=0: return b''
        for t in range(4):
            try:
                d=requests.get(s.u,headers={'Range':f'bytes={s.p}-{s.p+k-1}'},timeout=120).content
                if len(d)==k: break
            except Exception as e: err=e
        else: raise err
        s.p+=k; return d
def files(t):
    x=requests.get(f"{B}?list-type=2&prefix={R}{t}").text
    return list(zip(re.findall('<Key>([^<]*)',x),map(int,re.findall('<Size>([^<]*)',x))))
def scan(t,box,cols,flt=None):
    W,So,E,N=box
    def one(f):
        pf=pq.ParquetFile(H(B+f[0],f[1]),pre_buffer=True);out=[]
        md=pf.metadata
        ix={md.schema.column(i).path:i for i in range(md.num_columns)}
        for g in range(md.num_row_groups):
            rg=md.row_group(g);st=lambda n:rg.column(ix['bbox.'+n]).statistics
            if st('xmin').min>E or st('xmax').max<W or st('ymin').min>N or st('ymax').max<So: continue
            tb=pf.read_row_group(g,columns=cols+['bbox'])
            b=tb['bbox'];F=lambda n:pc.struct_field(b,n)
            m=pc.and_(pc.and_(pc.less(F('xmin'),E),pc.greater(F('xmax'),W)),pc.and_(pc.less(F('ymin'),N),pc.greater(F('ymax'),So)))
            tb=tb.filter(m)
            if flt: tb=tb.filter(flt(tb))
            out.append(tb)
        return out
    with ThreadPoolExecutor(8) as ex: r=[x for o in ex.map(one,files(t)) for x in o]
    return pa.concat_tables(r) if r else None
