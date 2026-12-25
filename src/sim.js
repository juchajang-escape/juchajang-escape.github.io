// 게임 규칙. 화면과 상관없이 혼자 돌아간다.
// p: 앞쪽 거리(m), lat: 오른쪽 거리(m), yaw: 왼쪽으로 튼 각도(rad)
// 지하는 층마다 1차선이고, 오른쪽 주차 칸에서 차들이 머리를 들이민다.
// 1번 출구 길과 2번 출구 길은 맨 아래층부터 지상까지 따로 있고, 층마다 연결 통로로 이어진다.
// B3에서 지상으로 나가는 마지막 오르막만 출구마다 2차선이다.
export const RISK = {pop:.28, alone:.24}; // 앞지르다 옆 차가 튀어나올 확률, 혼자 고립될 확률. 나머지는 성공
export const BARGE = .1; // 층 통로 입구에서 눈치도 안 보고 그냥 밀고 들어오는 차의 비율
export const GAP = 4; // 왼쪽 1번 출구에서 2번 출구까지 거리(주차 칸 수)
export const CONE = 33.2; // 앞지르기 층의 왼쪽 끝을 막은 고깔 자리
export const DUEL_T = 5; // 앞지를지 고르는 시간(초)
export const LANE = 3.1, ME = {L:4.7, W:1.86}, BAY = 7.5;
export const TYPES = { // near: 내 차가 이만큼 떨어져 있어야 나온다
  yield: {n:'양보형',   g:0, near:.8,  need:9,   rate:.42, brave:0,  gap:3.0, lag:.4,  blink:1},
  novice:{n:'초보형',   g:0, near:3.0, need:4.0, rate:.34, brave:.1, gap:2.9, lag:.8,  blink:1},
  sense: {n:'눈치형',   g:1, near:2.0, need:3.0, rate:.50, brave:.3, gap:1.6, lag:.25, blink:.8},
  tail:  {n:'꼬리물기형',g:1, near:1.5, need:2.6, rate:.55, brave:.5, gap:1.0, lag:.15, blink:.6},
  dazed: {n:'딴짓형',   g:1, near:2.2, need:3.3, rate:.42, brave:.6, gap:2.2, lag:1.0, blink:.5},
  sneak: {n:'얌체형',   g:2, near:1.0, need:2.2, rate:.70, brave:.65,gap:1.0, lag:.1,  blink:0},
  wall:  {n:'철벽형',   g:2, near:1.5, need:2.6, rate:.50, brave:1,  gap:.55, lag:0,   blink:.5},
  ram:   {n:'막무가내형',g:2, near:.5,  need:1.7, rate:.66, brave:1,  gap:.8,  lag:.1,  blink:.3},
  rush:  {n:'급한형',   g:2, near:1.1, need:2.4, rate:.66, brave:.7, gap:.7,  lag:.05, blink:.4},
};
// 난폭함: 끼어드는 차가 노리는 틈(near·need, 작을수록 좁은 틈에도 들이댄다), 들어오는 빠르기(rate), 망설이는 시간(cue), 다음 차까지 쉬는 시간(every), 사나운 운전자 비율(mix)
export const WILD={near:.97,rate:1.04,cue:.97,every:1.03,mix:.22};
for(const k in TYPES)if(k!=='yield'){const t=TYPES[k];t.near*=WILD.near;t.need=Math.max(1.5,t.need*(1+WILD.near)/2);t.rate*=WILD.rate;t.brave=Math.min(1,t.brave+(1-WILD.near)*.6)}
export const DIFF = {
  easy:{n:'하', s:'평일 오전',     mix:[40,35,25], cue:.95, drain:.50, dens:.60, every:[3.2,4.8], flow:4.0, duel:.2, tol:1.4, wide:1.7, pity:2.5},
  mid: {n:'중', s:'주말 오후',     mix:[20,35,45], cue:.7,  drain:.85, dens:.80, every:[2.2,3.4], flow:4.2, duel:.4, tol:1.0, wide:1.45,pity:4},
  hard:{n:'상', s:'크리스마스이브', mix:[10,25,65], cue:.5,  drain:1.2, dens:1,   every:[1.4,2.4], flow:4.4, duel:.7, tol:.7,  wide:1.2, pity:6},
};
// 전체 난이도. help: 앞차에 붙을 때 속도를 덜어 주는 정도(클수록 덜 도와준다), drain: 인내심이 닳는 빠르기(by: 출발 층별. 깊을수록 오래 걸리므로 천천히), floor: 가장 쉬울 때의 단계
export const HARD={help:9,drain:1.2,hurt:1.4,min:1,by:{3:1.2,4:.97,5:.7,6:.52,7:.35,8:.26}};
// 난이도는 고르지 않는다. 0(한산)~2(지옥) 사이를 게임이 알아서 오간다.
export function blend(lv){const x=clamp(lv,0,2),a=x<1?DIFF.easy:DIFF.mid,b=x<1?DIFF.mid:DIFF.hard,t=x<1?x:x-1,m=(p,q)=>Array.isArray(p)?p.map((v,i)=>v+(q[i]-v)*t):p+(q-p)*t,o={};for(const k in a)if(k!=='n'&&k!=='s')o[k]=m(a[k],b[k]);o.cue*=WILD.cue;o.every=o.every.map(v=>v*WILD.every);const g=o.mix,w=WILD.mix;o.mix=[g[0]*(1-w),g[1]*(1-w*.4),0];o.mix[2]=100-o.mix[0]-o.mix[1];return o}
export const EXITS = {1:{n:'1번 출구',to:'영통·동탄',home:'영통'}, 2:{n:'2번 출구',to:'호매실·광교·의왕',home:'광교'}};
// 시계: 게임 1초가 1분이다. 시간대에 따라 길이 막힐 확률(jam), 뚫릴 확률(free), 주차 칸에서 나오는 차(dens)가 달라진다. 점심·저녁·마감이 막힌다
export const SLOTS = [
  {k:'am',   n:'오전', from:0,    jam:.12, free:.50, dens:-.12},
  {k:'lunch',n:'점심', from:690,  jam:.45, free:.15, dens:.10, busy:1},
  {k:'pm',   n:'오후', from:810,  jam:.25, free:.30, dens:0},
  {k:'eve',  n:'저녁', from:1050, jam:.50, free:.12, dens:.10, busy:1},
  {k:'night',n:'밤',   from:1170, jam:.30, free:.25, dens:0},
  {k:'last', n:'마감', from:1260, jam:.62, free:.06, dens:.20, busy:1},
];
export const slotAt=c=>SLOTS.reduce((a,s)=>c>=s.from?s:a);
export const STARTS = {am:[620,665], lunch:[700,760], pm:[840,1000], eve:[1055,1120], last:[1265,1300]}; // 출발 시각(분)
// 날씨: 막힐 확률을 더하고, 바닥이 젖은 만큼 브레이크가 덜 듣는다(grip: 지상 오르막에서 남는 제동력)
export const SKIES = {clear:{n:'맑음',jam:0,free:1,grip:1}, rain:{n:'비',jam:.08,free:.7,grip:.62}, snow:{n:'눈',jam:.15,free:.5,grip:.42}};
const W_CUT = {yield:1,novice:1,sense:3,tail:3,dazed:2,sneak:3,ram:7,rush:2,wall:0};
const W_JOIN= {yield:1,novice:1,sense:3,tail:2,dazed:3,sneak:1,ram:1,rush:2,wall:7};
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), ease=t=>t*t*(3-2*t);
export const GATE=.7; // 정산 차단기: 출발 층에서 통로 입구(dm) 바로 앞 이만큼에 바가 있다
export const GOAL=74; // 탈출하는 자리. 지상 2차선은 TOP부터 여기까지
export const TOP=16; // 출구 오르막이 지상과 만나는 지점
const ARC=6.83, Q0=.13; // 통로에서 차선까지 도는 길이, 대기선
// --- 층 끝 갈림길에서 다음 자리까지 끊기지 않고 이어지는 길 ---
// 갈림길 좌표: 원점은 갈림길 가운데, p는 앞(정면 벽 11.1), x는 오른쪽. 입구부터는 벽이 있는 굽은 터널이라 앞뒤가 안 보이고, 그 안에서 층 모양을 바꾼다
export const SLOPE=.2, XS=.17, HALL={back:4.05,wall:11.1,stop:.6}, MOUTH={ramp:{x:3.6,w:3.7},pass:{x:3.6,w:3.7},exit:{x:5.3,w:7.2}}, PE=-4;
const BEND={ramp:[1,6.5,2.4,3.6],pass:[1,6.5,2.4,1],exit:[1,6.8,2.2,0]}; // 입구 직선, 굽이 반지름(내 차선), 굽이 각도, 끝 직선
function mkPath(kind,s){
  const [L2,R,ang,L1]=BEND[kind],m=MOUTH[kind],a0=-s*.22,mx=s*(m.x+(kind==='exit'?LANE/2:0)*Math.cos(.22)),P=[],ds=.1,x0=0,p0=-HALL.stop,x1=mx,p1=HALL.wall;
  const k=11,h=u=>{const u2=u*u,u3=u2*u,A=2*u3-3*u2+1,B=u3-2*u2+u,C=3*u2-2*u3,D=u3-u2;return[A*x0+C*x1+D*k*-Math.sin(a0),A*p0+B*k+C*p1+D*k*Math.cos(a0)]};
  let len=0,q=h(0);P.push([0,p0,0]);for(let i=1;i<=1200;i++){const n=h(i/1200),l=Math.hypot(n[0]-q[0],n[1]-q[1]);len+=l;if(len>=P.length*ds)P.push([n[0],n[1],Math.atan2(-(n[0]-q[0]),n[1]-q[1])]);q=n}
  const dm=P.length*ds;let x=x1,p=p1,a=a0;const go=(L,c)=>{const n=Math.round(L/ds);for(let i=0;i<n;i++){P.push([x,p,a]);const am=a+c*ds/2;x-=Math.sin(am)*ds;p+=Math.cos(am)*ds;a+=c*ds}};
  go(L2,0);go(R*ang,-s/R);go(L1,0);P.push([x,p,a]);
  const L=(P.length-1)*ds,D=L-dm,H=kind==='ramp'?SLOPE*(D-3):kind==='exit'?XS*(D-1.5)+XS*(TOP-PE-1.5):0;
  const at=d=>{if(d<=0)return{x:0,p:p0+d,a:0};if(d>=L)return{x:x-Math.sin(a)*(d-L),p:p+Math.cos(a)*(d-L),a};const f=d/ds,i=f|0,u=f-i,A=P[i],B=P[i+1];return{x:A[0]+(B[0]-A[0])*u,p:A[1]+(B[1]-A[1])*u,a:A[2]+(B[2]-A[2])*u}};
  const rise=d=>{const t=d-dm;if(t<=0||kind==='pass')return 0;if(kind==='ramp'){if(t>=D)return H;if(t>D-3)return H-SLOPE*(D-t)**2/6;return t<3?SLOPE*t*t/6:SLOPE*(t-1.5)}
    if(d>L){const u=TOP-PE-(d-L);return H-(u<=0?0:u<3?XS*u*u/6:XS*(u-1.5))}return t<3?XS*t*t/6:XS*(t-1.5)};
  // 끝점이 다음 자리에서 놓이는 곳: 늘 앞을 보고 이어진다
  const N={x:0,p:PE,a:0},r=N.a-a,co=Math.cos(r),si=Math.sin(r);
  const tf=(X,Y)=>[N.x+(X-x)*co-(Y-p)*si,N.p+(X-x)*si+(Y-p)*co];
  return{kind,s,L,dm,H,at,rise,tf,rot:r,sw:dm+(kind==='exit'?7.2:7.9),hold:dm+4.2,
    tilt:d=>{const A=rise(d+1.4),B=rise(d-1.4);return[(A+B)/2,Math.atan((A-B)/2.8)]}};
}
// 통로(op)에서 나와 앞쪽으로 도는 자세. q: 0(통로 안) ~ 1(차선에 다 들어옴)
export function pose(q,op){if(q<0)return{lat:4.5-q*ARC,p:op,yaw:Math.PI/2};const a=clamp(q)*Math.PI/2;return{lat:4.5*(1-Math.sin(a)),p:op+4.2*(1-Math.cos(a)),yaw:Math.PI/2-a}}
export const PATH=Object.fromEntries(['ramp','pass','exit'].map(k=>[k,{1:mkPath(k,-1),2:mkPath(k,1)}]));
export const WMAX=.7; // 핸들을 끝까지 꺾었을 때 차 머리가 향하는 각도
const ROOM=.85; // 입구 가운데에서 이만큼 벗어나면 정산기나 벽에 닿는다
// 길에서 가장 가까운 자리와, 거기서 오른쪽으로 벗어난 거리
function near(P,X,Y,d){for(let i=0;i<5;i++){const o=P.at(d);d+=(X-o.x)*-Math.sin(o.a)+(Y-o.p)*Math.cos(o.a)}const o=P.at(d);return[d,(X-o.x)*Math.cos(o.a)+(Y-o.p)*Math.sin(o.a)]}
const JQ=3.6; // 오르막 끝(8.1)에서 합류 호가 시작하는 4.5까지
// 차체가 차선을 침범한 앞뒤 범위
export function extent(o,L,W,half=1.02){
  const fx=-Math.sin(o.yaw),fp=Math.cos(o.yaw);let a=1e9,b=-1e9;
  for(let i=-6;i<=6;i++)for(const t of[-1,1]){const s=i/6*L/2,x=o.lat+fx*s+fp*t*W/2,p=o.p+fp*s-fx*t*W/2;if(x<half&&x>-half){a=Math.min(a,p);b=Math.max(b,p)}}
  return b<a?null:{a,b};
}

// 두 차가 닿았는지(기울어진 네모끼리)
function touch(a,b){const X=[(a.L||ME.L)/2,(a.W||ME.W)/2-.05],Y=[b.L/2,b.W/2-.05],f=[-Math.sin(a.yaw),Math.cos(a.yaw)],g=[-Math.sin(b.yaw||0),Math.cos(b.yaw||0)],dx=b.lat-a.lat,dy=b.p-a.p;
  for(const[u,v]of[f,[f[1],-f[0]],g,[g[1],-g[0]]])if(Math.abs(dx*u+dy*v)>=X[0]*Math.abs(f[0]*u+f[1]*v)+X[1]*Math.abs(f[1]*u-f[0]*v)+Y[0]*Math.abs(g[0]*u+g[1]*v)+Y[1]*Math.abs(g[1]*u-g[0]*v))return false;return true}
// 오르막마다 앞차가 꼭 선다(B7·B8은 오르막이 많아서 한 번씩만, 덜 밀린다). two: 두 번 설 확률, t: 서 있는 시간, roll: 다시 출발할 때 뒤로 밀릴 확률, near: 내가 이만큼 다가가면 다시 움직일 준비를 한다
export const HILL={two:.1,t:[.6,1.5],roll:.25,near:6.2};
// 내 뒤로 따라오는 차 수: 적어도 min대, 못 끼어든 차까지 더해 max대
export const BACK={min:3,max:6};
// 연타하면 차가 울컥거려서 동승자가 멀미한다. 누를 때마다 1씩 차고 1초에 ease만큼 가라앉는다. free를 넘긴 뒤로는 누를 때마다 화가 난다
export const SICK={ease:1.15,free:3.2,hurt:3.2};
// 지상으로 나오면 동승자 마음이 조금 풀리고(ease), 그 뒤로는 천천히 화가 난다(drain배)
export const OUT={ease:22,drain:.4};
const KEEP=-2.9; // 나오는 길목 앞에서 기다리는 자리
export class Sim {
  constructor({level=.8, home, at=840, sky='clear', floor=5, rnd=Math.random, models, pick, say=()=>{}, on=()=>{}, forceDuel=false}){
    Object.assign(this,{lv:clamp(level,HARD.min,2),D:blend(clamp(level,HARD.min,2)),floor,start:floor,rnd,models,pick,say,on});
    this.at=at;this.sky=sky;this.t=0;this.hour=this.hour0=slotAt(at);this.pat=100;this.stat={block:0,cut:0,yield:0,join:0,wall:0,duel:0};this.over=null;this.last=[];this.id=0;this.touch=0;
    this.home=home||(rnd()<.5?1:2);this.kt=0;this.soft=0;this.B=[];this.C=[];this.ops=[];this.bays=new Set();this.exit=0;this.route=0;this.crossing=0;this.link=null;this.ex=[];this.fid=0;this.sd=rnd()<.5?1:2; // route: 지금 올라가는 길(1·2, 0은 아직 안 고름)
    
    // 출구는 출발한 층에서만 고른다. 고른 길로 올라타면 지상까지 쭉 이어지고, 지나는 층마다 옆에서 나오려는 차를 막는다(land)
    this.picks=new Set([floor]);this.duelFloor=forceDuel||rnd()<this.D.duel?floor:-1;
    this.beginFloor();
  }
  // 앞이 막혀 옆으로 나갈지 고르는 층인지. 다른 출구 줄에 있으면(hopF) 옆질러서 내 출구 쪽으로 건너갈 수 있다
  get scene(){return this.floor===this.duelFloor&&!this.stat.duelSeen||this.hopF}
  get clock(){return this.at+this.t}
  // 이 길이 막힐지(1) 보통일지(0) 뚫릴지(-1). 길을 고른 다음에 뽑으므로 갈림길에서 미리 알 방법이 없고, 앞 층과도 상관없다. 시간대와 날씨는 확률만 바꾼다
  luck(){const s=this.hour,w=SKIES[this.sky],x=this.rnd();this.jam=x<s.free*w.free?-1:x>1-Math.min(.8,s.jam+w.jam)?1:0;
    // 지상에 가까울수록 차들이 묻혀 온 물과 눈으로 바닥이 젖어 있다
    this.wet=this.sky==='clear'?0:this.floor?clamp((8-this.floor)/10):1;this.grip=1-(1-w.grip)*this.wet}
  adj(d){this.lv=clamp(this.lv+d,HARD.min,2);this.D=blend(this.lv)}
  r(a,b){return a+(b-a)*this.rnd()}
  type(join){ // 차종과 상관없이 운전자를 뽑는다. 같은 유형은 세 번 연달아 나오지 않는다.
    const bag=join?W_JOIN:W_CUT;
    for(let k=0;k<20;k++){
      let x=this.rnd()*100,g=0;while(g<2&&x>=this.D.mix[g]){x-=this.D.mix[g];g++}
      const L=Object.keys(TYPES).filter(q=>TYPES[q].g===g&&bag[q]>0);let s=L.reduce((a,q)=>a+bag[q],0)*this.rnd(),q=L[0];
      for(const e of L){s-=bag[e];if(s<=0){q=e;break}}
      const n=this.last.length;if(n>1&&this.last[n-1]===q&&this.last[n-2]===q)continue;
      this.last.push(q);return q}
    return 'sense';
  }
  car(p,o={}){
    const m=this.pick(this.rnd),type=o.type||this.type(o.join);
    const c={id:++this.id,p,v:o.v??2,lat:o.lat??0,yaw:0,L:this.models[m].L,W:this.models[m].W,model:m,ci:Math.floor(this.rnd()*3),type,T:TYPES[type],
      brake:false,blink:0,steer:0,sticker:this.rnd()<.14,honk:0,jit:this.r(.85,1.2),lagT:0,q:0,st:'queue',...o.extra};
    c.gapWant=c.T.gap*c.jit;if(o.join&&type!=='wall')c.gapWant=Math.max(1.5,c.gapWant)*this.D.wide*(this.mid?1.5:1);return c;
  }
  ram(c){c.type='ram';c.T=TYPES.ram}
  // --- 이어진 길 ---
  // 이번 자리의 모양: 통로 칸 수, 갈림길 위치, 양쪽 입구 종류
  // 한 줄로 달리다가 왼쪽에 1번 출구(FB)가 나오고, 지나치면 더 가서 줄 끝에 2번 출구(FP)가 나온다. 고르지 않는 층은 줄 끝에 한 곳만 있다(only)
  setInfo(){const two=!this.crossing&&(this.picks.has(this.floor)||this.hopF);this.KB=this.K;if(two)this.K+=GAP;this.setInfo2(two)}
  setInfo2(two){const f=this.floor,kd=()=>f>3?'ramp':'exit';this.info={two,KB:this.KB,FB:this.KB*BAY+7.8,only:two?0:this.crossing||this.route||this.sd,cone:!!this.cone&&!this.crossing,fid:++this.fid,floor:f,K:this.K,FP:this.K*BAY+7.8,bays:this.bays,kinds:{1:kd(1),2:kd(2)},crossing:this.crossing,up:!!this.climb&&!this.crossing,gs:this.floor===this.start&&!this.crossing?{1:{o:0,t:0,c:null},2:{o:0,t:0,c:null}}:null};this.goal=this.K*BAY+1;this.goalB=this.KB*BAY+1;this.passed=!two;this.asked=0;this.zone=0;this.wheel=0;this.turnAsk=0;this.off=[];if(two)for(const c of this.A)if(c.p>this.info.FB-1.6)c.on=1}
  fp(inf,x){return inf.two&&x===1?inf.FB:inf.FP}
  // --- 핸들: 통로 입구에서는 플레이어가 직접 꺾는다. wheel -1(왼쪽 끝)~1(오른쪽 끝)만큼 차 머리가 그쪽을 향한다 ---
  // 1번 출구로 빠질 수 있는 구간인지
  get canPick(){return this.mode==='cruise'&&!this.crossing&&!this.passed&&!this.duel&&this.info.two&&this.me.p>this.info.FB-9}
  // 지금 직접 꺾어야 하는 쪽: 1 왼쪽, 2 오른쪽, 0 없음
  get turnSide(){return this.me.free&&this.link?this.link.x:this.mode==='cruise'&&!this.crossing&&this.passed&&!this.duel&&this.me.p>this.goal-3?2:0}
  get steering(){return this.canPick||!!this.turnSide||this.wide}
  // 지상으로 올라가는 언덕부터 2차선: 플레이어가 두 차선을 자유롭게 오간다
  get wide(){return this.mode==='exitRun'&&(this.me.p>0||!!this.link?.swapped&&!this.me.free)}
  // 왼쪽 출구까지 남은 정도(1에서 0)
  get pickLeft(){return clamp((this.info.FB+4-this.me.p)/13)}
  // 핸들을 놓은 구간: 차선 가운데로 부드럽게 돌아온다
  settle(s){const me=this.me;if(!me.lat&&!me.yaw)return;me.yaw+=(clamp(me.lat/2.5,-.35,.35)-me.yaw)*Math.min(1,s/.8);me.lat-=Math.sin(me.yaw)*s;if(Math.abs(me.lat)<.02&&Math.abs(me.yaw)<.02)me.lat=me.yaw=0}
  turn(a,s){const w=-clamp(this.wheel,-1,1)*WMAX-a,m=s*.21;return a+clamp(w,-m,m)}
  bump(lat,side){const me=this.me;this.crash({p:me.front+.1,L:.2,W:3,v:0,lat:lat+side,yaw:0,T:{n:'벽'},type:'wall'},Math.abs(this.wheel)<.08&&this.passed?'miss':'curb')}
  // 차로 위에서 핸들을 꺾으며 간다
  drift(dt,hold){const me=this.me,p=me.p;this.move(dt,hold);const s=me.p-p;if(!this.steering){this.settle(s);return}
    if(!this.zone){this.zone=1;this.wheel=0;this.on('wheel')}
    me.yaw=this.turn(me.yaw,s);me.lat-=Math.sin(me.yaw)*s;me.p=p+Math.cos(me.yaw)*s;me.front=me.p+ME.L/2;
    const x=me.lat-Math.sin(me.yaw)*ME.L/2;if(x>1.25)this.bump(me.lat,1);else if(x<-3.1&&me.front<this.info.FB-4)this.bump(me.lat,-1)}
  // 입구로 꺾어 들어가는 동안: 길은 정해져 있지 않고, 핸들대로 간다. 앞머리가 정산기와 입구 벽 사이에 들어가야 한다
  swing(dt,hold){const me=this.me,P=this.link.P,p=me.p,d0=this.linkD;this.move(dt,hold);const s=me.p-p,o=P.at(d0);
    if(!me.free){this.settle(s);return}
    const a=this.turn(o.a+me.yaw,s),X=o.x+Math.cos(o.a)*me.lat-Math.sin(a)*s,Y=o.p+Math.sin(o.a)*me.lat+Math.cos(a)*s;let[d,off]=near(P,X,Y,d0);
    const[df,of]=near(P,X-Math.sin(a)*ME.L/2,Y+Math.cos(a)*ME.L/2,d+ME.L/2),over=Math.abs(of)-ROOM,g=Math.sign(of);let yaw=a-P.at(d).a;
    if(Math.abs(X)>7||(df>P.dm-2.7||Y+ME.L/2>HALL.wall-.1)&&over>0){if(over>.35||Math.abs(X)>7){me.lat=off;me.yaw=yaw;return this.bump(off,g)}
      off-=g*over;yaw+=(0-yaw)*Math.min(1,s*1.5);me.v*=1-Math.min(.9,2.5*dt);if(!(this.t<this.scr)){this.scr=this.t+.8;this.hurt(4);this.on('scrape',g);this.say('scrape')}} // 살짝 스치면 긁히고 만다
    me.lat=off;me.yaw=yaw;me.p=d+PE-P.L;me.front=me.p+ME.L/2;if(d>P.dm-1.6)me.free=0}
  // 갈림길로 들어간다: 고른 쪽 입구에 서 있던 차가 바로 앞차가 되고, 뒤차는 그대로 따라온다
  enter(x){
    const old=this.info,P=PATH[old.kinds[x]][x],o=this.fp(old,x)-HALL.stop;for(const c of this.A)if(!c.side&&!(old.two&&x===1&&c.on))c.side=x;
    this.A=[...this.A,...this.off];this.off=[];let w=null;for(const c of this.A)if(c.side===x&&(!w||c.p<w.p))w=c;if(w&&w.p-o>P.dm+8)w=null;if(w)this.A.splice(this.A.indexOf(w),1);
    // 같은 입구로 먼저 들어선 차들도 함께 내 줄로 옮긴다(차단기 앞에 여러 대가 서 있을 수 있다)
    const ws=w?this.A.filter(c=>c.side===x&&c.p-o<P.dm+8).sort((p,q)=>p.p-q.p):[];for(const c of ws)this.A.splice(this.A.indexOf(c),1);
    const low=[...this.A,...this.ops,...this.ex];for(const c of low)c.low=1;this.low=low;this.ex=[];this.ops=[];
    this.link={x,P,old,o,A:this.A,swapped:false,d:this.me.p-o,w,dw:w?w.p-o:0,ws:ws.map(c=>[c,c.p-o]),b:this.back,db:this.back?this.back.p-o:-7,bc:this.C.map(c=>[c,c.p-o]),m:low.filter(c=>c.st==='done'&&c.op+3.9<o&&(c.go||c.op<this.me.p&&this.joinable(c)))};for(const c of this.link.m)c.go=1;this.link.by=low.filter(c=>c.st==='done'&&c.op+3.9>=o&&c.op<o+6&&c.q>.12);if(w)w.side=0;for(const c of ws)c.side=0;
    this.A=[];this.back=null;this.C=[];this.ev=null;this.duel=null;this.touch=0;this.still=0;
  }
  // 뒤차들을 새 통로 좌표로 옮긴다
  tow(k,z){this.back=k.b||this.car(0);this.back.p=(k.b?k.db:k.d-7)+z;this.C=k.bc.map(([c,d])=>{c.p=d+z;return c})}
  get linkD(){const k=this.link,me=this.me;return this.mode==='join'?k.P.L+JQ+me.q*ARC:me.p-PE+k.P.L}
  // 출구 입구로 꺾어 들어가는 중인지(표시용). 손을 떼면 여기서도 선다
  get turning(){const k=this.link;return!!k&&!k.swapped&&this.linkD<k.P.dm-1}
  linkPose(k,d,off=0,yaw=0){const o=k.P.at(d),X=o.x+Math.cos(o.a)*off,Y=o.p+Math.sin(o.a)*off,n=k.P.tf(X,Y),y=k.P.tilt(d);return{lat:n[0],p:n[1],yaw:o.a+k.P.rot+yaw,y:y[0]-k.P.H,pit:y[1]}}
  rp(q){if(q>=0||!this.link||!this.climb)return{...pose(q,0),y:0,pit:0};const k=this.link,d=k.P.L+JQ+q*ARC;return d>k.P.L+1.4?{...pose(q,0),y:0,pit:0}:this.linkPose(k,d)}
  hallPose(c,inf){const F=this.fp(inf,c.side),d=c.p-F+HALL.stop;if(!c.side||d<=0)return{lat:c.lat||0,p:c.p,yaw:c.yaw||0,y:0,pit:0};const P=PATH[inf.kinds[c.side]][c.side];if(d>P.L-1)return null;const o=P.at(d),y=P.tilt(d);return{lat:o.x,p:o.p+F,yaw:o.a,y:y[0],pit:y[1]}}
  // 화면에 놓을 자리. 안 보이는 차는 null
  world(c){const k=this.link;
    if(c.low){if(!k||k.swapped)return null;const o=this.hallPose(c,k.old);if(!o)return null;const n=k.P.tf(o.lat,o.p-this.fp(k.old,k.x));return{...o,lat:n[0],p:n[1],yaw:o.yaw+k.P.rot,y:o.y-k.P.H}}
    if(c.side)return this.hallPose(c,this.info);
    if(k&&!this.climb&&c.p<PE){const d=c.p-PE+k.P.L;if(k.swapped?d<k.P.dm-3:k.old.crossing&&d+k.o<PE)return null;return this.linkPose(k,d,c.lat,c.yaw)}
    if(this.mode==='exitRun'){const h=u=>u<0?0:u<3?-XS*u*u/6:-XS*(u-1.5),A=h(TOP-c.p-1.4),B=h(TOP-c.p+1.4);return{lat:c.lat,p:c.p,yaw:c.yaw,y:(A+B)/2,pit:Math.atan((A-B)/2.8)}}
    return{lat:c.lat,p:c.p,yaw:c.yaw,y:c.y||0,pit:c.pit||0}}
  // 갈림길에 들어선 앞차들: 번갈아 양쪽으로 갈라지고, 쪽마다 맨 뒤차는 오르막 입구에서 멈춰 선다
  flow(Q,inf,dt,no=0){if(inf===this.info&&this.off.length)Q=[...Q,...this.off];
    for(let i=Q.length-1;i>=0;i--){const c=Q[i],n=Q[i+1];if(!c.side){if(inf.two&&!c.on&&c.p>inf.FB-1.6){if(c.p>inf.FB+1.5)c.on=1;else{this.sd=3-this.sd;if(this.sd===1)c.side=1;else c.on=1}}if(!c.side){if(c.p<=inf.FP-1.6)continue;c.side=inf.two?2:inf.only}}
      const o=this.fp(inf,c.side)-HALL.stop;
      const P=PATH[inf.kinds[c.side]][c.side],d=c.p-o;c.moved=0;if(d>P.L+4)continue;let lim=1e9,last=c.side!==no;
      for(let j=i+1;j<Q.length;j++)if(Q[j].side===c.side){if(Q[j].p-o<P.L-7)lim=Q[j].p-Q[j].L/2;break}for(let j=0;j<i;j++)if(Q[j].side===c.side)last=false;
      if(n&&n.p>c.p&&n.p-o<(inf.two&&c.side===1&&n.side!==1?10.5:6))lim=Math.min(lim,n.p-n.L/2);if(last&&d<P.hold+.4)lim=Math.min(lim,o+P.hold+c.L/2+c.gapWant);if(inf.gs&&!c.paid&&d+c.L/2<P.dm-GATE+.2)lim=Math.min(lim,o+P.dm-GATE-.6+c.gapWant);this.drive(c,lim,5,dt,6.4)}
    if(inf.gs)for(const x of[1,2])if(x!==no)this.toll(Q.filter(c=>c.side===x),inf.gs[x],dt,this.fp(inf,x)-HALL.stop+PATH[inf.kinds[x]][x].dm-GATE)}
  gone(c){return!!c.side&&c.p-this.fp(this.info,c.side)>=(this.info.two&&c.side===1?10.4:5.4)}
  ahead(c){return c&&(this.gone(c)?null:c)} // 갈라져 나간 차는 더는 앞을 막지 않는다
  // 왼쪽 출구로 빠져나간 차는 줄에서 뺀다
  prune(){if(!this.info.two)return;for(const c of[...this.A].reverse())if(c.side===1&&this.gone(c)){this.A.splice(this.A.indexOf(c),1);this.off.unshift(c)}if(!this.A.length)this.A.push(this.farCar())}
  farCar(){const c=this.car(this.info.FP+60,{join:true});c.side=this.info.two?2:this.info.only;return c}
  // 출발 층의 길이(1번 출구까지 주차 칸 수). 앞지르기 장면은 늘 세 번째 칸에서 나온다
  span(mid){this.hopF=!!this.route&&this.route!==this.home;this.hop=0;this.cone=this.scene;return 8+Math.floor(this.rnd()*3)}
  // --- 층 시작: 주차 칸이나 오르막 램프에서 나와 한 줄로 가는 차들 사이에 합류한다 ---
  // 출발한 층과 B3 사이에 지나가는 층(mid)은 짧다: 차로가 짧고, 오르막에 앞차가 없을 때도 있고, 틈을 빨리 내준다
  beginFloor(up=false){
    const mid=this.mid=up&&this.floor>3;this.luck();this.mode='join';this.jt=0;this.kind=0;this.armed=true;this.touch=0;this.rel=0;this.still=0;this.ev=null;this.duel=null;this.back=null;this.sg=1;
    const k=up?this.link:null,qd=d=>(d-k.P.L-JQ)/ARC,q0=up?qd(k.d):0;this.climb=up;this.me={q:q0,v:up?this.me.v:0,pitch:this.me?.pitch,...this.rp(q0),front:-9};this.A=[];this.F=this.tail=null;
    if(up){const slow=!mid||this.jam>0||this.jam===0&&this.rnd()<.5;let f=k.w;if(slow||f){if(f){f.q=qd(k.dw);f.type=this.type(false);f.T=TYPES[f.type]}else{f=this.car(0,{type:this.type(false)});f.q=qd(Math.max(k.d+14,k.P.dm+13))}
        Object.assign(f,this.rp(f.q),{st:'up',ph:'go',fast:!slow,t:this.r(.2,1),stops:!slow||this.jam<0?0:this.jam>0?(mid?1:2):this.rnd()<(mid?.4:.75)?1:0});this.F=f}
      const b=k.b||this.car(0);b.q=qd(k.b?k.db:k.d-6);Object.assign(b,this.rp(b.q),{st:'up'});this.tail=b}
    this.K=this.span(mid);this.sd=this.rnd()<.5?1:2;let p=Math.max(30,(this.K+(this.picks.has(this.floor)||this.hopF?GAP:0))*BAY+4);while(p>-24){const c=this.car(0,{join:p<16});c.p=p-c.L/2;p=c.p-c.L/2-c.gapWant-.2;this.A.unshift(c)}
    {const c=this.A.findLast(c=>c.p+c.L/2>KEEP&&c.p-c.L/2<2.6);if(c){const s=c.p+c.L/2-KEEP+.1;for(const o of this.A)if(o.p<=c.p)o.p-=s}} // 처음부터 앞을 막고 선 차는 없다
    this.wa={go:true,t:1.4,v:this.D.flow*(mid?1.3:1)*(1-.28*this.jam)};this.wb={go:true,t:1.8,v:this.wa.v};
    this.ops=[];
    this.mouth=!this.cone&&!this.picks.has(this.floor); // 고르지 않는 층은 오르막 바로 앞에서 꼭 한 대가 끼어든다
    const K2=this.K+(this.picks.has(this.floor)||this.hopF?GAP:0);
    this.bays=new Set([0]);for(let k=2;k<=K2;k++)if(this.rnd()<this.D.dens+.2*this.jam+this.hour.dens||k===Math.min(3,K2)||k===this.K&&this.mouth){const c=this.car(0,{});Object.assign(c,pose(.03,k*BAY),{q:.03,op:k*BAY,st:'wait',cue:0,sig:this.rnd()<c.T.blink});c.fake=c.type!=='ram'&&c.type!=='yield'&&!(k===this.K&&this.mouth)&&this.rnd()<.14;if(k===this.K&&this.mouth){c.mouth=1;c.sig=true;if(c.type==='yield'||c.type==='novice'){c.type='sneak';c.T=TYPES.sneak}}if(c.fake)c.sig=true;this.ops.push(c);this.bays.add(k)}
    this.setInfo();this.flow(this.A,this.info,0);this.on('floor',this.floor);this.say(up?this.F&&!this.F.fast?'ramp':'ramp0':'join');
  }
  wave(w,dt){w.t-=dt;if(w.t<=0){w.go=!w.go;const j=this.jam;w.t=w.go?this.r(1.5,2.9)*(j>0?.75:j<0?1.35:1):this.r(.4,.95)*(j>0?(this.mid?2:2.9):j<0?.35:1);w.v=this.D.flow*(this.mid?1.3:1)*this.r(.85,1.3)*(j>0?.66:j<0?1.28:1)}return w.go?w.v:0}
  drive(c,limit,vt,dt,vmax=5.8){ // 앞의 limit 지점을 넘지 않게 따라간다
    const gap=limit-(c.p+c.L/2),want=Math.min(vt,vmax,Math.max(0,(gap-c.gapWant)*1.9));
    if(limit<1e8&&want>.35&&c.v<.05){c.lagT+=dt;if(c.lagT<c.T.lag*c.jit){c.brake=true;c.moved=0;return}}else c.lagT=0;
    const a=want>c.v?Math.min(3.4*dt,want-c.v):Math.max(-7.5*dt,want-c.v);c.brake=a<-.004||want<.15;c.v=Math.max(0,c.v+a);
    let d=c.v*dt;if(gap-d<.25)d=Math.max(0,Math.min(d,gap-.25));c.p+=d;c.moved=d;
  }
  queue(Q,w,dt){const ex=this.mode==='exitRun',G=this.gp;if(!ex)this.flow(Q,this.info,dt);for(let i=Q.length-1;i>=0;i--){const c=Q[i],n=ex?Q[i+1]:this.ahead(Q[i+1]);if(c.side)continue;if(G!==null&&!c.paid&&c.p+c.L/2<G+.2){const u=G-.6+c.gapWant,m=n?n.p-n.L/2:1e9;if(u<m){this.drive(c,u,Math.max(w,3),dt,5.8);continue}}if(c.halt>0){c.halt-=dt;c.v=Math.max(0,c.v-6*dt);c.moved=c.v*dt;c.p+=c.moved;c.brake=true;if(c.halt<=0){if(c.noslip)c.noslip=false;else{c.slip=.7;this.on('roll',c);this.say('slide')}}continue}if(c.slip>0){c.slip-=dt;if(c.p-c.L/2-this.me.front>.24)c.p-=.85*dt;c.v=c.moved=0;c.brake=true;continue}const m=this.mode==='cruise'&&this.ops.find(o=>o.mouth&&o.st!=='done');const sl=ex&&Q===this.B?this.sideLim(c):1e9;this.drive(c,Math.min(n?n.p-n.L/2:1e9,sl),n||sl<1e8?9:w,dt,m&&c.p>m.op-9?3:5.8)}}
  crash(c,why){if(this.over)return;this.over={ok:false,why,car:c};this.on('crash',c)}
  hurt(n){this.pat=clamp(this.pat-n*HARD.hurt,0,100)}
  // 지금 속도에서 알아채고(0.45초) 멈출 때까지 가는 거리
  need(v=this.me.v){v=Math.max(0,v);return v*.45+v*v/(17*this.grip)}
  // 앞차에 다가가는 속도의 한계: 2.3m 앞에서 떼도 설 수 있을 만큼만 붙는다. 그 뒤로도 누르고 있으면 박는다
  safeV(g){const k=17*this.grip,x=Math.max(2.3,g)-.25;return(-.45+Math.sqrt(.2025+4*x/k))*k/2}
  // 닿으면 바로 끝난다. 이미 발을 떼고 거의 멈춘 상태(시속 2km쯤)면 닿기 직전에 선 것으로 본다
  hit(c,why){if(this.hold||this.me.v>.6){this.crash(c,why);return true}this.me.v=0;return false}
  step(dt,hold){
    if(this.over)return;
    const me=this.me;this.t+=dt;this.sec=(this.sec||0)+dt;const h=slotAt(this.clock);if(h!==this.hour){this.hour=h;this.on('slot',h);this.say('to_'+h.k)}this.kt-=dt;this.soft-=dt;if(this.pat<30)this.adj(-.02*dt);this.rel=hold?0:this.rel+dt;
    this.sick=Math.max(0,(this.sick||0)-SICK.ease*dt);if(hold&&!this.hold){this.sick=Math.min(this.sick+1,SICK.free+2);if(this.sick>SICK.free&&this.me.v>.3){this.hurt(SICK.hurt);this.stat.sick=(this.stat.sick||0)+1;this.on('sick');this.say('sick')}}this.hold=hold;this.hurt(HARD.drain*HARD.by[this.start]*(this.mode==='exitRun'?OUT.drain:1)*this.D.drain*(this.jam>0?.7:1)*dt*(this.link&&(this.climb?this.mode==='join'&&this.me.q<-.4:this.me.p<0)?0:1));
    if(this.mode!=='exitRun')this.prune();
    const wa=this.wave(this.wa,dt),wb=this.wave(this.wb,dt),was=this.touch;
    if(this.crossing||this.mode==='exitRun')this.grade();
    this[this.mode](dt,hold,wa,wb);if(this.mode==='cruise'&&!this.A.length)this.A.push(this.farCar()); // 앞차가 모두 출구로 빠져도 줄은 비지 않게
   
    const k=this.link;if(k&&!k.swapped&&!this.over){this.flow(k.A,k.old,dt,k.x);for(let i=k.A.length-1;i>=0;i--){const c=k.A[i];if(!c.on||c.side)continue;const n=k.A[i+1]; // 꺾지 않고 더 가는 차들
        c.v=Math.min(4.5,c.v+3*dt);const d=Math.max(0,Math.min(c.v*dt,n?n.p-n.L/2-c.p-c.L/2-.3:9));c.v=Math.min(c.v,d/dt);c.p+=d;c.moved=d;
        if(this.linkD<3.5&&c.p-c.L/2<k.o+this.linkD+ME.L/2&&c.p>k.o+this.linkD&&this.hit(c,'rear'))return}if(this.linkD>k.P.sw){k.swapped=true;for(const o of[...k.m])if(o.q>.25&&this.back&&![this.back,...this.C].some(f=>Math.abs(f.p-(o.op+4.2+PE-k.P.L-k.o))<(f.L+o.L)/2+.4))this.fall(o,PE-k.P.L-k.o);k.m=[];this.low=[];this.fill(PE-k.P.L+k.P.dm-6);this.on('swap');if(this.crossing)this.say('land')}}
    if(this.touch===was)this.touch=Math.max(0,this.touch-dt*1.5);
    if(this.back&&this.mode!=='join'){this.follow(dt);const b=this.back;
      this.still=me.v<.15?this.still+dt:0;const L=this.A[0],room=L?L.p-L.L/2-me.front:9;
      if((this.mode==='cruise'||this.mode==='exitRun')&&this.still>1.6&&room>4&&!this.busy()){this.still=0;b.honk=.7;this.hurt(3);this.on('honk',b);this.say('back')}}
    if(this.pat<=0&&!this.over){this.over={ok:false,why:'fight'};this.on('fight')}
  }
  // 내 뒤로 이어지는 줄. 못 끼어든 차는 내가 지나간 뒤 이 줄로 들어오고, 그 뒤의 차들은 서서 기다려 준다
  joinable(o){return!!o.go||o.q>.2||[this.back,...this.C].filter(c=>c&&this.me.p-c.p<26&&this.world(c)).length+this.pend<BACK.max}
  get pend(){return[...this.ops,...(this.link?.m||[])].filter(c=>c.go).length}
  mergers(){const k=this.link,M=[];if(this.mode==='cruise')for(const o of this.ops)if(o.st==='done'&&(o.go||this.joinable(o))){o.go=1;M.push([o,0])}
    if(k?.m?.length&&!k.swapped)for(const o of k.m)M.push([o,PE-k.P.L-k.o]);return M.sort((a,b)=>b[0].q-a[0].q)}
  follow(dt){const me=this.me,M=this.mergers(),row=()=>[this.back,...[...this.C].reverse()],out=(o,q,sh)=>{const e=extent(pose(q,o.op),o.L,o.W);return e&&{a:e.a+sh,b:e.b+sh}};
    const lane=new Set();for(const[o,sh]of M){o.moved=0;o.brake=true;o.blink=o.sig!==false||o.q>.15?1:0;const a=this.sweep(o)+sh-.3,hi=o.op+4.4+o.L/2+sh;
      if(o.q<=.2&&!o.in){if(row().some(f=>f.p-f.L/2<hi&&f.p+f.L/2+f.v*f.v/14>a))continue} // 이미 옆을 지나는 차가 있으면 다음 차례를 기다린다
      const ld=lane.has(o.op)?M.find(m=>m[0].op===o.op&&m[0]!==o&&m[0].q>o.q):null;if(!ld)o.in=1;lane.add(o.op);
      const nq=Math.min(ld?ld[0].q-6/ARC:1,o.q+.5*dt);if(nq<=o.q)continue;const n=pose(nq,o.op),e=out(o,nq,sh),w={...n,p:n.p+sh,L:o.L+.2,W:o.W};
      if(e&&e.b>me.p-ME.L/2-.6&&e.a<me.front||row().some(f=>touch({...w},{lat:f.lat||0,p:f.p,yaw:0,L:f.L,W:f.W})&&!touch({...pose(o.q,o.op),p:o.p+sh,L:o.L+.2,W:o.W},{lat:f.lat||0,p:f.p,yaw:0,L:f.L,W:f.W})))continue;
      o.moved=(nq-o.q)*ARC;o.brake=false;o.q=nq;o.steer=-.45*(1-nq);Object.assign(o,n);if(nq>=1)this.fall(o,sh)}
    const S=M.filter(m=>m[0].in&&m[0].q<1).map(([o,sh])=>[o.p+sh,this.sweep(o)+sh-.3]);
    // 출구 바로 옆 칸에서 반쯤 나온 차는 내 길로 오지 않고 하던 대로 앞으로 마저 나간다
    const K=this.link;if(K?.by&&!K.swapped)for(const o of[...K.by]){const sh=PE-K.P.L-K.o,nq=Math.min(1,o.q+.6*dt),n=pose(nq,o.op);S.push([o.op+4+sh,this.sweep(o)+sh-.3]);o.moved=0;
      if(o.q<1){const w={...n,L:o.L+.3,W:o.W};if((this.linkD-ME.L/2>4||!touch({...w,p:w.p+sh},{lat:0,p:me.p,yaw:0,L:ME.L,W:ME.W}))&&!K.A.some(c=>!c.side&&touch(w,{lat:c.lat||0,p:c.p,yaw:c.yaw||0,L:c.L,W:c.W}))){o.moved=(nq-o.q)*ARC;o.q=nq;o.brake=false;Object.assign(o,n)}}
      else{Object.assign(o,{lat:0,yaw:0,steer:0,blink:0,on:1,v:2,side:0});K.A.unshift(o);K.A.sort((a,b)=>a.p-b.p);K.by=K.by.filter(c=>c!==o);K.out=o}}
    if(K?.out&&!K.swapped&&K.out.p-K.out.L/2<K.o+7){const sh=PE-K.P.L-K.o;S.push([K.out.p+sh,K.out.p-K.out.L/2+sh-.4])}
    let lo=(this.back.off??0)<0;let lim=Math.min(me.p-ME.L/2,this.duel?.ph==='pass'?this.duel.a.p-this.duel.a.L/2:1e9);const G=this.gp;
    row().forEach((c,i)=>{let l=lim;c.gapWant=Math.min(c.gapWant,.9);c.off??=(lo=!lo)?-.5:0; // 바짝 붙고, 앞이 보이게 번갈아 왼쪽으로 조금 비켜 선다(오른쪽은 칸에서 고개 내민 차가 있다)
      for(const[p,a]of S)if(c.p<p)l=Math.min(l,a);if(G!==null&&!c.paid&&c.p+c.L/2<G+.2)l=Math.min(l,G-.6+c.gapWant);
      this.drive(c,l,9,dt,l-c.p-c.L/2>3?7.6:5.8);if(this.wide)this.lane(c,this.la+c.off*.7);else{const x=i?c.off:me.lat*.4+c.off*.5,m=(c.moved||0)*.16;c.lat=(c.lat||0)+clamp(x-(c.lat||0),-m,m)}lim=c.p-c.L/2});
    while(this.C.length>BACK.max-1&&(me.p-this.C[0].p>40||!this.world(this.C[0])))this.C.shift()}
  // 뒷줄에 자리를 잡는다
  fall(o,sh){const i=this.ops.indexOf(o),k=this.link;if(i>=0)this.ops.splice(i,1);if(k?.m){k.m=k.m.filter(c=>c!==o);if(this.low)this.low=this.low.filter(c=>c!==o)}
    Object.assign(o,{p:o.op+4.2+sh,lat:0,yaw:0,steer:0,blink:0,st:'queue',v:1.5,low:0,side:0,go:0,in:0,q:1});this.C.push(o,this.back);this.C.sort((a,b)=>a.p-b.p);this.back=this.C.pop()}
  // 보이지 않는 먼 뒤쪽에 차를 채운다. 최소한 이만큼은 따라온다
  fill(p){while(1+this.C.length<BACK.min){const t=this.C[0]||this.back,c=this.car(0);c.p=Math.min(p,t.p-t.L/2-c.L/2-c.gapWant-.6);c.v=5.5;c.paid=!this.info.gs;this.C.unshift(c)}}
  nose(L,rear){const me=this.me;if(me.front<rear-.02)return false;if(this.hit(L,'rear'))return true;
    me.p=rear-.06-ME.L/2;me.front=me.p+ME.L/2;return false}
  busy(){return this.ev?.q>.15||this.ops.some(c=>c.st==='in'&&c.op>this.me.p)}
  move(dt,hold){const me=this.me;const g=this.grip;me.v=hold?Math.min(Math.max(me.v-3*dt,2.8+2.8*g),me.v+(me.v<1?4.2:3.1)*(.5+.5*g)*dt):Math.max(0,me.v-8.5*g*dt);me.p+=me.v*dt;me.front=me.p+ME.L/2}
  // --- 합류 ---
  slot(){const e=this.me.q<0?null:extent(this.me,ME.L,ME.W),pv=e?(e.a+e.b)/2:0;let r=null,f=null;for(const c of this.A){if(c.p+c.L/2<=pv+.4)r=c;else{f=c;break}}return{r,f,e}}
  open(){if(this.F)return{ok:false,fg:0,rg:0,r:null,f:null,e:null};const {r,f,e}=this.slot(),fg=f?f.p-f.L/2-1.0:9,rg=r?-1.0-(r.p+r.L/2):9;return{ok:fg>.25&&!r?.blocked&&(!!e&&r?.yes===true&&r.v<.4||rg>(r&&r.id===this.kind?.02:r&&r.v>.4?.9:.25)),fg,rg,r,f,e}}
  // 지금 나가면 부딪히는, 앞을 지나가는 중인 차
  get passing(){return this.mode==='join'&&!this.F&&this.me.q<.2?this.A.find(c=>{const u=c.p+c.L/2;return!c.side&&c.p-c.L/2<1.2&&u+c.v*c.v/14>-.55&&u>-2.5}):null}
  // 램프에서 내 앞에 있는 차: 오르다 멈추고, 다시 출발할 때 살짝 뒤로 밀리고, 먼저 합류한다
  lead(dt){
    const F=this.F,me=this.me,half=(F.L+ME.L)/2;F.moved=0;F.brake=false;F.t-=dt;
    const put=q=>{F.moved=(q-F.q)*ARC;F.q=q;Object.assign(F,this.rp(q))},k=this.climb?this.link:null,slope=!k||F.q*ARC+k.P.L+JQ>k.P.dm+7;if(F.ph==='go'&&!slope)F.t+=dt;
    if(F.st==='up'){
      if(F.ph==='go'){F.v=Math.min(F.fast?9:this.mid?8:slope?4.6:6,F.v+(this.mid?4.6:2.6)*dt);if(F.t<=0&&F.stops>0&&F.q<-.45){F.ph='halt';F.stops--;F.t=this.r(.7,1.2)}}
      else if(F.ph==='halt'){F.v=Math.max(0,F.v-7*dt);F.brake=true;if(F.t<=0){F.ph='roll';F.t=.5;this.on('roll',F);this.say('roll')}}
      else{F.v=(F.q-me.q)*ARC-half>.2?-.95:0;if(F.t<=0){F.ph='go';F.t=F.stops>0?this.r(.5,.9):9;F.v=0}}
      const q=F.q+F.v*dt/ARC;if(q>=Q0){put(Q0);F.st='line';F.v=0;F.t=this.r(.2,.5)}else put(q);
    }else if(F.st==='line'){F.brake=true;F.blink=F.T.blink>.4?1:0;if(F.t<=0)F.st='turn'}
    else{const q=Math.min(1,F.q+3.7*dt/ARC),n=extent(pose(q,0),F.L,F.W);F.steer=-.45*(1-F.q);
      if(!n||this.A.every(c=>c.p-c.L/2>n.b+.3||c.p+c.L/2<n.a-.15))put(q);else F.brake=true;
      if(F.q>=1){Object.assign(F,{lat:0,yaw:0,steer:0,blink:0,st:'queue',v:1.6});let i=this.A.findIndex(c=>c.p>F.p);if(i<0)i=this.A.length;this.A.splice(i,0,F);this.F=null;return}}
    {const g=(F.q-me.q)*ARC-half;if(g<.04&&me.v-F.v>0){if(this.hit(F,'rear'))return;me.q=F.q-(half+.08)/ARC}}
  }
  join(dt,hold,wa){
    const me=this.me,A=this.A;if(this.F){this.lead(dt);if(this.over)return}const {r,f,e}=this.slot(),F=this.F;if(me.q>Q0-.02)this.jt+=dt;
    if(this.tail){const b=this.tail,g=(me.q-b.q)*ARC-(b.L+ME.L)/2;b.v=clamp((g-.9)*1.8,0,6);b.moved=b.v*dt;b.brake=b.v<.2;b.q+=b.moved/ARC;Object.assign(b,this.rp(b.q));
      this.still=me.v<.1&&me.q<-.3&&this.gap()>4?this.still+dt:0;if(this.still>1.8){this.still=0;b.honk=.7;this.hurt(3);this.on('honk',b);this.say('back')}}
    this.flow(A,this.info,dt);
    // 차로 앞에서 꾹 누르고 있으면: 길을 막은 앞차는 앞으로 당겨 주고, 설 수 있는 다음 차는 내 앞에서 멈칫한다
    const push=!F&&me.q>(hold?-.35:.04),fi=push&&f?A.indexOf(f):99;if(push)wa=Math.max(wa,5.5);
    for(let i=A.length-1;i>=0;i--){const c=A[i],n=this.ahead(A[i+1]);if(c.side)continue;let lim=n?n.p-n.L/2:1e9;
      if(F&&F.q>-.5){const at=-1.15;if(c.p+c.L/2<=at+.12)lim=Math.min(lim,at+c.gapWant)}
      // 오래 기다렸으면 다음 차가 멈춰서 확실히 양보한다
      if(!this.kind&&this.jt>this.D.pity*(this.mid?.4:1)&&!e&&!F&&c===r&&c.p+c.L/2<-1.7-c.v*c.v/12){this.kind=c.id;c.honk=.9;c.yes=true;c.blocked=false;this.say('kind');this.on('kind',c)}
      if(i>=fi){c.lagT=9;if(n)lim+=Math.max(0,c.gapWant-.6)}
      // 나오는 길목 위에는 서지 않는다: 건너편에 자리가 없으면 그 앞에서 기다린다. 내가 누르고 있으면 다음 차가 멈칫한다
      if(c.id!==this.kind&&!e){const fr=c.p+c.L/2;if(fr<KEEP+.1-c.v*c.v/11&&(push&&c===r||n&&n.p-n.L/2<2.6+c.L+c.gapWant))lim=Math.min(lim,KEEP+c.gapWant)}
      
      if(c===f&&!F&&c.p-c.L/2>10)lim=Math.min(lim,c.p+c.L/2+c.gapWant);
      if(c.id===this.kind){const fr=c.p+c.L/2;if(fr>1.2&&!e)this.kind=0;else lim=Math.min(lim,Math.max(fr,Math.min(-1.5,e?e.a-.5:9))+c.gapWant)}
      else if(c===r){
        if(c.type==='wall'){if(c.lap===undefined)c.lap=this.rnd()<.2;if(c.lap)c.gapWant=3.2;else if(this.jt>this.D.pity*(this.mid?.4:1)&&!e){c.type='sense';c.T=TYPES.sense;c.gapWant=3.2}}
        if(e){c.see=(c.see||0)+dt;c.bt=c.blocked?(c.bt||0)+dt:0;
          if(c.yes===undefined&&c.see>c.T.lag*.5){c.yes=!!c.lap||this.rnd()>=c.T.brave;if(!c.yes){c.honk=.6;this.on('honk',c);this.say(c.type==='wall'?'wall':'push')}}
          if(me.q>.42||c.bt>3.5&&!hold)c.yes=true;c.blocked=c.yes===false;const fr=c.p+c.L/2;let a=e.a;for(let z=me.q;z<Math.min(1,c.yes===false?me.q+this.need()/ARC:.75);z+=.06){const s=extent(pose(z,0),ME.L,ME.W);if(s)a=Math.min(a,s.a)}
          if(c.yes!==false&&fr>e.a-.02){const pv=A[i-1],back=Math.min(.9*dt,fr-e.a+.03,pv?Math.max(0,c.p-c.L/2-pv.p-pv.L/2-.3):9);c.p-=back;c.v=0;lim=Math.min(lim,fr-back)}
          lim=Math.min(lim,c.yes===undefined?fr+c.gapWant:Math.max(fr,Math.min(a-(c.yes?.35:.15),-.25))+c.gapWant)}else c.blocked=false;
      }
      if(i>=fi&&f.p-f.L/2<9.5){ // 앞줄이 다 같이 바짝 당겨 자리를 만든다
        c.v=Math.min(Math.max(c.v,5),c.v+6*dt);const d=Math.max(0,Math.min(c.v*dt,lim===1e9?9:(n?n.p-n.L/2:1e9)-c.p-c.L/2-.35));c.v=Math.min(c.v,d/dt);c.p+=d;c.moved=d;c.brake=d<.002;continue}
      if(push&&c===r&&!e&&c.id!==this.kind){const fr=c.p+c.L/2,z=fr+c.v*c.v/14;if(fr>KEEP-.6&&z<-.55){c.v=Math.max(0,c.v-8*dt);c.moved=c.v*dt;c.p+=c.moved;c.brake=true;c.lagT=0;continue}}
      const u=c.p+c.L/2;this.drive(c,lim,n?9:Math.max(wa,1.4),dt,u>-11&&u<.5?2.6:5.8)}
    while(A[0]&&A[0].p>-17){const c=this.car(0,{join:true});c.p=A[0].p-A[0].L/2-c.gapWant-c.L/2-.3;c.v=A[0].v;A.unshift(c)}
    while(A.length>4&&A[A.length-1].p>70&&A[A.length-1]!==f)A.pop();
    if(!A.some(c=>c.p>4))A.push(this.farCar()) // 앞쪽 줄이 비지 않게
    me.v=hold?Math.min(4.4+clamp(-.5-me.q)*(this.mid?2.6:1.4),me.v+4.2*dt):Math.max(0,me.v-9*this.grip*dt);let q=me.q+me.v*dt/ARC;
    const n=extent(pose(q,0),ME.L,ME.W);
    if(n&&f&&n.b>f.p-f.L/2-.03&&q>me.q){if(this.hit(f,'rear'))return;q=me.q}
    if(n&&r&&r.p+r.L/2>n.a-.02&&q>me.q){
      if(r.blocked&&r.bt>.45&&me.q<.5){if(this.hit(r,r.type==='wall'?'wall':'join'))return;q=me.q}
      else{let lim=n.a-.04;for(let i=A.indexOf(r);i>=0;i--){const c=A[i];if(c.p+c.L/2<=lim)break;c.p=lim-c.L/2;c.v=0;lim=c.p-c.L/2-.25}} // 비켜 주는 차는 내가 들어가는 만큼 물러난다
    }
    me.q=q;Object.assign(me,this.rp(q));me.front=me.p+ME.L/2*Math.cos(me.yaw);
    if(q>=1){this.stat.join++;this.adj(this.jt<8?.07:-.04);this.soft=.9;if(r?.type==='wall'){this.stat.wall++;this.on('wall')}this.pat=clamp(this.pat+7,0,100);
      me.lat=0;me.yaw=0;me.y=me.pit=0;me.front=me.p+ME.L/2;if(this.tail){Object.assign(this.tail,{v:0,moved:0,brake:true});this.ex.push(this.tail)}this.tail=null;const i=A.indexOf(r);this.C=A.slice(0,Math.max(0,i));this.back=r||this.car(me.p-44);this.A=A.slice(i+1);this.fill(me.p-46);if(!this.A.length)this.A.push(this.farCar());this.mode='cruise';this.touch=0;this.turnAsk=0;this.on('joined');if(this.jam)this.say((this.jam>0?'jam':'free')+(this.route?'':'0'))}
  }
  // --- 1차선 주행: 옆 통로에서 차들이 머리를 들이민다 ---
  cruise(dt,hold,wa){
    const me=this.me;this.queue(this.A,wa,dt);
    const L=this.A[0],d=this.cone&&!this.sceneSeen&&!this.crossing&&this.ops.find(c=>c.op===3*BAY);
    if(d&&L.p+L.L/2>d.op-4.6&&L.p+L.L/2<d.op-1.4&&!this.busy())return this.toDuel(d);
    const rear=L.p-L.L/2;if(this.link&&!this.link.swapped)this.swing(dt,hold);else this.drift(dt,hold);
    if(this.over||this.nose(L,rear))return;
    {const G=this.gp;if(G!==null){this.toll(this.A,this.bar,dt,G,me);
      if(this.barred&&me.front>G-.04){if(me.v>.6||hold){this.crash({p:G+.1,L:.1,W:3,v:0,lat:0,yaw:0,T:{n:'차단기'},type:'bar'},'gate');return}me.v=0;me.p=G-.06-ME.L/2;me.front=G-.06}}}
    for(const c of[...this.ops])if(this.side(c,dt,rear))return;
    if(this.canPick&&!this.asked){this.asked=1;this.on('fork',this.home);this.say('fork')}
    if(this.crossing){if(me.p>this.goal)this.take(this.info.only);return}
    if(this.turnSide&&!this.turnAsk){this.turnAsk=1;this.on('turn',2)}
    if(!this.passed){ // 왼쪽 1번 출구: 차 머리를 왼쪽으로 충분히 돌려 차로를 벗어나면 그쪽 길이다
      if(me.p>this.info.FB-HALL.stop&&me.lat<-1.3)return this.veer(1);
      if(me.front>this.info.FB+HALL.wall-.2){if(me.lat<-.8)return this.bump(me.lat,-1);this.passed=true;this.zone=0;this.on('passed');this.say(this.home===1?'missed':'further')}}
    else if(me.p>this.goal)this.veer(2);
  }
  // 꺾은 자세 그대로 통로 쪽 좌표로 옮긴다
  veer(x){const me=this.me,F=this.fp(this.info,x),P=PATH[this.info.kinds[x]][x],o=F-HALL.stop;let[d,off]=near(P,me.lat,me.p-F,me.p-o);const yaw=me.yaw-P.at(d).a;
    for(const c of this.A)if(c.side===x)d=Math.min(d,Math.max(me.p-o-.3,c.p-c.L/2-.08-ME.L/2-o));me.p=o+d;this.take(x);Object.assign(this.me,{lat:off,yaw,free:1})}
  // x번 출구 길로 들어간다. 지금 줄의 번호와 다르면 연결 통로로 건너간다
  take(x){
    this.ex.push(...this.ops);this.ops=[];this.ev=null;for(const c of this.ex)c.moved=0;const picked=this.picks.has(this.floor)&&!this.crossing;
    if(this.crossing){this.crossing=0;this.stat.pass=(this.stat.pass||0)+1;this.pat=clamp(this.pat+6,0,100);this.goUp(x);return}
    this.pat=clamp(this.pat+(this.floor<=3?12:8),0,100);const hop=this.hop;this.hop=0;
    if(hop){this.stat.hop=1;this.say('hop')}
    if(picked&&this.floor>3&&x!==this.home)this.say('wrong');this.goUp(x,!hop&&!picked);
  }
  // 한 번에 한 대만 나온다. 둘이 같이 나오면 먼저 들어온 차가 다음 차를 뚫고 가게 된다
  lone(c){return!this.ops.some(o=>o!==c&&o.st==='in')}
  // 나오는 차 c가 자세 n으로 가도 줄에 선 차(from보다 앞)를 파고들지 않는지
  fits(n,c,from=-1e9){return!this.A.some(o=>!o.side&&o.p>from&&Math.abs(o.p-n.p)<8&&touch({lat:o.lat||0,p:o.p,yaw:o.yaw||0,L:o.L+.3,W:o.W+.1},{...n,L:c.L,W:c.W}))}
  // 그냥 밀고 들어올 때 차지하는 곳의 맨 뒤쪽(내 차가 이 앞에 서면 닿지 않는다)
  sweep(c){if(c.sw===undefined){c.sw=1e9;for(let q=.1;q<=1;q+=.05){const e=extent(pose(q,c.op),c.L,c.W);if(e)c.sw=Math.min(c.sw,e.a)}}return c.sw}
  side(c,dt,rear){
    const me=this.me,T=c.T;if(c.st==='done')return;
    const near=c.op-1.05-me.front,room=rear-(c.op+1.25);
    if((c.st!=='in'&&c.st!=='back'||c.st==='back'&&!extent(c,c.L,c.W))&&me.front>c.op+.9){ // 못 들어오고 지나쳤다
      c.st='done';c.blink=0;if(c.cue>.12){this.stat.block++;this.adj(.04);this.pat=clamp(this.pat+4,0,100);this.on('block',c);this.say('block')}return}
    c.brake=true;c.moved=0;
    const place=q=>{const o=pose(q,c.op);c.moved=(q-c.q)*ARC;c.q=q;c.lat=o.lat;c.p=o.p;c.yaw=o.yaw};
    if(c.st==='line'){if(!this.ops.some(o=>o!==c&&(o.st==='wait'||o.st==='in'||o.st==='back'))){const nq=Math.min(.03,c.q+.55*dt);place(nq);c.brake=false;if(nq>=.03)c.st='wait'}return}
    // 밀고 들어오는 차: 지금 바로 발을 떼면 설 수 있는 거리에서만 튀어나온다. 못 서면 부딪힌다
    if(c.barge&&c.st==='wait'&&room>-3.2&&this.lone(c)){const d=this.sweep(c)-me.front;if(d<6&&d>this.need()+me.v*.25+.3){Object.assign(c,{st:'in',at:0,dec:1,polite:false,bg:1,honk:.6});this.stat.barge=(this.stat.barge||0)+1;this.on('honk',c);this.say('barge')}}
    if(c.st==='in'&&c.bg){const q=Math.min(1,c.q+.62*dt),n=pose(q,c.op),e=extent(n,c.L,c.W);
      if(touch(me,{...n,L:c.L,W:c.W})){this.crash(c,'barge');return true}
      if((!e||e.b<rear-.3)&&this.fits(n,c)){place(q);c.brake=false}c.steer=-.45*(1-c.q);
      if(c.q>=1){Object.assign(c,{lat:0,yaw:0,steer:0,blink:0,st:'queue',v:1.5});this.ops.splice(this.ops.indexOf(c),1);this.A.unshift(c);this.touch=0;this.stat.dodge=(this.stat.dodge||0)+1;this.pat=clamp(this.pat+4,0,100);this.say('dodge');return true}return}
    if(c.st==='wait'){
      if(near<14)c.blink=c.sig?1:0;
      const polite=c.type==='yield'&&me.v<.1&&this.rel>.7&&near>.6,ok=c.mouth?room>-3.2&&near>-.6:room>0&&near>this.need()+.5&&(c.type==='yield'?polite:near>T.near*c.jit);
      c.cue=ok?c.cue+dt:Math.max(0,c.cue-dt*.6);const u=clamp(c.cue/(c.mouth?Math.min(.55,this.D.cue):this.D.cue));c.steer=-.45*u;place(Math.max(c.q,c.q+((.03+.09*u)-c.q)*Math.min(1,dt*6)));
      if(u>=1&&!c.fake&&near>this.need()+(c.mouth?.35:.5)&&room>0&&this.lone(c)){c.st='in';c.at=0;c.dec=0;c.polite=this.rel>.7;c.blink=c.sig?1:0}
    }else if(c.st==='in'){
      c.at+=dt;const slow=c.type==='novice'&&Math.sin(c.at*5)>.3?.3:1,nq=Math.min(1,c.q+T.rate*slow*dt),n=extent(pose(nq,c.op),c.L,c.W);c.steer=-.45*(1-c.q);
      const e0=extent(c,c.L,c.W),mine=!n||n.a>me.front+.2||(e0&&n.a>=e0.a-.002),fit=this.fits(pose(nq,c.op),c),free=mine&&fit&&(!n||n.b<rear-.3);if(free){place(nq);c.brake=false;c.jam=0}else if((c.jam=(c.jam||0)+dt)>.7){ // 서로 막혔다: 덜 들어왔으면 물러나고, 많이 들어왔으면 내가 살짝 물러나며 보내 준다
        if(!e0)c.st='back';else if(!mine&&fit&&!this.hold&&n.b<rear-.3){place(nq);c.brake=false;me.v=0;me.p=Math.min(me.p,n.a-.05-ME.L/2);me.front=me.p+ME.L/2;me.nudge=1}}
      const e=extent(c,c.L,c.W);
      if(c.q<.48&&!c.dec&&near<1.1+me.v*.45&&c.at>T.lag*.4){c.dec=this.rnd()<T.brave||e?1:2;c.honk=.5;this.on('honk',c);if(c.dec===2)c.st='back';else this.say('push')}
      if(e&&me.front>e.a-.10&&me.p<c.op&&me.v>.05){if(this.hit(c,'side'))return true;me.p=Math.min(me.p,e.a-.11-ME.L/2);me.front=me.p+ME.L/2}
      if(c.q>=1){c.lat=0;c.yaw=0;c.steer=0;c.blink=0;c.st='queue';c.v=1.5;this.ops.splice(this.ops.indexOf(c),1);this.A.unshift(c);this.touch=0;
        if(c.polite&&c.type!=='ram'){this.stat.yield++;this.pat=clamp(this.pat+5,0,100);c.thanks=1.8;this.say('yield');this.on('yield',c)}else{this.stat.cut++;this.hurt(12);this.adj(-.08);this.say('cut');this.on('cut',c)}
        return true}
    }else if(c.st==='back'){
      // 양보하기로 한 차는 나온 자리에 그대로 선다. 내가 서서 기다려 주면 마저 들어온다
      if(me.v<.1&&this.rel>.7&&room>0&&this.lone(c)){c.st='in';c.dec=1;c.jam=0;c.polite=true}const e=extent(c,c.L,c.W);if(e&&me.front>e.a-.02&&me.p<c.op){if(this.hit(c,'side'))return true;me.p=Math.min(me.p,e.a-.04-ME.L/2);me.front=me.p+ME.L/2}
    }
  }
  // --- 특별 장면: 강 대 강 ---
  toDuel(b){
    this.stat.duelSeen=1;this.sceneSeen=1;this.mode='duelRun';const a=this.A[0];a.type='wall';a.T=TYPES.wall;this.ram(b);b.sig=true;b.blink=1;b.st='duel';b.fake=false;
    this.duel={a,b,op:b.op,t:0,ph:'jostle',hop:this.hopF};this.on('duel');this.say('duel');
  }
  // 앞차가 막혔을 때: 앞질러 갈지(pass) 기다릴지(wait) 직접 고른다. 안 고르면 기다린다
  decide(w,line='wait'){
    const d=this.duel;if(d?.ph!=='lock'||d.t<.25)return false;d.t=0;d.ph=w==='pass'?'pass':'done';
    if(w==='pass'){this.hop=d.hop?1:0;const x=this.rnd();d.fate=this.fate||(x<RISK.pop?'pop':x<RISK.pop+RISK.alone?'alone':'ok');this.say('pass')}else{d.win=false;this.say(line)}return true;
  }
  duelRun(dt,hold,wa){
    const d=this.duel,{a,b}=d,me=this.me,put=q=>{b.moved=(q-b.q)*ARC;b.q=q;Object.assign(b,pose(q,d.op))};d.t+=dt;
    if(d.al)return this.alone(dt,hold,wa);
    this.queue(this.A.slice(1),Math.max(wa,2)+1,dt);const nx=this.A[1];{let q=d.op+3;for(const c of this.A.slice(1)){if(c.side)break;const w=q+c.L/2;if(c.p<w){const m=Math.min(w-c.p,3.5*dt);c.p+=m;c.moved+=m}q=c.p+c.L/2+.3}} // 앞차들은 줄째로 함께 비켜난다
    const stop=d.op-1.35-a.L/2;a.brake=true;b.brake=true;a.moved=0;
    if(d.ph==='jostle'){const x=a.p+(stop-a.p)*Math.min(1,dt*3.2);a.moved=x-a.p;a.p=x;{const q=.05+.31*ease(clamp(d.t/1.5)),e=extent(pose(q,d.op),b.L,b.W);if(e&&nx&&!nx.side&&nx.p-nx.L/2<e.b+.25||!this.fits(pose(Math.max(b.q,q),d.op),b,d.op)){d.t-=dt;b.moved=0}else put(Math.max(b.q,q))}if(d.t>1.6){d.ph='lock';d.t=0;d.n=0;this.on('lock');this.say(d.hop?'gohop':'go')}}
    else if(d.ph==='lock'||d.ph==='pass'){const k=(d.t*2.6)|0;if(k!==d.hk){d.hk=k;const c=k%2?a:b;c.honk=.28;if(d.t<3.4)this.on('honk',c)}
      if(d.ph==='lock'&&d.t>DUEL_T)this.decide('wait','late')}
    else{ // 싸움이 끝났다
      if(d.win){put(Math.max(.03,b.q-.5*dt));if(d.t>1){b.st='done';b.blink=0;this.duel=null;this.mode='cruise';return}}
      else{const nq=Math.min(1,b.q+.5*dt),e=extent(pose(nq,d.op),b.L,b.W);if((!nx||!e||e.b<nx.p-nx.L/2-.3)&&this.fits(pose(nq,d.op),b,d.op))put(nq);if(b.q>=1){Object.assign(b,{lat:0,yaw:0,blink:0,st:'queue',v:1.5});this.ops.splice(this.ops.indexOf(b),1);this.A.splice(1,0,b);this.duel=null;this.mode='cruise';return}}
    }
    const rear=a.p-a.L/2;
    if(d.ph==='pass'){
      if(d.x0===undefined){d.x0=me.p;d.x1=d.op+2.6+ME.L/2;d.off=Math.max(0,2.4-(rear-me.front))}
      if(d.fate==='alone'&&me.front>d.op-4&&me.lat<-2.6&&Math.abs(me.yaw)<.06){this.startAlone(d);return}
      this.steerPass(dt,hold);if(d.fate==='pop'&&(d.pop||me.front>d.op-4.6)){this.popOut(dt);if(this.over)return}
      {let q=d.x1+5+ME.L/2+1.8;for(const c of this.A.slice(1)){const w=q+c.L/2;if(c.p<w)c.p+=Math.min(w-c.p,6.5*dt);q=Math.max(q,c.p+c.L/2+1)}}
      if(me.p>d.x1+5&&(Math.abs(me.lat)<.02&&Math.abs(me.yaw)<.03||me.p>d.x1+10)){me.lat=0;me.yaw=0;if(d.pop){this.stat.pop=1;this.pat=clamp(this.pat+8,0,100);this.say('popped')}else{this.stat.duel=1;this.adj(.08);this.pat=clamp(this.pat+22,0,100);this.say('won')}this.on('won');if(this.back&&this.back!==a)this.C.push(this.back);this.back=a;a.p=Math.min(a.p,me.p-ME.L/2-a.L/2-.8);if(!d.pop){b.st='done';b.blink=0}this.A.shift();
        this.duel=null;this.mode='cruise'}
    }else{this.move(dt,hold);
      if(me.front>=rear-.02)this.crash(a,d.ph==='jostle'?'hasty':'rear')}
  }
  steerPass(dt,hold){const d=this.duel,me=this.me;this.move(dt,hold);
    const u=me.p-d.x0+d.off,up=ease(clamp((u+.2)/3.8)),dn=ease(clamp((me.p-d.x1)/5)),k0=-2.72*up*(1-dn),lm=(me.v*.85+.25)*dt,k=me.lat+clamp(k0-me.lat,-lm,lm),s=clamp((k-me.lat)/Math.max(.004,me.v*dt),-.9,.9);
    me.lat=k;me.yaw+=((me.v>.05?-s*.6:0)-me.yaw)*Math.min(1,me.v>.05?dt*6:0)}
  // 앞지르는 지금, 눌러도 되는지
  get clear(){const d=this.duel;return d?.ph==='pass'&&(d.al?!!d.open||!!d.mg:!d.pop||d.pop==='gone')}
  // 위험 1: 버티던 옆 차가 앞으로 확 나와서 내 길을 막는다. 멈추면 잠시 뒤 줄로 들어가며 비켜 준다
  popOut(dt){
    const d=this.duel,b=d.b,me=this.me,track=o=>extent({lat:o.lat-me.lat,p:o.p,yaw:o.yaw},b.L,b.W,.95);if(d.pop==='gone')return;
    if(!d.pop){d.pop='out';d.pt=0;d.s0={lat:b.lat,p:b.p,yaw:b.yaw};b.honk=.8;this.on('pop',b);this.say('pop')}
    d.pt+=dt;let o;
    if(d.pop!=='leave'){const u=ease(clamp(d.pt/.8)),z=d.s0;o={lat:z.lat+(-1.3-z.lat)*u,p:z.p+1.6*u,yaw:z.yaw+(1.13-z.yaw)*u};b.steer=0;if(u>=1)d.pop='hold';
      if(d.pop==='hold'&&d.pt>2.3&&me.v<.1){d.pop='leave';d.pt=0;d.s1={lat:b.lat,p:b.p};b.blink=1;this.say('popgo')}}
    else{const u=clamp(d.pt/1.7),k=7,z=d.s1,u2=u*u,u3=u2*u,B=u3-2*u2+u,C=3*u2-2*u3,D=u3-u2,dB=3*u2-4*u+1,dC=6*u-6*u2,dD=3*u2-2*u,sx=-Math.sin(1.13)*k,sp=Math.cos(1.13)*k;
      o={lat:z.lat*(1-C)+B*sx,p:z.p+C*8+B*sp+D*k+.35*ease(clamp(d.pt/.25))*(1-C),yaw:Math.atan2(-(-z.lat*dC+dB*sx),dC*8+dB*sp+dD*k)}}
    const n=track(o),e=track(b);
    if(n&&d.pop!=='leave'&&me.front>n.a-.05&&!(e&&n.a>=e.a-.002)){if(this.hit(b,'pop'))return;d.pt-=dt;o=b} // 이미 옆에 와 있으면 더 나오지 못한다
    else if(n&&d.pop!=='leave'&&!this.hold&&me.front>n.a-.3&&!(e&&n.a>=e.a-.002)){d.pt-=dt;o=b}
    if(o!==b&&!this.fits(o,b,d.op)&&this.fits(b,b,d.op)){d.pt-=dt;o=b} // 앞줄이 비켜날 때까지 기다린다
    b.moved=Math.hypot(o.lat-b.lat,o.p-b.p);b.brake=b.moved<.002;Object.assign(b,{lat:o.lat,p:o.p,yaw:o.yaw});
    const h=track(b);if(h&&me.p<b.p&&me.front>h.a-.12){if(this.hit(b,'pop'))return;me.p=Math.max(h.a-.13-ME.L/2,me.p-3*dt);me.front=me.p+ME.L/2;me.v=0}
    if(d.pop==='leave'&&d.pt>=1.7){Object.assign(b,{lat:0,yaw:0,blink:0,steer:0,st:'queue',v:3});this.ops.splice(this.ops.indexOf(b),1);this.A.splice(1,0,b);d.pop='gone'}
  }
  // 위험 2: 앞차가 먼저 빠져나가고 뒤차들이 바짝 붙어 버린다. 누가 양보할 때까지 줄 옆에 혼자 남는다
  startAlone(d){
    d.al=1;d.at=0;d.need=this.r(3,5.5);d.b.sig=false;d.b.blink=0;this.hurt(6);const lane=this.ex.filter(c=>!c.side&&c.lat===0&&c.p<d.a.p);this.ex=this.ex.filter(c=>!lane.includes(c));
    lane.push(...this.C);this.C=[];if(this.back)lane.push(this.back);this.back=null;lane.sort((x,y)=>x.p-y.p);this.A.unshift(...lane);for(const c of this.A)if(c.p<=d.a.p){c.gapWant=Math.min(c.gapWant,1);c.lagT=9}d.a.honk=.5;this.on('alone',d.a);this.say('alone');
  }
  alone(dt,hold,wa){
    const d=this.duel,{a,b}=d,me=this.me,A=this.A;d.at+=dt;this.hurt(1.1*dt);
    b.moved=0;if(b.st==='duel'){const q=Math.min(1,b.q+.5*dt),z=extent(pose(q,d.op),b.L,b.W),j=A.indexOf(a)+1,nx=A[j];if((!z||!nx||z.b<nx.p-nx.L/2-.3)&&this.fits(pose(q,d.op),b,d.op)){b.moved=(q-b.q)*ARC;b.q=q;Object.assign(b,pose(q,d.op))} // 옆 차가 먼저 줄로 들어간다
      if(b.q>=1){Object.assign(b,{lat:0,yaw:0,blink:0,steer:0,st:'queue',v:1.5});this.ops.splice(this.ops.indexOf(b),1);A.splice(j,0,b)}}
    const stuck=b.st==='duel';
    while(A[0].p>-14){const c=this.car(0);c.p=Math.min(-18,A[0].p-A[0].L/2-c.gapWant-c.L/2-.3);c.v=5;c.gapWant=Math.min(c.gapWant,1);A.unshift(c)}
    if(!d.let&&d.at>d.need){for(let i=A.length-1;i>=0;i--){const c=A[i];if(!c.side&&c.p+c.L/2<me.p-3-c.v*c.v/12){d.let=c;d.lt=0;c.honk=.6;break}}}
    this.flow(A,this.info,dt);
    for(let i=A.length-1;i>=0;i--){const c=A[i],n=this.ahead(A[i+1]);if(c.side)continue;let lim=n?n.p-n.L/2:1e9;
      if(c===a&&stuck)lim=Math.min(lim,a.p+a.L/2);
      if(c===d.let)lim=Math.min(lim,Math.max(c.p+c.L/2,me.p-2.8)+c.gapWant);
      this.drive(c,lim,n?9:Math.max(wa,2.4),dt);c.lat+=(0-c.lat)*Math.min(1,dt*3)}
    const i=d.let?A.indexOf(d.let):-1,f=i<0?null:this.ahead(A[i+1]),room=f?f.p-f.L/2-me.front:9;
    if(d.let&&!d.mg){const o=room>1.8&&d.let.v<.4;if(o&&!d.open){d.let.honk=.9;this.say('kind');this.on('kind',d.let)}d.open=o;if(d.open&&(d.lt+=dt)>4){d.let=null;d.open=false;d.need=d.at+this.r(1.5,3)}}
    if(d.open&&hold&&!d.mg){d.mg=1;d.x0=-99;d.x1=me.p}
    // 끝까지 밀고 가면 틈이 없어도 줄로 머리를 넣는다. 거기 차가 있으면 박는다
    if(!d.mg&&me.front>29){d.let=A.filter(c=>!c.side&&c.p<me.p).pop()||A[0];d.mg=1;d.x0=-99;d.x1=me.p}
    if(!d.mg)d.x1=1e9;
    this.steerPass(dt,hold);if(d.mg&&me.lat>-1.75)for(const c of A)if(!c.side&&Math.abs(c.p-me.p)<(c.L+ME.L)/2-.05){if(c.p<me.p&&!hold)continue;if(this.hit(c,c.p>me.p?'rear':'join'))return}
    if(d.mg&&me.p>d.x1+5&&(Math.abs(me.lat)<.02&&Math.abs(me.yaw)<.03||me.p>d.x1+10||me.p>this.info.FB-1)){
      me.lat=0;me.yaw=0;this.stat.alone=1;this.pat=clamp(this.pat+8,0,100);this.say('rejoin');this.on('won');this.back=d.let;this.C=A.slice(0,i);this.A=A.slice(i+1);if(b.st==='duel')b.st='done';
      if(!this.A.length)this.A.push(this.farCar());this.duel=null;this.mode='cruise'}
  }
  // 올라가다 지나는 층: 서지 않고 그대로 지나가는 짧은 통로. 오른쪽 벽에 뚫린 층 입구마다 차가 나와서 끼어들려고 한다
  land(x){
    this.enter(x);const k=this.link,z=PE-k.P.L;this.climb=false;this.mid=false;this.luck();this.crossing=x;this.mode='cruise';this.touch=0;this.still=0;this.ev=null;this.duel=null;this.cone=false;this.K=3;
    this.me={p:k.d+z,v:this.me.v,pitch:this.me.pitch,lat:0,yaw:0,front:k.d+z+ME.L/2};this.A=[];if(k.w){k.w.p=k.dw+z;this.A.push(k.w)}for(const[c,d]of k.ws){c.p=d+z;this.A.push(c)}let p=7.4;for(let i=0;i<5;i++){this.A.push(this.car(p));p+=5.6+this.r(.6,2)}this.tow(k,z);
    this.ops=[];this.bays=new Set([2]); // 층 입구는 하나. 두 대가 줄 서 있고, 앞의 차가 들어가면 다음 차가 바로 이어서 나온다
    for(const i of[0,1]){const c=this.car(0,{});if(c.type==='yield'||c.type==='novice'){c.type='sneak';c.T=TYPES.sneak}const q=i?-5.7/ARC:.03;Object.assign(c,pose(q,2*BAY),{q,op:2*BAY,st:i?'line':'wait',cue:0,sig:!i||this.rnd()<c.T.blink,mouth:1,barge:this.rnd()<BARGE});if(c.barge)c.sig=false;this.ops.push(c)}
    this.setInfo();this.flow(this.A,this.info,0);this.hills();
    this.on('land',this.floor);
  }
  goUp(x,through){
    if(!through||this.route||this.floor<=3)this.route=x;if(this.floor>3){this.floor--;this.adj(.05);this.on('ramp',this.floor);this.land(x);return}
    this.enter(x);this.exit=x;this.mid=false;this.sg=x===1?1:-1;this.mode='exitRun';this.floor=0;this.climb=false;this.luck();const k=this.link,z=PE-k.P.L;
    this.me={p:k.d+z,v:this.me.v,pitch:this.me.pitch,lat:0,yaw:0,front:k.d+z+ME.L/2};this.A=[];if(k.w){k.w.p=k.dw+z;this.A.push(k.w)}for(const[c,d]of k.ws){c.p=d+z;this.A.push(c)}this.B=[];this.ev=null;this.la=0;this.mid0=LANE*this.sg/2;this.lanes=0;this.zone=0;this.wheel=0;
    this.sun=0;let p=2;for(let i=0;i<14;i++){this.A.push(this.car(p));const g=this.loose(this.A.at(-1),.25);p+=5.6+Math.max(g,this.r(.6,2))}p=-8.8;for(let i=0;i<16;i++){const c=this.car(p,{lat:LANE*this.sg});this.B.push(c);p+=5.6+Math.max(this.loose(c,.62),this.r(.6,2.4))}
    this.tow(k,z);this.next=.7;this.info={...this.info,fid:++this.fid,floor:0};this.goal=GOAL;this.hills();this.skid=this.sky!=='snow'?[]:this.rnd()<.6?[this.r(1.2,3),this.r(6,8.5)]:[this.r(1.5,6)];if(this.sky==='snow')this.skid.push(this.r(22,38),this.r(46,64));this.on('exit',x);
    if(x!==this.home){this.t+=12;this.hurt(20);this.say('wrong');this.on('wrong')}else this.say('right');
  }
  // 층 사이 오르막: 굽이를 돌면 앞차가 서 있다. 내가 뒤에 다가가야 잠시 뒤 다시 움직인다. 두 번이면 조금 더 가서 또 선다
  hills(){const P=this.link.P,z=PE-P.L,D=P.L-P.dm,u=this.rnd(),n=u<HILL.two&&this.start<7?2:1,at=(a,b)=>P.dm+D*this.r(a,b)+z;
    this.hill=n===2?[at(.46,.56),at(.84,.98)]:n?[at(.62,.88)]:[];this.hillc=null;
    if(n){const c=this.A[0];if(!c||c.p>this.hill[0]+1){const q=this.car(this.hill[0]);q.v=0;this.A.unshift(q)}}}
  grade(){const h=this.hill,c=this.A[0];if(!h?.length||!c||c.side||c.p>4)return; // 한 대가 정한 자리에서 선다
    if(c.p<h[0]-1||this.gp!==null&&!c.paid)return;
    if(c.p-c.L/2-this.me.front>HILL.near){c.halt=Math.max(c.halt||0,.2);c.noslip=true;return}
    h.shift();c.halt=this.r(...HILL.t);c.noslip=c.p>PE-1||this.rnd()>HILL.roll*(this.start<7?1:.5);this.stat.hill=(this.stat.hill||0)+1;if(this.rnd()<.6)this.say('hill')}
  // 정산 차단기: 차마다 바 앞에 서야 번호판을 읽고 정산한 뒤 바가 올라간다. 0은 내 차선, 1은 옆 차선
  toll(Q,g,dt,G,me){
    const L=me?[...this.C,...(this.back?[this.back]:[]),me,...Q]:Q;let open=false,c=null;for(const o of L){const h=(o===me?ME.L:o.L)/2,f=o.p+h,r=o.p-h;if(o.paid){if(r<G+.35&&f>G-7)open=true}else if(f<G+.2)c=o;else if(o!==me)o.paid=true}
    if(c&&!open&&G-c.p-(c===me?ME.L:c.L)/2<(c===me?2.4:1.5)&&c.v<(c===me?.15:.4)){if(g.c!==c){g.c=c;g.t=0;if(c===me){this.on('toll');this.say('toll')}}g.t+=dt;if(g.t>(c===me?.8:.45)){c.paid=true;open=true;if(c===me){this.on('paid');this.say('paid')}}}else if(g.c&&!g.c.paid)g.c=null;
    g.o=clamp(g.o+(open?dt/.45:-dt/.35))}
  // 바가 다 올라가기 전인지. 이때 밀고 가면 바에 부딪힌다
  get barred(){const G=this.gp;return G!==null&&this.me.front<G+.3&&!(this.me.paid&&this.bar.o>.8)}
  // 내가 지나갈 차단기의 자리와 상태. 통로 입구로 꺾어 들어온 뒤부터 터널에 들어갈 때까지만 있다
  get gp(){const k=this.link;return k&&!k.swapped&&k.old.gs?k.P.dm-GATE+PE-k.P.L:null}
  // 1번으로 꺾기 시작했을 때 앞에 보이는 차단기까지의 거리(아직 차로 위). 해당 없으면 null
  get gateNear(){if(!this.canPick||!(this.me.lat<-.2||this.me.yaw>.1))return null;const g=this.info.FB-HALL.stop+PATH[this.info.kinds[1]][1].dm-GATE-this.me.front;return g>.4?g:null}
  get bar(){return this.link?.old.gs?.[this.link.x]}
  // 내 차 앞으로 본 그 차의 가장 가까운 곳까지의 거리. 내 앞길에 걸치지 않았으면 null
  front2(c){const me=this.me,co=Math.cos(me.yaw),si=Math.sin(me.yaw),x=c.lat-me.lat,y=c.p-me.p,X=x*co+y*si,Y=y*co-x*si,w=(c.yaw||0)-me.yaw,fx=-Math.sin(w),fy=Math.cos(w);let a=1e9,b=-1e9;for(let i=-6;i<=6;i++)for(let t=-2;t<=2;t++){const s=i/12*c.L,u=t/4*c.W,q=Y+fy*s-fx*u;if(Math.abs(X+fx*s+fy*u)<.95){a=Math.min(a,q);b=Math.max(b,q)}}return b>0?a-ME.L/2:null}
  intr(c){const g=this.front2(c);return g===null?this.me.front+9:this.me.front+g}
  // 앞차와 멀찍이 떨어져 가는 차. 이 앞의 틈으로 차선을 바꿀 수 있다
  loose(c,k){if(this.rnd()>=k)return 0;return c.gapWant=this.r(7,8.8)}
  // 옆 차선의 차가 넘지 말아야 할 곳: 내 차가 그 차선에 걸쳤거나, 끼어들려는 차가 앞에 있을 때
  sideLim(c){const me=this.me,e=this.ev;let m=1e9;if(this.ask>.35&&this.wide&&c.p+c.L/2<me.front-1.2&&c.p>me.p-14&&!['ram','rush','wall'].includes(c.type)&&c.id%5)m=Math.max(c.p+c.L/2,me.p-ME.L/2-.4); // 옆으로 가려고 핸들을 밀고 있으면 옆 차선 뒤차가 틈을 내준다(안 내주는 차도 있다)
    if(c.p<me.p&&(me.lat-this.la)*this.sg+ME.W/2*Math.cos(me.yaw)+ME.L/2*Math.abs(Math.sin(me.yaw))>LANE-c.W/2-.15)m=me.p-ME.L/2-.1;if(e&&e!==c&&e.q<.6&&e.p>c.p)m=Math.min(m,e.p-e.L/2);return m}
  // 차선 가운데로 붙는다
  lane(c,x){const d=x-(c.lat||0);if(Math.abs(d)<.015){if(c.lat!==x){c.lat=x;c.yaw=0}return}const m=c.moved||0;c.lat=(c.lat||0)+clamp(d,-m*.3,m*.3);c.yaw+=(-clamp(d*.5,-.28,.28)-c.yaw)*Math.min(1,m*.6)}
  // 두 차선 위에서 핸들대로 간다
  weave(dt,hold){const me=this.me,o={p:me.p,lat:me.lat,yaw:me.yaw};this.move(dt,hold);const s=me.p-o.p;
    if(!this.zone){this.zone=1;this.wheel=0;this.on('wheel')}
    this.ask=this.wheel*this.sg>.2?(this.ask||0)+dt:Math.max(0,(this.ask||0)-dt*2);
    const w=Math.abs(this.wheel)<.08?0:clamp(this.wheel,-1,1);me.yaw+=clamp(-w*.5-me.yaw,-s*.3,s*.3);me.lat-=Math.sin(me.yaw)*s;me.p=o.p+Math.cos(me.yaw)*s;
    const x=me.lat-this.mid0,g=Math.sign(x),over=Math.abs(x)+ME.W/2*Math.cos(me.yaw)+ME.L/2*Math.abs(Math.sin(me.yaw))-(LANE+.12);
    if(over>0){if(-g*me.yaw>.27&&me.v>1.2){me.front=me.p+ME.L/2;this.crash({p:me.front+.1,L:.2,W:3,v:0,lat:me.lat+g,yaw:0,T:{n:'벽'},type:'wall'},'curb');return true}
      me.lat-=g*over;if(-g*me.yaw>0)me.yaw*=Math.max(0,1-s*2);me.v*=1-Math.min(.9,2*dt);if(!(this.t<this.scr)&&s>.005){this.scr=this.t+.8;this.hurt(4);this.on('scrape',g);this.say('scrape')}}
    me.front=me.p+ME.L/2;
    for(const c of[...this.A.slice(0,3),...this.B,this.back,this.ev])if(c&&Math.abs(c.p-me.p)<7&&touch(me,c)){const ahead=c.p-me.p>2.2&&Math.abs(c.lat-me.lat)<1.3;
      if(this.hit(c,ahead?'rear':'side'))return true;Object.assign(me,o);me.front=me.p+ME.L/2;break}
    if((me.lat-this.la)*this.sg>LANE/2)this.swap();return false}
  // 가운데 선을 넘었다: 이제 옆 차선이 내 차선이다
  swap(){const me=this.me,x=this.la+this.sg*LANE,e=this.ev,by=(a,b)=>a.p-b.p;if(e){Object.assign(e,{st:'queue',blink:0,steer:0});(e.q<.5?this.B:this.A).push(e);this.ev=null}
    const old=[...this.C,...(this.back?[this.back]:[]),...this.A].sort(by),B=this.B.sort(by),rear=B.filter(c=>c.p<me.p);this.A=B.filter(c=>c.p>=me.p);this.back=rear.pop()||this.car(me.p-17,{lat:x,v:4});this.C=rear;this.B=old;
    if(!this.A.length)this.A.push(this.car(me.p+46,{lat:x}));this.la=x;this.sg=-this.sg;this.lanes++;this.ask=0;this.still=0;this.next=Math.max(this.next,1.4);this.on('lane')}
  exitRun(dt,hold,wa,wb){
    const me=this.me,far=me.p<-12?.25:1;this.queue(this.A,wa*far,dt);this.queue(this.B,wb*far,dt);
    if(!this.A.length)this.A.push(this.car(me.p+46,{lat:this.la}));for(const c of this.A)this.lane(c,this.la);for(const c of this.B)this.lane(c,this.la+this.sg*LANE);
    if(this.wide){if(this.weave(dt,hold))return}else{this.move(dt,hold);const c=this.A[0];if(this.nose(c,c.p-c.L/2))return}
    const L=this.A[0],rear=L.p-L.L/2;
    if(this.skid.length&&me.p>this.skid[0]){this.skid.shift();if(!this.ev||this.ev.q<.2)L.halt=1}
    if(!this.sun&&me.p>TOP-6){this.sun=1;this.pat=clamp(this.pat+OUT.ease,0,100);this.say('up')}
    if(me.p>this.goal){this.over={ok:true};this.on('win');return}
    if(this.ev)this.swerve(dt,rear);
    else if(me.p>-3&&!(this.ask>.2)&&(this.next-=dt)<=0&&me.p<this.goal-4&&Math.abs(me.lat-this.la)<.5){const t=this.type(false);let c=this.B.findLast(c=>c.p<me.p+1); // 옆 차선 뒤쪽에 있던 차가 넘어오거나, 새로 따라붙는다
      if(c){if(Math.abs(c.lat-this.la-LANE*this.sg)>.1){this.next=.4;return}this.B.splice(this.B.indexOf(c),1);c.type=t;c.T=TYPES[t]}else{if(this.B.some(c=>c.p<me.p+5)){this.next=.4;return}c=this.car(me.p-10.5,{type:t,lat:this.la+LANE*this.sg,v:5.5})}Object.assign(c,{q:0,st:'come',sig:this.rnd()<c.T.blink,tries:t==='ram'?2:1,w:0,cue:0});this.ev=c;this.on('come',c)}
  }
  swerve(dt,rear){ // 옆 차선이 안 빠지니까 넘어오는 차
    const c=this.ev,me=this.me,sg=this.sg,nb=this.B.find(b=>b.p>c.p),ahead=Math.min(nb?nb.p-nb.L/2-.8:1e9,this.sideLim(c)-.5),avail=rear-me.front,front=c.p+c.L/2,aim=Math.min(rear-.35-c.q*.35,ahead);
    const o0=[c.p,c.q,c.lat,c.yaw,c.jam||0],nose0=nb?nb.p-nb.L/2-.3:1e9,run=()=>{let d=c.v*dt;if(c.q<.85&&c.p+c.L/2+d>nose0)d=Math.max(0,nose0-c.p-c.L/2);return d};c.w+=dt;c.blink=c.sig&&c.st!=='leave'?-sg:0;
    if(this.ask>.35&&(c.st==='come'||c.st==='want')&&c.type!=='ram'){c.st='leave';c.w=0} // 내가 먼저 그쪽으로 가려고 하면 물러난다
    if(c.st==='leave'){c.steer*=.9;c.q=Math.max(0,c.q-dt);c.v+=(me.v*.35-c.v)*Math.min(1,dt*3);c.brake=true;c.moved=run();c.p+=c.moved;if(c.p<me.p-9||c.w>5){if(c.p>=me.p-9||this.B.some(b=>b.p<c.p)){Object.assign(c,{q:0,st:'queue',steer:0});this.B.push(c);this.B.sort((a,b)=>a.p-b.p)}this.ev=null;this.next=this.r(...this.D.every)}}
    else{const vt=clamp(this.A[0].v+(aim-front)*1.8,0,7);c.v+=clamp(vt-c.v,-9*dt,5*dt);c.brake=vt<c.v-.1||c.v<.1;c.moved=run();c.p+=c.moved;if(c.q<.5&&c.st==='in'&&front<me.p-1){c.st='leave';c.w=0}} // 내가 앞질러 버리면 포기한다
    const quit=ok=>{c.st='leave';c.w=0;if(ok){this.stat.block++;this.adj(.04);this.pat=clamp(this.pat+4,0,100);this.on('block',c);this.say('block')}};
    if(c.st==='come'){if(Math.abs(aim-front)<1.3){c.st='want';c.w=0}else if(c.w>4.5)quit(false)}
    else if(c.st==='want'){const ok=c.type==='yield'?me.v<.1&&this.rel>.8&&avail>3.6:avail>c.T.need*c.jit;c.cue=ok?c.cue+dt:Math.max(0,c.cue-dt*1.5);const u=clamp(c.cue/this.D.cue);c.steer=u*.5*sg;c.q+=Math.max(0,(u*.16-c.q)*Math.min(1,dt*6));
      if(u>=1){c.st='in';c.dec=0;c.at=0;c.polite=this.rel>.8}else if(c.w>3.2+c.jit)quit(true)}
    else if(c.st==='in'){c.at+=dt;const cap=.25+.5*Math.max(0,(c.p+c.L/2-.45-me.front)/c.L);if((c.q<cap||cap>=.75)&&(c.q>.8||this.intr(c)-me.front>this.need()+.2)){c.q=Math.min(cap>=.75?1:cap,c.q+c.T.rate*dt);c.jam=0}else if((c.jam=(c.jam||0)+dt)>1.5){if(c.q>=.3&&me.v<.1){me.p-=.5*dt;me.front-=.5*dt}}c.steer=.5*(1-c.q)*sg;const g=this.intr(c)-me.front;
      if(c.q>.2&&c.q<.56&&g<.75+me.v*.45&&!c.dec&&c.at>c.T.lag*.5){c.dec=1;c.honk=.45;this.on('honk',c);this.say('push')}
      if(c.q>.27&&g<.12&&me.v>.05&&Math.abs(me.lat-this.la)<.6){if(this.hit(c,'side'))return}
      if(c.q>=1){Object.assign(c,{q:1,lat:this.la,yaw:0,steer:0,blink:0,st:'queue'});this.A.unshift(c);this.ev=null;this.next=this.r(...this.D.every);if(c.polite&&c.type!=='ram'){this.stat.yield++;this.pat=clamp(this.pat+5,0,100);c.thanks=1.8;this.say('yield')}else{this.stat.cut++;this.hurt(12);this.adj(-.08);this.say('cut');this.on('cut',c)}return}}
    c.lat=this.la+sg*LANE*(1-ease(clamp(c.q)));c.yaw=sg*Math.sin(Math.PI*clamp(c.q))*.40;
    if(touch(me,c)&&this.ev===c){const was=touch(me,{...c,p:o0[0],lat:o0[2],yaw:o0[3]});if(!was){[,c.q,c.lat,c.yaw]=o0;c.jam=o0[4]+dt;if(touch(me,c)){c.p=o0[0];c.v=c.moved=0}if(c.jam>1.5&&c.q>=.3&&me.v<.1){me.p-=.5*dt;me.front-=.5*dt}}} // 옆 차가 내 차를 파고들지 않는다
  }
  threat(){ // 지금 신경 써야 할 옆 차
    if(this.mode==='exitRun')return this.ev&&this.ev.st!=='leave'?this.ev:null;
    if(this.mode!=='cruise')return null;const L=this.A[0];return this.ops.find(c=>c.st!=='done'&&!c.gone&&c.op+1>this.me.front&&c.op-this.me.front<9&&L.p-L.L/2>c.op-1.5)||null}
  gap(){ // 앞쪽 여유
    const me=this.me;if(this.mode==='join'){if(this.F)return this.F.q<.4?Math.max(0,(this.F.q-me.q)*ARC-(this.F.L+ME.L)/2):9;if(me.q<.1)return 9;const {f,e}=this.slot();return f?Math.max(0,f.p-f.L/2-(e?e.b:1)):9}
    if(this.duel?.ph==='pass'){const d=this.duel;if(d.al)return d.mg?9:Math.max(0,31-me.front);if(!d.pop||d.pop==='gone')return 5;const e=extent({lat:d.b.lat-me.lat,p:d.b.p,yaw:d.b.yaw},d.b.L,d.b.W,.95);return e?Math.max(0,e.a-me.front):5}const L=this.A[0];let g=L?L.p-L.L/2-me.front:9;if(this.wide){g=9;for(const c of[...this.A.slice(0,3),...this.B,this.ev]){const d=c&&this.front2(c);if(typeof d==='number')g=Math.min(g,d)}}
    if(this.barred)g=Math.min(g,this.gp-me.front);{const n=this.gateNear;if(n!==null)g=Math.min(g,n)}
    if(this.mode==='cruise')for(const c of this.ops)if((c.st==='in'||c.st==='back')&&c.op>me.p){const e=extent(c,c.L,c.W);if(e)g=Math.min(g,e.a-me.front)}
    return Math.max(0,g)}
}
