import {test} from 'node:test';
import assert from 'node:assert/strict';
import {seoulScenes} from '../src/lib/scene-variety';
import type {Plan} from '../src/lib/schema';

test('Seoul-wide and single-neighborhood briefs exceed a thousand distinct settings without rotating venue templates',()=>{
 for(const notes of ['','망원동에서 촬영']){
  let recent:Plan[]=[];
  const streets=new Set<string>(),shops=new Set<string>(),mirrors=new Set<string>(),areas=new Set<string>();
  for(let i=0;i<1200;i++){
   const {lifestyle,mirror}=seoulScenes('stress'+i,notes,recent);
   for(const [j,p] of lifestyle.entries()){
    if(notes)assert.ok(p.scene.startsWith('망원동 '));
    assert.ok(!recent.some(last=>last.scene===p.scene));
    areas.add(p.location_id.split('/')[1]);
    (j===1?shops:streets).add(p.scene);
   }
   mirror.forEach(p=>mirrors.add(p.location_id));
   recent=[...lifestyle,...mirror,...recent].slice(0,120) as Plan[];
  }
  assert.equal(areas.size,notes?1:25);
  assert.ok(streets.size>1000&&shops.size>1000);
  assert.equal(mirrors.size,8);
 }
});
