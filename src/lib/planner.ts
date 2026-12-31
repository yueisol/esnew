import {fitDirection,productCamera,detailTargets} from './garment-direction';
import {locationDirection,reviewLocation,focusDirection,photographicDirection,photographicLighting} from './photographic-direction';
import {varyShot} from './shot-variety';
import {seoulScenes,applyLocationIdeas} from './scene-variety';
import {randomUUID} from 'node:crypto';
import type {Analysis,Options,Plan,Asset,LocationIdeas} from './schema';
export function references(assets:Asset[],max=16){
 const priority=['face','reference','body','cutout','mannequin','detail'];
 const ordered:Asset[]=[];
 for(const r of priority){const a=assets.find(a=>a.role===r);if(a)ordered.push(a);}
 for(const a of assets)if(!ordered.includes(a))ordered.push(a);
 return ordered.slice(0,max);
}
type Composition = Pick<Plan, 'pose' | 'camera_angle' | 'framing' | 'lifestyle_product'>;

const categoryFraming: Record<Analysis['category'], string> = {
 TOP: 'Show the entire top, including sleeves and hem; keep its neckline and silhouette readable.',
 BOTTOM: 'Waist through feet or full body. Keep waistband, leg/skirt silhouette and entire hem visible. Never upper-body-only.',
 DRESS: 'Show the entire dress and hem, waistline and skirt drape.',
 OUTER: 'Show the entire outer garment, shoulders, sleeves, front or back construction as appropriate to the view.',
 SET: 'Show all pieces of the set and their full silhouette.',
 OTHER: 'Show the entire sales product clearly on the registered model.',
};

// The wider shop view still has a garment-specific crop.
// Store the category in the plan so retries and review use the same contract.
const lifestyleCrop: Record<Analysis['category'], string> = {
 TOP: 'Upper-body composition from the top of the head to the lower thigh, clear of the knee joint. Leave natural headroom and both sleeves, cuffs and the entire hem in view. Center the top, not the face. Exclude the feet.',
 BOTTOM: 'Lower-body composition. Start just above the waistband, with head, face, shoulders and chest OUT of frame. Center the waistband-to-hem silhouette. Show the entire waistband, hip fit, drape and every visible hem. For long trousers or skirts include both shoes and clear floor space. For shorts or short skirts end below the hem, away from knee joints. Keep hands, counters and other garments clear of the waist and hem. Never widen to a head-to-toe portrait.',
 OUTER: 'Upper-body composition from the head to the lower thigh, clear of the knee joint for a short jacket. For longer outerwear, allow additional room to include the entire coat hem with space below it. Keep collar, cuffs, opening and full silhouette in view.',
 DRESS: 'Full-length composition centered on the complete dress, with neckline, waist, skirt drape and hem visible down to the shoes.',
 SET: 'Full-length composition showing every piece together, including their proportions, waist transition and hems down to the shoes.',
 OTHER: 'Frame the body region where the referenced item is worn. Show the complete item with generous margins and enough body context to judge its fit.',
};

const detailRegions: Record<Analysis['category'], [string, string]> = {
 TOP: ['neckline, shoulder seam and upper sleeve', 'fabric weave, sleeve cuff or lower hem and natural drape'],
 BOTTOM: ['waistband, hip fit and visible pocket or fastening', 'fabric weave, leg/skirt seam and hem'],
 DRESS: ['waist construction, visible neckline or bodice seam', 'skirt fabric, folds and hem'],
 OUTER: ['collar, shoulder seam and visible front fastening', 'sleeve cuff, pocket seam or outer fabric texture'],
 SET: ['construction of the upper piece', 'fabric and seams of the lower piece'],
 OTHER: ['a clearly evidenced structural detail of the product', 'a different evidenced fabric or seam detail'],
};

const mirrorOptics='Wide 28–32mm equivalent view, tall mirror at a generous distance, phone upright and level. Keep verticals straight and limbs free from edge distortion. No ultra-wide fisheye or digital zoom.';
const mirrorFrame='Mandatory full-body mirror selfie: show entire head, both feet and both shoes in the reflection. Include a strip of floor, visible mirror edges and substantial real room on both sides. Keep the reflected figure within 50–65% of frame height. Phone beside the face, clear of the garment.';

function composition(type: string, i: number, a: Analysis): Composition {
 const product = categoryFraming[a.category];
 if (type === 'DETAIL') {
  const regions=detailTargets(a)??detailRegions[a.category];
  return {
   pose: i === 0 ? '등록 모델이 상품을 착용한 채 정지해 구조적 디테일을 가리지 않고 드러내기' : '등록 모델이 상품을 착용한 채 팔을 편안히 내려 소재의 자연스러운 주름과 드레이프 보여주기',
   camera_angle: i === 0 ? 'Close camera perpendicular to the selected garment detail, not to the face' : 'Close oblique camera angle revealing actual fabric relief and drape',
   framing: `Extreme garment close-up of ${regions[i]}. Crop the entire face and head OUT of frame. Product fabric and construction must occupy 80–95% of the image. Show only a small part of the wearing body for fit context. Do NOT show the whole garment or full body. Choose only details visible in the uploaded references; do not invent pockets, fastenings or seams. This is a close camera photograph of clothing worn by the SAME model, never a detached fabric sample.`,
  };
 }
 if (type === 'LIFESTYLE') {
  if(i===1){
   return {
    lifestyle_product:a.category,
    pose:a.category==='BOTTOM'?'한쪽 무릎을 부드럽게 풀고 옆선을 드러내기':'창틀 옆에 사선으로 서서 한 손을 창틀에 얹기',
    camera_angle:`${productCamera(a)} Keep the lens level and verticals straight.`,
    framing:`${lifestyleCrop[a.category]} Wide environmental product shot. Leave recognizable shop surroundings on both sides of the product. Allow at least 15% clear scene width on each side. Increase camera distance while keeping the product sharp and the required body region in frame. ${fitDirection(a)}`,
   };
  }
  const pose = i===0?'카메라와 45도 사선으로 서기':'평지에 사선으로 서서 얼굴을 카메라 쪽으로 돌리기';
  const camera_angle = i===0?'Front three-quarter view, body rotated 45 degrees from camera':'Turn the head comfortably toward the camera so both eyes are visible. Keep the chin clear of the near shoulder. Avoid twisting the neck or spine.';
  const lens=i===0?'40–45mm':'35–40mm';
  const frame = `Wide environmental full-length photograph. Use a ${lens} full-frame perspective. Adjust the working distance to achieve the planned subject scale in the selected aspect ratio. Entire head and both shoes inside the frame. Model occupies 50–65% of image height with at least 10% breathing room above head and below feet. Include substantial real scene on both sides. Negative space must be the photographed environment, NOT blank padding or a border. Do not zoom in for a portrait.`;
  return {pose, camera_angle, framing: `${frame} ${product}${i === 2 ? ' The face must be clearly visible, unobstructed by hair or clothing. Show at most a small part of the back. Preserve only evidenced garment construction.' : ''}`};
 }
 if (type === 'MIRROR') {
  return {
   pose: ['전신거울과 충분한 거리를 두고 스마트폰을 얼굴 옆에 들기, 얼굴 전체 노출', '사선으로 서서 휴대폰을 어깨 옆에 들기, 얼굴 전체 노출', '편안하게 앉아 몸을 사선으로 틀기'][i],
   camera_angle: ['Front full-length reflection in a tall mirror', 'Three-quarter mirror reflection, torso rotated 45 degrees', 'Seated oblique mirror reflection, torso angled 60 degrees'][i]+'. '+mirrorOptics,
   framing: `${mirrorFrame} ${i===2?'Include the seat and both shoes below the seated figure.':'Face clearly visible beside phone.'} ${product}`,
  };
 }
 return {
  pose: ['얼굴·어깨·골반을 정면으로 두고 카메라 렌즈를 시크하게 응시하며 서기', '몸과 골반을 카메라에 정확히 옆으로 두고 자연스럽게 서기', '사선으로 체중을 옮겨 비대칭 실루엣을 만드는 모델 화보 포즈'][i],
  camera_angle: ['Straight front view at eye level. Face, shoulders and hips square to camera; direct eye contact with the lens. No head turn or off-camera gaze', 'True 90-degree side profile of torso and hips. Keep both shoulders aligned in profile; do not rotate torso into front or three-quarter view', 'Editorial front three-quarter view, torso rotated 30–45 degrees. Capture a deliberate asymmetric fashion-model pose, distinct from the straight front and side standing shots. No rear view'][i],
  framing: `${i === 2 || a.category !== 'TOP' ? 'Full-length photograph including entire garment hem and shoes, with breathing room for the editorial silhouette.' : 'Head to below hips with comfortable margins, entire top visible.'} ${product} ${i === 1 ? 'Face visibility is optional; preserve the required garment orientation instead of forcing a frontal face. Keep hair clear of garment construction.' : 'Keep the face visible and the sales product unobstructed.'}`,
 };
}

export function planShots(a: Analysis, o: Options, context: {seed?:string;recent?:Plan[];scenes?:ReturnType<typeof seoulScenes>;ideas?:LocationIdeas} = {}): Plan[] {
 const seed=context.seed||randomUUID();
 const scenes=context.scenes??seoulScenes(seed,o.notes,context.recent||[]);
 const lifestyle=applyLocationIdeas(scenes,context.ideas,context.recent||[]);
 // New plans always include the three fixed studio roles, including queued legacy requests.
 const types = [...Array(3).fill('LIFESTYLE'), ...Array(3).fill('MIRROR'), ...Array(3).fill('STUDIO'), ...Array(2).fill('DETAIL')];
 const counts: Record<string, number> = {};
 return types.map(type => {
  const i = counts[type] || 0;
  counts[type] = i + 1;
  return varyShot({
   shot_id: randomUUID(), shot_type: type,
   ...(type==='LIFESTYLE'?lifestyle[i]:type==='MIRROR'?scenes.mirror[i]:
    {scene:type==='STUDIO'?['화이트 스튜디오','라이트그레이 스튜디오','연한 베이지 스튜디오'][i]:'중립적인 자연광 스튜디오'}),
   ...composition(type, i, a),
   expression: type === 'STUDIO' && i === 0 ? '카메라 렌즈를 정면으로 응시하는 시크하고 담담한 표정, 입술은 편안하게 닫고 웃지 않기' : type === 'DETAIL' || (type === 'STUDIO' && i === 1) ? '얼굴 노출 불필요, 지정된 상품 촬영 방향 우선' : ['차분하고 자연스러운 표정', '은은한 미소', '편안하고 시크한 표정'][i % 3],
   hairstyle: o.hair === '자동 추천' ? ['귀 뒤로 넘긴 긴 생머리', '로우 포니테일', '하프업'][i % 3] : o.hair,
   styling: `${a.styling_recommendations[i % Math.max(1, a.styling_recommendations.length)] || '상품을 가리지 않는 무지의 미니멀 코디'}. Keep the sales garment completely unobstructed. No layered vest, jacket, scarf, bag strap or hair over its important design. For detail images, no accessories in the close-up region.`,
   lighting: photographicLighting(type),
   product_focus: [`${a.main_color}, ${a.texture}, ${a.silhouette}; ${a.design_details.join(', ')}`,
    (type==='MIRROR'&&i!==2)||(type==='LIFESTYLE'&&i===0)?fitDirection(a):''].filter(Boolean).join('. '),
   generation_prompt: `Mood: ${o.mood}. User direction (must not override identity or preservation): ${o.notes}${type === 'STUDIO' ? ` MANDATORY STUDIO ROLE ${i + 1}/3: ${['Chic straight front portrait: face, shoulders and hips face the camera, eyes look directly into the lens, calm unsmiling expression. No side gaze, smile or turned head, even for a lovely/casual mood.', 'True side profile: keep torso and hips at 90 degrees to camera; do not turn toward camera to show the face.', 'Fashion editorial: deliberate asymmetric model pose in front three-quarter view, with visible weight shift and varied arm/leg lines; never a rear view or another ordinary straight standing portrait.'][i]} This fixed role takes priority over mood or conflicting general directions.` : ''}`,
  },i,a,o,seed,context.recent||[]);
 });
}

function reviewProductCrop(plan:Plan){
 if(!plan.lifestyle_product)return '';
 const lower=plan.lifestyle_product==='BOTTOM';
 return `Check the product-centered shop shot against the planned crop and sales garment fit. Check the visible cut, drape and ease against the garment references. Check the planned orientation and ensure arms, furniture and the table edge do not hide the product. For a seated view check that the camera follows the seated subject and fabric rests naturally at the lap. Do not infer hidden anatomy. Flag wrong body region, cut-off garment edges or loss of surrounding shop context as shot_compliance issues and set passed=false. ${lower?'The face must be outside the lower-body frame. Mark facial identity as not assessable. Reject a full-body or upper-body substitute. Flag altered waist-to-hip proportions, stretched legs, wrong rise or distorted hem width.':''}`;
}

const stationary='Stationary poses only. Keep feet supported on level ground or stay seated as planned. No walking, running, striding, stepping, lifted heels, stairs or stair climbing, even in reflections. No walking figures in the background. Keep the planned framing even when feet are outside the crop.';

function faceTurn(p:Plan){
 return p.shot_type==='LIFESTYLE'&&(p.variation_id?.startsWith('LIFESTYLE_2:')||/rear three-quarter|135–150|95–105 degrees/i.test(p.camera_angle));
}

function isCandid(p:Plan){
 return p.shot_type==='LIFESTYLE'||p.shot_type==='MIRROR';
}

function seated(p:Plan){
 return /앉|걸터|seated/i.test(p.pose+' '+p.camera_angle)||p.variation_id?.startsWith('MIRROR_2:');
}

function relaxedPose(p:Plan){
 if(p.shot_type==='MIRROR'){
  const action=seated(p)?'사선으로 앉아 빈손으로 좌면을 짚고 그쪽으로 살짝 기대기':
   '한쪽 다리에 체중을 두고 다른 무릎을 풀며 빈손으로 귀 뒤 머리를 정리하기';
  return action+'. 스마트폰은 얼굴 옆에 들고 얼굴과 상품은 가리지 않기';
 }
 if(p.lifestyle_product==='BOTTOM')return '한쪽 무릎만 살짝 이완해 밑단의 주름 차이를 보여주고 허리선 비워 두기';
 if(faceTurn(p))return '한쪽 다리에 기대고 어깨를 낮춰 렌즈 쪽으로 편하게 돌아보기';
 if(seated(p))return '비스듬히 앉아 한 손은 좌면을 짚고 반대 손은 무릎 옆에 얹어 어깨의 힘 풀기';
 return '한쪽 다리에 체중을 싣고 반대 손으로 귀 뒤 머리를 정리하며 어깨를 살짝 기울이기';
}

function candidDirection(p:Plan){
 if(!isCandid(p))return '';
 const posture=seated(p)
  ? 'Rest into one side of the seat with a small natural lean and uneven shoulder heights.'
  : 'Let one leg support more weight, soften the other knee and relax one shoulder. Keep both soles grounded without locking the knees.';
 const gesture=p.lifestyle_product==='BOTTOM'
  ? 'Show a subtle asymmetry in the visible knee, toe angle or fabric drape. Keep the actual waistband level and both hems clear. Do not widen the crop to show a gesture.'
  :p.shot_type==='MIRROR'
  ? 'The phone alone does not count as a gesture. Give the free hand the planned natural contact and bend its elbow comfortably.'
  : 'Give one arm a purposeful bend or a light point of contact, keeping the garment clear.';
 return ' No standing at attention or stiff mannequin pose, even in a front view. Avoid a rigid torso, locked knees and arms pinned to the sides. '+posture+' '+gesture+' Keep the requested viewing angle and natural proportions. No exaggerated hip push.';
}

// Reconcile saved plans and manually edited poses in memory. Preserve the original archive.
function capturePlan(saved:Plan):Plan{
 const p={...saved};
 const turn=faceTurn(p);
 const motion=/걷[기다느는던지자고]|걸어|걸음|워킹|보행|내딛|내디|보폭|계단|뒤꿈치.*들|발을.*(?:단에|옮기)|런웨이|walk|strid|stair|mid[- ]?step|running/i;
 const steps=/계단|stair|촬영용 단/i;
 if(steps.test(p.scene)){
  p.scene=p.scene.split(' · ').filter(s=>!steps.test(s)).join(' · ')||'평평하고 넓은 촬영 공간';
  delete p.location_idea;
 }
 const rigid=/차렷|차려\s*자세|at attention|팔을.*(?:몸에|옆구리에)\s*붙이|(?:두 발|양발).*(?:나란히|평행|고르게)|빈손.*(?:내리기|자연스럽게 펴기)|양손.*편하게 내려|상체를 곧게|등을 곧게/i;
 if(isCandid(p)){
  if(motion.test(p.pose)||rigid.test(p.pose))p.pose=relaxedPose(p);
  p.generation_prompt=(p.generation_prompt??'').replace('Use a centered straight standing portrait only when explicitly required by the shot plan. ','');
 }else if(motion.test(p.pose)){
  p.pose=p.shot_type==='STUDIO'&&p.variation_id?.startsWith('STUDIO_2:')?'양발을 평지에 고정하고 한쪽 팔꿈치를 구부린 비대칭 사선 화보 포즈':
   '평지에서 양발을 고정하고 양손은 옷을 가리지 않게 내리기';
 }
 if(turn&&/Rear three-quarter|135–150|face need not be visible/i.test(p.camera_angle+' '+p.framing)){
  p.pose='한쪽 다리에 기대고 팔꿈치를 느슨하게 접어 가까운 어깨 너머로 카메라를 뒤돌아보기';
  p.camera_angle='Hips at 95–105 degrees from front. Relax the shoulders toward the lens, both eyes visible, no neck strain.';
  p.expression='카메라를 바라보는 편안한 표정';
  p.framing='Wide environmental full-length photograph, 35–40mm. Entire head and both shoes in frame. Model occupies 50–65% of frame height. The face must be clearly visible. Show only a sliver of the back.';
 }
 if(p.shot_type==='MIRROR'&&!p.camera_angle.includes(mirrorOptics)){
  p.camera_angle+=' '+mirrorOptics;
  p.framing=mirrorFrame+' Keep the entire garment and face visible.';
 }
 if(p.lifestyle_product&&!p.framing.includes('Wide environmental product shot')){
  p.camera_angle=p.camera_angle.replace(/(?:40–45|45–50|35–45|50)mm/g,'35–40mm').replace('10–15%','16–20%');
  const fit=p.framing.split('tight detail crop.')[1]?.split(/Aim for about|Adjust distance for about/)[0]??'';
  p.framing=lifestyleCrop[p.lifestyle_product]+' Wide environmental product shot, at least 15% clear shop space on each side. '+fit;
 }
 return p;
}

function shotRules(p:Plan){
 const face=faceTurn(p)?' The face must be clearly visible in a diagonal or over-the-shoulder glance. Both eyes and the facial features must be readable. No back-only view, hidden face or forced neck rotation.':'';
 return stationary+face+candidDirection(p);
}

export function reviewInstruction(saved: Plan): string {
 const plan=capturePlan(saved);
 return `Quality check. Compare last generated image against model face/body and garment references. Earlier result images are other shots; check excessive similarity. Check garment preservation, anatomy, mirror physics and visibility. Evaluate camera direction, framing, subject scale and crop against this EXACT plan: ${JSON.stringify(plan)}. Treat a frontal torso substitute for a required angled or side view, a tightly filled portrait instead of a wide environmental shot, cropped feet in the full-body mirror shot, or a portrait instead of a garment detail close-up, an off-camera gaze or smile instead of the chic direct-gaze studio front, or ordinary standing/rear view instead of the planned studio editorial pose as shot_compliance issues and set passed=false. Mandatory pose rules: ${shotRules(plan)} ${isCandid(plan)?'Reject a rigid attention stance even when the camera angle is correct. Judge the visible posture only.':''} Set passed=false for violations or for a tight crop that removes required surroundings. ${faceTurn(plan)?'Reject a rear-only image or face obscured by the shoulder or hair.':'When a face is explicitly optional or excluded, record its absence as not assessable, not as an error by itself.'} For detail shots, partial garment/body visibility is intentional. ${reviewProductCrop(plan)} Check for waxy skin, plastic-looking cloth, implausible lighting, excessive bokeh or harsh sharpening. ${reviewLocation(plan.shot_type)} Assess focus against this direction: ${focusDirection(plan.shot_type)} Flag lost garment detail, depth discontinuities or artificial outlines as shot_compliance issues and set passed=false. Very faint monochrome photographic grain is intentional, not a defect by itself; flag it only if it obscures garment detail or creates visible artifacts. Give Korean issues and mark other uncertainties honestly.`;
}

export function prompt(model:{profile:string;prompt:string},a:Analysis,saved:Plan,refs:Asset[],feedback=''){
 const p=capturePlan(saved);
 return `Create ONE independent commercial fashion photograph, never a collage.\nA. MODEL IDENTITY: ${model.profile}\n${model.prompt}\nReference roles in exact input order:\n${refs.map((r,i)=>`Reference ${i+1}: ${r.role}`).join('\n')}\nB. PRODUCT IDENTITY: ${JSON.stringify(a)}\nC. STYLING: ${p.styling}\nD. SCENE: ${p.scene}\n${locationDirection(p)}\nE. POSE: ${p.pose}; expression ${p.expression}; hair ${p.hairstyle}\nF. CAMERA (MANDATORY COMPOSITION): ${p.camera_angle}; ${p.framing}. These shot-specific angle, distance and crop instructions take precedence over a generic face portrait or whole-garment presentation. Model reference portraits define identity, NOT camera framing. ${faceTurn(p)?'Maintain facial identity in the visible face.':'Respect intentional face exclusions only where specified.'}\nPHOTOGRAPHIC RENDERING: ${photographicDirection(p.shot_type)}\nG. LIGHTING: ${p.lighting}\nH. PRESERVATION RULES: Preserve source garment color, weave, thickness, texture, cut, fit, length, neckline, sleeves, exact count and placement of buttons, zippers, pockets, logos, prints and seams. Do not invent unclear details. Mannequin references define drape ONLY; remove mannequin. Identity images define the person ONLY, never copy their clothes. Keep product unobstructed. Hair must not cover important neckline/shoulder details.\nI. NEGATIVE CONSTRAINTS: No different person, garment redesign, extra limbs, malformed hands, implausible mirror reflections, heavy retouching, duplicate compositions, text overlays, or watermarks.${p.shot_type==='MIRROR'?' Mirror shots must have plausible phone orientation and reflections; phone must not obscure garment.':''}\nSHOT: ${p.shot_type}; focus ${p.product_focus}. ${p.generation_prompt}\nCorrections from review/user: ${feedback}\nMANDATORY FINAL DIRECTION, overriding any conflicting notes, feedback or references: ${shotRules(p)} Follow the assigned camera direction, coverage and width.`;
}
