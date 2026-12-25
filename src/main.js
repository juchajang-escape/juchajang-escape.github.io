import * as T from 'three';
import {SPEC, MODELS, makeCar, makeParked, mergeStatic, flare, snowM, snowGeo, refreshCars} from './cars.js';
import {Sim, EXITS, LANE, ME, TOP, STARTS, SKIES, PATH, HALL, MOUTH, PE, clamp, ease, DUEL_T, CONE, GAP, GATE} from './sim.js';
import {makeGround} from './ground.js';

const $=s=>document.querySelector(s);
const q=new URLSearchParams(location.hash.slice(1));
await Promise.race([Promise.all([document.fonts.load('40px "Do Hyeon"','주차장출구0123456789BCDEXIT초보운전합류지금고왼쪽틈으로기다려아직움직여닿는다떼안비켜준이누르중철벽수앞따라가까지들어온멈춰벌짐붙쿵껴든m.!+개층상오른줄후번영통동탄호매실광교의왕·방면사전정산완료안녕히세요램프올라막목적나갈곳칸빼밀린너무었다합류으로서행주의연결길건너는중개미끄럽점심저녁전후낮밤새벽눈비:'),document.fonts.load('700 20px "Noto Sans KR"','동승자가0')]),new Promise(r=>setTimeout(r,2500))]).catch(()=>{});

const R=new T.WebGLRenderer({canvas:$('#c'),antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:q.has('cars')});
R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.05;R.autoClear=false;
const S=new T.Scene();S.background=new T.Color('#2a2622');S.fog=new T.Fog('#2a2622',18,74);
const W0=new T.Group();S.add(W0);
const cam=new T.PerspectiveCamera(60,1,.05,140);cam.rotation.order='YXZ';cam.layers.enable(1);cam.layers.enable(2);
const tex=(w,h,f,rep)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;if(rep){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(...rep)}return t};
const box=(w,h,d,m,x,y,z,p=S)=>{const b=new T.Mesh(new T.BoxGeometry(w,h,d),m);b.position.set(x,y,z);p.add(b);return b};
const std=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.8,...o});
const lit=(c,k=1)=>new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k)});

// --- 반사용 환경: 형광등이 줄지어 있는 지하 ---
{const E=new T.Scene();const g=(c,k)=>new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k),side:T.DoubleSide});
 box(30,.1,60,g('#7d715c',.55),0,-1.2,0,E);box(30,.1,60,g('#3b3630',.55),0,2.4,0,E);
 for(const x of[-15,15])box(.1,5,60,g('#767c82',.45),x,.5,0,E);for(const z of[-30,30])box(30,5,.1,g('#5b6167',.5),0,.5,z,E);
 for(let z=-27;z<=27;z+=5)for(const x of[-5.5,0,3.1,8.6])box(.28,.06,2.9,g('#f4f9ff',13),x,2.3,z,E);
 for(let z=-24;z<=24;z+=8)for(const x of[-4,5.4])box(.6,3.6,.6,g('#c8c8c4',.55),x,.6,z,E);
 const pm=new T.PMREMGenerator(R),cube=new T.WebGLCubeRenderTarget(128,{type:T.HalfFloatType});S.userData.env=S.environment=pm.fromScene(E,.015).texture;S.environmentIntensity=.95;
 R.autoClear=true;new T.CubeCamera(.1,100,cube).update(R,E);R.autoClear=false;const M=new T.Scene(),u={a:{value:cube.texture},b:{value:null},k:{value:new T.Vector2()}};let rt=null;
 M.add(new T.Mesh(new T.SphereGeometry(20,24,16),new T.ShaderMaterial({side:T.BackSide,uniforms:u,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 d;uniform samplerCube a,b;uniform vec2 k;void main(){gl_FragColor=vec4(textureCube(a,d).rgb*k.x+textureCube(b,d).rgb*k.y,1.);}'})));
 // 지하 빛과 바깥 빛을 미리 한 장씩 구워 두고, 나가는 동안에는 두 장을 섞기만 한다(더하기뿐이라 결과가 같다)
 {const m=new T.Mesh(new T.BoxGeometry(),new T.MeshBasicMaterial({side:T.BackSide,depthTest:false,depthWrite:false}));m.scale.setScalar(1e-4);m.frustumCulled=false;M.add(m)} // 빛을 구울 때 쓰는 셰이더가 지워지지 않게 붙잡아 둔다
 const bake=(a,b)=>{u.k.value.set(a,b);return pm.fromScene(M,.015)};let A=null,B=null;S.userData.bake=L=>{u.b.value=L.env;A??=bake(1,0);B?.dispose();B=bake(0,1)};
 const qu={a:{value:null},b:{value:null},k:{value:new T.Vector2()}},qs=new T.Scene(),qc=new T.OrthographicCamera(-1,1,1,-1,0,1),qm=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:qu,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 v;uniform sampler2D a,b;uniform vec2 k;void main(){gl_FragColor=vec4(texture2D(a,v).rgb*k.x+texture2D(b,v).rgb*k.y,1.);}'}));qm.frustumCulled=false;qs.add(qm);
 S.userData.mix=(L,t)=>{rt??=new T.WebGLRenderTarget(A.width,A.height,{type:T.HalfFloatType,format:T.RGBAFormat,magFilter:T.LinearFilter,minFilter:T.LinearFilter,generateMipmaps:false,depthBuffer:false,colorSpace:T.LinearSRGBColorSpace});rt.texture.mapping=T.CubeUVReflectionMapping;
  qu.a.value=A.texture;qu.b.value=B.texture;qu.k.value.set((1-t)*.95,t*L.envI);const o=R.getRenderTarget();R.setRenderTarget(rt);R.render(qs,qc);R.setRenderTarget(o);return rt.texture}}
const hemi=new T.HemisphereLight('#fbf8f0','#a39683',1.0),sunL=new T.DirectionalLight('#fff8ea',.75);sunL.position.set(2,9,4);S.add(hemi,sunL);

// --- 바닥: 코팅 바닥의 반사 ---
const RT=new T.WebGLRenderTarget(448,448,{type:T.HalfFloatType}),rcam=new T.PerspectiveCamera(),uRef={value:new T.Matrix4()},uOn={value:1};
const noise=(g,w,h,n,a,s=2)=>{for(let i=0;i<n;i++){const v=Math.random();g.fillStyle=v>.5?`rgba(255,255,255,${a*Math.random()})`:`rgba(0,0,0,${a*Math.random()})`;g.fillRect(Math.random()*w,Math.random()*h,s*Math.random()+.5,s*Math.random()+.5)}};
const floorTex=tex(1024,1024,(g,w,h)=>{g.fillStyle='#ab9c7e';g.fillRect(0,0,w,h);noise(g,w,h,26000,.07,3);
  for(let i=0;i<26;i++){const x=Math.random()*w,y=Math.random()*h,r=30+Math.random()*110,k=g.createRadialGradient(x,y,0,x,y,r);k.addColorStop(0,`rgba(30,32,34,${.05+Math.random()*.10})`);k.addColorStop(1,'rgba(30,32,34,0)');g.fillStyle=k;g.fillRect(0,0,w,h)}
  g.lineCap='round';for(const x of[.36,.49,.62,.75])for(let i=0;i<5;i++){g.strokeStyle=`rgba(22,23,25,${.05+Math.random()*.06})`;g.lineWidth=12+Math.random()*10;g.beginPath();const o=x*w+(Math.random()-.5)*26;g.moveTo(o,0);g.bezierCurveTo(o+20*(Math.random()-.5),h*.3,o+30*(Math.random()-.5),h*.7,o,h);g.stroke()}
  {const vein=(x,y,a,n,lw)=>{g.lineCap='round';g.lineJoin='round';for(let i=0;i<n;i++){const X=x+Math.cos(a)*(26+Math.random()*30),Y=y+Math.sin(a)*(26+Math.random()*30);g.strokeStyle='rgba(134,129,120,.85)';g.lineWidth=lw*(.7+Math.random()*.6);g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke();g.strokeStyle='rgba(210,205,194,.35)';g.lineWidth=lw*.25;g.stroke();if(Math.random()<.22&&n>4)vein(X,Y,a+(Math.random()<.5?1:-1)*(.7+Math.random()*.6),n>>1,lw*.7);x=X;y=Y;a+=(Math.random()-.5)*.9}};
   vein(w*.63,h*.05,1.4,11,9);vein(w*.50,h*.55,1.9,9,8);vein(w*.40,h*.30,.6,7,6);vein(w*.72,h*.72,2.6,6,6)}
  g.strokeStyle='rgba(60,52,40,.30)';g.lineWidth=2;for(const y of[.25,.75]){g.beginPath();g.moveTo(0,y*h);g.lineTo(w,y*h);g.stroke()}},[1.62,10]);
const floorM=std('#ffffff',{map:floorTex,roughness:.5,metalness:0,envMapIntensity:.25});
floorM.onBeforeCompile=s=>{s.uniforms.tRef={value:RT.texture};s.uniforms.uRef=uRef;s.uniforms.uOn=uOn;
  s.vertexShader='varying vec4 vRef;uniform mat4 uRef;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvRef=uRef*modelMatrix*vec4(transformed,1.);');
  s.fragmentShader='varying vec4 vRef;uniform sampler2D tRef;uniform float uOn;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
   vec2 ru=vRef.xy/vRef.w;vec3 rc=vec3(0.);float ww=0.;
   float jt=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;
   for(int i=-4;i<=4;i++){float o=float(i)+jt,k=exp(-o*o*.11);rc+=min(texture2D(tRef,ru+vec2(o*.0016,o*.0085)).rgb,vec3(3.))*k;ww+=k;}
   rc/=ww;float fr=.05+.32*pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),2.6);fr*=uOn;
   outgoingLight=outgoingLight*(1.-fr*.55)+rc*fr;
   #include <opaque_fragment>`)};
const floor=new T.Mesh(new T.PlaneGeometry(25.1,150),floorM);floor.rotation.x=-Math.PI/2;floor.position.x=-4.45;W0.add(floor);

// --- 주차장 한 칸(7.5m)을 반복 ---
const SEG=7.5,NS=8,segs=[],concrete=tex(256,256,(g,w,h)=>{g.fillStyle='#c9cbca';g.fillRect(0,0,w,h);noise(g,w,h,5000,.08,3);g.strokeStyle='rgba(60,62,64,.25)';g.strokeRect(0,0,w,h)},[1,1]);
const pillarM=[],wallM=std('#fff',{map:concrete}),ceilM=std('#7a7063',{map:concrete,roughness:1}),pipeB=std('#6f625a',{roughness:.5}),pipeN=std('#1f8a3c',{roughness:.42}),clamp_=std('#c9ccc9',{roughness:.35,metalness:.5}),pipeG=std('#a5abaf',{roughness:.4,metalness:.6}),tube=lit('#f6f9ff',3.4),whiteL=std('#eceeea',{roughness:.6}),yel=std('#e9b93a',{roughness:.6}),green=std('#2f7d5a',{roughness:.45,envMapIntensity:.5}),blueP=std('#2b5fa8',{roughness:.45}),blackM=std('#17181a',{roughness:.6});
const ACC={8:'#7b4fb0',7:'#2f6fc4',6:'#ea6a48',5:'#2a9a55',4:'#d99a1e',3:'#1f9a9a'}; // B6 주황은 실제 사진, 나머지 층은 창작
const edgeM=std('#ea6a48',{roughness:.55,userData:{keep:1}});
const guard=tex(64,256,(g,w,h)=>{g.fillStyle='#f0c22e';g.fillRect(0,0,w,h);g.fillStyle='#17181a';for(let y=-64;y<h+64;y+=64){g.beginPath();g.moveTo(0,y);g.lineTo(w,y+34);g.lineTo(w,y+66);g.lineTo(0,y+32);g.fill()}}),guardM=std('#fff',{map:guard,roughness:.55});
function pillarTex(f,side,n){return tex(256,768,(g,w,h)=>{g.fillStyle='#e9e8e3';g.fillRect(0,0,w,h);noise(g,w,h,2500,.05);g.fillStyle=ACC[f];g.fillRect(0,0,w,h*.60);noise(g,w,h*.6,1200,.05);g.fillStyle='rgba(0,0,0,.20)';g.fillRect(0,h*.585,w,h*.015);g.fillStyle='#fff';g.textAlign='center';g.font='700 78px "Noto Sans KR"';g.fillText('B'+f,w*.27,h*.42);g.font='66px "Noto Sans KR"';g.fillText(side+n,w*.72,h*.42);g.fillStyle='rgba(0,0,0,.16)';g.fillRect(0,h*.95,w,h*.05)})}
for(let i=0;i<6;i++)pillarM.push(std('#fff',{roughness:.7,userData:{keep:1}}));
const glowM=new T.MeshBasicMaterial({map:tex(128,64,(g,w,h)=>{g.save();g.scale(1,.5);const k=g.createRadialGradient(64,64,0,64,64,64);k.addColorStop(0,'rgba(235,243,255,.95)');k.addColorStop(.25,'rgba(215,230,255,.38)');k.addColorStop(1,'rgba(200,220,255,0)');g.fillStyle=k;g.fillRect(0,0,128,128);g.restore()}),transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.6});
const freeM=lit('#28ff6a',2.2),busyM=lit('#ff2d22',2.2);let seedv=11;const rs=()=>(seedv=(seedv*48271)%2147483647)/2147483647;
const flatP=(w,d,m,x,z,y,P)=>{const q=new T.Mesh(new T.PlaneGeometry(w,d),m);q.rotation.x=-Math.PI/2;q.position.set(x,y,z);P.add(q);return q};
const laneArrow=new T.MeshStandardMaterial({map:tex(128,384,(g,w,h)=>{g.fillStyle='#eceeea';g.translate(w/2,h/2);g.scale(1.7,5.2);g.beginPath();[[0,-32],[24,-8],[7,-8],[7,32],[-7,32],[-7,-8],[-24,-8]].forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.fill()}),transparent:true,depthWrite:false,roughness:.6});
for(let i=0;i<NS;i++){
  const G=new T.Group(),PG=new T.Group(),RG=new T.Group(),MG=new T.Group(),WG=new T.Group(),QG=new T.Group(),EG=new T.Group(),LG=new T.Group(),LS=new T.Group();W0.add(G);segs.push(G);Object.assign(G.userData,{i,RG,MG,QG,EG,LG});LG.add(LS,PG,QG,EG);
  // 천장은 가운데 벽 자리(x=-1.87)에서 둘로 나눈다. 왼쪽은 1번 출구 오르막이 뚫고 올라가는 칸에서 함께 숨긴다
  for(const[w,x,P]of[[18.87,7.565,G],[15.13,-9.435,LS]]){box(w,.25,SEG,ceilM,x,3.2,0,P);box(w,.36,.5,ceilM,x,2.93,-SEG/2,P)}
  for(const[x,k]of[[-4.35,0],[3.5,3]]){const m=pillarM[k+i%3];box(.80,3.1,.80,m,x,1.55,-SEG/2,x<0?LS:G)}
  if(i%3===1){box(.52,1.5,.26,clamp_,-4.35,.95,-SEG/2+.54,LS);box(.44,.02,.02,blackM,-4.35,1.15,-SEG/2+.68,LS);box(.10,.10,.06,lit('#ff2a1c',2),-4.35,1.62,-SEG/2+.69,LS)}
  // 천장: 등 줄, 전선 받침, 회갈색 배관 두 줄, 굵은 초록 배관 두 줄
  for(const x of[-1.15,-7.2,5.6])for(const z of[-1.9,1.85]){const P=x<-2?LS:G;box(.17,.05,1.5,tube,x,2.52,z,P);box(.24,.05,1.6,pipeG,x,2.57,z,P);const q=new T.Mesh(new T.PlaneGeometry(1.9,1.0),glowM);q.position.set(x,2.50,z+.8);P.add(q)}
  box(.10,.10,SEG,pipeG,-1.15,2.66,0,G);box(.62,.05,SEG,pipeB,-.35,2.78,0,G);
  for(const[x,r,y,m]of[[.42,.10,2.70,pipeB],[1.18,.11,2.72,pipeB],[2.10,.16,2.60,pipeN],[2.62,.16,2.60,pipeN]]){const q=new T.Mesh(new T.CylinderGeometry(r,r,SEG,12,1,true),m);q.rotation.x=Math.PI/2;q.position.set(x,y,0);G.add(q);const k=new T.Mesh(new T.CylinderGeometry(r+.012,r+.012,.07,12,1,true),clamp_);k.rotation.x=Math.PI/2;k.position.set(x,y,1.2);G.add(k);box(.02,.4,.02,pipeB,x,y+.3,1.2,G)}
  if(i%2){box(6.32,.13,.13,pipeN,1.29,2.86,-2.6,G);box(2.18,.13,.13,pipeN,-2.96,2.86,-2.6,LS)}
  for(const x of[-1.62,1.86])box(.26,.008,SEG,edgeM,x,.006,0,x<0?LS:G);
  if(i%2)flatP(1.0,3.0,laneArrow,0,0,.012,G);
  for(const[x0,s]of[[-6.9,-1],[4.75,1]]){for(const z of[-3.55,-1.25,1.25,3.55])box(4.9,.008,.10,edgeM,x0,.008,z,s<0?LS:G);if(i%4===(s>0?2:1))box(4.8,.006,2.38,blueP,x0,.005,s>0?-2.4:0,s<0?LS:G);
    for(const z of[-2.4,0,2.4]){box(.16,.10,1.6,yel,x0+s*1.75,.05,z,s<0?LS:z?G:MG);
      const free=s>0?false:rs()<.10,may=s<0&&!free&&rs()<.45;box(.12,.09,.12,free?freeM:busyM,x0-s*1.7,2.5,z,may?QG:s<0?LS:G);if(may)box(.12,.09,.12,freeM,x0-s*1.7,2.5,z,EG);
      if(!free){const m=MODELS[Math.floor(rs()*MODELS.length)],c=makeParked(m,SPEC[m].colors[Math.floor(rs()*3)]);c.position.set(x0+s*(.1+rs()*.3),0,z+(rs()-.5)*.2);c.rotation.y=s*Math.PI/2*(rs()<.25?-1:1)+(rs()-.5)*.04;if(rs()<.42)c.add(new T.Mesh(snowGeo(m),snowM));(may?QG:s<0?PG:z?RG:MG).add(c)}}}
  box(.25,3.2,SEG,wallM,-10.6,1.6,0,LS);G.userData.W=box(.25,3.2,SEG,wallM,8.1,1.6,0,WG);
  mergeStatic(G,true);mergeStatic(EG,true);mergeStatic(LS,true);for(const g of[PG,RG,MG,QG]){mergeStatic(g);g.traverse(o=>o.layers.set(1))}G.add(RG,MG,LG,WG);
}
// 아래층에서 올라오는 램프(층 시작 위치)
const arrow=(g,x,y,r,s)=>{g.save();g.translate(x,y);g.rotate(r);g.scale(s,s);g.beginPath();[[0,-30],[26,0],[9,0],[9,30],[-9,30],[-9,0],[-26,0]].forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.fill();g.restore()};
const mkC=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return{g:c.getContext('2d'),t,w,h}},labelC=[mkC(900,254),mkC(900,254)],overC=mkC(1024,198);
// [0]은 앞에 보이는 오르막, [1]은 방금 올라온 오르막
const bandM=[0,1].map(()=>std('#fff',{roughness:.6})),labelM=labelC.map(c=>new T.MeshBasicMaterial({map:c.t})),overM=new T.MeshBasicMaterial({map:overC.t,toneMapped:false});
const rampTex=tex(1024,512,(g,w,h)=>{g.fillStyle='#938b7b';g.fillRect(0,0,w,h);noise(g,w,h,9000,.10,3);for(let x=0;x<w;x+=32){g.fillStyle='rgba(20,22,24,.42)';g.fillRect(x,46,9,h-92);g.fillStyle='rgba(255,255,255,.10)';g.fillRect(x+9,46,4,h-92)}g.fillStyle='#e9b93a';g.fillRect(0,18,w,14);g.fillRect(0,h-32,w,14);g.fillStyle='rgba(240,241,236,.92)';arrow(g,w/2,h/2,-Math.PI/2,4.2)},[4.2,1]),rampM=std('#fff',{map:rampTex,roughness:.75});
const ramp2M=std('#fff',{roughness:.75,map:tex(1024,1024,(g,w,h)=>{g.fillStyle='#938b7b';g.fillRect(0,0,w,h);noise(g,w,h,12000,.10,3);for(let y=0;y<h;y+=32){g.fillStyle='rgba(20,22,24,.34)';g.fillRect(50,y,w-100,9)}g.fillStyle='#e9b93a';g.fillRect(24,0,14,h);g.fillRect(w-38,0,14,h);g.fillStyle='#f1f1ec';for(const y of[60,560])g.fillRect(w/2-9,y,18,300);for(const x of[.27,.73])arrow(g,w*x,h/2,0,3.4)},[1,3.4])});
const ramp1M=std('#fff',{roughness:.75,map:tex(512,1024,(g,w,h)=>{g.fillStyle='#938b7b';g.fillRect(0,0,w,h);noise(g,w,h,6000,.10,3);for(let y=0;y<h;y+=32){g.fillStyle='rgba(20,22,24,.34)';g.fillRect(44,y,w-88,9)}g.fillStyle='#e9b93a';g.fillRect(20,0,14,h);g.fillRect(w-34,0,14,h);g.fillStyle='#f1f1ec';arrow(g,w/2,h/2,0,3.4)},[1,3.4])});
const rampG=new T.Group();{const w=std('#c4c6c3',{map:concrete});for(const s of[-1,1]){box(6.0,1.25,.22,w,5.1,.62,s*1.9,rampG);box(6.0,.16,.24,guardM,5.1,1.1,s*1.9,rampG);box(.3,1.3,.3,guardM,2.1,.65,s*1.9,rampG)}
  for(const s of[-1,1])box(.25,3.2,1.85,wallM,8.1,1.6,s*2.85,rampG);
  mergeStatic(rampG,true);const g=new T.PlaneGeometry(6.3,3.7),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setX(i,u.getX(i)*.21);g.rotateX(-Math.PI/2);g.translate(5.05,.016,0);rampG.add(new T.Mesh(g,rampM));
  const m=new T.Mesh(new T.PlaneGeometry(3.2,.62),overM);m.position.set(8.4,2.62,0);m.rotation.y=Math.PI/2;rampG.add(m);
  W0.add(rampG);rampG.visible=false}
// 굽은 터널: 갈림길 입구부터 위층(ramp), 반대쪽 길(pass), 지상(exit)까지 한 덩어리로 이어진다. 좌표는 갈림길 기준
const guardR=guard.clone();guardR.wrapS=guardR.wrapT=T.RepeatWrapping;guardR.needsUpdate=true;const guardRM=std('#fff',{map:guardR,roughness:.55}),bandG=std('#0b6a42',{roughness:.6}),bandP=std('#1559a6',{roughness:.6});
function tunnel(kind,x){
  const P=PATH[kind][x],G=new T.Group(),st=new T.Group(),hw=MOUTH[kind].w/2,co=kind==='exit'?(x===1?1:-1)*LANE/2:0,d0=P.dm-.12,d1=P.L+(kind==='exit'?11.9:.05);G.add(st);
  const pt=(d,off,y)=>{const o=P.at(d),f=off+co;return[o.x+Math.cos(o.a)*f,P.rise(d)+y,-(o.p+Math.sin(o.a)*f)]};
  const rib=(a,ya,b,yb,m,per,to=st)=>{const n=Math.ceil((d1-d0)/.4),p=[],u=[],I=[];for(let i=0;i<=n;i++){const d=d0+(d1-d0)*i/n;p.push(...pt(d,a,ya),...pt(d,b,yb));u.push(0,(d-d0)/per,1,(d-d0)/per);if(i<n){const k=i*2;I.push(k,k+1,k+2,k+1,k+3,k+2)}}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(I);g.computeVertexNormals();const q=new T.Mesh(g,m);to.add(q);return q};
  const put=(o,d,off,y,ry=0)=>{o.position.set(...pt(d,off,y));o.rotation.order='YXZ';o.rotation.y=P.at(d).a+ry;if(!ry)o.rotation.x=P.tilt(d)[1];return o};
  rib(-hw,.016,hw,.016,kind==='exit'?ramp2M:ramp1M,26);rib(-hw,3.1,-hw,0,wallM,3);rib(hw,0,hw,3.1,wallM,3);rib(hw,3.06,-hw,3.06,ceilM,3);
  rib(-hw+.03,.44,-hw+.03,.18,guardRM,1.9);rib(hw-.03,.18,hw-.03,.44,guardRM,1.9);
  for(let d=d0+1.6;d<d1-1;d+=3.3)for(const lx of kind==='exit'?[-1.7,1.7]:[0]){put(box(.17,.05,1.6,tube,0,0,0,st),d,lx,2.98);const w=new T.Mesh(new T.PlaneGeometry(1.7,.9),glowM);put(w,d,lx,2.94);st.add(w)}
  mergeStatic(st,true);
  const bm=kind==='ramp'?bandM[0]:kind==='pass'?bandP:bandG;for(const m of[rib(-hw+.02,1.42,-hw+.02,.98,bm,5,G),rib(hw-.02,.98,hw-.02,1.42,bm,5,G)])m.userData.band=kind==='ramp';
  if(kind==='ramp')for(const d of[P.dm+2.2,P.dm+9,P.L-2.6]){const m=new T.Mesh(new T.PlaneGeometry(2.4,.68),labelM[0]);put(m,d,-hw+.17,1.92,Math.PI/2);m.userData.label=1;G.add(m)}
  if(kind==='pass')for(const d of[P.dm+7,P.dm+13]){const w=P.at(d),m=new T.Mesh(new T.PlaneGeometry(1.7,.62),passM[x]);put(m,d,(x===1?1:-1)*(hw-.12),1.95,(x===1?-1:1)*Math.PI/2);G.add(m)}
  return G}
const passM={};for(const x of[1,2])passM[x]=new T.MeshBasicMaterial({map:tex(512,186,(g,w,h)=>{g.fillStyle='#f4f8fc';g.fillRect(0,0,w,h);g.fillStyle='#0d74c4';arrow(g,w/2,h/2,x===1?-Math.PI/2:Math.PI/2,2.5)})});
const TUN={},ARR={};for(const k of['ramp','exit']){TUN[k]={};ARR[k]={};for(const x of[1,2]){const G=TUN[k][x]=tunnel(k,x),C=ARR[k][x]=G.clone();C.traverse(o=>{if(o.userData.band)o.material=bandM[1];if(o.userData.label)o.material=labelM[1]});C.visible=false;S.add(C)}}
// 차들이 묻혀 온 물(비)과 녹다 만 눈(눈)이 바퀴 자국으로 남는다. 위층일수록 진하다
const trackM={},trackMat=k=>trackM[k]??=new T.MeshStandardMaterial({transparent:true,depthWrite:false,roughness:.09,envMapIntensity:1.25,map:tex(512,1024,(g,w,h)=>{
  const dot=(x,y,rx,ry,c)=>{g.fillStyle=c;for(const o of[-h,0,h]){g.beginPath();g.ellipse(x,y+o,rx,ry,0,0,7);g.fill()}},gs=()=>(Math.random()+Math.random()+Math.random()-1.5)/1.5;
  for(const s of[.23,.77]){for(let i=0;i<520;i++)dot(w*s+gs()*34,Math.random()*h,8+Math.random()*20,16+Math.random()*60,'rgba(44,40,34,.10)');
    for(let i=0;i<70;i++)dot(w*s+gs()*78,Math.random()*h,3+Math.random()*12,3+Math.random()*16,'rgba(44,40,34,.30)');
    if(k==='snow')for(let i=0;i<620;i++){const u=(Math.random()<.5?-1:1)*(26+Math.abs(gs())*52);dot(w*s+u,Math.random()*h,1.5+Math.random()*5.5,2+Math.random()*7,`rgba(${200+Math.random()*40|0},${206+Math.random()*38|0},${212+Math.random()*36|0},${.25+Math.random()*.55})`)}}
  for(let i=0;i<60;i++)dot(Math.random()*w,Math.random()*h,2+Math.random()*7,2+Math.random()*7,'rgba(44,40,34,.34)')},[1,6])});
const track=new T.Mesh(new T.PlaneGeometry(2.86,90),trackMat('rain'));track.rotation.x=-Math.PI/2;track.position.set(.05,.0105,0);track.visible=false;W0.add(track);
let wetR=1;function setMood(){const w=sim.wet,k=1-.24*w,calm=sim.hour.k==='am'||sim.hour.k==='last';snowM.visible=sim.sky==='snow';for(const g of segs){g.userData.QG.visible=!calm;g.userData.EG.visible=calm}
  floorM.color.setRGB(k,k,k);floorM.roughness=.5-.24*w;wetR=1+w*.9;for(const m of[rampM,ramp1M,ramp2M]){m.color.setRGB(k,k,k);m.roughness=.75-.42*w}
  if(w){track.material=trackMat(sim.sky);track.material.opacity=clamp(.12+w*1.5)}}
const labels=(i,f)=>{const{g,t,w,h}=labelC[i];bandM[i].color.set(ACC[f]||'#0b6a42');g.fillStyle='#e9eae6';g.fillRect(0,0,w,h);g.fillStyle=ACC[f+1]||'#444';g.textAlign='center';g.font='170px "Do Hyeon"';g.fillText('B'+(f+1),170,186);g.fillStyle=ACC[f]||'#444';g.fillText('B'+f,w-170,186);g.fillStyle='#17181a';arrow(g,w/2,h/2,Math.PI/2,2.6);t.needsUpdate=true};
function rampSigns(f){
  const o=overC;o.g.fillStyle=ACC[f];o.g.fillRect(0,0,o.w,o.h);o.g.fillStyle='#fff';o.g.textAlign='center';const rt=sim?.route;o.g.font=(rt?118:150)+'px "Do Hyeon"';o.g.fillText(rt?'B'+f+'  '+rt+'번 출구 방면':'B'+f+'  서행',o.w/2,rt?140:150);o.t.needsUpdate=true}
// 기둥은 출발 층에서만 보인다. 층을 뽑는 동안 그 층 그림을 미리 만들어 둔다
const pillarT={},pillarAt=(f,i)=>(pillarT[f]??=[])[i]??=pillarTex(f,i<3?'F':'G',[26,27,28][i%3]);
function setFloor(f,hall){rampSigns(f);labels(0,f-1);labels(1,f);edgeM.color.set(ACC[f]);if(hall)pillarM.forEach((m,i)=>{const had=!!m.map;m.map=pillarAt(f,i);if(!had)m.needsUpdate=true})}

// 표지판, 합류 구간
const sign=(w,h,W,H,f)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex(W,H,f)}));return m};
const exitC=mkC(1024,190),exitS=new T.Group();{const m=new T.Mesh(new T.PlaneGeometry(3.0,.56),new T.MeshBasicMaterial({map:exitC.t,toneMapped:false}));m.position.z=.05;exitS.add(m);box(3.1,.64,.08,clamp_,0,0,0,exitS);for(const s of[-1,1])box(.03,.5,.03,pipeB,s*1.3,.55,0,exitS);exitS.position.set(0,2.22,0);W0.add(exitS)}
function exitSign(f,x){const{g,t,w,h}=exitC;g.fillStyle='#f4f8fc';g.fillRect(0,0,w,h);g.fillStyle='#0d74c4';g.textAlign='center';g.font='104px "Do Hyeon"';if(x){arrow(g,200,96,x===1?-.8:.8,2.2);g.fillText(x+'번 출구',580,132)}else{arrow(g,78,96,-Math.PI/2,1.9);arrow(g,w-78,96,0,1.9);g.fillText('1번 출구',305,132);g.fillText('2번 출구',720,132);g.fillRect(509,30,6,130)}t.needsUpdate=true}
const goArrow=new T.Group();{for(let i=0;i<4;i++){const m=new T.Mesh(new T.PlaneGeometry(1.5,1.3),new T.MeshBasicMaterial({map:tex(256,220,g=>{g.fillStyle='#fff34a';g.beginPath();[[128,20],[236,130],[236,200],[128,96],[20,200],[20,130]].forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.fill()}),transparent:true,depthWrite:false,toneMapped:false,fog:false}));m.rotation.x=-Math.PI/2;m.position.set(0,.03,-i*1.9);goArrow.add(m)}S.add(goArrow);goArrow.visible=false}

const slotM=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:tex(256,512,(g,w,h)=>{g.fillStyle='rgba(40,255,150,.55)';g.fillRect(0,0,w,h);g.strokeStyle='#b6ffd9';g.lineWidth=18;g.strokeRect(9,9,w-18,h-18)}),transparent:true,depthWrite:false,toneMapped:false}));slotM.rotation.x=-Math.PI/2;S.add(slotM);slotM.visible=false;
const ground=makeGround(R);let baked=null;const lookOut=(c,w)=>{const L=ground.look(c,w);if(L!==baked)S.userData.bake(baked=L);return L};S.add(ground.G);
// --- 층마다 있는 갈림길: 왼쪽 1번 출구 길, 오른쪽 2번 출구 길. 지금 길이 아닌 쪽은 연결 통로다 ---
const forkG=new T.Group(),forkV=[],blankW={},hallF=new T.Mesh(new T.PlaneGeometry(26,HALL.wall+HALL.back+.1),floorM);{
  const st=new T.Group(),pk=new T.Group();forkG.add(st);{const g=hallF.geometry,u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*26/25.1,u.getY(i)*.101);hallF.rotation.x=-Math.PI/2;hallF.position.set(0,0,(HALL.back-HALL.wall)/2);forkG.add(hallF)}
  box(44,.25,15.4,ceilM,0,3.2,-3.6,st);for(const z of[-7.5,0])box(26,.36,.5,ceilM,0,2.93,z,st);box(26,.42,.4,ceilM,0,2.92,HALL.back-.1,st);
  box(26,.8,.4,wallM,0,2.86,-11.2,st);for(const s of[-1,1])box(.3,3.2,15.4,wallM,s*13,1.6,-3.6,st);box(5,3.2,.25,wallM,10.6,1.6,HALL.back,st);box(2.5,3.2,.25,wallM,-11.8,1.6,HALL.back,st);
  for(const x of[-1.7,1.7])for(const z of[2,-1.75,-5.5]){box(.17,.05,1.5,tube,x,2.6,z,st);const q=new T.Mesh(new T.PlaneGeometry(1.9,1),glowM);q.position.set(x,2.57,z+.8);st.add(q)}
  for(const[x,m]of[[4.2,pipeN],[4.75,pipeN],[-4.2,pipeB],[-4.6,pipeB]]){const q=new T.Mesh(new T.CylinderGeometry(.15,.15,14.8,12,1,true),m);q.rotation.x=Math.PI/2;q.position.set(x,2.62,-3.5);st.add(q)}
  for(const[x,z,k]of[[-10.4,-6.5,2],[10.4,-6.5,5]])box(.8,3.1,.8,pillarM[k],x,1.55,z,st);
  for(const[x,z,m,c]of[[-8.6,1.4,1,0],[-8.6,-1.2,4,1],[8.6,1.2,3,0],[8.6,-1.4,6,1]]){const k=makeParked(MODELS[m],SPEC[MODELS[m]].colors[c]);k.position.set(x,0,z);k.rotation.y=(x<0?-1:1)*Math.PI/2;if(m%3!==2)k.add(new T.Mesh(snowGeo(MODELS[m]),snowM));pk.add(k)}
  const signM=(f,pass)=>new T.MeshBasicMaterial({toneMapped:false,map:tex(930,318,(g,w,h)=>{const e=EXITS[f],l=f===1;g.fillStyle=pass?'#1559a6':'#0b6a42';g.fillRect(0,0,w,h);g.strokeStyle='#fff';g.lineWidth=9;g.strokeRect(12,12,w-24,h-24);g.fillStyle='#fff';g.textAlign='left';g.font='150px "Do Hyeon"';g.fillText(e.n,l?250:60,168);g.font='82px "Do Hyeon"';g.fillText(pass?'연결 통로로 건너가기':e.to,l?250:60,270);arrow(g,l?135:w-130,pass&&!l?120:h/2,l?-.8:.8,pass&&!l?2.4:3)})});
  for(const f of[1,2]){const s=f===1?-1:1;for(const kind of['ramp','exit']){const{x,w}=MOUTH[kind],hw=w/2,a=x-hw-.12,b=x+hw+.12,G=new T.Group(),fr=new T.Group(),IN=new T.Group();
    // 정면 벽: 입구 안쪽과 바깥쪽
    box(a,3.2,.5,wallM,s*a/2,1.6,-11.3,IN);box(a,.55,.52,edgeM,s*a/2,2.05,-11.3,IN);mergeStatic(IN,true);G.add(IN);{const q=flatP(1.15,3.3,laneArrow,s*1.2,-4.6,.014,G);q.rotation.z=-s*.5}box(13-b,3.2,.5,wallM,s*(b+13)/2,1.6,-11.3,fr);box(13-b,.55,.52,edgeM,s*(b+13)/2,2.05,-11.3,fr);
    // 입구까지 이어지는 바닥 선: 차가 도는 길과 나란하다
    {const P=PATH[kind][f],o=s*(kind==='exit'?w-LANE/2:hw)-.0;for(let d=.8;d<P.dm-.2;d+=.8){const q=P.at(d+.4),l=box(.2,.008,.84,edgeM,q.x+Math.cos(q.a)*o,.006,-(q.p+Math.sin(q.a)*o),fr);l.rotation.y=q.a}}
    mergeStatic(fr,true);G.add(fr);G.add(TUN[kind][f]);const m=new T.Mesh(new T.PlaneGeometry(3.1,1.06),signM(f,false)),bk=new T.Group();m.position.z=.06;bk.add(m);box(3.2,1.14,.08,clamp_,0,0,0,bk);bk.position.set(s*1.72,2.36,-8.46);G.add(bk);
    forkG.add(G);forkV.push({f,kind,G,IN,bk})}
    // 이 끝에 출구가 없는 쪽은 막힌 벽
    const B=blankW[f]=new T.Group();box(13,3.2,.5,wallM,s*6.5,1.6,-11.3,B);box(13,.55,.52,edgeM,s*6.5,2.05,-11.3,B);mergeStatic(B,true);forkG.add(B)}
  const cv=sign(2.4,.74,512,158,(g,w,h)=>{g.fillStyle='#ffcf1f';g.fillRect(0,0,w,h);g.fillStyle='#17181a';for(let i=0;i<4;i++)for(const s of[-1,1]){g.beginPath();const o=w/2+s*(16+i*62);g.moveTo(o,14);g.lineTo(o+s*30,14);g.lineTo(o+s*62,h/2);g.lineTo(o+s*30,h-14);g.lineTo(o,h-14);g.lineTo(o+s*32,h/2);g.fill()}});cv.position.set(0,1.05,-11.02);forkG.add(cv);
  mergeStatic(st,true);mergeStatic(pk);pk.traverse(o=>o.layers.set(1));forkG.add(pk);W0.add(forkG)}
// 가는 길 왼쪽에 먼저 나오는 1번 출구 자리: 왼쪽 주차 칸 네 개를 비우고 입구를 낸다. 그 뒤로는 끝까지 벽이 이어진다
const sideG=new T.Group();{const z0=HALL.back,z1=-11.1,z2=HALL.back-GAP*SEG,L=z1-z2,zm=(z1+z2)/2;
  {const w=11.3,x=-7.52;box(w,.25,z0-z1,ceilM,x,3.2,(z0+z1)/2,sideG);for(const z of[-.3,-7.8])box(w,.36,.5,ceilM,x,2.93,z,sideG); // 갈라지는 자리의 왼쪽 천장
    for(const z of[1.6,-3.2,-7])for(const lx of[-5.4,-9.6]){box(.17,.05,1.5,tube,lx,2.6,z,sideG);const q=new T.Mesh(new T.PlaneGeometry(1.9,1),glowM);q.position.set(lx,2.57,z+.8);sideG.add(q)}}
  box(2.5,3.2,.25,wallM,-11.8,1.6,z0,sideG);box(.3,3.2,z0-z1,wallM,-13,1.6,(z0+z1)/2,sideG);
  box(.25,3.2,L,wallM,-1.87,1.6,zm,sideG);box(.27,.44,L,edgeM,-1.87,1.2,zm,sideG);box(.29,.26,L,guardM,-1.87,.31,zm,sideG);box(.36,1.5,.36,guardM,-1.87,.75,z1-.06,sideG);
  box(11.2,3.2,.25,wallM,-7.4,1.6,z2,sideG);mergeStatic(sideG,true);
  const m2=new T.MeshBasicMaterial({map:tex(700,210,(g,w,h)=>{g.fillStyle='#0b6a42';g.fillRect(0,0,w,h);g.strokeStyle='#fff';g.lineWidth=8;g.strokeRect(9,9,w-18,h-18);g.fillStyle='#fff';g.textAlign='center';g.font='120px "Do Hyeon"';g.fillText('2번 출구',w/2+60,148);arrow(g,110,h/2,0,2.3)}),toneMapped:false});
  for(const z of[z1-1.4,z1-8]){const b=new T.Group(),q=new T.Mesh(new T.PlaneGeometry(1.9,.57),m2);q.position.z=.05;b.add(q);box(1.98,.65,.08,clamp_,0,0,0,b);b.position.set(.1,2.3,z);sideG.add(b)}
  W0.add(sideG)}
// --- 지나는 층: 주차구역 없이 오르막 사이를 잇는 막힌 통로. 오른쪽 벽에 그 층 차들이 나오는 입구가 뚫려 있다 ---
// 좌표는 갈림길(forkG) 기준. 올라온 터널 끝(p=PE)에서 다음 터널 입구(dm)까지 같은 너비의 벽이 끊기지 않고 이어진다
const landC=mkC(1024,420),shaft={},SF=3*SEG+7.8,GATES=[2],mouthLampM=new T.MeshBasicMaterial({color:'#ffb02e'});
function makeShaft(kind,x){
  const P=PATH[kind][x],G=new T.Group(),st=new T.Group(),hw=MOUTH.ramp.w/2,D0=PE-SF+HALL.stop,D1=P.dm-.1,ex=kind==='exit',co=ex?(x===1?1:-1)*LANE/2:0,W=ex?MOUTH.exit.w/2:hw,dp=p=>p-SF+HALL.stop,T1=1.86;G.add(st);
  const u=d=>ease(clamp((d-1)/(P.dm-2.2))),L=d=>-hw+(co-W+hw)*u(d),R=d=>hw+(co+W-hw)*u(d);
  const pt=(d,o,y)=>{const a=P.at(d);return[a.x+Math.cos(a.a)*o,y,-(a.p+Math.sin(a.a)*o)]};
  const rib=(d0,d1,a,ya,b,yb,m,per)=>{const n=Math.max(1,Math.ceil((d1-d0)/.5)),p=[],w=[],I=[];for(let i=0;i<=n;i++){const d=d0+(d1-d0)*i/n;p.push(...pt(d,a(d),ya),...pt(d,b(d),yb));w.push(0,(d-D0)/per,1,(d-D0)/per);if(i<n){const k=i*2;I.push(k,k+1,k+2,k+1,k+3,k+2)}}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(w,2));g.setIndex(I);g.computeVertexNormals();const q=new T.Mesh(g,m);G.add(q);return q},off=(f,k)=>d=>f(d)+k;
  rib(D0,D1,L,.014,R,.014,ramp1M,26);rib(D0,D1,R,3.06,L,3.06,ceilM,3);
  rib(D0,D1,L,3.1,L,0,wallM,3);rib(D0,D1,off(L,.02),1.42,off(L,.02),.98,edgeM,5);rib(D0,D1,off(L,.03),.44,off(L,.03),.18,guardRM,1.9);
  let a=D0;const hole=GATES.map(n=>[dp(n*SEG-1.5),dp(n*SEG+3.1)]);for(const[h0,h1]of[...hole,[D1,D1]]){if(h0>a){rib(a,h0,R,0,R,3.1,wallM,3);rib(a,h0,off(R,-.02),.98,off(R,-.02),1.42,edgeM,5);rib(a,h0,off(R,-.03),.18,off(R,-.03),.44,guardRM,1.9)}if(h1>h0)rib(h0,h1,R,2.5,R,3.1,wallM,3);a=h1}
  for(let d=D0+1.6;d<D1-.8;d+=3.3){const o=P.at(d),b=box(.17,.05,1.6,tube,...pt(d,(L(d)+R(d))/2,2.98),st);b.rotation.y=o.a;const w=new T.Mesh(new T.PlaneGeometry(1.7,.9),glowM);w.position.set(...pt(d,(L(d)+R(d))/2,2.94));w.rotation.y=o.a;st.add(w)}
  // 층 입구: 옆으로 난 짧은 길
  GATES.forEach((n,i)=>{const z=q=>SF-q,p0=n*SEG-1.5,p1=n*SEG+3.1,pm=(p0+p1)/2,xl=11.4,xm=T1+xl/2;
    const f=new T.Mesh(new T.PlaneGeometry(xl,p1-p0),floorM);f.rotation.x=-Math.PI/2;f.position.set(xm,.012,z(pm));G.add(f);box(xl,.2,p1-p0+.4,ceilM,xm,3.12,z(pm),st);
    for(const[q,s]of[[p0,-1],[p1,1]]){box(xl,3.1,.22,wallM,xm,1.55,z(q+s*.11),st);box(xl,.44,.24,edgeM,xm,1.2,z(q+s*.10),st);box(xl,.26,.25,guardM,xm,.31,z(q+s*.10),st);box(.26,2.5,.26,guardM,T1+.06,1.25,z(q+s*.10),st)}
    box(.25,3.1,p1-p0+.4,wallM,T1+xl,1.55,z(pm),st);box(.27,.44,p1-p0+.4,edgeM,T1+xl,1.2,z(pm),st);
    for(const lx of[3.6,7.6]){box(1.5,.05,.17,tube,lx,2.94,z(pm),st)}
    for(const q of[p0,p1])box(.12,.16,.12,mouthLampM,T1-.05,2.42,z(q),st);
    for(let q=p0+.3;q<p1-.2;q+=.9)box(.14,.01,.5,whiteL,T1-.06,.02,z(q+.2),st);
    const m=new T.Mesh(new T.PlaneGeometry(3.4,1.394),landM);m.position.set(-hw+.05,2.02,z(n*SEG-4.6));m.rotation.y=Math.PI/2;G.add(m);});
  mergeStatic(st,true);return G}
const landM=new T.MeshBasicMaterial({map:landC.t}),shaftCap=new T.Group();box(4.4,3.1,.2,wallM,0,1.55,SF-PE+.12,shaftCap);box(4.4,.44,.22,edgeM,0,1.2,SF-PE+.11,shaftCap);
{const base=[...forkG.children];forkG.userData.hall=base.filter(o=>!forkV.some(v=>v.G===o)&&o!==blankW[1]&&o!==blankW[2])}
for(const k of['ramp','exit']){shaft[k]={};for(const x of[1,2]){const G=shaft[k][x]=makeShaft(k,x);G.visible=false;forkG.add(G)}}shaftCap.visible=false;forkG.add(shaftCap);
// --- 정산 차단기: 출발 층의 통로 입구 바로 앞. 정산기는 운전석 쪽(왼쪽)에 있다 ---
const TOLL={},lampR=lit('#ff3b2a',2.2);{const stripe=std('#fff',{map:tex(256,16,(g,w,h)=>{for(let i=0;i<8;i++){g.fillStyle=i%2?'#f4f4f0':'#d62a1c';g.fillRect(i*32,0,32,h)}})}),kiosk=std('#e2462f'),post=std('#e9e6df');
  for(const o of forkV)if(o.kind==='ramp'){const P=PATH.ramp[o.f],G=new T.Group(),st=new T.Group(),dg=P.dm-GATE;G.add(st);const at=(d,off,y,ob)=>{const q=P.at(d);ob.position.set(q.x+Math.cos(q.a)*off,y,-(q.p+Math.sin(q.a)*off));ob.rotation.y=q.a;return ob};
    const bx=(w,h,l,m,d,off,y)=>at(d,off,y,box(w,h,l,m,0,0,0,st));bx(.32,1.12,.4,kiosk,dg,-1.92,.56);bx(.3,1.45,.36,post,dg-1.9,-1.9,.72);bx(.36,.12,.44,kiosk,dg-1.9,-1.9,1.5);bx(.26,.95,.26,post,dg,1.92,.47);bx(3.4,.02,.22,whiteL,dg-.75,0,.02);
    const a=at(dg,-1.75,1.02,new T.Group()),W=3.5;box(W,.13,.06,stripe,W/2,0,0,a);for(let i=0;i<4;i++)box(.05,.05,.02,lampR,.4+i*.8,.10,.035,a);G.add(a);
    const L=mkC(816,100),K=mkC(256,320),lm=new T.MeshBasicMaterial({map:L.t,toneMapped:false}),km=new T.MeshBasicMaterial({map:K.t,toneMapped:false});
    const led=new T.Mesh(new T.PlaneGeometry(2.9,.355),lm);led.position.set((o.f===1?-1:1)*3.6,2.73,-10.97);G.add(led);
    for(const[ry,dx,dz]of[[Math.PI/2,.16,0],[0,0,.19]]){const m=new T.Mesh(new T.PlaneGeometry(.3,.42),km);at(dg-1.9,-1.9+dx,1.16,m);m.rotation.y+=ry;if(dz){const q=P.at(dg-1.9);m.position.x+=Math.sin(q.a)*dz;m.position.z+=Math.cos(q.a)*dz}G.add(m)}
    mergeStatic(st,true);o.G.add(G);TOLL[o.f]={a,L,K,key:''}}}
function tollDraw(gs){for(const x of[1,2]){const A=TOLL[x],s=gs[x],k=s.o>.05?'go':s.c&&!s.c.paid?'pay':'stop';A.a.rotation.z=ease(s.o)*1.42;if(A.key===k)continue;A.key=k;const[a,b,c]={stop:['정지 · 요금 정산','정차','#ff5a48'],pay:['정산 중…','정산중','#ffc94a'],go:['정산 완료 · 출발','완료','#5dff9a']}[k];
    {const{g,t,w,h}=A.L;g.fillStyle='#0a0c0e';g.fillRect(0,0,w,h);g.fillStyle=c;g.textAlign='center';g.font='70px "Do Hyeon"';g.fillText(a,w/2,74);t.needsUpdate=true}
    {const{g,t,w,h}=A.K;g.fillStyle='#0d1a26';g.fillRect(0,0,w,h);g.fillStyle='#cfe0ee';g.textAlign='center';g.font='46px "Do Hyeon"';g.fillText('주차 요금',w/2,80);g.fillStyle=c;g.font='82px "Do Hyeon"';g.fillText(b,w/2,190);g.fillRect(28,236,w-56,40);t.needsUpdate=true}}}
// 지나는 층에서는 주차장과 갈림길을 모두 숨기고 통로만 남긴다
function setShaft(v){const on=!!v.crossing;for(const o of forkG.userData.hall)o.visible=!on;for(const o of forkV)for(const c of o.G.children)if(c!==TUN[o.kind][o.f])c.visible=!on&&(c!==o.IN||o.IN.visible);
  for(const k in shaft)for(const x of[1,2])shaft[k][x].visible=on&&v.only===x&&v.kinds[x]===k;if(on){blankW[1].visible=blankW[2].visible=sideG.visible=false;landSign(v.floor);for(const g of segs)g.visible=false}else shaftCap.visible=false;
  floor.visible=hallF.visible=exitS.visible=!on}
function landSign(f){const g=landC.g,w=1024,h=420;g.fillStyle='#f2f3ef';g.fillRect(0,0,w,h);g.fillStyle=ACC[f];g.fillRect(0,0,400,h);g.textAlign='center';g.fillStyle='#fff';g.font='250px "Do Hyeon"';g.fillText('B'+f,200,300);g.fillStyle='#17181a';g.font='112px "Do Hyeon"';g.fillText('합류 차량',712,180);g.fillStyle='#d8281c';g.fillText('주의!',712,320);landC.t.needsUpdate=true}
// --- 화면 잇기 ---
// 갈림길에서 고르면 좌표만 다음 자리 기준으로 바뀐다. 지금 층(W0)을 그만큼 옮겨 놓으므로 보이는 것은 그대로다.
// 굽은 터널 안에서 앞뒤가 다 가려졌을 때 W0를 다음 층 모양으로 바꾸고, 지나온 터널은 ARR이 이어받는다
let place='',vis=null,low=false,LK=null,outL=null;
const moveTo=(G,k,p)=>{const n=k.P.tf(0,p);G.position.set(n[0],-k.P.H,-n[1]);G.rotation.y=k.P.rot;G.updateMatrixWorld(true)};
const coneG=new T.Group();coneG.visible=false;W0.add(coneG);for(const x of[-4.0,-3.25,-2.5]){const o=std('#f0561d',{roughness:.6}),w=std('#f4f4f0',{roughness:.5});box(.38,.04,.38,o,x,.02,-CONE,coneG);for(const[r0,r1,h,y,m]of[[.15,.115,.22,.15,o],[.115,.085,.18,.35,w],[.085,.03,.28,.58,o]]){const k=new T.Mesh(new T.CylinderGeometry(r1,r0,h,16),m);k.position.set(x,y,-CONE);coneG.add(k)}}
for(const x of[-3.625,-2.875])box(.75,.05,.03,std('#ffd21f'),x,.66,-CONE,coneG);
function dress(v){coneG.visible=!!v.cone; // v 자리의 모양을 입힌다
  vis=v;const out=!v.floor;place=out?'exitRun':'in';ground.G.visible=out;ground.set(place,sim.exit);
  for(const k in ARR)for(const x of[1,2])ARR[k][x].visible=false;
  const k=sim.link;if(k&&v===sim.info&&(v.up||v.crossing||out)){const A=ARR[k.P.kind][k.x];A.visible=true;moveTo(A,k,0)}
  if(out){outL=lookOut(sim.clock,sim.sky);mixT=-1;return}
  outL=null;S.environment=S.userData.env;
  setFloor(v.floor,!v.crossing);setMood();exitSign(v.floor,v.only);forkG.position.z=-v.FP;for(const o of forkV){const sd=v.two&&o.f===1;o.G.visible=o.kind===v.kinds[o.f]&&(v.two||v.only===o.f);o.G.position.z=sd?v.FP-v.FB:0;o.IN.visible=!sd;o.bk.position.x=sd?-3.45:o.f===1?-1.72:1.72}
  blankW[1].visible=v.two||v.only===2;blankW[2].visible=!v.two&&v.only===1;sideG.visible=v.two;sideG.position.z=-v.FB;
  const e=v.FP-HALL.back;floor.position.z=75-e;exitS.position.z=-((v.two?v.FB-HALL.back:e)-3);rampG.visible=v.up;setShaft(v);
  for(const k in pillarT)if(state==='play'&&+k!==sim.start){for(const t of pillarT[k])t?.dispose();delete pillarT[k]}}
function join3(){const k=sim.link,l=!!k&&!k.swapped,v=l?k.old:sim.info;if(v!==vis)dress(v);
  if(l!==low||k!==LK){low=l;LK=k;if(l)moveTo(W0,k,-sim.fp(k.old,k.x));else if(vis.floor){W0.position.set(0,0,0);W0.rotation.y=0;W0.updateMatrixWorld(true)}}
  const dk=k?sim.linkD:99;W0.visible=!!vis.floor||!!k&&dk<k.P.dm+10.8;
  if(k&&!l&&vis===sim.info&&(vis.up||vis.crossing)){ARR[k.P.kind][k.x].visible=sim.me.p<20;shaftCap.visible=!!vis.crossing&&sim.me.p>=20}if(l&&vis.crossing){shaftCap.visible=true;for(const K in ARR)for(const x of[1,2])ARR[K][x].visible=false}
  if(l)for(const o of forkV)if(o.f!==k.x)TUN[o.kind][o.f].visible=dk<k.P.dm+2;if(!l)for(const o of forkV)TUN[o.kind][o.f].visible=true;
  // 지상으로 나갈 때: 출구가 가까워질수록 바깥 빛이 조금씩 섞여 들어온다
  const L=outL,b=L?ease(clamp((sim.me.p+3)/12)):0,M=(x,y)=>x+(y-x)*b;if(L){const q=Math.round(b*56)/56;if(q!==mixT){mixT=q;S.environment=q?S.userData.mix(L,q):S.userData.env}}
  // 비친 빛의 방향도 자리와 함께 옮기고, 터널을 도는 동안 천천히 제자리로 돌린다
  {const y=k&&dk<k.P.L?k.P.rot*(1-ease(clamp(Math.max(0,dk)/k.P.L))):0,p=L?[0,1,2].map(i=>M([2,9,4][i],L.sp[i])):[2,9,4],c=Math.cos(y),s=Math.sin(y);S.environmentRotation.y=y;sunL.position.set(p[0]*c+p[2]*s,p[1],p[2]*c-p[0]*s)}
  S.environmentIntensity=L&&mixT>0?1:.95;hemi.intensity=L?M(1,L.hemi):1;sunL.intensity=L?M(.75,L.sun):.75;sunL.color.set('#fff8ea');if(L)sunL.color.lerp(bgC.set(L.sc),b);
  S.background.set('#2a2622');if(L)S.background.lerp(bgC.set(L.bg),b);S.fog.near=L?M(18,L.near):18;S.fog.far=L?M(74,L.far):74;S.fog.color.copy(S.background)}
const bgC=new T.Color();let mixT=-1;

// 갈림길, 지상, 차 16종을 메뉴에서 미리 한 번씩 그려 둔다. 처음 보이는 순간 화면이 멈칫하지 않게 한다
R.domElement.addEventListener('webglcontextrestored',refreshCars);
const warmQ=[()=>{for(const k of['rain','snow'])R.initTexture(trackMat(k).map)},()=>lookOut(840,'snow'),()=>R.compile(S,cam),()=>warm(W0),()=>warm(goArrow),()=>warm(ground.G),()=>S.userData.mix(baked,.5),...MODELS.map(m=>()=>{const c=SPEC[m].colors[0],v=makeCar(m,c);v.key=m+c;v.setSnow(true);S.add(v.G);warm(v.G);S.remove(v.G);(pool[v.key]??=[]).push(v)}),()=>{const v=makeCar(MODELS[0],SPEC[MODELS[0]].colors[0],{sticker:true});v.key=MODELS[0]+SPEC[MODELS[0]].colors[0]+'s';S.add(v.G);warm(v.G);S.remove(v.G);(pool[v.key]??=[]).push(v)},()=>R.compile(S,cam)];
function warm(G){const old=[],on=o=>{old.push([o,o.visible,o.frustumCulled]);o.visible=true;o.frustumCulled=false};ground.set('exitRun',1);const hide=(P)=>{for(const o of P.children)if(o===G);else if(o===G.parent)hide(o);else if(!o.isLight){old.push([o,o.visible,o.frustumCulled]);o.visible=false}};hide(S);G.traverse(on);
  R.setRenderTarget(MRT);R.clear();R.render(S,mcam);R.setRenderTarget(null);for(const[o,v,f]of old){o.visible=v;o.frustumCulled=f}vis=null;fc=0}

// --- 내 차 실내 ---
const cab=new T.Group();S.add(cab);
const leather=std('#1a1c1f',{roughness:.62,envMapIntensity:.55}),soft=std('#23262a',{roughness:.85,envMapIntensity:.4}),alu=std('#9aa1a7',{roughness:.35,metalness:.8,envMapIntensity:.8});
const HP=new T.MeshPhysicalMaterial({color:'#d9dcdd',roughness:.33,metalness:.2,clearcoat:1,clearcoatRoughness:.05,side:T.DoubleSide});
{ // 후드
  const g=new T.PlaneGeometry(1.7,1.35,24,16),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),v=(p.getY(i)+.675)/1.35;const y=.985-.05*v-.16*v*v*v-.05*Math.pow(Math.abs(x)/.85,3)+.012*Math.cos(x*7)*(1-v);p.setXYZ(i,x*(1-.10*v*v),y,-1.02-v*1.27)}g.computeVertexNormals();cab.add(new T.Mesh(g,HP));
  // 대시보드
  const s=new T.Shape();s.moveTo(-.70,.35);s.lineTo(-.70,.80);s.quadraticCurveTo(-.70,.915,-.82,.925);s.lineTo(-1.25,.915);s.lineTo(-1.25,.35);const e=new T.ExtrudeGeometry(s,{depth:1.7,bevelEnabled:false,curveSegments:12});e.rotateY(-Math.PI/2);const d=new T.Mesh(e,leather);d.material.side=T.DoubleSide;
  {const pp=e.attributes.position;for(let i=0;i<pp.count;i++){const x=pp.getX(i),z=pp.getZ(i);pp.setXYZ(i,x+.85,pp.getY(i),z)}e.computeVertexNormals()}cab.add(d);
  box(1.66,.012,.02,alu,0,.80,-.695,cab);
  box(1.72,1.0,.5,leather,0,.05,-.98,cab);box(.34,.5,1.0,soft,0,.30,-.45,cab);for(const sx of[-1,1]){box(.07,.62,1.7,soft,sx*.86,.62,-.25,cab);box(.10,.05,1.5,leather,sx*.83,.94,-.25,cab)}
  for(const sx of[-1,1]){const a=box(.055,1.04,.06,soft,sx*.86,1.285,-.875,cab);a.rotation.x=.78;a.rotation.z=sx*.08}
  box(1.7,.06,.5,soft,0,1.66,-.42,cab);
}
{const st=new T.Group();for(const o of[...cab.children])st.add(o);mergeStatic(st);cab.add(st)}
const cluster=document.createElement('canvas');cluster.width=640;cluster.height=220;const cg=cluster.getContext('2d'),clusterT=new T.CanvasTexture(cluster);clusterT.colorSpace=T.SRGBColorSpace;
const clusterM=new T.Mesh(new T.PlaneGeometry(.40,.1375),new T.MeshBasicMaterial({map:clusterT,toneMapped:false}));clusterM.position.set(-.37,.985,-.735);clusterM.rotation.x=-.30;cab.add(clusterM);const clusterB=box(.425,.16,.03,blackM,-.37,.983,-.753,cab);clusterB.rotation.x=-.30;
const navi=document.createElement('canvas');navi.width=512;navi.height=300;const ng=navi.getContext('2d'),naviT=new T.CanvasTexture(navi);naviT.colorSpace=T.SRGBColorSpace;
const naviM=new T.Mesh(new T.PlaneGeometry(.29,.17),new T.MeshBasicMaterial({map:naviT,toneMapped:false}));naviM.position.set(.045,.985,-.725);naviM.rotation.set(-.25,-.22,0,'YXZ');cab.add(naviM);const naviB=box(.305,.185,.02,blackM,.045,.985,-.738,cab);naviB.rotation.set(-.25,-.22,0,'YXZ');
// 세로 화면에서는 계기판과 내비를 조금 줄이고 모아서 둘 다 보이게 한다
function dash(pc){for(const m of[clusterM,clusterB]){m.position.x=pc?-.37:-.525;m.scale.setScalar(pc?1:.84)}for(const m of[naviM,naviB]){m.position.x=pc?.045:-.21;m.scale.setScalar(pc?1:.78);m.rotation.y=pc?-.22:-.10}}
const wheel=new T.Group(),wtilt=new T.Group();{const m=std('#131416',{roughness:.5,envMapIntensity:.7});wheel.add(new T.Mesh(new T.TorusGeometry(.178,.0165,14,56),m));const h=new T.Mesh(new T.SphereGeometry(.068,20,14),leather);h.scale.set(1.1,.85,.4);wheel.add(h);for(const a of[0,Math.PI,-Math.PI/2]){const b=box(.125,.034,.016,a===-Math.PI/2?alu:leather,Math.cos(a)*.115,Math.sin(a)*.115,-.004,wheel);b.rotation.z=a}wtilt.add(wheel);wtilt.position.set(-.37,.755,-.555);wtilt.rotation.x=-.42;cab.add(wtilt)}
const GW=1.7,GH=.95,PX=300,glassC=document.createElement('canvas');glassC.width=GW*PX|0;glassC.height=GH*PX|0;const gl=glassC.getContext('2d',{willReadFrequently:true}),glassT=new T.CanvasTexture(glassC),glassG=new T.Group(),wipers=[[-.70,.74],[-.02,.64]].map(([x,len])=>({x,len,g:new T.Group(),a:0}));glassT.colorSpace=T.SRGBColorSpace;glassT.generateMipmaps=false;glassT.minFilter=T.LinearFilter;
// 물방울과 눈송이는 한 번만 그려 두고 도장처럼 찍는다
const stamp=f=>{const c=document.createElement('canvas');c.width=c.height=32;f(c.getContext('2d'));return c},dropI=stamp(g=>{const k=g.createLinearGradient(0,1,0,31);k.addColorStop(0,'rgba(18,24,32,.42)');k.addColorStop(.5,'rgba(120,134,148,.22)');k.addColorStop(1,'rgba(236,243,249,.62)');g.fillStyle=k;g.beginPath();g.ellipse(16,16,13,15,0,0,7);g.fill();g.fillStyle='rgba(255,255,255,.7)';g.beginPath();g.arc(12,9,2.4,0,7);g.fill()}),flakeI=stamp(g=>{const k=g.createRadialGradient(16,16,0,16,16,16);k.addColorStop(0,'rgba(248,251,255,.95)');k.addColorStop(.55,'rgba(240,245,252,.75)');k.addColorStop(1,'rgba(240,245,252,0)');g.fillStyle=k;g.fillRect(0,0,32,32)});
{glassG.position.set(0,1.285,-.885);glassG.rotation.x=.78;cab.add(glassG);glassG.add(new T.Mesh(new T.PlaneGeometry(GW,GH),new T.MeshBasicMaterial({map:glassT,transparent:true,depthWrite:false,toneMapped:false,fog:false})));
 for(const w of wipers){box(.016,w.len*.5,.012,blackM,0,w.len*.25,.02,w.g);box(.009,w.len*.62,.016,blackM,0,w.len*.69,.012,w.g);w.g.position.set(w.x,-GH/2-.02,0);glassG.add(w.g)}glassG.visible=false}
let wipeT=0;function glassFx(dt){const on=place==='exitRun'&&sim.sky!=='clear'&&sim.me.p>5;glassG.visible=on;if(!on){if(wipeT){wipeT=0;gl.clearRect(0,0,glassC.width,glassC.height)}return}
  const snow=sim.sky==='snow',open=clamp((sim.me.p-6.2)/2.4),W=glassC.width,H=glassC.height,per=snow?2.1:1.35;wipeT+=dt;
  let n=(snow?80:150)*open*dt;n=Math.floor(n)+(Math.random()<n%1?1:0);
  while(n-->0){const r=(snow?2.5+Math.random()*5:1.8+Math.random()*4.6)*.8;gl.drawImage(snow?flakeI:dropI,Math.random()*W-r,Math.random()*H-r,r*2,r*2)}
  const ph=.5-.5*Math.cos(wipeT/per*Math.PI*2);gl.globalCompositeOperation='destination-out';for(const w of wipers){const a=.05+ph*1.72,x=(w.x+GW/2)*PX,y=H+.02*PX,lo=Math.min(a,w.a)-.02,hi=Math.max(a,w.a)+.02;gl.fillStyle='rgba(0,0,0,.94)';gl.beginPath();gl.arc(x,y,w.len*PX,-hi,-lo);gl.arc(x,y,w.len*.38*PX,-lo,-hi,true);gl.fill();w.a=a;w.g.rotation.z=a-Math.PI/2}
  gl.globalCompositeOperation='source-over';if(fc%2)glassT.needsUpdate=true}
cab.traverse(o=>o.layers.set(2));for(const l of S.children)if(l.isLight)l.layers.enable(2);

// 룸미러
const MRT=new T.WebGLRenderTarget(384,120,{type:T.HalfFloatType,samples:2}),mcam=new T.PerspectiveCamera(15,3.2,.1,34);mcam.layers.enable(1);
const hud=new T.Scene(),hcam=new T.OrthographicCamera(0,1,1,0,-1,1),mq=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:MRT.texture,side:T.DoubleSide,depthTest:false}));hud.add(mq);

// 사이드미러: 왼쪽, 오른쪽. 거울 안쪽에 내 차 옆면이 살짝 보인다
const sideM=[-1,1].map(s=>{const rt=new T.WebGLRenderTarget(216,136,{type:T.HalfFloatType,samples:2}),c=new T.PerspectiveCamera(27,216/136,.05,30),m=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:rt.texture,side:T.DoubleSide,depthTest:false}));c.layers.enable(1);c.layers.enable(3);hud.add(m);return{s,rt,c,m,e:$(s<0?'#mL':'#mR')}});
const flank=new T.Group();{const p=std('#d9dcdd',{roughness:.33,metalness:.2});for(const s of[-1,1]){box(.05,.62,3.1,p,s*.905,.64,1.0,flank);box(.05,.36,1.9,blackM,s*.86,1.13,.55,flank);box(.07,.05,.24,alu,s*.93,.86,.35,flank)}flank.traverse(o=>o.layers.set(3));S.add(flank);for(const l of S.children)if(l.isLight)l.layers.enable(3)}
function sideView(o){const s=o.s;o.c.position.set(s*1.06,1.10,-.62).applyMatrix4(cab.matrixWorld);o.c.rotation.set(-.05-cab.rotation.x,Math.PI+cab.rotation.y+s*.17,0,'YXZ');flank.position.copy(cab.position);flank.quaternion.copy(cab.quaternion);uOn.value=0;R.setRenderTarget(o.rt);R.clear();R.render(S,o.c)}

let W=0,H=0,pc=false,qual=1,slow=0;
// 창 크기가 아니라 실제로 그려지는 상자 크기에 맞춘다. 휴대폰 주소창이나 앱 틀 때문에 둘이 다를 수 있다
const boxW=()=>canvas0.clientWidth||innerWidth||1,boxH=()=>canvas0.clientHeight||innerHeight||1,canvas0=$('#c');
function size(){W=boxW();H=boxH();pc=W/H>1;dash(pc);const top=$('#top').offsetTop;R.setPixelRatio(Math.min(devicePixelRatio,pc?1.5:1.75)*qual);R.setSize(W,H,false);cam.aspect=W/H;cam.fov=pc?52:Math.min(88,2*Math.atan(Math.tan(25.5*Math.PI/180)/(W/H))*180/Math.PI);cam.updateProjectionMatrix();hcam.right=W;hcam.top=H;hcam.updateProjectionMatrix();
  const mw=pc?Math.min(300,W*.24):Math.min(210,W*.47,H*.25),mh=mw/3.2,mx=pc?W*(H<480?.48:.60):W-mw/2-16,my=pc?20+mh/2:top+Math.max(48,H*.125-16)+mh/2;mq.scale.set(-mw,mh,1);mq.position.set(mx,H-my,0);const e=$('#mirror');e.style.cssText=`left:${mx-mw/2}px;top:${my-mh/2}px;width:${mw}px;height:${mh}px`;document.body.classList.toggle('pc',pc);
  const sw=pc?Math.min(210,W*.15):Math.min(130,W*.27,H*.15),sh=sw*136/216;for(const o of sideM){const x=o.s<0?16+sw/2:W-16-sw/2,y=(pc?o.s<0?Math.max(H*.32,146):Math.max(H*.16,H<480?74:58):Math.max(my+mh/2+20,top+131))+sh/2;o.m.scale.set(-sw,sh,1);o.m.position.set(x,H-y,0);document.body.style.setProperty('--mb',y+sh/2+'px');o.e.style.cssText=`left:${x-sw/2}px;top:${y-sh/2}px;width:${sw}px;height:${sh}px`}}
const refit=()=>{if(boxW()!==W||boxH()!==H){size();if(sim&&paused)draw(0)}};addEventListener('resize',refit);addEventListener('orientationchange',()=>setTimeout(refit,300));window.visualViewport?.addEventListener('resize',refit);if(window.ResizeObserver)new ResizeObserver(refit).observe(canvas0);setInterval(refit,500);

// --- 소리 ---
let AC=null,eng=null;
function audio(){if(AC)return;try{AC=new AudioContext();const o=AC.createOscillator(),o2=AC.createOscillator(),f=AC.createBiquadFilter();eng={g:AC.createGain(),o,o2};o.type='sawtooth';o2.type='triangle';f.type='lowpass';f.frequency.value=190;o.connect(f);o2.connect(f);f.connect(eng.g);eng.g.gain.value=0;eng.g.connect(AC.destination);o.start();o2.start()}catch{}}
function tone(fr,d,v=.05,type='square',when=0){if(!AC||mute)return;const t=AC.currentTime+when,g=AC.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.012);g.gain.setValueAtTime(v,t+d-.03);g.gain.linearRampToValueAtTime(0,t+d);const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=1700;g.connect(f);f.connect(AC.destination);for(const k of[].concat(fr)){const o=AC.createOscillator();o.type=type;o.frequency.value=k;o.connect(g);o.start(t);o.stop(t+d)}}
const hornOf=c=>{const b=330+(c.id*37%9)*16;tone([b,b*1.26],.28,.035)};
// 충돌음: 묵직한 쿵, 찌그러지는 철판, 깨지는 유리, 이어서 울리는 경적
function crashS(I=1){if(!AC||mute)return;const t=AC.currentTime,out=AC.createDynamicsCompressor();out.connect(AC.destination);
  const env=(v,a,d,at=0)=>{const g=AC.createGain();g.gain.setValueAtTime(.0001,t+at);g.gain.exponentialRampToValueAtTime(v,t+at+a);g.gain.exponentialRampToValueAtTime(.0001,t+at+a+d);g.connect(out);return g};
  const osc=(type,f0,f1,v,d,at=0)=>{const o=AC.createOscillator();o.type=type;o.frequency.setValueAtTime(f0,t+at);o.frequency.exponentialRampToValueAtTime(f1,t+at+d);o.connect(env(v,.004,d,at));o.start(t+at);o.stop(t+at+d+.05)};
  const noise=(type,f,Q,v,d,at=0)=>{const n=AC.createBuffer(1,AC.sampleRate*(d+.05)|0,AC.sampleRate),b=n.getChannelData(0);for(let i=0;i<b.length;i++)b[i]=Math.random()*2-1;const s=AC.createBufferSource(),k=AC.createBiquadFilter();s.buffer=n;k.type=type;k.frequency.value=f;k.Q.value=Q;s.connect(k);k.connect(env(v,.003,d,at));s.start(t+at)};
  osc('sine',120,32,1.1*I,.42);osc('triangle',70,28,.7*I,.3);noise('lowpass',1100,.6,1*I,.26);
  for(const[at,f]of[[.015,740],[.05,1130],[.09,520],[.15,880]])noise('bandpass',f,5,.8*I,.13,at);
  for(const f of[311,467,743])osc('square',f,f*.94,.05*I,.24,.01);
  noise('highpass',3800,.7,.38*I,.34,.04);for(let k=0;k<9;k++){const f=2600+Math.random()*4200;osc('sine',f,f*.98,.05*I,.09,.1+Math.random()*.55)}
  tone([392,494],.75,.05,'square',.5)}
let rainN=null;function rainS(v){if(!AC||!v&&!rainN)return;if(!rainN){const n=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;const s=AC.createBufferSource(),f=AC.createBiquadFilter();rainN=AC.createGain();s.buffer=n;s.loop=true;f.type='bandpass';f.frequency.value=2400;f.Q.value=.3;rainN.gain.value=0;s.connect(f);f.connect(rainN);rainN.connect(AC.destination);s.start()}rainN.gain.value+=((mute?0:v)-rainN.gain.value)*.05}
let mute=false;$('#snd').onclick=e=>{mute=!mute;$('#snd').textContent=mute?'소리 켜기':'소리 끄기'};

// --- 대사 ---
const LINES={cut:['아니 왜 자꾸 껴줘!','또 껴줬어?','앞에 바짝 붙으라니까!'],block:['오, 잘 막았어!','그렇지! 못 들어오지','어딜 들어와'],yield:['그래, 한 대쯤이야','비상등 켜주네. 착하다'],push:['저 차 그냥 들어온다!','어어어 밀고 온다!'],back:['뒤에서 빵빵대잖아','안 가고 뭐 해?'],
  barge:['어어, 저 차 그냥 들어와!','멈춰! 안 보고 나온다!'],dodge:['휴, 잘 피했다!','와, 반응 빠른데?'],
  scrape:['으악, 긁혔어!','방금 긁는 소리 났지?'],join:['왼쪽 봐, 틈 나면 들어가!','아무도 안 껴주네','머리부터 들이밀어!'],jam:['하필 이 길이 막히네','아까 저쪽으로 갈걸','왜 우리 길만 막혀?','여기도 막혀?','이 줄 움직이긴 해?'],jam_lunch:['점심때라 꽉 막혔네'],jam_eve:['저녁 시간이라 꽉 막혔네'],jam_last:['문 닫을 때라 다 나오네'],free:['오, 여긴 뻥 뚫렸네!','이 길 잘 골랐다!','지금이야, 쭉 가자!'],jam0:['오늘따라 꽉 막혔네'],free0:['오, 생각보다 뚫렸네!'],kind:['어, 양보해 준다! 가!','상향등 켜줬어, 들어가!'],kiss:['방금 콩 했지?','야, 닿았어 닿았어!'],ramp:['한 층 올라간다!','앞차 밀릴라, 거리 둬'],ramp0:['한 층 올라간다!','오, 오르막은 비었네!'],roll:['앞차 밀린다!!','어어 내려온다!'],up_day:['드디어 지상이다!','햇빛이다, 햇빛!'],up_dusk:['드디어 지상이다!','벌써 해가 지네'],up_night:['드디어 지상이다!','밖이 깜깜해졌네'],up_rain:['비 온다, 와이퍼 켜!','밖에 비 많이 온다'],up_snow:['눈 쌓였다, 살살 가!','와, 눈 엄청 왔네'],slide:['앞차 미끄러진다!!','어어 밀려온다!'],fork:['왼쪽에 1번 출구다! 빠질 거야?','1번으로 빠질까, 더 갈까?'],further:['2번은 더 가야 나와','좀 더 가면 2번 출구야'],missed:['어어, 우리 출구 지나쳤어!','아까 거기서 빠졌어야지!'],stay:['이쪽 길 맞아, 그대로 가','같은 번호로 쭉 올라가'],other:['지금 반대쪽 길이잖아!','통로로 건너가야 해!'],toll:['정산하고 가야지','차단기 앞에 잠깐 서'],paid:['열렸다, 가자!','이제 쭉 올라가자!'],land:['여기도 나온다, 막아!','옆에서 나온대, 바짝 붙어!','한 대도 껴주지 마!'],wrong:['여기 아니잖아!!','반대쪽이라고 했지!'],right:['맞아, 이쪽이야','거의 다 왔다!'],wall:['저 차 절대 안 비켜주네','와, 진짜 딱 붙었다'],duel:['어, 쟤네 싸운다!'],go:['앞에 꽉 막혔네, 어떡할래?','왼쪽에 틈 있는데, 갈까?'],gohop:['우리 출구 저쪽이야! 옆으로 질러갈까?','이 줄 아닌데, 옆으로 건너갈래?'],hop:['좋아, 우리 출구 쪽으로 간다!'],pass:['좋아, 옆으로 가자!'],pop:['으악, 튀어나왔어!','저 차 왜 나와!'],popgo:['휴, 비켜 준다'],popped:['십년감수했네','휴, 겨우 빠져나왔다'],alone:['어? 우리만 남았어','아무도 안 껴주는데?','괜히 나왔나 봐…'],rejoin:['고맙습니다! 살았다','휴, 겨우 돌아왔네'],wait:['그래, 안전하게 기다리자','쟤네 끝날 때까지 기다리자'],late:['망설이다 놓쳤네, 기다리자'],won:['ㅋㅋㅋ 어부지리!'],start:['빨리 나가자, 배고파','이번엔 껴주지 마'],start_am:['사람 없을 때 빨리 나가자'],start_lunch:['점심때라 엄청 붐비네'],start_pm:['저녁 되기 전에 나가자'],start_eve:['저녁이라 난리겠다'],start_last:['문 닫는다고 다 나온다!'],sky_rain:['밖에 비 온대','어제 세차했는데 비 오네'],sky_snow:['밖에 눈 엄청 온대','눈길이니까 살살 가'],to_lunch:['점심시간이야, 막히겠다'],to_pm:['점심 손님은 좀 빠졌겠다'],to_eve:['벌써 저녁이야, 이제 막힌다'],to_night:['저녁 손님은 좀 빠졌겠다'],to_last:['곧 문 닫는대, 다 나온다!'],sick:['울컥거리지 좀 마!','아 멀미 나…','브레이크 좀 살살 밟아!','왜 이렇게 꿀렁거려?','토할 것 같아…'],hill:['또 서네…','오르막에서 왜 서!','앞에 또 막혔나 봐'],rage1:['아직 멀었어?','슬슬 답답한데…','왜 이렇게 오래 걸려?'],rage2:['아 진짜, 언제 나가!','나 화나려고 해','내가 운전한다고 했지'],rage3:['아 좀! 빨리 가라고!','나 그냥 걸어갈래!','진짜 짜증 나!'],rage4:['차 세워! 나 내려!!','더는 못 참아!!','야!!!']};
// 동승자 목소리: 글자 수만큼 웅얼거리는 소리가 오른쪽(조수석)에서 난다. 화가 날수록 높고 빠르다
function murmur(w,again){if(!AC||mute)return;if(state!=='play'){if(!again)setTimeout(()=>murmur(w,1),80);return}const mad=1-clamp((sim?.pat??100)/100),n=Math.min(9,w.replace(/[^가-힣]/g,'').length),up=w.endsWith('?'),pan=AC.createStereoPanner?.();if(pan){pan.pan.value=.75;pan.connect(AC.destination)}const step=.092-.022*mad;
  for(let i=0;i<n;i++){const t=AC.currentTime+.02+i*step,o=AC.createOscillator(),f=AC.createBiquadFilter(),g=AC.createGain(),p=(215+45*mad)*(1+.13*Math.sin(w.charCodeAt(i%w.length)*1.7))*(up&&i>n-3?1.22:1-.012*i);o.type='sawtooth';o.frequency.setValueAtTime(p,t);o.frequency.linearRampToValueAtTime(p*.95,t+step);f.type='bandpass';f.Q.value=2.4;f.frequency.value=620+(w.charCodeAt(i%w.length)*53%7)*150;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.24,t+.016);g.gain.linearRampToValueAtTime(0,t+step*.88);o.connect(f);f.connect(g);g.connect(pan||AC.destination);o.start(t);o.stop(t+step)}}
// 동승자가 화날수록 휴대폰이 떨린다. 진동, 얼굴, 말이 늘 같은 순간에 같은 단계로 나온다
// 1 노란색이 되면 한 번, 2 노란색 절반(37.5%)부터 4초마다, 3 빨간색(25%)부터 3초마다, 4 10%부터 2.4초마다
// 인내심이 8% 넘게 되돌아와야 단계가 내려간다. 더 급한 말(멈춰! 등)이 나오는 중이면 그 말이 끝나고 떨린다
const RAGE=[null,{at:50,p:[160],n:0},{at:37.5,p:[220,90,220],n:4},{at:25,p:[260,80,260,80,260],n:3},{at:10,p:[320,70,320,70,320],n:2.4}];let rageL=0,rageT=0;
function rage(dt){if(state!=='play'||!sim){rageL=0;return}if(hitS||sim.over)return;const p=sim.pat,L=p<10?4:p<25?3:p<37.5?2:p<50?1:0;
  while(rageL>L&&p>RAGE[rageL].at+8)rageL--;rageT-=dt;$('#face').dataset.m=Math.min(3,rageL);
  if((L>rageL||L&&L===rageL&&RAGE[L].n&&rageT<=0)&&say('rage'+L)){rageL=L;rageT=RAGE[L].n;$('#face').dataset.m=Math.min(3,L);navigator.vibrate?.(RAGE[L].p);for(const e of[$('#pat'),$('#bub')]){e.classList.remove('r1','r2','r3','r4');void e.offsetWidth;e.classList.add('r'+L)}}}
let bubT=0,prio=0;function say(k){if(k==='up')k='up_'+(sim.sky!=='clear'?sim.sky:ground.light);else if(k.startsWith('jam')&&LINES['jam_'+sim.hour.k]&&Math.random()<.5)k='jam_'+sim.hour.k;const p=k.startsWith('to_')||k.startsWith('up_')?3:{slide:3,gohop:3,hop:4,further:2,missed:4,pop:4,popgo:3,popped:3,alone:4,rejoin:3,go:3,pass:3,wait:3,duel:3,won:3,wrong:3,fork:3,stay:3,other:3,land:3,toll:3,paid:3,kind:3,roll:2,up:2,cut:2,late:2,kiss:2,right:2,barge:5,sick:4,rage1:3,rage2:3,rage3:3,rage4:3}[k]||1;if(bubT>.4&&p<prio)return false;const was=$('#bub span').textContent,a=LINES[k].length>1?LINES[k].filter(x=>x!==was):LINES[k],w=a[Math.floor(Math.random()*a.length)];$('#bub span').textContent=w;murmur(w);$('#bub').classList.add('on');bubT=2.3;prio=p;return true}

// --- 화면 속 차 ---
const pool={};const live=new Map();
function view(c){let v=live.get(c.id);if(v)return v;const col=SPEC[c.model].colors[c.ci],key=c.model+col+(c.sticker?'s':'');v=(pool[key]??=[]).pop()||makeCar(c.model,col,{sticker:c.sticker});v.key=key;v.G.visible=true;S.add(v.G);live.set(c.id,v);v.setHead(true);v.setSnow(snowM.visible&&c.id*37%10<5);return v}
function release(id){const v=live.get(id);live.delete(id);S.remove(v.G);v.setBlink(0,false);v.steer(0);pool[v.key].push(v)}

let paused=false,anchor=0,fx=0,sim=null,hold=false,state='menu',level=.6,base=0,look=0,shake=0,blinkT=0,lastTone=0,naviKey='',arrowT=0;
const models=Object.fromEntries(MODELS.map(m=>[m,SPEC[m]]));let bagM=[];
const pick=r=>{if(!bagM.length)bagM=[...MODELS].sort(()=>r()-.5);return bagM.pop()};
try{level=+(localStorage.getItem('pk-lv')??.6)||0}catch{}
if(q.has('lv'))level=+q.get('lv');
function newSim(floor,o={}){for(const id of[...live.keys()])release(id);look=0;vis=null;unhit();
  sim=new Sim({level:o.level??level,home:o.home,at:o.at,sky:o.sky,floor,models,pick,say,forceDuel:o.duel,on:(e,c)=>{
    if(e==='honk'||e==='pop'||e==='alone'){hornOf(c);if(e==='pop'){shake=.35;navigator.vibrate?.(80)}}else if(e==='slot')tone([587,440],.22,.05,'triangle');else if(e==='swap'){if(sim.crossing)flash('↑ B'+sim.floor,1)}else if(e==='toll')tone(620,.10,.05,'triangle');else if(e==='paid')tone([784,1047,1319],.16,.06,'triangle');else if(e==='land'){tone([420,560],.16,.05,'triangle')}else if(e==='lane'){tone([660,880],.10,.05,'triangle');navigator.vibrate?.(18)}else if(e==='turn')tone([523,784],.2,.04,'triangle');else if(e==='wheel')anchor=fx;else if(e==='scrape'){tone([1450,1720,1930],.24,.05,'sawtooth');shake=.3;navigator.vibrate?.(60)}else if(e==='fork'){if(sim.floor===3)lookOut(sim.clock,sim.sky);tone([523,784],.3,.05,'triangle')}else if(e==='kind')tone([700,1050],.16,.05,'triangle');else if(e==='roll')tone([92,118],.45,.05,'sawtooth');else if(e==='exit')flash(c+'번 출구');else if(e==='kiss'){tone(150,.12,.12,'triangle');shake=.5}else if(e==='wrong')tone([220,208],.5,.06)
    else if(e==='ramp'){tone([420,630],.16,.05,'triangle')}
    else if(e==='block'||e==='won'||e==='wall')tone([660,880],.12,.05,'triangle');
    else if(e==='touch'){if(performance.now()-lastTone>130){lastTone=performance.now();tone(980,.07,.05)}}
    else if(e==='crash')impact(c);else if(e==='fight')setTimeout(end,500);else if(e==='win'){tone([523,659,784],.4,.05,'triangle');setTimeout(end,350)}}});
  base=0;lookOut(sim.clock,sim.sky)}
function flash(t,quick){$('#ramp b').textContent=t;$('#ramp').classList.remove('on','q');void $('#ramp').offsetWidth;$('#ramp').classList.add(quick?'q':'on')}

// --- 충돌 ---
// 부딪힌 순간 잠깐 멈칫한 뒤 몸이 앞(또는 옆)으로 쏠리고, 보닛이 접히고, 앞유리에 금이 가고, 상대 차가 밀려난다
let hitS=null;const calm=matchMedia('(prefers-reduced-motion: reduce)').matches?.3:1;
const hood=(()=>{let m;cab.traverse(o=>{if(o.isMesh&&o.material===HP)m=o});return m})(),hoodP=hood.geometry.attributes.position,hood0=hoodP.array.slice(),hoodN=hood.geometry.attributes.normal.array.slice();
function bend(k){for(let i=0;i<hoodP.count;i++){const x=hood0[i*3],y=hood0[i*3+1],z=hood0[i*3+2],v=clamp((-z-1.02)/1.27),r=Math.sin(x*9+1.3)*.35+Math.sin(x*17)*.2+1;hoodP.setXYZ(i,x,y+k*(.17*Math.exp(-(((v-.52-.1*Math.sin(x*3))/.17)**2))*r-.05*v*v),z+k*.30*v*v)}hoodP.needsUpdate=true;if(k)hood.geometry.computeVertexNormals();else{hood.geometry.attributes.normal.array.set(hoodN);hood.geometry.attributes.normal.needsUpdate=true}}
const crackC=mkC(1024,572),crackM=new T.Mesh(new T.PlaneGeometry(GW,GH),new T.MeshBasicMaterial({map:crackC.t,transparent:true,depthWrite:false,toneMapped:false,fog:false}));crackM.position.set(0,1.287,-.880);crackM.rotation.x=.78;crackM.layers.set(2);crackM.visible=false;cab.add(crackM);
function crack(cx,cy,I){const{g,t,w,h}=crackC,rnd=(a,b)=>a+Math.random()*(b-a),n=15+Math.round(I*9),A=[];g.clearRect(0,0,w,h);for(let i=0;i<n;i++)A.push((i+rnd(-.3,.3))/n*Math.PI*2);
  const at=(a,r)=>[cx+Math.cos(a)*r,cy+Math.sin(a)*r],line=(P,l)=>{for(const[c,o,q]of[['rgba(10,14,18,.55)',1.6,l+1.2],['rgba(238,246,250,.9)',0,l]]){g.strokeStyle=c;g.lineWidth=q;g.beginPath();P.forEach((p,i)=>i?g.lineTo(p[0]+o,p[1]+o):g.moveTo(p[0]+o,p[1]+o));g.stroke()}};
  for(const a of A){const R=rnd(150,430)*(.6+I*.6),P=[[cx,cy]];let b=a;for(let r=26;r<R;r+=rnd(24,60)){b+=rnd(-.07,.07);P.push(at(b,r))}line(P,rnd(1,2.4))}
  for(const r of[30,62,104,160].slice(0,2+Math.round(I*2)))for(let i=0;i<n;i++)if(Math.random()<.8)line([at(A[i],r*rnd(.9,1.1)),at(A[(i+1)%n],r*rnd(.9,1.1))],rnd(.8,1.6));
  const k=g.createRadialGradient(cx,cy,0,cx,cy,46);k.addColorStop(0,'rgba(240,247,250,.75)');k.addColorStop(1,'rgba(240,247,250,0)');g.fillStyle=k;g.fillRect(cx-50,cy-50,100,100);t.needsUpdate=true}
// 튀는 파편과 보닛에서 새는 김
const SN=70,shP=new Float32Array(SN*3),shV=[],shG=new T.BufferGeometry();shG.setAttribute('position',new T.BufferAttribute(shP,3));{const c=new Float32Array(SN*3);for(let i=0;i<SN;i++)c.set(i%5===0?[1,.42,.12]:i%3?[.86,.95,1]:[.5,.55,.6],i*3);shG.setAttribute('color',new T.BufferAttribute(c,3))}
const shards=new T.Points(shG,new T.PointsMaterial({size:.034,vertexColors:true,toneMapped:false}));shards.frustumCulled=false;shards.visible=false;shards.layers.set(2);cab.add(shards);
const puffT=tex(128,128,(g,w,h)=>{const k=g.createRadialGradient(64,64,0,64,64,64);k.addColorStop(0,'rgba(232,236,240,.55)');k.addColorStop(.5,'rgba(222,228,232,.22)');k.addColorStop(1,'rgba(222,228,232,0)');g.clearRect(0,0,w,h);g.fillStyle=k;g.fillRect(0,0,w,h)}),puffs=[0,1,2,3,4].map(i=>{const m=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:puffT,transparent:true,depthWrite:false,opacity:0,fog:false}));m.layers.set(2);m.visible=false;m.userData.i=i;cab.add(m);return m});
function unhit(){if(!hitS)return;hitS=null;bend(0);crackM.visible=shards.visible=false;for(const m of puffs)m.visible=false;document.body.classList.remove('hit')}
function impact(c){const a=sim.world(sim.me),b=sim.world(c)||a,x=b.lat-a.lat,f=b.p-a.p,cs=Math.cos(a.yaw),sn=Math.sin(a.yaw),side=sim.over.why==='rear'||sim.over.why==='hasty'?0:clamp((x*cs+f*sn)/1.9,-1,1),I=clamp(.62+Math.max(sim.me.v,Math.abs(sim.me.v-(c.v||0)))/9,.62,1.15);
  hitS={t:-.055,I,side,c,yaw:a.yaw,bent:0};c.brake=true;c.blink=2;crashS(I);shake=1.5*I*calm;navigator.vibrate?.([140,40,90,30,220]);
  crack(345+side*150,285,I);for(let i=0;i<SN;i++){shP.set([side*.8+(Math.random()-.5)*1.3,.72+Math.random()*.2,-2.2+Math.random()*.2],i*3);shV[i]=[(Math.random()-.5)*3.4-side*1.2,1.2+Math.random()*3.2*I,-.6+Math.random()*2.6]}
  const B=document.body;B.classList.remove('hit');void B.offsetWidth;B.classList.add('hit');setTimeout(end,1750)}
// 흔들림: 짧고 세게 쏠렸다가 되돌아온다
const jolt=t=>t<=0?0:Math.exp(-5.5*t)*Math.sin(15*t)*1.55;
function hitFx(dt){const h=hitS;if(!h)return;h.t+=dt;if(h.t<=0)return;const t=h.t,k=Math.min(1,t/.07)*h.I;if(k!==h.bent){h.bent=k;bend(k*(1-Math.abs(h.side)*.6))}crackM.visible=shards.visible=true;
  for(let i=0;i<SN;i++){const v=shV[i];if(shP[i*3+1]<.05)continue;v[1]-=9.8*dt;for(let q=0;q<3;q++)shP[i*3+q]+=v[q]*dt}shG.attributes.position.needsUpdate=true;
  for(const m of puffs){const i=m.userData.i,u=((t-.25-i*.22)/1.7);m.visible=u>0;if(u>0){const w=u%1;m.position.set(h.side*.3+(i-2)*.16,1.0+w*.55,-1.75);m.scale.setScalar(.35+w*.9);m.material.opacity=.7*Math.sin(Math.PI*w)*h.I}}
  const j=jolt(t)*h.I*calm,s=h.side,fr=1-Math.abs(s)*.5;cab.rotation.x-=.055*j*fr;cab.rotation.z+=.07*j*s;cab.updateMatrixWorld();
  const e=new T.Vector3(s*.16*j,-.05*Math.abs(j),-.21*j*fr).applyQuaternion(cab.quaternion);cam.position.add(e);cam.rotation.x-=.17*j*fr;cam.rotation.z-=.13*j*s+.02*s*Math.min(1,t*6)*calm;cam.rotation.y-=.10*j*s}

let fc=0,warmN=0;function draw(dt){fc++;
  if(!sim)return;const me=sim.me;blinkT+=dt;const lit=(blinkT*1.5%1)<.5;
  const wz=p=>-p; // p가 커지면 앞(-z)
  join3();const out=place==='exitRun',mw=sim.world(me);
  const all=[...sim.A,...sim.C,...sim.off,...sim.ops,...sim.ex,...(sim.low||[])];for(const c of[sim.back,sim.ev,sim.F,sim.tail])if(c)all.push(c);if(sim.mode==='exitRun')all.push(...sim.B);
  const seen=new Set();
  for(const c of all){if(seen.has(c.id))continue;const w=sim.world(c);if(!w||Math.hypot(w.lat-mw.lat,w.p-mw.p)>(sim.floor&&!c.low?58:42))continue;seen.add(c.id);const v=view(c);
    v.G.position.set(w.lat,w.y,wz(w.p));v.G.rotation.order='YXZ';if(c.honk>0&&sim.duel)v.G.position.x+=Math.sin(blinkT*60)*.004;v.G.rotation.y=w.yaw;v.G.rotation.x=w.pit+(c.dip=(c.dip||0)+((c.brake&&c.v>.3?-.012:0)-(c.dip||0))*Math.min(1,dt*7));
    if(hitS?.c===c&&hitS.t>0){const h=hitS,q=.42*h.I*(1-Math.exp(-8*h.t)),a=h.yaw-h.side*1.1,j=jolt(h.t)*h.I;v.G.position.x-=Math.sin(a)*q;v.G.position.z-=Math.cos(a)*q;v.G.rotation.x+=.05*j;v.G.rotation.z+=.05*j*h.side;v.G.rotation.y+=.05*h.side*Math.min(1,h.t*7)}
    v.setBrake(!!c.brake);v.steer(c.steer||0);if(c.moved)v.roll(c.moved);if(c.honk>0)c.honk-=dt;if(c.thanks>0)c.thanks-=dt;
    v.setBlink(c.thanks>0?2:c.blink,lit);const hb=c.honk>0;for(const h of v.head)h.scale.setScalar(hb?2.2:.9)}
  for(const id of[...live.keys()])if(!seen.has(id))release(id);
  const mz=wz(mw.p);
  if(out){ground.follow(mw.lat,mz);ground.tick(dt,cam,R.domElement.height/2/Math.tan(cam.fov*Math.PI/360),me.p,me.lat)}
  else{if(vis.gs)tollDraw(vis.gs);track.visible=sim.wet>0&&(!low||track.visible)&&!vis.crossing;
   if(!low){ // 통로 칸을 되풀이해서 놓는다. 갈림길 앞에서 끝난다
    const fz=sim.mode==='join'?0:-Math.max(0,me.p);track.position.z=-(Math.floor(-fz/15)*15+30);
    for(const g of segs){const i=g.userData.i;let z=-i*SEG;const span=NS*SEG;z+=Math.floor((fz+14-z)/span)*span;while(z>fz+14)z-=span;while(z<=fz+14-span)z+=span;g.position.z=z;
      const k=Math.round(-z/SEG),up=k===0&&vis.up;g.visible=k<=vis.K&&!vis.crossing;g.userData.RG.visible=g.userData.W.visible=!up;g.userData.MG.visible=!vis.bays.has(k);g.userData.LG.visible=!(vis.two&&k>vis.KB)}}}
  const op=sim.mode==='join'&&!sim.F&&me.q>.1&&sim.open();slotM.visible=false;if(slotM.visible){const a=Math.max(-3.6,op.r?op.r.p+op.r.L/2+.2:-3.6),b=Math.min(7,op.f?op.f.p-op.f.L/2-.2:7);slotM.scale.set(2.3,Math.max(.5,b-a),1);slotM.position.set(0,.03,wz((a+b)/2));slotM.material.opacity=.55+.3*Math.sin(blinkT*9)}
  goArrow.visible=sim.duel?.ph==='lock';if(goArrow.visible){goArrow.position.set(-2.72,0,wz(me.p)-3.4);goArrow.children.forEach((m,i)=>m.material.opacity=.55+.45*(((blinkT*2.2-i*.25)%1+1)%1<.5))}
  // 카메라
  let want=0;const e=sim.threat();if(sim.mode==='join')want=me.q<-.3||sim.F?0:me.q<.2?(pc?.20:.26):(pc?-.22:-.34)*(1-clamp((me.q-.45)/.5));else if(sim.duel)want=sim.duel.ph==='pass'?sim.duel.al&&!sim.duel.mg?-.20:-me.yaw*.35+.05:sim.duel.ph==='lock'?(pc?.03:.02):-.10;else if(e&&(sim.mode==='exitRun'||e.cue>.05||e.st==='in'))want=-(pc?.10:.17)*(sim.mode==='exitRun'?sim.sg:1);const lk=sim.link,ld=lk?sim.linkD:99,bend=lk&&ld<lk.P.L?lk.P.at(ld+4.5).a-lk.P.at(ld).a:0;if(bend)want=clamp(bend*.5,-.34,.34);look+=(want-look)*Math.min(1,dt*3.2);
  shake=Math.max(0,shake-dt*2.4);const sx=(Math.random()-.5)*shake*.10,sy=(Math.random()-.5)*shake*.10,idle=Math.sin(blinkT*31)*.0006;
  const tm=[mw.y,mw.pit];cab.position.set(mw.lat,tm[0],mz);cab.rotation.set(tm[1],mw.yaw,0,'YXZ');cab.updateMatrixWorld();const c=Math.cos(mw.yaw),s=Math.sin(mw.yaw),eye=new T.Vector3(-.37,1.27,.05).applyMatrix4(cab.matrixWorld);
  cam.position.set(eye.x+sx,eye.y+idle+sy,eye.z);cam.rotation.set(tm[1]+(pc?-.085:-.20)+(me.pitch=(me.pitch||0)+((hold?.006:me.v>.4?-.016:0)-(me.pitch||0))*Math.min(1,dt*6)),mw.yaw+look,0);
  const lw=bend?bend*3.2:sim.mode==='join'?-1.7*clamp((me.q-.1)*4)*clamp((1-me.q)*4):sim.duel?.ph==='pass'?me.yaw*2.2:0;{const mine=state==='play'&&sim.steering;wheel.rotation.z+=((mine?-sim.wheel*2+(sim.wide&&bend?lw:0):lw)-wheel.rotation.z)*Math.min(1,dt*(mine?22:5))}
  hitFx(dt);cam.updateMatrixWorld();gauge();
  // 반사
  const y0=low?-sim.link.P.H:0,flr=!out&&!vis.crossing&&cam.position.y-y0>.35&&(low?ld<lk.P.dm+2:mw.y>-1.6);cab.visible=false;if(flr){floor.visible=hallF.visible=false;const pos=cam.position,dir=new T.Vector3(0,0,-1).applyQuaternion(cam.quaternion),up=new T.Vector3(0,1,0).applyQuaternion(cam.quaternion);
  rcam.position.set(pos.x,2*y0-pos.y,pos.z);rcam.up.set(up.x,-up.y,up.z);rcam.lookAt(pos.x+dir.x,2*y0-(pos.y+dir.y),pos.z+dir.z);rcam.projectionMatrix.makePerspective(...frus(cam,34));rcam.updateMatrixWorld();rcam.matrixWorldInverse.copy(rcam.matrixWorld).invert();
  uRef.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(rcam.projectionMatrix).multiply(rcam.matrixWorldInverse);
  R.setRenderTarget(RT);R.clear();R.render(S,rcam);floor.visible=hallF.visible=true}
  mcam.position.set(mw.lat+.1*c+1.4*s,tm[0]+1.72-1.4*Math.sin(tm[1]),mz-.1*s+1.4*c);mcam.rotation.set(-.062-tm[1],Math.PI+mw.yaw,0,'YXZ');if(fc%4===1){uOn.value=0;R.setRenderTarget(MRT);R.clear();R.render(S,mcam)}if(fc%4===2)sideView(sideM[0]);if(fc%4===0)sideView(sideM[1]);uOn.value=wetR;glassFx(dt);
  R.setRenderTarget(null);cab.visible=true;R.clear();R.render(S,cam);R.clearDepth();R.render(hud,hcam);
}
function frus(c,far){const t=c.near*Math.tan(c.fov*Math.PI/360),r=t*c.aspect;return[-r,r,t,-t,c.near,far]}
let gaugeKey='',gaugeT='';function gauge(){
  const me=sim.me,g=Math.min(9,sim.gap()),m=sim.mode,e=sim.threat(),G='#3dffa0',Y='#ffd84a',X0='#ff5a48',B='#cfe0ee',d=sim.duel;let t,c,big=false;
  const u=(a,b,z)=>{t=a;c=b;big=!!z};
  const GP=sim.gp,GN=sim.gateNear,gd=GN!==null?GN:GP===null?99:GP-me.front,BR=sim.barred||GN!==null;
  // 운전자에게 어떻게 하라고 알려 주지 않는다. 사실(거리, 정산 상태)만 보여 준다
  const D=g>=9?'9+':g.toFixed(1);
  if(hitS)u('쾅!',X0,1);
  else if(BR&&gd<5&&sim.bar?.c===me&&!me.paid)u('정산 중',B);
  else if(BR&&gd<5&&me.paid)u('정산 완료',B);
  else if(g>=9&&m==='join')u('앞차 없음',B);
  else u(`${BR&&g>=gd-.01?'차단기':'앞차'} ${D}m`,B);
  txt('#cue',big?t:'');sty('#cue','background',c);
  const gk=t+c+(g>=9?9:g.toFixed(1))+Math.round(clamp(g/6)*260);if(gk!==gaugeKey&&(t!==gaugeT||fc%5===0)){gaugeKey=gk;gaugeT=t;const w=640,h=220;cg.fillStyle='#05080b';cg.fillRect(0,0,w,h);cg.fillStyle=c;cg.textAlign='center';const bar=g<9||m!=='join';cg.font='64px "Do Hyeon"';cg.fillText(t,w/2,bar?88:130);
  if(bar){const x=60,bw=520,y=122,X=v=>x+bw*clamp(v/6);cg.fillStyle='#2a333b';cg.fillRect(x,y,bw,30);cg.fillStyle='#8fa3b3';cg.fillRect(x,y,X(g)-x,30);
  cg.fillStyle='#fff';cg.beginPath();cg.arc(X(g),y+15,24,0,7);cg.fill();cg.strokeStyle='#05080b';cg.lineWidth=7;cg.stroke();}clusterT.needsUpdate=true}
  const ex=EXITS[sim.home],off=!!sim.route&&sim.route!==sim.home&&!!sim.floor,ck=clockT(sim.clock),nk=ck+sim.floor+m+sim.home+sim.exit+sim.route+sim.crossing;if(nk!==naviKey){naviKey=nk;const T=(s,z,y,k)=>{ng.fillStyle=k;ng.font=z+'px "Do Hyeon"';ng.fillText(s,256,y)};ng.fillStyle='#0b2036';ng.fillRect(0,0,512,300);ng.font='32px "Do Hyeon"';ng.fillStyle=sim.hour.busy?'#ff9d6b':'#cfe0ee';ng.textAlign='left';ng.fillText(ck.split(' ')[1],22,42);if(sim.sky!=='clear'){ng.fillStyle='#cfe0ee';ng.textAlign='right';ng.fillText(SKIES[sim.sky].n,490,42)}ng.textAlign='center';
    if(sim.floor){T('지상까지',38,62,'#8fb9de');T(sim.floor+'개 층',92,150,'#fff')}else{T('목적지',38,62,'#8fb9de');T(ex.to,ex.to.length>6?54:84,142,'#fff')}
    ng.fillStyle=off?'#c2461d':'#0b6a42';ng.fillRect(24,184,464,92);T(off?'지금 '+sim.route+'번 길이에요':ex.n+(sim.floor?' '+ex.home:'로 나가기'),off?50:56,250,'#fff');naviT.needsUpdate=true}
}
// 저녁 5:50처럼 보여 준다
const clockT=c=>{c=Math.floor(c);const h=Math.floor(c/60)%24,n=c<720?'오전':c<840?'낮':c<1050?'오후':c<1200?'저녁':c<1500?'밤':'새벽';return n+' '+(h%12||12)+':'+String(c%60).padStart(2,'0')};let ckKey='';
const fmt=t=>{const m=Math.floor(t);return m<60?`${m}분째`:`${Math.floor(m/60)}시간 ${m%60}분째`};
// 화면 글자와 막대는 값이 바뀔 때만 고친다. 매번 고치면 화면 배치를 다시 계산하느라 느려진다
const seenH={},txt=(q,v)=>{if(seenH[q]!==v){seenH[q]=v;$(q).textContent=v}},sty=(q,k,v)=>{if(seenH[q+k]!==v){seenH[q+k]=v;$(q).style[k]=v}};
function hudDom(dt){
  const FL=sim.crossing&&sim.link&&!sim.link.swapped?sim.link.old.floor:sim.floor;txt('#fl',(sim.mode==='exitRun'&&sim.me.p<TOP||sim.mode==='join'&&sim.climb&&sim.me.q<-.4?'↑':'')+(FL?'B'+FL:'지상'));sty('#fl','background',ACC[FL]||'#0b6a42');txt('#goal',`${EXITS[sim.home].n} · ${EXITS[sim.home].home}`);{const r=$('#route'),x=sim.crossing||sim.route;txt('#route',!x||!sim.floor?'':'지금 '+x+'번 길');r.classList.toggle('off',x!==sim.home)}{const tn=state==='play'&&!sim.canPick?sim.turnSide:0,on=state==='play'&&(sim.canPick||!!tn&&!(me0().free&&sim.linkD>6)),F=$('#fork');F.classList.toggle('on',on);if(on&&F.dataset.t!==String(tn)){F.dataset.t=tn;const[a,b]=F.querySelectorAll('span');a.innerHTML=tn?'1번 출구<small>누른 채 왼쪽으로 밀어 꺾기</small>':'1번 출구<small>누른 채 왼쪽으로 밀기</small>';b.innerHTML=tn?'2번 출구<small>누른 채 오른쪽으로 밀어 꺾기</small>':'2번은 더 앞에<small>똑바로 가기</small>'}if(on)for(const b of $('#fork').querySelectorAll('span'))b.classList.toggle('sel',sim.wheel<-.12&&b.dataset.x==='1')}{const d=sim.duel,on=state==='play'&&d?.ph==='lock'&&d.t>=.25;$('#duel').classList.toggle('on',on);{const k=on?d.hop?'h'+sim.home:'d':'';if(k&&k!==$('#duel').dataset.k){$('#duel').dataset.k=k;const[a,b]=$('#duel').querySelectorAll('span');a.innerHTML=(d.hop?'옆질러 가기<small>'+EXITS[sim.home].n+' 쪽, 왼쪽으로 밀기':'앞질러 가기<small>왼쪽으로 밀기')+'</small>';b.innerHTML=(d.hop?'그대로 가기<small>오른쪽으로 밀기':'기다리기<small>오른쪽으로 밀기')+'</small>'}}if(on)$('#duel i').style.width=clamp(1-d.t/DUEL_T)*100+'%'}sty('#fork p','visibility',sim.mode==='join'?'hidden':'');sty('#fork i','width',((sim.canPick?sim.pickLeft:sim.me.free?clamp(1-sim.linkD/10-.4):.7)*100).toFixed(1)+'%');sty('#hint','visibility',sim.steering||sim.duel?.ph==='lock'?'hidden':'');txt('#tm b',fmt(sim.t));{const c=clockT(sim.clock),k=c+sim.hour.k+sim.sky;if(k!==ckKey){ckKey=k;$('#tm small').innerHTML=`<i class="${sim.hour.busy?'busy':''}">${c}</i>${sim.sky==='clear'?'':' · '+SKIES[sim.sky].n}`}}rage(dt);const p=sim.pat;{const b=$('#pat i').style;b.width=p.toFixed(1)+'%';b.background=p>50?'#3fdc8f':p>25?'#ffd84a':'#ff5a48'} // 가장 중요한 표시라 매번 새로 그린다
  
  if(sim.sky!=='clear'&&!sim.skySaid&&sim.t>4&&bubT<=0){sim.skySaid=1;say('sky_'+sim.sky)}rainS(state==='play'&&sim.sky==='rain'&&!sim.floor?.02+.10*clamp((sim.me.p-3)/6):0);
  if((bubT-=dt)<=0){$('#bub').classList.remove('on');prio=0}
  if(eng&&!mute){const v=sim.me.v;eng.o.frequency.value=38+v*9+(hold?10:0);eng.o2.frequency.value=76+v*18;eng.g.gain.value=state==='play'&&!hitS?.035+(hold?.02:0):0}else if(eng)eng.g.gain.value=0;
}

// --- 진행 ---
const card=$('#card');
// 출발 층마다 가장 빨리 탈출한 시간(초). 이 기기에만 저장된다. 정해진 출구로 나왔을 때만 기록으로 친다
let best={};try{best=JSON.parse(localStorage.getItem('pk-best'))||{}}catch{}
const recT=v=>{const t=Math.round(v*10);return Math.floor(t/600)+':'+(t%600/10).toFixed(1).padStart(4,'0')};
const recs=now=>`<div class="rec"><small>층별 최고 기록</small><ol>${[4,5,6,7,8].map(f=>`<li${f===now?' class="now"':''}><i style="background:${ACC[f]}">B${f}</i><b${best[f]?'':' class="none"'}>${best[f]?recT(best[f]):'없음'}</b></li>`).join('')}</ol></div>`;
function menu(){state='menu';card.innerHTML=`<div class="col"><h1>주차장 탈출</h1><p>누르면 직진, 떼면 브레이크.<br>통로 입구와 지상 2차선에서는<br>누른 채 좌우로 밀어 핸들을 돌려요.<br>오르막에 타면 지상까지!<br>층마다 나오는 차를 막으세요.<br>껴주면 동승자가 화내고, 부딪히면 끝나요.</p></div><div class="col">${recs()}<button class="go">층 뽑고 출발</button></div>`;card.className='on';card.querySelector('.go').onclick=()=>{audio();spin()}}
// 층과 나가야 할 출구를 차례로 뽑는다
function spin(){state='spin';card.className='on solid';const f=4+Math.floor(Math.random()*5),x=1+Math.floor(Math.random()*2),hs=Object.keys(STARTS),hk=hs[Math.floor(Math.random()*hs.length)],at=Math.round((STARTS[hk][0]+Math.random()*(STARTS[hk][1]-STARTS[hk][0]))/5)*5,wr=Math.random(),sky=wr<.4?'clear':wr<.7?'rain':'snow';warmQ.push(()=>lookOut(at,sky));for(let i=0;i<6;i++)warmQ.push(()=>R.initTexture(pillarAt(f,i)));card.innerHTML='<div class="col"><small>내 차가 있는 층은</small><div class="slot">B8</div><p class="msg">&nbsp;</p></div><div class="col"><div class="exit"><small>오늘 나가야 할 출구는</small><b>?</b><span>&nbsp;</span></div><div class="wx"><div><small>출발 시간</small><b>?</b><span>&nbsp;</span></div><div><small>바깥 날씨</small><b>?</b><span>&nbsp;</span></div></div></div>';const A=s=>card.querySelector(s),e=A('.slot'),b=A('.exit b');
  const roll=(n,set,done)=>{let i=0;const k=()=>{set(i>=n,i);tone(500+i*14,.03,.03,'triangle');if(i++<n)setTimeout(k,45+i*i*.8);else{tone([660,990],.2,.05,'triangle');done()}};k()};
  roll(15,z=>{const v=z?f:3+Math.floor(Math.random()*6);e.textContent='B'+v;e.style.color=ACC[v]},()=>{A('.msg').textContent={3:'천국이네요',4:'나쁘지 않아요',5:'딱 중간이에요',6:'갈 길이 좀 머네요',7:'각오하세요',8:'하필 맨 아래층'}[f]+(best[f]?`. 최고 기록 ${recT(best[f])}`:'');
    setTimeout(()=>{A('.exit').classList.add('on');roll(9,(z,i)=>{b.textContent=(z?x:i%2+1)+'번 출구'},()=>{A('.exit span').textContent=EXITS[x].to+' 방면';A('.exit').classList.add('hit');const[tb,wb]=card.querySelectorAll('.wx b'),[ts,ws]=card.querySelectorAll('.wx span'),names=['오전','점심','오후','저녁','마감'],skies=Object.values(SKIES);
      setTimeout(()=>{A('.wx').classList.add('on');roll(9,(z,i)=>{tb.textContent=z?clockT(at):names[i%5];wb.textContent=z?SKIES[sky].n:skies[i%3].n},()=>{ts.textContent={am:'한산한 시간',lunch:'막히는 점심시간',pm:'보통',eve:'막히는 저녁 시간',last:'제일 막히는 마감 시간'}[hk];ws.textContent={clear:'길 상태 좋음',rain:'조금 미끄러움',snow:'많이 미끄러움'}[sky];tb.parentNode.classList.toggle('bad',['lunch','eve','last'].includes(hk));wb.parentNode.classList.toggle('bad',sky!=='clear');let w=0;const go=()=>warmQ.length&&w++<50?setTimeout(go,60):start(f,x,at,sky);setTimeout(go,1900)})},380)})},420)})}
function start(f,x,at,sky){newSim(f,{home:x,at,sky});hold=fingers.size>0;document.body.classList.toggle('hold',hold);state='play';card.className='';$('#hud').className='on';flash(`B${f} 출발!`);say(Math.random()<.7?'start_'+sim.hour.k:'start')}
function end(){if(state!=='play'||!sim.over)return;state='end';hold=false;const o=sim.over,s=sim.stat,m=Math.floor(sim.t),tm=m<60?`${m}분`:`${Math.floor(m/60)}시간 ${m%60}분`;let h,p,t;const at=sim.floor?'B'+sim.floor:sim.me.p<TOP?sim.exit+'번 출구 오르막':'지상',E=EXITS[sim.home],bad=sim.exit&&sim.exit!==sim.home;level=clamp(sim.lv+(o.ok?.4:-.35),0,1.8);try{localStorage.setItem('pk-lv',level)}catch{}
  const sf=sim.start,was=best[sf],fresh=o.ok&&!bad&&(!was||sim.sec<was);if(fresh){best[sf]=Math.round(sim.sec*10)/10;try{localStorage.setItem('pk-best',JSON.stringify(best))}catch{}}
  if(o.ok){h=`${tm} 만에 탈출`;const T=[[s.duel,'어부지리의 달인'],[s.pop,'반사신경 인증'],[s.alone,'외톨이 생환'],[s.hop,'옆지르기 장인'],[s.wall>1,'철벽 분쇄기'],[s.cut===0,'지하 철벽'],[s.yield>2,'주차장의 천사'],[sim.hour0.k==='last','마감 시간 생존자'],[sim.sky==='snow','눈길 탈출 성공'],[sim.sky==='rain','빗길 탈출 성공']].filter(x=>x[0]);t=bad?`${E.home} 가려다 ${EXITS[sim.exit].home}`:T.length?T[Math.floor(Math.random()*T.length)][1]:'출차 성공';p=bad?`${sim.exit}번 출구로 잘못 나와서 한참 돌아갔어요.`:`${clockT(sim.at)}에 출발해서 ${clockT(sim.clock)}에 나왔어요.`}
  else if(o.why==='fight'){h='부부싸움 엔딩';t='집까지 각자 귀가';p=`${at}에서 동승자가 차에서 내렸어요.`}
  else{h='접촉사고 엔딩';t={rear:'앞차에 쿵',miss:'꺾는 걸 깜빡',curb:'핸들이 안 맞았다',gate:'정산은 하고 가셔야죠',hasty:'성급함이 부른 참사',side:'끝까지 버틴 자의 최후',barge:'눈치 없는 차에 쿵',wall:'철벽은 뚫리지 않는다',join:'들이밀다 쿵',pop:'앞지르다 쿵'}[o.why];p=o.why==='gate'?'정산 차단기가 다 올라가기 전에 밀고 나갔어요.':o.why==='barge'?'눈치도 안 보고 밀고 나온 차를 피하지 못했어요.':o.why==='curb'&&sim.mode==='exitRun'?'지상으로 나가다 길 옆 벽을 들이받았어요.':o.why==='curb'?'통로 입구에 핸들을 못 맞춰서 벽에 부딪혔어요.':o.why==='miss'?`${at}에서 꺾지 않고 벽을 들이받았어요.`:`${at}에서 ${o.car.T.n} 운전자와 부딪혔어요.`}
  const when={am:'오전',lunch:'점심',pm:'오후',eve:'저녁',last:'마감 시간'}[sim.hour0.k]||sim.hour0.n;card.innerHTML=`<div class="col"><small>B${sim.start} → ${E.n} ${E.home} · ${{clear:'',rain:'비 오는 ',snow:'눈 오는 '}[sim.sky]}${when}</small><h1 class="${o.ok?'ok':'no'}">${h}</h1><div class="ttl">${t}</div><p class="sec"><b>${(sim.sec||0).toFixed(1)}초</b>${o.ok?"만에 나왔어요":"버텼어요"}</p>${fresh?`<div class="new">B${sf} ${was?`새 기록! 전보다 ${Math.max(.1,was-best[sf]).toFixed(1)}초 빨라요`:'첫 기록!'}</div>`:''}<p>${p}</p></div><div class="col"><ul><li><b>${s.block}</b>막은 차</li><li><b>${s.cut}</b>껴준 차</li><li><b>${s.pass||0}</b>지나온 층</li><li><b>${s.wall}</b>뚫은 철벽</li></ul>${recs(sf)}${s.duel?'<div class="stamp">어부지리 탈출</div>':''}<button class="go">다시 뽑기</button></div>`;card.className='on';$('#hud').className='';card.querySelector('.go').onclick=spin;if(fresh)setTimeout(()=>tone([784,988,1319],.3,.05,'triangle'),350)}
const fingers=new Set();addEventListener('pointerdown',e=>fingers.add(e.pointerId),true);for(const n of['pointerup','pointercancel'])addEventListener(n,e=>fingers.delete(e.pointerId),true);addEventListener('blur',()=>{if(!touching)fingers.clear()},true);
let touching=false;addEventListener('touchstart',()=>touching=true,{capture:true,passive:true});for(const n of['touchend','touchcancel'])addEventListener(n,e=>touching=e.touches.length>0,{capture:true,passive:true});
// 손가락이 화면에 닿아 있으면 무슨 일이 있어도 누르고 있는 것으로 본다
addEventListener('pointermove',e=>{if(state==='play'&&!hold&&e.buttons&1&&!e.target.closest?.('button')){fingers.add(e.pointerId);hold=true;document.body.classList.add('hold')}},true);
const press=v=>e=>{if(e.target.closest?.('button'))return;if(state==='play'){e.preventDefault();hold=v;document.body.classList.toggle('hold',v)}else hold=false};
addEventListener('pointerdown',press(true),{passive:false});for(const e of['pointerup','pointercancel','blur'])addEventListener(e,()=>{if(fingers.size)return;hold=false;document.body.classList.remove('hold')});
// 핸들: 통로 입구에서는 누른 자리가 핸들 가운데고, 민 만큼 바로 돌아간다(SPAN만큼 밀면 끝까지). 떼면 돌린 그대로 있고, 다시 누르면 거기서 이어진다
// 앞차가 막혔을 때 앞지를지 기다릴지는 왼쪽·오른쪽으로 휙 밀어서 고른다
// 지상 앞 2차선은 멈췄다 가기를 되풀이하므로, 새로 누를 때마다 누른 자리가 똑바로다
const SPAN=75;{let id=null,P=[];addEventListener('pointerdown',e=>{id=e.pointerId;fx=e.clientX;if(sim?.wide)sim.wheel=0;anchor=fx-(sim?.wheel||0)*SPAN;P=[[performance.now(),fx]]},true);
addEventListener('pointermove',e=>{if(state!=='play'||e.pointerId!==id||!hold)return;fx=e.clientX;if(sim.steering){sim.wheel=clamp((fx-anchor)/SPAN,-1,1);if(Math.abs(fx-anchor)>SPAN)anchor=fx-sim.wheel*SPAN;return}
  const t=performance.now();P.push([t,fx]);while(P.length>1&&t-P[0][0]>450)P.shift();let d=0;for(const q of P)if(Math.abs(fx-q[1])>Math.abs(d))d=fx-q[1];if(Math.abs(d)<34||!(sim.duel?.ph==='lock'&&sim.duel.t>=.25))return;sim.decide(d<0?'pass':'wait');P=[[t,fx]];navigator.vibrate?.(18)},true)}
let keyW=0;function keySteer(dt){if(sim.steering&&(keyW||keyUp)){const g=keyW||0;sim.wheel+=clamp(g-sim.wheel,-2.2*dt,2.2*dt);if(!keyW&&!sim.wheel)keyUp=0}}let keyUp=0;
addEventListener('contextmenu',e=>e.preventDefault());addEventListener('touchmove',e=>e.preventDefault(),{passive:false});
addEventListener('keydown',e=>{if(state==='play'&&sim.duel){if(e.code==='ArrowLeft')sim.decide('pass');if(e.code==='ArrowRight')sim.decide('wait')}if(e.code==='ArrowLeft'||e.code==='ArrowRight'){keyW=e.code==='ArrowLeft'?-1:1;keyUp=1}if(e.code==='Space'&&state==='play'){e.preventDefault();hold=true}});addEventListener('keyup',e=>{if(e.code==='ArrowLeft'||e.code==='ArrowRight')keyW=0;if(e.code==='Space')hold=false});

size();
let last=0;const STEP=1/60;let acc=0;
// 화면에 그릴 때마다 지난 시간만큼 딱 맞춰 움직인다. 화면이 60, 90, 120번 어느 빠르기로 바뀌어도 한 장에 가는 거리가 고르다
function advance(dt){dt=Math.min(dt,.1);const n=Math.max(1,Math.ceil(dt*57)),h=dt/n;for(let i=0;i<n;i++)if(state==='play'&&sim&&!sim.over)keySteer(h),sim.step(h,hold)}
function frame(t){if(paused){last=t;return requestAnimationFrame(frame)}const dt=Math.min(.1,(t-last)/1000||.016);last=t;if(dt<.099){slow+=((dt>.024?1:0)-slow)*.02;if(slow>.6&&qual>.6){qual-=.15;slow=0;size()}}if(state==='play')advance(dt);if(state==='menu'||state==='spin'){if(sim&&!sim.over){acc+=dt;while(acc>=STEP){acc-=STEP;sim.step(STEP,false);sim.pat=100}}else newSim(5);if(warmQ.length&&++warmN%3===0)warmQ.shift()()}draw(dt);if(state==='play'||state==='end')hudDom(dt);requestAnimationFrame(frame)}

const me0=()=>sim.me;
if(q.has('cars')){ // 차 모양 확인용
  cab.visible=false;state='x';forkG.visible=false;for(const g of segs)g.visible=true;const list=q.get('cars').split(',');const back=q.get('v')!=='front';setFloor(4);
  list.forEach((m,i)=>{const c=makeCar(m,SPEC[m].colors[+(q.get('ci')||0)]);const n=list.length;c.G.position.set((i-(n-1)/2)*3.2+1.4,0,-9);c.G.rotation.y=(back?0:Math.PI)+(+(q.get('r')||.5));c.setBrake(back);c.setHead(!back);S.add(c.G)});
  segs.forEach((g,i)=>g.position.z=6-i*SEG);floor.position.z=-40;exitS.visible=false;cam.fov=+(q.get('fov')||38);cam.aspect=W/H;cam.updateProjectionMatrix();cam.position.set(1.4,1.5,1.5);cam.lookAt(1.4,.8,-9);for(const g of segs){g.userData.RG.visible=g.userData.MG.visible=false;if(q.has('bare'))g.visible=false}sideG.visible=!q.has('bare');cam.updateMatrixWorld();uOn.value=0;$('#mirror').style.display='none';R.clear();R.render(S,cam);document.title='ready';
}else{newSim(5);menu();requestAnimationFrame(frame)}
window.__g={warm:()=>warmQ.length,bench(n=30){R.info.autoReset=false;R.info.reset();draw(.016);const c=R.info.render.calls,tr=R.info.render.triangles;const g=R.getContext(),px=new Uint8Array(4);const t=performance.now();for(let i=0;i<n;i++){draw(.016);g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,px)}const ms=(performance.now()-t)/n;R.info.autoReset=true;return{ms,calls:c,tr,px:R.domElement.width+'x'+R.domElement.height}},get sim(){return sim},get state(){return state},R,get err(){return window.__err},set pause(v){paused=v},start,draw,hud:hudDom,go(dt){advance(dt);draw(dt);hudDom(dt)}};
