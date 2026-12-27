'use strict';
/* ---------- maths ---------- */
const PI=Math.PI,TAU=PI*2,DEG=PI/180;
const clamp=(x,a,b)=>x<a?a:x>b?b:x,lerp=(a,b,t)=>a+(b-a)*t,sat=x=>clamp(x,0,1);
const sstep=(a,b,x)=>{x=sat((x-a)/(b-a));return x*x*(3-2*x)};
const damp=(a,b,k,dt)=>lerp(b,a,Math.exp(-k*dt));
function RNG(s){let a=s>>>0;const f=()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  f.r=(a,b)=>a+(b-a)*f();f.i=(a,b)=>Math.floor(f.r(a,b+1));f.p=a=>a[Math.floor(f()*a.length)];f.c=p=>f()<p;return f}
const V={sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],mul:(a,s)=>[a[0]*s,a[1]*s,a[2]*s],
  dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],
  len:a=>Math.hypot(a[0],a[1],a[2]),norm:a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]},lerp:(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)]};
const M={
  id:()=>new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]),
  mul(a,b,o=new Float32Array(16)){for(let c=0;c<4;c++){const x=b[c*4],y=b[c*4+1],z=b[c*4+2],w=b[c*4+3];for(let r=0;r<4;r++)o[c*4+r]=a[r]*x+a[4+r]*y+a[8+r]*z+a[12+r]*w}return o},
  persp(f,as,n,fr){const t=1/Math.tan(f/2),o=new Float32Array(16);o[0]=t/as;o[5]=t;o[10]=(fr+n)/(n-fr);o[11]=-1;o[14]=2*fr*n/(n-fr);return o},
  ortho(l,r,b,t,n,f){const o=M.id();o[0]=2/(r-l);o[5]=2/(t-b);o[10]=-2/(f-n);o[12]=-(r+l)/(r-l);o[13]=-(t+b)/(t-b);o[14]=-(f+n)/(f-n);return o},
  look(e,t,u){const z=V.norm(V.sub(e,t)),x=V.norm(V.cross(u,z)),y=V.cross(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-V.dot(x,e),-V.dot(y,e),-V.dot(z,e),1])},
  tr(x,y,z){const o=M.id();o[12]=x;o[13]=y;o[14]=z;return o},
  sc(x,y,z){const o=M.id();o[0]=x;o[5]=y;o[10]=z;return o},
  // R = Ry*Rx*Rz with translation
  trs(x,y,z,rx,ry,rz,s=1){const cx=Math.cos(rx),sx=Math.sin(rx),cy=Math.cos(ry),sy=Math.sin(ry),cz=Math.cos(rz),sz=Math.sin(rz);
    return new Float32Array([(cy*cz+sy*sx*sz)*s,cx*sz*s,(-sy*cz+cy*sx*sz)*s,0,(-cy*sz+sy*sx*cz)*s,cx*cz*s,(sy*sz+cy*sx*cz)*s,0,sy*cx*s,-sx*s,cy*cx*s,0,x,y,z,1])},
  inv(a){const o=new Float32Array(16),b=[];const[a0,a1,a2,a3,a4,a5,a6,a7,a8,a9,a10,a11,a12,a13,a14,a15]=a;
    b[0]=a0*a5-a1*a4;b[1]=a0*a6-a2*a4;b[2]=a0*a7-a3*a4;b[3]=a1*a6-a2*a5;b[4]=a1*a7-a3*a5;b[5]=a2*a7-a3*a6;b[6]=a8*a13-a9*a12;b[7]=a8*a14-a10*a12;b[8]=a8*a15-a11*a12;b[9]=a9*a14-a10*a13;b[10]=a9*a15-a11*a13;b[11]=a10*a15-a11*a14;
    const d=1/(b[0]*b[11]-b[1]*b[10]+b[2]*b[9]+b[3]*b[8]-b[4]*b[7]+b[5]*b[6]);
    o[0]=(a5*b[11]-a6*b[10]+a7*b[9])*d;o[1]=(a2*b[10]-a1*b[11]-a3*b[9])*d;o[2]=(a13*b[5]-a14*b[4]+a15*b[3])*d;o[3]=(a10*b[4]-a9*b[5]-a11*b[3])*d;
    o[4]=(a6*b[8]-a4*b[11]-a7*b[7])*d;o[5]=(a0*b[11]-a2*b[8]+a3*b[7])*d;o[6]=(a14*b[2]-a12*b[5]-a15*b[1])*d;o[7]=(a8*b[5]-a10*b[2]+a11*b[1])*d;
    o[8]=(a4*b[10]-a5*b[8]+a7*b[6])*d;o[9]=(a1*b[8]-a0*b[10]-a3*b[6])*d;o[10]=(a12*b[4]-a13*b[2]+a15*b[0])*d;o[11]=(a9*b[2]-a8*b[4]-a11*b[0])*d;
    o[12]=(a5*b[7]-a4*b[9]-a6*b[6])*d;o[13]=(a0*b[9]-a1*b[7]+a2*b[6])*d;o[14]=(a13*b[1]-a12*b[3]-a14*b[0])*d;o[15]=(a8*b[3]-a9*b[1]+a10*b[0])*d;return o},
  pt:(m,p)=>[m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12],m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]+m[14]],
  dir:(m,p)=>[m[0]*p[0]+m[4]*p[1]+m[8]*p[2],m[1]*p[0]+m[5]*p[1]+m[9]*p[2],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]]
};
/* ---------- GL ---------- */
const Q=new URLSearchParams(location.search);
const canvas=document.getElementById('gl');
const gl=canvas.getContext('webgl2',{antialias:false,alpha:false,depth:false,stencil:false,powerPreference:'high-performance',preserveDrawingBuffer:Q.has('shot')});
let GLOK=!!gl;
if(GLOK&&!gl.getExtension('EXT_color_buffer_float'))GLOK=!!gl.getExtension('EXT_color_buffer_half_float');
const aniso=GLOK&&gl.getExtension('EXT_texture_filter_anisotropic');
if(GLOK)gl.getExtension('OES_texture_float_linear');
function program(vs,fs,name=''){
  const p=gl.createProgram();
  for(const[t,s]of[[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const h=gl.createShader(t),src='#version 300 es\nprecision highp float;precision highp int;precision highp sampler3D;precision highp sampler2DArray;precision highp sampler2DShadow;\n'+s;
    gl.shaderSource(h,src);gl.compileShader(h);
    if(!gl.getShaderParameter(h,gl.COMPILE_STATUS)){const l=gl.getShaderInfoLog(h);const n=+(l||'').split(':')[2]||1;throw Error('shader '+name+': '+l+'\n'+src.split('\n').slice(Math.max(0,n-4),n+2).join('\n'))}
    gl.attachShader(p,h)}
  ['aPos','aNor','aCol','aMat','aUV','aBI','aBW','aInst'].forEach((n,i)=>gl.bindAttribLocation(p,i,n));
  gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error('link '+name+': '+gl.getProgramInfoLog(p));
  const L={},T={};let n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS),unit=0;gl.useProgram(p);
  const S=new Set([gl.SAMPLER_2D,gl.SAMPLER_CUBE,gl.SAMPLER_2D_SHADOW,gl.SAMPLER_2D_ARRAY,gl.SAMPLER_3D]);
  for(let i=0;i<n;i++){const u=gl.getActiveUniform(p,i),k=u.name.replace('[0]','');L[k]=gl.getUniformLocation(p,u.name);if(S.has(u.type)){T[k]=unit;gl.uniform1i(L[k],unit++)}}
  return{p,L,T,use(){gl.useProgram(p);return this},f(k,x){L[k]&&gl.uniform1f(L[k],x);return this},i(k,x){L[k]&&gl.uniform1i(L[k],x);return this},v2(k,a,b){L[k]&&gl.uniform2f(L[k],a,b);return this},v3(k,a){L[k]&&gl.uniform3fv(L[k],a);return this},v4(k,a){L[k]&&gl.uniform4fv(L[k],a);return this},m(k,a){L[k]&&gl.uniformMatrix4fv(L[k],false,a);return this},
    t(k,tex){if(k in T){gl.activeTexture(gl.TEXTURE0+T[k]);gl.bindTexture(tex.target,tex.t)}return this}}}
function tex2D(w,h,ifmt,fmt,type,o={}){const t=gl.createTexture(),g=gl.TEXTURE_2D;gl.bindTexture(g,t);
  if(o.src){gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(g,0,ifmt,fmt,type,o.src);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false)}
  else if(o.data)gl.texImage2D(g,0,ifmt,w,h,0,fmt,type,o.data);else gl.texStorage2D(g,o.levels||1,ifmt,w,h);
  const f=o.filter||gl.LINEAR;gl.texParameteri(g,gl.TEXTURE_MAG_FILTER,f);gl.texParameteri(g,gl.TEXTURE_MIN_FILTER,o.mip?gl.LINEAR_MIPMAP_LINEAR:f);
  const wr=o.wrap||gl.CLAMP_TO_EDGE;gl.texParameteri(g,gl.TEXTURE_WRAP_S,o.wrapS||wr);gl.texParameteri(g,gl.TEXTURE_WRAP_T,wr);
  if(o.cmp){gl.texParameteri(g,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);gl.texParameteri(g,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL)}
  if(o.mip&&!o.levels)gl.generateMipmap(g);
  if(o.aniso&&aniso)gl.texParameterf(g,aniso.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(o.aniso,gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
  return{t,target:g,w,h}}
function fbo(color,depth){const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);
  if(color)gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,color.t,0);else{gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE)}
  if(depth)gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,depth.t,0);
  return{f,color,depth,w:(color||depth).w,h:(color||depth).h,bind(){gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.viewport(0,0,this.w,this.h);return this},free(){gl.deleteFramebuffer(f);color&&gl.deleteTexture(color.t);depth&&gl.deleteTexture(depth.t)}}}
const VS_FS=`out vec2 uv;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);uv=p;gl_Position=vec4(p*2.-1.,.99999,1.);}`;
let emptyVAO;
function fsTri(){gl.bindVertexArray(emptyVAO);gl.drawArrays(gl.TRIANGLES,0,3)}

/* ---------- shared GLSL ---------- */
const GN=`
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h21(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
vec2 h22(vec2 p){vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));p3+=dot(p3,p3.yzx+33.33);return fract((p3.xx+p3.yz)*p3.zy);}
float vn(vec2 p,vec2 per){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);
 float a=h21(mod(i,per)),b=h21(mod(i+vec2(1,0),per)),c=h21(mod(i+vec2(0,1),per)),d=h21(mod(i+1.,per));return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);}
float fb(vec2 p,vec2 per,int o){float a=.5,s=0.,n=0.;for(int i=0;i<o;i++){s+=a*vn(p,per);n+=a;a*=.5;p*=2.;per*=2.;p+=per*.37-floor(per*.37)*0.;}return s/n;}
vec3 wor(vec2 p,vec2 per){vec2 i=floor(p),f=fract(p);float a=9.,b=9.,id=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),c=mod(i+g,per),o=h22(c+3.1)*.86+.07;float d=length(g+o-f);if(d<a){b=a;a=d;id=h21(c+7.7);}else if(d<b)b=d;}return vec3(a,b,id);}
`;
const HAZE=[.95,.62,.40];
/* sun: ahead and to the right, low */
const SUN=V.norm([Math.sin(27*DEG)*Math.cos(15*DEG),Math.sin(15*DEG),-Math.cos(27*DEG)*Math.cos(15*DEG)]);
const SUNC=[11.5,6.7,3.35];
