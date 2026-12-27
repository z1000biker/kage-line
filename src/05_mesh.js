/* ---------- polygon builder ---------- */
class MB{
  constructor(){this.P=[];this.N=[];this.C=[];this.X=[];this.U=[];this.I=[];this.c=[200,200,200,255];this.m=[0,150,0,0];this.T=null}
  get n(){return this.P.length/3}
  col(h,a=255){this.c=[h>>16&255,h>>8&255,h&255,a];return this}
  shade(h,k,a=255){this.c=[clamp((h>>16&255)*k,0,255),clamp((h>>8&255)*k,0,255),clamp((h&255)*k,0,255),a];return this}
  mat(l,r=.6,m=0,w=0){this.m=[l,Math.round(r*255),Math.round(m*255),Math.round(w*255)];return this}
  v(p,n,uv){if(this.T){p=M.pt(this.T,p);n=V.norm(M.dir(this.T,n))}this.P.push(p[0],p[1],p[2]);this.N.push(n[0],n[1],n[2]);this.C.push(...this.c);this.X.push(...this.m);this.U.push(uv[0],uv[1]);return this.n-1}
  buv(p,n){const a=Math.abs(n[0]),b=Math.abs(n[1]),c=Math.abs(n[2]);return b>=a&&b>=c?[p[0],p[2]]:a>c?[p[2],p[1]]:[p[0],p[1]]}
  quad(a,b,c,d,uv,n){n=n||V.norm(V.cross(V.sub(b,a),V.sub(d,a)));const q=[a,b,c,d].map((p,i)=>this.v(p,n,uv?uv[i]:this.buv(p,n)));this.I.push(q[0],q[1],q[2],q[0],q[2],q[3]);return this}
  /* rounded-edge box: 24 verts, bevel strips blend the normals */
  box(x,y,z,w,h,d,b=0){const X=w/2,Y=h/2,Z=d/2;const F=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]],id={};
    if(b>0)b=Math.min(b,X*.9,Y*.9,Z*.9);
    F.forEach((n,f)=>{const ax=n[0]?0:n[1]?1:2,u=(ax+1)%3,v=(ax+2)%3,H=[X,Y,Z],s=n[ax];const pts=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>{const p=[0,0,0];p[ax]=s*H[ax];p[u]=i*(H[u]-b);p[v]=j*(H[v]-b);const q=[p[0]+x,p[1]+y,p[2]+z];const k=this.v(q,n,this.buv(q,n));const sg=[0,0,0];sg[ax]=s;sg[u]=i;sg[v]=j;id[f+':'+sg]=k;return k});
      if(s>0)this.I.push(pts[0],pts[1],pts[2],pts[0],pts[2],pts[3]);else this.I.push(pts[0],pts[2],pts[1],pts[0],pts[3],pts[2])});
    if(b>0){const fi=(a,s)=>a*2+(s>0?0:1);
      for(let a=0;a<3;a++){const u=(a+1)%3,v=(a+2)%3;for(const i of[-1,1])for(const j of[-1,1]){const g=(f,k)=>{const s=[0,0,0];s[a]=k;s[u]=i;s[v]=j;return id[f+':'+s]};const A=g(fi(u,i),-1),B=g(fi(u,i),1),C=g(fi(v,j),1),D=g(fi(v,j),-1);if(i*j>0)this.I.push(A,D,C,A,C,B);else this.I.push(A,C,D,A,B,C)}}
      for(const i of[-1,1])for(const j of[-1,1])for(const k of[-1,1]){const s=[i,j,k],A=id[fi(0,i)+':'+s],B=id[fi(1,j)+':'+s],C=id[fi(2,k)+':'+s];if(i*j*k>0)this.I.push(A,B,C);else this.I.push(A,C,B)}}
    return this}
  frame(d){const u=V.norm(V.cross(Math.abs(d[1])<.95?[0,1,0]:[1,0,0],d));return[u,V.cross(d,u)]}
  cyl(a,b,r0,r1=r0,sg=10,cap=true){const d=V.norm(V.sub(b,a)),L=V.len(V.sub(b,a)),[u,v]=this.frame(d),s=this.n;for(let i=0;i<=sg;i++){const t=i/sg*TAU,n=V.add(V.mul(u,Math.cos(t)),V.mul(v,Math.sin(t))),sl=(r0-r1)/L,nn=V.norm(V.add(n,V.mul(d,sl)));const U=i/sg*Math.max(r0,r1)*TAU;this.v(V.add(a,V.mul(n,r0)),nn,[U,0]);this.v(V.add(b,V.mul(n,r1)),nn,[U,L])}
    for(let i=0;i<sg;i++){const k=s+i*2;this.I.push(k,k+2,k+3,k,k+3,k+1)}
    if(cap)for(const[c,r,sn]of[[a,r0,-1],[b,r1,1]]){if(r<.004)continue;const o=this.n,n=V.mul(d,sn);this.v(c,n,[0,0]);for(let i=0;i<=sg;i++){const t=i/sg*TAU;this.v(V.add(c,V.add(V.mul(u,Math.cos(t)*r),V.mul(v,Math.sin(t)*r))),n,[Math.cos(t)*r,Math.sin(t)*r])}for(let i=0;i<sg;i++)sn>0?this.I.push(o,o+1+i,o+2+i):this.I.push(o,o+2+i,o+1+i)}
    return this}
  tube(pts,r,sg=8){const s=this.n;let L=0,u0=null;pts.forEach((p,k)=>{const d=V.norm(V.sub(pts[Math.min(k+1,pts.length-1)],pts[Math.max(k-1,0)]));let u=u0?V.norm(V.sub(u0,V.mul(d,V.dot(u0,d)))):this.frame(d)[0];u0=u;const v=V.cross(d,u);if(k)L+=V.len(V.sub(p,pts[k-1]));const R=typeof r==='function'?r(k/(pts.length-1)):r;for(let i=0;i<=sg;i++){const t=i/sg*TAU,n=V.add(V.mul(u,Math.cos(t)),V.mul(v,Math.sin(t)));this.v(V.add(p,V.mul(n,R)),n,[i/sg*R*TAU,L])}});
    for(let k=0;k<pts.length-1;k++)for(let i=0;i<sg;i++){const a=s+k*(sg+1)+i,b=a+sg+1;this.I.push(a,a+1,b+1,a,b+1,b)}return this}
  /* profile in xy swept along z; smooth above angle threshold */
  extZ(pr,z0,z1,closed=true,sm=.8){const n=pr.length,E=closed?n:n-1,en=[];for(let i=0;i<E;i++){const a=pr[i],b=pr[(i+1)%n];const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;en.push([dy/l,-dx/l,0,l])}let U=0;
    for(let i=0;i<E;i++){const a=pr[i],b=pr[(i+1)%n],e=en[i],p=en[(i-1+E)%E],q=en[(i+1)%E];const av=(x,y,ok)=>ok&&x[0]*y[0]+x[1]*y[1]>sm?V.norm([x[0]+y[0],x[1]+y[1],0]):[x[0],x[1],0];const na=av(e,p,closed||i>0),nb=av(e,q,closed||i<E-1);
      const A=this.v([a[0],a[1],z1],na,[z1,U]),B=this.v([a[0],a[1],z0],na,[z0,U]),C=this.v([b[0],b[1],z0],nb,[z0,U+e[3]]),D=this.v([b[0],b[1],z1],nb,[z1,U+e[3]]);U+=e[3];this.I.push(A,B,C,A,C,D)}return this}
  capZ(pr,z,s){let cx=0,cy=0;pr.forEach(p=>{cx+=p[0]/pr.length;cy+=p[1]/pr.length});const o=this.v([cx,cy,z],[0,0,s],[cx,cy]);pr.forEach(p=>this.v([p[0],p[1],z],[0,0,s],p));const n=pr.length;for(let i=0;i<n;i++){const a=o+1+i,b=o+1+(i+1)%n;s>0?this.I.push(o,a,b):this.I.push(o,b,a)}return this}
  lathe(pr,x,y,z,sg=14){const s=this.n,k=pr.length;let L=0;pr.forEach((p,j)=>{const a=pr[Math.max(0,j-1)],b=pr[Math.min(k-1,j+1)],nx=b[1]-a[1],ny=-(b[0]-a[0]),l=Math.hypot(nx,ny)||1;if(j)L+=Math.hypot(p[0]-pr[j-1][0],p[1]-pr[j-1][1]);for(let i=0;i<=sg;i++){const t=i/sg*TAU;this.v([x+Math.cos(t)*p[0],y+p[1],z+Math.sin(t)*p[0]],[nx/l*Math.cos(t),ny/l,nx/l*Math.sin(t)],[i/sg*TAU*Math.max(p[0],.1),L])}});
    for(let j=0;j<k-1;j++)for(let i=0;i<sg;i++){const a=s+j*(sg+1)+i,b=a+sg+1;this.I.push(a,b,b+1,a,b+1,a+1)}return this}
  sphere(x,y,z,r,sg=10,ry=r){const p=[];const h=Math.max(4,sg>>1);for(let i=0;i<=h;i++){const t=-PI/2+PI*i/h;p.push([Math.cos(t)*r+1e-5,Math.sin(t)*ry])}return this.lathe(p,x,y,z,sg)}
  beam(a,b,w,h,bv=0){const d=V.sub(b,a),L=V.len(d),yaw=Math.atan2(d[0],d[2]),pit=-Math.asin(d[1]/L),o=this.T,c=V.mul(V.add(a,b),.5);const t=M.trs(c[0],c[1],c[2],pit,yaw,0);this.T=o?M.mul(o,t):t;this.box(0,0,0,w,h,L,bv);this.T=o;return this}
  card(c,r,u,uvr,n){const[a,b,e,f]=uvr;const q=[V.sub(V.sub(c,r),u),V.sub(V.add(c,r),u),V.add(V.add(c,r),u),V.add(V.sub(c,r),u)],U=[[a,b],[e,b],[e,f],[a,f]];const k=q.map((p,i)=>this.v(p,n||V.norm(V.cross(r,u)),U[i]));this.I.push(k[0],k[1],k[2],k[0],k[2],k[3]);return this}
  sign(a,b,c,d,name){const s=SIGN[name];return this.quad(a,b,c,d,[[s[0],s[1]],[s[2],s[1]],[s[2],s[3]],[s[0],s[3]]])}
  add(o,t){const b=this.n;for(let i=0;i<o.P.length;i+=3){let p=[o.P[i],o.P[i+1],o.P[i+2]],n=[o.N[i],o.N[i+1],o.N[i+2]];if(t){p=M.pt(t,p);n=V.norm(M.dir(t,n))}this.P.push(...p);this.N.push(...n)}for(let i=0;i<o.C.length;i++){this.C.push(o.C[i]);this.X.push(o.X[i])}for(const u of o.U)this.U.push(u);for(const i of o.I)this.I.push(i+b);return this}
  build(){const n=this.n,b=new ArrayBuffer(n*32),f=new Float32Array(b),i8=new Int8Array(b),u8=new Uint8Array(b);let z0=1e9,z1=-1e9;for(let i=0;i<n;i++){const o=i*8,q=i*32;f[o]=this.P[i*3];f[o+1]=this.P[i*3+1];const z=f[o+2]=this.P[i*3+2];if(z<z0)z0=z;if(z>z1)z1=z;for(let k=0;k<3;k++)i8[q+12+k]=Math.round(clamp(this.N[i*3+k],-1,1)*127);for(let k=0;k<4;k++){u8[q+16+k]=this.C[i*4+k];u8[q+20+k]=this.X[i*4+k]}f[o+6]=this.U[i*2];f[o+7]=this.U[i*2+1]}
    const g=meshGPU(b,new Uint32Array(this.I));g.z0=z0;g.z1=z1;return g}
}
/* ---------- signed-distance sculpting ---------- */
const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25},smax=(a,b,k)=>-smin(-a,-b,k);
const cap3=(x,y,z,ax,ay,az,bx,by,bz,r0,r1)=>{const dx=bx-ax,dy=by-ay,dz=bz-az,px=x-ax,py=y-ay,pz=z-az;let t=(px*dx+py*dy+pz*dz)/(dx*dx+dy*dy+dz*dz);t=t<0?0:t>1?1:t;const a=px-dx*t,b=py-dy*t,c=pz-dz*t;return Math.sqrt(a*a+b*b+c*c)-(r0+(r1-r0)*t)};
const ell=(x,y,z,cx,cy,cz,rx,ry,rz)=>{x-=cx;y-=cy;z-=cz;const a=x/rx,b=y/ry,c=z/rz,k0=Math.sqrt(a*a+b*b+c*c),d=x/(rx*rx),e=y/(ry*ry),f=z/(rz*rz),k1=Math.sqrt(d*d+e*e+f*f);return k1<1e-6?-Math.min(rx,ry,rz):k0*(k0-1)/k1};
const rbox=(x,y,z,cx,cy,cz,hx,hy,hz,r)=>{const a=Math.abs(x-cx)-hx+r,b=Math.abs(y-cy)-hy+r,c=Math.abs(z-cz)-hz+r;const A=Math.max(a,0),B=Math.max(b,0),C=Math.max(c,0);return Math.sqrt(A*A+B*B+C*C)+Math.min(Math.max(a,b,c),0)-r};
const NTAB=(()=>{const r=RNG(77),a=new Float32Array(4096);for(let i=0;i<4096;i++)a[i]=r();return a})();
const n3=(x,y,z)=>{const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z);let u=x-X,v=y-Y,w=z-Z;u=u*u*(3-2*u);v=v*v*(3-2*v);w=w*w*(3-2*w);const H=(i,j,k)=>NTAB[((X+i&15)|(Y+j&15)<<4|(Z+k&15)<<8)];return lerp(lerp(lerp(H(0,0,0),H(1,0,0),u),lerp(H(0,1,0),H(1,1,0),u),v),lerp(lerp(H(0,0,1),H(1,0,1),u),lerp(H(0,1,1),H(1,1,1),u),v),w)};
const crease=(x,y,z)=>{const q=n3(x,y,z)*2-1;const r=1-Math.abs(q)*1.6;return r>0?r*r:0};
function surfaceNets(f,b,h){const nx=Math.ceil((b[3]-b[0])/h)+3,ny=Math.ceil((b[4]-b[1])/h)+3,nz=Math.ceil((b[5]-b[2])/h)+3,ox=b[0]-h,oy=b[1]-h,oz=b[2]-h,F=new Float32Array(nx*ny*nz),B=5,sy=nx,sz=nx*ny;
  for(let k=0;k<nz;k+=B)for(let j=0;j<ny;j+=B)for(let i=0;i<nx;i+=B){const c=f(ox+(i+2)*h,oy+(j+2)*h,oz+(k+2)*h),e=[Math.min(i+B,nx),Math.min(j+B,ny),Math.min(k+B,nz)];const skip=Math.abs(c)>h*B*1.35+.012;for(let c2=k;c2<e[2];c2++)for(let c1=j;c1<e[1];c1++)for(let c0=i;c0<e[0];c0++)F[c0+sy*c1+sz*c2]=skip?c:f(ox+c0*h,oy+c1*h,oz+c2*h)}
  const id=new Int32Array(nx*ny*nz).fill(-1),P=[],I=[];const co=[];for(let q=0;q<8;q++)co.push([q&1,q>>1&1,q>>2&1]);const ed=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];const v=new Float32Array(8);
  for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){const o=i+sy*j+sz*k;let m=0;for(let q=0;q<8;q++){v[q]=F[o+co[q][0]+sy*co[q][1]+sz*co[q][2]];if(v[q]<0)m|=1<<q}if(m===0||m===255)continue;let x=0,y=0,z=0,n=0;for(const[a,c]of ed){if((v[a]<0)===(v[c]<0))continue;const t=v[a]/(v[a]-v[c]);x+=co[a][0]+(co[c][0]-co[a][0])*t;y+=co[a][1]+(co[c][1]-co[a][1])*t;z+=co[a][2]+(co[c][2]-co[a][2])*t;n++}id[o]=P.length/3;P.push(ox+(i+x/n)*h,oy+(j+y/n)*h,oz+(k+z/n)*h)}
  for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const o=i+sy*j+sz*k,s=F[o]<0;const E=(a,b,c,d,fl)=>{a=id[a];b=id[b];c=id[c];d=id[d];if(a<0||b<0||c<0||d<0)return;fl?I.push(a,b,c,a,c,d):I.push(a,c,b,a,d,c)};
    if(s!==(F[o+1]<0))E(o-sy-sz,o-sz,o,o-sy,s);if(s!==(F[o+sy]<0))E(o-1-sz,o-1,o,o-sz,s);if(s!==(F[o+sz]<0))E(o-1-sy,o-sy,o,o-1,s)}
  const N=new Float32Array(P.length),e=h*.5;for(let i=0;i<P.length;i+=3){const x=P[i],y=P[i+1],z=P[i+2];let a=f(x+e,y,z)-f(x-e,y,z),c=f(x,y+e,z)-f(x,y-e,z),d=f(x,y,z+e)-f(x,y,z-e);const l=Math.hypot(a,c,d)||1;N[i]=a/l;N[i+1]=c/l;N[i+2]=d/l}
  return{P,N,I}}
