/* ---------- skeleton ---------- */
const BN={pel:0,spi:1,che:2,head:3,uaL:4,faL:5,haL:6,uaR:7,faR:8,haR:9,thL:10,shL:11,ftL:12,thR:13,shR:14,ftR:15};
const PARENT=[-1,0,1,2,2,4,5,2,7,8,0,10,11,0,13,14];
const OFF=[[0,.98,0],[0,.13,0],[0,.18,0],[0,.24,.0],[-.185,.165,.005],[0,-.285,0],[0,-.262,0],[.185,.165,.005],[0,-.285,0],[0,-.262,0],[-.098,-.03,0],[0,-.44,0],[0,-.42,0],[.098,-.03,0],[0,-.44,0],[0,-.42,0]];
const ARMA=46*DEG;
/* bind pose: arms lifted 46° so the sleeves mesh cleanly */
const BIND=[],IBIND=[];
{for(let i=0;i<16;i++){let rz=0;if(i===4)rz=-ARMA;if(i===7)rz=ARMA;const l=M.trs(OFF[i][0],OFF[i][1],OFF[i][2],0,0,rz);BIND[i]=i?M.mul(BIND[PARENT[i]],l):l}for(let i=0;i<16;i++)IBIND[i]=M.inv(BIND[i])}
const JP=BIND.map(b=>[b[12],b[13],b[14]]);const TIP=(b,l)=>M.pt(BIND[b],[0,-l,0]);
const SEG=[[JP[0],[0,1.08,0]],[JP[1],[0,1.24,0]],[JP[2],[0,1.5,0]],[[0,1.58,0],[0,1.74,0]],[JP[4],JP[5]],[JP[5],JP[6]],[JP[6],TIP(6,.16)],[JP[7],JP[8]],[JP[8],JP[9]],[JP[9],TIP(9,.16)],[JP[10],JP[11]],[JP[11],JP[12]],[JP[12],[JP[12][0],.03,-.17]],[JP[13],JP[14]],[JP[14],JP[15]],[JP[15],[JP[15][0],.03,-.17]]];
const segD=(p,s)=>{const d=V.sub(s[1],s[0]),q=V.sub(p,s[0]);const t=clamp(V.dot(q,d)/V.dot(d,d),0,1);return V.len(V.sub(q,V.mul(d,t)))};
/* pose: 16 euler triples (deg) + root [x,y,z,pitch,yaw,roll] */
const PL=54;const newPose=()=>new Float32Array(PL);
const lerpPose=(a,b,t,o)=>{for(let i=0;i<PL;i++)o[i]=a[i]+(b[i]-a[i])*t;return o};
class Rig{constructor(){this.w=Array.from({length:16},()=>new Float32Array(16));this.u=new Float32Array(192)}
  solve(P,model){const r=48,pivot=.98;const root=M.mul(model,M.mul(M.trs(P[r],P[r+1]+pivot,P[r+2],P[r+3]*DEG,P[r+4]*DEG,P[r+5]*DEG),M.tr(0,-pivot,0)));this.minY=9;
    for(let i=0;i<16;i++){const l=M.trs(OFF[i][0],OFF[i][1],OFF[i][2],P[i*3]*DEG,P[i*3+1]*DEG,P[i*3+2]*DEG);M.mul(i?this.w[PARENT[i]]:root,l,this.w[i]);const s=M.mul(this.w[i],IBIND[i]);for(let k=0;k<3;k++)for(let c=0;c<4;c++)this.u[i*12+k*4+c]=s[c*4+k]}
    return this}
  at(b,p){return M.pt(this.w[b],p)}}
/* ---------- skinned builder ---------- */
class SK{constructor(vox){this.vox=vox;this.v=[];this.I=[]}
  /* o:{f,b,h,col,mat:[layer,rough,metal,flutter],bones,colF} */
  part(o){const m=surfaceNets(o.f,o.b,(o.h||.009)*this.vox),base=this.v.length;const c0=o.col;
    for(let i=0;i<m.P.length;i+=3){const p=[m.P[i],m.P[i+1],m.P[i+2]],n=[m.N[i],m.N[i+1],m.N[i+2]];let c=[c0>>16&255,c0>>8&255,c0&255],mt=o.mat;if(o.colF){const r=o.colF(p,c,n);if(r.length===2){c=r[0];mt=r[1]}else c=r}
      const fl=o.flut?clamp(o.flut(p),0,1)*255:0;let ws=o.bones.map(b=>{const d=segD(p,SEG[b]);return[b,1/Math.pow(Math.max(d,.012),o.pw||4.5)]}).sort((a,b)=>b[1]-a[1]).slice(0,4);while(ws.length<4)ws.push([0,0]);const s=ws.reduce((a,b)=>a+b[1],0);this.v.push([p,n,c,[mt[0],mt[1]*255,mt[2]*255,fl],ws.map(w=>w[0]),ws.map(w=>w[1]/s*255)])}
    for(const i of m.I)this.I.push(i+base);return this}
  rigid(mb,bone,local=true){const base=this.v.length,B=BIND[bone];for(let i=0;i<mb.n;i++){let p=mb.P.slice(i*3,i*3+3),n=mb.N.slice(i*3,i*3+3);if(local){p=M.pt(B,p);n=M.dir(B,n)}this.v.push([p,n,mb.C.slice(i*4,i*4+3),mb.X.slice(i*4,i*4+3).concat(0),[bone,0,0,0],[255,0,0,0]])}for(const i of mb.I)this.I.push(i+base);return this}
  build(){const n=this.v.length,b=new ArrayBuffer(n*32),f=new Float32Array(b),i8=new Int8Array(b),u8=new Uint8Array(b);this.v.forEach((v,i)=>{const q=i*32;f.set(v[0],i*8);for(let k=0;k<3;k++)i8[q+12+k]=Math.round(clamp(v[1][k],-1,1)*127);for(let k=0;k<4;k++){u8[q+16+k]=k<3?clamp(v[2][k],0,255):255;u8[q+20+k]=v[3][k];u8[q+24+k]=v[4][k];u8[q+28+k]=Math.round(v[5][k])}});const g=meshGPU(b,new Uint32Array(this.I),true);g.verts=n;return g}}
/* limb-local coordinates: t along bone 0..1, radial offset */
const limb=(bone,len)=>{const I=IBIND[bone];return(x,y,z)=>[I[0]*x+I[4]*y+I[8]*z+I[12],-(I[1]*x+I[5]*y+I[9]*z+I[13])/len,I[2]*x+I[6]*y+I[10]*z+I[14]]};
const LU={L:limb(4,.285),R:limb(7,.285)},LF={L:limb(5,.262),R:limb(8,.262)},LH={L:limb(6,.16),R:limb(9,.16)},LT={L:limb(10,.44),R:limb(13,.44)},LS={L:limb(11,.42),R:limb(14,.42)};
const side=x=>x<0?'L':'R';const cs=(f,x,y,z)=>f[x<0?'L':'R'](x,y,z);
const DN='#';
/* shared anatomy pieces */
function hands(S,col,mat,grip){for(const s of['L','R']){const b=s==='L'?6:9,q=LH[s],J=JP[b],T=TIP(b,.2);
  S.part({h:.0065,col,mat,bones:[b,b-1],pw:6,b:[Math.min(J[0],T[0])-.07,Math.min(J[1],T[1])-.07,-.1,Math.max(J[0],T[0])+.07,Math.max(J[1],T[1])+.06,.09],
    f:(x,y,z)=>{const[a,t,c]=q(x,y,z),Y=-t*.16;let d=cap3(a,Y,c,0,.03,0,0,-.02,0,.033,.032);d=smin(d,rbox(a,Y,c,0,-.060,0,.021,.040,.042,.016),.03);const w=s==='L'?1:-1;
      for(let i=0;i<4;i++){const z0=-.033+i*.022,l=i===0||i===3?.9:1;d=smin(d,cap3(a,Y,c,0,-.095,z0,w*.020,-.128*l,z0,.0115,.011),.009);d=smin(d,cap3(a,Y,c,w*.020,-.128*l,z0,w*.052,-.108,z0,.011,.010),.006);d=smin(d,cap3(a,Y,c,w*.052,-.108,z0,w*.046,-.082,z0,.010,.009),.005)}
      return smin(d,cap3(a,Y,c,w*.008,-.045,-.038,w*.05,-.092,-.046,.014,.011),.012)}})}}
function feet(S,col,mat,sole,split){S.part({h:.0085,col,mat,bones:[11,12,14,15],pw:6,b:[-.23,0,-.24,.23,.2,.11],colF:(p,c)=>p[1]<.022?[sole>>16&255,sole>>8&255,sole&255]:c,
  f:(x,y,z)=>{const s=x<0?-1:1,X=x-s*.1;let d=cap3(X,y,z,0,.18,.005,0,.09,.012,.043,.047);d=smin(d,cap3(X,y,z,0,.052,.045,0,.050,-.06,.044,.046),.05);d=smin(d,ell(X,y,z,0,.042,-.115,.050,.036,.085),.04);if(split)d=smax(d,-cap3(X,y,z,-s*.016,.06,-.13,-s*.018,.03,-.24,.0045,.006),.008);d+=.0025*crease(x*30,y*42,z*30);return Math.max(d,.004-y)}})}
/* loose trousers gathered into the shins */
function trousers(S,col,mat,o){S.part({h:.0095,col,mat,bones:[0,1,10,11,13,14],b:[-.30,.36,-.2,.30,1.12,.2],flut:p=>p[1]<.62?.12:0,
  f:(x,y,z)=>{const s=x<0?-1:1;let d=ell(x,y,z,0,.98,.008,.168,.13,.125);const kn=sstep(.62,.46,y);const l=cap3(x,y,z,s*.098,.93,.004,s*.10,.50,.0,.103*o,.088*o);d=smin(d,l,.05);d=smin(d,ell(x,y,z,s*.10,.475,.004,.090*o,.075,.092*o),.05);
    const g=.011*crease(x*11+y*4,y*9-z*7,z*11)+.008*crease(x*19,y*24*(.4+kn)+z*10,z*17+3)*(.4+kn);return d-g+.004}})}
/* wound shin wraps, the winding is real geometry */
function shinWraps(S,col,mat){S.part({h:.0065,col,mat,bones:[10,11,12,13,14,15],b:[-.19,.12,-.09,.19,.47,.11],
  colF:(p,c)=>{const s=p[0]<0?-1:1,a=Math.atan2(p[2],p[0]-s*.1)/TAU*s;const q=(p[1]*26+a)%1;const k=.78+.3*sstep(0,.35,(q+1)%1);return c.map(v=>v*k)},
  f:(x,y,z)=>{const s=x<0?-1:1,X=x-s*.1,t=sat((y-.13)/.32);const r=lerp(.042,.060,sstep(0,.75,t))-.007*sstep(.8,1,t);const a=Math.atan2(z,X)/TAU*s;let q=y*26+a;q-=Math.floor(q);const d=Math.hypot(X,(z-.010*Math.sin(t*3))*.96)-r;return Math.max(d*.9-.0055*(1-q)*sstep(0,.12,q),y-.46,.125-y)}});
  for(const s of[-1,1])S.part({h:.006,col:0x7c1512,mat:[6,.6,0],bones:s<0?[11]:[14],b:[s*.1-.09,.40,-.09,s*.1+.09,.46,.09],f:(x,y,z)=>{const X=x-s*.1,r=Math.hypot(X,z)-.060;return Math.hypot(r,(y-.43)*.75)-.0095-.0015*Math.sin(Math.atan2(z,X)*30+y*400)}})}
function foldTorso(x,y,z,k=1){return k*(.010*crease(x*8+y*3,y*5,z*8)+.006*crease(x*17,y*13+x*6,z*17+5))}
/* ---------- the player: indigo shinobi ---------- */
function* buildNinja(vox){
  const S=new SK(vox),IND=0x34363c,BLK=0x12141b,CRM=0x8f1713,LIN=0x4b4a4e,A=JP;
  // jacket with short skirt and sleeves to the elbow
  S.part({h:.0085,col:IND,mat:[6,.82,0],bones:[0,1,2,3,4,7,10,13,5,8],b:[-.52,.76,-.22,.52,1.56,.22],flut:p=>sstep(.95,.78,p[1])*.8,
    f:(x,y,z)=>{const s=x<0?-1:1,ax=Math.abs(x);let d=ell(x,y,z,0,1.31,.004,.176,.21,.118);d=smin(d,ell(x,y,z,0,1.12,.0,.146,.17,.108),.07);d=smin(d,cap3(ax,y,z,.05,1.455,.006,.18,1.435,.006,.062,.074),.06);
      d=smin(d,ell(ax,y,z,.085,1.36,.075,.085,.105,.045),.05); // shoulder blades
      const E=A[7],F=A[8];let sl=cap3(ax,y,z,E[0]-.01,E[1],E[2],F[0]+.012,F[1]-.012,F[2],.071,.069);const[u,t,w]=LU.R(ax,y,z);sl-=.008*crease(t*13+u*5,u*13,w*12+(x<0?4:0))*sat(t*2)+.007*sstep(.75,1,t);d=smin(d,sl,.05);
      const h=sstep(1.02,.78,y),rx=.158+.060*h,rz=.122+.052*h;const an=Math.atan2(z,x);const fl=.010*h*Math.sin(an*11+n3(x*6,1,z*6)*5);const sk=Math.max((Math.hypot(x/rx,z/rz)-1)*Math.min(rx,rz)-fl,y-1.06,.775-y);d=smin(d,sk,.03);
      d-=foldTorso(x,y,z,1)*(1-.5*h);d=Math.max(d,-(Math.hypot(x*.95,z*1.05+.004)-.052+Math.max(0,1.50-y)*.8));return Math.max(d*.9,-(y-.73)*1+.03-(y>.8?1:0))},
    colF:(p,c)=>{ // contrast collar band crossing the chest
      const e=Math.abs(p[2]<0?(p[0]*1.0+(1.48-p[1])*.42-.045):9);return e<.018&&p[1]>1.06&&Math.abs(p[0])<.14?[40,16,20]:c}});
  yield;
  trousers(S,0x2b2c31,[6,.85,0],1);yield;shinWraps(S,LIN,[6,.8,0]);feet(S,0x15161c,[6,.8,0],0x0a0a0b,true);yield;
  // forearm cloth
  for(const s of['L','R']){const i=s==='L'?5:8,J=A[i],K=A[i+1],q=LF[s];const bb=[Math.min(J[0],K[0])-.08,Math.min(J[1],K[1])-.07,-.08,Math.max(J[0],K[0])+.08,Math.max(J[1],K[1])+.08,.08];
    S.part({h:.0065,col:0x14161e,mat:[6,.8,0],bones:[i-1,i,i+1],b:bb,f:(x,y,z)=>{const d=cap3(x,y,z,...J,...K,.050,.036);const[a,t,c]=q(x,y,z);return d-.005*crease(t*16+a*8,a*22,c*22)}});
    // splinted gauntlet
    S.part({h:.0055,col:0x1a1a1e,mat:[25,.3,.0],bones:[i],b:bb,f:(x,y,z)=>{const[a,t,c]=q(x,y,z);const r=Math.hypot(a,c),w=s==='L'?-1:1,an=Math.atan2(c,a*w),R=lerp(.0575,.0445,t);let d=Math.abs(r-R)-.0045;const k=an/.42,fr=Math.abs(k-Math.round(k));d=Math.max(d,Math.abs(an)-1.05,(.20-t)*.262,(t-.90)*.262);d=smax(d,.0035-fr*.42*R,.004);return d}});
    for(const t0 of[.30,.55,.80])S.part({h:.005,col:CRM,mat:[6,.6,0],bones:[i],b:bb,f:(x,y,z)=>{const[a,t,c]=q(x,y,z);const R=lerp(.0625,.0495,t);return Math.hypot(Math.hypot(a,c)-R,(t-t0)*.262)-.0048-.0012*Math.sin(Math.atan2(c,a)*22+t*160)}});yield}
  hands(S,0x17181d,[10,.62,0]);yield;
  // hood, cowl and mask
  S.part({h:.0065,col:0x2f3137,mat:[6,.84,0],bones:[2,3],pw:5,b:[-.17,1.38,-.17,.17,1.86,.18],
    f:(x,y,z)=>{let d=ell(x,y,z,0,1.695,.012,.094,.122,.114);d=smin(d,ell(x,y,z,0,1.625,-.028,.068,.078,.082),.045);d=smin(d,cap3(x,y,z,0,1.62,.012,0,1.50,.008,.070,.082),.05);
      const an=Math.atan2(z,x);for(let i=0;i<3;i++){const ry=1.468+i*.036+.010*Math.sin(an*2+i*2),rr=.112-i*.013;const e=Math.hypot(Math.hypot(x*.92,z)-rr,(y-ry)*.85)-.024;d=smin(d,e,.012)}
      d-=.006*crease(x*14+z*6,y*11+z*9,z*14)*sstep(1.80,1.60,y)+.004*crease(x*26,y*22+x*12,z*26);return smax(d,-ell(x,y,z,0,1.700,-.118,.066,.018,.045),.008)}});
  // brow skin and eyes behind the slit
  S.part({h:.006,col:0xb98563,mat:[10,.5,0],bones:[3],b:[-.09,1.65,-.12,.09,1.75,-.02],f:(x,y,z)=>ell(x,y,z,0,1.70,-.02,.075,.05,.074)});
  {const m=new MB();for(const s of[-1,1]){m.mat(25,.1).col(0xe9e2d8).sphere(s*.031,.72-.02,-.082,.0125,12);m.col(0x140a06).sphere(s*.031,.70,-.0905,.0062,8)}m.T=M.tr(0,1,0);const q=new MB();q.add(m,M.tr(0,1,0));S.rigid(q,3,false)}
  // headband cord and knot
  S.part({h:.0055,col:CRM,mat:[6,.55,0],bones:[3],b:[-.13,1.70,-.14,.13,1.80,.17],f:(x,y,z)=>{const e=ell(x,1.735+(y-1.735)*.35,z,0,1.695,.012,.0965,.1235,.1165);let d=Math.max(Math.abs(e)-.0055,Math.abs(y-1.748-z*.12)-.015);d-=.0012*Math.sin((y-z*.12)*900);d=smin(d,ell(x,y,z,0,1.762,.134,.022,.017,.016),.008);d=smin(d,ell(Math.abs(x),y,z,.030,1.764,.132,.021,.016,.009),.006);return d}});yield;
  // waist sash with knot
  S.part({h:.0065,col:0x5e1311,mat:[6,.62,0],bones:[0,1],b:[-.2,.95,-.17,.2,1.13,.21],f:(x,y,z)=>{const h=Math.hypot(x/.160,z/.126);let d=(h-1)*.126;d=Math.max(Math.abs(d)-.010,Math.abs(y-1.045)-.046);const f=y*110+Math.sin(x*22+z*12)*1.1;d-=.0032*Math.sin(f);d=smin(d,rbox(x,y,z,.0,1.045,.143,.042,.036,.018,.014),.01);d=smin(d,ell(Math.abs(x),y,z,.062,1.035,.144,.040,.028,.014),.01);return d*.9}});yield;
  // lamellar back and chest guard, laced
  S.part({h:.0058,col:0x15161b,mat:[25,.24,.0],bones:[1,2],b:[-.19,1.10,-.19,.19,1.47,.2],
    colF:(p,c)=>{const v=(p[1]-1.12)/.048,fy=v-Math.floor(v);const u=p[0]/.030,fx=Math.abs(u-Math.round(u));if(fy>.45&&fy<.80&&fx<.16)return[[124,20,16],[6,150/255,0]];
      if(p[2]>.05){const X=p[0],Y=p[1]-1.375;const r=Math.hypot(X,Y),r2=Math.hypot(X-.014,Y-.010);if(r<.040&&r2>.033)return[[196,150,72],[2,.3,.85]]}return c},
    f:(x,y,z)=>{let e=ell(x,y,z,0,1.31,.006,.206,.245,.157);e=smin(e,ell(x,y,z,0,1.13,.002,.176,.17,.140),.06);const v=(y-1.12)/.048,fy=v-Math.floor(v);let d=Math.abs(e)-.006;d-=.0055*(1-fy);const ax=Math.abs(x);const top=1.435-Math.max(0,ax-.06)*.75;return Math.max(d,y-top,1.122-y,ax-.152-(y>1.3?0:.01),-(Math.abs(z)-.035))*.9}});yield;
  // layered shoulder guards
  for(const s of['L','R']){const i=s==='L'?4:7,w=s==='L'?-1:1;for(let k=0;k<4;k++)S.part({h:.0058,col:k%2?0x17181d:0x1c1d23,mat:[25,.22,0],bones:[i],b:[Math.min(A[i][0],A[i+1][0])-.12,1.2,-.13,Math.max(A[i][0],A[i+1][0])+.12,1.58,.13],
      colF:(p,c)=>{const[a,t,q]=LU[s](...p);const f=q/.026;return Math.abs(f-Math.round(f))<.15&&t>.02+k*.15&&t<.12+k*.15?[[126,20,16],[6,.6,0]]:c},
      f:(x,y,z)=>{const[a,t,c]=LU[s](x,y,z);const X=a*w,r=Math.hypot(X+.012,c),R=.094+k*.0045,t0=-.02+k*.15;let d=Math.abs(r-R-(t-t0)*.03)-.0042;return Math.max(d,Math.abs(Math.atan2(c,X+.012))-1.02,(t0-t)*.285,(t-t0-.21)*.285)}});yield}
  // katana across the back
  {const m=new MB(),d=V.norm([.62,.80,.05]),o=[.02,1.30,.212],at=t=>V.add(o,V.add(V.mul(d,t),[0,0,-.05*t*t]));const pts=[];for(let i=0;i<=14;i++)pts.push(at(-.42+i*.052));
    m.mat(25,.13).col(0x5b0d0b);m.tube(pts,t=>.0195+.0012*Math.sin(t*9),12);m.mat(2,.28,.9).col(0xb48a45);m.cyl(at(-.435),at(-.405),.0215,.0215,12);m.cyl(at(.298),at(.312),.022,.022,12);
    m.cyl(at(.318),at(.326),.041,.041,20);m.col(0x8d6a34);m.cyl(at(.326),at(.342),.020,.018,12);
    m.mat(10,.75).col(0xd8cfbd);const g=[];for(let i=0;i<=10;i++)g.push(at(.342+i*.0245));m.tube(g,.0155,10);
    m.mat(6,.75).col(0x14151c);for(const ph of[0,PI]){const c=[];for(let i=0;i<=72;i++){const t=i/72,a=t*TAU*5.5*(ph?-1:1)+ph,[u,v]=m.frame(d);c.push(V.add(at(.345+t*.236),V.add(V.mul(u,Math.cos(a)*.0165),V.mul(v,Math.sin(a)*.0165))))}m.tube(c,.0052,5)}
    m.mat(2,.3,.9).col(0xb48a45);m.cyl(at(.584),at(.602),.0185,.016,12);
    m.mat(6,.7).col(0x8a1713);for(const t of[.10,.125,.15]){const[u,v]=m.frame(d),c=[];for(let i=0;i<=16;i++){const a=i/16*TAU;c.push(V.add(at(t),V.add(V.mul(u,Math.cos(a)*.0225),V.mul(v,Math.sin(a)*.0225))))}m.tube(c,.0055,6)}
    const c=[];for(let i=0;i<=20;i++){const t=i/20;c.push(V.add(V.lerp(at(.12),[-.13,1.12,.155],t),[0,-.05*Math.sin(t*PI),.012*Math.sin(t*PI)]))}m.tube(c,.0055,6);
    // chest strap
    m.mat(10,.6).col(0x2b1a10);const st=[];for(let i=0;i<=28;i++){const a=i/28*TAU,x=Math.cos(a)*.19,z=Math.sin(a)*.150;st.push([x*.98,1.30+x*1.15*.72,z+.004])}m.tube(st,.0085,6);S.rigid(m,2,false)}
  // pouches and kunai at the hip
  S.part({h:.007,col:0x2a1a11,mat:[10,.6,0],bones:[0,10,13],b:[-.27,.84,-.1,.27,1.03,.19],f:(x,y,z)=>{const q=(x*.8+z*.6),w=(z*.8-x*.6);let d=rbox(x,y,z,.135,.945,.120,.048,.050,.028,.014);d=smin(d,rbox(x,y,z,.135,.972,.131,.050,.026,.027,.010),.004);const e=rbox(x,y,z,-.118,.945,.130,.042,.044,.026,.013);return Math.min(d,e,rbox(x,y,z,-.118,.968,.140,.044,.024,.025,.010))}});
  {const m=new MB();for(let i=0;i<3;i++){const x=-.202-i*.004,z=.02+i*.032;m.mat(2,.35,.9).col(0x9a9a9e).cyl([x,.90,z],[x-.012,.80,z],.011,.001,4);m.cyl([x,.90,z],[x+.004,.965,z],.0062,.0062,6);m.sphere(x+.005,.975,z,.012,8)}S.rigid(m,10,false)}
  yield;const g=S.build();g.kind='ninja';return g}
/* ---------- Shaolin monk ---------- */
function* buildMonk(vox){
  const S=new SK(vox),SAF=0xb8651c,RUS=0x7e2c10,SKN=0xb67c55,A=JP;
  S.part({h:.0062,col:SKN,mat:[10,.62,0],bones:[2,3],pw:5,b:[-.12,1.43,-.15,.12,1.85,.14],
    colF:(p,c)=>{const[x,y,z]=p,ax=Math.abs(x);let k=1;if(z<-.05){if(Math.abs(y-1.6225)<.0034&&ax<.019)return[142,82,64];if(y>1.722&&y<1.736&&ax>.014&&ax<.050&&z<-.07)return[42,28,20]}if(y>1.75||(z>.0&&y>1.66))k=.80+.05*Math.sin(x*900)*Math.sin(z*900);if(y>1.785&&z<-.02&&z>-.075){const f=ax/.016;if(Math.abs(f-Math.round(f))<.22&&ax<.022&&Math.abs(((z+.05)/.018)-Math.round((z+.05)/.018))<.22)return[222,190,160]}return[c[0]*k,c[1]*k,c[2]*k]},
    f:(x,y,z)=>{const ax=Math.abs(x);let d=ell(x,y,z,0,1.715,.008,.079,.099,.097);d=smin(d,ell(x,y,z,0,1.645,-.030,.058,.068,.064),.04);d=smin(d,ell(x,y,z,0,1.603,-.066,.024,.020,.022),.03);d=smin(d,cap3(x,y,z,0,1.63,.022,0,1.47,.018,.052,.064),.03);
      d=smin(d,cap3(ax,y,z,.012,1.727,-.083,.046,1.728,-.070,.011,.009),.016);d=smax(d,-ell(ax,y,z,.031,1.706,-.098,.020,.012,.020),.016);d=smin(d,ell(ax,y,z,.044,1.672,-.066,.020,.016,.018),.018);
      d=smin(d,cap3(x,y,z,0,1.712,-.087,0,1.664,-.106,.007,.012),.010);d=smin(d,ell(ax,y,z,.012,1.660,-.094,.009,.007,.010),.006);d=smin(d,ell(x,y,z,0,1.6275,-.0895,.022,.0052,.0062),.012);d=smin(d,ell(x,y,z,0,1.6175,-.088,.017,.0055,.0062),.012);
      let e=ell(ax,y,z,.084,1.690,.012,.010,.032,.020);e=smax(e,-ell(ax,y,z,.096,1.694,.006,.010,.018,.011),.006);d=smin(d,e,.008);d=smin(d,cap3(ax,y,z,.045,1.585,.0,.02,1.47,-.045,.011,.012),.02);return d}});
  {const q=new MB();for(const s of[-1,1]){q.mat(25,.08).col(0xe6dccf).sphere(s*.031,1.706,-.0745,.0125,10);q.col(0x120805).sphere(s*.031,1.7055,-.0822,.0070,8);q.mat(10,.6).col(0x9c6547);q.sphere(s*.031,1.7128,-.0755,.0140,10,.0088);q.sphere(s*.031,1.6975,-.0748,.0136,10,.0060)}S.rigid(q,3,false)}yield;
  // robe, right shoulder wrapped, deep hanging folds
  S.part({h:.0092,col:SAF,mat:[6,.8,0],bones:[0,1,2,4,7,10,13,11,14,5,8],pw:4,b:[-.56,.50,-.27,.56,1.56,.27],flut:p=>sstep(.95,.52,p[1]),
    f:(x,y,z)=>{const ax=Math.abs(x);let d=ell(x,y,z,0,1.31,.004,.186,.21,.126);d=smin(d,ell(x,y,z,0,1.10,-.006,.162,.18,.124),.07);d=smin(d,cap3(ax,y,z,.05,1.455,.006,.18,1.435,.006,.064,.076),.06);const E=A[7],F=A[8];const[u,t,w]=LU.R(ax,y,z);let sl=cap3(ax,y,z,...E,F[0]+.05,F[1]-.05,F[2],.074,.088);sl-=.010*crease(t*10+u*5,u*12,w*11+(x<0?4:0));sl=Math.max(sl,-(cap3(ax,y,z,F[0]-.02,F[1]+.02,F[2],F[0]+.09,F[1]-.09,F[2],.05,.080)));d=smin(d,sl,.05);
      const h=sstep(1.05,.52,y),rx=.165+.085*h,rz=.132+.078*h,an=Math.atan2(z,x),fl=(.004+.017*h)*Math.sin(an*9+n3(x*5,y*1.2,z*5)*6);const sk=Math.max((Math.hypot(x/rx,z/rz)-1)*Math.min(rx,rz)-fl,y-1.06,.52-y);d=smin(d,sk,.03);d-=foldTorso(x,y,z,1.25)*(1-.6*h);d=Math.max(d,-(Math.hypot(x*.9,z+.012)-.062+Math.max(0,1.49-y)*.75));const inn=Math.max((Math.hypot(x/(rx-.014),z/(rz-.014))-1)*Math.min(rx,rz),y-.80);return Math.max(d*.85,-inn*.85)},
    colF:(p,c)=>{const e=p[2]<0?Math.abs(-p[0]+(1.48-p[1])*.42-.045):9;return e<.020&&p[1]>1.05&&Math.abs(p[0])<.15?[126,44,16]:p[1]<.545?[150,72,20]:c}});yield;
  // kasaya drape over the left shoulder with patch seams
  S.part({h:.0082,col:RUS,mat:[6,.78,0],bones:[0,1,2,10,13],b:[-.27,.66,-.25,.27,1.56,.25],flut:p=>sstep(.95,.66,p[1])*.8,
    colF:(p,c)=>{const u=(p[0]*.72+p[1]*.72)*9,v=(p[1]*.72-p[0]*.72+p[2]*.3)*6;return Math.abs(u-Math.round(u))<.045||Math.abs(v-Math.round(v))<.03?[178,110,40]:c},
    f:(x,y,z)=>{const h=sstep(1.05,.62,y);let e=ell(x,y,z,0,1.31,.004,.204,.235,.146);e=smin(e,ell(x,y,z,0,1.12,-.004,.182,.20,.142),.07);e=smin(e,cap3(x,y,z,-.05,1.46,.006,-.165,1.445,.006,.076,.090),.05);const rx=.182+.080*h,rz=.150+.072*h,an=Math.atan2(z,x);e=smin(e,Math.max((Math.hypot(x/rx,z/rz)-1)*Math.min(rx,rz)-(.003+.012*h)*Math.sin(an*8+2),y-1.05),.03);let d=Math.abs(e)-.007;d-=.010*crease((x+y)*7,(y-x)*2.5,z*7)+.004*crease((x+y)*18,(y-x)*6,z*14);const cut=(x*.80+y*.60)-(.90+(z>0?.015:0)),low=.70+.22*sat((x+.2)*2.4)-y;return Math.max(d,cut,low,-(Math.hypot(x+.01,z)-.066+Math.max(0,1.5-y)*.8))*.85}});yield;
  trousers(S,0xa85c18,[6,.82,0],1.02);shinWraps(S,0xcfc4ae,[6,.8,0]);feet(S,0x1c1917,[6,.7,0],0xb9ae99,false);yield;
  for(const s of['L','R']){const i=s==='L'?5:8,J=A[i],K=A[i+1],q=LF[s];const bb=[Math.min(J[0],K[0])-.07,Math.min(J[1],K[1])-.07,-.08,Math.max(J[0],K[0])+.07,Math.max(J[1],K[1])+.07,.08];S.part({h:.0068,col:SKN,mat:[10,.42,0],bones:[i-1,i,i+1],b:bb,f:(x,y,z)=>{const[a,t]=q(x,y,z);return cap3(x,y,z,...J,...K,.043,.029)-.006*Math.sin(sat(t*1.6)*PI)}});
    const m=new MB();m.mat(2,.35,.85).col(0x6d5f4e);for(let k=0;k<4;k++)m.lathe([[.040,-.004],[.047,-.004],[.047,.004],[.040,.004]],0,-.12-k*.024,0,18);S.rigid(m,i)}
  hands(S,SKN,[10,.45,0]);yield;
  S.part({h:.007,col:0x4c1a0c,mat:[6,.6,0],bones:[0,1],b:[-.23,.97,-.19,.23,1.10,.2],f:(x,y,z)=>{const d=(Math.hypot(x/.196,z/.158)-1)*.155;return Math.max(Math.abs(d)-.011,Math.abs(y-1.035)-.036)-.003*Math.sin(y*120+x*20)}});
  {const m=new MB();m.mat(25,.22).col(0x3a1a0c);for(let i=0;i<34;i++){const a=i/34*TAU,f=Math.cos(a);const x=Math.sin(a)*.118,y=1.375-.150*f*(f>0?1.05:.62),z=f>0?-.150+.035*(1-f):.105+.03*f;m.sphere(x*1.08,y,lerp(z<0?z-.034:z+.05,-.03,Math.pow(Math.abs(Math.sin(a)),6)),i===0?.026:.0185,10)}S.rigid(m,2,false)}
  {const m=new MB();m.mat(3,.42).col(0x8a5a2e);m.cyl([.0,-.095,-1.0],[.0,-.095,.92],.0155,.0165,10);m.mat(2,.3,.9).col(0xb59a62);m.cyl([0,-.095,-1.02],[0,-.095,-.86],.0195,.0195,12);m.cyl([0,-.095,.80],[0,-.095,.94],.0195,.0195,12);m.mat(6,.7).col(0x7c1512);m.cyl([0,-.095,-.18],[0,-.095,.18],.0185,.0185,10);S.rigid(m,9)}
  const g=S.build();g.kind='monk';return g}
/* ---------- rival shinobi: ash cloth, iron mask, straw hat ---------- */
function* buildRival(vox,hat){
  const S=new SK(vox),ASH=0x6d6a66,A=JP;
  S.part({h:.0092,col:ASH,mat:[6,.84,0],bones:[0,1,2,3,4,7,10,13,5,8],b:[-.54,.66,-.24,.54,1.56,.24],flut:p=>sstep(.98,.68,p[1]),
    f:(x,y,z)=>{const ax=Math.abs(x);let d=ell(x,y,z,0,1.31,.004,.178,.21,.120);d=smin(d,ell(x,y,z,0,1.12,0,.148,.17,.110),.07);d=smin(d,cap3(ax,y,z,.05,1.455,.006,.18,1.435,.006,.064,.076),.06);const[u,t,w]=LU.R(ax,y,z),E=A[7],F=A[8];let sl=cap3(ax,y,z,...E,F[0]+.02,F[1]-.02,F[2],.074,.078);sl-=.009*crease(t*12+u*5,u*12,w*12+(x<0?4:0));d=smin(d,sl,.05);const h=sstep(1.03,.68,y),rx=.158+.075*h,rz=.122+.070*h,an=Math.atan2(z,x);const sk=Math.max((Math.hypot(x/rx,z/rz)-1)*Math.min(rx,rz)-.012*h*Math.sin(an*10+n3(x*6,1,z*6)*5),y-1.05,.685-y);d=smin(d,sk,.03);d-=foldTorso(x,y,z,1.1)*(1-.5*h);d=Math.max(d,-(Math.hypot(x*.95,z+.004)-.052+Math.max(0,1.5-y)*.8));const inn=Math.max((Math.hypot(x/(rx-.014),z/(rz-.014))-1)*Math.min(rx,rz),y-.86);return Math.max(d*.88,-inn*.85)},
    colF:(p,c)=>{const e=p[2]<0?Math.abs(p[0]+(1.48-p[1])*.42-.045):9;return e<.02&&p[1]>1.05&&Math.abs(p[0])<.15?[34,30,34]:p[1]<.72?[60,42,72]:c}});yield;
  trousers(S,0x2c2a30,[6,.85,0],1.0);shinWraps(S,0x8a8172,[6,.8,0]);feet(S,0x1a191c,[6,.8,0],0x0a0a0b,true);yield;
  S.part({h:.0072,col:0x39353c,mat:[6,.84,0],bones:[2,3],pw:5,b:[-.17,1.38,-.16,.17,1.86,.18],f:(x,y,z)=>{let d=ell(x,y,z,0,1.695,.012,.094,.120,.112);d=smin(d,ell(x,y,z,0,1.63,-.02,.070,.080,.076),.045);d=smin(d,cap3(x,y,z,0,1.62,.012,0,1.49,.008,.070,.086),.05);const an=Math.atan2(z,x);for(let i=0;i<3;i++){const e=Math.hypot(Math.hypot(x*.92,z)-.114+i*.012,(y-1.468-i*.036-.01*Math.sin(an*2+i))*.85)-.024;d=smin(d,e,.012)}d-=.006*crease(x*14,y*11+z*9,z*14);return smax(d,-ell(x,y,z,0,1.690,-.115,.070,.032,.045),.008)}});
  S.part({h:.007,col:0xa87453,mat:[10,.5,0],bones:[3],b:[-.09,1.63,-.12,.09,1.76,-.02],f:(x,y,z)=>ell(x,y,z,0,1.695,-.02,.074,.055,.073)});
  // iron half-mask: fluted cheeks, vented mouth
  S.part({h:.0056,col:0x47444a,mat:[2,.34,.9],bones:[3],b:[-.1,1.54,-.16,.1,1.71,-.01],f:(x,y,z)=>{const ax=Math.abs(x);let e=ell(x,y,z,0,1.635,-.030,.078,.082,.092);e=smin(e,cap3(x,y,z,0,1.685,-.112,0,1.655,-.130,.007,.013),.014);let d=Math.abs(e)-.005;d-=.004*Math.max(0,Math.sin((y+ax*.55)*190))*sat(ax*30-.8);d=Math.max(d,y-(1.690+(ax<.02?.01:-.018*sat((ax-.03)*20)+ax*.25)),1.565-y+ax*.1,z+.018);const sl=Math.abs(((x/.014)%1+1)%1-.5)*.014;return smax(d,-Math.max(Math.abs(y-1.613)-.010,sl-.003,ax-.030),.002)}});
  {const q=new MB();for(const s of[-1,1]){q.mat(25,.08).col(0xe6dccf).sphere(s*.031,1.700,-.081,.0125,10);q.col(0x120805).sphere(s*.031,1.700,-.0895,.0062,8)}S.rigid(q,3,false)}yield;
  for(const s of['L','R']){const i=s==='L'?5:8,J=A[i],K=A[i+1],q=LF[s];const bb=[Math.min(J[0],K[0])-.07,Math.min(J[1],K[1])-.07,-.08,Math.max(J[0],K[0])+.07,Math.max(J[1],K[1])+.07,.08];S.part({h:.0068,col:0x8a8172,mat:[6,.8,0],bones:[i-1,i,i+1],b:bb,f:(x,y,z)=>{const[a,t,c]=q(x,y,z);let k=t*11+Math.atan2(c,a)/TAU;k-=Math.floor(k);return cap3(x,y,z,...J,...K,.048,.036)-.0045*(1-k)}});
    S.part({h:.006,col:0x4b474c,mat:[2,.32,.9],bones:[i],b:bb,f:(x,y,z)=>{const[a,t,c]=q(x,y,z),w=s==='L'?-1:1,r=Math.hypot(a,c),an=Math.atan2(c,a*w);return Math.max(Math.abs(r-lerp(.062,.049,t))-.004,Math.abs(an)-.8,(.15-t)*.26,(t-.92)*.26)}})}
  hands(S,0x262428,[10,.6,0]);yield;
  S.part({h:.007,col:0x3b2549,mat:[6,.62,0],bones:[0,1],b:[-.2,.95,-.17,.2,1.13,.21],f:(x,y,z)=>{let d=(Math.hypot(x/.160,z/.126)-1)*.126;d=Math.max(Math.abs(d)-.010,Math.abs(y-1.04)-.040)-.003*Math.sin(y*110+x*20);return smin(d,ell(x,y,z,.0,1.04,.145,.05,.03,.02),.01)*.9}});
  for(const s of['L','R']){const i=s==='L'?4:7,w=s==='L'?-1:1;for(let k=0;k<3;k++)S.part({h:.0068,col:0x4a464c,mat:[2,.36,.85],bones:[i],b:[Math.min(A[i][0],A[i+1][0])-.12,1.2,-.13,Math.max(A[i][0],A[i+1][0])+.12,1.58,.13],f:(x,y,z)=>{const[a,t,c]=LU[s](x,y,z),X=a*w,t0=-.02+k*.17;return Math.max(Math.abs(Math.hypot(X+.012,c)-.098-k*.005-(t-t0)*.03)-.0045,Math.abs(Math.atan2(c,X+.012))-.95,(t0-t)*.285,(t-t0-.23)*.285)}})}yield;
  if(hat){const m=new MB();m.mat(3,.7).col(0xb08a4e);const pr=[],n=9;for(let i=0;i<=n;i++){const t=i/n;pr.push([.335*(1-t)+.002,.165*Math.pow(t,.9)+.0035*Math.sin(i*PI)])}m.lathe(pr,0,1.755,.01,36);m.lathe(pr.map(p=>[p[0],p[1]-.007]).reverse(),0,1.755,.01,36);m.col(0x6b4a22);const rim=[];for(let i=0;i<=36;i++)rim.push([Math.cos(i/36*TAU)*.335,1.754,.01+Math.sin(i/36*TAU)*.335]);m.tube(rim,.007,6);for(const r of[.12,.22]){const c=[];for(let i=0;i<=30;i++){const a=i/30*TAU;c.push([Math.cos(a)*r,1.758+.165*Math.pow(1-r/.335,.9),.01+Math.sin(a)*r])}m.tube(c,.0035,5)}S.rigid(m,3,false)}
  // drawn blade in the right hand
  {const m=new MB();m.mat(6,.7).col(0x3b2549).cyl([0,-.09,.13],[0,-.09,-.12],.0155,.0155,10);m.mat(2,.3,.9).col(0x8d6a34).cyl([0,-.09,-.12],[0,-.09,-.128],.038,.038,18);m.mat(2,.1,1).col(0xe4e6ea);let pv=null;for(let i=0;i<=12;i++){const t=i/12,z=-.128-t*.70,y=-.09+.045*t*t,w=t>.94?.006:.0150;const q=[[0,y+w,z],[.0032,y+w*.2,z],[0,y-w,z],[-.0032,y+w*.2,z]];if(pv)for(let k=0;k<4;k++)m.quad(pv[k],pv[(k+1)%4],q[(k+1)%4],q[k]);pv=q}S.rigid(m,9)}
  const g=S.build();g.kind='rival';return g}

/* ---------- animation ---------- */
const kf=(K,t)=>{t-=Math.floor(t);const n=K.length;let i=0;while(i<n-1&&K[i+1][0]<=t)i++;const a=K[i],b=i<n-1?K[i+1]:[K[0][0]+1,K[0][1]],p=i>0?K[i-1]:[K[n-1][0]-1,K[n-1][1]],q=i<n-2?K[i+2]:[K[(i+2)%n][0]+1,K[(i+2)%n][1]];const u=(t-a[0])/(b[0]-a[0]),d=b[0]-a[0],m0=(b[1]-p[1])/(b[0]-p[0])*d,m1=(q[1]-a[1])/(q[0]-a[0])*d,u2=u*u,u3=u2*u;return(2*u3-3*u2+1)*a[1]+(u3-2*u2+u)*m0+(-2*u3+3*u2)*b[1]+(u3-u2)*m1};
const HIP=[[0,34],[.12,12],[.30,-26],[.42,-20],[.58,26],[.74,66],[.88,56]],KNEE=[[0,18],[.12,38],[.28,14],[.42,68],[.56,118],[.72,98],[.88,34]],ANK=[[0,4],[.14,16],[.30,-30],[.45,-22],[.7,4],[.9,10]];
const J=(p,b,x,y,z)=>{p[b*3]=x;p[b*3+1]=y;p[b*3+2]=z};
function poseRun(p,ph,o={}){const st=o.st||1,L=ph+.5,s=Math.sin(ph*TAU+.5),leg=(th,sh,ft,f,m)=>{const h=kf(HIP,f)*st,k=kf(KNEE,f)*st;J(p,th,h+(o.lean||14)*.55,m*2,m*3);J(p,sh,-k,0,0);J(p,ft,kf(ANK,f)*st-4,0,0)};
  leg(10,11,12,L,-1);leg(13,14,15,ph,1);J(p,0,-(o.lean||14)*.45,-9*s*st,-3*Math.cos(ph*TAU));J(p,1,-(o.lean||14)*.4,8*s,2*Math.cos(ph*TAU));J(p,2,-(o.lean||14)*.35,11*s*st,0);J(p,3,(o.lean||14)*.85,-9*s,0);
  const arm=(ua,fa,ha,v,m)=>{J(p,ua,v*46*st-6,m*10,m*(13+6*Math.abs(v)));J(p,fa,86+v*24,0,0);J(p,ha,6,0,0)};arm(4,5,6,s,-1);arm(7,8,9,-s,1);
  p[48]=0;p[49]=.035*Math.cos(ph*TAU*2+.6)-.045;p[50]=0;p[51]=0;p[52]=0;p[53]=0;return p}
function poseJump(p,t,flip){ // t 0..1 through the air
  const tuck=Math.sin(sat((t-.05)/.8)*PI),k=flip?1:.62;J(p,0,-10,0,0);J(p,1,-14*tuck*k-6,0,0);J(p,2,-16*tuck*k,0,0);J(p,3,-12*tuck+8,0,0);
  J(p,10,lerp(28,flip?104:92,tuck),-4,-6);J(p,11,lerp(-40,flip?-128:-104,tuck),0,0);J(p,12,-24,0,0);J(p,13,lerp(-18,flip?100:38,tuck),4,6);J(p,14,lerp(-50,flip?-124:-96,tuck),0,0);J(p,15,-28,0,0);
  if(flip){J(p,4,lerp(120,62,tuck),0,-22);J(p,5,lerp(30,78,tuck),0,0);J(p,7,lerp(120,62,tuck),0,22);J(p,8,lerp(30,78,tuck),0,0)}else{J(p,4,lerp(70,28,t),0,lerp(-36,-78,tuck));J(p,5,46,0,0);J(p,7,lerp(-40,-62,tuck),0,38);J(p,8,40,0,0)}J(p,6,0,0,0);J(p,9,0,0,0);
  p[48]=p[50]=p[52]=0;p[49]=0;p[51]=flip?-360*sstep(.04,.86,t):-6;p[53]=flip?0:Math.sin(t*PI)*-7;return p}
function poseFall(p,t){J(p,0,-6,0,0);J(p,1,-8,0,0);J(p,2,-6,0,0);J(p,3,6,0,0);const w=Math.sin(t*9)*6;J(p,10,42+w,0,-8);J(p,11,-62,0,0);J(p,12,-20,0,0);J(p,13,6-w,0,8);J(p,14,-46,0,0);J(p,15,-28,0,0);J(p,4,24,0,-86+w);J(p,5,34,0,0);J(p,7,24,0,86+w);J(p,8,34,0,0);J(p,6,0,0,0);J(p,9,0,0,0);for(let i=48;i<54;i++)p[i]=0;return p}
function poseSlide(p,t){J(p,0,40,14,0);J(p,1,-8,-6,4);J(p,2,-16,-12,2);J(p,3,-14,6,0);J(p,10,42,0,-8);J(p,11,-10,0,0);J(p,12,-6,0,0);J(p,13,62,24,38);J(p,14,-118,0,0);J(p,15,-26,0,0);J(p,7,-58,0,40);J(p,8,22,0,0);J(p,9,-30,0,0);J(p,4,52,0,-40);J(p,5,58,0,0);J(p,6,0,0,0);p[48]=0;p[49]=-.70+.012*Math.sin(t*40);p[50]=.1;p[51]=0;p[52]=6;p[53]=-6;return p}
function poseDown(p,t){const a=sstep(0,.55,t),b=sstep(.35,1,t);J(p,0,lerp(0,20,a),0,8*a);J(p,1,lerp(0,24,a)-20*b,0,0);J(p,2,lerp(-10,26,a)-22*b,10*a,0);J(p,3,lerp(-20,-34,a)+20*b,14*b,0);J(p,10,lerp(20,70,a)-46*b,0,-14);J(p,11,-30-30*a+20*b,0,0);J(p,12,-20,0,0);J(p,13,lerp(40,48,a)-18*b,0,18);J(p,14,-70+20*b,0,0);J(p,15,-20,0,0);J(p,4,lerp(60,110,a)-60*b,0,-60-20*b);J(p,5,30,0,0);J(p,7,lerp(60,130,a)-70*b,0,60+26*b);J(p,8,40-10*b,0,0);J(p,6,0,0,0);J(p,9,0,0,0);
  p[48]=0;p[49]=.38*Math.sin(sat(t/.5)*PI)-.80*sstep(.28,.62,t);p[50]=0;p[51]=88*sstep(.0,.55,t);p[52]=0;p[53]=0;return p}
function poseMonkSpin(p,t){const w=Math.sin(t*2.2)*4;J(p,0,0,18,0);J(p,1,-4,-8,0);J(p,2,-2,-10+w,0);J(p,3,4,4,0);J(p,10,38,0,-14);J(p,11,-46,0,0);J(p,12,8,0,0);J(p,13,-22,10,16);J(p,14,-26,0,0);J(p,15,34,0,0);J(p,7,158,0,10);J(p,8,22,0,0);J(p,9,0,0,0);p[9*3+1]=t*760%360;J(p,4,70,0,-26);J(p,5,56,0,0);J(p,6,40,0,0);for(let i=48;i<54;i++)p[i]=0;p[49]=-.10;return p}
function poseMonkRun(p,ph){poseRun(p,ph,{lean:12,st:.85});J(p,7,28,0,30);J(p,8,64,0,0);J(p,9,-52,0,0);return p}
function poseRivalRun(p,ph){poseRun(p,ph,{lean:22,st:1});J(p,7,-46,0,34);J(p,8,18,0,0);J(p,9,-20,0,0);return p}
function poseLeap(p,t){J(p,0,-18,10,0);J(p,1,-12,10,0);J(p,2,-10+22*sstep(.2,.7,t),14,0);J(p,3,10,-14,0);J(p,10,72,0,-10);J(p,11,-84,0,0);J(p,12,-20,0,0);J(p,13,-34,0,12);J(p,14,-54,0,0);J(p,15,-34,0,0);const s=sstep(.35,.75,t);J(p,7,lerp(186,70,s),0,-8);J(p,8,lerp(52,12,s),0,0);J(p,9,-16,0,0);J(p,4,lerp(178,66,s),0,8);J(p,5,lerp(58,24,s),0,0);J(p,6,0,0,0);for(let i=48;i<54;i++)p[i]=0;p[51]=-10;return p}
/* ribbons: verlet cloth strips */
class Ribbon{constructor(n,len,w,col,seed){this.n=n;this.l=len/n;this.w=w;this.p=[];this.o=[];this.s=seed;for(let i=0;i<=n;i++){this.p.push([0,0,i*this.l]);this.o.push([0,0,i*this.l])}
    const b=new MB();b.mat(6,.7).col(col);for(let i=0;i<=n;i++)for(let k=0;k<2;k++)b.v([0,0,0],[0,1,0],[0,0]);for(let i=0;i<n;i++){const a=i*2;b.I.push(a,a+1,a+3,a,a+3,a+2)}b.X=b.X.map((v,i)=>i%4===3?0:v);
    this.mesh=b.build();this.buf=new ArrayBuffer((n+1)*64);this.f=new Float32Array(this.buf);this.i8=new Int8Array(this.buf);this.u8=new Uint8Array(this.buf);for(let i=0;i<(n+1)*2;i++){const q=i*32;this.u8[q+16]=col>>16&255;this.u8[q+17]=col>>8&255;this.u8[q+18]=col&255;this.u8[q+19]=255;this.u8[q+20]=6;this.u8[q+21]=170;this.f[i*8+6]=(i&1)*w*.35;this.f[i*8+7]=(i>>1)*this.l*.35}}
  step(a,dir,wind,dt,t){const p=this.p,o=this.o,s=this.s;dt=Math.min(dt,1/40);p[0]=a.slice();p[1]=V.add(a,V.mul(dir,this.l));for(let i=2;i<=this.n;i++){const k=i/this.n;const wx=(s>3?5.5:-5.5)*(.5+k)+Math.sin(t*7.3+k*5.5+s)*6*k+Math.sin(t*12.1+k*9+s*2)*4*k,wy=Math.sin(t*8.7+k*6.3+s*1.7)*6*k+4.6,wz=wind*.55;const a=[wx*2.2,wy*2.2-7.5,wz*2.1*(.8+.2*Math.sin(t*9+k*4))];const v=V.mul(V.sub(p[i],o[i]),.90);o[i]=p[i];p[i]=V.add(V.add(p[i],v),V.mul(a,dt*dt))}
    for(let q=0;q<7;q++)for(let i=2;i<=this.n;i++){const d=V.sub(p[i],p[i-1]),l=V.len(d)||1e-5;const c=V.mul(d,(l-this.l)/l);if(i===2)p[i]=V.sub(p[i],c);else{p[i]=V.sub(p[i],V.mul(c,.5));p[i-1]=V.add(p[i-1],V.mul(c,.5))}}
    let sd=[1,0,0];for(let i=0;i<=this.n;i++){const d=V.norm(V.sub(p[Math.min(i+1,this.n)],p[Math.max(0,i-1)]));const tw=Math.sin(t*5+i*.45+s)*.7;const ref=V.norm([Math.cos(tw),Math.sin(tw),0]);let r=V.norm(V.sub(ref,V.mul(d,V.dot(ref,d))));sd=V.norm(V.lerp(sd,r,.6));const n=V.cross(d,sd),w=this.w*.5*(i===0?.45:1)*(i===this.n?.55:1);for(let k=0;k<2;k++){const v=i*2+k,P=V.add(p[i],V.mul(sd,k?w:-w));this.f.set(P,v*8);for(let c=0;c<3;c++)this.i8[v*32+12+c]=n[c]*127}}
    gl.bindBuffer(gl.ARRAY_BUFFER,this.mesh.vbuf);gl.bufferSubData(gl.ARRAY_BUFFER,0,this.buf)}
  shift(dz){}}
