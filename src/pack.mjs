// 배포용으로 줄이기: 3D 라이브러리는 쓰는 부분만, 글꼴은 게임에 나오는 글자만 남겨 HTML 하나에 담는다. 화면은 그대로다
import {build,transform} from 'esbuild';import subset from 'subset-font';import {createRequire} from 'node:module';import {readFileSync} from 'node:fs';
const rq=createRequire(import.meta.url),FONTS=[['Do Hyeon','do-hyeon',400],['Noto Sans KR','noto-sans-kr',500],['Noto Sans KR','noto-sans-kr',700]];
const dir=id=>rq.resolve(`@fontsource/${id}/package.json`).replace('package.json','');
const hex=a=>a.map(c=>'U+'+c.codePointAt(0).toString(16)).join(',');
export async function pack(html){
  const M=/<script type="module">([\s\S]*?)<\/script>/,js=html.match(M)[1];
  const out=await build({stdin:{contents:js,resolveDir:new URL('.',import.meta.url).pathname,loader:'js'},bundle:true,minify:true,format:'esm',target:'es2022',charset:'utf8',legalComments:'inline',write:false});
  const code=out.outputFiles[0].text.replace(/<\/script/g,'<\\/script');
  let css=html.match(/<style>([\s\S]*?)<\/style>/)[1];css=(await transform(css,{loader:'css',minify:true,charset:'utf8',target:'safari16'})).code;
  const body=html.replace(M,'').replace(/<style>[\s\S]*?<\/style>/,''),used=[...new Set(code+css+body)].filter(c=>c>='\u00a0');const ascii=Array.from({length:95},(_,i)=>String.fromCharCode(32+i));
  let face='';for(const[name,id,w]of FONTS){const R=JSON.parse(readFileSync(dir(id)+'unicode.json')).latin.split(',').map(r=>r.replace('U+','').split('-').map(h=>parseInt(h,16))),inL=c=>R.some(([a,b=a])=>c.codePointAt(0)>=a&&c.codePointAt(0)<=b);
    for(const[part,chars]of[['latin',ascii.concat(used.filter(inL))],['korean',used.filter(c=>!inL(c))]]){const b=await subset(readFileSync(`${dir(id)}files/${id}-${part}-${w}-normal.woff2`),chars.join(''),{targetFormat:'woff2'});
      face+=`@font-face{font-family:"${name}";font-weight:${w};font-display:swap;src:url(data:font/woff2;base64,${b.toString('base64')}) format("woff2");unicode-range:${hex(chars)}}`}}
  return html.replace(/<link rel="stylesheet" href="https:\/\/fonts[^>]*>\n?/,'').replace(/<script type="importmap">.*?<\/script>\n?/,'').replace(/<style>[\s\S]*?<\/style>/,()=>`<style>${face}${css.trim()}</style>`).replace(M,()=>`<script type="module">${code}</script>`)}
