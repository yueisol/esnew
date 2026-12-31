import {chromium,type Page} from '@playwright/test';import {DatabaseSync} from 'node:sqlite';import {access} from 'node:fs/promises';import sharp from 'sharp';import {spawn} from 'node:child_process';import {mkdtemp} from 'node:fs/promises';import path from 'node:path';import os from 'node:os';import assert from 'node:assert/strict';
const data=await mkdtemp(path.join(os.tmpdir(),'esol-browser-'));const web=spawn('node',['node_modules/next/dist/bin/next','start','-p','3101'],{env:{...process.env,DATA_DIR:data,OPENAI_API_KEY:'mock-only',STUDIO_PASSWORD:'browser-test',SESSION_SECRET:'browser-test-only-secret'},stdio:'pipe'});
async function checkReferenceRemoval(page:Page){
 const bytes=await sharp({create:{width:80,height:100,channels:3,background:'#aaa'}}).png().toBuffer();
 for(const name of ['profile-a.png','profile-b.png']){
  await page.locator('.model-panel input[type=file]').setInputFiles({name,mimeType:'image/png',buffer:bytes});
  await page.getByRole('button',{name:name+' 삭제',exact:true}).waitFor();
 }
 const store=new DatabaseSync(path.join(data,'studio.sqlite'));
 const refs=store.prepare('SELECT * FROM assets WHERE owner_id=?').all('yoo-isol') as {id:string;path:string;filename:string}[];
 assert.equal(refs.length,2);
 // Reproduce the reported case: registered images have already been captured by a job.
 store.prepare('INSERT INTO jobs(id,product_id,model_id,options,idempotency,snapshot,status) VALUES(?,?,?,?,?,?,?)').run('browser-reference-job','fixture-product','yoo-isol','{}','browser-reference-job',JSON.stringify({assets:refs}),'done');
 const cover=page.locator('.model-photo img');
 assert.ok((await cover.getAttribute('src'))?.includes(refs[0].id));
 const deleted=page.waitForResponse(r=>r.request().method()==='DELETE');
 await page.getByRole('button',{name:'profile-a.png 삭제',exact:true}).click();
 assert.equal((await deleted).status(),200);
 await page.getByRole('button',{name:'profile-a.png 삭제',exact:true}).waitFor({state:'detached'});
 assert.ok((await cover.getAttribute('src'))?.includes(refs[1].id));
 await page.reload();await page.getByRole('button',{name:'profile-b.png 삭제',exact:true}).waitFor();
 assert.equal(await page.getByRole('button',{name:'profile-a.png 삭제',exact:true}).count(),0);
 assert.ok((await cover.getAttribute('src'))?.includes(refs[1].id));
 await page.getByRole('button',{name:'profile-b.png 삭제',exact:true}).click();await page.locator('.model-empty').waitFor();
 await page.reload();await page.locator('.model-empty').waitFor();
 assert.equal(await page.locator('.model-panel .thumbs img').count(),0);
 assert.equal(store.prepare('SELECT id FROM assets WHERE owner_id=?').all('yoo-isol').length,0);
 for(const ref of refs)await access(ref.path);
 store.prepare('DELETE FROM jobs WHERE id=?').run('browser-reference-job');store.close();
}
// No worker runs in this test. Jobs remain queued until stopped in the UI.
async function checkStop(page:Page){
 await page.goto('http://127.0.0.1:3101/');
 const buffer=await sharp({create:{width:80,height:100,channels:3,background:'#aaa'}}).png().toBuffer();
 for(const panel of ['model','product']){
  await page.locator('.'+panel+'-panel input[type=file]').first().setInputFiles({name:panel+'.png',mimeType:'image/png',buffer});
  await page.locator('.'+panel+'-panel .thumbs img').waitFor();
 }
 await page.getByText('4K 원본 생성 · 2160 × 3840',{exact:true}).waitFor();
 await page.getByRole('button',{name:'4:5',exact:true}).click();
 await page.getByText('2560 × 3200 생성 → 3072 × 3840 확대 저장',{exact:true}).waitFor();
 await page.getByRole('button',{name:'9:16',exact:true}).click();
 await page.locator('#notes').fill('원래 요청');
 await page.getByRole('button',{name:'AI 화보 생성하기'}).click();
 const stop=page.getByRole('button',{name:'생성 중지',exact:true});
 await stop.click();
 await page.locator('#reshoot-notes').waitFor();
 const old=page.url();
 await page.reload();
 const notes=page.locator('#reshoot-notes');
 assert.equal(await notes.inputValue(),'원래 요청');
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth));
 await notes.fill('변경한 요청');
 await page.getByRole('button',{name:/다시 촬영하기/}).click();
 await stop.waitFor();
 assert.notEqual(page.url(),old);
 await stop.click();
 assert.equal(await notes.inputValue(),'변경한 요청');
 await page.goto(old);
 assert.equal(await notes.inputValue(),'원래 요청');
}
let browser;try{for(let i=0;i<60;i++){try{if((await fetch('http://127.0.0.1:3101/api/health')).ok)break;}catch{}await new Promise(r=>setTimeout(r,250));}browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox']});const page=await browser.newPage({viewport:{width:1440,height:1100}});const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',async r=>{if(r.url().includes('/api/')&&r.status()>=400)console.log(r.status(),r.url(),await r.text());});await page.goto('http://127.0.0.1:3101');await page.getByPlaceholder('비밀번호를 입력하세요').fill('browser-test');await page.getByRole('button',{name:'스튜디오 입장'}).click();await page.getByRole('heading',{name:'어떤 옷을 촬영할까요?'}).waitFor();await page.getByText('촬영 구성 · 총 11장',{exact:true}).waitFor();await page.getByText('스튜디오: 시크한 정면 · 옆모습 · 모델 화보 포즈',{exact:true}).waitFor();assert.equal(await page.getByRole('button',{name:/기본 10장|확장 11장/}).count(),0);assert.ok(await page.getByRole('button',{name:'AI 화보 생성하기'}).isDisabled());await page.getByRole('button',{name:'모델 편집'}).click();await page.getByRole('heading',{name:'모델 프로필 편집'}).waitFor();await page.getByRole('button',{name:'닫기',exact:true}).click();await checkReferenceRemoval(page);await page.screenshot({path:'/tmp/hi-esol-desktop.png',fullPage:true});await page.setViewportSize({width:390,height:844});await page.screenshot({path:'/tmp/hi-esol-mobile.png',fullPage:true});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth));await page.reload();await page.getByRole('heading',{name:'어떤 옷을 촬영할까요?'}).waitFor();await page.getByRole('link',{name:'나의 촬영 기록'}).click();await page.getByRole('heading',{name:'나의 촬영 기록',exact:true}).waitFor();await page.getByText('보관 중인 촬영 기록이 없습니다.').waitFor();assert.equal(await page.getByText(/7일|자동 삭제|보관 기간이 만료/).count(),0);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth));await checkStop(page);assert.deepEqual(errors,[]);console.log('PASS: desktop/mobile login, studio rendering, options, model modal, used reference deletion updates cover and survives refresh, refresh session, no horizontal overflow, no browser JS errors.');}finally{await browser?.close();web.kill('SIGTERM');}
