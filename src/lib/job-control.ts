import {one,run,transaction} from './db';
import type {RequestControl} from './openai';

export function stopJob(id:string){
 return transaction(()=>{
  const changed=run(`UPDATE jobs SET status='stopped',error=NULL
   WHERE id=? AND status IN ('queued','analyzing','planning','running')`,id);
  if(changed.changes){
   run(`UPDATE shots SET status='stopped',error=NULL WHERE job_id=?
    AND status IN ('queued','generating','review_pending','reviewing')`,id);
  }
  return one<{status:string}>('SELECT status FROM jobs WHERE id=?',id);
 });
}

// Web and worker are separate processes. Serialize only the synchronous start
// of each fetch with stopJob, never hold a write lock while awaiting the network.
export async function withJobControl<T>(id:string,fn:(control:RequestControl)=>Promise<T>){
 const controller=new AbortController();
 const check=()=>{
  if(!one("SELECT 1 FROM jobs WHERE id=? AND status IN ('analyzing','running')",id))
   controller.abort();
 };
 const timer=setInterval(check,100);
 try{
  check();
  controller.signal.throwIfAborted();
  return await fn({
   signal:controller.signal,
   dispatch:start=>transaction(()=>{
    check();
    controller.signal.throwIfAborted();
    return start();
   })
  });
 }finally{clearInterval(timer);}
}
