"""Teach one small neural network a chain of pictures, and keep snapshots of what it knew along the way.
usage: python train.py <dir with targets.json> <L|P> <chain|logos-a|logos-b|try>
Net: 2 coords -> 20 fixed random waves (sin+cos = 40) -> 40 sin -> 40 sin -> 40 sin -> 8 colour scores. 5,248 learned numbers."""
import sys, json, time, os
for v in ('OPENBLAS_NUM_THREADS','MKL_NUM_THREADS','OMP_NUM_THREADS'): os.environ.setdefault(v,'2')
import numpy as np
D, A, JOB = sys.argv[1:4]; rng = np.random.default_rng(7)
raw = json.load(open(f'{D}/targets.json')); GW, GH = (640,400) if A=='L' else (320,640); SX, SY = (1.6,1.0) if A=='L' else (0.8,1.6)
T = {k[2:]: np.frombuffer(v.encode(),np.uint8)-48 for k,v in raw.items() if k[0]==A}
ys,xs = np.mgrid[0:GH,0:GW]; X = np.stack([((xs+.5)/GW*2-1)*SX, (1-(ys+.5)/GH*2)*SY],-1).reshape(-1,2).astype(np.float32)
H=40
B = (np.random.default_rng(3).normal(size=(20,2))*float(os.environ.get('SIG','7'))).astype(np.float32)
def init():
    r=np.random.default_rng(11); P=[]
    for a,b in ((H,H),(H,H),(H,H),(H,8)): P += [(r.normal(size=(a,b))*(1.6/np.sqrt(a))).astype(np.float32), (r.normal(size=b)*.5).astype(np.float32)]
    return P
def feat(x): p=x@B.T; return np.concatenate([np.sin(p),np.cos(p)],1)
F = feat(X)
def fwd(P,f):
    c=[f]; h=f
    for i in range(3): z=h@P[2*i]+P[2*i+1]; h=np.sin(z); c+=[z,h]
    return h@P[6]+P[7], c
def acc(P,t):
    i=np.random.default_rng(0).integers(0,len(t),20000); return float((fwd(P,F[i])[0].argmax(1)==t[i]).mean())
def train(P,t,steps,keep,lr=6e-3):
    P=[p.copy() for p in P]; M=[np.zeros_like(p) for p in P]; V=[np.zeros_like(p) for p in P]; out=[]
    g=t.reshape(GH,GW); e=np.zeros_like(g,bool); 
    for s in (1,2,3): e[:, s:]|=g[:, s:]!=g[:, :-s]; e[:, :-s]|=g[:, s:]!=g[:, :-s]; e[s:]|=g[s:]!=g[:-s]; e[:-s]|=g[s:]!=g[:-s]
    edge=np.flatnonzero(e.ravel()); losses=[]
    for n in range(1,steps+1):
        i=np.concatenate([rng.integers(0,len(t),1400), edge[rng.integers(0,len(edge),1000)]]); y=t[i]; o,c=fwd(P,F[i])
        q=np.exp(o-o.max(1,keepdims=True)); q/=q.sum(1,keepdims=True); losses.append(float(-np.log(q[np.arange(len(y)),y]+1e-9).mean()))
        d=q; d[np.arange(len(y)),y]-=1; d/=len(y); G=[None]*8; G[6]=c[6].T@d; G[7]=d.sum(0); d=d@P[6].T
        for k in (2,1,0): d=d*np.cos(c[1+2*k]); G[2*k]=c[2*k].T@d; G[2*k+1]=d.sum(0); d=d@P[2*k].T
        a=lr*min(1,n/40)*(.02+.98*.5*(1+np.cos(np.pi*n/steps)))
        for j in range(8):
            M[j]=.9*M[j]+.1*G[j]; V[j]=.99*V[j]+.01*G[j]**2; P[j]-=(a*(M[j]/(1-.9**n))/(np.sqrt(V[j]/(1-.99**n))+1e-8)).astype(np.float32)
        if n in keep: out.append((n,float(np.mean(losses[-20:])),[p.copy() for p in P]))
    return P,out
if __name__=='__main__':
    t0=time.time(); snaps=[]
    def put(name,n,loss,P): snaps.append((name,n,loss,np.concatenate([p.ravel() for p in P])))
    if JOB=='try':
        P,_=train(init(),T['hero'],int(sys.argv[4]),()); print(os.environ.get('SIG'),'hero',acc(P,T['hero']),time.time()-t0)
        P,_=train(P,T['crochet'],int(sys.argv[4]),()); print('crochet',acc(P,T['crochet']),time.time()-t0); sys.exit()
    KEEP=(4,12,30,70,150,330,800,3600)
    if JOB=='chain':
        P=init(); put('hero',0,2.08,P)
        for k in ('hero','crochet','soon1','soon2','soon3','logo-html','arabic','tamazight','french','english','blank'):
            P,o=train(P,T[k],3600,KEEP)
            for n,l,p in o: put(k,n,l,p)
            print(A,k,round(acc(P,T[k]),4),round(time.time()-t0),flush=True)
    else:
        ids=[k for k in T if k.startswith('logo-') and k!='logo-html']; ids=ids[:9] if JOB=='logos-a' else ids[9:]
        P0,_=train(init(),T['logo-html'],1500,())
        for k in ids:
            P,_=train(P0,T[k],3600,()); put(k,3600,0,P); print(A,k,round(acc(P,T[k]),4),round(time.time()-t0),flush=True)
    np.savez(f'{D}/{A}-{JOB}.npz',W=np.stack([s[3] for s in snaps]),meta=json.dumps([s[:3] for s in snaps]),B=B)
