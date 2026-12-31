import sharp from 'sharp';
import {resolution} from './resolution';
import {mkdir,writeFile,rename,unlink,access} from 'node:fs/promises';
import path from 'node:path';
import {renderPhotographicFinish} from './photographic-finish';
import {root,one,run,transaction} from './db';
import type {Options} from './schema';
export type ResultShot={id:string;job_id:string;revision:number};
function checkpoint(s:ResultShot){return path.join(root,'checkpoints',`${s.id}-${s.revision}.png`);}
export async function hasCheckpoint(s:ResultShot){try{await access(checkpoint(s));return true;}catch{return false;}}
export async function checkpointResult(s:ResultShot,bytes:Buffer){
 await mkdir(path.join(root,'checkpoints'),{recursive:true,mode:0o700});
 const dest=checkpoint(s);await writeFile(dest+'.tmp',bytes,{mode:0o600});await rename(dest+'.tmp',dest);
}
export async function finishResult(s:ResultShot,options:Options){
 const {width,height}=resolution[options.ratio];
 const id=`${s.id}-r${s.revision}`,dest=path.join(root,'files',id+'.png');
 const shot=one<{plan:string}>('SELECT plan FROM shots WHERE id=?',s.id);
 const type=shot?JSON.parse(shot.plan).shot_type:'STUDIO';
 await renderPhotographicFinish(checkpoint(s),dest+'.tmp',width,height,`${s.id}:${s.revision}`,type);
 await rename(dest+'.tmp',dest);
 // The grid and archive load small previews; a preview failure must never
 // discard a paid result or trigger a new image request.
 try{
  await sharp(dest).resize({height:960,withoutEnlargement:true}).jpeg({quality:90}).toFile(dest+'.preview.tmp');
  await rename(dest+'.preview.tmp',dest+'.preview.jpg');
 }catch{console.warn(JSON.stringify({event:'preview_unavailable',shot_id:s.id}));}
 transaction(()=>{
  const current=one<{revision:number}>('SELECT revision FROM shots WHERE id=?',s.id);
  if(!current||current.revision!==s.revision)throw new Error('촬영 버전이 변경되었습니다.');
  run('INSERT OR IGNORE INTO assets VALUES(?,?,?,?,?,?)',id,s.job_id,'result','result.png',dest,'image/png');
  run("UPDATE shots SET image_id=?,status=CASE WHEN status='stopped' THEN 'stopped' ELSE 'review_pending' END,review=NULL,approved=0,error=NULL WHERE id=?",id,s.id);
 });
 await unlink(checkpoint(s)).catch(()=>{});
}
