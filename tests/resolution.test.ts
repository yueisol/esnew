import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import sharp from 'sharp';
import {optionsSchema} from '../src/lib/schema';
import {ratios,resolution} from '../src/lib/resolution';
import {renderPhotographicFinish} from '../src/lib/photographic-finish';
import {edit} from '../src/lib/openai';

test('every ratio uses its maximum exact native size, max quality, and 3840px output',async t=>{
 assert.equal(optionsSchema.parse({}).ratio,'9:16');
 const dir=await mkdtemp(path.join(os.tmpdir(),'esol-res-'));
 process.env.OPENAI_API_KEY='fixture-only';
 for(const ratio of ratios){
  const [rw,rh]=ratio.split(':').map(Number);
  const {size,width,height}=resolution[ratio];
  const [w,h]=size.split('x').map(Number);
  assert.ok(w%16===0&&h%16===0&&h<=3840&&w*h<=8294400);
  assert.ok(h+rh*16>3840||(w+rw*16)*(h+rh*16)>8294400);
  assert.equal(w*rh,h*rw);
  assert.equal(width*rh,height*rw);
  assert.equal(height,3840);
  const src=path.join(dir,size+'.png'),dest=src+'.result';
  const bytes=await sharp({create:{width:w,height:h,channels:3,background:'#6789ab'}}).png().toBuffer();
  t.mock.method(globalThis,'fetch',async (_:string,init:RequestInit)=>{
   const form=init.body as FormData;
   assert.equal(form.get('quality'),'max');
   assert.equal(form.get('size'),size);
   assert.equal(form.get('output_format'),'png');
   return Response.json({data:[{b64_json:bytes.toString('base64')}]});
  });
  const image=await edit('fixture',[],ratio,{signal:new AbortController().signal,dispatch:start=>start()});
  await sharp(image).png().toFile(src);
  await renderPhotographicFinish(src,dest,width,height,'mock','LIFESTYLE');
  const meta=await sharp(dest).metadata();
  assert.deepEqual([meta.width,meta.height],[width,height]);
  const corner=await sharp(dest).extract({left:0,top:0,width:1,height:1}).raw().toBuffer();
  assert.ok(Math.abs(corner[0]-103)<5,'no padding');
  t.mock.restoreAll();
 }
});

test('a smaller provider response cannot pass as a native 4K photo',async t=>{
 process.env.OPENAI_API_KEY='fixture-only';
 const bytes=await sharp({create:{width:216,height:384,channels:3,background:'#222'}}).png().toBuffer();
 const mock=t.mock.method(globalThis,'fetch',async()=>Response.json({data:[{b64_json:bytes.toString('base64')}]}));
 await assert.rejects(edit('fixture',[],'9:16',{signal:new AbortController().signal,dispatch:start=>start()}),/다른 해상도/);
 assert.equal(mock.mock.callCount(),1);
});
