const pause=()=>new Promise(r=>setTimeout(r));
let reader;
async function load(say){
if(reader)return reader;say('Loading the reader…');await pause();
ort.env.wasm.numThreads=1;ort.env.wasm.wasmPaths=new URL('ocr/',location.href).href;
const get=async f=>{const r=await fetch('ocr/'+f);if(!r.ok)throw Error('Missing app file '+f);return r},model=async f=>ort.InferenceSession.create(new Uint8Array(await(await get(f)).arrayBuffer()));
return reader={det:await model('det.onnx'),rec:await model('rec.onnx'),keys:['',...(await(await get('keys.txt')).text()).split('\n'),' ']}}
function draw(src,sx,sy,sw,sh,w,h,turn=0){
const c=document.createElement('canvas');c.width=turn?h:w;c.height=turn?w:h;const x=c.getContext('2d',{willReadFrequently:true});
x.translate(c.width/2,c.height/2);x.rotate(turn*Math.PI/2);x.drawImage(src,sx,sy,sw,sh,-w/2,-h/2,w,h);return c}
function tensor(c){const w=c.width,h=c.height,p=c.getContext('2d').getImageData(0,0,w,h).data,n=w*h,a=new Float32Array(3*n);
for(let i=0;i<n;i++){a[i]=p[4*i+2]/127.5-1;a[n+i]=p[4*i+1]/127.5-1;a[2*n+i]=p[4*i]/127.5-1}
return new ort.Tensor('float32',a,[1,3,h,w])}
const run=async(s,c)=>(await s.run({[s.inputNames[0]]:tensor(c)}))[s.outputNames[0]];
async function detect(s,img,side){
const k=side/Math.max(img.width,img.height),w=Math.max(32,Math.round(img.width*k/32)*32),h=Math.max(32,Math.round(img.height*k/32)*32);
const m=(await run(s.det,draw(img,0,0,img.width,img.height,w,h))).data,seen=new Uint8Array(w*h),todo=[],boxes=[];
for(let i=0;i<w*h;i++){if(seen[i]||m[i]<=.3)continue;let x0=w,y0=h,x1=0,y1=0,sum=0,n=0;seen[i]=1;todo.push(i);
while(todo.length){const j=todo.pop(),x=j%w,y=(j-x)/w;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);sum+=m[j];n++;
for(const q of[x?j-1:-1,x<w-1?j+1:-1,j-w,j+w])if(q>=0&&q<w*h&&!seen[q]&&m[q]>.3){seen[q]=1;todo.push(q)}}
const bw=x1-x0+1,bh=y1-y0+1;if(n<12||Math.min(bw,bh)<4||sum/n<.5)continue;
const d=bw*bh*1.6/(2*(bw+bh)),fx=img.width/w,fy=img.height/h;
boxes.push({x0:Math.max(0,x0-d)*fx,y0:Math.max(0,y0-d)*fy,x1:Math.min(w,x1+1+d)*fx,y1:Math.min(h,y1+1+d)*fy})}
return boxes}
async function recognise(s,img,b,turn){
const bw=b.x1-b.x0,bh=b.y1-b.y0,W=Math.min(1600,Math.max(48,Math.round(48*(turn?bh/bw:bw/bh))));
const o=await run(s.rec,draw(img,b.x0,b.y0,bw,bh,turn?48:W,turn?W:48,turn)),[,T,C]=o.dims,d=o.data;
let t='',sum=0,n=0,last=0;
for(let i=0;i<T;i++){let best=0,v=d[i*C];for(let j=1;j<C;j++)if(d[i*C+j]>v){v=d[i*C+j];best=j}
if(best&&best!=last){t+=s.keys[best];sum+=v;n++}last=best}
return{t:t.trim(),c:n?100*sum/n:0}}
const tall=b=>b.y1-b.y0>=1.5*(b.x1-b.x0);
function toRows(items){const rows=[];
for(const s of[...items].sort((a,b)=>a.x0-b.x0)){const r=!tall(s)&&rows.find(r=>{const h=Math.min(s.y1-s.y0,r.y1-r.y0);return!tall(r)&&Math.min(r.y1,s.y1)-Math.max(r.y0,s.y0)>.5*h&&s.x0-r.x1<6*h});
if(r){r.t+=' '+s.t;r.x1=Math.max(r.x1,s.x1);r.c=(r.c+s.c)/2}else rows.push({...s})}
return rows}
async function readShelf(photo,say){
const s=await load(say),k=Math.min(1,2400/Math.max(photo.width,photo.height));
const img=draw(photo,0,0,photo.width,photo.height,Math.round(photo.width*k),Math.round(photo.height*k));
const turned=draw(img,0,0,img.width,img.height,img.width,img.height,-1),out=[];let view=0;
for(const[src,side]of[[img,1280],[img,1920],[turned,1920]]){
say(`Finding spines, view ${++view} of 3…`);await pause();
const boxes=await detect(s,src,side),items=[];let i=0;
for(const b of boxes){say(`Reading view ${view} of 3: ${++i} of ${boxes.length}`);await pause();
let r=await recognise(s,src,b,tall(b)?-1:0);
if(tall(b)&&r.c<90){const q=await recognise(s,src,b,1);if(q.c>r.c)r=q}
if(r.t&&r.c>=40)items.push({...b,...r})}
out.push(toRows(items))}
return out}
