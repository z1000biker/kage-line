/* material layers >=16 are special */
const MT={CONC:0,PAINT:1,STEEL:2,WOOD:3,GRAVEL:4,ROCK:5,FAB:6,ROOF:7,BARK:8,MOSS:9,SKIN:10,STONE:11,FOLD:12,FACADE:16,EMIT:17,SIGN:18,LEAF:19,LAMP:20,GROUND:21,TWIN:22,GLASS:23,CLOTHSIGN:24,LACQ:25};
const VS_MAIN=`
layout(location=0) in vec3 aPos;layout(location=1) in vec4 aNor;layout(location=2) in vec4 aCol;layout(location=3) in vec4 aMat;layout(location=4) in vec2 aUV;
#ifdef SKIN
layout(location=5) in vec4 aBI;layout(location=6) in vec4 aBW;uniform vec4 uB[48];
#endif
#ifdef INST
layout(location=7) in vec4 aInst;
#endif
uniform mat4 uVP,uModel;uniform float uTime,uWind;uniform vec3 uCam;
out vec3 vP,vL,vN,vNB;out vec4 vC;flat out vec4 vM;out vec2 vUV;
void main(){vec3 p=aPos,n=aNor.xyz;vL=p;vNB=n;
#ifdef SKIN
 float fl=aMat.w/255.;p+=fl*uWind*vec3(sin(uTime*13.+p.y*14.+p.x*9.)*.022,sin(uTime*11.+p.x*17.)*.008,sin(uTime*15.+p.y*11.+p.x*12.)*.040+.012);
 ivec4 b=ivec4(aBI)*3;vec4 w=aBW/dot(aBW,vec4(1));vec4 q=vec4(p,1);
 vec4 r0=uB[b.x]*w.x+uB[b.y]*w.y+uB[b.z]*w.z+uB[b.w]*w.w,r1=uB[b.x+1]*w.x+uB[b.y+1]*w.y+uB[b.z+1]*w.z+uB[b.w+1]*w.w,r2=uB[b.x+2]*w.x+uB[b.y+2]*w.y+uB[b.z+2]*w.z+uB[b.w+2]*w.w;
 p=vec3(dot(r0,q),dot(r1,q),dot(r2,q));n=vec3(dot(r0.xyz,n),dot(r1.xyz,n),dot(r2.xyz,n));
#elif !defined(INST)
 if(aMat.w>0.){float k=aMat.w/255.;float t=uTime*(aMat.x>23.5?3.6:1.9);p+=k*vec3(sin(t+p.y*1.7+p.z*.8),.35*sin(t*1.3+p.x*2.),cos(t*.9+p.y*2.1+p.x))*(aMat.x>23.5?.30:.11);}
#endif
#ifdef INST
 float a=aInst.w,c=cos(a),s=sin(a);p=vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z)+aInst.xyz;n=vec3(c*n.x+s*n.z,n.y,-s*n.x+c*n.z);
#endif
 vec4 wp=uModel*vec4(p,1);vP=wp.xyz;vN=mat3(uModel)*n;vC=aCol;vM=aMat;vUV=aUV;gl_Position=uVP*wp;
#ifdef SHADOW
 gl_Position.z=max(gl_Position.z,-gl_Position.w);
#endif
}`;
const FS_SHADOW=`in vec3 vP,vL,vN,vNB;in vec4 vC;flat in vec4 vM;in vec2 vUV;uniform sampler2D uLeaf;void main(){if(int(vM.x+.5)==19&&textureLod(uLeaf,vUV,1.).a<.4)discard;}`;
const G_LIGHT=`
uniform vec3 uCam,uSun,uSunC;uniform mat4 uSM0,uSM1;uniform highp sampler2DShadow uSh0,uSh1;uniform samplerCube uEnv;uniform float uTime,uAmb;uniform vec4 uLP[6];uniform vec3 uLC[6];
const float PI=3.14159265;
float shadow(vec3 P,vec3 N){
 vec3 q=P+N*.035;vec4 s=uSM0*vec4(q,1);vec3 c=s.xyz*.5+.5;
 if(all(greaterThan(c.xy,vec2(.01)))&&all(lessThan(c.xy,vec2(.99)))&&c.z<1.){float t=1./float(textureSize(uSh0,0).x),a=0.;
#ifdef REFL
  return textureLod(uSh0,vec3(c.xy,c.z-.0006),0.);
#else
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++)a+=textureLod(uSh0,vec3(c.xy+vec2(x,y)*t*1.35,c.z-.0005),0.);return a/9.;
#endif
 }
 q=P+N*.16;s=uSM1*vec4(q,1);c=s.xyz*.5+.5;if(any(lessThan(c.xy,vec2(.005)))||any(greaterThan(c.xy,vec2(.995)))||c.z>1.)return 1.;
 float t=1./float(textureSize(uSh1,0).x);float a=textureLod(uSh1,vec3(c.xy+vec2(-.6,-.4)*t,c.z-.0009),0.)+textureLod(uSh1,vec3(c.xy+vec2(.6,.4)*t,c.z-.0009),0.);
 return a*.5;}
vec3 fogIt(vec3 col,vec3 P){vec3 d=P-uCam;float l=length(d);d/=l;float e=1.-exp(-max(l-10.,0.)*.00125);float mu=max(dot(d,uSun),0.);
 vec3 f=textureLod(uEnv,normalize(vec3(d.x,max(d.y,.05)+.05,d.z)),3.2).rgb*.86+vec3(1.,.50,.22)*pow(mu,14.)*.34;return mix(col,f,e);}
vec2 envAB(float r,float nv){vec4 c=r*vec4(-1.,-.0275,-.572,.022)+vec4(1.,.0425,1.04,-.04);float a=min(c.x*c.x,exp2(-9.28*nv))*c.x+c.y;return vec2(-1.04,1.04)*a+c.zw;}
float ggx(float nh,float r){float a=r*r;a*=a;float d=nh*nh*(a-1.)+1.;return a/(PI*d*d);}
vec3 lit(vec3 P,vec3 N,vec3 V,vec3 alb,float r,float m,float ao,float sh,float sheen,float sss,vec3 spOver,float spW){
 r=clamp(r,.045,1.);vec3 F0=mix(vec3(.04),alb,m),D=alb*(1.-m);float nv=max(dot(N,V),.001);
 vec3 L=uSun,H=normalize(L+V);float nl=dot(N,L),nh=max(dot(N,H),0.),vh=max(dot(V,H),0.);
 vec3 F=F0+(1.-F0)*pow(1.-vh,5.);float k=(r+1.);k=k*k*.125;float nl0=max(nl,0.);float G=.25/((nl0*(1.-k)+k)*(nv*(1.-k)+k));
 vec3 wrap=vec3(max((nl+sss*vec3(.55,.22,.14))/(1.+sss*vec3(.55,.22,.14)),vec3(0)));
 vec3 o=(D/PI*wrap*(1.-F)+min(ggx(nh,r)*G,60.)*F*nl0)*uSunC*sh;
 o+=sheen*.55*pow(1.-nv,3.)*(.25+.75*max(dot(-V,L),0.))*sh*uSunC*D*.9;
 vec3 irr=textureLod(uEnv,N,5.2).rgb;irr=irr*1.15+vec3(.065,.072,.095);vec2 ab=envAB(r,nv);
 vec3 R=reflect(-V,N);vec3 sp=textureLod(uEnv,R,r*6.).rgb;float so=clamp(pow(nv+ao,2.)-1.+ao,0.,1.);sp=mix(sp*so*(.35+.65*uAmb),spOver,spW);
 o+=(irr*D*ao*uAmb+sp*(F0*ab.x+ab.y));o+=sheen*irr*D*pow(1.-nv,2.)*ao;
#ifdef SKIN
 o+=D*vec3(.62,.60,.66)*(.30+.70*max(dot(N,vec3(-.32,.42,.85)),0.))*ao*.62;{vec3 h=normalize(vec3(-.32,.42,.85)+V);o+=ggx(max(dot(N,h),0.),max(r,.22))*(F0+.04)*.16;}
#endif
#ifndef REFL
 for(int i=0;i<6;i++){vec3 l=uLP[i].xyz-P;float d2=dot(l,l),w=max(0.,1.-d2/(uLP[i].w*uLP[i].w));if(w<=0.)continue;float at=w*w/(d2+.6);l*=inversesqrt(d2);float n=max(dot(N,l),0.);vec3 h=normalize(l+V);
  o+=uLC[i]*at*n*(D/PI+ggx(max(dot(N,h),0.),max(r,.12))*.08*(F0+.96*pow(1.-max(dot(V,h),0.),5.)));}
#endif
 return o;}`;
const FS_MAIN=`in vec3 vP,vL,vN,vNB;in vec4 vC;flat in vec4 vM;in vec2 vUV;layout(location=0) out vec4 o;
uniform highp sampler2DArray uDet;uniform sampler2D uSign,uLeaf,uRefl,uNoise;uniform vec2 uRes;uniform vec4 uTint;uniform float uMB,uFade,uReflOn,uWet,uWZ;uniform mat4 uModel;
${GN}${G_LIGHT}
vec3 pert(vec3 N,vec3 p1,vec3 p2,vec2 uv,vec2 n){vec2 a=dFdx(uv),b=dFdy(uv);vec3 q2=cross(p2,N),q1=cross(N,p1);vec3 T=q2*a.x+q1*b.x,B=q2*a.y+q1*b.y;float iv=inversesqrt(max(dot(T,T),dot(B,B))+1e-24);return normalize(N+(T*n.x+B*n.y)*iv);}
const float SC[13]=float[13](.32,.5,.5,.42,.75,.22,5.,.5,.5,.33,6.,.27,1.6);
const float NS[13]=float[13](1.0,.7,.6,1.1,1.7,1.7,.9,1.2,1.7,1.7,.7,1.4,1.2);
// room behind glass: p inside cell (metres), d direction with +z into the wall
vec3 room(vec2 p,vec3 sz,vec3 d,float id,float lit,vec3 warm){vec3 t3=vec3(d.x>0.?(sz.x-p.x)/d.x:-p.x/min(d.x,-1e-4),d.y>0.?(sz.y-p.y)/d.y:-p.y/min(d.y,-1e-4),sz.z/max(d.z,1e-4));float t=min(t3.x,min(t3.y,t3.z));vec3 h=vec3(p,0)+d*t;
 vec3 c;if(t==t3.z){c=mix(vec3(.36,.30,.23),vec3(.5,.46,.4),h11(id*7.1));vec2 q=h.xy/sz.xy;float f=step(.12,q.x)*step(q.x,.46)*step(.45,q.y)*step(q.y,.78);float ty=h11(id*2.3);if(ty<.38){vec2 g=abs(fract(q*vec2(6.,5.))-.5);float ln=smoothstep(.44,.47,max(g.x,g.y));c=mix(vec3(.86,.74,.55),vec3(.13,.07,.04),max(ln,step(q.y,.12)))*(.55+.6*q.y);}
   else if(ty<.72){float sy=fract(q.y*4.5),bx=floor(q.x*13.),b=h21(vec2(bx,floor(q.y*4.5)+id*9.));vec3 bk=mix(vec3(.42,.12,.07),mix(vec3(.55,.42,.22),vec3(.12,.24,.26),step(.6,b)),step(.3,b));c=mix(vec3(.12,.075,.045),bk,step(sy,.35+.5*b)*step(.12,fract(q.x*13.)));}
   else{c=mix(c,vec3(h11(id*3.),h11(id*5.),h11(id*9.))*.5,f);c*=1.-.72*step(q.y,.34)*step(.35,fract(q.x*1.3+id));}
   vec2 pp=vec2((q.x-.25-.5*h11(id*4.4))*sz.x,q.y*sz.y);float pe=max(step(length(pp-vec2(0,1.55)),.13),step(abs(pp.x),.23)*step(pp.y,1.38));c=mix(c,c*.08,pe*step(.55,h11(id*6.6)));}
 else if(t==t3.y)c=d.y>0.?vec3(.6)+3.*step(abs(h.x/sz.x-.5),.12)*step(abs(h.z/sz.z-.5),.3)*lit:vec3(.20,.13,.08);else{float po=step(.86,fract(h.z*.9)),rl=step(abs(h.y-1.05),.05);c=mix(vec3(.44,.38,.31),vec3(.16,.09,.05),max(max(po,rl),step(h.y,1.)*.75));}
 float fall=1.5/(1.+.34*dot(h-vec3(sz.x*.5,sz.y,sz.z*.5),h-vec3(sz.x*.5,sz.y,sz.z*.5)));return c*(lit*warm*fall+.035);}
void main(){
 vec3 P=vP,V=normalize(uCam-P);float dc=length(uCam-P);
#ifdef REFL
 if(P.y<-.01)discard;
#endif
 float fd=uFade>0.?smoothstep(uFade,uFade*.86,-P.z):1.;if(fd<1.&&fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>=fd)discard;
 int ly=int(vM.x+.5);vec3 N=normalize(vN);
 float rough=vM.y/255.,metal=vM.z/255.;vec3 alb=vC.rgb*vC.rgb*(vC.rgb*.305+.682)+vC.rgb*.0125;if(uTint.a>0.&&vC.a<.5)alb=uTint.rgb*dot(alb,vec3(1.1));
 float ao=1.,sheen=0.,sss=0.,spW=0.;vec3 em=vec3(0),spO=vec3(0);float trans=0.;
 vec3 p1=dFdx(P),p2=dFdy(P);vec2 u1=dFdx(vUV),u2=dFdy(vUV);
 if(ly==19){vec4 t=texture(uLeaf,vUV);float a=t.a;a*=1.+max(0.,log2(max(length(u1),length(u2))*1024.))*.22;if(a<.42)discard;if(!gl_FrontFacing)N=-N;alb*=t.r*1.5;trans=1.;rough=.55;ao=.5+.5*vC.a;}
 else{
#ifdef SKIN
 if(!gl_FrontFacing)N=-N;
#endif
 }
#ifdef SKIN
 if(ly<13){vec3 w=pow(abs(vNB),vec3(5.));w/=w.x+w.y+w.z;vec4 t=vec4(0);float s=SC[ly],ns=NS[ly];float lod=1.;vec3 N0=N;
  vec2 uvs[3]=vec2[3](vL.zy*s,vL.xz*s,vL.xy*s);vec2 cr[3]=vec2[3](vL.zy*1.5,vL.xz*1.5,vL.xy*1.5);
  vec2 dx[3],dy[3],ex[3],ey[3];for(int i=0;i<3;i++){dx[i]=dFdx(uvs[i]);dy[i]=dFdy(uvs[i]);ex[i]=dFdx(cr[i]);ey[i]=dFdy(cr[i]);}
  vec3 pn=vec3(0);
  for(int i=0;i<3;i++){if(w[i]<.04)continue;vec4 a=textureGrad(uDet,vec3(uvs[i],ly),dx[i],dy[i]);t+=a*w[i];pn+=(pert(N0,p1,p2,uvs[i],(a.xy*2.-1.)*ns)-N0)*w[i];
   if(ly==6){vec4 c=textureGrad(uDet,vec3(cr[i],12.),ex[i],ey[i]);pn+=(pert(N0,p1,p2,cr[i],(c.xy*2.-1.)*.55)-N0)*w[i];t.z*=mix(1.,.62+c.z*.8,w[i]);}}
  N=normalize(N0+pn);alb*=t.z*2.;rough=clamp(rough+(t.w-.5)*.5,.08,1.);
  if(ly==6||ly==12)sheen=1.;if(ly==10)sss=1.;if(ly==1){float e=smoothstep(.36,.2,t.z);metal=mix(metal,.8,e*.7);}}
 else if(ly==25){rough=.16+.1*texture(uNoise,vL.xy*3.+vL.z).x;}
#else
 if(ly<13){vec2 uv=vUV*SC[ly];vec4 t=texture(uDet,vec3(uv,ly));vec4 mc=texture(uNoise,vUV*.021+vC.rg);
  N=pert(N,p1,p2,uv,(t.xy*2.-1.)*NS[ly]);float mac=.72+.56*mc.x;alb*=t.z*2.*mac;rough=clamp(rough+(t.w-.5)*.7+(mc.y-.5)*.3,.08,1.);
  if(ly==1){float ru=smoothstep(.34,.18,t.z)*smoothstep(.42,.66,mc.x+.10)*.38;alb=mix(alb,vec3(.13,.045,.016)*(.5+mc.y),ru);rough=mix(rough,.85,ru);metal=mix(metal,.25,ru);float st=smoothstep(.55,.75,texture(uNoise,vUV*vec2(.35,.02)).y);alb*=1.-.35*st;}
  float up=max(N.y,0.);float w=uWet*up*smoothstep(.3,.62,mc.z*.6+mc.x*.5);if(ly<6||ly==11||ly==7){alb*=1.-.45*w;rough=mix(rough,.10,w*.85);}
 }
 else if(ly==16){ // facade with parallax rooms
  float seed=floor(vC.a*255.+.5);float r1=h11(seed+1.3),r2=h11(seed+8.7),r3=h11(seed+4.1);vec2 cs=vec2(mix(1.5,3.4,r1),mix(3.1,3.7,r2));vec2 q=vUV/cs,id=floor(q),f=fract(q);
  vec2 lo=r3<.33?vec2(.04,.10):r3<.66?vec2(.17,.26):vec2(.10,.05),hi=r3<.33?vec2(.96,.90):r3<.66?vec2(.83,.84):vec2(.90,.95);
  vec2 fw=max(fwidth(q),1e-4);vec2 a=smoothstep(lo-fw,lo+fw,f)*(1.-smoothstep(hi-fw,hi+fw,f));float win=a.x*a.y;float far=smoothstep(.22,.7,max(fw.x,fw.y));
  float area=(hi.x-lo.x)*(hi.y-lo.y);float mull=max(smoothstep(.02+fw.x,.02,abs(f.x-.5)),smoothstep(.014+fw.y,.014,abs(f.y-mix(.36,.62,r1))))*step(r3,.85);win*=1.-mull*(1.-far);
  float rid=h21(id+seed*1.7);float lt=step(.66-.16*r2,rid);float cool=step(.8,h11(rid*31.));vec3 warm=mix(vec3(2.6,1.42,.56),vec3(1.6,1.9,1.9),cool)*(.6+.8*h11(rid*17.));
  vec3 T=abs(N.x)>abs(N.z)?vec3(0,0,1):vec3(1,0,0);vec3 vd=-V;vec3 d=vec3(dot(vd,T),vd.y,max(dot(vd,-N),.03));vec3 rm=far<.99?room(f*cs,vec3(cs,4.5),d,rid*91.,lt,warm):vec3(0);
  float cur=step(.45,h11(rid*53.))*step(f.x*(rid>.5?1.:-1.)+(rid>.5?0.:1.),.18+.25*h11(rid*77.));rm=mix(rm,vec3(.5,.42,.32)*(lt*warm*.38+.05),cur);
  vec3 av=vec3(.05,.04,.035)+vec3(.95,.52,.22)*.22;rm=mix(rm,av,far);win=mix(win,area,far);
  vec4 t=texture(uDet,vec3(vUV*.3,r1>.5?0.:11.));vec4 mc=texture(uNoise,vUV*.013+r1);vec3 wn=pert(N,p1,p2,vUV*.3,(t.xy*2.-1.)*.8);
  float sill=smoothstep(.0,.03,f.y)*.35+.65;alb*=t.z*2.*(.6+.7*mc.x)*mix(sill,1.,far);alb*=1.-.4*smoothstep(.5,.75,texture(uNoise,vUV*vec2(.4,.03)).x);
  N=normalize(mix(wn,N,win));alb*=1.-win;em=rm*win;rough=mix(rough,.05+.02*r2,win);metal=0.;
  vec2 wob=(h22(id+seed)-.5)*.02*(1.-far);N=normalize(N+T*wob.x+vec3(0,wob.y,0));}
 else if(ly==17){em=alb*vM.y*.05;alb*=.2;}
 else if(ly==18){vec4 t=texture(uSign,vUV);alb=t.rgb*.5;em=t.rgb*vM.y*.022;rough=.25;metal=0.;}
 else if(ly==24){vec4 t=texture(uSign,vUV);alb=t.rgb;rough=.8;sheen=1.;trans=.8;if(!gl_FrontFacing)N=-N;}
 else if(ly==20){vec4 t=texture(uSign,vUV);em=t.rgb*t.rgb*vM.y*.03;alb=t.rgb*.4;rough=.6;}
 else if(ly==22){ // carriage window
  vec2 cs=vec2(3.,2.1);vec2 c=vUV/cs;vec2 id=floor(c);vec3 T=vec3(0,0,1);vec3 d=vec3(-V.z,-V.y,max(dot(V,N),.05));vec3 w=vec3(2.4,1.75,1.0);vec3 rm=room(fract(c)*cs,vec3(cs,2.4),d,h21(id)*40.,1.,w);
  vec2 q=vUV+d.xy/d.z*.55;float k=floor(q.x/.62);float hx=fract(q.x/.62)-.5;float pr=h11(k*3.7+floor(uTint.r*90.));float hd=.88+.16*h11(k*9.1);float pe=step(.42,pr)*max(step(length(vec2(hx*.62,q.y-hd)),.115),step(abs(hx*.62),.21)*step(q.y,hd-.13));rm=mix(rm,vec3(.05,.035,.03)*(1.+h11(k)),pe);
  em=rm*.9;alb=vec3(0.);rough=.04;metal=0.;}
 else if(ly==23){alb=vec3(.012,.016,.02);rough=.05;metal=0.;}
 else if(ly==25){alb*=.8+.4*texture(uNoise,vUV*.4).x;vec4 n=texture(uNoise,vUV*3.);rough=clamp(rough+(n.y-.5)*.22,.06,1.);}
#endif
#ifndef REFL
#ifndef SKIN
 if(ly==21){ // rain-soaked slab track
  float X=vL.x,Z=vL.z;float lx=abs(mod(X+1.65,3.3)-1.65);float tr=smoothstep(1.27,1.23,lx)*step(abs(X),5.0);if(abs(X)>8.){tr=smoothstep(1.27,1.23,abs(abs(X)-10.2));}
  vec2 uv=vec2(X,Z);vec4 c=texture(uDet,vec3(uv*.325,0.)),g=texture(uDet,vec3(uv*.75,4.));vec4 n1=texture(uNoise,vec2(X,Z)*.025),n2=texture(uNoise,vec2(X,Z)*.1+.37);
  float jz=abs(mod(Z,5.)-2.5);float jt=smoothstep(2.465,2.485,jz)*tr;float edge=smoothstep(.10,.0,abs(lx-1.25))*step(abs(X),5.3);
  vec3 ca=vec3(.235,.215,.195)*c.z*2.*(.55+.75*n1.x),ga=vec3(.24,.20,.17)*g.z*2.2;float rust=smoothstep(.17,.0,abs(lx-.7175))*tr;ca=mix(ca,vec3(.12,.058,.03),rust*.62*n2.y*1.5);
  float oil=smoothstep(.45,.0,lx)*tr*n2.x;ca*=1.-.5*oil;ca=mix(ca,vec3(.02),jt);
  vec2 nn=mix((g.xy*2.-1.)*1.5,(c.xy*2.-1.)*.55,tr);alb=mix(ga,ca,tr);rough=mix(.62,.50+(c.w-.5)*.6,tr);
  float pd=n1.x*.62+n2.x*.30+n1.z*.12+(1.-tr)*.07-jt*.1;float w=smoothstep(.41,.53,pd)*uWet;float damp=smoothstep(.26,.48,pd)*uWet;
  alb*=1.-.55*damp;rough=mix(rough,.24,damp);rough=mix(rough,.025,w);nn*=1.-.93*w;nn*=1.-.45*damp;
  vec2 rp=texture(uNoise,vec2(X,Z)*.35+uTime*vec2(.03,.05)).xy-texture(uNoise,vec2(X,Z)*.35+uTime*vec2(-.04,.02)+.5).xy;nn+=rp*.05*w;
  float fl=1./(1.+dc*dc*.0009);nn*=mix(.25,1.,fl);N=normalize(vec3(nn.x,1.,-nn.y)*vec3(.55,1.,.55));ao=1.-.45*edge*(1.-w);
  if(uReflOn>.5){vec2 s=gl_FragCoord.xy/uRes+vec2(N.x,-N.z*1.2)*vec2(.07,.11);float ld=rough*7.;spO=textureLod(uRefl,s,ld).rgb;if(ld>.6)spO=(spO*2.+textureLod(uRefl,s+vec2(0,.012*ld),ld).rgb+textureLod(uRefl,s-vec2(0,.012*ld),ld).rgb)*.25;spW=1.;}}
#endif
#endif
 float sh=shadow(P,normalize(vN)*(dot(vN,uSun)<0.?-0.5:1.));
 if(trans>0.){float nl=dot(N,uSun);vec3 tl=alb*uSunC*sh*(.10*max(-nl,0.)+.10*pow(max(dot(-V,uSun),0.),3.)+.05)*trans;em+=tl*1.6;}
 vec3 c=lit(P,N,V,alb,rough,metal,ao,sh,sheen,sss,spO,spW)+em;
 c=fogIt(c,P);o=vec4(min(c,vec3(60.)),uMB);}`;
/* open water under the bridge */
const VS_SEA=`layout(location=0) in vec3 aPos;uniform mat4 uVP;out vec3 vP;void main(){vP=aPos;gl_Position=uVP*vec4(aPos,1);}`;
const FS_SEA=`in vec3 vP;layout(location=0) out vec4 o;uniform sampler2D uNoise;uniform float uDist;${G_LIGHT}
void main(){vec3 P=vP;vec2 q=vec2(P.x,P.z-uDist);float d=length(uCam-P);vec2 n=vec2(0);float e=.6;
 vec2 a=texture(uNoise,q*.0036+uTime*vec2(.004,.006)).xy+texture(uNoise,q*.0051-uTime*vec2(.005,.003)+.3).yx-1.;vec2 b=texture(uNoise,q*.021+uTime*vec2(.012,.02)).yz+texture(uNoise,q*.029-uTime*vec2(.017,.01)).zy-1.;vec2 c=texture(uNoise,q*.11+uTime*.05).zy+texture(uNoise,q*.13-uTime*.04).yz-1.;
 n=a*.55+b*.45*smoothstep(1400.,80.,d)+c*.25*smoothstep(260.,20.,d);vec3 N=normalize(vec3(n.x*.55,1.,n.y*.55));vec3 V=normalize(uCam-P);float nv=max(dot(N,V),.02);float F=.02+.98*pow(1.-nv,5.);
 vec3 R=reflect(-V,N);R.y=abs(R.y)+.02;vec3 r=textureLod(uEnv,normalize(R),1.2).rgb;vec3 H=normalize(uSun+V);float sh=shadow(P,vec3(0,1,0));float s=ggx(max(dot(N,H),0.),.16)*.25*sh;
 vec3 deep=vec3(.010,.032,.040)+vec3(.02,.05,.045)*max(0.,a.x+.25);vec3 col=mix(deep,r,F)+uSunC*s*(.02+.98*pow(1.-max(dot(V,H),0.),5.))*1.1;
 float foam=smoothstep(.62,.80,texture(uNoise,q*.017+n*.02).x+a.x*.25);col+=foam*vec3(.35,.28,.24)*.5;o=vec4(fogIt(col,P),1.);}`;
const FS_SKY=`in vec2 uv;layout(location=0) out vec4 o;uniform mat4 uIVP;uniform vec3 uSun;uniform float uFlip;${SKYF}
void main(){vec4 a=uIVP*vec4(uv*2.-1.,1,1),b=uIVP*vec4(uv*2.-1.,-1,1);vec3 d=normalize(a.xyz/a.w-b.xyz/b.w);if(uFlip>.5)d.y=-d.y;vec4 s=pano(d);float mu=dot(d,uSun);float disc=smoothstep(.99982,.99990,mu);
 vec3 c=s.rgb+vec3(1.,.72,.42)*(disc*55.*s.a+pow(max(mu,0.),900.)*3.*s.a+pow(max(mu,0.),90.)*.35);o=vec4(min(c,vec3(60.)),0.);}`;
/* billboards: petals, dust, smoke, sparks, flares */
const VS_PART=`layout(location=0) in vec4 aP;layout(location=1) in vec4 aC;layout(location=2) in vec4 aK;uniform mat4 uVP;uniform vec3 uCR,uCU;out vec2 q;out vec4 c;flat out float k;void main(){vec2 s=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;float a=aK.x,ca=cos(a),sa=sin(a);vec2 r=vec2(ca*s.x-sa*s.y,sa*s.x+ca*s.y)*vec2(aK.z,1.);q=s;c=aC;k=aK.y;gl_Position=uVP*vec4(aP.xyz+(uCR*r.x+uCU*r.y)*aP.w,1);}`;
const FS_PART=`in vec2 q;in vec4 c;flat in float k;layout(location=0) out vec4 o;uniform sampler2D uLeaf,uNoise;void main(){float r=length(q),a;vec3 col=c.rgb;int K=int(k+.5);
 if(K==0){a=smoothstep(1.,.0,r);a*=a;}                                                  // soft puff
 else if(K==1){vec4 t=texture(uLeaf,vec2(.75,.25)+q*.24);a=t.a;col*=t.r*1.6;}         // leaf
 else if(K==2){a=pow(max(0.,1.-r),2.);col*=1.+4.*pow(max(0.,1.-r),6.);}                  // spark / glow
 else if(K==3){float n=texture(uNoise,q*.18+c.rg*3.+c.a*.1).x;a=smoothstep(1.,.15,r+n*.75-.25);col*=.55+.9*n-.25*q.y*-1.;}  // smoke
 else {float f=pow(max(0.,1.-r),5.)*1.2+.35*pow(max(0.,1.-abs(q.y)*9.),3.)*pow(max(0.,1.-abs(q.x)),3.);a=f;}  // lens flare streak
 a*=c.a;if(a<.003)discard;bool add=K==2||K==4;o=vec4(col*a,add?0.:a);}`;
/* ---------- post ---------- */
const G_DEP=`uniform highp sampler2D uDepth;uniform mat4 uIVP;vec3 wpos(vec2 u,float d){vec4 p=uIVP*vec4(vec3(u,d)*2.-1.,1);return p.xyz/p.w;}`;
const FS_AO=`in vec2 uv;out vec4 o;${G_DEP}uniform vec3 uCam;uniform vec2 uPx;uniform float uPF;
void main(){vec2 sv=(floor(uv/uPx-.01)+.5)*uPx;float d=textureLod(uDepth,sv,0.).r;if(d>.99999){o=vec4(1);return;}vec3 P=wpos(sv,d);vec3 a=wpos(sv+vec2(uPx.x,0),textureLod(uDepth,sv+vec2(uPx.x,0),0.).r)-P,b=wpos(sv-vec2(uPx.x,0),textureLod(uDepth,sv-vec2(uPx.x,0),0.).r)-P,c=wpos(sv+vec2(0,uPx.y),textureLod(uDepth,sv+vec2(0,uPx.y),0.).r)-P,e=wpos(sv-vec2(0,uPx.y),textureLod(uDepth,sv-vec2(0,uPx.y),0.).r)-P;
 vec3 X=dot(a,a)<dot(b,b)?a:-b,Y=dot(c,c)<dot(e,e)?c:-e;vec3 N=normalize(cross(X,Y));float z=length(P-uCam);float R=.75,s=0.;float rp=min(uPF*R/z,.16);float an=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2831853;
 for(int i=0;i<12;i++){float f=(float(i)+.5)/12.,t=an+float(i)*2.3999632;vec2 u=sv+vec2(cos(t),sin(t)*uPx.y/uPx.x)*rp*f;vec3 v=wpos(u,textureLod(uDepth,u,0.).r)-P;float l=dot(v,v);float q=dot(v,N);s+=max(0.,q-.16*sqrt(l)-.02-.002*z)/(l+.02)*step(l,R*R*2.2)*sqrt(l);}
 o=vec4(clamp(1.-s*.26,0.,1.),z*.002,0,1);}`;
const FS_AOB=`in vec2 uv;out vec4 o;uniform sampler2D uT;uniform vec2 uPx;void main(){vec2 c=texture(uT,uv).rg;float s=0.,w=0.;for(int y=-2;y<=1;y++)for(int x=-2;x<=1;x++){vec2 t=texture(uT,uv+(vec2(x,y)+.5)*uPx).rg;float k=max(.001,1.-abs(t.g-c.g)/(c.g*.06+.0002));s+=t.r*k;w+=k;}o=vec4(s/w,c.g,0,1);}`;
const FS_VOL=`in vec2 uv;out vec4 o;${G_DEP}uniform vec3 uCam,uSun;uniform mat4 uSM1;uniform highp sampler2DShadow uSh1;uniform float uN,uT;uniform sampler2D uNoise;uniform float uDist;
void main(){float d=textureLod(uDepth,uv,0.).r;vec3 P=wpos(uv,d),r=P-uCam;float L=min(length(r),130.);r=normalize(r);float st=L/uN,j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));float mu=dot(r,uSun),g=.72;float ph=(1.-g*g)/pow(1.+g*g-2.*g*mu,1.5)*.0796+.012;
 float s=0.;for(float i=0.;i<uN;i++){float t=(i+j)*st;vec3 p=uCam+r*t;vec4 c=uSM1*vec4(p,1);c.xyz=c.xyz*.5+.5;float v=textureLod(uSh1,c.xyz,0.);if(any(lessThan(c.xy,vec2(0)))||any(greaterThan(c.xy,vec2(1))))v=.8;float n=textureLod(uNoise,vec2(p.x+p.y*.7,p.z-uDist)*.018+uT*.01,0.).x;s+=v*exp(-max(p.y,0.)*.055)*(.35+1.3*n)*exp(-t*.006);}
 o=vec4(vec3(1.,.60,.30)*s*st*ph*.034,1);}`;
const FS_BLUR=`in vec2 uv;out vec4 o;uniform sampler2D uT;uniform vec2 uD;void main(){o=texture(uT,uv)*.227+(texture(uT,uv+uD*1.385)+texture(uT,uv-uD*1.385))*.316+(texture(uT,uv+uD*3.231)+texture(uT,uv-uD*3.231))*.0705;}`;
const FS_COMP=`in vec2 uv;out vec4 o;uniform sampler2D uC,uAO,uVol;${G_DEP}uniform mat4 uPVP;uniform float uDZ,uMBK,uAOn;uniform vec3 uCam;
void main(){vec4 c=textureLod(uC,uv,0.);float d=textureLod(uDepth,uv,0.).r;float ao=uAOn>.5?texture(uAO,uv).r:1.;vec3 P=wpos(uv,d);ao=mix(ao,1.,smoothstep(40.,120.,length(P-uCam)));vec3 col=c.rgb*mix(vec3(ao),vec3(1),(1.-ao)*c.rgb*.25);
 if(uMBK>.001&&c.a>.02&&d<.99999){P.z-=uDZ;vec4 q=uPVP*vec4(P,1);if(q.w>.1){vec2 v=(uv-(q.xy/q.w*.5+.5))*uMBK*c.a;float l=length(v);v*=min(1.,.045/max(l,1e-5));if(l>.0008){float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;vec3 s=col;float w=1.;for(int i=1;i<=7;i++){vec2 u=uv+v*((float(i)+j)/7.5-.5);vec4 k=textureLod(uC,u,0.);float m=k.a;s+=k.rgb*ao*m;w+=m;}col=s/w;}}}
 col+=texture(uVol,uv).rgb;o=vec4(col,1);}`;
const FS_DOWN=`in vec2 uv;out vec4 o;uniform sampler2D uT;uniform vec2 uPx;uniform float uFirst;vec3 g(vec2 a){vec3 c=texture(uT,uv+a*uPx).rgb;return c;}void main(){vec3 a=g(vec2(-1,-1))+g(vec2(1,-1))+g(vec2(-1,1))+g(vec2(1,1));vec3 b=g(vec2(0))*4.+(g(vec2(-2,0))+g(vec2(2,0))+g(vec2(0,-2))+g(vec2(0,2)))*2.+g(vec2(-2,-2))+g(vec2(2,-2))+g(vec2(-2,2))+g(vec2(2,2));vec3 c=a*.125+b*.03125;if(uFirst>.5){float l=max(c.r,max(c.g,c.b));c*=smoothstep(.7,3.2,l);c=min(c,vec3(14.));}o=vec4(c,1);}`;
const FS_UP=`in vec2 uv;out vec4 o;uniform sampler2D uT;uniform vec2 uPx;void main(){vec3 c=vec3(0);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++)c+=texture(uT,uv+vec2(x,y)*uPx).rgb*float((2-abs(x))*(2-abs(y)));o=vec4(c/16.,1);}`;
const FS_FINAL=`in vec2 uv;out vec4 o;uniform sampler2D uC,uB;uniform vec2 uPx;uniform float uTime,uExp,uFocus,uHurt,uSat;
vec3 aces(vec3 c){c=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*c;c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.4329510)+.238081);return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*c,0.,1.);}
void main(){vec2 q=uv-.5;float r2=dot(q,q);vec2 ca=q*r2*(.0035+.012*uFocus+.02*uHurt);vec3 c;c.r=texture(uC,uv+ca).r;c.g=texture(uC,uv).g;c.b=texture(uC,uv-ca).b;
 vec3 n=texture(uC,uv+vec2(uPx.x,0)).rgb+texture(uC,uv-vec2(uPx.x,0)).rgb+texture(uC,uv+vec2(0,uPx.y)).rgb+texture(uC,uv-vec2(0,uPx.y)).rgb;n*=.25;vec3 sh=c-n;c+=clamp(sh*.45,-.25*c-.01,.25*c+.01);c=max(c,0.);
 c+=texture(uB,uv).rgb*.085;c*=uExp;float l=dot(c,vec3(.25,.6,.15));c=mix(vec3(l),c,uSat);c=mix(c,vec3(l)*vec3(.78,.95,1.18),uFocus*.55);c=aces(c);
 c=mix(c,c*c*(3.-2.*c),.22);c*=1.-r2*(.62+.6*uFocus);c=mix(c,vec3(.35,.01,.0),uHurt*r2*1.3);c=pow(c,vec3(1./2.2));
 float g=fract(sin(dot(gl_FragCoord.xy+fract(uTime)*91.,vec2(12.9898,78.233)))*43758.5453)-.5;c+=g*.020*(1.-min(l,1.)*.6);o=vec4(c,1);}`;
