// cars.js, sim.js, ground.js, main.js를 HTML 파일 하나로 합친다: node build.mjs
import {readFileSync,writeFileSync} from 'node:fs';
const d=new URL('.',import.meta.url),r=f=>readFileSync(new URL(f,d),'utf8');
const strip=(s)=>s.replace(/^import .*$/gm,'').replace(/^export \{.*\};?$/gm,'').replace(/^export /gm,'');
const wrap=(s,names)=>`const {${names}}=(()=>{\n${strip(s)}\nreturn {${names}}})();`;
const js=`import * as T from 'three';\n${wrap(r('cars.js'),'SPEC,MODELS,makeCar,makeParked,mergeStatic,flare,radial,snowM,snowGeo,refreshCars')}\n${wrap(r('sim.js'),'Sim,EXITS,LANE,ME,TOP,GOAL,SLOTS,STARTS,SKIES,PATH,HALL,MOUTH,PE,clamp,ease,DUEL_T,CONE,GAP,GATE')}\n${wrap(r('ground.js'),'makeGround')}\n${strip(r('main.js'))}`;
writeFileSync(new URL('../index.html',d),r('template.html').replace('/*BUNDLE*/',()=>js));console.log('ok',js.length);
