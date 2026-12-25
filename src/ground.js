// 출구: 1번과 2번이 따로 쓰는 2차선 오르막과 지상 도로
import * as T from 'three';
import {mergeStatic, flare, radial, snowM} from './cars.js';
import {LANE, EXITS, TOP, GOAL} from './sim.js';
const std=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.85,envMapIntensity:.6,...o}),bas=(c,k=1)=>new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k)});
const tex=(w,h,f,rep)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;if(rep){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(...rep)}return t};
const box=(w,h,d,m,x,y,z,p)=>{const b=new T.Mesh(new T.BoxGeometry(w,h,d),m);b.position.set(x,y,z);p.add(b);return b};
const arrow=(g,x,y,r,s)=>{g.save();g.translate(x,y);g.rotate(r);g.scale(s,s);g.beginPath();[[0,-30],[26,0],[9,0],[9,30],[-9,30],[-9,0],[-26,0]].forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.fill();g.restore()};
const hu=u=>u<0?0:u<3?-.17*u*u/6:-.17*(u-1.5); // 오르막 높이
// 하늘 색: 꼭대기, 위, 아래, 지평선, 땅 두 가지
const SKYC={
  day:  {clear:['#4a83c4','#86b4dd','#c4dcec','#e6eef0'],rain:['#77828b','#8c969e','#a5aeb4','#b4bcc1'],snow:['#a9b2ba','#b9c1c8','#c9d0d6','#d6dce0'],land:['#8b8f90','#5c6063'],hemi:1.45,sun:2.5,sc:'#fff2d8',sp:[12,16,-4],env:1,in:.72,lamp:0},
  dusk: {clear:['#3f5f8f','#7f94b8','#e3b9a0','#ffd9a6'],rain:['#464d57','#5d646e','#7c7a80','#928b89'],snow:['#767d89','#8f949e','#aeabae','#c4bcb8'],land:['#8d8784','#55585c'],hemi:1.15,sun:1.9,sc:'#ffdcb0',sp:[9,8,-12],env:.9,in:.95,lamp:.6},
  night:{clear:['#04070e','#0a1220','#182236','#343a49'],rain:['#080b10','#0f141b','#1a212b','#272e38'],snow:['#171d26','#222a35','#323b48','#454e5b'],land:['#15181c','#0c0e11'],hemi:.78,sun:.5,sc:'#a9bfe6',sp:[-8,14,-10],env:1.15,in:1.5,lamp:1}};
const mix3=(a,b,t)=>'#'+new T.Color(a).lerp(new T.Color(b),t).getHexString();
export function makeGround(R){
  const G=new T.Group(),road=new T.Group(),sky=new T.Group();G.add(sky,road);
  let skyG;const skyT=tex(16,512,g=>{skyG=g}),paint=c=>{const k=skyG.createLinearGradient(0,0,0,512);c.forEach((v,i)=>k.addColorStop([0,.30,.44,.50,.52,1][i],v));skyG.fillStyle=k;skyG.fillRect(0,0,16,512);skyT.needsUpdate=true};
  // 바닥과 건물 재질: 바깥(z<-8)만 젖거나 눈이 쌓이고, 도로에는 바퀴 자국이 남는다
  const uS={value:0},uW={value:0},uIn={value:1};
  const wx=(m,road)=>{if(road)m.defines={...m.defines,ROAD:''};m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uS,uW,uIn});
    s.vertexShader='varying vec3 vG;varying float vUp;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvG=position;vUp=normal.y;');
    s.fragmentShader=`varying vec3 vG;varying float vUp;uniform float uS,uW,uIn;
      float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),f.x),f.y);}
`+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      float q1=n2(vG.xz*1.3),q2=n2(vG.xz*7.),op=1.-smoothstep(-9.4,-7.8,vG.z),tr=0.;
      #ifdef ROAD
        float ax=abs(vG.x),td=min(abs(ax-.83),abs(ax-2.29));tr=1.-smoothstep(.12,.30,td+(q2-.5)*.16);
      #endif
      diffuseColor.rgb*=mix(uIn,1.,op);
      float wt=uW*smoothstep(.5,.9,vUp)*max(op,tr*(1.-smoothstep(-8.,14.,vG.z))*.8);diffuseColor.rgb*=1.-.45*wt;
      float sn=uS*op*smoothstep(.28,.62,vUp+(q1*.6+q2*.4-.5)*.3)*(1.-tr*.93);
      #ifdef ROAD
        sn*=smoothstep(.10,.40,q1*.6+q2*.4+.12);
      #endif
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.88,.91,.96)*(.92+.08*q2),sn);`)
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(mix(roughnessFactor,mix(.42,.06,smoothstep(.35,.62,q1)),wt),.95,sn);')};m.customProgramCacheKey=()=>'wx'+!!road;return m};
  const dome=new T.Mesh(new T.SphereGeometry(125,24,24),new T.MeshBasicMaterial({map:skyT,side:T.BackSide,fog:false}));sky.add(dome);
  const E=new T.Scene();E.add(new T.Mesh(new T.SphereGeometry(50,24,24),new T.MeshBasicMaterial({map:skyT,side:T.BackSide})));const sun=new T.Mesh(new T.SphereGeometry(4,12,12),bas('#ffe2b0',14));sun.position.set(18,9,-40);E.add(sun);const lampE=new T.Group();for(const[x,z]of[[-9,-12],[9,-20],[-9,-32],[9,6]]){const m=new T.Mesh(new T.SphereGeometry(.9,8,8),bas('#ffdca0',16));m.position.set(x,8,z);lampE.add(m)}E.add(lampE);
  const cube=new T.WebGLCubeRenderTarget(128,{type:T.HalfFloatType}),cubeC=new T.CubeCamera(.1,100,cube);
  const asphalt=wx(std('#ffffff',{map:tex(512,512,(g,w,h)=>{g.fillStyle='#54575a';g.fillRect(0,0,w,h);for(let i=0;i<15000;i++){const v=Math.random();g.fillStyle=v>.5?`rgba(255,255,255,${.10*Math.random()})`:`rgba(0,0,0,${.18*Math.random()})`;g.fillRect(Math.random()*w,Math.random()*h,2.4,2.4)}},[12,30]),roughness:.95}),true);
  const walk=std('#a9a39b'),curb=std('#c9c6bf'),grass=std('#6f7750'),white=std('#f1f1ec',{roughness:.6}),yel=std('#e9b93a',{roughness:.6}),steel=std('#8b9196',{roughness:.4,metalness:.6}),dark=std('#202327'),leaf=std('#3f5a3a'),bark=std('#5b4a3c');
  // 건물
  const winT=(a,b,n)=>{const on=[];for(let i=0;i<128;i++)on.push(Math.random()<n);const dr=(bg,off)=>tex(256,512,(g,w,h)=>{g.fillStyle=bg;g.fillRect(0,0,w,h);for(let y=0;y<16;y++)for(let x=0;x<8;x++){g.fillStyle=on[y*8+x]?'#ffdf9e':off;g.fillRect(x*32+5,y*32+7,22,17)}});return{map:dr(a,b),emissiveMap:dr('#000','#000'),emissive:'#fff',emissiveIntensity:0}};
  const bM=[winT('#8f8a86','#4b5a6b',.32),winT('#a89c90','#53606d',.28),winT('#6f7a86','#39475a',.4)].map(m=>wx(std('#fff',m)));
  {let s=7;const r=()=>(s=(s*48271)%2147483647)/2147483647;for(let i=0;i<26;i++){const a=-1.35+i/25*2.7,d=72+r()*24,h=10+r()*26;box(7+r()*8,h,8,bM[i%3],Math.sin(a)*d,h/2-.5,-Math.cos(a)*d,sky)}}
  // 쇼핑몰 외벽: 상표 없이 유리와 외장재만
  const mall=(x,z,ry,P)=>{const g=new T.Group();box(46,13,10,std('#d8d2c8'),0,6.5,0,g);box(44,4.2,.3,std('#46586a',{roughness:.15,metalness:.4,envMapIntensity:1.4}),0,3,5.05,g);for(let i=-7;i<=7;i++)box(.22,4.2,.4,steel,i*3,3,5.15,g);for(let i=-3;i<=3;i++)box(4.2,3.4,.2,std(['#b9402f','#2f6f8f','#d79a2b','#4d7a52'][(i+3)%4]),i*6,9,5.1,g);g.position.set(x,0,z);g.rotation.y=ry;P.add(g)};
  const tree=(x,z,P)=>{box(.18,1.5,.18,bark,x,.75,z,P);for(const[y,r]of[[1.9,.95],[2.7,.75],[3.4,.5]]){const c=new T.Mesh(new T.ConeGeometry(r,1.3,9),leaf);c.position.set(x,y,z);P.add(c)}};
  const lamp=(x,z,s,P)=>{box(.12,5.4,.12,steel,x,2.7,z,P);box(1.5,.09,.14,steel,x-s*.7,5.4,z,P);box(.6,.07,.2,bas('#ffe9c0',2.4),x-s*1.3,5.34,z,P)};
  const signT=(x,big)=>tex(1024,360,(g,w,h)=>{const e=EXITS[x];g.fillStyle='#0b6a42';g.fillRect(0,0,w,h);g.strokeStyle='#fff';g.lineWidth=10;g.strokeRect(14,14,w-28,h-28);g.fillStyle='#fff';g.textAlign='left';g.font='136px "Do Hyeon"';g.fillText(e.n,x===1||big?270:60,160);g.font=(x===2?82:104)+'px "Do Hyeon"';g.fillText(e.to,x===1||big?270:60,296);arrow(g,x===1||big?148:w-140,180,big?(x===1?-1:1)*Math.PI/2:x===1?-.75:.75,3.9)});
  const sign=(w,h,map,x,y,z,P)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,toneMapped:false}));m.position.set(x,y,z);P.add(m);return m};
  const flat=(w,d,m,x,z,y,P,ry=0)=>{const q=new T.Mesh(new T.PlaneGeometry(w,d),m);q.rotation.set(-Math.PI/2,0,ry);q.position.set(x,y,z);P.add(q);return q};
  const two=(P,x0,z0,ry,len)=>{ // 2차선 도로 한 줄기
    const g=new T.Group(),hw=LANE+.12;flat(hw*2+.5,len,asphalt,0,-len/2,.012,g);for(const s of[-1,1]){box(.13,.012,len,white,s*hw,.018,-len/2,g);box(.22,.18,len,curb,s*(hw+.42),.09,-len/2,g)}
    for(let z=2;z<len;z+=5)box(.13,.012,2.6,white,0,.018,-z,g);g.position.set(x0,0,z0);g.rotation.y=ry;P.add(g);return g};
  // 출구 오르막과 도로(가운데가 x=0, 차선 중심은 ±LANE/2). 지하에서 올라와 z=-TOP에서 지상과 만난다
  const night=new T.Group(),poolM=new T.MeshBasicMaterial({map:radial,color:'#ffcf8f',transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:0});road.add(night);
  let over,portal;{const st=new T.Group();road.add(st);const hw=LANE+.12,wx0=hw+.5,z0=-TOP,gz=-(GOAL+3.6),pz=z0+8;
    flat(160,190,walk,0,z0-95,-.01,st);for(const s of[-1,1])flat(76,60,walk,s*(wx0+38.1),z0+30,-.01,st);
    const g=new T.PlaneGeometry(wx0*2-.2,9.4,1,40);g.rotateX(-Math.PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++){const z=p.getZ(i)+z0+4.7;p.setXYZ(i,p.getX(i),hu(z-z0)+.012,z)}g.computeVertexNormals();
    st.add(new T.Mesh(g,wx(std('#ffffff',{map:tex(1024,1024,(g,w,h)=>{g.fillStyle='#8d877a';g.fillRect(0,0,w,h);for(let i=0;i<9000;i++){const v=Math.random();g.fillStyle=v>.5?`rgba(255,255,255,${.10*Math.random()})`:`rgba(0,0,0,${.16*Math.random()})`;g.fillRect(Math.random()*w,Math.random()*h,3,3)}for(let y=0;y<h;y+=32){g.fillStyle='rgba(20,22,24,.32)';g.fillRect(60,y,w-120,8)}g.fillStyle='#e9b93a';g.fillRect(30,0,16,h);g.fillRect(w-46,0,16,h);g.fillStyle='#f1f1ec';for(const y of[60,560])g.fillRect(w/2-9,y,18,300);for(const x of[.27,.73])arrow(g,w*x,h*.5,0,3.4)},[1,1.2])}),true)));
    const conc=std('#cfcac0');for(const s of[-1,1]){box(.3,5,9.4,conc,s*wx0,-1.6,z0+4.7,st);box(.34,.12,8,steel,s*wx0,1.0,z0+4,st);for(let z=z0+1;z<pz;z+=2.2)box(.32,.5,.3,(Math.round((z-z0)/2.2)%2)?dark:yel,s*wx0,.62,z,st)}
    box(wx0*2+.6,1.2,.3,conc,0,2.62,pz,st);box(46,10,8,std('#d8d2c8'),0,8.2,pz+4.1,st);for(let i=-3;i<=3;i++)box(4.2,3.4,.2,std(['#b9402f','#2f6f8f','#d79a2b','#4d7a52'][(i+3)%4]),i*6,8.5,pz-.05,st);
    two(st,0,z0,0,z0-(gz-8));flat(130,9.5,asphalt,0,gz-12.6,.010,st);for(let x=-60;x<60;x+=5)box(2.8,.012,.14,yel,x,.018,gz-12.6,st);
    for(let z=z0-3;z>gz;z-=7){tree(-wx0-2.4,z,st);tree(wx0+2.4,z-3,st)}const LP=[];for(let z=z0-1,s=-1;z>gz+4;z-=11,s=-s)LP.push([z,s]);LP.push([gz-6,-1]);for(const[z,s]of LP)lamp(s*(wx0+1.1),z,s,st);for(let x=-34;x<=34;x+=8.5)tree(x,gz-20,st);
    for(const s of[-1,1])box(.10,.75,gz*-1+z0,steel,s*(LANE+.95),.55,(z0+gz)/2,st);
    const oz=z0-10;box(8.2,.18,.18,steel,0,5.9,oz,st);for(const s of[-1,1])box(.2,5.9,.2,steel,s*(LANE+1),2.95,oz,st);
    mergeStatic(st,true);{let fg;for(const o of st.children)if(o.material.isMeshStandardMaterial&&o.material.vertexColors)o.material=fg??=wx(o.material.clone())}
    // 치워 놓은 눈더미(눈 오는 날에만 보인다)
    {const b=new T.Group();let s=5;const r=()=>(s=(s*48271)%2147483647)/2147483647;for(let z=pz-1.5;z>gz-3;z-=2.7)for(const k of[-1,1]){const m=new T.Mesh(new T.SphereGeometry(1,12,7),snowM);m.scale.set(.42+r()*.35,.22+r()*.28,1.1+r()*.9);m.position.set(k*(wx0+.75+r()*.25),.02,z-r());b.add(m)}mergeStatic(b);road.add(b)}
    // 밤: 가로등 빛
    for(const[z,k]of LP){const x=k*(wx0+1.6)-k*1.3,f=flare('#ffdba0',3.4,1);f.position.set(x,5.3,z);night.add(f);const m=new T.Mesh(new T.PlaneGeometry(9,9),poolM);m.rotation.x=-Math.PI/2;m.position.set(x*.8,.05,z);night.add(m)}
    over=[1,2].map(x=>sign(4.6,1.62,signT(x,true),0,5.0,oz+.14,road));
    portal=[1,2].map(x=>sign(6.2,.86,tex(1480,205,(g,w,h)=>{g.fillStyle='#0b6a42';g.fillRect(0,0,w,h);g.strokeStyle='#fff';g.lineWidth=7;g.strokeRect(9,9,w-18,h-18);g.fillStyle='#fff';g.textAlign='left';g.font='130px "Do Hyeon"';g.fillText(EXITS[x].n,190,148);g.font='84px "Do Hyeon"';g.fillText(EXITS[x].to,690,134);arrow(g,105,h/2,0,2.4)}),0,2.6,pz+.17,road));}
  {const st=new T.Group();for(const o of[...sky.children])if(o!==dome)st.add(o);mergeStatic(st,true);sky.add(st)}
  // 비와 눈: 카메라를 따라다니는 상자 안에서 떨어진다. 건물 안(z>-8)에는 안 보인다
  const uT={value:0},uC={value:new T.Vector3()},uPx={value:600},uK={value:new T.Color('#dfe6ea')};
  const fall=(n,snow)=>{const g=new T.BufferGeometry(),p=[],e=[];for(let i=0;i<n;i++){const r=[Math.random(),Math.random(),Math.random()];if(snow){p.push(...r);e.push(Math.random())}else{p.push(...r,...r);e.push(0,1)}}g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('e',new T.Float32BufferAttribute(e,1));
    const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:uT,c:uC,px:uPx,k:uK},
      vertexShader:snow?`uniform float t,px;uniform vec3 c;attribute float e;varying float a;void main(){vec3 B=vec3(15.,9.,22.),q=position*B;q.y-=t*(1.+.8*e);q.x+=sin(t*.9+e*40.)*.35+t*.4;q.z+=cos(t*.7+e*25.)*.25;q=mod(q-c+B*.5,B)-B*.5+c;vec4 v=viewMatrix*vec4(q,1.);float d=-v.z;
        a=(1.-smoothstep(-8.8,-7.8,q.z))*smoothstep(1.3,2.4,d)*(1.-smoothstep(11.,19.,d));gl_PointSize=px*(.028+.034*e)/max(d,.5);gl_Position=projectionMatrix*v;}`
       :`uniform float t;uniform vec3 c;attribute float e;varying float a;void main(){vec3 B=vec3(15.,10.,24.),q=position*B;q.y-=t*(12.+3.*fract(position.x*7.));q.x+=t*.8;q=mod(q-c+B*.5,B)-B*.5+c;q+=e*vec3(-.024,.36,0.);float d=distance(q,cameraPosition);
        a=(1.-smoothstep(-8.8,-7.8,q.z))*smoothstep(1.5,2.8,d)*(1.-smoothstep(9.,20.,d))*(.35+.65*(1.-e));gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}`,
      fragmentShader:snow?'uniform vec3 k;varying float a;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(k,a*.95*(1.-smoothstep(.18,.5,r)));}':'uniform vec3 k;varying float a;void main(){gl_FragColor=vec4(k,a*.42);}'});
    const o=new T[snow?'Points':'LineSegments'](g,m);o.frustumCulled=false;o.visible=false;G.add(o);return o};
  const rainO=fall(1100,false),snowO=fall(1300,true);
  // 밤길을 비추는 내 차 전조등
  const beamM=new T.MeshBasicMaterial({map:tex(128,256,(g,w,h)=>{for(const x of[.36,.64]){const k=g.createRadialGradient(w*x,h*.86,0,w*x,h*.7,h*.7);k.addColorStop(0,'rgba(255,241,214,.60)');k.addColorStop(.3,'rgba(255,238,206,.26)');k.addColorStop(1,'rgba(255,235,200,0)');g.fillStyle=k;g.fillRect(0,0,w,h)}g.globalCompositeOperation='destination-in';for(const d of[[0,0,w,0],[0,0,0,h]]){const k=g.createLinearGradient(...d);k.addColorStop(0,'rgba(0,0,0,0)');k.addColorStop(.28,'#000');k.addColorStop(d[2]?.72:.9,'#000');k.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=k;g.fillRect(0,0,w,h)}}),transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:0}),beam=new T.Mesh(new T.PlaneGeometry(1,1,1,16),beamM);beam.frustumCulled=false;G.add(beam);
  let light='',cur='',set0=null;
  function look(clock,w){light=clock<990?'day':clock<1120?'dusk':'night';const key=light+w;if(key===cur)return set0;cur=key;const L=SKYC[light],c=L[w],wet=w!=='clear',hor=c[3];
    paint([...c,mix3(w==='snow'?hor:L.land[0],hor,wet?.45:0),L.land[1]]);uS.value=w==='snow'?1:0;uW.value=w==='rain'?1:w==='snow'?.75:0;uIn.value=L.in;
    for(const m of bM)m.emissiveIntensity=L.lamp*1.15;night.visible=L.lamp>0;poolM.opacity=L.lamp*.20;for(const o of night.children)if(o.isSprite)o.material.opacity=L.lamp*.8;beamM.opacity=L.lamp*.75;beam.visible=L.lamp>0;
    rainO.visible=w==='rain';snowO.visible=w==='snow';uK.value.set(w==='snow'?(light==='night'?'#cfd8e6':'#ffffff'):light==='night'?'#a9b6c9':'#e4eaee');
    sun.visible=!wet&&light!=='night';lampE.visible=L.lamp>0;{const ac=R.autoClear;R.autoClear=true;cubeC.update(R,E);R.autoClear=ac}
    return set0={env:cube.texture,envI:L.env,bg:hor,near:w==='snow'?10:w==='rain'?20:45,far:w==='snow'?82:w==='rain'?110:170,hemi:L.hemi*(w==='snow'?1.08:wet?.9:1),sun:L.sun*(wet?.22:1),sc:wet?'#dfe6ee':L.sc,sp:L.sp}}
  G.visible=false;
  return{G,look,signT,get light(){return light},set(mode,exit){road.visible=mode==='exitRun';for(const L of[over,portal])L.forEach((o,i)=>o.visible=i+1===exit);road.position.x=(exit===1?1:-1)*LANE/2},follow(x,z){sky.position.set(x,0,z)},
    tick(dt,cam,px,p,lat){uT.value+=dt;uPx.value=px;uC.value.set(cam.position.x,cam.position.y+1.6,cam.position.z-9);
      if(beam.visible){const P=beam.geometry.attributes.position;for(let j=0;j<=16;j++){const v=1-j/16,d=2.5+12*v,h=.95+1.5*v,y=hu(TOP-p-d)+.045;P.setXYZ(j*2,lat-h,y,-(p+d));P.setXYZ(j*2+1,lat+h,y,-(p+d))}P.needsUpdate=true}}};
}
