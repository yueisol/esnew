import {createHash} from 'node:crypto';
function rank(seed:string,key:string){return createHash('sha256').update(seed+'|'+key).digest().readUInt32BE(0);}
export function pick<T>(items:T[],seed:string,key:string){return items[rank(seed,key)%items.length];}

// A strict least-used queue eventually repeats once per history window.
// Cover the initial set, then leave room for new combinations while still
// preferring less frequent choices and excluding the most recent ones.
export function rotate<T extends string>(keys:T[],history:string[],seed:string,role:string,avoid:string[]=[]):T{
 const available=new Set<string>(keys);
 const past=history.filter(id=>available.has(id));
 const counts=new Map<string,number>();
 for(const id of past)counts.set(id,(counts.get(id)??0)+1);
 const blocked=past.slice(0,Math.floor(keys.length/2));
 const jitter=past.length<keys.length?1:2.5;
 const score=(id:string)=>(counts.get(id)??0)+jitter*rank(seed,role+id)/2**32;
 const eligible=keys.filter(key=>!blocked.includes(key));
 const fresh=eligible.filter(key=>!avoid.includes(key));
 return (fresh.length?fresh:eligible).sort((a,b)=>score(a)-score(b))[0];
}
