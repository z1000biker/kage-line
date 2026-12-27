import glob,re
h=open('src/index.html').read();c='\n'.join(open(f).read() for f in sorted(glob.glob('src/[0-9]*.js')))
assert '</script' not in c
open('index.html','w').write(h.replace('/*__CODE__*/','(()=>{\n'+c+"\nif(Q.has('shot')||Q.has('bot'))window.K={bot,SUNC,QUAL,camera,G,P,R,step,startRun,reset,frame,update,move,jump,slide,setCam:c=>CAMDBG=c,T:()=>T,CH_N:()=>[CH_N.verts,CH_M.verts,CH_R.verts],addE,toTitle,hit,CHK,TR:()=>TR};\n})();"))
