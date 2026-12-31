import {test} from 'node:test';import assert from 'node:assert/strict';
import {planShots,prompt,references,reviewInstruction} from '../src/lib/planner';import {analysisSchema,optionsSchema,type Asset} from '../src/lib/schema';import {retry,ApiError} from '../src/lib/openai';
export const analysis=analysisSchema.parse({category:'TOP',subcategory:'니트',main_color:'블랙',secondary_color:'없음',pattern:'무지',material:'추정 울',texture:'골지',fit:'슬림',silhouette:'일자',neckline:'라운드',shoulder_structure:'기본',sleeve_length:'긴소매',garment_length:'허리',waistline:'일자',hemline:'일자',fastening:'없음',design_details:['골지'],unique_features:[],styling_recommendations:['크림 팬츠','데님'],visual_uncertainties:['혼용률 확인 불가']});
test('new and legacy count inputs produce 11 independent plans with three fixed studio roles',()=>{for(const count of [10,11] as const){const plans=planShots(analysis,optionsSchema.parse({count}));assert.equal(plans.length,11);assert.equal(new Set(plans.map(p=>p.shot_id)).size,11);assert.equal(plans.filter(p=>p.shot_type==='STUDIO').length,3);assert.equal(new Set(plans.map(p=>p.scene+p.pose)).size,11);assert.match(plans[0].framing,/entire top/i);assert.match(plans[3].pose,/얼굴 전체 노출/);assert.match(plans[4].pose,/얼굴 전체 노출/);}const lower=planShots({...analysis,category:'BOTTOM'},optionsSchema.parse({}));assert.match(lower[0].framing,/Waist through feet/);});
test('reference selection preserves identity and each product role under cap',()=>{const assets=Array.from({length:30},(_,i)=>({id:String(i),role:i===27?'face':i===28?'mannequin':i===29?'detail':'cutout'})) as Asset[];const refs=references(assets);assert.equal(refs.length,16);assert.equal(refs[0].role,'face');assert.ok(refs.some(a=>a.role==='detail'));const p=prompt({profile:'model',prompt:'same face'},analysis,planShots(analysis,optionsSchema.parse({}))[0],refs);assert.match(p,/Reference 1: face/);assert.match(p,/never a collage/);assert.match(p,/exact count/);});
test('retry only transient errors, bounded exponential backoff',async()=>{let calls=0;const sleeps:number[]=[];assert.equal(await retry(async()=>{if(++calls<3)throw new ApiError('rate limit',429);return 'ok';},async n=>{sleeps.push(n);}), 'ok');assert.equal(calls,3);assert.ok(sleeps[1]>sleeps[0]);calls=0;await assert.rejects(retry(async()=>{calls++;throw new ApiError('unauthorized',401);},async()=>{}));assert.equal(calls,1);});

test('every category and count includes wide face-visible turn, true profile, full-body mirror and face-free detail crops',()=>{
 for(const category of ['TOP','BOTTOM','DRESS','OUTER','SET','OTHER'] as const){
  for(const count of [10,11] as const){
   const plans=planShots({...analysis,category},optionsSchema.parse({count}));
   const lifestyle=plans.filter(p=>p.shot_type==='LIFESTYLE');
   assert.match(lifestyle[0].framing,/50–65%/);
   assert.match(lifestyle[2].camera_angle,/Diagonal side view|Over-the-shoulder glance/);
   assert.match(lifestyle[2].framing,/Entire head and both shoes/);
   assert.match(lifestyle[2].framing,/face must be clearly visible/);
   assert.match(lifestyle[1].camera_angle,/45–60 degrees/);
   const studio=plans.filter(p=>p.shot_type==='STUDIO');
   assert.match(studio[1].camera_angle,/90-degree side profile/);
   assert.match(studio[2].camera_angle,/Editorial front three-quarter/);assert.match(studio[2].pose,/화보 포즈/);
   const mirror=plans.filter(p=>p.shot_type==='MIRROR');
   assert.match(mirror[0].framing,/entire head, both feet and both shoes/);
   for(const detail of plans.filter(p=>p.shot_type==='DETAIL')){
    assert.match(detail.framing,/entire face and head OUT/);
    assert.match(detail.framing,/80–95%/);
    assert.match(detail.framing,/Do NOT show the whole garment/);
    assert.doesNotMatch(detail.framing,/Show the entire top/);
    const text=prompt({profile:'same adult model',prompt:'preserve identity'},analysis,detail,[]);
    assert.match(text,/MANDATORY COMPOSITION/);
    assert.match(text,/NOT camera framing/);
    assert.match(reviewInstruction(detail),/not as an error by itself/);
   }
  }
 }
});
test('detail focus respects garment category and explicit hairstyle survives composition changes',()=>{
 const top=planShots({...analysis,subcategory:'기본 티셔츠'},optionsSchema.parse({hair:'웨이브'}));
 assert.ok(top.every(p=>p.hairstyle==='웨이브'));
 const detail=top.filter(p=>p.shot_type==='DETAIL');
 assert.match(detail[0].framing,/neckline, shoulder seam/);
 assert.match(detail[1].framing,/fabric weave, sleeve cuff/);
 const bottom=planShots({...analysis,category:'BOTTOM'},optionsSchema.parse({})).filter(p=>p.shot_type==='DETAIL');
 assert.match(bottom[0].framing,/waistband, hip/);
 assert.doesNotMatch(bottom[0].framing,/neckline/);
});
test('new and saved plans receive photographic rendering and grain-aware inspection',()=>{
 const plans=planShots(analysis,optionsSchema.parse({}));
 for(const p of plans){const text=prompt({profile:'same model',prompt:'preserve face'},analysis,{...p,lighting:'Legacy lighting'},[]);assert.match(text,/PHOTOGRAPHIC RENDERING/);assert.match(text,/faithful product color/);assert.match(text,/No CGI gloss/);assert.match(reviewInstruction(p),/grain is intentional/);}
});
test('new shoots avoid the previous pose in each slot and balance recent selections',()=>{
 let recent:ReturnType<typeof planShots>=[];let previous:ReturnType<typeof planShots>=[];
 const seen=new Map<string,Set<string>>();
 for(let n=0;n<12;n++){
  const plans=planShots(analysis,optionsSchema.parse({count:11}),{seed:'shoot-'+n,recent});
  for(const [i,p] of plans.entries()){
   assert.ok(p.variation_id);
   if(previous.length){assert.notEqual(p.variation_id,previous[i].variation_id);assert.notEqual(p.pose,previous[i].pose);}
   const slot=p.variation_id!.split(':')[0];const choices=seen.get(slot)||new Set<string>();choices.add(p.variation_id!);seen.set(slot,choices);
   // First four shoots use different action variants, not only different backgrounds or shot IDs.
   if(n<4)assert.equal(choices.size,n+1);
  }
  previous=plans;recent=[...plans,...recent].slice(0,220);
 }
 assert.ok([...seen.values()].every(s=>s.size>=4));
});
test('same job seed yields stable plan content while different jobs vary framing and actions',()=>{
 const options=optionsSchema.parse({hair:'긴 생머리',notes:'미니멀한 코디'});
 const withoutIds=(plans:ReturnType<typeof planShots>)=>plans.map(({shot_id,...p})=>p);
 const first=planShots(analysis,options,{seed:'one'}),again=planShots(analysis,options,{seed:'one'});
 assert.deepEqual(withoutIds(first),withoutIds(again));
 const second=planShots(analysis,options,{seed:'two',recent:first});
 assert.ok(second.every((p,i)=>p.pose!==first[i].pose));
 assert.ok(second.some((p,i)=>p.camera_angle!==first[i].camera_angle||p.framing!==first[i].framing));
 assert.ok(second.every(p=>p.hairstyle==='긴 생머리'&&p.generation_prompt.includes('미니멀한 코디')));
 assert.ok(second.every(p=>p.generation_prompt.includes('Do not copy the pose')));
});
test('category coverage and legacy plans remain compatible with variation',()=>{
 const old=planShots(analysis,optionsSchema.parse({}),{seed:'old'}).map(({variation_id,...p})=>p);
 for(const category of ['BOTTOM','DRESS'] as const){
  for(let i=0;i<20;i++){
   const plans=planShots({...analysis,category},optionsSchema.parse({}),{seed:String(i),recent:old});
   const middle=plans.filter(p=>p.shot_type==='LIFESTYLE')[1];
   assert.doesNotMatch(middle.pose,/앉|걸터/);assert.match(middle.framing,category==='BOTTOM'?/Lower-body composition/:/Full-length/);
   assert.match(plans.filter(p=>p.shot_type==='MIRROR')[0].framing,/entire head, both feet and both shoes/);
  }
 }
});

test('studio roles stay front/chic direct gaze, profile and editorial across moods and history',()=>{
 assert.equal(optionsSchema.parse({}).count,11);
 assert.equal(optionsSchema.parse({count:10}).count,11);
 for(const category of ['TOP','BOTTOM','DRESS','OUTER','SET','OTHER'] as const){
  let recent:ReturnType<typeof planShots>=[];
  for(let i=0;i<24;i++){
   const plans=planShots({...analysis,category},optionsSchema.parse({mood:i%2?'러블리':'캐주얼',hair:'웨이브'}),{seed:'studio-'+i,recent});
   const [front,side,editorial]=plans.filter(p=>p.shot_type==='STUDIO');
   assert.deepEqual(plans.map(p=>p.shot_type),['LIFESTYLE','LIFESTYLE','LIFESTYLE','MIRROR','MIRROR','MIRROR','STUDIO','STUDIO','STUDIO','DETAIL','DETAIL']);
   assert.match(front.camera_angle,/Straight front view at eye level/);
   assert.match(front.camera_angle,/direct eye contact/);
   assert.match(front.pose,/얼굴·어깨·골반은 정면/);
   assert.match(front.expression,/시크.*웃지 않기/);
   assert.doesNotMatch(front.expression,/미소|옆/);
   assert.match(front.generation_prompt,/No side gaze, smile or turned head/);
   assert.match(side.camera_angle,/True 90-degree side profile/);
   assert.match(side.expression,/얼굴 노출 불필요/);
   assert.match(editorial.camera_angle,/Editorial front three-quarter.*30–45 degrees/);
   assert.match(editorial.pose,/사선.*화보 포즈/);
   assert.doesNotMatch(editorial.pose,/정후면|뒤돌아/);
   assert.match(editorial.framing,/Full-length/);
   if(category==='BOTTOM'||category==='DRESS')assert.doesNotMatch(editorial.pose,/앉|걸터/);
   assert.ok(plans.every(p=>p.hairstyle==='웨이브'));
   assert.match(prompt({profile:'model',prompt:'same face'},analysis,front,[]),/MANDATORY STUDIO ROLE 1\/3/);
   assert.match(reviewInstruction(front),/off-camera gaze or smile instead of the chic direct-gaze studio front/);
   recent=[...plans,...recent].slice(0,220);
  }
 }
});

test('generation and review share distance-aware focus for each kind of shot',()=>{
 const expected:Record<string,RegExp>={
  LIFESTYLE:/midground textures soften gradually/,
  MIRROR:/virtual distance of the reflected outfit/,
  STUDIO:/full visible garment crisp/,
  DETAIL:/Resolve weave, stitch edges and seam construction/
 };
 const plans=planShots(analysis,optionsSchema.parse({}));
 for(const plan of plans){
  for(const text of [prompt({profile:'model',prompt:'identity'},analysis,plan,[]),reviewInstruction(plan)]){
   assert.match(text,expected[plan.shot_type]);
   assert.match(text,/Equal distances have equal sharpness/);
   assert.match(text,/cutout edges/);
  }
 }
});

test('Seoul street, shop and mirror prompts stay local to the selected scene',()=>{
 const first=planShots(analysis,optionsSchema.parse({}),{seed:'first'});
 const next=planShots(analysis,optionsSchema.parse({}),{seed:'first',recent:first});
 assert.notEqual(first[0].scene,next[0].scene);
 assert.equal(new Set(first.slice(0,3).map(p=>p.scene.split(' ')[0])).size,3);
 for(const area of ['홍대','성수','종로']){
  const plans=planShots(analysis,optionsSchema.parse({notes:area+'에서 촬영'}));
  assert.ok(plans.slice(0,6).every(p=>p.scene.startsWith(area)));
  assert.match(plans[1].scene,/매장 안|로스터리 안|서점 안/);
  for(const [i,p] of plans.entries()){
   const text=prompt({profile:'model',prompt:'same'},analysis,p,[]);
   assert.equal(text.includes('LOCATION REALISM'),i<6);
   assert.equal(reviewInstruction(p).includes('cloned bystanders'),i<6);
   if(i===0||i===2){
    assert.match(text,/quiet facade/);
    assert.doesNotMatch(text,/For a shop setting|4–6 metres/);
    assert.match(text,/Adjust the working distance/);
   }
   if(i===1){
    assert.match(text,/merchandise at varied depths/);
    assert.doesNotMatch(text,/For a street setting/);
    assert.match(reviewInstruction(p),/hands do not float/);
   }
   if(i>=3&&i<6)assert.match(text,/continuous floor lines/);
  }
 }
});

test('lifestyle 2 frames the product, with consistent pose, optics and review',()=>{
 const crops={
  TOP:/Upper-body composition.*lower thigh.*entire hem/,
  BOTTOM:/Lower-body composition.*above the waistband.*OUT of frame.*both shoes.*short skirts/,
  OUTER:/short jacket.*entire coat hem/,
  DRESS:/Full-length.*complete dress/,
  SET:/Full-length.*every piece/,
  OTHER:/body region where the referenced item is worn/,
 };
 for(const category of Object.keys(crops) as (keyof typeof crops)[]){
  const item={...analysis,category};
  const plans=planShots(item,optionsSchema.parse({}),{seed:'product'});
  const middle=plans[1];
  assert.equal(middle.lifestyle_product,category);
  assert.match(middle.framing,crops[category]);
  assert.match(middle.framing,/shop surroundings on both sides/);
  assert.ok(plans.every((p,i)=>i===1||!p.lifestyle_product));
  assert.match(reviewInstruction(middle),/wrong body region/);
  for(const index of [0,2])assert.match(plans[index].framing,/Wide environmental full-length/);
  for(const plan of plans){
   const text=prompt({profile:'model',prompt:'identity'},item,plan,[]);
   assert.match(text,/flagship high-resolution professional full-frame camera/);
   if(plan.shot_type==='LIFESTYLE'){
    assert.match(text,/35–50mm/);
    assert.match(text,/gentle optical background defocus/);
    assert.doesNotMatch(text,/smartphone|phone orientation/i);
   }
  }
  if(category==='BOTTOM'){
   assert.match(middle.camera_angle,/upper thigh level/);
   assert.doesNotMatch(middle.camera_angle,/eye level/);
   assert.doesNotMatch(middle.framing,/Full-length|or full body/i);
   assert.match(middle.expression,/프레임 밖/);
   assert.match(reviewInstruction(middle),/Reject a full-body or upper-body substitute/);
   const other=planShots(item,optionsSchema.parse({}),{seed:'product',recent:plans})[1];
   assert.notEqual(other.pose,middle.pose);
  }
 }
});

test('fit, camera and action respond to the garment rather than suggested styling',()=>{
 const cases:[Partial<typeof analysis>,string,RegExp,RegExp][]=[
  [{subcategory:'루즈핏 맨투맨'},'SWEATSHIRT',/sleeve volume/,/35–38mm/],
  [{category:'BOTTOM',subcategory:'모직 밴딩 팬츠'},'LONG',/relaxed waistband/,/35–38mm/],
  [{category:'BOTTOM',subcategory:'숏 팬츠',waistline:'로우라이즈',design_details:['골반 패드']},'SHORT',/leg openings.*low rise.*padded garment/,/38–40mm.*upper thighs/],
  [{category:'BOTTOM',subcategory:'겨울 데님 팬츠',fit:'와이드'},'WIDE',/width of each leg/,/35–38mm/],
  [{subcategory:'헤어리 니트',neckline:'딥 브이넥'},'NECK',/lowest point of the V/,/35–38mm/],
  [{subcategory:'라운드 니트'},'NECK',/complete round neckline/,/35–38mm/],
  [{category:'OUTER',subcategory:'리버시블 무스탕'},'SHEARLING',/collar thickness/,/35–38mm/],
 ];
 for(const [fields,group,feature,angle] of cases){
  const item={...analysis,...fields,styling_recommendations:['숏 팬츠와 브이넥 니트']};
  const poses=new Set<string>();
  let recent:ReturnType<typeof planShots>=[];
  for(let i=0;i<4;i++){
   const plans=planShots(item,optionsSchema.parse({}),{seed:'item-'+i,recent});
   const p=plans[1];
   assert.ok(p.variation_id?.startsWith('LIFESTYLE_1_'+group+':'));
   poses.add(p.pose);
   assert.match(p.camera_angle,angle);
   assert.match(p.framing,feature);
   assert.match(prompt({profile:'same adult',prompt:'identity'},item,p,[]),feature);
   assert.match(reviewInstruction(p),feature);
   if(item.category==='BOTTOM'){
    assert.match(p.framing,/registered model’s natural waist-to-hip/);
    assert.doesNotMatch(plans.map(s=>s.pose).join(' '),/발목.{0,10}교차/);
   }
   if(p.pose.includes('문손잡이')||p.pose.includes('유리문'))assert.match(p.scene,/유리문/);
   recent=[...plans,...recent];
  }
  assert.equal(poses.size,4);
 }
});
test('skirts and uncertain items do not inherit trouser legs or a different garment from styling',()=>{
 for(const subcategory of ['모직 미니 스커트','밴딩 치마','확인 불가']){
  const item={...analysis,category:'BOTTOM' as const,subcategory,fit:'와이드',design_details:['골반 패드 확인 불가'],styling_recommendations:['반바지'],garment_length:'허벅지'};
  const p=planShots(item,optionsSchema.parse({}))[1];
  assert.ok(p.variation_id?.startsWith('LIFESTYLE_1_BOTTOM:'));
  assert.doesNotMatch(p.framing,/leg openings|each leg separately|padded garment/);
 }
});

test('the two detail cuts target distinct features of each item in all supported ratios',()=>{
 const subjects:[Partial<typeof analysis>,RegExp,RegExp][]=[
  [{subcategory:'코튼 맨투맨'},/sleeve volume/,/cuff edge/],
  [{subcategory:'헤어리 라운드 니트'},/round neckline/,/yarn texture/],
  [{subcategory:'리버시블 무스탕',category:'OUTER'},/collar edge/,/same side facing out/],
  [{subcategory:'니트',neckline:'딥 브이넥'},/V point/,/sleeve or hem finish/],
 ];
 for(const [item,first,second] of subjects){
  for(const ratio of ['9:16','3:4','4:5','1:1']){
   const plans=planShots({...analysis,...item},optionsSchema.parse({ratio}),{seed:ratio});
   assert.match(plans[9].framing,first);
   assert.match(plans[10].framing,second);
   assert.match(reviewInstruction(plans[9]),first);
   assert.match(reviewInstruction(plans[10]),second);
   assert.match(plans[0].framing,/40–45mm/);
   assert.match(plans[2].framing,/35–40mm/);
   assert.match(plans[1].camera_angle,/35–38mm/);
  }
 }
});

function lookbookSeries(fields:Partial<typeof analysis>,count:number){
 const item={...analysis,...fields};
 const options=optionsSchema.parse({notes:'성수에서 촬영',hair:'웨이브'});
 let recent:ReturnType<typeof planShots>=[];
 return Array.from({length:count},(_,n)=>{
  const plans=planShots(item,options,{seed:'look-'+n,recent});
  recent=[...plans,...recent].slice(0,220);
  assert.ok(plans.slice(0,6).every(p=>p.scene.startsWith('성수')&&p.hairstyle==='웨이브'));
  return plans;
 });
}

test('seated sweatshirt and knit poses have support, compatible gaze, height and unobstructed hems',()=>{
 const sweat=lookbookSeries({subcategory:'코튼 맨투맨'},9).map(p=>p[1]);
 const knit=lookbookSeries({subcategory:'헤어리 라운드 니트'},9).map(p=>p[1]);
 assert.ok(sweat.every(p=>/sleeve volume/.test(p.framing)));
 assert.ok(knit.every(p=>/side light/.test(p.framing)));
 assert.ok(sweat.some(p=>p.pose.includes('곡목 의자')&&p.scene.includes('곡목 의자')&&p.expression.includes('손끝')));
 assert.ok(knit.some(p=>p.pose.includes('창턱')&&p.scene.includes('원목 창턱')&&p.expression.includes('창밖')));
 for(const p of [...sweat,...knit]){
  assert.equal(p.camera_angle.includes('seated model'),/앉/.test(p.pose));
  if(/앉/.test(p.pose)){
   assert.match(p.camera_angle,/chest level.*without hiding the hem/);
   assert.match(reviewInstruction(p),/table edge do not hide/);
  }
 }
});

test('shearling motions correspond to the entryway and stay out of other garment plans',()=>{
 const coats=lookbookSeries({category:'OUTER',subcategory:'시어링 무스탕'},8).map(p=>p[1]);
 assert.ok(coats.every(p=>/collar thickness/.test(p.framing)&&!/앉/.test(p.pose)));
 assert.ok(coats.some(p=>p.pose.includes('세로 손잡이')&&p.scene.includes('세로 나무 손잡이')&&p.expression.includes('문밖')));
 const shirts=lookbookSeries({subcategory:'셔츠'},12);
 assert.ok(shirts.flat().every(p=>!/칼라|바짓단|맨투맨/.test(p.pose)));
});

test('wide-leg series rotates straight, oblique and profile views without contradicting the crop',()=>{
 const series=lookbookSeries({category:'BOTTOM',subcategory:'와이드 데님 팬츠',garment_length:'발등'},8);
 const angles=new Set<string>();
 for(const plans of series){
  const [first,middle,rear,mirror,oblique]=plans;
  for(const street of [first,rear])assert.match(street.camera_angle,/waist level/);
  assert.match(middle.framing,/space below the shoes/);
  assert.match(mirror.scene,/전신거울/);
  assert.notEqual(oblique.location_id,mirror.location_id);
  assert.match(middle.framing,/above the waistband.*both shoes.*neutral pelvis.*without changing the body/);
  assert.match(mirror.product_focus,/softly rounded hip line/);
  assert.match(middle.camera_angle,/35–38mm.*upper thigh level/);
  const matches=middle.camera_angle.match(/Straight front|90-degree side profile|45–60 degrees/g);
  assert.equal(matches?.length,1);
  angles.add(matches![0]);
  if(middle.pose.includes('정면')){
   assert.match(middle.camera_angle,/Straight front/);
   assert.doesNotMatch(middle.camera_angle,/Photograph the model's/);
  }
  if(middle.pose.includes('정확히 옆'))assert.match(middle.camera_angle,/90-degree side profile/);
  assert.match(reviewInstruction(middle),/face must be outside/);
 }
 assert.equal(angles.size,3);
});

test('fresh shoots vary location, distance and placement independently of garment and district',()=>{
 const items:Partial<typeof analysis>[]=[
  {subcategory:'맨투맨'},{subcategory:'니트'},{category:'OUTER',subcategory:'무스탕'},
  {category:'BOTTOM',subcategory:'와이드 데님 팬츠'},{category:'BOTTOM',subcategory:'스커트'},
  {category:'DRESS',subcategory:'원피스'},{category:'SET'},{category:'OTHER'},
 ];
 for(const fields of items){
  const series=lookbookSeries(fields,24);
  const shops=series.slice(0,10).map(plans=>plans[1].scene.split(' · ')[0]);
  assert.equal(new Set(shops).size,10);
  const locations=series.map(plans=>plans.slice(0,6));
  for(const [n,current] of locations.entries()){
   const previous=locations[n-1]??[];
   assert.equal(new Set(current.map(p=>p.location_id)).size,6);
   for(const [i,p] of current.entries()){
    assert.ok(p.location_id&&p.layout);
    assert.ok(!previous.some(old=>old.location_id===p.location_id));
    assert.notEqual(p.layout.distance,previous[i]?.layout?.distance);
    assert.notEqual(p.layout.placement,previous[i]?.layout?.placement);
    assert.notEqual(p.framing,previous[i]?.framing);
    assert.notEqual(p.pose,previous[i]?.pose);
    assert.match(p.generation_prompt,/Improvise small lived-in details/);
    if(i===0||i===2)assert.match(p.framing,/Aim for (52|58|64)%/);
   }
  }
  const middle=locations.map(plans=>plans[1]);
  assert.ok(new Set(middle.map(p=>p.pose)).size>=4);
  assert.ok(middle.some(p=>p.pose===middle[0].pose&&p.location_id!==middle[0].location_id));
 }
});

test('free-form locations are specific to one shoot, with open design for cached or repeated ideas',()=>{
 const options=optionsSchema.parse({notes:'문래동에서 촬영'});
 const ideas={frontStreet:'제본소 맞은편의 낡은 벽보',interior:'유리 공예 주문 매장과 색유리 견본',rearStreet:'고가 너머 창고를 개조한 소극장'};
 const first=planShots(analysis,options,{seed:'first',ideas});
 const second=planShots(analysis,options,{seed:'again',recent:first,ideas});
 const cached=planShots(analysis,options,{seed:'cached',recent:first});
 const model={profile:'model',prompt:'same'};
 for(const [i,idea] of Object.values(ideas).entries()){
  assert.ok(first[i].scene.startsWith('문래동')&&first[i].scene.includes(idea));
  assert.ok(prompt(model,analysis,first[i],[]).includes(idea));
  assert.ok(reviewInstruction(first[i]).includes(idea));
  for(const p of [second[i],cached[i]]){
   assert.ok(!p.scene.includes(idea));
   assert.match(prompt(model,analysis,p,[]),i===1?/business of any trade/:/Invent a new block/);
  }
 }
 assert.ok(first.slice(3).every(p=>!p.location_idea));
});

test('all roles stay stationary, mirror views widen and the third street shot always shows the face',()=>{
 const model={profile:'model',prompt:'identity'};
 const views=new Set<string>();
 for(const fields of [
  {subcategory:'니트'},{subcategory:'맨투맨'},{category:'OUTER',subcategory:'무스탕'},
  {category:'BOTTOM',subcategory:'와이드 데님 팬츠'},{category:'BOTTOM',subcategory:'숏 팬츠'},
  {category:'BOTTOM',subcategory:'밴딩 바지'},{category:'BOTTOM',subcategory:'스커트'},
  {category:'DRESS'},{category:'SET'},{category:'OTHER'},
 ] as Partial<typeof analysis>[]){
  const item={...analysis,...fields};
  for(const plans of lookbookSeries(fields,20)){
   for(const p of plans){
    assert.doesNotMatch(p.pose,/걷|걸어|걸음|워킹|보행|내딛|내디|보폭|계단|뒤꿈치|런웨이|발을.*옮기/);
    assert.doesNotMatch(p.scene,/계단|촬영용 단/);
    assert.match(prompt(model,item,p,[]),/Stationary poses only.*No walking.*stair climbing/);
    assert.match(reviewInstruction(p),/No walking.*stair climbing.*passed=false/);
   }
   const [,shop,turn,...rest]=plans;
   assert.match(shop.camera_angle,/35–38mm|38–40mm/);
   assert.match(shop.framing,/15% clear scene width on each side/);
   assert.match(turn.camera_angle,/both eyes are visible/);
   assert.doesNotMatch(turn.expression,/얼굴 노출 불필요/);
   views.add(turn.camera_angle.split('.')[0]);
   for(const text of [prompt(model,item,turn,[]),reviewInstruction(turn)]){
    assert.match(text,/face must be clearly visible/);
    assert.doesNotMatch(text,/face need not|135–150|Rear three-quarter|hidden faces in side/);
   }
   for(const p of rest.slice(0,3)){
    assert.match(p.camera_angle,/28–32mm/);
    assert.match(p.framing,/entire head, both feet and both shoes.*room on both sides.*50–65%/);
    assert.doesNotMatch(p.framing,/head-to-upper-thigh/);
   }
   assert.match(plans[5].camera_angle,/Seated oblique/);
   assert.match(plans[5].framing,/Include the seat/);
  }
 }
 assert.deepEqual(views,new Set(['Diagonal side view','Over-the-shoulder glance']));
});

test('prior stair and walking plans are reconciled for generation and review without rewriting history',()=>{
 const plans=planShots(analysis,optionsSchema.parse({}));
 const legacy={...plans[2],scene:'성수 골목 · 낮은 계단',pose:'카메라 반대쪽 계단을 오르기',camera_angle:'Rear three-quarter view, 135–150 degrees',framing:'The face need not be visible',expression:'얼굴 노출 불필요'};
 const mirror={...plans[4],camera_angle:'Three-quarter mirror reflection',pose:'한 걸음 옮기기',framing:'Relaxed head-to-upper-thigh reflection'};
 const edited={...plans[7],pose:'워킹 중'};
 for(const p of [legacy,mirror,edited]){
  const before=JSON.stringify(p);
  for(const text of [prompt({profile:'model',prompt:'identity'},analysis,p,[]),reviewInstruction(p)]){
   assert.doesNotMatch(text,/135–150|face need not|계단|걸음|워킹 중|head-to-upper-thigh|얼굴 노출 불필요.*Rear three-quarter/);
   assert.match(text,/Stationary poses only/);
   if(p===legacy)assert.match(text,/both eyes visible/);
   if(p===mirror)assert.match(text,/28–32mm/);
  }
  assert.equal(JSON.stringify(p),before);
 }
});

test('candid views require visible asymmetry, with free hand contact in every mirror view',()=>{
 const model={profile:'model',prompt:'identity'};
 for(const fields of [
  {subcategory:'니트'},{subcategory:'맨투맨'},{category:'OUTER',subcategory:'무스탕'},
  {category:'BOTTOM',subcategory:'와이드 데님 팬츠'},{category:'BOTTOM',subcategory:'숏 팬츠'},
  {category:'BOTTOM',subcategory:'밴딩 바지'},{category:'BOTTOM',subcategory:'스커트'},
  {category:'DRESS'},{category:'SET'},{category:'OTHER'},
 ] as Partial<typeof analysis>[]){
  const item={...analysis,...fields};
  for(const plans of lookbookSeries(fields,16)){
   for(const [i,p] of plans.entries()){
    const text=prompt(model,item,p,[]);
    const review=reviewInstruction(p);
    if(i>=6){
     assert.doesNotMatch(text+review,/standing at attention|rigid attention stance/);
     continue;
    }
    assert.doesNotMatch(p.pose,/나란히|평행하게|고르게|차렷|빈손.*내리기|곧게|양손.*내리기/);
    assert.ok(text.includes(p.pose),'new poses should reach the image API unchanged');
    assert.match(text,/No standing at attention/);
    assert.match(review,/Reject a rigid attention stance.*passed=false/);
    assert.doesNotMatch(text,/centered straight standing portrait/);
    if(i>=3){
     assert.match(p.pose,/빈손/);
     assert.match(p.pose,/귀|귓바퀴|머리|벽|선반|등받이|커튼|테이블|좌면|무릎 바깥/);
     assert.match(text,/phone alone does not count/);
     assert.match(text,i===5?/one side of the seat/:/one leg support more weight/);
    }
    if(i===1&&item.category==='BOTTOM'){
     assert.match(p.pose,/무릎|체중|다리에|발끝/);
     assert.match(text,/asymmetry in the visible knee.*Do not widen the crop/);
    }
   }
  }
 }
});

test('saved and manual stiff poses get relaxed substitutes without changing the archived plans',()=>{
 const plans=planShots(analysis,optionsSchema.parse({}));
 for(const i of [0,1,2,3,4,5]){
  const pose=['평지에서 양발을 나란히 고정하고 양손은 옷을 가리지 않게 내리기','차렷 자세','뒤돌아보면서 차렷','정면 전신 거울 앞에서 두 발을 나란히 두고 빈손은 몸 옆으로 내리기','한 걸음 내딛기','벤치에 앉아 등을 곧게 유지하기'][i];
  const old={...plans[i],pose};
  for(const text of [prompt({profile:'model',prompt:'identity'},analysis,old,[]),reviewInstruction(old)]){
   assert.ok(!text.includes(pose));
   assert.match(text,/No standing at attention/);
   if(i===2)assert.match(text,/face must be clearly visible/);
   if(i>=3)assert.match(text,/빈손/);
   if(i===5)assert.match(text,/앉아.*좌면/);
  }
  assert.equal(old.pose,pose);
 }
});
