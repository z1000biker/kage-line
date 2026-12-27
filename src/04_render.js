/* ---------- quality ---------- */
const TIERS={
  low:{ms:0,refl:.4,sh:1024,ao:0,vol:0,res:.75,det:512,sky:1536,skySteps:26,skyTiles:12,aniso:2,bloom:4,mb:0,vox:1.35,draw:300},
  medium:{ms:2,refl:.5,sh:1536,ao:1,vol:8,res:.85,det:512,sky:2048,skySteps:36,skyTiles:16,aniso:4,bloom:5,mb:1,vox:1.15,draw:400},
  high:{ms:4,refl:.5,sh:2048,ao:1,vol:14,res:1,det:1024,sky:3072,skySteps:52,skyTiles:28,aniso:8,bloom:6,mb:1,vox:1,draw:480},
  ultra:{ms:4,refl:.75,sh:3072,ao:1,vol:24,res:1.25,det:1024,sky:4096,skySteps:72,skyTiles:44,aniso:16,bloom:6,mb:1,vox:.85,draw:480}};
const store={get(k,d){try{const v=localStorage.getItem('kageline.'+k);return v===null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem('kageline.'+k,JSON.stringify(v))}catch(e){}}};
const TOUCH=matchMedia('(pointer:coarse)').matches;
let qName=Q.get('q')||store.get('quality',null)||(TOUCH?'low':'high');if(!TIERS[qName])qName='high';
const QUAL={...TIERS[qName],vol3:64};QUAL.volSteps=QUAL.vol;QUAL.vol=qName==='low'?32:64;
if(Q.has('test')){QUAL.det=512;QUAL.sky=2048;QUAL.skySteps=30;QUAL.skyTiles=6;QUAL.vol=32}
/* ---------- renderer ---------- */
const R={scale:1,exp:1.04,focus:0,hurt:0,sat:1.06,wet:1,amb:1,lights:[],time:0};
const VSTRIDE=32,SSTRIDE=32;
function meshGPU(vb,ib,skin){const vao=gl.createVertexArray();gl.bindVertexArray(vao);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,vb,gl.STATIC_DRAW);
  const A=(i,n,t,nm,o)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,t,nm,32,o)};
  A(0,3,gl.FLOAT,false,0);A(1,4,gl.BYTE,true,12);A(2,4,gl.UNSIGNED_BYTE,true,16);A(3,4,gl.UNSIGNED_BYTE,false,20);
  if(skin){A(5,4,gl.UNSIGNED_BYTE,false,24);A(6,4,gl.UNSIGNED_BYTE,false,28)}else A(4,2,gl.FLOAT,false,24);
  const e=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,e);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ib,gl.STATIC_DRAW);gl.bindVertexArray(null);return{vao,n:ib.length,vbuf:b,ebuf:e}}
const PR={};
function* makePrograms(){const d=(D,s)=>D.map(x=>`#define ${x}\n`).join('')+s;
  for(const[k,D]of[['st',[]],['sk',['SKIN']],['in',['INST']]]){
    PR[k]=program(d(D,VS_MAIN),d(D,FS_MAIN),k);yield;PR[k+'R']=program(d([...D,'REFL'],VS_MAIN),d([...D,'REFL'],FS_MAIN),k+'R');yield;PR[k+'S']=program(d([...D,'SHADOW'],VS_MAIN),FS_SHADOW,k+'S');yield}
  PR.sea=program(VS_SEA,FS_SEA,'sea');PR.sky=program(VS_FS,FS_SKY,'sky');PR.part=program(VS_PART,FS_PART,'part');
  for(const[k,s]of Object.entries({ao:FS_AO,aob:FS_AOB,vol:FS_VOL,blur:FS_BLUR,comp:FS_COMP,down:FS_DOWN,up:FS_UP,final:FS_FINAL}))PR[k]=program(VS_FS,s,k);yield}
let T={};
function resizeTargets(){
  const dpr=Math.min(devicePixelRatio||1,2),W=Math.max(320,Math.round(innerWidth*dpr)),H=Math.max(200,Math.round(innerHeight*dpr));
  const cap=qName==='ultra'?3840:qName==='high'?2200:1700;const k=Math.min(1,cap/Math.max(W,H))*QUAL.res*R.scale;const w=Math.max(160,Math.round(W*k)),h=Math.max(100,Math.round(H*k));
  if(T.w===w&&T.h===h&&canvas.width===W)return;canvas.width=W;canvas.height=H;
  for(const x of Object.values(T))if(x&&x.free)x.free();if(T.ms){gl.deleteFramebuffer(T.ms.f);gl.deleteRenderbuffer(T.ms.c);gl.deleteRenderbuffer(T.ms.d)}
  T={w,h};const HF=[gl.RGBA16F,gl.RGBA,gl.HALF_FLOAT];
  T.main=fbo(tex2D(w,h,...HF),tex2D(w,h,gl.DEPTH_COMPONENT24,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,{filter:gl.NEAREST}));
  if(QUAL.ms){const n=Math.min(QUAL.ms,gl.getParameter(gl.MAX_SAMPLES)),f=gl.createFramebuffer(),c=gl.createRenderbuffer(),d=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,c);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,n,gl.RGBA16F,w,h);gl.bindRenderbuffer(gl.RENDERBUFFER,d);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,n,gl.DEPTH_COMPONENT24,w,h);
    gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,c);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,d);
    if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE)T.ms={f,c,d};else{gl.deleteFramebuffer(f);gl.deleteRenderbuffer(c);gl.deleteRenderbuffer(d)}}
  const rw=Math.max(2,w*QUAL.refl|0),rh=Math.max(2,h*QUAL.refl|0),lv=Math.floor(Math.log2(Math.max(rw,rh)))+1;
  T.refl=fbo(tex2D(rw,rh,...HF,{levels:lv,mip:true}),tex2D(rw,rh,gl.DEPTH_COMPONENT24,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,{filter:gl.NEAREST}));
  const hw=w>>1,hh=h>>1;T.ao=fbo(tex2D(hw,hh,...HF));T.ao2=fbo(tex2D(hw,hh,...HF));const vw=Math.max(2,w/3|0),vh=Math.max(2,h/3|0);T.v1=fbo(tex2D(vw,vh,...HF));T.v2=fbo(tex2D(vw,vh,...HF));T.comp=fbo(tex2D(w,h,...HF));
  T.bl=[];for(let i=0,a=hw,b=hh;i<QUAL.bloom&&a>4&&b>4;i++,a>>=1,b>>=1)T['b'+i]=T.bl[i]=fbo(tex2D(a,b,...HF));
}
function makeShadow(){R.sh=[0,1].map(()=>{const S=QUAL.sh;return fbo(null,tex2D(S,S,gl.DEPTH_COMPONENT24,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,{cmp:true}))})}
/* light-space ortho snapped to the scrolling world so shadows never swim */
function shadowMat(c,half,dist,S){const f=V.mul(SUN,-1),r=V.norm(V.cross(f,[0,1,0])),u=V.cross(r,f);const w=[c[0],c[1],c[2]-dist],tx=half*2/S;let a=V.dot(w,r),b=V.dot(w,u);const da=Math.round(a/tx)*tx-a,db=Math.round(b/tx)*tx-b;const C=V.add(c,V.add(V.mul(r,da),V.mul(u,db)));
  const e=V.add(C,V.mul(SUN,170));return M.mul(M.ortho(-half,half,-half,half,1,330),M.look(e,C,[0,1,0]))}
/* particles */
const PMAX=1400,pBuf=new Float32Array(PMAX*12);let pN=0,pVAO,pVB,seaVAO;
function pPush(x,y,z,s,r,g,b,a,rot,kind,asp=1){if(pN>=PMAX)return;const o=pN++*12;pBuf[o]=x;pBuf[o+1]=y;pBuf[o+2]=z;pBuf[o+3]=s;pBuf[o+4]=r;pBuf[o+5]=g;pBuf[o+6]=b;pBuf[o+7]=a;pBuf[o+8]=rot;pBuf[o+9]=kind;pBuf[o+10]=asp}
function initMisc(){emptyVAO=gl.createVertexArray();
  pVAO=gl.createVertexArray();gl.bindVertexArray(pVAO);pVB=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,pVB);gl.bufferData(gl.ARRAY_BUFFER,pBuf.byteLength,gl.DYNAMIC_DRAW);for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,48,i*16);gl.vertexAttribDivisor(i,1)}
  seaVAO=gl.createVertexArray();gl.bindVertexArray(seaVAO);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);const y=-34;gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-6000,y,300,6000,y,300,-6000,y,-6000,6000,y,-6000]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,12,0);gl.bindVertexArray(null)}
/* draw list items: {k:'st'|'sk'|'in', mesh, model, bones, tint, mb, fade, inst, zmin, zmax, noSh, far} */
const ID4=M.id(),NOT=[0,0,0,0];
function drawList(list,sfx,setup,filter){
  for(const k of['st','sk','in']){let p=null;for(const d of list){if(d.k!==k||(filter&&!filter(d)))continue;if(!p){p=PR[k+sfx].use();setup(p)}
    p.m('uModel',d.model||ID4);if(d.bones)p.v4('uB',d.bones);p.v4('uTint',d.tint||NOT).f('uMB',d.mb===undefined?1:d.mb).f('uFade',d.fade||0).f('uWind',d.wind===undefined?1:d.wind);
    if(d.two)gl.disable(gl.CULL_FACE);gl.bindVertexArray(d.mesh.vao);if(k==='in')gl.drawElementsInstanced(gl.TRIANGLES,d.mesh.n,gl.UNSIGNED_INT,0,d.inst);else gl.drawElements(gl.TRIANGLES,d.mesh.n,gl.UNSIGNED_INT,0);if(d.two)gl.enable(gl.CULL_FACE)}}}
const lp=new Float32Array(24),lc=new Float32Array(18);let prevVP=null;
function renderFrame(cam,list,dist,dDist,seaOn){
  const as=T.w/T.h,P=M.persp(cam.fov,as,.12,3500),Vw=M.look(cam.pos,cam.tgt,cam.up||[0,1,0]),VP=M.mul(P,Vw),IVP=M.inv(VP);
  gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.depthMask(true);gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK);gl.disable(gl.BLEND);
  // shadows
  const m0=shadowMat([0,1.5,-13],19,dist,QUAL.sh),m1=shadowMat([0,2,-58],78,dist,QUAL.sh);
  [[m0,34],[m1,170]].forEach(([m,rng],i)=>{R.sh[i].bind();gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.6,2);drawList(list,'S',p=>p.m('uVP',m).f('uTime',R.time).t('uLeaf',TX.leaf),d=>!d.noSh&&(d.zmax===undefined||(d.zmax>-rng-60&&d.zmin<40))&&!(i&&d.fine));gl.disable(gl.POLYGON_OFFSET_FILL)});
  lp.fill(0);lc.fill(0);R.lights.slice(0,6).forEach((l,i)=>{lp.set([l[0],l[1],l[2],l[3]],i*4);lc.set(l[4],i*3)});for(let i=R.lights.length;i<6;i++)lp[i*4+3]=.001;
  const com=(p,vp,cp)=>p.m('uVP',vp).v3('uCam',cp).v3('uSun',SUN).v3('uSunC',SUNC).m('uSM0',m0).m('uSM1',m1).t('uSh0',R.sh[0].depth).t('uSh1',R.sh[1].depth).t('uEnv',TX.env).f('uTime',R.time).f('uAmb',R.amb).v4('uLP',lp).v3('uLC',lc).t('uDet',TX.det).t('uSign',TX.sign).t('uLeaf',TX.leaf).t('uNoise',TX.noise).f('uWet',R.wet);
  const sky=(ivp,fl)=>{gl.depthMask(false);PR.sky.use().m('uIVP',ivp).v3('uSun',SUN).f('uFlip',fl).t('uPano',TX.pano);fsTri();gl.depthMask(true)};
  // mirrored world for the wet deck
  const rVP=M.mul(VP,M.sc(1,-1,1));T.refl.bind();gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.frontFace(gl.CW);
  drawList(list,'R',p=>com(p,rVP,[cam.pos[0],-cam.pos[1],cam.pos[2]]),d=>!d.noRefl&&(d.zmin===undefined||d.zmin<8)&&!d.fine);gl.frontFace(gl.CCW);sky(IVP,1);gl.bindTexture(gl.TEXTURE_2D,T.refl.color.t);gl.generateMipmap(gl.TEXTURE_2D);
  // main
  if(T.ms){gl.bindFramebuffer(gl.FRAMEBUFFER,T.ms.f);gl.viewport(0,0,T.w,T.h)}else T.main.bind();gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  const z=V.norm(V.sub(cam.tgt,cam.pos));drawList(list,'',p=>com(p,VP,cam.pos).t('uRefl',T.refl.color).v2('uRes',T.w,T.h).f('uReflOn',1),d=>d.zmin===undefined||d.zmin<cam.pos[2]+4||z[2]>-.3);
  if(seaOn){gl.disable(gl.CULL_FACE);com(PR.sea.use(),VP,cam.pos).f('uDist',-dist);gl.bindVertexArray(seaVAO);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.enable(gl.CULL_FACE)}
  sky(IVP,0);
  if(pN){gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.ONE,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE);gl.depthMask(false);gl.disable(gl.CULL_FACE);gl.bindBuffer(gl.ARRAY_BUFFER,pVB);gl.bufferSubData(gl.ARRAY_BUFFER,0,pBuf,0,pN*12);PR.part.use().m('uVP',VP).v3('uCR',[Vw[0],Vw[4],Vw[8]]).v3('uCU',[Vw[1],Vw[5],Vw[9]]).t('uLeaf',TX.leaf).t('uNoise',TX.noise);gl.bindVertexArray(pVAO);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,pN);gl.disable(gl.BLEND);gl.depthMask(true)}
  if(T.ms){gl.bindFramebuffer(gl.READ_FRAMEBUFFER,T.ms.f);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,T.main.f);gl.blitFramebuffer(0,0,T.w,T.h,0,0,T.w,T.h,gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT,gl.NEAREST);gl.bindFramebuffer(gl.READ_FRAMEBUFFER,null)}
  gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);const px=1/T.w,py=1/T.h;
  if(QUAL.ao){T.ao.bind();PR.ao.use().t('uDepth',T.main.depth).m('uIVP',IVP).v3('uCam',cam.pos).v2('uPx',px,py).f('uPF',P[0]*.5);fsTri();T.ao2.bind();PR.aob.use().t('uT',T.ao.color).v2('uPx',px*2,py*2);fsTri()}
  if(QUAL.volSteps){T.v1.bind();PR.vol.use().t('uDepth',T.main.depth).m('uIVP',IVP).v3('uCam',cam.pos).v3('uSun',SUN).m('uSM1',m1).t('uSh1',R.sh[1].depth).f('uN',QUAL.volSteps).f('uT',R.time).t('uNoise',TX.noise).f('uDist',-dist);fsTri();
    for(let i=0;i<2;i++){T.v2.bind();PR.blur.use().t('uT',T.v1.color).v2('uD',1/T.v1.w,0);fsTri();T.v1.bind();PR.blur.use().t('uT',T.v2.color).v2('uD',0,1/T.v1.h);fsTri()}}else if(!T.v0){T.v1.bind();gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT);T.v0=1}
  T.comp.bind();PR.comp.use().t('uC',T.main.color).t('uAO',T.ao2.color).f('uAOn',QUAL.ao).t('uVol',T.v1.color).t('uDepth',T.main.depth).m('uIVP',IVP).m('uPVP',prevVP||VP).f('uDZ',dDist).f('uMBK',QUAL.mb&&!R.noMB?.36:0).v3('uCam',cam.pos);fsTri();prevVP=VP;
  let s=T.comp;T.bl.forEach((b,i)=>{b.bind();PR.down.use().t('uT',s.color).v2('uPx',1/s.w,1/s.h).f('uFirst',i?0:1);fsTri();s=b});
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);for(let i=T.bl.length-1;i>0;i--){T.bl[i-1].bind();PR.up.use().t('uT',T.bl[i].color).v2('uPx',1/T.bl[i].w,1/T.bl[i].h);fsTri()}gl.disable(gl.BLEND);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,canvas.width,canvas.height);PR.final.use().t('uC',T.comp.color).t('uB',T.bl[0].color).v2('uPx',px,py).f('uTime',R.time).f('uExp',R.exp).f('uFocus',R.focus).f('uHurt',R.hurt).f('uSat',R.sat);fsTri();
  return VP}
