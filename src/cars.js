// 차 8종. 옆모습 곡선으로 차체를 만들고, 램프와 유리 같은 세부는 옆/뒤/앞 그림을 입힌다.
import * as T from 'three';

export const SPEC = {
  k5:  {L:4.905, W:1.86, roof:.62, wheels:[1.02,3.87,.345], plate:.37, fp:.40, trim:1,
    top:[[.07,.16],[.02,.38],[0,.60],[.06,.90],[.07,1.035],[.2,1.05],[.4,1.085],[.7,1.18],[1.0,1.29],[1.4,1.39],[1.8,1.43],[2.2,1.445],[2.5,1.43],[2.9,1.35],[3.3,1.17],[3.6,1.035],[4.1,.98],[4.5,.88],[4.8,.76],[4.9,.55],[4.905,.38],[4.84,.15]],
    belt:[[0,.98],[1,1.03],[2.6,1.01],[3.6,.98],[4.4,.83],[4.9,.68]], rg:[1.11,1.38,.65,.54], fg:[1.05,1.40,.72,.53], colors:['#e9ebec','#7d8792','#1c2026']},
  g80: {L:5.0, W:1.925, roof:.66, wheels:[1.07,4.08,.36], plate:.52, trim:1,
    top:[[.07,.17],[0,.50],[.03,.95],[.12,1.07],[.6,1.10],[1.2,1.28],[1.9,1.44],[2.45,1.465],[2.95,1.43],[3.5,1.2],[3.9,1.03],[4.45,.96],[4.85,.84],[4.97,.66],[5.0,.42],[4.93,.16]],
    belt:[[0,1.05],[1.2,1.0],[3.8,.95],[5,.78]], rg:[1.14,1.42,.72,.55], fg:[1.06,1.42,.76,.57], colors:['#15181d','#eceded','#3e4a44']},
  gv80:{L:4.945, W:1.975, roof:.72, wheels:[1.05,4.0,.39], plate:.66, trim:1, suv:1,
    top:[[.08,.21],[0,.55],[.03,1.0],[.14,1.22],[.42,1.52],[.72,1.66],[1.5,1.71],[2.4,1.715],[2.95,1.66],[3.5,1.35],[3.8,1.16],[4.4,1.10],[4.8,.98],[4.92,.75],[4.945,.46],[4.87,.20]],
    belt:[[0,1.16],[3.6,1.08],[4.9,.9]], rg:[1.24,1.60,.74,.62], fg:[1.19,1.65,.80,.64], colors:['#22262b','#f0f0ee','#4d3f38']},
  ev3: {L:4.3, W:1.85, roof:.68, wheels:[.77,3.45,.35], plate:.475, fp:.49, clad:1, suv:1, ev:1,
    top:[[.08,.21],[.02,.42],[0,.62],[.07,.82],[.02,.98],[.05,1.13],[.2,1.33],[.24,1.42],[.5,1.48],[.8,1.53],[1.4,1.56],[2.0,1.56],[2.3,1.545],[2.6,1.47],[3.0,1.26],[3.3,1.115],[3.6,1.08],[4.0,.99],[4.2,.90],[4.28,.68],[4.3,.42],[4.23,.20]],
    belt:[[0,1.10],[3.2,1.08],[3.8,1.0],[4.3,.86]], rg:[1.15,1.39,.67,.62], fg:[1.13,1.48,.70,.58], colors:['#9db39c','#e8e9ea','#5f6f7c']},
  ev5: {L:4.61, W:1.875, roof:.70, wheels:[.95,3.70,.365], plate:.575, fp:.48, clad:1, suv:1, ev:1,
    top:[[.08,.23],[.01,.48],[0,.68],[.04,.85],[.02,1.07],[.09,1.22],[.2,1.45],[.2,1.53],[.5,1.60],[1.1,1.665],[2.3,1.67],[2.6,1.64],[2.8,1.56],[3.1,1.37],[3.4,1.195],[3.9,1.16],[4.3,1.10],[4.54,.99],[4.6,.78],[4.61,.46],[4.54,.22]],
    belt:[[0,1.17],[3.4,1.14],[4.0,1.07],[4.6,.94]], rg:[1.22,1.48,.66,.60], fg:[1.20,1.59,.73,.60], colors:['#dcdcd8','#4b5a52','#30363c']},
  ev6: {L:4.695, W:1.88, roof:.62, wheels:[.955,3.855,.365], plate:.555, fp:.50, clad:1, ev:1,
    top:[[.08,.19],[.01,.42],[0,.72],[.05,.95],[.02,1.12],[.2,1.17],[.55,1.36],[.6,1.42],[1.0,1.48],[1.5,1.515],[2.1,1.55],[2.5,1.51],[2.9,1.40],[3.3,1.21],[3.65,1.085],[4.0,1.045],[4.4,.915],[4.62,.80],[4.69,.6],[4.695,.40],[4.62,.17]],
    belt:[[0,1.06],[1,1.10],[3.4,1.05],[4.1,.93],[4.7,.73]], rg:[1.18,1.37,.60,.54], fg:[1.10,1.48,.69,.52], colors:['#e4e2dc','#8b9298','#9c2a24']},
  carnival:{L:5.155, W:1.995, roof:.72, wheels:[1.09,4.18,.365], plate:.78, fp:.515, trim:1, suv:1,
    top:[[.09,.20],[.01,.45],[.03,.8],[.03,1.08],[.08,1.27],[.24,1.54],[.26,1.66],[.6,1.72],[1.4,1.76],[2.6,1.75],[3.05,1.69],[3.35,1.60],[3.65,1.45],[4.05,1.215],[4.4,1.15],[4.85,1.06],[5.08,.97],[5.15,.72],[5.155,.42],[5.08,.18]],
    belt:[[0,1.20],[3.9,1.15],[4.6,1.05],[5.15,.88]], rg:[1.25,1.61,.80,.67], fg:[1.18,1.65,.80,.60], colors:['#17191d','#f0f0ee','#9aa0a5']},
  ray: {L:3.595, W:1.595, roof:.80, wheels:[.48,3.0,.29], plate:.90, fp:.465, suv:1,
    top:[[.07,.19],[0,.44],[.03,.72],[.08,1.1],[.13,1.3],[.19,1.58],[.3,1.67],[.9,1.70],[1.7,1.70],[2.1,1.68],[2.4,1.59],[2.65,1.38],[2.93,1.10],[3.2,1.05],[3.45,.99],[3.54,.84],[3.56,.64],[3.595,.42],[3.53,.18]],
    belt:[[0,1.14],[2.6,1.10],[3.0,1.04],[3.6,.90]], rg:[1.18,1.56,.66,.62], fg:[1.12,1.55,.64,.55], colors:['#d3c6ad','#e9e8e2','#9fb7bd']},
};
export const MODELS = Object.keys(SPEC);

const KIND = { // c: 색, o: [코팅, 거칠기, 도장 여부], e: 빛
  paint:{c:'#fff',o:[255,86,255]}, black:{c:'#0c0d0f',o:[255,44,0]},
  clad:{c:'#1b1c1e',o:[0,185,0]}, chrome:{c:'#c4c9cd',o:[255,60,0]}, lamp:{c:'#4c070a',o:[255,20,0],e:'#1c0001'},
  sig:{c:'#ff4a3c',o:[255,30,0],e:'#ff1206'}, drl:{c:'#ffffff',o:[255,30,0],e:'#fff6e6'}, head:{c:'#272c32',o:[255,18,0],e:'#2a2823'},
  head0:{c:'#0a0c0e',o:[255,12,0],e:'#000'}, beam:{c:'#dfe8ee',o:[255,8,0],e:'#fff3dc'}, tip:{c:'#8f969c',o:[255,50,0]},
  silver:{c:'#a3a8ad',o:[120,95,0]}, grey:{c:'#4b4f54',o:[0,120,0]}, dlamp:{c:'#1a0506',o:[255,16,0],e:'#0a0001'}, slat:{c:'#7d8388',o:[0,110,0]},
  seam:{c:'rgba(6,7,9,.85)'}, hi:{c:'rgba(255,255,255,.28)'}, lo:{c:'rgba(0,0,0,.20)'}, amber:{c:'#7a3c08',o:[255,30,0]}, glass:{c:'#0d1419',o:[255,10,0]},
};
function sheet(wM, hM, px, x0){ // 미터 단위로 그리는 세 겹 캔버스
  const mk=(s)=>{const c=document.createElement('canvas');c.width=Math.round(wM*px*s);c.height=Math.round(hM*px*s);const g=c.getContext('2d');g.setTransform(px*s,0,0,-px*s,-x0*px*s,c.height);g.lineJoin=g.lineCap='round';return g};
  const col=mk(1),orm=mk(.5),emi=mk(.5);
  emi.fillStyle='#000';emi.fillRect(x0,0,wM,hM);
  const each=(k,f)=>{const K=KIND[k];f(col,K.c);if(K.o){f(orm,`rgb(${K.o})`);f(emi,K.e||'#000')}};
  const clip=(p,f)=>{col.save();col.beginPath();p(col);col.clip();f(col);col.restore()};
  const hatch=(g,c,w,st,dx,dy)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();for(let i=-6;i<8;i+=st){g.moveTo(i,0);g.lineTo(i+dx*2,dy*2)}g.stroke()};
  const d={
    fill:(k,p)=>{each(k,(g,s)=>{g.fillStyle=s;g.beginPath();p(g);g.fill()});
      if(k==='lamp')clip(p,g=>{hatch(g,'rgba(255,120,105,.20)',.003,.022,0,1);hatch(g,'rgba(0,0,0,.35)',.004,.022,.0,1);g.strokeStyle='rgba(10,0,0,.85)';g.lineWidth=.016;g.beginPath();p(g);g.stroke()});
      if(k==='head')clip(p,g=>{const q=g.createLinearGradient(0,.5,0,1);q.addColorStop(0,'#0c0e11');q.addColorStop(1,'#3a424a');g.fillStyle=q;g.fillRect(x0,0,wM,hM);hatch(g,'rgba(200,215,225,.16)',.003,.03,.3,1);g.strokeStyle='#050607';g.lineWidth=.018;g.beginPath();p(g);g.stroke()})},
    clip,hatch,image(t,x,y,w,h,mirror){each('silver',(g,c)=>{if(g===col){g.save();g.translate(mirror?x+w:x,y+h);g.scale(mirror?-1:1,-1);g.drawImage(t,0,0,w,h);g.restore()}else{g.fillStyle=c;g.fillRect(x,y,w,h)}})},
    // 그릴: 검은 바탕에 그물 무늬와 테두리
    grille(p,st=.045,rim=null){d.fill('black',p);clip(p,g=>{hatch(g,'rgba(150,158,166,.55)',.006,st,1,1.5);hatch(g,'rgba(150,158,166,.55)',.006,st,-1,1.5);const q=g.createLinearGradient(0,.4,0,.95);q.addColorStop(0,'rgba(0,0,0,.55)');q.addColorStop(1,'rgba(0,0,0,.1)');g.fillStyle=q;g.fillRect(x0,0,wM,hM)});if(rim)d.stroke(rim,.02,g=>{p(g);g.closePath()})},
    lens(x,y,q){d.fill('head0',g=>g.arc(x,y,q,0,7));d.fill('beam',g=>g.arc(x,y,q*.62,0,7));d.stroke('chrome',q*.16,g=>g.arc(x,y,q*.92,0,7))},
    stroke:(k,w,p)=>each(k,(g,s)=>{g.strokeStyle=s;g.lineWidth=w;g.beginPath();p(g);g.stroke()}),
    rect:(k,x,y,w,h,r=0)=>d.fill(k,g=>g.roundRect(x,y,w,h,r)),
    cut:(p)=>{col.save();col.globalCompositeOperation='destination-out';col.fillStyle='#000';col.beginPath();p(col);col.fill();col.restore()},
    maps(){const t=(g,s)=>{const x=new T.CanvasTexture(g.canvas);x.colorSpace=s?T.SRGBColorSpace:T.NoColorSpace;x.anisotropy=8;return x};return{map:t(col,1),orm:t(orm,0),emi:t(emi,1)}},
  };
  return d;
}
const poly=(pts)=>g=>pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));
const both=f=>{f(1);f(-1)};
const sym=p=>p.concat(p.slice().reverse().map(([x,y])=>[-x,y])); // 오른쪽 절반만 적으면 좌우 대칭 도형
const rows=(d,k,w,x,y0,y1,n)=>{for(let i=0;i<n;i++)d.stroke(k,w,poly([[-x,y0+(y1-y0)*i/(n-1)],[x,y0+(y1-y0)*i/(n-1)]]))};
const cols=(d,k,w,xa,xb,y0,y1,st)=>{for(let x=xa;x<=xb+1e-6;x+=st)both(s=>d.stroke(k,w,poly([[x*s,y0],[x*s,y1]])))};
const mir=(pts,s)=>pts.map(([x,y])=>[x*s,y]);

const REAR = {
  g80(d){both(s=>{for(const y of[.79,.885])d.rect('lamp',s>0?.40:-1.05,y,.65,.062,.02);for(const y of[.80,.895])d.stroke('sig',.026,poly(mir([[.42,y+.02],[1.05,y+.02]],s)))});
    d.stroke('seam',.008,poly([[-.66,.70],[-.60,1.02],[.60,1.02],[.66,.70],[-.66,.70]]));},
  gv80(d){both(s=>{for(const y of[.94,1.055])d.rect('lamp',s>0?.42:-1.05,y,.63,.072,.02);for(const y of[.955,1.07])d.stroke('sig',.03,poly(mir([[.44,y+.02],[1.05,y+.02]],s)))});
    d.stroke('seam',.008,poly([[-.72,.80],[-.70,1.18],[.70,1.18],[.72,.80],[-.72,.80]]));d.stroke('chrome',.02,poly([[-.66,.46],[.66,.46]]))},
  k5(d){const m=(k,p)=>both(s=>d.fill(k,poly(mir(p,s))));d.fill('lamp',poly(sym([[.70,.865],[.66,.745],[.35,.80],[0,.815]].reverse())));m('lamp',[[.64,.865],[.83,.865],[.89,.56],[.87,.53],[.79,.68],[.65,.745]]);
    both(s=>{d.stroke('sig',.020,poly(mir([[.24,.838],[.65,.838]],s)));d.stroke('sig',.026,poly(mir([[.68,.838],[.80,.838],[.825,.70]],s)));d.stroke('sig',.024,poly(mir([[.835,.68],[.862,.57]],s)));for(const y of[.81,.785,.76])d.stroke('sig',.006,poly(mir([[.70,y],[.79,y-.012]],s)))});
    d.stroke('seam',.009,poly(sym([[0,.55],[.60,.565],[.64,.62],[.665,.745]])));d.stroke('hi',.006,poly(sym([[0,.905],[.62,.90]])));
    m('lamp',[[.48,.445],[.78,.445],[.82,.42],[.48,.42]]);d.fill('black',poly(sym([[0,.42],[.38,.42],[.42,.30],[.60,.37],[.84,.37],[.93,.17],[0,.17]])));d.fill('grey',poly(sym([[0,.27],[.36,.27],[.48,.20],[.44,.17],[0,.17]])));both(s=>{d.fill('silver',poly(mir([[.47,.24],[.80,.24],[.77,.175],[.52,.175]],s)));d.fill('head0',poly(mir([[.51,.225],[.77,.225],[.745,.19],[.545,.19]],s)))})},
  ev3(d){const m=(k,p)=>both(s=>d.fill(k,poly(mir(p,s))));d.fill('black',poly(sym([[0,1.14],[.66,1.14],[.69,1.21],[.90,.98],[.90,.72],[.80,.71],[.73,.82],[.72,.95],[.60,1.06],[0,1.06]])));m('dlamp',[[.73,.93],[.87,.95],[.86,.74],[.80,.73],[.74,.82]]);
    both(s=>{for(let y=.76;y<.93;y+=.024)d.stroke('slat',.007,poly(mir([[.75,y+.02],[.80,y-.005]],s)));d.stroke('sig',.024,poly(mir([[.33,1.098],[.64,1.098],[.60,1.085]],s)));d.fill('sig',poly(mir([[.695,1.19],[.705,1.07],[.845,.95],[.835,.76],[.815,.76],[.812,.93],[.675,1.03],[.68,1.18]],s)))});
    d.stroke('seam',.009,poly(sym([[0,.685],[.67,.685],[.73,.75],[.73,.82]])));d.fill('clad',poly(sym([[0,.67],[.62,.67],[.75,.48],[.95,.44],[1.05,.44],[1.05,0],[0,0]])));d.fill('silver',poly(sym([[0,.645],[.58,.645],[.72,.46],[.60,.455],[.46,.565],[0,.565]])));d.fill('clad',poly(sym([[0,.56],[.46,.56],[.60,.45],[0,.40]])));cols(d,'black',.010,.32,.48,.42,.53,.03);m('lamp',[[.61,.565],[.66,.555],[.66,.39],[.63,.385]])},
  ev5(d){const m=(k,p)=>both(s=>d.fill(k,poly(mir(p,s))));d.fill('black',poly(sym([[0,1.085],[.87,1.085],[.90,1.02],[.82,1.025],[.25,1.035],[.18,1.055],[0,1.055]])));m('lamp',[[.79,1.075],[.885,1.075],[.885,.78],[.69,.78],[.82,.92],[.82,1.03]]);
    both(s=>{d.stroke('sig',.020,poly(mir([[.22,1.062],[.80,1.057]],s)));d.stroke('sig',.026,poly(mir([[.82,1.05],[.862,1.05],[.862,.815],[.75,.815]],s)));d.stroke('seam',.009,poly(mir([[.69,.79],[.565,.665]],s)))});
    d.fill('black',poly(sym([[0,.665],[.72,.665],[.86,.55],[1.05,.50],[1.05,0],[0,0]])));m('grey',[[.42,.63],[.66,.63],[.74,.56],[.70,.525],[.38,.525]]);d.fill('silver',poly(sym([[0,.47],[.30,.47],[.37,.51],[.70,.51],[.74,.44],[.80,.34],[.76,.31],[.68,.42],[.45,.44],[.20,.42],[0,.42]])));m('lamp',[[.38,.53],[.66,.53],[.64,.505],[.40,.505]]);cols(d,'grey',.008,.25,.68,.33,.41,.025)},
  ev6(d){const m=(k,p)=>both(s=>d.fill(k,poly(mir(p,s)))),arc=[[0,1.095],[.45,1.09],[.62,1.075],[.72,1.035],[.80,.96],[.87,.875]];d.fill('black',poly(sym([[0,1.115],[.62,1.105],[.75,1.06],[.84,.97],[.90,.875],[.84,.855],[.76,.95],[.68,1.035],[.60,1.06],[0,1.07]])));d.stroke('lamp',.034,poly(sym(arc)));m('sig',[[.80,.965],[.885,.875],[.835,.862]]);d.stroke('sig',.018,poly(sym(arc)));
    d.stroke('seam',.010,poly(sym([[0,.645],[.55,.645],[.595,.735],[.605,1.07]])));d.stroke('silver',.022,poly(sym([[0,.738],[.62,.738],[.80,.735],[.875,.79],[.885,.86]])));both(s=>{for(let i=0;i<7;i++)d.stroke('slat',.008,poly(mir([[.80+i*.009,.735+i*.018],[.86+i*.004,.735+i*.018]],s)))});
    d.fill('black',poly(sym([[0,.63],[.54,.63],[.62,.625],[.84,.64],[.86,.56],[.74,.54],[.42,.425],[0,.425]])));d.fill('clad',poly(sym([[0,.42],[.80,.42],[1.05,.44],[1.05,0],[0,0]])));m('lamp',[[.40,.415],[.78,.415],[.80,.39],[.42,.39]]);d.fill('black',poly(sym([[0,.36],[.62,.36],[.78,.33],[.70,.27],[0,.27]])));rows(d,'grey',.010,.24,.32,.345,2)},
  carnival(d){const m=(k,p)=>both(s=>d.fill(k,poly(mir(p,s))));d.stroke('silver',.026,poly(sym([[0,1.212],[.86,1.212]])));d.fill('dlamp',poly(sym([[0,1.19],[.90,1.19],[.90,1.13],[0,1.13]])));m('lamp',[[.75,1.19],[.915,1.19],[.915,.84],[.80,.94],[.80,1.11],[.75,1.13]]);
    both(s=>{d.stroke('sig',.020,poly(mir([[.18,1.168],[.74,1.168]],s)));d.stroke('sig',.026,poly(mir([[.77,1.168],[.878,1.168],[.878,.90]],s)));for(const y of[1.115,1.07,1.025,.98,.935])d.stroke('sig',.012,poly(mir([[.815,y],[.865,y]],s)))});
    d.stroke('seam',.010,poly(sym([[0,.55],[.68,.555],[.80,.67],[.80,.94]])));d.stroke('lo',.03,poly(sym([[0,.895],[.80,.90]])));d.stroke('hi',.010,poly(sym([[0,.915],[.80,.92]])));
    d.fill('black',poly(sym([[0,.54],[.66,.54],[.80,.61],[1.05,.55],[1.05,0],[0,0]])));m('lamp',[[.62,.52],[.80,.52],[.78,.495],[.64,.495]]);d.fill('silver',poly(sym([[0,.41],[.56,.41],[.64,.47],[.88,.48],[.90,.34],[.24,.34],[.18,.37],[0,.37]])));d.stroke('chrome',.012,poly(sym([[0,.45],[.27,.45]])))},
  ray(d){const m=(k,p)=>both(s=>d.fill(k,poly(mir(p,s))));d.stroke('black',.022,poly(sym([[0,1.09],[.72,1.09]])));m('black',[[.56,1.10],[.73,1.11],[.73,.78],[.32,.78],[.36,.81],[.57,.81]]);d.fill('black',poly(sym([[0,.80],[.40,.80],[.36,.785],[0,.785]])));
    both(s=>{const x=s>0?.595:-.72;d.rect('lamp',x,.965,.125,.115,.02);d.rect('lamp',x,.81,.125,.115,.02);d.rect('slat',x,.927,.125,.036,.004);d.stroke('sig',.026,poly(mir([[.61,1.062],[.70,1.062],[.70,.985]],s)));d.stroke('sig',.026,poly(mir([[.61,.83],[.70,.83],[.70,.905]],s)))});
    d.stroke('seam',.010,poly(sym([[0,.54],[.50,.54],[.57,.575],[.575,.78]])));d.stroke('lo',.014,poly(sym([[0,.97],[.42,.97]])));d.stroke('seam',.006,poly(sym([[.575,.705],[.80,.70]].slice(0,1))));m('lamp',[[.665,.565],[.705,.56],[.705,.44],[.675,.445]]);
    d.fill('clad',poly(sym([[0,.42],[.48,.42],[.57,.36],[.57,.18],[0,.18]])));m('black',[[.12,.35],[.46,.35],[.50,.27],[.10,.27]]);d.rect('silver',-.06,.24,.12,.032,.004)},
};
const FRONT = {
  g80(d){d.stroke('seam',.010,poly(sym([[0,.825],[.45,.825],[.90,.80]])));both(s=>{for(const y of[.61,.70]){d.fill('head',poly(mir([[.53,y-.028],[1.05,y-.024],[1.05,y+.036],[.51,y+.032]],s)));d.stroke('drl',.020,poly(mir([[.54,y+.012],[1.05,y+.016]],s)))}});
    d.grille(poly(sym([[0,.80],[.40,.80],[.485,.70],[.37,.45],[0,.33]])),.05,'chrome');d.fill('black',poly(sym([[.40,.42],[.86,.40],[.80,.24],[0,.24],[0,.29]].slice(3))));both(s=>{d.fill('black',poly(mir([[.42,.40],[.85,.42],[.80,.25],[.36,.25]],s)));d.stroke('silver',.012,poly(mir([[.42,.40],[.85,.42],[.80,.25]],s)))});d.fill('black',poly(sym([[0,.24],[.80,.24],[.76,.17],[0,.17]])));rows(d,'grey',.007,.74,.185,.225,3)},
  gv80(d){d.stroke('seam',.010,poly(sym([[0,1.0],[.50,1.0],[.93,.98]])));both(s=>{for(const y of[.78,.885]){d.fill('head',poly(mir([[.58,y-.030],[1.05,y-.026],[1.05,y+.040],[.56,y+.036]],s)));d.stroke('drl',.022,poly(mir([[.59,y+.012],[1.05,y+.016]],s)))}});
    d.grille(poly(sym([[0,.97],[.44,.97],[.535,.86],[.41,.55],[0,.41]])),.055,'chrome');both(s=>{d.fill('black',poly(mir([[.46,.50],[.89,.52],[.84,.31],[.38,.31]],s)));d.stroke('silver',.014,poly(mir([[.46,.50],[.89,.52],[.84,.31]],s)))});d.fill('silver',poly(sym([[0,.30],[.70,.30],[.62,.24],[0,.24]])));rows(d,'black',.008,.56,.255,.285,2)},
  k5(d){const m=(k,p)=>both(s=>d.fill(k,poly(mir(p,s))));d.stroke('seam',.010,poly(sym([[0,.665],[.30,.675],[.55,.70],[.80,.79]])));
    d.grille(poly(sym([[0,.65],[.52,.655],[.74,.60],[.58,.515],[.28,.495],[.21,.53],[0,.53]])),.075);m('head',[[.52,.655],[.72,.675],[.855,.72],[.845,.64],[.74,.585],[.64,.585]]);
    both(s=>{for(const x of[.60,.735])d.lens(x*s,.628,.024);d.stroke('drl',.022,poly(mir([[.54,.657],[.72,.675],[.86,.705],[.845,.79]],s)));d.stroke('drl',.014,poly(mir([[.86,.70],[.835,.625],[.855,.52]],s)))});
    m('black',[[.90,.42],[.84,.435],[.74,.40],[.56,.29],[.68,.23],[.88,.19]]);d.fill('black',poly(sym([[0,.335],[.55,.335],[.54,.13],[0,.13]])));d.clip(g=>g.rect(-.54,.13,1.08,.2),g=>{g.strokeStyle='rgba(150,158,166,.5)';g.lineWidth=.007;g.beginPath();for(let i=0;i<4;i++)for(let x=-.6;x<.6;x+=.12){const y=.16+i*.05,o=i%2*.06;g.moveTo(x+o,y);g.lineTo(x+o+.03,y+.02);g.lineTo(x+o+.09,y+.02);g.lineTo(x+o+.12,y)}g.stroke()});d.rect('head0',-.095,.19,.19,.12,.015);both(s=>d.stroke('silver',.016,poly(mir([[.84,.41],[.885,.395],[.865,.205],[.80,.21]],s))));d.stroke('silver',.012,poly(sym([[0,.135],[.54,.13]])))},
  ev3(d){const m=(k,p)=>both(s=>d.fill(k,poly(mir(p,s))));d.stroke('seam',.012,poly(sym([[0,.865],[.52,.865],[.86,.955]])));d.stroke('black',.020,poly(sym([[0,.845],[.55,.845]])));
    m('head',[[.72,.89],[.875,.93],[.855,.605],[.80,.605],[.73,.67]]);both(s=>{d.fill('drl',poly(mir([[.51,.85],[.64,.898],[.88,.935],[.845,.60],[.825,.61],[.848,.90],[.65,.875],[.57,.845]],s)));for(let i=0;i<5;i++)for(const x of[.765,.80])d.fill('beam',g=>g.arc((x-i*.002)*s,.69+i*.043,.0085,0,7))});
    d.fill('clad',poly(sym([[0,.655],[.55,.655],[.71,.52],[.725,.37],[1.05,.36],[1.05,0],[0,0]])));d.fill('paint',poly(sym([[0,.60],[.50,.60],[.655,.50],[.665,.37],[.59,.37],[.50,.445],[0,.445]])));d.fill('silver',poly(sym([[0,.62],[.545,.62],[.56,.585],[.50,.555],[0,.585]])));d.fill('black',poly(sym([[0,.43],[.50,.43],[.60,.35],[.60,.26],[0,.26]])));cols(d,'slat',.009,.13,.60,.27,.345,.024);d.rect('head0',-.10,.25,.20,.11,.01)},
  ev5(d){const m=(k,p)=>both(s=>d.fill(k,poly(mir(p,s))));d.stroke('seam',.012,poly(sym([[0,.955],[.48,.955],[.86,1.03]])));d.stroke('black',.040,poly(sym([[0,.90],[.45,.90]])));d.stroke('drl',.008,poly(sym([[0,.905],[.43,.905]])));
    m('head',[[.80,.96],[.87,1.0],[.855,.655],[.63,.70],[.815,.81]]);both(s=>{d.fill('drl',poly(mir([[.46,.90],[.60,.965],[.885,1.015],[.865,.645],[.61,.70],[.665,.725],[.70,.705],[.835,.68],[.85,.975],[.62,.935],[.53,.90]],s)));for(let i=0;i<4;i++)d.stroke('slat',.007,poly(mir([[.74,.705+i*.022],[.82,.70+i*.026]],s)))});
    d.fill('black',poly(sym([[0,.645],[.52,.645],[.62,.56],[.60,.51],[.64,.34],[1.05,.38],[1.05,0],[0,0]])));d.stroke('silver',.022,poly(sym([[0,.612],[.50,.612],[.55,.60]])));both(s=>{d.fill('silver',poly(mir([[.60,.52],[.69,.51],[.93,.42],[.90,.385],[.80,.385],[.66,.325],[.61,.40]],s)));d.fill('grey',poly(mir([[.66,.32],[.80,.38],[.90,.38],[.88,.26],[.70,.27]],s)))});cols(d,'silver',.009,.13,.64,.335,.372,.022);d.fill('silver',poly(sym([[0,.39],[.095,.39],[.12,.315],[0,.315]])))},
  ev6(d){const m=(k,p)=>both(s=>d.fill(k,poly(mir(p,s))));d.stroke('seam',.012,poly(sym([[0,.735],[.46,.735],[.90,.845]])));d.fill('black',poly(sym([[0,.715],[.49,.715],[.44,.635],[.28,.65],[.23,.62],[0,.62]])));d.stroke('grey',.010,poly(sym([[0,.665],[.20,.665],[.26,.69],[.44,.69]])));
    m('head',[[.86,.78],[.90,.78],[.865,.55],[.63,.625],[.84,.71]]);both(s=>{d.fill('drl',poly(mir([[.46,.665],[.62,.72],[.915,.82],[.885,.535],[.615,.625],[.67,.645],[.70,.625],[.855,.575],[.875,.765],[.64,.695],[.52,.655]],s)));for(let i=0;i<4;i++)d.stroke('slat',.007,poly(mir([[.72,.622+i*.016],[.84,.60+i*.028]],s)))});
    d.fill('black',poly(sym([[0,.43],[.78,.43],[.87,.35],[.80,.325],[.60,.335],[.42,.245],[0,.245]])));m('grey',[[.41,.25],[.56,.395],[.62,.385],[.66,.335],[.45,.245]]);rows(d,'grey',.009,.38,.29,.39,3);both(s=>d.stroke('silver',.012,poly(mir([[.66,.345],[.80,.335],[.865,.345]],s))));d.fill('clad',poly(sym([[0,.215],[.70,.215],[1.05,.25],[1.05,0],[0,0]])))},
  carnival(d){const m=(k,p)=>both(s=>d.fill(k,poly(mir(p,s))));d.stroke('black',.022,poly(sym([[0,.892],[.24,.895],[.32,.93],[.93,.965]])));
    m('head',[[.74,.905],[.915,.93],[.905,.58],[.79,.60],[.765,.70]]);d.fill('black',poly(sym([[0,.875],[.71,.875],[.71,.70],[.58,.60],[.27,.605],[.21,.63],[0,.63]])));
    d.clip(poly(sym([[0,.87],[.70,.87],[.70,.70],[.58,.605],[.27,.61],[.21,.635],[0,.635]])),g=>{g.lineCap='butt';for(let x=-.72;x<.74;x+=.075){const q=g.createLinearGradient(0,.60,0,.88);q.addColorStop(0,'#30353a');q.addColorStop(.5,'#8d959c');q.addColorStop(1,'#d5dade');g.strokeStyle=q;g.lineWidth=.014;g.beginPath();g.moveTo(x-.045,.60);g.lineTo(x+.045,.88);g.moveTo(x+.045,.60);g.lineTo(x-.045,.88);g.stroke()}});d.stroke('silver',.018,poly(sym([[.725,.87],[.725,.70],[.59,.588],[.27,.592],[.21,.615],[0,.615]].reverse())));
    both(s=>{d.fill('drl',poly(mir([[.38,.895],[.62,.912],[.935,.945],[.915,.60],[.895,.60],[.905,.905],[.62,.888],[.42,.878]],s)));for(const y of[.85,.785,.715,.645])d.rect(y>.75?'drl':'beam',(s>0?.815:-.875),y-.02,.06,.042,.008)});
    d.fill('black',poly(sym([[0,.425],[.66,.425],[.74,.36],[1.05,.27],[1.05,0],[0,0]])));rows(d,'grey',.012,.50,.29,.38,3);both(s=>{d.fill('slat',poly(mir([[.54,.365],[.62,.37],[.62,.31],[.54,.31]],s)));d.fill('silver',poly(mir([[.66,.36],[.66,.27],[.86,.27],[.86,.195],[.89,.195],[.88,.27],[.72,.36]],s)))});d.fill('silver',poly(sym([[0,.265],[.46,.265],[.66,.275],[.87,.265],[.87,.195],[.26,.20],[.22,.215],[0,.215]])));d.rect('head0',-.09,.28,.18,.12,.01)},
  ray(d){const m=(k,p)=>both(s=>d.fill(k,poly(mir(p,s))));d.stroke('seam',.010,poly(sym([[0,.985],[.72,.99]])));
    m('head',[[.46,.90],[.55,.975],[.70,.955],[.735,.90],[.705,.71],[.67,.665],[.51,.675],[.49,.72]]);d.stroke('black',.030,poly(sym([[0,.915],[.46,.915],[.52,.83],[.52,.72],[.45,.645],[0,.645]])));d.fill('black',poly(sym([[0,.93],[.17,.93],[.15,.895],[0,.895]])));d.fill('black',poly(sym([[0,.66],[.20,.66],[.24,.63],[.42,.63],[0,.62]])));
    for(const y of[.84,.795,.75,.705]){d.stroke('lo',.010,poly(sym([[0,y],[.42,y]])));d.stroke('hi',.005,poly(sym([[0,y-.008],[.42,y-.008]])))}
    both(s=>{d.lens(.612*s,.865,.052);d.rect('beam',s>0?.56:-.66,.735,.10,.045,.01);d.stroke('drl',.026,poly(mir([[.575,.96],[.695,.94],[.718,.885],[.69,.72],[.655,.69],[.53,.70]],s)))});
    d.fill('clad',poly(sym([[0,.425],[.56,.425],[.65,.37],[.64,.18],[0,.18]])));rows(d,'grey',.014,.50,.285,.36,3);cols(d,'grey',.012,.07,.50,.27,.375,.14);d.fill('silver',poly(sym([[0,.26],[.52,.255],[.52,.20],[.18,.20],[.15,.215],[0,.215]])));both(s=>d.stroke('slat',.014,poly(mir([[.585,.37],[.585,.23]],s))))},
};

// 전조등 안쪽 렌즈 자리: [x, y, 반지름]
const LENS={k5:[],ev3:[],ev5:[],ev6:[],carnival:[],ray:[],g80:[.60,.70,.80].flatMap(x=>[[x,.612,.017],[x,.702,.017]]),gv80:[.65,.75,.85].flatMap(x=>[[x,.784,.020],[x,.889,.020]])};
// 옆에서 보이는 램프와 차마다 다른 기둥 모양. x는 앞쪽 끝에서 잰 거리
const SIDE={
  k5(d,L){const f=p=>poly(p.map(([x,y])=>[L-x,y]));d.fill('head',f([[0,.72],[.30,.76],[.42,.67],[.33,.585],[0,.60]]));d.stroke('drl',.014,f([[0,.715],[.29,.75],[.40,.67]]));d.fill('lamp',poly([[0,.865],[.33,.87],[.24,.72],[.31,.56],[.0,.55]]));
    d.stroke('chrome',.018,poly([[2.9,1.27],[2.4,1.345],[1.9,1.345],[1.4,1.30],[1.0,1.20],[.55,1.075]]))},
  ev3(d,L){const f=p=>poly(p.map(([x,y])=>[L-x,y]));d.stroke('black',.020,f([[0,.92],[.30,.95],[.55,.97]]));d.fill('head',f([[0,.93],[.33,.94],[.22,.80],[.16,.60],[0,.60]]));d.stroke('drl',.016,f([[0,.925],[.30,.935],[.17,.80],[.13,.62]]));
    d.fill('paint',poly([[0,1.10],[.90,1.10],[.90,1.17],[.76,1.19],[.76,1.31],[.24,1.33],[0,1.2]]));d.fill('black',poly([[.20,1.30],[.28,1.22],[.20,1.04],[.20,.76],[.06,.72],[0,.74],[0,1.2]]));d.stroke('sig',.022,poly([[.18,1.22],[.07,1.08],[.12,.94],[.12,.78]]));d.stroke('silver',.030,poly([[1.32,.415],[1.42,.455],[2.6,.455],[2.8,.415]]))},
  ev5(d,L){const f=p=>poly(p.map(([x,y])=>[L-x,y]));d.stroke('black',.020,f([[0,1.0],[.35,1.03],[.6,1.04]]));d.fill('head',f([[0,.99],[.26,.98],[.30,.75],[.10,.68],[0,.68]]));d.stroke('drl',.014,f([[0,.985],[.24,.965]]));
    d.fill('paint',poly([[0,1.17],[1.08,1.17],[.92,1.24],[.52,1.42],[.2,1.5],[0,1.5]]));d.fill('lamp',poly([[0,1.075],[.25,1.075],[.25,.80],[0,.78]]));d.stroke('sig',.012,poly([[.0,1.05],[.22,1.05],[.22,.815],[0,.815]]));d.stroke('silver',.030,poly([[1.50,.41],[1.65,.455],[2.8,.45],[2.95,.41]]))},
  ev6(d,L){const f=p=>poly(p.map(([x,y])=>[L-x,y]));d.fill('head',f([[0,.79],[.36,.83],[.22,.57],[0,.55]]));d.stroke('drl',.016,f([[0,.80],[.34,.82],[.21,.575]]));
    d.fill('paint',poly([[0,1.10],[1.12,1.10],[1.02,1.19],[.84,1.37],[.3,1.42],[0,1.42]]));d.stroke('black',.030,poly([[.84,1.38],[.62,1.33],[.25,1.15]]));d.fill('lamp',poly([[0,.95],[.17,.935],[.58,.80],[.17,.845],[0,.85]]));d.stroke('sig',.016,poly([[.0,.905],[.17,.90],[.42,.83]]));d.stroke('silver',.020,poly([[1.33,.42],[1.55,.33],[3.3,.295]]))},
  carnival(d,L){const f=p=>poly(p.map(([x,y])=>[L-x,y]));d.stroke('black',.022,f([[0,.96],[.55,1.01]]));d.fill('head',f([[0,.95],[.52,.99],[.40,.93],[.24,.88],[.22,.64],[0,.60]]));d.stroke('drl',.016,f([[0,.945],[.40,.965]]));for(const y of[.86,.79,.72])d.rect('beam',L-.21,y-.02,.05,.04,.006);
    d.fill('silver',poly([[1.62,1.665],[1.38,1.62],[1.14,1.28],[1.14,1.225],[1.42,1.225],[1.50,1.30]]));for(let i=0;i<4;i++)for(let k=0;k<3;k++)d.stroke('lo',.010,poly([[1.28+k*.045+i*.02,1.34+i*.05],[1.30+k*.045+i*.02,1.355+i*.05]]));d.stroke('black',.022,poly([[.28,1.155],[1.42,1.155]]));d.fill('lamp',poly([[0,1.19],[.30,1.18],[.24,1.11],[.10,1.10],[.09,.88],[0,.85]]));d.stroke('sig',.024,poly([[0,1.168],[.25,1.162]]));d.stroke('sig',.022,poly([[.05,1.15],[.05,.90]]));d.stroke('silver',.026,poly([[1.6,.36],[1.75,.395],[3.35,.395],[3.5,.36]]))},
  ray(d,L){const f=p=>poly(p.map(([x,y])=>[L-x,y]));d.fill('head',f([[0,.96],[.16,1.0],[.26,.95],[.18,.70],[0,.67]]));d.stroke('drl',.022,f([[0,.95],[.15,.97],[.22,.92],[.14,.72],[0,.70]]));
    d.fill('paint',poly([[.30,1.10],[.48,1.10],[.48,1.53],[.30,1.53]]));d.fill('black',poly([[0,1.10],[.28,1.09],[.375,1.02],[.30,.93],[.14,.81],[0,.80]]));d.rect('lamp',0,.96,.12,.11,.02);d.rect('lamp',0,.82,.10,.10,.02);d.rect('slat',0,.925,.25,.034,.006);d.stroke('sig',.024,poly([[0,1.055],[.10,1.055],[.10,.98]]));d.stroke('sig',.024,poly([[0,.84],[.085,.84],[.085,.90]]));d.stroke('black',.022,poly([[.14,.685],[.72,.685]]))},
};
// 모서리를 돌아 옆 램프와 만나는 부분: [종류, 도형]
const EXT={front:{k5:['head',[[.80,.725],[1.05,.74],[1.05,.59],[.80,.56]]],ev3:['head',[[.85,.93],[1.05,.935],[1.05,.605],[.85,.605]]],ev5:['head',[[.86,1.0],[1.05,.985],[1.05,.68],[.86,.66]]],ev6:['head',[[.88,.78],[1.05,.805],[1.05,.56],[.88,.55]]],carnival:['head',[[.90,.93],[1.05,.96],[1.05,.61],[.90,.58]]],ray:['head',[[.68,.96],[1.05,1.0],[1.05,.69],[.67,.67]]]},
  rear:{k5:['lamp',[[.80,.865],[1.05,.867],[1.05,.55],[.86,.54]]],ev3:['black',[[.80,1.08],[1.05,1.08],[1.05,.74],[.84,.72]]],ev5:['lamp',[[.86,1.075],[1.05,1.075],[1.05,.79],[.86,.78]]],ev6:['lamp',[[.84,.95],[1.05,.93],[1.05,.845],[.84,.86]]],carnival:['lamp',[[.90,1.19],[1.05,1.185],[1.05,.86],[.90,.84]]],ray:['black',[[.70,1.10],[1.05,1.10],[1.05,.80],[.70,.78]]]}};
const lerpAt=(a,s)=>{if(s<=a[0][0])return a[0][1];for(let i=1;i<a.length;i++)if(s<=a[i][0]){const t=(s-a[i-1][0])/(a[i][0]-a[i-1][0]);return a[i-1][1]+(a[i][1]-a[i-1][1])*t*t*(3-2*t)}return a[a.length-1][1]};

function body(sp,N=76,lite=false){
  const {L,W}=sp,y0=sp.top[0][1]-.02;
  const pts=new T.CatmullRomCurve3(sp.top.map(p=>new T.Vector3(p[0],p[1],0)),false,'centripetal').getSpacedPoints(N);
  const Hm=Math.max(...sp.top.map(p=>p[1]));
  const plan=[[0,.865],[.04,.915],[.12,.955],[.35,.985],[1.0,1],[L-1.2,1],[L-.6,.985],[L-.30,.95],[L-.12,.895],[L,.80]];
  sp.plan=s=>lerpAt(plan,s);
  sp.backAt=y=>{let m=9;for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i];if(a.x<.6&&(a.y-y)*(b.y-y)<=0)m=Math.min(m,a.x+(b.x-a.x)*(y-a.y)/((b.y-a.y)||1))}return m>8?0:m};
  sp.topAt=s=>{let y=0;for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i];if((a.x<=s&&b.x>=s)||(b.x<=s&&a.x>=s)){const t=Math.abs(b.x-a.x)<1e-5?0:(s-a.x)/(b.x-a.x);y=Math.max(y,a.y+(b.y-a.y)*t)}}return y};
  sp.teAt=s=>{const y=sp.topAt(s),h=W/2*lerpAt(plan,s),bl=lerpAt(sp.belt,s),k=Math.min(1,(y-Math.min(bl,y))/Math.max(.1,Hm-bl));return h*.925+(W/2*sp.roof-h*.925)*k}; // 윗면의 반폭
  const [ra,fa,rw]=sp.wheels,bmp=(x,c,w)=>{const t=(x-c)/w;return Math.exp(-t*t*t*t)},R=lite?[0,2,4,6,8,10,11,13,15,16,18,19]:[...Array(20).keys()],hn=R.length,M=hn*2-1,pos=[];
  for(const p of pts){
    const lip=p.y<.50&&(p.x<.15||p.x>L-.15),h=W/2*lerpAt(plan,lip?(p.x<1?Math.min(p.x,.012):Math.max(p.x,L-.012)):p.x),b=Math.min(lerpAt(sp.belt,p.x),p.y),g=p.y-b,k=Math.min(1,g/Math.max(.1,Hm-lerpAt(sp.belt,p.x)));
    const te=h*.925+(W/2*sp.roof-h*.925)*k,H=b-y0,c=.018,up=(t,o)=>h*.925+(te-h*.925)*t+o*k;
    // 문 아래는 안으로 들어가고, 바퀴 위 펜더는 부풀고, 어깨선에서 한 번 꺾인다
    const door=.030*bmp(p.x,(ra+fa)/2,(fa-ra)/2-rw*.75),fen=.016*(bmp(p.x,ra,rw+.24)+bmp(p.x,fa,rw+.24)),end=Math.min(1,Math.min(p.x,L-p.x)/.35);
    const w=(t,q)=>[h*(q-door*Math.max(0,1-Math.abs(t-.42)/.36)+fen*Math.max(0,1-Math.abs(t-.55)/.5)),y0+H*t],cr=.006*end;
    const full=[[h*.86,y0],w(.03,.925),w(.10,.962),w(.20,.972),w(.32,.974),w(.45,.980),w(.57,.990),w(.68,.998),[w(.755,1.0)[0]+cr,y0+H*.755],w(.80,.990),w(.90,.976),[h*.958,b-Math.min(.02,H*.05)],[h*.928,b+Math.min(.010,g)],[up(.30,.016),b+g*.30],[up(.62,.018),b+g*.62],[up(.90,.008),b+g*.86],[te*.955,b+g*.955],[te*.82,p.y+c*.25-g*.004],[te*.48,p.y+c*.80],[0,p.y+c]];
    const half=R.map(i=>full[i]);
    for(let j=0;j<M;j++){const q=j<hn?half[j]:half[2*hn-2-j],sx=j<hn?-1:1;pos.push(q[0]*sx,q[1],L/2-p.x)}
  }
  const idx=[];for(let i=0;i<N;i++)for(let j=0;j<M-1;j++){const a=i*M+j,b=a+1,c=a+M,d=c+1;idx.push(a,b,c,b,d,c)}
  let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
  // 바깥을 보는지 확인
  {const n=g.attributes.normal,m=Math.floor(N/2)*M+hn-1;if(n.getY(m)<0){for(let i=0;i<idx.length;i+=3){const t=idx[i];idx[i]=idx[i+1];idx[i+1]=t}g.setIndex(idx);g.computeVertexNormals()}}
  g=g.toNonIndexed();
  const P=g.attributes.position,Q=g.attributes.normal,bins=[[],[],[],[]];
  // 네모 한 칸(삼각형 둘)씩 어느 그림을 입힐지 정한다. 앞뒤 끝 16cm는 앞/뒤 그림이 모서리를 돌아간다
  for(let i=0;i<P.count;i+=6){let nx=0,nz=0,z=0,yy=0,zm=0;for(let k=i;k<i+6;k++){nx+=Q.getX(k)/6;nz+=Q.getZ(k)/6;z+=P.getZ(k)/6;yy+=P.getY(k)/6;zm=Math.max(zm,Math.abs(P.getZ(k)))}
    const e=L/2-Math.abs(z),k=yy<y0+.015?0:e<.17&&yy<1.25?(z>0?1:2):Math.abs(nx)>.60?0:nz>.14?1:nz<-.14?2:3;bins[k].push(i,i+3)}
  const op=[],on=[],ou=[],out=new T.BufferGeometry();let st=0;
  bins.forEach((b,k)=>{for(const i of b)for(let v=i;v<i+3;v++){const x=P.getX(v),y=P.getY(v),z=P.getZ(v);op.push(x,y,z);on.push(Q.getX(v),Q.getY(v),Q.getZ(v));
      if(k===0)ou.push((L/2-z)/L,y/1.9);else ou.push((x+1.05)/2.1,y/1.9)}
    out.addGroup(st,b.length*3,k);st+=b.length*3});
  out.setAttribute('position',new T.Float32BufferAttribute(op,3));out.setAttribute('normal',new T.Float32BufferAttribute(on,3));out.setAttribute('uv',new T.Float32BufferAttribute(ou,2));
  return out;
}

function sideMaps(sp,name){
  const {L}=sp,d=sheet(L,1.9,1280/L,0),[ra,fa,r]=sp.wheels,bt=s=>lerpAt(sp.belt,s),y0=sp.top[0][1];
  d.rect('paint',0,0,L,1.9);
  const g0=(g,a,b,A,B)=>{const q=g.createLinearGradient(0,a,0,b);q.addColorStop(0,A);q.addColorStop(1,B);g.fillStyle=q;g.fillRect(0,Math.min(a,b),L,Math.abs(b-a))};
  d.clip(g=>g.rect(0,0,L,1.9),g=>{g0(g,y0,y0+.42,'rgba(8,9,11,.50)','rgba(8,9,11,0)'); // 아래로 갈수록 어둡고, 흙먼지가 조금 묻어 있다
    for(let i=0;i<420;i++){const x=(i*.6180339%1)*L,y=y0+.02+((i*.7548777)%1)**2*.32;g.fillStyle=`rgba(${i%2?'150,140,125':'20,20,20'},${.05+.09*((i*.33)%1)})`;g.fillRect(x,y,.012+.02*((i*.47)%1),.005)}});
  for(const[k,w,o]of[['lo',.022,.012],['hi',.010,-.004]])d.stroke(k,w,g=>{for(let x=.22,i=0;x<L-.42;x+=.1,i++){const y=y0+(bt(x)-y0)*.755-o;i?g.lineTo(x,y):g.moveTo(x,y)}});
  if(sp.clad)for(const a of[ra,fa])d.fill('clad',g=>g.arc(a,r,r+.115,0,7));else for(const a of[ra,fa]){d.stroke('lo',.03,g=>g.arc(a,r,r+.085,0,Math.PI));d.stroke('hi',.007,g=>g.arc(a,r,r+.066,0,Math.PI))}
  d.rect(sp.clad?'clad':'black',ra,0,fa-ra,y0+(sp.clad?.14:.05));
  for(const [a,b] of[[0,ra-r-.02],[fa+r+.02,L]])d.rect(sp.clad||sp.suv?'clad':'black',a,0,b-a,y0+(sp.clad?.24:sp.suv?.18:.12));
  // 옆 유리
  const up=[],dn=[];for(let s=.25;s<L-.6;s+=.04){const t=sp.topAt(s)-.095,b=bt(s)+.03;if(t-b>.05){up.push([s,t]);dn.unshift([s,b])}}
  const dlo=up.concat(dn);d.fill('black',poly(dlo));
  const c=(ra+fa)/2+.02,s0=up[0][0],s1=up[up.length-1][0];
  const pane=(a,b)=>{const u=up.filter(p=>p[0]>=a&&p[0]<=b).map(p=>[p[0],p[1]-.02]),w=dn.filter(p=>p[0]>=a&&p[0]<=b).map(p=>[p[0],p[1]+.015]);if(u.length>2)d.fill('glass',poly(u.concat(w)))};
  pane(s0+.10,ra-.02+(sp.suv?.1:0));pane(ra+.06+(sp.suv?.1:0),c-.05);pane(c+.05,s1-.06);
  // 유리 너머로 비치는 실내: 반대편 창의 빛, 좌석과 머리 받침
  d.clip(poly(dlo),g=>{const yb=bt(L/2),yt=sp.topAt(L*.45);const q=g.createLinearGradient(0,yb,0,yt);q.addColorStop(0,'rgba(70,84,94,.10)');q.addColorStop(.45,'rgba(112,130,142,.42)');q.addColorStop(1,'rgba(10,14,18,.2)');
    for(const[a,b]of[[s0+.22,ra+.0],[ra+.16,c-.14],[c+.14,s1-.35]])if(b>a){g.fillStyle=q;g.beginPath();g.roundRect(a,yb+.05,b-a,Math.max(.05,yt-yb-.24),.05);g.fill()}
    g.fillStyle='#090c0f';for(const x of[c+.24,ra+.42]){g.beginPath();g.roundRect(x-.13,yb-.1,.24,.24,.06);g.fill();g.beginPath();g.roundRect(x-.10,yb+.17,.15,.17,.05);g.fill();g.fillRect(x-.05,yb+.1,.05,.1)}
    g.fillStyle='rgba(6,8,10,.95)';g.fillRect(c-.05,0,.10,1.9);g.fillRect(ra+.0+(sp.suv?.1:0)-.02,0,.07,1.9);
    g.save();g.fillStyle='rgba(215,230,240,.10)';g.beginPath();for(const x of[c+.35,ra+.7]){g.moveTo(x,yb);g.lineTo(x+.16,yb);g.lineTo(x+.42,yt);g.lineTo(x+.26,yt);g.closePath()}g.fill();g.restore()});
  if(sp.trim)d.stroke('chrome',.014,g=>{poly(dlo)(g);g.closePath()});
  // 문
  const fd=fa-r-.20,rd=ra+r*.55;
  d.stroke('seam',.009,g=>{g.moveTo(fd+.03,bt(fd));g.lineTo(fd,y0+.18);g.lineTo(c,y0+.14);g.lineTo(c,bt(c));g.moveTo(c,y0+.14);g.lineTo(rd+.28,y0+.16);g.quadraticCurveTo(rd+.16,.72,rd-.02,bt(rd))});
  if(name==='carnival'||name==='ray')d.stroke('seam',.012,poly([[.35,bt(1)-.10],[c-.2,bt(1)-.10]]));
  for(const h of[c+.10,rd+.22]){d.fill('lo',g=>g.ellipse(h+.105,bt(h)-.135,.115,.042,0,0,7));d.rect(sp.trim?'chrome':'paint',h,bt(h)-.14,.21,.028,.014)}
  d.stroke('seam',.006,g=>g.roundRect(ra-.02,bt(ra)-.27,.17,.16,.03)); // 주유구·충전구
  d.stroke('seam',.008,g=>{g.moveTo(fa+r*.55,r+r+.05);g.lineTo(fa+r*.9,bt(fa+.3)-.05);g.moveTo(ra-r*.8,r*2);g.lineTo(Math.max(.12,ra-r*1.6),y0+.30)});
  d.stroke('hi',.004,g=>{g.moveTo(c+.008,y0+.16);g.lineTo(c+.008,bt(c)-.02)});
  for(const h of[c+.10,rd+.22])d.stroke('seam',.005,g=>g.roundRect(h,bt(h)-.14,.21,.028,.014));
  // 옆으로 감기는 램프
  if(name==='g80'||name==='gv80'){for(const y of name==='g80'?[.79,.885]:[.94,1.055]){d.rect('lamp',0,y,.42,.062,.02);d.stroke('sig',.024,poly([[0,y+.03],[.40,y+.03]]))}for(const y of name==='g80'?[.61,.70]:[.78,.885]){d.rect('head',L-(name==='g80'?.52:.50),y-.026,.52,.062,.02);d.stroke('drl',.018,poly([[L-.48,y+.014],[L,y+.014]]))}}
  else SIDE[name](d,L);
  for(const a of[ra,fa])d.cut(g=>g.arc(a,r+.005,r+.045,0,7));
  d.cut(g=>g.rect(0,0,L,.10));
  return d.maps();
}
function endMaps(sp,name,front){
  const d=sheet(2.1,1.9,720/2.1,-1.05),y0=sp.top[0][1],[a,b,w0,w1]=front?sp.fg:sp.rg;
  d.rect('paint',-1.05,0,2.1,1.9);
  d.rect(sp.clad||sp.suv?'clad':'black',-1.05,0,2.1,y0+(sp.clad?.24:sp.suv?.18:.12));
  const gl=[[-w0,a],[w0,a],[w1,b],[-w1,b]];
  d.stroke('black',.07,g=>{poly(gl)(g);g.closePath()});d.fill('glass',poly(gl));
  d.clip(g=>g.rect(-1.05,0,2.1,a-.05),g=>{const q=g.createLinearGradient(0,y0,0,y0+.45);q.addColorStop(0,'rgba(8,9,11,.42)');q.addColorStop(1,'rgba(8,9,11,0)');g.fillStyle=q;g.fillRect(-1.05,0,2.1,1.9)});
  d.clip(poly(gl),g=>{const H=b-a,q=g.createLinearGradient(0,a,0,b);q.addColorStop(0,'rgba(60,72,80,.15)');q.addColorStop(.55,'rgba(120,138,150,.40)');q.addColorStop(1,'rgba(8,11,14,.5)');g.fillStyle=q;g.beginPath();g.roundRect(-w1*.80,a+H*.28,w1*1.6,H*.50,.05);g.fill(); // 실내: 반대편 유리, 좌석, 머리 받침
    g.fillStyle='#080b0e';const seat=(x,w,h)=>{g.beginPath();g.roundRect(x-w/2,a-.1,w,.1+H*h*.62,.05);g.fill();g.beginPath();g.roundRect(x-w*.27,a+H*h*.66,w*.54,H*.26,.045);g.fill();g.fillRect(x-w*.12,a+H*h*.5,w*.05,H*.2);g.fillRect(x+w*.07,a+H*h*.5,w*.05,H*.2)};
    if(front){for(const x of[-.36,.36])seat(x,.42,.62);g.beginPath();g.roundRect(-.10,b-.12,.20,.075,.02);g.fill();g.fillRect(-w0,a-.02,w0*2,.07);g.strokeStyle='#050708';g.lineWidth=.018;g.beginPath();g.arc(.36,a+.02,.15,.2,2.95);g.stroke()}
    else{for(const x of[-.40,.40])seat(x,.44,.66);seat(0,.30,.44);g.strokeStyle='rgba(190,130,80,.16)';g.lineWidth=.003;g.beginPath();for(let y=a+.05;y<b-.03;y+=.034){g.moveTo(-w0,y);g.lineTo(w0,y)}g.stroke()}
    g.fillStyle='rgba(215,230,240,.09)';g.beginPath();g.moveTo(-w0*.7,a);g.lineTo(-w0*.35,a);g.lineTo(-w1*.05,b);g.lineTo(-w1*.45,b);g.fill();g.beginPath();g.moveTo(w0*.1,a);g.lineTo(w0*.18,a);g.lineTo(w1*.5,b);g.lineTo(w1*.4,b);g.fill()});
  const ext=q=>{if(q)both(s=>d.fill(q[0],poly(mir(q[1],s))))};
  if(front){d.stroke('seam',.007,poly([[-.80,.80],[-.72,a-.06]]));d.stroke('seam',.007,poly([[.80,.80],[.72,a-.06]]));
    const gn=sp.fp==null;if(gn)d.stroke('seam',.009,g=>{g.moveTo(-.86,.80);g.quadraticCurveTo(0,sp.suv?.99:.80,.86,.80)}); // 후드 틈
    ext(EXT.front[name]);FRONT[name](d);both(s=>{for(const[x,y,q]of LENS[name])d.lens(x*s,y,q)});
    if(gn)d.rect('black',-.60,y0+.03,1.2,.10,.03);if(gn)d.clip(g=>g.roundRect(-.60,y0+.03,1.2,.10,.03),g=>{g.strokeStyle='rgba(140,148,155,.5)';g.lineWidth=.006;g.beginPath();for(let y=y0+.05;y<y0+.13;y+=.025){g.moveTo(-.6,y);g.lineTo(.6,y)}g.stroke()});
    
    {const y=sp.fp??(name==='g80'?.36:.44),t=plateTex(sp.ev?1:0).image;d.rect('grey',-.285,y-.066,.57,.132,.008);d.image(t,-.275,y-.058,.55,.116,1)}}
  else{ext(EXT.rear[name]);REAR[name](d);const gn=sp.fp==null;
    if(gn){
    d.rect('lo',-.33,sp.plate-.09,.66,.18,.03);d.stroke('seam',.006,g=>g.roundRect(-.33,sp.plate-.09,.66,.18,.03));d.stroke('hi',.005,poly([[-.30,sp.plate-.093],[.30,sp.plate-.093]])); // 번호판 자리
    d.stroke('seam',.008,g=>{g.moveTo(-.90,y0+.36);g.quadraticCurveTo(0,y0+.30,.90,y0+.36)});d.stroke('hi',.006,g=>{g.moveTo(-.90,y0+.352);g.quadraticCurveTo(0,y0+.292,.90,y0+.352)}); // 범퍼 이음
    d.rect('black',-.52,y0+.0,1.04,.11,.03);d.clip(g=>g.rect(-.52,y0,1.04,.11),g=>{g.fillStyle='#2b2e32';for(let x=-.42;x<.45;x+=.14)g.fillRect(x-.006,0,.012,1)});
    both(s=>{for(const x of[.42,.72])d.stroke('seam',.005,g=>g.arc(x*s,y0+.24,.014,0,7))});if(name==='g80'){d.stroke('chrome',.018,poly([[-.74,y0+.17],[-.20,y0+.13],[0,y0+.06],[.20,y0+.13],[.74,y0+.17]]))}else both(s=>{d.rect('tip',s>0?.54:-.72,y0+.015,.18,.065,.02);d.rect('head0',s>0?.555:-.705,y0+.027,.15,.041,.014)});}else{d.stroke('seam',.006,g=>g.roundRect(-.30,sp.plate-.075,.60,.15,.012))}
    d.stroke('sig',.016,poly([[-.16,b+.025],[.16,b+.025]]));if(sp.suv)d.stroke('clad',.012,poly([[0,a+.02],[.34,a+.06]]));
    if(gn)both(s=>d.rect('lamp',s>0?.62:-.80,y0+.10,.18,.03,.01))}
  return d.maps();
}

// 바퀴: 타이어 옆면, 브레이크 디스크, 휠을 한 장에 그린다. 네 가지 모양
const RIM={k5:4,g80:0,gv80:1,ev3:2,ev5:5,ev6:3,carnival:2,ray:3};
const rims=[0,1,2,3,4,5].map(k=>{const n=384,h=n/2,mk=()=>{const c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d');g.translate(h,h);return g},g=mk(),o=mk(),R=h-2,ring=(g,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(0,0,R*r,0,7);g.fill()};
  g.fillStyle='#101112';g.fillRect(-h,-h,n,n);o.fillStyle='rgb(0,225,0)';o.fillRect(-h,-h,n,n);
  for(const[r,c]of[[.97,'#191a1c'],[.93,'#131415'],[.90,'#1c1d1f'],[.80,'#141516'],[.765,'#202224']])ring(g,r,c);
  g.strokeStyle='#27292c';g.lineWidth=5;for(const a of[.4,3.5]){g.setLineDash([9,5,4,6,13,5]);g.beginPath();g.arc(0,0,R*.85,a,a+1.1);g.stroke()}g.setLineDash([]);
  ring(g,.735,'#07080a');ring(o,.735,'rgb(0,150,0)');
  {const q=g.createRadialGradient(0,0,R*.2,0,0,R*.56);q.addColorStop(0,'#3c4044');q.addColorStop(.5,'#6b7074');q.addColorStop(1,'#4a4e52');ring(g,.56,q);ring(g,.27,'#1a1c1e');g.fillStyle='#24272b';g.beginPath();g.arc(0,0,R*.62,-.6,.45);g.arc(0,0,R*.36,.45,-.6,true);g.fill()} // 디스크와 캘리퍼
  const sh=g.createRadialGradient(0,0,R*.3,0,0,R*.74);sh.addColorStop(0,'rgba(0,0,0,.25)');sh.addColorStop(1,'rgba(0,0,0,.7)');ring(g,.735,sh);
  const spoke=(pts,c0,c1)=>{const path=q=>{q.beginPath();pts.forEach((p,i)=>i?q.lineTo(p[0]*R,p[1]*R):q.moveTo(p[0]*R,p[1]*R));q.closePath()};g.save();g.shadowColor='rgba(0,0,0,.9)';g.shadowBlur=9;g.shadowOffsetY=4;const xs=pts.map(p=>p[0]*R),l=g.createLinearGradient(Math.min(...xs),0,Math.max(...xs),0);l.addColorStop(0,c0);l.addColorStop(.18,'#f0f2f4');l.addColorStop(.42,c1);l.addColorStop(.85,c1);l.addColorStop(1,'#33373b');g.fillStyle=l;path(g);g.fill();g.restore();g.strokeStyle='rgba(15,17,19,.6)';g.lineWidth=1.5;path(g);g.stroke();o.fillStyle='rgb(0,70,215)';path(o);o.fill()};
  const turn=(m,f)=>{for(let i=0;i<m;i++){f(i);g.rotate(2*Math.PI/m);o.rotate(2*Math.PI/m)}};
  if(k===0)turn(5,()=>{for(const s of[-1,1])spoke([[s*.03,-.12],[s*.085+.03,-.72],[s*.085+s*.06,-.72],[s*.10,-.12]].map(([x,y])=>[x+(y<-.5?s*.05:0),y]),'#80868c','#b4babf')});
  if(k===1)turn(10,i=>spoke([[-.035,-.14],[i%2?-.10:-.02,-.72],[i%2?-.03:.06,-.72],[.035,-.14]],'#6f757b','#a6acb2'));
  const dk=(pts)=>{g.fillStyle='#1b1d20';g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0]*R,p[1]*R):g.moveTo(p[0]*R,p[1]*R));g.closePath();g.fill();g.strokeStyle='#33373b';g.lineWidth=2;g.stroke()};
  if(k===2)turn(4,()=>{spoke([[-.24,-.20],[-.24,-.68],[.24,-.68],[.24,-.20]],'#8a9096','#b9bec3');dk([[-.13,-.10],[-.13,-.70],[.13,-.70],[.13,-.10]]);dk([[-.19,-.16],[-.19,-.30],[.19,-.30],[.19,-.16]])});
  if(k===3)turn(6,()=>{dk([[-.12,-.10],[-.17,-.50],[.17,-.50],[.12,-.10]]);spoke([[0,-.44],[-.20,-.69],[.20,-.69]],'#8a9096','#c3c8cc');dk([[-.05,-.30],[-.05,-.58],[.05,-.58],[.05,-.30]])});
  if(k===4)turn(5,()=>{spoke([[-.05,-.12],[-.24,-.70],[-.13,-.725],[.06,-.14]],'#70767c','#aeb4b9');spoke([[.0,-.30],[.16,-.71],[.22,-.69],[.06,-.24]],'#8a9096','#d0d4d8');dk([[-.14,-.52],[.10,-.71],[.02,-.72],[-.17,-.60]])});
  if(k===5)turn(3,()=>{dk([[-.20,-.10],[-.34,-.62],[.10,-.71],[.30,-.40],[.20,-.10]]);spoke([[-.30,-.44],[-.36,-.62],[.12,-.71],[.02,-.56]],'#8a9096','#bcc1c6');spoke([[.16,-.56],[.24,-.67],[.42,-.42],[.32,-.34]],'#5b6066','#83898f')});
  g.lineWidth=R*.035;g.strokeStyle='#c2c7cb';g.beginPath();g.arc(0,0,R*.725,0,7);g.stroke();g.lineWidth=2;g.strokeStyle='#4a4f54';g.beginPath();g.arc(0,0,R*.700,0,7);g.stroke();o.lineWidth=R*.035;o.strokeStyle='rgb(0,60,215)';o.beginPath();o.arc(0,0,R*.725,0,7);o.stroke();
  const hb=g.createRadialGradient(-R*.04,-R*.05,2,0,0,R*.17);hb.addColorStop(0,'#d5d9dc');hb.addColorStop(1,'#7d8389');ring(g,.165,hb);ring(o,.165,'rgb(0,80,200)');for(let i=0;i<5;i++){const a=i*1.2566+.3;g.fillStyle='#1d2023';g.beginPath();g.arc(Math.cos(a)*R*.115,Math.sin(a)*R*.115,R*.021,0,7);g.fill()}ring(g,.07,'#2a2d31');
  const t=(q,c)=>{const x=new T.CanvasTexture(q.canvas);x.colorSpace=c?T.SRGBColorSpace:T.NoColorSpace;x.anisotropy=4;return x},map=t(g,1),orm=t(o,0);return{map,orm,m:new T.MeshStandardMaterial({map,roughnessMap:orm,metalnessMap:orm,roughness:1,metalness:1})}});
// 타이어 어깨는 둥글고 휠은 안으로 들어가 있다. seg가 작으면 주차된 차용
function wheelGeo(r,seg=28){const lite=seg<20,pr=lite?[[0,.066],[.72,.092],[.80,.1125],[.94,.104],[1,.074]]:[[0,.060],[.30,.056],[.66,.070],[.735,.098],[.80,.112],[.90,.1115],[.965,.096],[1,.070]],P=[...pr,...pr.map(([a,b])=>[a,-b]).reverse()],p=[],u=[],I=[],m=P.length;
  for(let i=0;i<=seg;i++){const a=i/seg*2*Math.PI,c=Math.cos(a),s=Math.sin(a);for(const[q,x]of P){p.push(x,c*q*r,s*q*r);x>0?u.push(.5-s*q*.49,.5+c*q*.49):u.push(.5-s*.495,.5+c*.495)}}
  for(let i=0;i<seg;i++)for(let j=0;j<m-1;j++){const a=i*m+j,b=a+1,c=a+m,d=c+1;I.push(a,b,c,b,d,c)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(I);g.computeVertexNormals();if(g.attributes.normal.getX(1)<0){for(let i=0;i<I.length;i+=3){const t=I[i];I[i]=I[i+1];I[i+1]=t}g.setIndex(I);g.computeVertexNormals()}return g}
// 모서리가 둥근 상자(사이드미러 몸통)
function blob(w,h,d,a=20,b=14){const g=new T.SphereGeometry(1,a,b),P=g.attributes.position,k=x=>Math.sign(x)*Math.abs(x)**.62;for(let i=0;i<P.count;i++){const z=P.getZ(i);P.setXYZ(i,k(P.getX(i))*w*(1-.12*Math.max(0,-z)),k(P.getY(i))*h*(1-.15*Math.max(0,-z)),(z>0?Math.min(.42,z):z)*d)}g.computeVertexNormals();return g}
function join(L){const p=[],n=[],u=[],v=new T.Vector3();for(const[g,m]of L){const q=new T.Matrix3().getNormalMatrix(m),P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv,I=g.index;for(let i=0;i<(I?I.count:P.count);i++){const k=I?I.getX(i):i;v.fromBufferAttribute(P,k).applyMatrix4(m);p.push(v.x,v.y,v.z);v.fromBufferAttribute(N,k).applyMatrix3(q).normalize();n.push(v.x,v.y,v.z);u.push(U.getX(k),U.getY(k))}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));return g}
const at4=(x,y,z,rx=0,ry=0,rz=0,k=1)=>new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(k,k,k));
// 차체 밖으로 나온 것들: 사이드미러(도장), 받침·안테나·지붕 레일·와이퍼(검정), 거울 유리
function extras(sp,lite){const{L,W}=sp,[ra,fa]=sp.wheels,my=lerpAt(sp.belt,fa-.85)+.10,mz=L/2-fa+.74,sm=[],bk=[],gl=[],top=x=>sp.topAt(x);
  for(const s of[-1,1]){const x=s*(W/2+.075);sm.push([blob(.118,.078,.085,lite?8:16,lite?5:10),at4(x,my,mz)]);bk.push([new T.BoxGeometry(.13,.028,.055),at4(s*(W/2-.02),my-.068,mz-.01,0,0,s*.25)],[blob(.112,.02,.075,lite?6:10,lite?3:6),at4(x,my-.066,mz)]);gl.push([new T.PlaneGeometry(.195,.118),at4(x,my,mz+.0365)])}
  {const g=new T.BufferGeometry(),h=.075,l=.20,w=.02;g.setAttribute('position',new T.Float32BufferAttribute([-w,0,l/2,w,0,l/2,0,h,l/2-.02, -w,0,l/2,0,h,l/2-.02,-w*.4,0,-l/2, w,0,l/2,w*.4,0,-l/2,0,h,l/2-.02],3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(18),2));g.computeVertexNormals();let a=.3;while(a<2&&top(a)<sp.rg[1]+.0)a+=.02;const s=a+.32;bk.push([g,at4(0,top(s)+.012,L/2-s,Math.atan2(top(s+.1)-top(s-.1),.2))])}
  if(sp.suv&&L>4&&!lite){let a=.3,b=L-1;while(top(a)<Math.max(...sp.top.map(p=>p[1]))-.07)a+=.02;while(top(b)<Math.max(...sp.top.map(p=>p[1]))-.07)b-=.02;const n=9;for(const s of[-1,1])for(let i=0;i<n;i++){const u=a+(b-a)*i/n,v=a+(b-a)*(i+1)/n,y0=top(u)+.014,y1=top(v)+.014;bk.push([new T.BoxGeometry(.026,.026,Math.hypot(v-u,y1-y0)+.01),at4(s*sp.teAt((u+v)/2)*.90,(y0+y1)/2,L/2-(u+v)/2,Math.atan2(y1-y0,v-u))])}}
  const dk=[[new T.BoxGeometry(W*.60,.62,L*.88),at4(0,.52,0)],[new T.BoxGeometry(W*.80,.02,L*.90),at4(0,sp.top[0][1]+.03,0)]]; // 안쪽 어둠: 속, 바닥, 바퀴집(안쪽 면만 보인다)
  for(const a of[ra,fa]){const q=sp.wheels[2]+.052,g=new T.CylinderGeometry(q,q,W*.945,lite?10:18,1,true,-.6,Math.PI+1.2);g.rotateZ(Math.PI/2);const I=g.index;for(let i=0;i<I.count;i+=3){const t=I.getX(i);I.setX(i,I.getX(i+1));I.setX(i+1,t)}{const P=g.attributes.position;for(let i=0;i<P.count;i++)P.setX(i,Math.sign(P.getX(i))*W/2*sp.plan(a-P.getZ(i))*.999)}dk.push([g,at4(0,sp.wheels[2],L/2-a)])}
  return{sm:join(sm),bk:join(bk),gl:join(gl),dk:join(dk)}}
const blackG=new T.MeshStandardMaterial({color:'#0d0e10',roughness:.32,side:T.DoubleSide}),glassMi=new T.MeshStandardMaterial({color:'#7d8890',roughness:.06,metalness:1});
const darkM=new T.MeshBasicMaterial({color:'#040506'});
export const radial=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.18,'rgba(255,255,255,.45)');r.addColorStop(.5,'rgba(255,255,255,.10)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,128,128);return new T.CanvasTexture(c)})();
const shadowTex=(()=>{const c=document.createElement('canvas');c.width=128;c.height=256;const g=c.getContext('2d');g.filter='blur(11px)';g.fillStyle='rgba(0,0,0,.92)';g.fillRect(26,24,76,208);return new T.CanvasTexture(c)})();
export function flare(color,size,op=1){const s=new T.Sprite(new T.SpriteMaterial({map:radial,color,blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity:op}));s.scale.set(size,size,1);return s}
function plateTex(ev){const c=document.createElement('canvas');c.width=256;c.height=56;const g=c.getContext('2d');g.fillStyle=ev?'#8fcbe9':'#f3f3ef';g.fillRect(0,0,256,56);g.strokeStyle='#22252a';g.lineWidth=3;g.strokeRect(3,3,250,50);g.fillStyle='#14161a';g.font='700 40px "Noto Sans KR","Malgun Gothic",sans-serif';g.textAlign='center';g.fillText('000가 0000',128,43);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
var plates=null;

const patch=m=>{m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader
  .replace('#include <map_fragment>',`vec4 smp=texture2D(map,vMapUv);float pm=texture2D(roughnessMap,vRoughnessMapUv).b;diffuseColor.rgb=smp.rgb*mix(vec3(1.),diffuse,pm);diffuseColor.a*=smp.a;`)
  .replace('#include <metalnessmap_fragment>',`float metalnessFactor=pm*.28;`)};m.customProgramCacheKey=()=>'carpaint';return m};
const cache={};
function kit(name){
  if(cache[name])return cache[name];
  const sp=SPEC[name],geo=body(sp),S=sideMaps(sp,name),R=endMaps(sp,name,false),F=endMaps(sp,name,true);
  const mat=(m,o={})=>patch(new T.MeshPhysicalMaterial({map:m.map,roughnessMap:m.orm,clearcoatMap:m.orm,clearcoat:1,clearcoatRoughness:.06,roughness:1,emissiveMap:m.emi,emissive:'#fff',emissiveIntensity:.5,...o}));
  return cache[name]={sp,geo,geoL:body(sp,30,true),lite:{},mats:[mat(S,{alphaTest:.5,side:T.DoubleSide}),mat(R),mat(F),mat(S)],wheel:wheelGeo(sp.wheels[2],22),ex:extras(sp,false)};
}
// 지붕·후드·트렁크에 쌓인 눈. 가장자리는 차체 속에 묻혀 둥글게 보인다. 눈 오는 날에만 켠다
export const snowM=new T.MeshStandardMaterial({color:'#f2f5f9',roughness:.95,envMapIntensity:.75});snowM.visible=false;
export function snowGeo(name){
  const K=kit(name);if(K.snow)return K.snow;const sp=K.sp,{L}=sp,P=[],I=[];
  const cap=(s0,s1,h)=>{const n=18,m=14,o=P.length/3;
    for(let i=0;i<=n;i++){const u=i/n,s=s0+(s1-s0)*u,w=sp.teAt(s)*1.0,ez=1-Math.abs(u*2-1)**14;for(let j=0;j<=m;j++){const v=j/m*2-1,ex=1-Math.abs(v)**12;P.push(v*w,sp.topAt(s)+.018*(1-.5*Math.abs(v))-.014+h*ez*ex*(.80+.20*Math.sin(s*4.3+v*3.1)*Math.cos(v*5.2-s*2.4)-.10*Math.abs(v)),L/2-s)}}
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=o+i*(m+1)+j,b=a+1,c=a+m+1,d=c+1;I.push(a,b,c,b,d,c)}};
  let a=L*.5,b=L*.5,t=.1;while(a>.1&&sp.topAt(a)>sp.rg[1]-.02)a-=.02;while(b<L-1&&sp.topAt(b)>sp.fg[1]-.02)b+=.02;let c=b;while(c<L-.6&&sp.topAt(c)>sp.fg[0]-.01)c+=.02;while(t<1.2&&sp.topAt(t)<sp.rg[0]-.02)t+=.02;
  cap(a+.03,b-.05,.17);cap(c+.06,L-.30,.10);if(t>.42)cap(.07,t-.04,.13);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2));g.setIndex(I);g.computeVertexNormals();return K.snow=g}
// 지붕과 후드는 도장색만 쓰므로 단색 재질을 따로 둔다
const paintOnly=c=>new T.MeshPhysicalMaterial({color:c,roughness:.34,metalness:.28,clearcoat:1,clearcoatRoughness:.06});

// 주차된 차: 8종의 그림을 한 장(아틀라스)에 모아 재질 하나로 그린다
const AT=2048,atl=(()=>{const mk=n=>{const c=document.createElement('canvas');c.width=c.height=n;return c.getContext('2d')},col=mk(AT),orm=mk(AT/2),cells={paint:[1712,0,64,64],dark:[1712,80,64,64],tire:[1712,160,64,64],gloss:[1880,0,64,64]};
  const put=(k,img,o)=>{const[x,y,w,h]=cells[k];col.clearRect(x,y,w,h);if(typeof img==='string'){col.fillStyle=img;col.fillRect(x,y,w,h)}else col.drawImage(img,x,y,w,h);if(typeof o==='string'){orm.fillStyle=o;orm.fillRect(x/2,y/2,w/2,h/2)}else orm.drawImage(o,x/2,y/2,w/2,h/2)};
  put('paint','#fff','rgb(255,95,255)');put('gloss','#0d0e10','rgb(0,80,0)');put('dark','#040506','rgb(0,255,0)');put('tire','#121314','rgb(0,235,0)');rims.forEach((q,i)=>{cells['rim'+i]=[1712,256+i*260,256,256];put('rim'+i,q.map.image,'rgb(0,130,0)')});
  const t=(g,s)=>{const x=new T.CanvasTexture(g.canvas);x.colorSpace=s?T.SRGBColorSpace:T.NoColorSpace;x.anisotropy=4;return x};
  const a={cells,put,map:t(col,1),orm:t(orm,0)};a.mat=new T.MeshStandardMaterial({map:a.map,roughnessMap:a.orm,roughness:.8,alphaTest:.5,vertexColors:true});
  a.mat.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','vec4 smp=texture2D(map,vMapUv);float pm=texture2D(roughnessMap,vRoughnessMapUv).b;diffuseColor.rgb=smp.rgb*mix(vec3(1.),vColor.rgb,pm);diffuseColor.a*=smp.a;').replace('#include <color_fragment>','').replace('#include <metalnessmap_fragment>','float metalnessFactor=pm*.28;')};a.mat.customProgramCacheKey=()=>'parked';return a})();
function parkedGeo(name){
  const K=kit(name);if(K.pg)return K.pg;const {sp}=K,{L,W}=sp,i=MODELS.indexOf(name),y=i*256;
  Object.assign(atl.cells,{[name+0]:[0,y,1024,256],[name+1]:[1026,y,336,256],[name+2]:[1366,y,336,256]});for(let k=0;k<3;k++)atl.put(name+k,K.mats[k].map.image,K.mats[k].roughnessMap.image);atl.map.needsUpdate=atl.orm.needsUpdate=true;
  const p=[],n=[],u=[],v=new T.Vector3(),nm=new T.Matrix3();
  const add=(g,m,cells)=>{const P=g.attributes.position,Q=g.attributes.normal,U=g.attributes.uv,I=g.index;nm.getNormalMatrix(m);for(const r of g.groups.length?g.groups:[{start:0,count:I?I.count:P.count,materialIndex:0}]){const[x,yy,w,h]=atl.cells[cells[Math.min(r.materialIndex,cells.length-1)]];
    for(let a=r.start;a<r.start+r.count;a++){const k=I?I.getX(a):a;v.fromBufferAttribute(P,k).applyMatrix4(m);p.push(v.x,v.y,v.z);v.fromBufferAttribute(Q,k).applyMatrix3(nm).normalize();n.push(v.x,v.y,v.z);u.push((x+2+clamp01(U.getX(k))*(w-4))/AT,1-(yy+h-2-clamp01(U.getY(k))*(h-4))/AT)}}};
  const at=(x,y,z,sx=1,sy=1,sz=1)=>new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion(),new T.Vector3(sx,sy,sz));
  add(K.geoL,at(0,0,0),[name+0,name+1,name+2,'paint']);
  const [ra,fa,r]=sp.wheels,wg=wheelGeo(r,10),X=extras(sp,true);for(const a of[ra,fa])for(const s of[-1,1])add(wg,at4(s*(W/2-.135),r,L/2-a,0,s<0?Math.PI:0),['rim'+RIM[name]]);
  add(X.sm,at(0,0,0),['paint']);add(X.bk,at(0,0,0),['gloss']);add(X.dk,at(0,0,0),['dark']);
  return K.pg={p,n,u}}
const clamp01=x=>Math.min(1,Math.max(0,x));
export function makeParked(name,color){
  const {p,n,u}=parkedGeo(name),{L,W}=SPEC[name],G=new T.Group(),g=new T.BufferGeometry(),c=new T.Color(color),k=new Float32Array(p.length);for(let i=0;i<k.length;i+=3){k[i]=c.r;k[i+1]=c.g;k[i+2]=c.b}
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setAttribute('color',new T.BufferAttribute(k,3));G.add(new T.Mesh(g,atl.mat));
  const sh=new T.Mesh(new T.PlaneGeometry(W*1.62,L*1.24),shadowM);sh.rotation.x=-Math.PI/2;sh.position.y=.013;G.add(sh);return G}
const shadowM=new T.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false});
// 움직이지 않는 물체를 재질별로 한 덩어리로 합친다
const flatS=new T.MeshStandardMaterial({vertexColors:true,roughness:.6,envMapIntensity:.5}),flatB=new T.MeshBasicMaterial({vertexColors:true}),white=new T.Color(1,1,1);
export function mergeStatic(G,flat=false){
  G.updateMatrixWorld(true);const inv=G.matrixWorld.clone().invert(),B=new Map(),rm=[],v=new T.Vector3(),nm=new T.Matrix3(),mx=new T.Matrix4();
  G.traverse(o=>{if(!o.isMesh)return;rm.push(o);const g=o.geometry,P=g.attributes.position,Q=g.attributes.normal,U=g.attributes.uv,I=g.index,ms=[].concat(o.material),gr=ms.length>1?g.groups:[{start:0,count:I?I.count:P.count,materialIndex:0}];mx.multiplyMatrices(inv,o.matrixWorld);nm.getNormalMatrix(mx);
    for(const r of gr){const m0=ms[r.materialIndex],solid=flat&&!m0.userData.keep&&!m0.map&&!m0.transparent&&!m0.vertexColors&&m0.side===T.FrontSide,m=solid?(m0.isMeshBasicMaterial?flatB:flatS):m0,b=B.get(m)||{p:[],n:[],u:[],c:[]};B.set(m,b);const Z=g.attributes.color,kc=m0.color||white;for(let i=r.start;i<r.start+r.count;i++){const k=I?I.getX(i):i;v.fromBufferAttribute(P,k).applyMatrix4(mx);b.p.push(v.x,v.y,v.z);v.fromBufferAttribute(Q,k).applyMatrix3(nm).normalize();b.n.push(v.x,v.y,v.z);b.u.push(U.getX(k),U.getY(k));if(m.vertexColors)Z?b.c.push(Z.getX(k),Z.getY(k),Z.getZ(k)):b.c.push(kc.r,kc.g,kc.b)}}});
  for(const o of rm)o.parent.remove(o);G.clear();
  for(const[m,b]of B){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(b.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(b.n,3));g.setAttribute('uv',new T.Float32BufferAttribute(b.u,2));if(b.c.length)g.setAttribute('color',new T.Float32BufferAttribute(b.c,3));G.add(new T.Mesh(g,m))}
}
export function makeCar(name,color,{lite=false,sticker=false}={}){
  plates??=[plateTex(0),plateTex(1)];
  const K=kit(name),{sp}=K,{L,W}=sp,G=new T.Group(),c=color||sp.colors[0];
  const mats=[K.mats[0].clone(),K.mats[1].clone(),K.mats[2].clone(),paintOnly(c)];
  mats.slice(0,3).forEach(m=>{patch(m);m.color.set(c)});
  const b=new T.Mesh(K.geo,mats);G.add(b);
  G.add(new T.Mesh(K.ex.dk,darkM));
  const wheels=[],[ra,fa,r]=sp.wheels;
  for(const a of[ra,fa])for(const s of[-1,1]){const p=new T.Group(),w=new T.Group(),wm=new T.Mesh(K.wheel,rims[RIM[name]].m);if(s<0)wm.rotation.y=Math.PI;w.add(wm);p.add(w);p.position.set(s*(W/2-.135),r,L/2-a);G.add(p);wheels.push({p,w,front:a===fa})}
  const my=lerpAt(sp.belt,fa-.85)+.07;
  G.add(new T.Mesh(K.ex.sm,mats[3]),new T.Mesh(K.ex.bk,blackG),new T.Mesh(K.ex.gl,glassMi));
  const pl=new T.Mesh(new T.PlaneGeometry(.52,.11),new T.MeshStandardMaterial({map:plates[sp.ev?1:0],roughness:.5}));{let z=0;for(const y of[sp.plate-.05,sp.plate+.05])z=Math.max(z,L/2-sp.backAt(y));pl.position.set(0,sp.plate,z+.014)}G.add(pl);
  const sh=new T.Mesh(new T.PlaneGeometry(W*1.62,L*1.24),new T.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false}));sh.rotation.x=-Math.PI/2;sh.position.y=.013;sh.layers.set(1);G.add(sh);
  const car={G,sp,name,L,W,mats,wheels,brake:null,blink:0,tail:[],amber:[],head:[]};
  if(!lite){
    const ty={k5:.80,g80:.87,gv80:1.03,ev3:.95,ev5:.95,ev6:.93,carnival:1.05,ray:.94}[name];
    for(const s of[-1,1]){const t=flare('#ff1d10',.85,.55);t.position.set(s*(W/2-.22),ty,L/2+.10);G.add(t);car.tail.push(t);
      const h=flare('#fff0d2',.46,.55);h.position.set(s*(W/2-.28),.78,-L/2-.06);h.visible=false;G.add(h);car.head.push(h);
      for(const z of[L/2-.02,-L/2+.22]){const a=flare('#ff9208',1.05,1);a.position.set(s*(W/2-.04),z>0?ty-.08:.72,z);a.visible=false;a.userData.s=s;G.add(a);car.amber.push(a)}
      const a=flare('#ff9208',.45,1);a.position.set(s*(W/2+.16),my,L/2-fa+.66);a.visible=false;a.userData.s=s;G.add(a);car.amber.push(a)}
  }
  if(sticker){const c2=document.createElement('canvas');c2.width=256;c2.height=96;const g=c2.getContext('2d');g.fillStyle='#ffe03a';g.fillRect(0,0,256,96);g.fillStyle='#15171b';g.font='60px "Do Hyeon"';g.textAlign='center';g.fillText('초보운전',128,70);const t=new T.CanvasTexture(c2);t.colorSpace=T.SRGBColorSpace;
    const [ya,yb]=sp.rg,sAt=y=>{for(let s=0;s<2.4;s+=.01)if(sp.topAt(s)>=y)return s;return 1};const y1=ya+(yb-ya)*.28,dy=.05,s1=sAt(y1-dy),s2=sAt(y1+dy);
    const m=new T.Mesh(new T.PlaneGeometry(.40,.15),new T.MeshBasicMaterial({map:t,toneMapped:true}));m.position.set(-.30,y1+.035,L/2-(s1+s2)/2+.02);m.rotation.x=-Math.atan2(s2-s1,2*dy);G.add(m)}
  car.setBrake=on=>{if(car.brake===on)return;car.brake=on;mats[1].emissiveIntensity=on?3.2:.75;mats[0].emissiveIntensity=on?2.2:.6;for(const t of car.tail){t.material.opacity=on?.85:.16;t.scale.setScalar(on?1.15:.7)}};
  car.setHead=on=>{mats[2].emissiveIntensity=on?2.6:.0;for(const h of car.head)h.visible=on};
  car.setBlink=(side,lit)=>{for(const a of car.amber)a.visible=!!lit&&(side===2||a.userData.s===side)};
  car.steer=a=>{for(const w of wheels)if(w.front)w.p.rotation.y=a};
  car.roll=d=>{for(const w of wheels)w.w.rotation.x-=d/sp.wheels[2]};
  car.setSnow=on=>{if(on&&!car.snow){car.snow=new T.Mesh(snowGeo(name),snowM);G.add(car.snow)}if(car.snow)car.snow.visible=on};
  car.setBrake(false);car.setHead(false);
  return car;
}
