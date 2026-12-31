import {createHash} from 'node:crypto';
import type {Analysis,Options,Plan} from './schema';
type Variant={pose:string;setting?:string;seated?:boolean};
const variants:Record<string,Variant[]>={
 LIFESTYLE_0:[
  {pose:'한 발을 앞으로 내딛는 순간, 양팔은 자연스럽게 서로 다른 높이로 움직이기'},
  {pose:'걷다가 잠깐 멈춰 뒤쪽 다리에 체중을 싣고 팔을 편안히 내리기'},
  {pose:'발목을 가볍게 교차해 서고 한 손만 귀 옆 잔머리를 정리하기'},
  {pose:'한 발을 낮은 계단에 올려 쉬며 옷의 앞면을 가리지 않고 팔을 내리기',setting:'낮고 넓은 계단 한 칸을 포함한 보행 공간'},
  {pose:'느린 걸음으로 옆을 지나가면서 시선만 먼 곳으로 두기'},
  {pose:'기둥에 어깨 끝만 살짝 기대고 앞발을 가볍게 뻗기',setting:'자연스러운 보행 동선 옆 기둥'},
 ],
 LIFESTYLE_1:[
  {pose:'창틀 옆에 서서 한 손을 몸 바깥쪽 창틀에 살짝 얹고 시선을 내리기',setting:'몸 옆으로 낮은 창틀이 있는 창가'},
  {pose:'높은 스툴에 걸터앉고 두 발을 바닥에 두며 상체를 곧게 유지하기',setting:'팔걸이 없는 높은 스툴',seated:true},
  {pose:'팔을 서로 다른 높이로 편하게 내리고 어깨 끝만 벽에 기대기'},
  {pose:'넓은 벤치 끝에 앉아 한 손은 몸 옆 좌면에 두고 다른 손은 옆으로 내리기',setting:'팔걸이 없는 넓은 벤치',seated:true},
  {pose:'상품을 가리지 않도록 몸 바깥쪽에서 한 손을 귀 뒤로 넘기며 서 있기'},
  {pose:'책상 모서리에 몸을 기대지 않고 옆에 서서 한 손끝만 가볍게 대기',setting:'모델 옆 허리 높이의 미니멀한 테이블'},
 ],
 LIFESTYLE_1_BOTTOM:[
  {pose:'체중을 뒤쪽 다리에 두고 앞발을 반 걸음 내밀어 허리선과 옆선을 자연스럽게 보여주기'},
  {pose:'두 발을 골반 너비로 벌리고 양손을 몸 바깥으로 편하게 내려 밑단까지 드러내기'},
  {pose:'짧게 걷다가 뒤꿈치를 살짝 들어 원단의 움직임을 보여주되 두 다리를 겹치지 않기'},
  {pose:'한쪽 발끝만 살짝 바깥으로 돌리고 양손은 허리선과 주머니에서 떨어뜨리기'},
  {pose:'체중을 한쪽으로 옮긴 채 반대쪽 무릎의 힘을 살짝 빼고 옷의 흐름 보여주기'},
 ],
 LIFESTYLE_2:[
  {pose:'몸은 사선 후면을 유지하며 카메라에서 멀어지는 짧은 걸음을 내딛기'},
  {pose:'사선 후면으로 멈춰 서서 한쪽 발끝만 옆으로 두기, 뒤돌아보지 않기'},
  {pose:'카메라 반대쪽 낮은 계단을 한 칸 오르는 순간, 머리와 몸은 진행 방향 유지',setting:'높이가 낮고 넓은 계단'},
  {pose:'사선 후면으로 서서 몸 옆 난간에 한 손끝만 가볍게 대기',setting:'옷을 가리지 않는 낮은 난간'},
  {pose:'사선 후면으로 천천히 걷다가 멈춘 순간, 양팔은 자연스럽게 비대칭으로 내리기'},
  {pose:'사선 후면으로 한 발에 체중을 싣고 다른 발을 뒤로 짧게 빼기, 머리는 정면 진행 방향 유지'},
 ],
 MIRROR_0:[
  {pose:'정면 전신 거울 앞에서 한 발을 앞으로 두고 빈손은 몸 옆으로 내리기'},
  {pose:'정면 전신 거울 앞에서 양발을 골반 너비로 두고 빈손만 귀 옆에 살짝 대기'},
  {pose:'정면 전신 거울 앞에서 한 발끝을 옆으로 뻗고 어깨는 편안히 유지하기'},
  {pose:'정면 전신 거울 앞에서 한쪽 뒤꿈치를 가볍게 들고 빈손은 몸 바깥으로 내리기'},
  {pose:'정면 전신 거울 앞에서 발목만 느슨하게 교차하고 상체는 곧게 서기'},
  {pose:'정면 전신 거울 앞에서 짧은 걸음을 멈춘 순간을 촬영하고 빈손은 자연스럽게 내리기'},
 ],
 MIRROR_1:[
  {pose:'사선으로 서서 한쪽 다리에 체중을 싣고 빈손은 뒤쪽 허벅지 옆으로 내리기'},
  {pose:'사선으로 서서 빈손으로 귀 뒤의 머리카락만 정리하기'},
  {pose:'사선으로 서서 앞발을 살짝 빼고 빈손은 옆 테이블에 가볍게 대기',setting:'반사 안쪽 몸 옆에 낮은 테이블'},
  {pose:'사선으로 서서 빈손을 몸 바깥쪽 의자 등받이에 가볍게 얹기',setting:'몸을 가리지 않는 옆쪽 의자'},
  {pose:'사선으로 서서 뒷발에 체중을 두고 빈손 손끝은 자연스럽게 펴기'},
  {pose:'사선으로 선 채 한 발을 반 걸음 옮기고 빈손은 옆으로 편안히 내리기'},
 ],
 MIRROR_2:[
  {pose:'거울 앞 낮은 스툴에 사선으로 앉아 두 발을 바닥에 두고 빈손은 몸 옆 좌면에 놓기',setting:'팔걸이 없는 낮은 스툴'},
  {pose:'거울 앞 벤치 끝에 사선으로 앉아 한 발만 앞으로 빼고 등을 곧게 유지하기',setting:'낮은 미니멀 벤치'},
  {pose:'거울 앞 의자 끝에 사선으로 앉아 발목을 느슨하게 교차하고 빈손은 옆으로 내리기',setting:'팔걸이 없는 의자'},
  {pose:'거울 앞 높은 스툴에 사선으로 걸터앉고 발은 낮은 발판에 나란히 놓기',setting:'발판 있는 높은 스툴'},
  {pose:'거울 앞 벤치에 사선으로 앉아 몸을 조금 앞으로 기울이되 판매 상품을 접어 가리지 않기',setting:'넓은 벤치'},
  {pose:'거울 앞 의자에 사선으로 앉아 한 발끝을 옆으로 두고 빈손은 몸 바깥쪽으로 내리기',setting:'단순한 등받이 의자'},
 ],
 STUDIO_0:[
  {pose:'정면으로 서서 한 발만 반 걸음 앞으로 두고 팔을 자연스럽게 내리기'},
  {pose:'정면으로 서서 양발을 골반 너비로 벌리고 양팔을 편하게 내리기'},
  {pose:'정면을 유지한 채 발목만 느슨하게 교차하고 어깨를 편안히 내리기'},
  {pose:'정면으로 한쪽 다리에 체중을 싣되 골반과 어깨는 카메라와 평행하게 유지하기'},
  {pose:'정면으로 서서 한쪽 무릎만 부드럽게 이완하고 양손은 허벅지 바깥에 내리기'},
  {pose:'정면으로 서서 한 발끝만 옆으로 살짝 두고 팔은 몸 옆에서 편안하게 펴기'},
 ],
 STUDIO_1:[
  {pose:'몸통과 골반을 정확한 측면으로 두고 한 발만 앞으로 뻗어 정지하기'},
  {pose:'몸통과 골반을 정확한 측면으로 두고 양발을 나란히 모아 편하게 서기'},
  {pose:'정확한 측면을 유지하며 한쪽 뒤꿈치를 가볍게 들어 보행 중간 동작 만들기'},
  {pose:'정확한 측면으로 서서 한 손끝을 몸 뒤쪽 의자 등받이에 가볍게 대기',setting:'모델 뒤쪽의 낮은 의자'},
  {pose:'정확한 측면으로 뒷다리에 체중을 싣고 양팔은 서로 겹치지 않게 내리기'},
  {pose:'정확한 측면으로 짧게 한 걸음 내딛고 팔은 몸통 디자인을 가리지 않게 자연스럽게 움직이기'},
 ],
 STUDIO_2:[
  {pose:'사선으로 뒷다리에 체중을 싣고 앞다리를 길게 뻗어 비대칭 라인을 만들며 한 손만 귀 옆에 올리는 모델 화보 포즈'},
  {pose:'사선으로 선 채 한 발을 옆으로 길게 두고 한 손끝은 몸 바깥 의자 등받이에 얹어 어깨와 팔의 비대칭 라인을 만드는 화보 포즈',setting:'모델 옆에 놓인 미니멀한 의자'},
  {pose:'사선 워킹 중 앞발이 바닥에 닿는 순간을 멈춰 다리와 양팔이 서로 다른 대각선을 이루는 런웨이 화보 포즈'},
  {pose:'사선으로 한 발을 낮은 단에 올리고 반대쪽 팔을 몸 바깥으로 부드럽게 벌려 여유 있는 선을 만드는 화보 포즈',setting:'신발 높이 정도의 낮은 촬영용 단'},
  {pose:'스툴 끝에 사선으로 앉아 상체를 길게 세우고 한 다리는 앞으로 뻗고 한 손은 옆 좌면에 두어 비대칭 실루엣을 만드는 화보 포즈',setting:'팔걸이 없는 낮은 촬영용 스툴',seated:true},
  {pose:'넓은 벤치 끝에 사선으로 앉아 한 다리는 옆으로 뻗고 한 손은 귀 옆으로 올려 어깨와 팔에 서로 다른 선을 만드는 화보 포즈',setting:'단순한 촬영용 벤치',seated:true},
 ],
 DETAIL_0:[
  {pose:'착용 모델이 편안히 서서 구조적 디테일을 정면으로 드러내고 팔은 화면 밖으로 내리기'},
  {pose:'착용 모델이 어깨를 이완해 넥라인이나 허리 여밈의 실제 구조를 자연스럽게 보여주기'},
  {pose:'착용 모델이 앞발로 체중을 조금 옮겨 구조적 봉제선의 입체감을 보여주기'},
  {pose:'착용 모델이 몸을 아주 조금 회전한 상태로 멈춰 구조적 디테일을 가까이 드러내기'},
 ],
 DETAIL_1:[
  {pose:'착용 모델이 팔을 편안히 내려 실제 원단의 세로 드레이프와 밑단을 보여주기'},
  {pose:'착용 모델이 체중을 반대 발로 조금 옮겨 소재의 자연스러운 작은 주름을 보여주기'},
  {pose:'착용 모델이 몸을 살짝 틀어 봉제선 옆 원단에 자연스러운 명암을 만들기'},
  {pose:'착용 모델이 몸을 이완하고 손은 촬영 부위 밖으로 두어 원단 조직만 또렷하게 드러내기'},
 ],
};
function rank(seed:string,key:string){return createHash('sha256').update(seed+'|'+key).digest().readUInt32BE(0);}
function pick<T>(items:T[],seed:string,key:string){return items[rank(seed,key)%items.length];}
export function varyShot(plan:Plan,index:number,a:Analysis,o:Options,seed:string,recent:Plan[]):Plan{
 const lower=plan.lifestyle_product==='BOTTOM';
 const slot=lower?'LIFESTYLE_1_BOTTOM':`${plan.shot_type}_${index}`;
 const choices=variants[slot].map((v,n)=>({...v,id:`${slot}:${n}`})).filter(v=>!v.seated||(!['BOTTOM','DRESS'].includes(a.category)&&(!plan.lifestyle_product||a.category==='TOP')));
 const previous=recent.find(p=>typeof p.variation_id==='string'&&p.variation_id.startsWith(slot+':'))?.variation_id;
 const eligible=choices.filter(v=>v.id!==previous);
 const frequency=(id:string)=>recent.filter(p=>p.variation_id===id).length;
 const selected=eligible.sort((a,b)=>frequency(a.id)-frequency(b.id)||rank(seed,a.id)-rank(seed,b.id))[0];
 const detail=plan.shot_type==='DETAIL';
 const studioFront=plan.shot_type==='STUDIO'&&index===0;
 const productHeight=lower?'upper thigh level, aimed horizontally at the garment':plan.lifestyle_product==='TOP'?'chest level':plan.lifestyle_product?'waist level':undefined;
 const height=productHeight??(studioFront?'eye level':plan.shot_type==='MIRROR'?'face level beside the face':pick(['eye level','upper-chest level with a level horizon','slightly below eye level, with parallel vertical lines'],seed,slot+'height'));
 const placement=studioFront?'Use a balanced central placement with breathing room on both sides.':pick(detail?['Center the selected seam or structure in the close crop.','Place the selected seam diagonally across the close crop; keep all texture in focus.']:['Place the model slightly left of centre with usable scene space on the right.','Place the model slightly right of centre with usable scene space on the left.','Use a balanced central placement with breathing room on both sides.'],seed,slot+'placement');
 const direction=pick(['left','right'],seed,slot+'side');
 let camera=plan.camera_angle;
 if(!detail){camera=camera.replace(/natural eye-level camera|environmental eye-level camera/g,`camera at ${height}`);camera+=` Camera height: ${height}. Keep the specified body rotation; no extreme high/low angle or wide-angle distortion.`;if((index>0&&plan.shot_type==='STUDIO'&&index!==2)||plan.shot_type==='LIFESTYLE'||(plan.shot_type==='MIRROR'&&index===1))camera+=` Photograph the model's ${direction} side while preserving the specified front/rear/side orientation.`;}
 const pose=selected.pose+(studioFront?' 얼굴·어깨·골반은 정면, 카메라 렌즈를 시크하게 응시하기.':'')+(plan.shot_type==='MIRROR'?` 스마트폰은 얼굴 옆에 들고 상품을 가리지 않기.${index<2?' 얼굴 전체 노출.':''}`:'');
 return {...plan,variation_id:selected.id,pose,scene:plan.scene+(selected.setting?` · ${selected.setting}`:''),camera_angle:camera,framing:plan.framing+' '+placement,
  expression:lower?'얼굴은 프레임 밖으로 제외':studioFront||plan.expression.includes('얼굴 노출 불필요')?plan.expression:pick(['은은한 미소, 턱과 눈에 힘을 빼기','입술을 편안히 둔 차분한 표정','시선을 카메라 살짝 옆에 둔 자연스러운 표정','미소가 막 사라지는 순간의 편안한 표정'],seed,slot+'expression'),
  hairstyle:o.hair==='자동 추천'?pick(['귀 뒤로 넘긴 긴 생머리','로우 포니테일','하프업','느슨하게 묶은 머리'],seed,slot+'hair'):o.hair,
  generation_prompt:plan.generation_prompt+' Follow this specific physical action and composition. Use a centered straight standing portrait only when explicitly required by the shot plan. Do not copy the pose or camera crop from the identity reference images. Keep hands and props clear of the garment, preserve fit and all mandatory coverage. For detail crops, apply only actions relevant to the product region; do not bring excluded face or body parts into view.',
 };
}

const districts=[
 {
  name:'홍대',match:/홍대|홍익대|hongdae/i,
  street:'홍대 걷고싶은거리 옆 상권, 폭이 다른 저층 상가와 반지하 음반점 입구, 보도블록을 따라 드문드문 오가는 쇼핑객',
  shop:'홍대 독립 음반 매장 안쪽, 낮은 원목 레코드 진열대와 길가 통창, 사용감 있는 청음 헤드폰',
  reverse:'홍대 로드숍 골목, 접힌 천막과 손때 묻은 금속 출입문, 맞은편 편집숍 유리에 비치는 행인',
  mirror:'홍대 빈티지 의류 매장 피팅 공간, 주름진 캔버스 커튼과 높낮이가 다른 행거, 작은 금속 옷걸이 고리',
 },
 {
  name:'성수',match:/성수|seongsu/i,
  street:'성수 연무장길 상권, 붉은 벽돌 공장을 개조한 편집숍과 남아 있는 철제 셔터, 건너편 카페 앞 손님 몇 명',
  shop:'성수 공장 개조 로스터리 안, 철제 창틀로 들어오는 빛과 오래된 콘크리트 바닥, 바 뒤로 쌓은 잔과 커피 머신',
  reverse:'성수 수제화 거리의 낮은 공방과 유리 쇼윈도, 보수한 아스팔트와 얕은 배수로를 따라 이어지는 보행 동선',
  mirror:'성수 디자이너 편집숍 안쪽, 노출 기둥 옆의 철제 프레임 거울과 간격이 고르지 않은 금속 옷걸이, 낮은 신발 진열대',
 },
 {
  name:'종로',match:/종로|익선동|서촌|jongno/i,
  street:'종로 익선동 상가 골목, 낮은 한옥 처마 아래 작은 유리 점포와 낡은 돌 문턱, 안쪽으로 지나가는 손님들',
  shop:'종로 서촌 독립 서점 안, 창가의 낮은 책 매대와 색이 바랜 나무 선반, 한쪽에 가지런히 쌓인 포장지',
  reverse:'종로 인사동 골목 어귀, 세월이 묻은 석재 포장과 작은 공예점, 멀리 현대식 상가가 보이는 오후의 보행로',
  mirror:'종로 서촌의 작은 한옥 의류 매장, 짙은 나무 기둥 사이 전신거울과 면 커튼, 창호 너머 마당의 확산광',
 },
];

export function seoulScenes(seed:string,notes:string,recent:Plan[]){
 const requested=districts.filter(d=>d.match.test(notes));
 const previous=recent.find(p=>p.shot_type==='LIFESTYLE')?.scene;
 const pool=requested.length?requested:districts;
 const start=pick(pool.filter(d=>pool.length===1||!previous?.startsWith(d.name)),seed,'district');
 const at=(i:number)=>pool[(pool.indexOf(start)+i)%pool.length];
 return {
  lifestyle:[at(0).street,at(1).shop,at(2).reverse],
  mirror:[0,1,2].map(i=>at(i).mirror),
 };
}
