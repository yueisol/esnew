import {DatabaseSync} from 'node:sqlite';import {access,unlink,readFile} from 'node:fs/promises';
import {spawn} from 'node:child_process';import {mkdtemp} from 'node:fs/promises';import os from 'node:os';import path from 'node:path';import assert from 'node:assert/strict';import sharp from 'sharp';import JSZip from 'jszip';
const dir=await mkdtemp(path.join(os.tmpdir(),'esol-test-'));const env={...process.env,DATA_DIR:dir,OPENAI_API_KEY:'mock-only-not-a-key',STUDIO_PASSWORD:'test-password',SESSION_SECRET:'integration-test-secret-not-for-production',PORT:'3100'};
const web=spawn('node',['node_modules/next/dist/bin/next','start','-p','3100'],{env,stdio:'pipe'});let worker:ReturnType<typeof spawn>|undefined;let cookie='';
const base='http://127.0.0.1:3100/api/';
async function req(p:string,method='GET',body?:unknown){return fetch(base+p,{method,headers:{Cookie:cookie,...(body instanceof FormData?{}:body?{'Content-Type':'application/json'}:{})},body:body instanceof FormData?body:body?JSON.stringify(body):undefined});}
async function json(p:string,method='GET',body?:unknown){const r=await req(p,method,body);assert.ok(r.ok,`${p}: ${r.status} ${await r.clone().text()}`);return r.json();}
try{
 for(let i=0;i<60;i++){try{if((await req('health')).ok)break;}catch{}await new Promise(r=>setTimeout(r,250));}
 assert.equal((await req('models')).status,401);assert.equal((await req('assets/unauthorized','DELETE')).status,401);
 const login=await req('session','POST',{password:'test-password'});assert.equal(login.status,200);cookie=login.headers.get('set-cookie')!.split(';')[0];
 const models=await json('models');assert.equal(models[0].name,'유이솔');
 const pid=(await json('products','POST',{name:'테스트 니트'})).id;
 const bytes=await sharp({create:{width:200,height:300,channels:3,background:'#a0a0a0'}}).png().toBuffer();
 async function upload(role:string,owner:string){const f=new FormData();f.set('owner_id',owner);f.set('role',role);f.set('file',new Blob([new Uint8Array(bytes)],{type:'image/png'}),'fixture.png');return json('uploads','POST',f);}
 const unused=await upload('reference','yoo-isol');await access(path.join(dir,'files',unused.id+'.png'));
 assert.equal((await json('assets/'+unused.id,'DELETE')).retained_for_jobs,false);
 await assert.rejects(access(path.join(dir,'files',unused.id+'.png')));
 const missing=await upload('face','yoo-isol');await unlink(path.join(dir,'files',missing.id+'.png'));
 assert.equal((await req('assets/'+missing.id,'DELETE')).status,200,'An already missing file must not prevent removing its registration');
 const uploaded=[];
 for(const [role,owner] of [['reference','yoo-isol'],['face','yoo-isol'],['body','yoo-isol'],['cutout',pid],['detail',pid]])uploaded.push(await upload(role,owner));
 const invalid=new FormData();invalid.set('owner_id',pid);invalid.set('role','cutout');invalid.set('file',new Blob(['not an image'],{type:'image/png'}),'fake.png');assert.equal((await req('uploads','POST',invalid)).status,500);
 const input={product_id:pid,model_id:'yoo-isol',options:{count:10,ratio:'3:4'},idempotency:crypto.randomUUID()};
 const jobs=await Promise.all([json('jobs','POST',input),json('jobs','POST',input)]);assert.equal(jobs[0].id,jobs[1].id);
 const modelRefs=uploaded.filter(a=>['reference','face','body'].includes(a.role));
 for(const asset of modelRefs){assert.equal((await json('assets/'+asset.id,'DELETE')).retained_for_jobs,true);await access(path.join(dir,'files',asset.id+'.png'));assert.equal((await req('assets/'+asset.id)).status,404);}
 assert.equal((await json('models')).find((m:{id:string})=>m.id==='yoo-isol').assets.length,0);
 assert.equal((await req('jobs','POST',{...input,idempotency:crypto.randomUUID()})).status,400,'New jobs need a newly registered model reference');
 const replacement=await upload('reference','yoo-isol');
 assert.deepEqual((await json('models')).find((m:{id:string})=>m.id==='yoo-isol').assets.map((a:{id:string})=>a.id),[replacement.id]);
 assert.equal((await req('assets/'+uploaded.find(a=>a.role==='cutout').id,'DELETE')).status,409,'Used product images stay protected');
 worker=spawn('node',['--import','tsx','tests/mock-worker.ts'],{env,stdio:'pipe'});worker.stderr?.on('data',d=>process.stderr.write(d));
 async function complete(id:string){for(let i=0;i<600;i++){const j=await json('jobs/'+id);if(j.status==='done')return j;if(j.status==='failed'||j.status==='partial')throw new Error(JSON.stringify(j));await new Promise(r=>setTimeout(r,250));}throw new Error('Timed out');}
 let advanced=false;for(let i=0;i<75;i++){const pending=await json('jobs/'+jobs[0].id);if(pending.shots.filter((s:{image_id:string|null})=>s.image_id).length>=3){assert.equal(pending.shots.filter((s:{status:string})=>s.status==='done').length,0);advanced=true;break;}await new Promise(r=>setTimeout(r,200));}assert.ok(advanced,'Generation must progress past the first pair while review is still delayed');
 let job=await complete(jobs[0].id);assert.equal(job.shots.length,11);assert.equal(JSON.parse(job.options).count,11);assert.ok(job.shots.every((s:{status:string})=>s.status==='done'));
 assert.equal((await req('assets/'+job.shots[0].image_id,'DELETE')).status,409,'Generated results stay protected');
 const originalShop=JSON.parse(job.shots[1].plan);
 assert.equal(JSON.parse(job.analysis).subcategory,'니트');
 assert.doesNotMatch(job.analysis,/활판 인쇄 매장|frontStreet/);
 assert.match(originalShop.scene,/활판 인쇄 매장/);
 assert.ok(job.shots.slice(3).every((s:{plan:string})=>!JSON.parse(s.plan).location_idea));
 const oldIds=job.shots.map((s:{image_id:string})=>s.image_id);await json(`shots/${job.shots[0].id}/retry`,'POST',{feedback:'손 수정'});job=await complete(job.id);assert.notEqual(job.shots[0].image_id,oldIds[0]);assert.deepEqual(job.shots.slice(1).map((s:{image_id:string})=>s.image_id),oldIds.slice(1));
 await json(`shots/${job.shots[0].id}/approve`,'POST',{});assert.equal((await json('jobs/'+job.id)).shots[0].approved,1);
 const zip=await req('jobs/'+job.id+'/zip');assert.equal(Object.keys((await JSZip.loadAsync(await zip.arrayBuffer())).files).length,11);
 const image=await req('assets/'+job.shots[0].image_id+'?format=jpg');assert.equal(image.headers.get('content-type'),'image/jpeg');assert.equal((await sharp(Buffer.from(await image.arrayBuffer())).metadata()).width,2880);
 const batchStore=new DatabaseSync(path.join(dir,'studio.sqlite'));
 const unchanged=job.shots.slice(1).map((s:{image_id:string})=>s.image_id);
 batchStore.prepare("UPDATE shots SET status='failed',error='test transient failure' WHERE id=?").run(job.shots[0].id);
 assert.equal((await json('jobs/'+job.id+'/retry-failed','POST',{})).retried,1);
 assert.equal((await json('jobs/'+job.id+'/retry-failed','POST',{})).retried,0);
 job=await complete(job.id);assert.deepEqual(job.shots.slice(1).map((s:{image_id:string})=>s.image_id),unchanged);batchStore.close();
 const extended=await json('jobs','POST',{...input,idempotency:crypto.randomUUID(),options:{count:11,ratio:'1:1'}});const extendedJob=await complete(extended.id);assert.equal(extendedJob.shots.length,11);
 const cachedShop=JSON.parse(extendedJob.shots[1].plan);
 assert.notEqual(cachedShop.scene,originalShop.scene);
 assert.doesNotMatch(cachedShop.scene,/활판 인쇄 매장/);
 const snapshotStore=new DatabaseSync(path.join(dir,'studio.sqlite'));
 const savedRefs=(id:string)=>JSON.parse((snapshotStore.prepare('SELECT snapshot FROM jobs WHERE id=?').get(id) as {snapshot:string}).snapshot).assets.map((a:{id:string})=>a.id);
 assert.ok(modelRefs.every(a=>savedRefs(job.id).includes(a.id)),'Original job keeps its original reference snapshot');
 assert.ok(savedRefs(extended.id).includes(replacement.id));assert.ok(modelRefs.every(a=>!savedRefs(extended.id).includes(a.id)),'New jobs never reuse removed references');snapshotStore.close();
 const originalVariants=new Map(job.shots.map((s:{plan:string})=>{const p=JSON.parse(s.plan);return [p.variation_id.split(':')[0],p.variation_id];}));for(const s of extendedJob.shots){const p=JSON.parse(s.plan);const previous=originalVariants.get(p.variation_id.split(':')[0]);if(previous)assert.notEqual(p.variation_id,previous,'Worker must consider previous shoot history');}
 worker.kill('SIGTERM');await new Promise(r=>setTimeout(r,1200));assert.equal((await json('jobs/'+job.id)).shots.length,11);
 const archive=await json('jobs');const record=archive.find((r:{id:string})=>r.id===job.id);assert.equal(record.product_name,'테스트 니트');assert.ok(record.thumbnail_id);assert.equal(record.expires_at,undefined);
 const store=new DatabaseSync(path.join(dir,'studio.sqlite'));
 store.exec('ALTER TABLE jobs ADD COLUMN expires_at INTEGER');
 store.prepare("UPDATE jobs SET expires_at=?,created_at='2000-01-01 00:00:00' WHERE id=?").run(Date.now()-1,job.id);
 // A previous deployment may have left a file scheduled for deletion. Never execute that queue.
 store.exec('CREATE TABLE pending_deletions(path TEXT PRIMARY KEY)');
 const retainedPath=path.join(dir,'files',job.shots[0].image_id+'.png');
 store.prepare('INSERT INTO pending_deletions VALUES(?)').run(retainedPath);
 assert.equal((await req('jobs/'+job.id)).status,200);
 assert.equal((await req('jobs/'+job.id+'/zip')).status,200);
 assert.equal((await req('assets/'+job.shots[0].image_id+'?format=jpg')).status,200);
 assert.ok((await json('jobs')).some((r:{id:string})=>r.id===job.id));
 assert.equal((await req('jobs/not-a-job')).status,404);
 assert.equal((await req('jobs/not-a-job/zip')).status,404);
 // Exercise cancellation through the real web route and a network-free worker.
 const stopProduct=(await json('products','POST',{name:'중지 테스트'})).id;
 await upload('cutout',stopProduct);
 const shoot=(notes:string)=>json('jobs','POST',{...input,product_id:stopProduct,options:{notes},idempotency:crypto.randomUUID()});
 const stop=(id:string)=>json('jobs/'+id+'/stop','POST');
 const log=()=>readFile(path.join(dir,'stop.log'),'utf8').catch(()=>'');
 async function waitForEvent(event:string){
  for(let i=0;i<400;i++){
   if((await log()).includes(event+'\n'))return;
   await new Promise(r=>setTimeout(r,50));
  }
  assert.fail('Missing '+event+' in '+await log());
 }
 const queued=await shoot('대기');
 assert.equal((await stop(queued.id)).status,'stopped');
 worker=spawn('node',['--import','tsx','tests/mock-worker.ts'],{
  env:{...env,TEST_STOP:'1',GENERATION_CONCURRENCY:'3'},stdio:'pipe'
 });
 worker.stderr?.on('data',d=>process.stderr.write(d));
 const analyzing=await shoot('분석');
 await waitForEvent('garment_analysis');
 await stop(analyzing.id);
 await waitForEvent('aborted garment_analysis');
 const replacementJob=await shoot('수정된 요청');
 assert.notEqual(replacementJob.id,analyzing.id);
 await waitForEvent('quality_review');
 // Once the first image finishes its slot can refill before review starts.
 const requests=async()=> (await log()).trim().split('\n').filter(v=>!v.startsWith('aborted'));
 const stoppedId=replacementJob.id;
 assert.equal((await stop(stoppedId)).status,'stopped');
 const atStop=await requests();
 assert.equal((await stop(stoppedId)).status,'stopped');
 await waitForEvent('aborted quality_review');
 await waitForEvent('aborted image');
 const stopped=await json('jobs/'+stoppedId);
 assert.equal(stopped.status,'stopped');
 assert.equal(JSON.parse(stopped.options).notes,'수정된 요청');
 assert.equal(stopped.shots.length,11);
 assert.ok(stopped.shots.every((s:{status:string})=>s.status==='stopped'));
 const finished=stopped.shots.filter((s:{image_id:string|null})=>s.image_id);
 assert.equal(finished.length,1);
 const preview=await req('assets/'+finished[0].image_id+'?preview=1');
 assert.equal(preview.headers.get('content-type'),'image/jpeg');
 assert.equal((await sharp(Buffer.from(await preview.arrayBuffer())).metadata()).height,960);
 const png=await req('assets/'+finished[0].image_id+'?format=png');
 assert.equal(png.status,200);
 const meta=await sharp(Buffer.from(await png.arrayBuffer())).metadata();
 assert.deepEqual([meta.width,meta.height],[2160,3840]);
 assert.equal(Object.keys((await JSZip.loadAsync(await (await req('jobs/'+stoppedId+'/zip')).arrayBuffer())).files).length,1);
 assert.equal((await req('shots/'+finished[0].id+'/retry','POST',{})).status,409);
 for(const action of ['retry','retry-failed'])assert.equal((await req('jobs/'+stoppedId+'/'+action,'POST')).status,409);
 await new Promise(r=>setTimeout(r,2200));
 assert.deepEqual(await requests(),atStop,'No new request or 429 retry after stopping');
 assert.deepEqual(atStop.filter(v=>v!=='image'),['garment_analysis','garment_analysis','quality_review']);
 assert.ok([3,4].includes(atStop.filter(v=>v==='image').length));
 worker.kill('SIGTERM');
 await new Promise(r=>worker!.once('exit',r));
 // Simulate an already planned legacy 10-shot job: retries must not add a new studio cut.
 const thirdStudio=job.shots.filter((s:{plan:string})=>JSON.parse(s.plan).shot_type==='STUDIO')[2];
 store.prepare('DELETE FROM shots WHERE id=?').run(thirdStudio.id);
 store.prepare('UPDATE jobs SET options=? WHERE id=?').run(JSON.stringify({...JSON.parse(job.options),count:10}),job.id);
 const legacyPlans=(await json('jobs/'+job.id)).shots.map((s:{plan:string})=>s.plan);
 assert.equal((await req('shots/'+job.shots[0].id+'/retry','POST',{})).status,200);
 worker=spawn('node',['--import','tsx','tests/mock-worker.ts'],{env,stdio:'pipe'});
 const resumed=await complete(job.id);assert.equal(resumed.shots.length,10);assert.deepEqual(resumed.shots.map((s:{plan:string})=>s.plan),legacyPlans);
 assert.notEqual(resumed.shots[0].image_id,job.shots[0].image_id);
 for(const id of [queued.id,analyzing.id,stoppedId])assert.equal((await json('jobs/'+id)).status,'stopped');
 assert.equal((await json('jobs/'+stoppedId)).shots.filter((s:{image_id:string|null})=>s.image_id).length,1);
 console.log('PASS: durable stop during queue, analysis, concurrent generation, 429 backoff and review, image/ZIP retention and edited reshoot.');
 await access(retainedPath);
 assert.ok(store.prepare('SELECT id FROM products WHERE id=?').get(pid));
 assert.equal((await json('jobs/'+extended.id)).shots.length,11);store.close();
 console.log('PASS: authenticated uploads, MIME decoding, duplicate job protection, 11-shot mocked worker with legacy count normalization, single regeneration isolation, approval, ZIP/JPEG, persistent job recovery, archive metadata, legacy-expired job access and regeneration, no restart deletion, used/unused/missing reference removal, old snapshot generation and regeneration, replacement references in new jobs.');
}catch(e){console.error(e);process.exitCode=1;}finally{worker?.kill('SIGTERM');web.kill('SIGTERM');}
