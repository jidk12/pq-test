// 클라우드플레어 워커 saju: 공개 저장소 jidk12/pq-test 의 saju/ 폴더 파일을 그대로 전해 준다.
// 새 판을 올리면 아래 COMMIT을 새 커밋 번호로 바꿔 다시 올린다. 비밀값도 저장소도 없다.
const COMMIT='8a8e4b76110a2ef1ef5b9d52c9534216be78c007';
const BASE='https://raw.githubusercontent.com/jidk12/pq-test/'+COMMIT+'/saju';
const TYPE={html:'text/html; charset=utf-8',js:'application/javascript; charset=utf-8',png:'image/png'};
// 보내기 주소: /r/세자리/글 = 해석만(생년월일 없음, 풀이 글만 주소에 담김), /q/글 = 전체. 아무것도 저장하지 않는다.
const STEM=['땅을 뚫고 오르는 큰 나무','번져 나가는 덩굴','사방을 비추는 해','오래 가는 온기','꽉 차오른 큰 산','가만히 익혀 내는 밭','묵직한 도끼','홀로 완전한 보석','깊이 품은 바다','껍질을 가르는 빗물'];
const SEASON=['봄','한여름','가을','한겨울'],EN=['나무','불','흙','쇠','물'];
export default { async fetch(req) {
  const u=new URL(req.url); let p=u.pathname;
  if(req.method!=='GET'&&req.method!=='HEAD') return new Response('',{status:405});
  if(p==='/robots.txt') return new Response('User-agent: *\nAllow: /\n',{headers:{'content-type':'text/plain; charset=utf-8'}});
  const sh=/^\/(?:r\/(\d)([0-3])([0-4])(?:\/n[01]([\w-]{1,118}))?|q)\/[\w-]{1,12000}$/.exec(p);
  if(p==='/'||p===''||/^\/v\d+$/.test(p)||sh) p='/index.html'; // /v1, /v2 …는 카톡 미리보기를 새로 읽히려는 같은 화면
  if(!/^\/(index\.html|engine\.js|text\.js|kinds\.js|manseryeok\.js|og\d*\.png)$/.test(p)) return new Response('없는 주소야.',{status:404,headers:{'content-type':'text/plain; charset=utf-8'}});
  const r=await fetch(BASE+p,{cf:{cacheTtl:3600,cacheEverything:true}});
  if(!r.ok) return new Response('잠깐 문제가 생겼어. 조금 뒤에 다시 열어 줘.',{status:502,headers:{'content-type':'text/plain; charset=utf-8'}});
  const png=p.endsWith('.png'),html=p.endsWith('.html'),h=new Headers(); let buf=await r.arrayBuffer();
  // 카톡은 og:url에 적힌 주소를 진짜 주소로 보고 그 주소의 기억을 쓴다. 그래서 og:url을 지금 열린 주소로 맞춘다
  if(html){ let t=new TextDecoder().decode(buf).replace(/(<meta property="og:url" content=")[^"]*(")/,'$1'+u.origin+u.pathname+'$2');
    if(sh){ t=t.replace('<head>','<head><base href="/">');
      if(sh[1]!==undefined){ let nm='';if(sh[4]){try{const b=atob(sh[4].replace(/-/g,'+').replace(/_/g,'/'));let a=Uint8Array.from(b,c=>c.charCodeAt(0));if(u.pathname.split('/')[3][1]==='1')a=new Uint8Array(await new Response(new Blob([a]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());nm=new TextDecoder().decode(a).slice(0,12).replace(/[&<>"']/g,'')}catch(e){nm=''}}
        const ti='저의 사주입니다 (생년월일 빠짐)',de=(nm?nm+' · ':'')+SEASON[+sh[2]]+'에 태어난 '+STEM[+sh[1]]+' 같은 사람. 필요한 에너지는 '+EN[+sh[3]]+'.';
        t=t.replace(/(<meta property="og:title" content=")[^"]*(")/,'$1'+ti+'$2').replace(/(<meta name="twitter:title" content=")[^"]*(")/,'$1'+ti+'$2').replace(/(<meta property="og:description" content=")[^"]*(")/,'$1'+de+'$2').replace(/og\d+\.png/g,'og1601.png'); } }
    buf=new TextEncoder().encode(t); }
  h.set('content-type',TYPE[p.split('.').pop()]); h.set('content-length',String(buf.byteLength)); h.set('cache-control',png?'public, max-age=86400':'no-cache'); h.set('x-content-type-options','nosniff');
  return new Response(req.method==='HEAD'?null:buf,{status:200,headers:h});
} };
