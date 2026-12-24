const ROLE={self:'Builds self-awareness and emotional control',habit:'Turns intentions into daily behaviour',focus:'Protects attention for work that matters',mind:'Sharpens how you think and decide',skill:'Builds skill, communication and execution',money:'Puts money decisions on firmer ground',biz:'Shows how businesses are built and run',life:'Shows the ideas at work in a real life',strategy:'Trains strategy and the reading of people',novel:'Gives reflection between heavier books',big:'Widens the view to systems and big questions',invest:'Turns patience and judgement into investing rules'};
const words=s=>s.toLowerCase().match(/[\p{L}\p{N}]+/gu)||[],STOP=new Set('the of a an and to in on for is about that with'.split(' '));
const lev=(a,b)=>{let p=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const c=[i];for(let j=1;j<=b.length;j++)c[j]=Math.min(c[j-1]+1,p[j]+1,p[j-1]+(a[i-1]!=b[j-1]));p=c}return p[b.length]};
const near=(w,r)=>w==r||w.length>3&&!/\d/.test(w)&&Math.abs(w.length-r.length)<4&&(w.length>5||w[0]==r[0])&&(lev(w,r)<=(w.length>6?2:1)||r.length>4&&w.startsWith(r));
const TW=CAT.map(e=>[...new Set(words(e[0].split(' (')[0].replace(/^The Concise /,'')).filter(w=>w.length>1&&!STOP.has(w)))]),AW=CAT.map(e=>words(e[1]).filter(w=>w.length>2&&!STOP.has(w)));
// smallest number of edits needed to find p anywhere inside s
const sub=(p,s)=>{const r=Array.from({length:p.length+1},(_,i)=>i);let best=p.length;for(const ch of s){let diag=0;r[0]=0;for(let i=1;i<=p.length;i++){const t=r[i];r[i]=Math.min(t+1,r[i-1]+1,diag+(p[i-1]!=ch));diag=t}best=Math.min(best,r[p.length])}return best};
const FULL=CAT.map(e=>words(e[0].split(' (')[0].replace(/^The Concise /,'')).join(''));
// other ways a spine can read; a match on one of these is marked for checking
const ALIAS={'The 48 Laws of Power':['=power','lawsofpower'],'The Visual MBA':['thevisual','visualmba'],'The Personal MBA':['thepersonalmba']};
function findBooks(passes){
const single=[],texts=[];
for(const rows of passes){rows.sort((a,b)=>a.y0-b.y0);rows.forEach((r,i)=>{single.push(r);texts.push(r.t);
const n=rows.slice(i+1).find(s=>s.y0-r.y1<(r.y1-r.y0)*1.2&&Math.min(r.x1,s.x1)-Math.max(r.x0,s.x0)>.5*Math.min(r.x1-r.x0,s.x1-s.x0));if(n)texts.push(r.t+' '+n.t)})}
const toks=texts.map(t=>{const w=words(t.replace(/\b(?:\p{L} ){2,}\p{L}\b/gu,m=>m.replace(/ /g,'')));return[...w,...w.slice(1).map((x,i)=>w[i]+x)]});
const glued=texts.map(t=>words(t).join(''));
const has=(R,w)=>R.some(r=>near(w,r)),len=a=>a.join('').length;
let found=[];
CAT.forEach((e,i)=>{let best=0,sure=false;const tw=TW[i];
const p=FULL[i];glued.forEach((g,j)=>{const au=AW[i].filter(w=>has(toks[j],w)||w.length>3&&g.includes(w)).length;
if(p.length>5&&g.length>=p.length-2&&sub(p,g)<=Math.floor(p.length*.15)&&(p.length>8||au>0||g.length<=p.length+3)){const s=100+au*40+p.length;if(s>best){best=s;sure=true}}
for(const a of ALIAS[e[0]]||[])if((a[0]=='='?g==a.slice(1):sub(a,g)<=Math.floor(a.length*.15))&&!best){best=50+au*40;sure=false}});
for(const R of toks){const hit=tw.filter(w=>has(R,w));if(!hit.length)continue;
const f=len(hit)/len(tw),au=AW[i].filter(w=>has(R,w)).length;
if(tw.length<2?au>0||tw[0].length>5&&R.includes(tw[0]):hit.length>1&&f>=.65&&(au>0||hit.some(w=>R.includes(w)))||au>0&&f>=.5){const s=f*100+au*40+len(hit);if(s>best){best=s;sure=f>=.8||au>0}}}
if(best)found.push({k:i,score:best,sure})});
const all=toks.flat(),named=b=>AW[b.k].some(w=>w.length>3&&has(all,w));
found=found.filter(b=>{const same=found.filter(o=>TW[o.k].join()==TW[b.k].join());return same.length<2||named(b)||!same.some(named)&&same[0]==b});
for(const R of toks){const t=R.slice(0,(R.length+1)/2),w=t.filter(x=>x.length>2&&!STOP.has(x));if(!w.length)continue;
const n=AW.map(a=>w.filter(x=>a.some(y=>y==x||y.length>5&&near(y,x))).length),top=Math.max(...n),m=CAT.map((e,i)=>i).filter(i=>n[i]==top);
if(!(top>1||top==1&&w.length<3&&w.some(x=>x.length>5&&AW[m[0]]?.includes(x))))continue;
if(new Set(m.map(i=>CAT[i][1])).size>1)continue;const by=CAT.map((e,i)=>i).filter(i=>CAT[i][1]==CAT[m[0]][1]);
if(by.length<3&&!found.some(b=>by.includes(b.k)))found.push({k:by[0],sure:false})}
const used=found.flatMap(b=>[...TW[b.k],...AW[b.k]]),cand=[],maybe=[];
const ref=found.map(b=>words(CAT[b.k][0]+' '+CAT[b.k][1]).join('')).join(' ');
for(const r of single){const w=words(r.t).filter(x=>x.length>2&&!STOP.has(x)),g=words(r.t).join('');
if(r.c>=85&&w.length>1&&len(w)>8&&sub(g,ref)>.25*g.length&&used.filter(u=>u.length>3&&g.includes(u)).join('').length<.4*g.length&&w.filter(x=>used.some(u=>near(u,x)||u.includes(x))).length<.3*w.length)cand.push({t:r.t,w})}
for(const{t,w}of cand.sort((a,b)=>b.w.length-a.w.length||b.t.length-a.t.length))if(!maybe.some(m=>w.filter(x=>words(m).some(y=>y.includes(x))).length>.5*w.length))maybe.push(t);
return{found,maybe:maybe.slice(0,6)}}
const RANK=Object.keys(ROLE);
function compose(){
B=S.lib.map(l=>{const e=CAT[l.k];if(e){const[t,a,p,d,h,topic,grp,m,x,u,gu]=e;return{n:l.id,k:l.k,t,a,p,d,h,topic,grp,m,x,u,gu,chk:l.chk}}
return{n:l.id,k:999,t:l.title,a:'',p:2,d:'M',h:6,topic:'',grp:'',m:'',x:'After each session, write one idea from it and one thing you will do with it tomorrow.',u:'Not in the built-in catalogue, so the reading time and practice are general.',gu:esc(words(l.title)[0]||'New')+' Gu',chk:1}});
const at=b=>b.topic?RANK.indexOf(b.topic):99;
B.sort((a,b)=>a.p-b.p||at(a)-at(b)||a.k-b.k);
B.forEach((b,i)=>{const q=B[i-1],z=B[i+1];b.pos=i+1;let h=0;for(const c of b.t)h=(h*31+c.charCodeAt(0))%360;b.c=`hsl(${h} 45% 52%)`;
b.w=`${ROLE[b.topic]||'Your own addition'}. `+(q?`Before it, ${esc(q.t)}${q.m?' gives you this: '+q.m:'.'}`:'It opens your path.')+(z?` After it, ${esc(z.t)}${z.m?' adds: '+z.m:' follows.'}`:' It closes your path.')});
PAIRS=[];
for(const g of new Set(B.map(b=>b.grp).filter(Boolean))){const L=B.filter(b=>b.grp==g);for(let i=1;i<L.length;i++){const a=L[i-1],b=L[i];
PAIRS.push([a.n,b.n,`Overlap: ${esc(a.t)} and ${esc(b.t)} share ideas. Read ${esc(a.t)} first, then ${g=='musk'||g=='mba'?'skim the second':'leave a gap and skim the repeats in the second'}.`])}}
for(const d of B.filter(b=>b.d=='D')){const l=B.filter(b=>b.d=='L'&&b.h).sort((a,b)=>Math.abs(a.pos-d.pos)-Math.abs(b.pos-d.pos))[0];
if(l)PAIRS.push([d.n,l.n,`Pairing: ${esc(d.t)} is dense, so alternate it with ${esc(l.t)}.`])}}
