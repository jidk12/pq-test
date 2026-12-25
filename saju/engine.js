/* 용신 엔진 (뼈대: 「사주명리 용신론 플러스」의 순서를 규칙으로 옮긴 것)
   글자 순서는 언제나 [년, 월, 일, 시]. 시를 모르면 네 번째가 null.
   오행 번호: 0목 1화 2토 3금 4수.  관계 번호: 0비겁 1식상 2재성 3관성 4인성.
   아래 숫자(W)는 책 예제 100개에 맞춰 고른 값이라 함부로 바꾸지 말고, 바꾸면 test.js로 다시 맞춰 볼 것. */
const ENGINE=(()=>{
const EL='목화토금수',ST='갑을병정무기경신임계',BR='자축인묘진사오미신유술해',REL=['비겁','식상','재성','관성','인성'];
const BE=[4,2,0,0,2,1,1,2,3,3,2,4]; // 지지 본기 오행
const HID={자:[['임',3],['계',7]],축:[['계',3],['신',1],['기',6]],인:[['무',2],['병',2],['갑',6]],묘:[['갑',3],['을',7]],진:[['을',3],['계',1],['무',6]],사:[['무',2],['경',2],['병',6]],오:[['병',3],['기',3],['정',4]],미:[['정',3],['을',1],['기',6]],신:[['무',1],['임',2],['경',7]],유:[['경',3],['신',7]],술:[['신',3],['정',1],['무',6]],해:[['무',1],['갑',2],['임',7]]};
const HAP=['갑기','을경','병신','정임','무계'];
const YUK=['자축','인해','묘술','진유','사신','오미'];
const SAM=[['인오술',1],['사유축',3],['신자진',4],['해묘미',0]],BANG=[['인묘진',0],['사오미',1],['신유술',3],['해자축',4]];
const HYUNG=['인사','사신','인신','축술','술미','축미','자묘','진진','오오','유유','해해'];
const W={"st":[7,7.2,0,10.2],"br":[3.8,23.3,14.5,9.7],comb:.08,half:.02,
 pos:[2.2,3,0,3.6],bpos:[1.7,.6,3.1,1.4],hid:1.25,root:.1,hit:.55,chung:.15,
 strong:48.8,weakR:[.75,.4,-9,-9,2.3],strongR:[-9,.75,1.65,1.95,-9],near:.95,jo:.25,jaeBi:.25,gwanIn:.7,sikIn:.35,inJae:1,biSik:.3,inSik:.1};
const se=s=>ST.indexOf(s)>>1, be=b=>BE[BR.indexOf(b)];
const pair=(L,a,b)=>L.includes(a+b)||L.includes(b+a);
const isHap=(a,b)=>!!a&&!!b&&a!==b&&pair(HAP,a,b);
const isChung=(a,b)=>!!a&&!!b&&(BR.indexOf(a)+6)%12===BR.indexOf(b);
const isHyung=(a,b)=>!!a&&!!b&&pair(HYUNG,a,b);

function tenGod(ds,x,isBranch){ // 일간 기준 십신. 지지는 본기로
  const s=isBranch?HID[x][HID[x].length-1][0]:x;
  const r=(se(s)-se(ds)+5)%5,same=ST.indexOf(s)%2===ST.indexOf(ds)%2;
  return [['비견','겁재'],['식신','상관'],['편재','정재'],['편관','정관'],['편인','정인']][r][same?0:1];
}
function shares(st,br){
  const v=[0,0,0,0,0],combos=[];
  st.forEach((s,i)=>{if(s&&i!==2)v[se(s)]+=W.st[i]});
  br.forEach((b,i)=>{if(b)for(const[h,w]of HID[b])v[se(h)]+=W.br[i]*w/10});
  for(const[set,e]of[...SAM,...BANG]){
    const sam=SAM.some(x=>x[0]===set),has=[...set].filter(x=>br.includes(x));
    const full=has.length===3,half=sam&&has.length===2&&[...'자오묘유'].some(w=>has.includes(w));
    if(!full&&!half)continue;
    combos.push({set:has.join(''),e,full,sam});
    br.forEach((b,i)=>{if(b&&has.includes(b))for(const[h,w]of HID[b])if(se(h)!==e){const m=W.br[i]*w/10*(full?W.comb:W.half);v[se(h)]-=m;v[e]+=m}});
  }
  const t=v.reduce((a,b)=>a+b);
  return{v:v.map(x=>x/t*100),combos};
}
function presence(e,st,br){ // 그 오행 글자가 얼마나 드러나 있고 나와 가까운가
  const list=[],rooted=br.some(b=>b&&HID[b].some(([h,w])=>se(h)===e&&w>=2));
  st.forEach((s,i)=>{if(!s||i===2||se(s)!==e)return;
    const nb=[i-1,i+1].filter(j=>st[j]&&j!==2),bound=nb.find(j=>isHap(st[j],s)),hit=nb.some(j=>(se(st[j])+2)%5===e);
    list.push({kind:'천간',pos:i,ch:s,rooted,bound:bound===undefined?null:st[bound],hit,q:W.pos[i]+(rooted?W.root:0)-(hit?W.hit:0)})});
  br.forEach((b,i)=>{if(!b||be(b)!==e)return;const ch=[i-1,i+1].map(j=>br[j]).find(x=>isChung(x,b));
    list.push({kind:'지지',pos:i,ch:b,chung:ch||null,q:W.bpos[i]-(ch?W.chung:0)})});
  br.forEach((b,i)=>{if(!b||be(b)===e)return;for(const[h,w]of HID[b])if(se(h)===e)list.push({kind:'지장간',pos:i,ch:h,inb:b,q:W.hid*(w>=2?1:.6)})});
  list.sort((a,b)=>b.q-a.q);
  return{list,q:list.length?list[0].q+.25*list.slice(1).reduce((a,x)=>a+x.q,0):0};
}
function special(c){ // 종격, 가종격, 일간대행격
  const{R,E,g,st,br,d,combos}=c;
  const dom=[1,2,3].sort((a,b)=>g[b]-g[a])[0];
  const opp=c.others.filter(o=>!(o.k==='st'&&(o.i===1||o.i===3)&&isHap(o.ch,st[2])&&g[0]>55));
  if(!opp.length)return{t:'종왕격',pure:true,e:d};
  if(opp.length===1){const o=opp[0];
    if(o.k==='br'&&combos.some(k=>k.full&&[0,4].includes(R(k.e))&&k.set.includes(o.ch)))return{t:'종왕격',pure:true,e:d,o};
    const root=o.k==='br'||br.some(b=>b&&HID[b].some(([h,w])=>se(h)===o.e&&w>=2));
    return{t:'가종격',pure:false,e:root?o.e:d,o,exc:root}}
  const nm=['','종아격','종재격','종관격'][dom];
  if(!c.helpers.length)return{t:nm,pure:true,e:E(dom)};
  if(c.helpers.length===1){const h=c.helpers[0];
    const abs=h.k==='br'&&combos.some(k=>![0,4].includes(R(k.e))&&k.set.includes(h.ch)&&(k.full||c.help<15));
    if(abs||(h.k==='st'&&c.help<26))return{t:nm,pure:false,e:E(dom),o:h}}
  if(c.help<52)for(const r of[1,2,3,4]){const e=E(r),i=st.findIndex((x,i)=>x&&i!==2&&se(x)===e);
    if(i>=0&&(br.filter(b=>b&&be(b)===e).length>=3||combos.some(k=>k.full&&!k.sam&&k.e===e)))return{t:'일간대행격',pure:false,e,s:st[i]}}
  return null;
}
function normal(c){
  const{R,E,g,pres,jo,strong}=c,w=(strong?W.strongR:W.weakR).slice();
  if(!strong){const dom=[1,2,3].sort((a,b)=>g[b]-g[a])[0];if(dom===2)w[0]+=W.jaeBi;if(dom===3)w[4]+=W.gwanIn;if(dom===1)w[4]+=W.sikIn}
  else if(g[4]>g[0]){w[2]+=W.inJae;w[1]-=W.inSik}else w[1]+=W.biSik;
  return[0,1,2,3,4].map(r=>{const e=E(r);return{e,s:w[r]+(pres[e].q>0?pres[e].q*W.near:-3)+(jo===e?W.jo:0)}}).sort((a,b)=>b.s-a.s);
}
function analyze(st,br){
  const d=se(st[2]),R=e=>(e-d+5)%5,E=r=>(d+r)%5,{v,combos}=shares(st,br);
  const g=[0,1,2,3,4].map(r=>v[E(r)]),help=g[0]+g[4];
  const chars=[...st.map((s,i)=>s&&i!==2?{e:se(s),i,k:'st',ch:s}:null),...br.map((b,i)=>b?{e:be(b),i,k:'br',ch:b}:null)].filter(Boolean);
  const mz=br[1],season='인묘진'.includes(mz)?0:'사오미'.includes(mz)?1:'신유술'.includes(mz)?2:3;
  const c={st,br,d,R,E,v,g,help,combos,season,jo:season===3?1:season===1?4:null,strong:help>=W.strong,edge:Math.abs(help-W.strong)<5,
    helpers:chars.filter(x=>[0,4].includes(R(x.e))),others:chars.filter(x=>![0,4].includes(R(x.e))),chars,pres:[0,1,2,3,4].map(e=>presence(e,st,br))};
  c.sp=special(c);c.rank=normal(c);
  const y=c.yong=c.sp?c.sp.e:c.rank[0].e;
  c.alt=(c.sp?[c.rank[0].e,c.rank[1].e].find(e=>e!==y):c.rank[1].e);
  const r=R(y),gen=(y+4)%5;
  c.hee=c.sp?gen:c.strong?(r===2?E(1):r===1?E(2):r===3?E(2):gen):(r===4?E(0):r===0?E(4):gen);
  c.gi=(y+3)%5;
  if(c.hee===c.gi)c.hee=gen;
  c.yak=[c.jo,(y+1)%5,gen].find(e=>e!==null&&e!==y&&e!==c.hee&&e!==c.gi);
  if(c.yak===undefined)c.yak=null;
  c.key=c.pres[y].list[0]||null; // 용신 글자가 놓인 자리
  return c;
}
/* 운 읽기. dir: +면 힘이 밖으로 열리고 -면 안으로 모인다. pow: 자극의 세기 1~5 */
function luck(c,s,b,dw){
  const role=e=>e===c.yong?'yong':e===c.hee?'hee':e===c.yak?'yak':e===c.gi?'gi':'etc';
  const val={yong:2,hee:1.3,yak:1.8,gi:-2,etc:-.6},n=[];
  const es=se(s),eb=be(b),rs=role(es),rb=role(eb);
  let ds=val[rs],db=val[rb]*1.1,pow=1.4;
  const y=c.pres[c.yong].list,seen=y.some(x=>x.kind!=='지장간');
  if(!seen){if(rs==='yong')ds/=2;if(rb==='yong')db/=2;if(rs==='yong'||rb==='yong')n.push('half')}
  if(rs==='yong'&&seen&&!y.some(x=>x.kind==='천간')){ds+=1.6;pow+=1;n.push('rise')}
  if(rs==='yak'||rb==='yak'){if(c.pres[c.yak].list.some(x=>x.kind==='지장간')){if(rs==='yak')ds+=.7;pow+=.4;n.push('hidden')}}
  const giSt=c.st.filter((x,i)=>x&&i!==2&&se(x)===c.gi),yoSt=c.st.filter((x,i)=>x&&i!==2&&se(x)===c.yong);
  const gb=giSt.find(x=>isHap(x,s)),yb=yoSt.find(x=>isHap(x,s));
  if(gb){ds=Math.max(ds,0)*.5+2.2;pow+=.8;n.push('bindgi:'+gb)}
  if(yb){ds-=1.6;pow+=.8;n.push('bindyong:'+yb)}
  if(isHap(s,c.st[2])){pow+=.5;n.push('hapme')}
  c.br.forEach((x,i)=>{if(!x)return;
    if(isChung(x,b)){pow+=i===2||i===1?1.3:.7;n.push('chung:'+i);if(be(x)===c.yong)db-=1;if(be(x)===c.gi)db+=.6}
    else if(isHyung(x,b)){pow+=.6;n.push('hyung:'+i)}
    else if(pair(YUK,x,b)){pow+=.3;n.push('yuk:'+i)}});
  for(const[set,e]of SAM)if([...set].every(x=>x===b||c.br.includes(x)||(dw&&x===dw))&&set.includes(b)&&!c.br.includes(b)){pow+=1;db+=val[role(e)]*.7;n.push('sam:'+set+e)}
  if(rs==='yong'||rs==='gi')pow+=.4;if(rb==='yong'||rb==='gi')pow+=.4;
  const dir=Math.max(-5,Math.min(5,(ds+db)*1.05));
  return{s,b,dir,pow:Math.max(1,Math.min(5,pow)),n:[...new Set(n)],rs,rb,ts:tenGod(c.st[2],s),tb:tenGod(c.st[2],b,true)};
}
const ganji=y=>ST[((y-4)%10+10)%10]+BR[((y-4)%12+12)%12];
return{EL,ST,BR,REL,HID,se,be,tenGod,analyze,luck,ganji,isHap,isChung};
})();
if(typeof module!=='undefined')module.exports=ENGINE;
