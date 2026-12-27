/* ---------- procedural material library: normal.xy, albedo, roughness ---------- */
const DET_N=13;
const FS_DET=`in vec2 uv;out vec4 o;uniform int uL;uniform float uPx;${GN}
vec3 mat(vec2 u){ // height, albedo(.5 neutral), rough(.5 neutral)
 float h=0.,a=.5,r=.5;
 if(uL==0){ // concrete
  float f=fb(u*6.,vec2(6),6),g=fb(u*48.,vec2(48),3);vec3 w=wor(u*40.,vec2(40));float pit=smoothstep(.16,.04,w.x)*step(.72,w.z);
  float cr=abs(fb(u*5.+3.,vec2(5),5)-.5);float crack=smoothstep(.006,.0,cr)*smoothstep(.5,.62,fb(u*3.,vec2(3),2));
  h=f*.4+g*.12-pit*.35-crack*.6;a=.34+f*.26+g*.12-pit*.16-crack*.2;r=.42+f*.25-crack*.1;}
 else if(uL==1){ // painted steel
  float f=fb(u*20.,vec2(20),4),m=fb(u*5.,vec2(5),6);vec2 q=u*vec2(60.,5.);float drip=fb(q,vec2(60,5),4);
  float ch=smoothstep(.76,.80,m+.12*f);h=f*.1-ch*.3;a=.56-ch*.38-smoothstep(.55,.8,drip)*.12;r=.36+f*.12+ch*.4;}
 else if(uL==2){ // brushed steel
  float s=fb(u*vec2(4.,220.),vec2(4,220),4),d=fb(u*7.,vec2(7),5);h=s*.12;a=.40+s*.14+d*.08;r=.34+s*.14+d*.2;}
 else if(uL==3){ // timber, grain along v
  vec2 q=u*vec2(14.,1.);q.x+=1.2*fb(u*vec2(4.,2.),vec2(4,2),4);float g=fb(q*vec2(1,2),vec2(14,2),5),l=fb(u*vec2(110.,5.),vec2(110,5),4);
  float ck=smoothstep(.70,.78,fb(u*vec2(46.,2.)+9.,vec2(46,2),4));h=l*.35+g*.2-ck*.7;a=.30+g*.26+l*.14-ck*.24;r=.58+l*.16;}
 else if(uL==4){ // gravel
  vec3 w=wor(u*22.,vec2(22)),w2=wor(u*41.+.5,vec2(41));float s=sqrt(max(0.,1.-w.x*w.x*2.0)),t=sqrt(max(0.,1.-w2.x*w2.x*2.4));
  h=max(s*1.6,t*.95)+.1*fb(u*90.,vec2(90),2);a=(s*1.6>t*.95?.26+w.z*.38:.2+w2.z*.3)*smoothstep(0.,.35,w.y-w.x+.12);r=.55;}
 else if(uL==5){ // rock
  float f=fb(u*4.,vec2(4),7),g=abs(fb(u*7.+1.7,vec2(7),6)-.5)*2.;h=f*1.6+(1.-g)*.8;a=.28+f*.34+.1*g;r=.6;}
 else if(uL==6){ // twill weave
  vec2 q=u*72.;float t=fract((q.x+q.y)*.5),y=fract(q.x-q.y);float th=sin(t*3.14159)*(.7+.3*sin(y*6.283));
  h=th*.30;a=.40+.14*th+.14*(fb(u*6.,vec2(6),5)-.5);r=.62;}
 else if(uL==7){ // kawara roof tile
  vec2 q=u*vec2(8.,6.);float c=fract(q.x)-.5,v=fract(q.y);float hp=sqrt(max(0.,.25-c*c));h=hp*3.+v*1.4;a=.42+.18*h21(floor(mod(q,vec2(8,6))))-.25*smoothstep(.10,.0,v);r=.4;}
 else if(uL==8){ // bark
  vec2 q=u*vec2(9.,2.);q.x+=.7*fb(u*4.,vec2(4),4);float g=abs(fb(q,vec2(9,2),6)-.5)*2.;h=smoothstep(0.,.5,g)*1.5+.3*fb(u*40.,vec2(40),3);a=.2+.4*smoothstep(0.,.4,g);r=.72;}
 else if(uL==9){ // moss and leaf litter
  float f=fb(u*8.,vec2(8),6),g=fb(u*60.,vec2(60),3);vec3 w=wor(u*26.,vec2(26));h=f*.8+g*.7;a=.24+.36*g+.16*f+(w.z>.8?.14*smoothstep(.4,.1,w.x):0.);r=.72;}
 else if(uL==10){ // hide / skin pores
  vec3 w=wor(u*56.,vec2(56));float f=fb(u*8.,vec2(8),4);h=-smoothstep(.3,.0,w.y-w.x)*.16+f*.08;a=.46+f*.08;r=.44+.1*f;}
 else if(uL==11){ // coursed stone
  vec2 q=u*vec2(4.,8.);float row=floor(q.y);q.x+=.5*mod(row,2.);vec2 c=fract(q)-.5,id=mod(floor(q),vec2(4,8));vec2 e=.5-abs(c)-.02*fb(u*30.,vec2(30),3);
  float m=smoothstep(.0,.07,min(e.x*2.,e.y));float f=fb(u*18.,vec2(18),5);h=m*1.4+f*.5;a=(.28+.22*h21(id+2.)+.2*f)*(.45+.55*m);r=.6;}
 else { // cloth creases
  vec2 q=u*vec2(4.,3.);vec2 wv=vec2(fb(q,vec2(4,3),3),fb(q+5.,vec2(4,3),3));float g=fb(u*vec2(7.,4.)+wv*2.0,vec2(7,4),3);float rr=1.-abs(g-.5)*4.;rr=max(rr,0.);h=rr*rr*2.4+g*1.;a=.42+.16*rr;r=.5;}
 return vec3(h,a,r);}
void main(){vec3 m=mat(uv);float k=1./uPx;float s=uL==7||uL==11||uL==12?.05:uL==4?.06:.035;
 float dx=(mat(fract(uv+vec2(k,0))).x-mat(fract(uv-vec2(k,0))).x)*.5*uPx*s,dy=(mat(fract(uv+vec2(0,k))).x-mat(fract(uv-vec2(0,k))).x)*.5*uPx*s;
 o=vec4(clamp(vec2(-dx,-dy)*.35,-1.,1.)*.5+.5,m.y,m.z);}`;
const FS_NOISE=`in vec2 uv;out vec4 o;${GN}void main(){o=vec4(fb(uv*8.,vec2(8),6),fb(uv*16.+3.,vec2(16),5),fb(uv*32.+7.,vec2(32),4),vn(uv*64.,vec2(64)));}`;
let TX={};
function* makeTextures(){
  const S=QUAL.det,g=gl.TEXTURE_2D_ARRAY,t=gl.createTexture();gl.bindTexture(g,t);
  gl.texStorage3D(g,Math.log2(S)+1,gl.RGBA8,S,S,DET_N);
  gl.texParameteri(g,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(g,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  if(aniso)gl.texParameterf(g,aniso.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(QUAL.aniso,gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
  const p=program(VS_FS,FS_DET,'detail'),f=gl.createFramebuffer();
  for(let i=0;i<DET_N;i++){gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTextureLayer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,t,0,i);gl.viewport(0,0,S,S);gl.disable(gl.DEPTH_TEST);p.use().i('uL',i).f('uPx',S);fsTri();yield}
  gl.bindTexture(g,t);gl.generateMipmap(g);TX.det={t,target:g};
  TX.noise=tex2D(256,256,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,{wrap:gl.REPEAT,mip:true,levels:9});
  const nf=fbo(TX.noise).bind();program(VS_FS,FS_NOISE,'noise').use();fsTri();gl.bindTexture(gl.TEXTURE_2D,TX.noise.t);gl.generateMipmap(gl.TEXTURE_2D);
  yield;TX.sign=signAtlas();yield;TX.leaf=leafAtlas();yield;
  TX.vol=noise3D();yield;
}
/* ---------- signs: 4x4 cells of 256 px ---------- */
const SIGN={};
function signAtlas(){
  const c=document.createElement('canvas');c.width=c.height=2048;const x=c.getContext('2d'),J='"Yu Mincho","Hiragino Mincho ProN","Noto Serif CJK JP","Noto Serif JP","MS Mincho",serif',G='"Yu Gothic","Hiragino Sans","Noto Sans CJK JP","MS Gothic",sans-serif';
  const R=(n,i,j,w,h)=>{SIGN[n]=[i/8,1-(j+h)/8,(i+w)/8,1-j/8];x.save();x.beginPath();x.rect(i*256,j*256,w*256,h*256);x.clip();x.translate(i*256,j*256);return[w*256,h*256]};
  const vert=(n,i,j,txt,bg,fg,sub,frame)=>{const[w,h]=R(n,i,j,1,3);x.fillStyle=bg;x.fillRect(0,0,w,h);x.strokeStyle=frame||fg;x.lineWidth=9;x.strokeRect(16,16,w-32,h-32);x.fillStyle=fg;x.textAlign='center';x.textBaseline='middle';const s=Math.min(180,(h-150)/txt.length);x.font=`900 ${s*.95}px ${J}`;[...txt].forEach((t,k)=>x.fillText(t,w/2,72+s*(k+.5)));x.font=`700 26px ${G}`;x.fillText(sub,w/2,h-46);x.restore()};
  vert('v0',0,0,'龍の湯','#2a0503','#ffb25e','RYU NO YU');vert('v1',1,0,'墨と茶','#04191a','#8ff2dc','SUMI & CHA');vert('v2',2,0,'鍛冶屋','#d9d2c0','#1a1410','KAJIYA','#a02818');vert('v3',3,0,'夜蕎麦','#8d1410','#ffeccd','YORU SOBA');vert('v4',4,0,'影芝居','#0c0a22','#c9a4ff','KAGE SHIBAI');vert('v5',5,0,'灯籠堂','#331402','#ffd48a','TORO DO');vert('v6',6,0,'黒羽薬','#e8e4d6','#0d4a3c','KUROHA','#0d4a3c');vert('v7',7,0,'月見楼','#071025','#ffe9b0','TSUKIMI RO');
  const hor=(n,i,j,w,a,b,bg,fg,ac)=>{const[W,H]=R(n,i,j,w,1);x.fillStyle=bg;x.fillRect(0,0,W,H);if(ac){x.fillStyle=ac;x.fillRect(0,H*.78,W,H*.1)}x.fillStyle=fg;x.textAlign='center';x.textBaseline='middle';x.font=`900 ${H*.42}px ${J}`;x.fillText(a,W/2,H*.34);x.font=`700 ${H*.14}px ${G}`;x.fillText(b.split('').join(' '),W/2,H*.665);x.restore()};
  hor('st0',0,3,3,'黒羽大橋','KUROHA OHASHI','#f0ece0','#15130f','#a32316');hor('st1',3,3,3,'墨田市場','SUMI ICHIBA','#f0ece0','#15130f','#1b5e6b');hor('st2',0,4,3,'霧杉神社','KIRISUGI JINJA','#f0ece0','#15130f','#2f5a2c');
  hor('dest0',3,4,2,'急行 影線','EXPRESS','#080604','#ff9a2e');hor('dest1',5,4,2,'回送','NOT IN SERVICE','#080604','#ff9a2e');
  { const[w,h]=R('banner',7,3,1,4);const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#7d1510');g.addColorStop(1,'#56100c');x.fillStyle=g;x.fillRect(0,0,w,h);x.fillStyle='#e9dcc0';x.fillRect(0,0,14,h);x.fillRect(w-14,0,14,h);
    for(let k=0;k<3;k++){x.save();x.translate(w/2,170+k*330);x.fillStyle='#e9dcc0';x.beginPath();x.arc(0,0,82,0,TAU);x.fill();x.fillStyle='#6d130e';x.beginPath();x.arc(26,-14,66,0,TAU);x.fill();x.fillStyle='#e9dcc0';for(const q of[-26,0,26])x.fillRect(-92,q+96,184,9);x.restore()}x.restore()}
  { const[w,h]=R('lantern',6,3,1,1);x.fillStyle='#ffb468';x.fillRect(0,0,w,h);const g=x.createRadialGradient(w/2,h/2,10,w/2,h/2,180);g.addColorStop(0,'#fff0c8');g.addColorStop(1,'#e2701c');x.fillStyle=g;x.fillRect(0,0,w,h);x.fillStyle='rgba(60,14,4,.35)';for(let k=0;k<12;k++)x.fillRect(0,k*22,w,3);x.fillStyle='#2a0a04';x.font=`900 150px ${J}`;x.textAlign='center';x.textBaseline='middle';x.fillText('影',w*.25,h/2);x.fillText('影',w*.75,h/2);x.restore()}
  { const[w,h]=R('vend',0,5,1,2);x.fillStyle='#dfe9ea';x.fillRect(0,0,w,h);x.fillStyle='#f8ffff';x.fillRect(16,30,w-32,270);const C=['#c4342b','#e6b23a','#2c7d57','#2a5d9c','#efe6d2','#5a3425'];for(let r=0;r<3;r++)for(let k=0;k<7;k++){x.fillStyle=C[(r*3+k*5)%6];x.fillRect(26+k*30,46+r*88,20,60);x.fillStyle='#ff7a30';x.fillRect(28+k*30,112+r*88,16,6)}x.fillStyle='#15222a';x.fillRect(40,400,w-80,70);x.fillStyle='#2b5e66';x.fillRect(16,320,w-32,50);x.restore()}
  { const[w,h]=R('bill0',1,5,3,2);const g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,'#0d2b33');g.addColorStop(1,'#d2622a');x.fillStyle=g;x.fillRect(0,0,w,h);x.fillStyle='#ffdf9e';x.beginPath();x.arc(w*.7,h*.45,120,0,TAU);x.fill();x.fillStyle='#0a1518';for(let k=0;k<6;k++){x.beginPath();x.moveTo(0,h);for(let q=0;q<=w;q+=12)x.lineTo(q,h*(.62+k*.06)-Math.abs(Math.sin(q*.006+k*1.7))*70+k*10);x.lineTo(w,h);x.globalAlpha=.28+k*.1;x.fill()}x.globalAlpha=1;x.fillStyle='#fff3d8';x.textAlign='left';x.font=`900 104px ${J}`;x.fillText('霧の宿',46,140);x.font=`700 34px ${G}`;x.fillText('KIRI NO YADO',52,200);x.restore()}
  { const[w,h]=R('bill1',4,5,3,2);x.fillStyle='#e9e1cf';x.fillRect(0,0,w,h);x.strokeStyle='#17120d';x.lineCap='round';x.lineWidth=58;x.beginPath();x.arc(w*.28,h*.5,140,.5,TAU*.96);x.stroke();x.fillStyle='#17120d';x.font=`900 112px ${J}`;x.textAlign='left';x.fillText('墨一',w*.56,h*.46);x.fillStyle='#a32316';x.fillRect(w*.56,h*.56,66,66);x.fillStyle='#17120d';x.font=`700 32px ${G}`;x.fillText('SUMI ICHI INK CO.',w*.56,h*.78);x.restore()}
  { const[w,h]=R('white',0,7,1,1);x.fillStyle='#fff';x.fillRect(0,0,w,h);x.restore()}
  { const[w,h]=R('plaque',1,7,1,1);x.fillStyle='#17110b';x.fillRect(0,0,w,h);x.strokeStyle='#c79a4a';x.lineWidth=16;x.strokeRect(12,12,w-24,h-24);x.fillStyle='#e3b65f';x.textAlign='center';x.textBaseline='middle';x.font=`900 106px ${J}`;x.fillText('影線',w/2,h/2+6);x.restore()}
  return tex2D(0,0,gl.SRGB8_ALPHA8,gl.RGBA,gl.UNSIGNED_BYTE,{src:c,mip:true,aniso:8});
}
/* ---------- foliage atlas 2x2: maple, cedar spray, grass, petals ---------- */
function leafAtlas(){
  const S=1024,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d'),r=RNG(5);x.clearRect(0,0,S,S);
  const maple=(X,Y,s,a,col)=>{x.save();x.translate(X,Y);x.rotate(a);x.fillStyle=col;x.beginPath();for(let k=0;k<7;k++){const q=(k-3)*.62-PI/2,l=s*(1-.12*Math.abs(k-3));x.lineTo(Math.cos(q-.24)*s*.34,Math.sin(q-.24)*s*.34);x.lineTo(Math.cos(q-.09)*l*.72,Math.sin(q-.09)*l*.72);x.lineTo(Math.cos(q)*l,Math.sin(q)*l);x.lineTo(Math.cos(q+.09)*l*.72,Math.sin(q+.09)*l*.72)}x.closePath();x.fill();x.strokeStyle='rgba(30,5,0,.35)';x.lineWidth=1.5;x.beginPath();x.moveTo(0,s*.35);x.lineTo(0,-s*.8);x.stroke();x.restore()};
  x.save();x.beginPath();x.rect(0,0,512,512);x.clip();x.strokeStyle='#3a2415';x.lineWidth=5;for(let k=0;k<5;k++){x.beginPath();x.moveTo(256,500);x.quadraticCurveTo(256+r.r(-40,40),300,70+k*92,r.r(60,200));x.stroke()}
  for(let k=0;k<150;k++){const a=r()*TAU,d=Math.sqrt(r())*215,b=r.r(105,235)|0;maple(256+Math.cos(a)*d,250+Math.sin(a)*d*.95,r.r(26,44),r()*TAU,`rgb(${b},${b},${b})`)}x.restore();
  x.save();x.beginPath();x.rect(512,0,512,512);x.clip();x.translate(512,0);const spray=(X,Y,a,L,d)=>{const n=d?9:26;for(let k=0;k<n;k++){const t=k/n,px=X+Math.cos(a)*L*t,py=Y+Math.sin(a)*L*t;for(const s of[-1,1]){const b=r.r(80,220)|0;if(!d&&k%2==0&&k>1)spray(px,py,a+s*r.r(.7,1.),L*(.42-.25*t),1);x.strokeStyle=`rgb(${b},${b},${b})`;x.lineWidth=d?5:4;x.beginPath();x.moveTo(px,py);x.lineTo(px+Math.cos(a+s*.7)*(d?20:24),py+Math.sin(a+s*.7)*(d?20:24));x.stroke()}}};
  spray(256,505,-PI/2,480,0);spray(250,500,-PI/2-.55,400,0);spray(262,500,-PI/2+.55,400,0);x.restore();
  x.save();x.translate(0,512);for(let k=0;k<130;k++){const b=r.r(80,225)|0,X=r.r(40,470),l=r.r(150,470);x.strokeStyle=`rgb(${b},${b},${b})`;x.lineWidth=r.r(3,7);x.beginPath();x.moveTo(X,512);x.quadraticCurveTo(X+r.r(-15,15),512-l*.6,clamp(X+r.r(-90,90),8,504),512-l);x.stroke()}x.restore();
  x.save();x.translate(512,512);maple(256,270,225,0,'#dcdcdc');x.restore();
  return tex2D(0,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,{src:c,mip:true,aniso:4});
}
function noise3D(){const N=QUAL.vol,d=new Uint8Array(N*N*N*2),r=RNG(9);
  const pts=f=>{const a=new Float32Array(f*f*f*3);for(let i=0;i<a.length;i++)a[i]=r();return a};
  const wor=(f,P,x,y,z)=>{x*=f;y*=f;z*=f;const X=x|0,Y=y|0,Z=z|0;let m=9;for(let k=-1;k<2;k++)for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const a=(X+i+f)%f,b=(Y+j+f)%f,c=(Z+k+f)%f,q=(a+f*(b+f*c))*3;const dx=X+i+P[q]-x,dy=Y+j+P[q+1]-y,dz=Z+k+P[q+2]-z,e=dx*dx+dy*dy+dz*dz;if(e<m)m=e}return 1-Math.sqrt(m)};
  const g=f=>{const a=new Float32Array(f*f*f);for(let i=0;i<a.length;i++)a[i]=r();return a};const vn=(f,G,x,y,z)=>{x*=f;y*=f;z*=f;const X=x|0,Y=y|0,Z=z|0,s=t=>t*t*(3-2*t),u=s(x-X),v=s(y-Y),w=s(z-Z),A=(i,j,k)=>G[(X+i)%f+f*((Y+j)%f+f*((Z+k)%f))];return lerp(lerp(lerp(A(0,0,0),A(1,0,0),u),lerp(A(0,1,0),A(1,1,0),u),v),lerp(lerp(A(0,0,1),A(1,0,1),u),lerp(A(0,1,1),A(1,1,1),u),v),w)};
  const P=[4,8,16].map(f=>[f,pts(f)]),Gs=[4,8,16].map(f=>[f,g(f)]);
  for(let k=0,o=0;k<N;k++)for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=i/N,y=j/N,z=k/N;let w=0,v=0,a=.6;for(let q=0;q<3;q++){w+=a*wor(P[q][0],P[q][1],x,y,z);v+=a*vn(Gs[q][0],Gs[q][1],x,y,z);a*=.45}w/=.99;v/=.99;d[o++]=clamp(255*(v*.45+w*.6),0,255);d[o++]=clamp(255*w,0,255)}
  const t=gl.createTexture(),T=gl.TEXTURE_3D;gl.bindTexture(T,t);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage3D(T,0,gl.RG8,N,N,N,0,gl.RG,gl.UNSIGNED_BYTE,d);gl.pixelStorei(gl.UNPACK_ALIGNMENT,4);
  for(const p of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(T,p,gl.LINEAR);return{t,target:T}}

/* ---------- sky: single-scatter atmosphere + ray-marched cloud deck, baked once ---------- */
const FS_SKYBAKE=`in vec2 uv;out vec4 o;uniform vec3 uSun;uniform sampler3D uVol;uniform sampler2D uNoise;uniform float uSteps;${GN}
const float RE=6360e3,RA=6420e3;const vec3 BR=vec3(5.8e-6,13.5e-6,33.1e-6);const float BM=9e-6;
float ext(vec3 p,vec3 d,float R){float b=dot(p,d),c=dot(p,p)-R*R;return -b+sqrt(max(0.,b*b-c));}
vec3 atmo(vec3 d,out vec3 T){vec3 p=vec3(0,RE+60.,0);d.y=max(d.y,.004);d=normalize(d);float L=ext(p,d,RA),st=L/18.;vec3 sr=vec3(0),sm=vec3(0);float or=0.,om=0.;
 for(int i=0;i<18;i++){vec3 q=p+d*(float(i)+.5)*st;float h=length(q)-RE,hr=exp(-h/8000.)*st,hm=exp(-h/1200.)*st;or+=hr;om+=hm;float l=ext(q,uSun,RA)/8.,a=0.,b=0.;for(int j=0;j<8;j++){float hh=length(q+uSun*(float(j)+.5)*l)-RE;a+=exp(-hh/8000.)*l;b+=exp(-hh/1200.)*l;}
 vec3 t=exp(-(BR*(or+a)+BM*1.1*(om+b)));sr+=t*hr;sm+=t*hm;}
 float mu=dot(d,uSun),g=.77;float pr=.0597*(1.+mu*mu),pm=.1194*((1.-g*g)*(1.+mu*mu))/((2.+g*g)*pow(1.+g*g-2.*g*mu,1.5));T=exp(-(BR*or+BM*1.1*om));return (sr*BR*pr+sm*BM*pm)*22.;}
float dens(vec3 p,float lod){float h=(p.y-1300.)/1500.;if(h<0.||h>1.)return 0.;vec2 w=p.xz*.000042;float cov=textureLod(uNoise,w+.31,0.).x;cov=smoothstep(.40,.66,cov+.10*(textureLod(uNoise,w*3.1,0.).y-.5));
 float shape=smoothstep(0.,.10,h)*smoothstep(1.,.35,h);float b=textureLod(uVol,p*.00021,0.).x;float d=b*shape-(1.-cov*.68);if(d<=0.)return 0.;
 if(lod<.5){float e=textureLod(uVol,p*.0011,0.).y;d-=(1.-e)*.17;e=textureLod(uVol,p*.0043,0.).y;d-=(1.-e)*.05;}return max(d,0.)*3.2;}
float ridge(float a,float s,float amp){float x=a*s;return amp*(.55*fb(vec2(x,1.7),vec2(4096),6)+.45*(1.-abs(fb(vec2(x*2.3,9.1),vec2(4096),5)*2.-1.)));}
void main(){float az=(uv.x-.5)*6.2831853,el=uv.y*uv.y*1.5707963;vec3 d=vec3(sin(az)*cos(el),sin(el),-cos(az)*cos(el));
 vec3 T;vec3 sky=atmo(d,T);sky*=mix(vec3(1.12,.78,.88),vec3(1),smoothstep(.02,.45,el));sky=sky/(1.+max(0.,dot(sky,vec3(.33))-1.2)*.55);
 vec3 tr;vec3 hz=atmo(normalize(vec3(d.x,.03,d.z)),tr)*vec3(1.12,.78,.88);hz=hz/(1.+max(0.,dot(hz,vec3(.33))-1.)*.7);
 float mu=dot(d,uSun);float alpha=1.;
 { // high cirrus
  float t=9000./max(d.y+.02,.03);vec2 q=d.xz*t*.000022;vec2 wv=texture(uNoise,q*.6).xy-.5;float c=texture(uNoise,q*vec2(.5,1.9)+wv*.35).x*.6+texture(uNoise,q*vec2(1.3,5.)+wv*.8).y*.4;c=smoothstep(.50,.78,c)*smoothstep(.02,.16,d.y)*.55;
  vec3 cc=vec3(1.5,.92,.62)*(.55+2.2*pow(max(mu,0.),6.))+vec3(.10,.13,.2);sky=mix(sky,cc,c);alpha*=1.-c*.4;}
 float t0=1300./max(d.y,.012),t1=2800./max(d.y,.012);t1=min(t1,t0+16000.);
 if(d.y>.015){float n=uSteps,st=(t1-t0)/n,tt=t0+st*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));float Tr=1.;vec3 L=vec3(0);
  float g=.52,g2=-.2;float ph=.75*(1.-g*g)/pow(1.+g*g-2.*g*mu,1.5)+.25*(1.-g2*g2)/pow(1.+g2*g2-2.*g2*mu,1.5);ph=min(ph,2.1)*.30;
  for(float i=0.;i<n;i++){vec3 p=d*tt;float de=dens(p,0.);if(de>.001){float od=0.;for(int j=1;j<=6;j++){float s=float(j*j)*16.;od+=dens(p+uSun*s,j>4?1.:0.)*(j<3?40.:90.+20.*float(j));}
    float be=exp(-od*.030)+.32*exp(-od*.007);float pw=1.-.7*exp(-de*18.);float h=(p.y-1300.)/1500.;vec3 S=vec3(15.,8.8,5.0)*be*ph*pw+mix(vec3(.18,.17,.24),vec3(.40,.44,.62),h)*.85;
    float a=exp(-de*st*.012);L+=Tr*(1.-a)*S;Tr*=a;if(Tr<.01)break;}tt+=st;}
  float far=exp(-t0*.000042);sky=mix(sky,sky*Tr+L*vec3(1.,.96,.94),far);alpha*=mix(1.,Tr,far);}
 // layered ridgelines on the horizon
 for(int i=0;i<4;i++){float k=float(3-i);float hgt=ridge(az+20.+k*7.,5.+4.*(3.-k),.115-.019*(3.-k))-.012;float m=smoothstep(hgt+.0012,hgt-.0012,el);vec3 mc=mix(hz*.92,vec3(.045,.06,.085),.20+.17*(3.-k));mc=mix(mc,hz,.4*smoothstep(hgt,0.,el));sky=mix(sky,mc,m);alpha*=1.-m;}
 o=vec4(max(sky,0.),alpha);}`;
const SKYF=`uniform sampler2D uPano;vec4 pano(vec3 d){float el=asin(clamp(d.y,0.,1.));return textureLod(uPano,vec2(atan(d.x,-d.z)/6.2831853+.5,sqrt(el/1.5707963)),0.);}`;
const FS_ENV=`in vec2 uv;out vec4 o;uniform vec3 uF,uR,uU;uniform vec3 uSun;${SKYF}void main(){vec2 p=uv*2.-1.;vec3 d=normalize(uF+uR*p.x+uU*p.y);vec3 c=min(pano(d).rgb,vec3(9.));
 vec3 hz=pano(normalize(vec3(d.x,.06,d.z))).rgb;vec3 g=mix(hz*.55,vec3(.10,.085,.085)+hz*.05,smoothstep(0.,-.35,d.y));c=mix(c,g,smoothstep(.02,-.04,d.y));o=vec4(c,1);}`;
const FS_PREF=`in vec2 uv;out vec4 o;uniform vec3 uF,uR,uU;uniform float uRg;uniform samplerCube uEnv;${GN}void main(){vec2 p=uv*2.-1.;vec3 N=normalize(uF+uR*p.x+uU*p.y);vec3 u=normalize(cross(abs(N.y)<.9?vec3(0,1,0):vec3(1,0,0),N)),v=cross(N,u);vec3 s=vec3(0);float w=0.;float a=uRg*uRg;
 for(int i=0;i<96;i++){vec2 x=vec2((float(i)+.5)/96.,fract(float(i)*.61803399));float ct=sqrt((1.-x.x)/(1.+(a*a-1.)*x.x)),st=sqrt(1.-ct*ct),f=6.2831853*x.y;vec3 H=normalize(u*cos(f)*st+v*sin(f)*st+N*ct);vec3 L=reflect(-N,H);float nl=dot(N,L);if(nl>0.){s+=textureLod(uEnv,L,1.5+uRg*2.5).rgb*nl;w+=nl;}}o=vec4(s/max(w,.001),1);}`;
const FACES=()=>[[1,0,0,0,0,-1,0,-1,0],[-1,0,0,0,0,1,0,-1,0],[0,1,0,1,0,0,0,0,1],[0,-1,0,1,0,0,0,0,-1],[0,0,1,1,0,0,0,-1,0],[0,0,-1,-1,0,0,0,-1,0]];
function* makeSky(){
  const W=QUAL.sky,H=W/4;TX.pano=tex2D(W,H,gl.RGBA16F,gl.RGBA,gl.HALF_FLOAT,{wrapS:gl.REPEAT});const f=fbo(TX.pano);const p=program(VS_FS,FS_SKYBAKE,'skybake');
  const n=QUAL.skyTiles;gl.enable(gl.SCISSOR_TEST);
  for(let i=0;i<n;i++){f.bind();p.use().v3('uSun',SUN).t('uVol',TX.vol).t('uNoise',TX.noise).f('uSteps',QUAL.skySteps);gl.disable(gl.DEPTH_TEST);gl.scissor(Math.floor(W*i/n),0,Math.ceil(W/n)+1,H);fsTri();yield}
  gl.disable(gl.SCISSOR_TEST);
  {const g=fbo(tex2D(W,H,gl.RGBA16F,gl.RGBA,gl.HALF_FLOAT,{wrapS:gl.REPEAT})).bind();program(VS_FS,`in vec2 uv;out vec4 o;uniform sampler2D uT;uniform vec2 uPx;void main(){vec4 c=texture(uT,uv);float lc=log(1.+dot(c.rgb,vec3(1)));vec4 s=vec4(0);float w=0.;for(int y=-3;y<=3;y++)for(int x=-3;x<=3;x++){vec4 t=texture(uT,uv+vec2(x,y)*uPx);float d=log(1.+dot(t.rgb,vec3(1)))-lc;float k=exp(-float(x*x+y*y)*.16)*exp(-d*d*14.);s+=t*k;w+=k;}o=s/w;}`,'skyblur').use().t('uT',TX.pano).v2('uPx',1/W,1/H);fsTri();TX.pano=g.color;yield}
  const mk=(S,lv)=>{const t=gl.createTexture(),g=gl.TEXTURE_CUBE_MAP;gl.bindTexture(g,t);gl.texStorage2D(g,lv,gl.RGBA16F,S,S);gl.texParameteri(g,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(g,gl.TEXTURE_MAG_FILTER,gl.LINEAR);return{t,target:g}};
  const a=mk(128,8),b=mk(128,7),fb=gl.createFramebuffer();const pe=program(VS_FS,FS_ENV,'env'),pp=program(VS_FS,FS_PREF,'pref');
  const face=(P,T,i,l,S)=>{const F=FACES()[i];gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_CUBE_MAP_POSITIVE_X+i,T.t,l);gl.viewport(0,0,S,S);P.v3('uF',F.slice(0,3)).v3('uR',F.slice(3,6)).v3('uU',F.slice(6,9));fsTri()};
  pe.use().t('uPano',TX.pano);for(let i=0;i<6;i++)face(pe,a,i,0,128);gl.bindTexture(a.target,a.t);gl.generateMipmap(a.target);
  for(let l=0;l<7;l++){pp.use().t('uEnv',a).f('uRg',Math.max(.03,l/6));for(let i=0;i<6;i++)face(pp,b,i,l,128>>l);yield}
  TX.env=b;
}
