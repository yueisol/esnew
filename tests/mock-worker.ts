// TEST ONLY. This process intercepts all OpenAI calls; no network or paid API use.
import {appendFile} from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
const fixtures=new Map<string,string>();
async function fixture(form:FormData){
 const size=String(form.get('size'));
 if(form.get('quality')!=='max'||!['2160x3840','2448x3264','2560x3200','2880x2880'].includes(size))throw new Error('Unexpected quality or dimensions');
 const [width,height]=size.split('x').map(Number);
 if(!fixtures.has(size))fixtures.set(size,(await sharp({create:{width,height,channels:3,background:'#bbbfaa'}}).png({compressionLevel:1}).toBuffer()).toString('base64'));
 return fixtures.get(size);
}
const analysis={category:'TOP',subcategory:'니트',main_color:'블랙',secondary_color:'없음',pattern:'무지',material:'추정 울',texture:'골지',fit:'슬림',silhouette:'일자',neckline:'라운드',shoulder_structure:'기본',sleeve_length:'긴소매',garment_length:'허리',waistline:'일자',hemline:'일자',fastening:'없음',design_details:['골지'],unique_features:[],styling_recommendations:['크림 팬츠'],visual_uncertainties:['혼용률 확인 불가']};
const locations={frontStreet:'공구 상가 뒤편의 빛바랜 차양과 수리 중인 자전거',interior:'활판 인쇄 매장, 채광창 아래 묵직한 인쇄기와 활자 서랍',rearStreet:'오래된 영화관 옆 거리의 낮은 매표창과 포스터를 갈아 끼우는 직원'};
const review={passed:true,issues:[],face_consistency:'mock',body_consistency:'mock',product_preservation:'mock',anatomy:'mock',mirror_physics:'mock',visibility:'mock',shot_compliance:'mock',similarity:'mock'};
let delayed=false;
let analyses=0,images=0;
let releaseRateLimit:()=>void;
const reviewStarted=new Promise<void>(resolve=>{releaseRateLimit=resolve;});
async function stopFixture(input:RequestInfo|URL,init:RequestInit){
 const kind=String(input).endsWith('images/edits')?'image':JSON.parse(String(init.body)).text.format.name;
 const log=(event:string)=>appendFile(path.join(process.env.DATA_DIR!,'stop.log'),event+'\n');
 if(kind==='quality_review')releaseRateLimit();
 await log(kind);
 if(kind==='garment_analysis'&&++analyses>1)return;
 if(kind==='image'){
  if(++images===1)return;
  if(images===2){await reviewStarted;return new Response('',{status:429});}
 }
 // Simulate an outstanding provider request until the worker cancels it.
 const signal=init.signal!;
 await new Promise<void>(resolve=>{
  if(signal.aborted)resolve();
  else signal.addEventListener('abort',()=>resolve(),{once:true});
 });
 await log('aborted '+kind);
 signal.throwIfAborted();
}
globalThis.fetch=async(input,init)=>{if(!String(input).startsWith('https://api.openai.com/'))throw new Error('Mock prevents external calls');if(process.env.TEST_STOP==='1'){
 const response=await stopFixture(input,init!);
 if(response)return response;
}
if(String(input).endsWith('images/edits')){
 if(process.env.TEST_STABILITY==='1'){
  const prompt=String((init!.body as FormData).get('prompt'));
  await appendFile(path.join(process.env.DATA_DIR!,'requests.log'),prompt.includes('[SLOW]')?'slow\n':'normal\n');
  if(prompt.includes('[SLOW]'))await new Promise((resolve,reject)=>{const timer=setTimeout(resolve,30000);const abort=()=>{clearTimeout(timer);reject(init!.signal!.reason);};if(init!.signal?.aborted)abort();else init!.signal?.addEventListener('abort',abort,{once:true});});
 }
 return Response.json({data:[{b64_json:await fixture(init!.body as FormData)}]});}
const b=JSON.parse(String(init?.body));
if(b.text.format.name==='garment_analysis'){
 const fields=b.text.format.schema.properties;
 if(!fields.garment||!fields.locations||!b.input[0].content[0].text.includes('avoidRecent'))throw new Error('Missing separate location brief');
}
if(b.text.format.name==='quality_review'&&!delayed&&process.env.TEST_STABILITY!=='1'){delayed=true;await new Promise(r=>setTimeout(r,17000));}return Response.json({output:[{content:[{type:'output_text',text:JSON.stringify(b.text.format.name==='garment_analysis'?{garment:analysis,locations}:review)}]}]});};
await import('../src/lib/worker');
