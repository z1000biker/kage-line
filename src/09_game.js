/* ---------- game ---------- */
const $=id=>document.getElementById(id);
const REDUCE=matchMedia('(prefers-reduced-motion:reduce)').matches;R.noMB=REDUCE;
const G={st:'load',dist:80,run0:80,speed:0,base:15,score:0,coins:0,best:store.get('best',0),bank:store.get('bank',0),focus:0,focT:0,charm:0,bell:0,shake:0,ts:1,ent:[],coin:[],next:0,t:0,deadT:0,combo:0};
const P={lane:0,x:0,y:0,vy:0,ph:0,air:false,jt:0,fl:false,slide:0,inv:0,lt:9,lean:0,pose:newPose(),tgt:newPose(),rig:new Rig(),hide:0,bufJ:0,bufS:0,land:0,stum:0};
let CHK={},TR,PRP,CH_N,CH_M,CH_R,CH_H,SKY_,coinInst,coinBuf=new Float32Array(400*4),rib=[],decor=[];
const CYC=37;
function chunkAt(i){const k=((i%CYC)+CYC)%CYC;if(k<12)return CHK['b'+k%6];if(k===12)return CHK.s1;if(k<24)return CHK['c'+(i*7%4+4)%4];if(k===24)return CHK.s2;if(k<36)return CHK['v'+(k%3)];return CHK.s0}
const biome=s=>{const k=((Math.floor(s/CH)%CYC)+CYC)%CYC;return k<12?0:k===12||k===24||k===36?3:k<24?1:2};
function* build(){
  yield['Grinding pigments',.02];initMisc();makeShadow();for(const _ of makeTextures())yield['Weathering steel, timber and cloth',.05];
  for(const _ of makeSky())yield['Painting the evening sky',.2];
  for(const _ of makePrograms())yield['Tempering light',.45];
  const fin=c=>({m:c.m.build(),d:c.d.build(),L:c.L,sea:c.sea});
  for(let i=0;i<6;i++){CHK['b'+i]=fin(bridgeChunk(i,RNG(100+i)));yield['Riveting the great bridge',.55]}
  for(let i=0;i<4;i++){CHK['c'+i]=fin(cityChunk(i,RNG(210+i*3)));yield['Hanging the market signs',.63]}
  for(let i=0;i<3;i++){CHK['v'+i]=fin(valleyChunk(i,RNG(330+i)));yield['Growing the cedar valley',.7]}
  for(let i=0;i<3;i++){CHK['s'+i]=fin(stationChunk(i,RNG(440+i)));yield['Opening the stations',.74]}
  SKY_=skyline();TR=trainMeshes();PRP=propMeshes();yield['Coupling the carriages',.78];
  const run=function*(g,l,p){let r;while(!(r=g.next()).done)yield[l,p];return r.value};
  CH_N=yield*run(buildNinja(QUAL.vox),'Dressing the shinobi',.84);CH_M=yield*run(buildMonk(QUAL.vox*1.12),'Waking the Shaolin',.9);CH_R=yield*run(buildRival(QUAL.vox*1.12,false),'Summoning the rivals',.94);CH_H=yield*run(buildRival(QUAL.vox*1.12,true),'Summoning the rivals',.97);
  gl.bindVertexArray(PRP.coin.vao);coinInst=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,coinInst);gl.bufferData(gl.ARRAY_BUFFER,coinBuf.byteLength,gl.DYNAMIC_DRAW);gl.enableVertexAttribArray(7);gl.vertexAttribPointer(7,4,gl.FLOAT,false,16,0);gl.vertexAttribDivisor(7,1);gl.bindVertexArray(null);
  rib=[new Ribbon(11,.56,.046,0xa31713,1),new Ribbon(10,.44,.042,0x8e120f,4.2),new Ribbon(7,.42,.07,0x5e1311,2.2),new Ribbon(7,.36,.07,0x5e1311,6)];
  for(let i=0;i<5;i++)decor.push({x:i%2?10.2:-10.2,s:i*170,v:i%2?-12:22,n:3+i%3,tint:i%3});
  resizeTargets();yield['Ready',1]}
/* ---- level generator ---- */
let rng=RNG(Date.now()&0xffffff);const TINT=[[.055,.12,.14,1],[.32,.030,.018,1],[.42,.27,.05,1]];
function reset(){rng=RNG(Q.has('seed')?+Q.get('seed'):(Date.now()&0xffffff));Object.assign(G,{speed:15,base:15,score:0,coins:0,focus:0,focT:0,charm:0,bell:0,shake:0,ent:[],coin:[],deadT:0,combo:0,ts:1,startT:G.t});G.dist=Q.has('at')?+Q.get('at'):80;G.run0=G.dist;G.next=G.dist+75;G.busy=[0,0,0];G.lastPow=G.dist;
  Object.assign(P,{lane:0,x:0,y:0,vy:0,air:false,slide:0,inv:0,lt:9,hide:0,bufJ:0,bufS:0,stum:0,land:0,lean:0});prevVP=null;R.hurt=0}
const addE=(k,l,s,o={})=>{const e={k,l,x:l*LANE,s,y:0,v:0,ph:rng(),seed:rng(),on:0,passed:0,...o};if('MRSL'.includes(k)){e.rig=new Rig();e.pose=newPose()}G.ent.push(e);return e};
const coinLine=(l,s,n,y=.95,st=2.1)=>{for(let i=0;i<n;i++)G.coin.push({x:l*LANE,s:s+i*st,y:typeof y==='function'?y(i/(n-1)):y})};
function spawn(){
  const run=G.next-G.run0,D=sat(run/2600),sp=Math.max(15,G.base),free=[-1,0,1].filter(l=>G.busy[l+1]<G.next-4),s=G.next,sh=a=>{for(let i=a.length-1;i>0;i--){const j=rng.i(0,i);[a[i],a[j]]=[a[j],a[i]]}return a};
  sh(free);const roll=rng();
  const foe=(l,s,y=0)=>{const k=rng();if(y)return addE(k<.6?'M':'R',l,s,{y,v:0,still:1});if(k<.36)addE('M',l,s+4,{v:rng.r(3.5,5)});else if(k<.66)addE('R',l,s+5,{v:rng.r(4.5,6.5),hat:rng.c(.45)});else if(k<.82)addE('S',l,s,{});else addE('L',l,s,{hat:rng.c(.25)})};
  if(run>110&&roll<.40&&free.length>=2){ // carriages
    const two=free.length===3&&rng.c(.25+.4*D),ls=free.slice(0,two?2:1);let mx=0;
    for(const l of ls){const mv=rng.c(.22+.28*D)&&run>260,n=rng.i(2,mv?3:2+(D*2|0)),len=n*CARL;const ramp=!mv&&rng.c(.5);const S=s+(mv?34:0)+(ramp?8:0);addE('T',l,S,{len,n,v:0,mv:mv?rng.r(8,12):0,ramp,tint:rng.i(0,2),pant:rng.c(.4)});G.busy[l+1]=S+len+(mv?0:10);mx=Math.max(mx,S+len-s);
      if(ramp){coinLine(l,S-6,4,t=>.95+t*2.7,1.7);coinLine(l,S+2,(len-6)/2.4|0,CARH+.95,2.4);if(n>=2&&rng.c(.35+.4*D))foe(l,S+len*.62,CARH)}}
    const f=[-1,0,1].find(l=>!ls.includes(l)&&G.busy[l+1]<s+mx);if(f!==undefined){const a=s+rng.r(8,12);if(rng.c(.6))coinLine(f,a,8);const m=s+mx*rng.r(.5,.62);if(mx>30)rng.c(.5)?addE(rng.c(.5)?'B':'H',f,m):addE('M',f,m,{v:2.5});G.next+=mx*.86+sp*.8}else G.next+=mx+sp*.6}
  else{
    const n=Math.min(free.length,1+(rng.c(.35+.5*D)?1:0)+(rng.c(.35*D+.05)?1:0));let hard=0;const ls=free.slice(0,n);
    for(const l of ls){const k=rng();if(n===3&&hard<1&&l===ls[2])rng.c(.5)?addE('B',l,s):addE('H',l,s);else if(k<.20)addE('B',l,s);else if(k<.38)addE('H',l,s);else{foe(l,s+rng.r(-2,2));hard++}}
    const o=[-1,0,1].filter(l=>!ls.includes(l)&&G.busy[l+1]<s-6);if(o.length&&rng.c(.65))coinLine(rng.p(o),s-8,8);else if(ls.length){const e=G.ent[G.ent.length-1];if(e.k==='B'||e.k==='M')coinLine(e.l,s-6,7,t=>.95+Math.sin(t*PI)*2.2,2)}
    G.next+=sp*lerp(1.65,1.05,D)}
  if(G.next-G.lastPow>420&&rng.c(.4)){const o=[-1,0,1].find(l=>G.busy[l+1]<G.next-14);if(o!==undefined){addE(rng.c(.55)?'c':'b',o,G.next-sp*.55);G.lastPow=G.next}}
}
/* ---- particles ---- */
const FX=[];function fx(o){if(FX.length<700)FX.push({vx:0,vy:0,vz:0,g:0,dr:0,rot:Math.random()*TAU,rv:0,s:.1,gs:0,r:1,gc:1,b:1,a:1,k:0,l:1,t:0,asp:1,w:1,...o})}
const rnd=(a,b)=>a+(b-a)*Math.random();
function puff(x,y,z,n,sp=2,c=[.42,.36,.31],s=.4){for(let i=0;i<n;i++)fx({x:x+rnd(-.3,.3),y:y+rnd(0,.3),z:z+rnd(-.3,.3),vx:rnd(-sp,sp),vy:rnd(.2,sp),vz:rnd(-sp,sp),dr:2.2,s:rnd(.6,1)*s,gs:s*1.9,r:c[0],gc:c[1],b:c[2],a:rnd(.25,.55),k:3,l:rnd(.5,1.2),rv:rnd(-1,1)})}
function spark(x,y,z,n,c=[6,3,.8]){for(let i=0;i<n;i++)fx({x,y,z,vx:rnd(-4,4),vy:rnd(0,5),vz:rnd(-3,5),g:12,s:rnd(.02,.05),r:c[0],gc:c[1],b:c[2],a:1,k:2,l:rnd(.2,.55)})}
function drops(x,z,n,k=1){for(let i=0;i<n;i++)fx({x:x+rnd(-.12,.12),y:.03,z:z+rnd(-.12,.12),vx:rnd(-1.4,1.4)*k,vy:rnd(1,2.8)*k,vz:rnd(-.5,2.6)*k,g:11,s:rnd(.010,.026),r:1.5,gc:1.1,b:.8,a:.8,k:0,l:rnd(.2,.4)})}
const AMB=[];for(let i=0;i<150;i++)AMB.push({x:rnd(-14,14),y:rnd(0,9),z:rnd(-55,6),p:rnd(0,9),s:rnd(.035,.085)});
/* ---- input actions ---- */
function move(d){if(G.st!=='run')return;const n=P.lane+d;if(n<-1||n>1){return}const tr=G.ent.find(e=>e.k==='T'&&e.l===n&&G.dist>e.s-.4&&G.dist<e.s+e.len+.3&&P.y<CARH-.65);
  if(tr){P.x+=d*.5;P.stum=.5;G.shake=.5;G.focus=Math.max(0,G.focus-.25);AU.play('bump');spark(P.x+d*.9,P.y+1.1,0,14);if(G.t-(P.lastB||-9)<2.2&&!P.inv)return hit({k:'T'});P.lastB=G.t;return}
  P.lane=n;P.lt=0;P.ld=d;AU.play('lane')}
function jump(){if(G.st!=='run')return;if(!P.air){P.air=true;P.vy=13.9;P.jt=0;P.slide=0;P.fl=Math.random()<.6;AU.play('jump');if(P.y<.05)drops(P.x,0,14,1.2)}else P.bufJ=.16}
function slide(){if(G.st!=='run')return;if(P.air){P.vy=Math.min(P.vy,-19);P.bufS=.3}else{P.slide=.68;AU.play('slide')}}
function focus(){if(G.st!=='run'||G.focus<1||G.focT>0)return;G.focT=3.2;G.focus=0;AU.play('focus');pop('Stillness')}
let popN=0;function pop(t,n){const e=document.createElement('div');e.className='pop';e.textContent=t;if(n){const b=document.createElement('b');b.textContent='+'+n;e.append(' ',b);G.score+=n}$('pops').append(e);setTimeout(()=>e.remove(),950);while($('pops').children.length>3)$('pops').firstChild.remove()}
function hit(e){if(P.inv>0||Q.has('god'))return;if(G.charm>0){G.charm--;P.inv=1.7;P.hide=.28;AU.play('smoke');pop('Substitution');puff(P.x,P.y+.7,0,26,3.4,[.62,.58,.54],.75);fx({log:1,x:P.x,y:P.y+1,z:-.2,vx:rnd(-2,2),vy:7,vz:4,g:16,l:1.3,rv:9});if(e.k!=='T')e.gone=1;else{P.y=Math.max(P.y,CARH);P.vy=6;P.air=true;P.jt=.3}return}
  G.st='dead';G.deadT=0;G.shake=1;R.hurt=1;AU.play('die');puff(P.x,P.y+.8,-.4,12,2.5);if(e.k==='R'||e.k==='L')AU.play('blade');if(P.y<.1)drops(P.x,0,30,1.6);
  const d=Math.floor(G.dist-G.run0),sc=Math.floor(G.score+d);G.bank+=G.coins;store.set('bank',G.bank);const nb=sc>G.best;if(nb){G.best=sc;store.set('best',sc)}setTimeout(()=>{if(G.st==='dead')showOver(d,sc,nb,e.k)},1500)}
/* ---- surfaces ---- */
function ground(x,s){let h=0;for(const e of G.ent)if(e.k==='T'&&Math.abs(x-e.x)<1.62){if(s>=e.s-.15&&s<=e.s+e.len)h=Math.max(h,CARH);else if(e.ramp&&s>e.s-TR.RL&&s<e.s)h=Math.max(h,3.5*(s-e.s+TR.RL)/TR.RL)}return h}
/* ---- update ---- */
function update(dt0){
  const run=G.st==='run',title=G.st==='title';G.focT=Math.max(0,G.focT-dt0);const want=G.focT>0?.42:1;G.ts=damp(G.ts,want,7,dt0);R.focus=damp(R.focus,G.focT>0?1:0,6,dt0);R.hurt=damp(R.hurt,0,G.st==='dead'?.5:3,dt0);const dt=dt0*(G.st==='dead'?sstep(1.6,.2,G.deadT)*.55+.10:G.ts);G.t+=dt;R.time=G.t;{const b=biome(G.dist+8);R.amb=damp(R.amb,b===0?1.05:b===1?1.7:b===2?1.75:1.5,1.6,dt0)}
  if(run){G.base=15+15*(1-Math.exp(-(G.dist-G.run0)/2600));G.speed=damp(G.speed,G.base*(P.stum>0?.72:1),4,dt)}else if(title)G.speed=damp(G.speed,13,2,dt);else if(G.st==='dead'){G.deadT+=dt0;G.speed=damp(G.speed,0,3.2,dt0)}
  const dz=G.speed*dt;G.dist+=dz;G.dz=dz;
  // player motion
  P.lt+=dt0;P.stum=Math.max(0,P.stum-dt);P.inv=Math.max(0,P.inv-dt0);P.hide=Math.max(0,P.hide-dt0);P.bufJ=Math.max(0,P.bufJ-dt0);P.bufS=Math.max(0,P.bufS-dt0);P.land=Math.max(0,P.land-dt*3.4);
  const tx=P.lane*LANE,ox=P.x;P.x=damp(P.x,tx,15,dt0*lerp(1,.75,R.focus));P.lean=damp(P.lean,clamp((P.x-ox)/Math.max(dt0,.001)*-.030,-.42,.42),13,dt0);
  if(G.st!=='dead'){const gy=ground(P.x,G.dist);if(P.air){P.jt+=dt;P.vy-=38.6*dt;P.y+=P.vy*dt;if(P.y<=gy&&P.vy<=0){if(gy-P.y<1.1||gy===0){P.y=gy;P.air=false;P.land=1;P.vy=0;AU.play('land');if(gy===0)drops(P.x,0,22,1.3);puff(P.x,gy,0,3,1,[.35,.3,.27],.25);if(P.bufS>0)slide();else if(P.bufJ>0)jump()}}}
    else{if(gy<P.y-.6){P.air=true;P.vy=0;P.jt=9}else P.y=gy}
    P.slide=Math.max(0,P.slide-dt)}else P.y=Math.max(ground(P.x,G.dist),P.y-6*dt);
  if(run){while(G.next<G.dist+310)spawn();G.focus=Math.min(1,G.focus+dt*.008)}
  // entities
  const top=P.y+(P.slide>0?.72:1.66);let near=0;
  for(const e of G.ent){let d=e.s-G.dist;
    if(e.k==='T'){if(e.mv&&!e.v&&d<150){e.v=e.mv}if(e.mv&&!e.horn&&d<60&&run){e.horn=1;if(Math.abs(e.x-P.x)<4)AU.play('horn')}e.s-=e.v*dt;d=e.s-G.dist;if(d<30&&d>-e.len-10)near=Math.max(near,(e.v?1:.35)*sat(1-Math.max(0,d)/30));
      if(run&&!e.ramp&&d<=.35&&d>-1.2-dz&&P.y<CARH-.7&&Math.abs(P.x-e.x)<1.45&&!P.inv){if(P.lt<.28&&Math.abs(P.x-e.x)>1.05){P.lane-=P.ld;P.lt=9;P.stum=.5;G.shake=.6;AU.play('bump');spark(P.x,1.2,-.3,16)}else hit(e)}continue}
    if('MRSL'.includes(e.k)&&!e.still&&d<Math.max(30,G.speed*2.1)&&G.st!=='title'){const v=G.st==='dead'?e.v*sat(1-G.deadT):e.v;e.s-=v*dt;e.ph+=v*dt/(e.k==='R'?3.0:2.5)}
    if(e.k==='R'&&run&&!e.still&&!e.sw&&e.seed<.4&&d<G.speed*1.25&&d>G.speed*.95){const nl=e.l+(e.l===0?(e.seed<.2?-1:1):-e.l);if(!G.ent.some(q=>q!==e&&q.l===nl&&Math.abs((q.k==='T'?clamp(e.s,q.s-9,q.s+q.len):q.s)-e.s)<9))e.l=nl;e.sw=1}
    e.x=damp(e.x,e.l*LANE,9,dt);
    if(e.k==='L'){if(!e.on&&d<G.speed*.62+5&&run){e.on=1;e.lt=0;AU.play('blade')}if(e.on){e.lt+=dt;const t=e.lt/.92;e.s-=8*dt;e.y=t<1?Math.sin(Math.min(t,1)*PI)*1.75+ (t<.5?0:0):0}}
    d=e.s-G.dist;const dx=Math.abs(P.x-e.x);
    if(run&&!e.gone&&!e.passed){const reach=.42+dz;
      if(d<reach&&d>-.55){let h=false;if(e.k==='B')h=dx<1.35&&P.y<.92;else if(e.k==='H')h=dx<1.35&&top>1.36&&P.y<2.9;else if(e.k==='S')h=dx<1.15&&P.y<e.y+2.05;else if(e.k==='L')h=dx<.85&&top>e.y+.05&&P.y<e.y+1.5;else if(e.k==='M'||e.k==='R')h=dx<.82&&P.y<e.y+1.38&&top>e.y;
        else if(e.k==='c'||e.k==='b'){if(dx<1.1&&P.y<e.y+2){e.gone=1;AU.play('power');spark(e.x,1.2,-.4,24);if(e.k==='c'){G.charm=Math.min(2,G.charm+1);pop('Log charm')}else{G.bell=9;pop('Coin bell')}}}
        if(h){e.passed=1;hit(e);continue}}
      if(d<-.55){e.passed=1;const foe='MRSL'.includes(e.k);if(foe&&dx<.95){if(P.y>e.y+.9){G.combo++;pop('Leapt over',60);G.focus=Math.min(1,G.focus+.24);AU.play('near')}else{pop('Slipped under',80);G.focus=Math.min(1,G.focus+.28);AU.play('near')}}else if(foe&&P.lt<.42&&dx<LANE*1.15){pop('Hair’s breadth',40);G.focus=Math.min(1,G.focus+.2);AU.play('near')}}}
  }
  G.ent=G.ent.filter(e=>!e.gone&&e.s+(e.len||0)>G.dist-14);AU.env(G.speed/30,near);
  if(G.bell>0)G.bell-=dt;
  for(const c of G.coin){const d=c.s-G.dist;if(G.bell>0&&d<13&&d>-1){const k=1-Math.exp(-dt*13*(1-d/16));c.x=lerp(c.x,P.x,k);c.y=lerp(c.y,P.y+1,k);c.s=lerp(c.s,G.dist+.2,k)}if(run&&Math.abs(d)<.7+dz&&Math.abs(c.x-P.x)<.85&&c.y>P.y-.3&&c.y<P.y+2.15){c.got=1;G.coins++;G.score+=10;AU.play('coin',G.coins);for(let i=0;i<5;i++)fx({x:c.x,y:c.y,z:-d,vx:rnd(-1.6,1.6),vy:rnd(0,2.4),vz:rnd(-1,1),g:5,s:rnd(.03,.07),r:5,gc:3,b:.8,k:2,l:rnd(.2,.4)})}}
  G.coin=G.coin.filter(c=>!c.got&&c.s>G.dist-5);
  for(const d of decor){d.s+=d.v*dt;const r=d.s-G.dist;if(r<-160)d.s+=720;if(r>640)d.s-=720}
  // particles scroll with the world
  for(let i=FX.length-1;i>=0;i--){const p=FX[i];p.t+=dt/p.l;if(p.t>=1){FX.splice(i,1);continue}const q=Math.exp(-p.dr*dt);p.vx*=q;p.vy=p.vy*q-p.g*dt;p.vz*=q;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt+dz*p.w;p.rot+=p.rv*dt;p.s+=p.gs*dt;if(p.g&&p.y<0&&!p.log){p.y=0;p.vy=0;p.t=Math.max(p.t,.8)}}
  G.shake=Math.max(0,G.shake-dt0*2.2);
  animPlayer(dt,dt0)}
function solePos(r){let m=9;for(const b of[12,15])for(const q of[[0,-.088,.04],[0,-.082,-.17]])m=Math.min(m,r.at(b,q)[1]);return m}
function animPlayer(dt,dt0){const p=P.tgt;const cyc=Math.min(2.75,G.speed/5.6),o=P.ph;let rate=16;
  if(G.st==='dead'){poseDown(p,Math.min(1,G.deadT/1.05));rate=12}
  else if(P.air){if(P.jt<8){poseJump(p,sat(P.jt/.72),P.fl);rate=P.jt<.06?22:26}else{poseFall(p,G.t);rate=11}}
  else if(P.slide>0){poseSlide(p,G.t);rate=20;if(Math.random()<dt0*50){if(P.y<.1)drops(P.x-.1,.1,3,1.2);else spark(P.x,P.y+.03,.2,2)}}
  else{P.ph=(P.ph+cyc*dt)%1;poseRun(p,P.ph,{lean:lerp(12,19,sat((G.speed-13)/16)),st:lerp(.92,1.12,sat((G.speed-13)/16))});if(P.land>0){const k=P.land*P.land;p[1]-=0;p[0]-=16*k;p[30]+=26*k;p[39]+=26*k;p[33]-=40*k;p[42]-=40*k}
    if(P.stum>0){p[53]+=Math.sin(P.stum*18)*9;p[12+2]-=40*P.stum;p[21+2]+=40*P.stum}
    if((o<.02||o>.9)&&P.ph>=.02&&P.ph<.2||o<.52&&P.ph>=.52){AU.play('step',P.y>1?1.5:.9);if(P.y<.05){drops(P.x+(P.ph<.3?.1:-.1),-.1,7,.8);if(Math.random()<.4)AU.play('splash')}}}
  const q=P.pose;if(q[51]<-300&&p[51]>-60)q[51]+=360;const k=1-Math.exp(-rate*dt);for(let i=0;i<PL;i++)q[i]+=(p[i]-q[i])*k;if(P.air&&P.jt<8)q[51]=p[51];
  const md=()=>M.trs(P.x,P.y,0,0,P.lean*-.55,P.lean);P.model=md();P.rig.solve(q,P.model);
  if(!P.air){const m=solePos(P.rig),fl=G.st==='dead'?0:P.slide>0?0:.05*Math.max(0,Math.sin(P.ph*TAU*2-2.3));let off=P.y+.004+fl-m;if(G.st==='dead')off=Math.max(0,off);if(P.slide>0)off=Math.max(off,-.02);P.off=damp(P.off||0,off,30,dt0);P.rig.solve(q,M.mul(M.tr(0,P.off,0),P.model))}else P.off=damp(P.off||0,0,10,dt0);
  // cloth
  const rr=P.rig,A=rr.at(3,[0,.205,.150]),B=rr.at(3,[0,.198,.152]),d=V.norm(M.dir(rr.w[3],[0,-.25,1])),W=rr.at(0,[-.02,.06,.165]),dd=V.norm(M.dir(rr.w[0],[-.1,-1,.35])),de=V.norm(M.dir(rr.w[0],[.25,-1,.35])),wd=6+G.speed*.62;
  rib[0].step(V.add(A,[-.012,0,0]),V.norm(V.add(d,[-.18,0,0])),wd,dt,G.t);rib[1].step(V.add(B,[.012,0,0]),V.norm(V.add(d,[.2,-.1,0])),wd,dt,G.t+3);rib[2].step(W,dd,wd*.55,dt,G.t+1);rib[3].step(V.add(W,[.04,0,0]),de,wd*.55,dt,G.t+5)}
/* ---- frame assembly ---- */
const cam={pos:[0,2.4,4.6],tgt:[0,1.4,-7],fov:60*DEG};let camK=0,camY=0,camX=0;
function camera(dt){const as=innerWidth/innerHeight,pt=as<1;const k=G.st==='title'?0:1;camK=damp(camK,k,G.st==='title'?1.2:2.6,dt);camX=damp(camX,P.x,10,dt);camY=damp(camY,P.y,P.air?4.5:8,dt);const sh=REDUCE?0:G.shake*G.shake*.22,t=G.t;const j=[Math.sin(t*61)*sh,Math.cos(t*53)*sh,0];const sp=sat((G.speed-13)/17);
  let gp=[camX*(pt?.96:.86),2.12+camY*.92+(pt?.55:0),lerp(3.75,4.25,sp)+(pt?.9:0)],gt=[camX*(pt?.96:.92),1.18+camY*.85,-6.5];
  if(G.st==='dead'){const q=sstep(.1,1.6,G.deadT);gp=V.lerp(gp,[camX+2.0,1.35+camY,2.9],q);gt=V.lerp(gt,[P.x,.5+camY,-.6],q)}
  const a=-.42+Math.sin(performance.now()*.00016)*.2,tp=pt?[Math.sin(a)*3.4,1.5,Math.cos(a)*3.6]:[Math.sin(a)*3.0,1.35,Math.cos(a)*3.0],tt=pt?[0,1.5,-1]:[-.95,1.28,-.9];const e=camK*camK*(3-2*camK);
  // swing round the player instead of passing through
  const an0=Math.atan2(tp[0],tp[2]),an1=0,r0=Math.hypot(tp[0],tp[2]),r1=gp[2],an=lerp(an0,an1,e),r=lerp(r0,r1,e)+Math.sin(e*PI)*.8;let pos=e>.998?gp:[Math.sin(an)*r+lerp(0,gp[0],e),lerp(tp[1],gp[1],e),Math.cos(an)*r];
  cam.pos=V.add(pos,j);cam.tgt=V.add(V.lerp(tt,gt,e),V.mul(j,.6));cam.fov=(pt?lerp(72,82,sp):lerp(lerp(46,58,e),70,sp*e))*DEG*(1+R.focus*.07);if(CAMDBG)Object.assign(cam,CAMDBG);
  if(Math.abs(P.lean)>.01&&!REDUCE)cam.up=[P.lean*-.05,1,0];else cam.up=[0,1,0]}
let CAMDBG=null;const EMPTY=[];
function frame(dt){camera(dt);const L=[],lights=[];const z=s=>-(s-G.dist),i0=Math.floor(G.dist/CH)-1,n=Math.ceil(QUAL.draw/CH)+1;pN=0;
  for(let i=i0;i<i0+n;i++){const c=chunkAt(i),Z=z(i*CH);const it={k:'st',mesh:c.m,model:M.tr(0,0,Z),zmin:-Z-0<0?Z-CH:Z-CH,zmax:Z,fade:QUAL.draw,two:0};it.zmin=-Z;it.zmax=Z;L.push(mk(c.m,Z,QUAL.draw));if(Z-CH<30&&Z>-85)L.push({...mk(c.d,Z,95),fine:Z<-45});
    if(Z>-75&&Z-CH<8)for(const l of c.L){const q=l[2]+Z;if(q<7&&q>-62)lights.push([l[0],l[1],q,l[3],l[4]])}}
  lights.sort((a,b)=>Math.abs(a[2]+5)-Math.abs(b[2]+5));
  for(const l of lights.slice(0,12)){const f=sat((-l[2])/8);pPush(l[0],l[1]+.1,l[2],1.5,l[4][0]*.10,l[4][1]*.10,l[4][2]*.10,.55*f,0,2)}
  L.push({k:'st',mesh:SKY_,noSh:1,noRefl:1});
  // decorative expresses on the outer line of the bridge
  const train=(e,Z,x,flip)=>{for(let k=0;k<e.n;k++){const q=Z-k*CARL;if(e.dec&&biome(G.dist-q+CARL*.5)!==0)continue;if(q-CARL>14||q<-QUAL.draw)continue;const t={tint:TINT[e.tint]},m=mk(TR.mid,q,0,x);Object.assign(m,t);L.push(m);if(q>-70)L.push({...mk(TR.midD,q,0,x),...t,fine:q<-30});if(e.pant&&k===1)L.push(mk(TR.pant,q-CARL*.3,0,x));if(k===0)L.push({...mk(TR.face,q,0,x),...t});if(k===e.n-1&&q-CARL>-60)L.push({...mk(TR.face,q-CARL,0,x,PI),...t})}
    if(Z<-2.5&&Z>-260&&(!e.dec||biome(G.dist-Z)===0)){const f=sat((-Z-2)/12);for(const s of[-1,1])pPush(x+s*.98,1.56,Z+.42,e.v||e.dec?1.7:.85,1.9,1.45,.95,(e.v||e.dec?.9:.35)*f,0,4)}};
  for(const d of decor){d.dec=1;const Z=z(d.s);if(Z>-QUAL.draw&&Z<120)train(d,Z,d.x)}
  let hl=0;for(const e of G.ent){const Z=z(e.s);if(Z<-QUAL.draw)continue;
    if(e.k==='T'){train(e,Z,e.x);if(e.ramp)L.push(mk(TR.ramp,Z,0,e.x));if(!hl&&Z<-1&&Z>-34&&!e.ramp){hl=1;lights.splice(3,0,[e.x,1.5,Z+1.3,16,[14,10.5,7]])}}
    else if(e.k==='B'){L.push(mk(PRP.low,Z,0,e.x));for(const s of[-.62,.62])if(Z<-1)pPush(e.x+s,1.22,Z+.1,.6,1.6,.7,.2,.6,0,2)}else if(e.k==='H')L.push(mk(PRP.high,Z,0,e.x));
    else if(e.k==='c'||e.k==='b'){L.push({k:'st',mesh:e.k==='c'?PRP.log:PRP.bell,model:M.trs(e.x,1.15+Math.sin(G.t*3)*.1,Z,.25,G.t*2.4,.15,1.25)});if(Z<0)pPush(e.x,1.15,Z-.3,1.5,.9,.5,.14,.7,0,2)}
    else if(Z>-165){const p=e.pose;const act=!e.still&&G.st!=='title';if(e.k==='M')e.still?(poseMonkSpin(p,G.t+e.seed*9),J(p,7,30,0,30),J(p,8,80,0,0),J(p,9,-52,0,0)):poseMonkRun(p,e.ph);else if(e.k==='S')poseMonkSpin(p,G.t+e.seed*9);else if(e.k==='R')e.still?(poseRivalRun(p,.12),p[48]=0):poseRivalRun(p,e.ph);else{e.on&&e.lt<.92?poseLeap(p,e.lt/.92):(poseRivalRun(p,.12))}
      const run=(e.k==='M'||e.k==='R')&&!e.still;let md=M.trs(e.x,e.y,Z,0,PI+(e.x-e.l*LANE)*.35,(e.x-e.l*LANE)*-.09);e.rig.solve(p,md);if(!(e.k==='L'&&e.on&&e.lt<.92)){const m=solePos(e.rig),f=run?.05*Math.max(0,Math.sin(e.ph*TAU*2-2.3)):0;md=M.mul(M.tr(0,e.y+f+.003-m,0),md);e.rig.solve(p,md)}
      L.push({k:'sk',mesh:e.k==='M'||e.k==='S'?CH_M:e.hat?CH_H:CH_R,bones:e.rig.u,zmin:Z-1,zmax:Z+1,mb:.22,fine:Z<-75})}}
  R.lights=lights;
  if(P.hide<=0&&!(P.inv>0&&P.inv<1.3&&Math.floor(P.inv*16)%2)){L.push({k:'sk',mesh:CH_N,bones:P.rig.u,mb:0,wind:clamp(G.speed/16,0,1.4)});for(const r of rib)L.push({k:'st',mesh:r.mesh,mb:0,two:1})}
  let c=0;for(const q of G.coin){const Z=z(q.s);if(Z<-130||c>=400)continue;coinBuf[c*4]=q.x;coinBuf[c*4+1]=q.y;coinBuf[c*4+2]=Z;coinBuf[c*4+3]=G.t*3.4+q.s*.22;c++}if(c){gl.bindBuffer(gl.ARRAY_BUFFER,coinInst);gl.bufferSubData(gl.ARRAY_BUFFER,0,coinBuf,0,c*4);L.push({k:'in',mesh:PRP.coin,inst:c})}
  for(const p of FX){if(p.log){L.push({k:'st',mesh:PRP.log,model:M.trs(p.x,Math.max(.2,p.y),p.z,p.rot,p.rot*.4,0,2)});continue}const f=p.k===3||p.k===0?Math.sin(Math.min(1,p.t*6)*PI/2)*(1-p.t):1-p.t*p.t;pPush(p.x,p.y,p.z,p.s,p.r,p.gc,p.b,p.a*f,p.rot,p.k)}
  const bi=biome(G.dist+25);for(const a of AMB){a.z+=G.dz*1;a.x+=(Math.sin(G.t*1.3+a.p)*.5-.35)*G.dz*.05+Math.sin(G.t+a.p)*.006;a.y-=(.35+.2*Math.sin(G.t*2+a.p))*G.dz*.05;if(a.z>5){a.z-=60;a.x=rnd(-14,14);a.y=rnd(.5,9);a.p=rnd(0,9)}if(a.y<.03)a.y=9;const leaf=bi===2||(bi!==1&&a.p<3.6);const fd=sat((a.z+60)/12)*sat((3.6-a.z)/2);if(leaf)pPush(a.x,a.y,a.z,a.s*(bi===2?1.25:1),1.35,.32,.07,fd,G.t*2.2+a.p*3,1,.35+.65*Math.abs(Math.sin(G.t*3.1+a.p*5)));else pPush(a.x,a.y,a.z,a.s*.32,1.5,.9,.45,.45*fd,0,0)}
  if(bi===1)for(let k=0;k<4;k++){const s=Math.floor(G.dist/26)*26+k*26+13,Z=z(s),x=k%2?5.0:-5.0;if(Z<2)for(let q=0;q<4;q++){const t=(G.t*.35+q/4+k*.3)%1;pPush(x+Math.sin(t*5+q)*.3,t*4.2,Z,.5+t*1.6,.50,.40,.36,.20*Math.sin(t*PI),t*2+q,3)}}
  renderFrame(cam,L,G.dist,G.dz||0,true)}
const mk=(mesh,Z,fade=0,x=0,ry=0)=>{const z0=ry?-mesh.z1:mesh.z0,z1=ry?-mesh.z0:mesh.z1;return{k:'st',mesh,model:ry?M.trs(x,0,Z,0,ry,0):M.tr(x,0,Z),fade,zmin:Z+z0,zmax:Z+z1}};
