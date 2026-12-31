import {garmentKind} from './garment-direction';
import {pick,rotate} from './selection';
import type {Analysis,Options,Plan} from './schema';
type Variant={
 pose:string;
 setting?:string;
 expression?:string;
 seated?:boolean;
 crossed?:boolean;
 view?:'front'|'profile';
 forKind?:ReturnType<typeof garmentKind>;
};
const variants:Record<string,Variant[]>={
 LIFESTYLE_0:[
  {pose:'한 발을 앞으로 내딛는 순간, 양팔은 자연스럽게 서로 다른 높이로 움직이기'},
  {pose:'걷다가 잠깐 멈춰 뒤쪽 다리에 체중을 싣고 팔을 편안히 내리기'},
  {pose:'발목을 가볍게 교차해 서고 한 손만 귀 옆 잔머리를 정리하기',crossed:true},
  {pose:'한 발을 낮은 계단에 올려 쉬며 옷의 앞면을 가리지 않고 팔을 내리기',setting:'낮고 넓은 계단 한 칸을 포함한 보행 공간'},
  {pose:'느린 걸음으로 옆을 지나가면서 시선만 먼 곳으로 두기'},
  {pose:'기둥에 어깨 끝만 살짝 기대고 앞발을 가볍게 뻗기',setting:'자연스러운 보행 동선 옆 기둥'},
  {pose:'벽 모서리에서 반 걸음 나와 한쪽 어깨만 편히 내리고 길 건너를 바라보기',setting:'밝은 타일 외벽 끝에서 보도가 깊게 이어지는 건물 모서리'},
  {pose:'신호를 기다리다 옆으로 발을 옮기며 한 손으로 귀 뒤 머리만 정리하기',setting:'보행 신호가 있는 길 안쪽의 평평한 인도'},
  {pose:'상점 문을 나와 잠깐 멈춘 순간, 양손을 옷 바깥으로 가볍게 벌리고 뒷발로 균형 잡기',setting:'골목을 희미하게 반사하는 상점 유리 출입문'},
  {forKind:'shearling',pose:'타일 벽 끝에 서서 한 손을 칼라 바깥쪽 가까이 올리고 반대쪽 팔을 내려 앞 여밈과 두꺼운 소맷단 보여주기',setting:'밝은 타일 벽 옆으로 길게 열린 보도와 멀리 정차한 차량',expression:'렌즈를 향한 작은 미소'},
  {forKind:'shearling',pose:'바람을 맞으며 짧게 한 걸음 내딛고 손으로 귀 옆 머리를 정리하며 반대쪽 소매는 보폭에 맞춰 흔들리게 두기',setting:'가로수와 낮은 난간이 이어지는 길'},
  {forKind:'sweatshirt',pose:'골목 입구에서 걷다가 한 팔을 살짝 굽혀 양쪽 소매의 접힘과 자연스럽게 떨어지는 어깨선을 보여주기'},
  {forKind:'wide',pose:'한 발을 대각선 앞으로 내놓고 손끝은 허리선에서 띄워 신발 위에 쌓인 앞뒤 바짓단의 차이 보여주기'},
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
 LIFESTYLE_1_SHORT:[
  {pose:'한 발을 반 보 옆으로 옮기고 양손은 옆선에서 띄워 두 바짓단과 허리선을 드러내기'},
  {pose:'양발 간격을 좁게 두고 앞 무릎만 살짝 이완해 자연스러운 밑단 여유 보여주기'},
  {pose:'양발을 앞뒤로 조금 벌리고 뒷발에 무게를 실어 옆선과 밑위 보여주기'},
  {pose:'매장 안으로 돌아서려는 순간 발끝만 돌리고 골반은 중립으로 두어 양쪽 끝단 보여주기'},
 ],
 LIFESTYLE_1_LONG:[
  {pose:'한 발을 대각선으로 내디뎌 두 바짓단 사이로 매장 바닥이 조금 보이게 걷기'},
  {pose:'창가에서 양발을 나란히 두고 두 바짓단이 신발 위로 자연스럽게 떨어지도록 멈추기',setting:'창에서 들어오는 측광과 바닥의 은은한 반사'},
  {pose:'뒤꿈치 하나만 살짝 든 채 무릎을 펴서 양쪽 원단의 서로 다른 주름 보여주기'},
  {pose:'옆으로 반 걸음 이동 후 한쪽 발끝만 바깥으로 돌려 바지의 통과 밑단 비교하기'},
 ],
 LIFESTYLE_1_WIDE:[
  {view:'front',pose:'정면으로 서서 양발을 골반 너비로 두고 손은 허리선 밖에 두어 양쪽 바지통과 밑단의 무게를 보여주기'},
  {view:'profile',pose:'골반과 무릎을 정확히 옆으로 두고 한 발을 반 보 앞으로 내밀어 옆선과 신발에 닿는 밑단을 드러내기'},
  {pose:'뒷발에 체중을 싣고 앞쪽 무릎만 살짝 풀어 허리부터 내려오는 주름의 차이를 보여주기'},
  {pose:'낮은 수납장 옆에서 발을 대각선으로 짧게 내딛고 양손은 몸에서 띄워 두 바짓단 사이로 바닥이 보이게 하기',setting:'동선에서 비켜난 낮은 무광 수납장과 작은 손잡이'},
 ],
 LIFESTYLE_1_SWEATSHIRT:[
  {pose:'곡목 의자 끝에 비스듬히 앉아 한쪽 다리를 앞으로 두고 양손은 허벅지 바깥에 두어 소매 주름 드러내기',setting:'창가의 곡목 의자와 옆으로 비켜난 흰 원형 테이블',seated:true,expression:'고개를 조금 숙여 손끝을 바라보는 편안한 표정'},
  {pose:'의자에 옆으로 앉아 먼 쪽 팔꿈치만 테이블 가장자리에 살짝 대고 가까운 팔은 편하게 내려놓기',setting:'원목 의자 옆 낮은 원형 테이블, 상판은 몸통과 겹치지 않음',seated:true,expression:'창밖을 보며 옅은 미소'},
  {pose:'나무 문틀 옆에서 한 걸음 옮기다 멈추며 한쪽 팔꿈치만 굽혀 어깨에서 떨어지는 소매선 보여주기',setting:'마룻바닥에서 복도로 이어지는 좁은 나무 문틀'},
  {pose:'한 손을 관자놀이 옆에 가볍게 올리고 반대팔은 몸에서 떼어 앞판과 밑단 전체를 드러내기',expression:'카메라 옆을 흘끗 보는 담담한 표정'},
  {pose:'낮은 벤치 끝에 앉아 한 손은 옆 좌면을 짚고 다른 손은 무릎 옆에 두어 어깨 높이를 살짝 다르게 하기',setting:'색이 조금 바랜 벽 옆 낮은 원목 벤치',seated:true},
 ],
 LIFESTYLE_1_SHEARLING:[
  {pose:'한 손으로 유리문 세로 손잡이를 가볍게 잡고 다른 손은 칼라 바깥 가까이에 두어 여밈과 가장자리를 드러내기',setting:'실내 쪽에서 연 유리문, 손때 묻은 세로 나무 손잡이와 옅은 거리 반사',expression:'문밖을 내다보는 차분한 표정'},
  {pose:'문턱 안에서 한 발을 내딛다 멈추고 팔을 살짝 벌려 두꺼운 소매와 옆선 사이에 틈 만들기',setting:'낮은 돌 문턱과 반쯤 열린 유리문, 바깥 보도와 이어지는 출입구'},
  {pose:'벽에 한쪽 어깨 끝만 살짝 기대고 턱을 칼라 위로 살짝 당기며 양손은 옷 옆으로 내리기',setting:'출입구 옆 미색 회벽에 비치는 창틀 그림자',expression:'시선만 렌즈 쪽으로 두고 입술은 편하게 닫기'},
  {pose:'한 손은 귀 옆까지 올리고 다른 팔은 느슨하게 굽혀 칼라와 소맷단의 두께를 함께 보여주기',setting:'나무 패널과 안쪽 유리 진열장에 맺힌 작은 반사광'},
 ],
 LIFESTYLE_1_NECK:[
  {pose:'창가의 깊은 나무 창턱에 걸터앉아 한 손으로 옆을 짚고 반대쪽 어깨를 편하게 내려 목선 드러내기',setting:'앉을 수 있는 넓고 낮은 원목 창턱과 한쪽으로 걷힌 짙은 커튼',seated:true,expression:'창밖을 향해 시선을 둔 편안한 옆얼굴'},
  {pose:'한 손만 정수리 뒤로 올려 옆머리를 정리하고 반대팔은 내려 앞목과 어깨의 짜임 드러내기',expression:'렌즈를 가볍게 바라보는 표정'},
  {pose:'테이블 옆에 비스듬히 앉아 먼 쪽 팔꿈치를 상판에 대고 손끝을 뺨에 살짝 대되 팔은 목선 밖에 두기',setting:'몸 옆의 짙은 목재 테이블과 등받이 낮은 의자',seated:true,expression:'테이블 너머를 바라보며 편하게 쉬는 표정'},
  {pose:'어깨를 사선으로 둔 채 고개만 카메라로 돌리고 한 손끝은 몸 뒤쪽 나무 패널에 가볍게 대기',setting:'측면 창에서 들어온 빛이 닿는 짙은 나무 패널'},
  {pose:'낮은 창틀에 손끝을 올리고 몸과 팔 사이에 틈을 두어 목둘레와 소매의 여유를 보여주기',setting:'옆으로 긴 낮은 창틀과 오래된 황동 걸쇠',expression:'빛이 드는 쪽으로 살짝 시선을 옮기기'},
 ],
 LIFESTYLE_2:[
  {pose:'몸은 사선 후면을 유지하며 카메라에서 멀어지는 짧은 걸음을 내딛기'},
  {pose:'사선 후면으로 멈춰 서서 한쪽 발끝만 옆으로 두기, 뒤돌아보지 않기'},
  {pose:'카메라 반대쪽 낮은 계단을 한 칸 오르는 순간, 머리와 몸은 진행 방향 유지',setting:'높이가 낮고 넓은 계단'},
  {pose:'사선 후면으로 서서 몸 옆 난간에 한 손끝만 가볍게 대기',setting:'옷을 가리지 않는 낮은 난간'},
  {pose:'사선 후면으로 천천히 걷다가 멈춘 순간, 양팔은 자연스럽게 비대칭으로 내리기'},
  {pose:'사선 후면으로 한 발에 체중을 싣고 다른 발을 뒤로 짧게 빼기, 머리는 정면 진행 방향 유지'},
  {pose:'쇼윈도를 따라 걷다 고개만 가볍게 옆으로 돌리고 등판과 밑단을 그대로 드러내기',setting:'측면에 길게 이어지는 쇼윈도'},
  {pose:'건물 모퉁이에서 다음 걸음을 내딛기 직전 양팔을 몸통과 떨어뜨리고 등판을 카메라 쪽에 유지하기',setting:'그늘에서 햇빛으로 이어지는 모퉁이'},
  {forKind:'shearling',pose:'난간에서 반 걸음 떨어져 사선 후면으로 거리를 바라보고 팔을 내려 칼라 뒷면부터 밑단까지 드러내기',setting:'아래쪽 도로가 비치는 낮은 금속 난간과 멀리 겹치는 건물'},
  {forKind:'sweatshirt',pose:'사선 후면으로 출입구를 향해 걸어가며 고개는 진행 방향에 두고 팔은 몸에서 떼어 등판과 밑단 드러내기',setting:'도로보다 안쪽으로 들어간 목재 문틀과 가게로 이어지는 통로'},
 ],
 MIRROR_0:[
  {pose:'정면 전신 거울 앞에서 한 발을 앞으로 두고 빈손은 몸 옆으로 내리기'},
  {pose:'정면 전신 거울 앞에서 양발을 골반 너비로 두고 빈손만 귀 옆에 살짝 대기'},
  {pose:'정면 전신 거울 앞에서 한 발끝을 옆으로 뻗고 어깨는 편안히 유지하기'},
  {pose:'정면 전신 거울 앞에서 한쪽 뒤꿈치를 가볍게 들고 빈손은 몸 바깥으로 내리기'},
  {pose:'정면 전신 거울 앞에서 발목만 느슨하게 교차하고 상체는 곧게 서기',crossed:true},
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
  {pose:'거울 앞 의자 끝에 사선으로 앉아 발목을 느슨하게 교차하고 빈손은 옆으로 내리기',setting:'팔걸이 없는 의자',crossed:true},
  {pose:'거울 앞 높은 스툴에 사선으로 걸터앉고 발은 낮은 발판에 나란히 놓기',setting:'발판 있는 높은 스툴'},
  {pose:'거울 앞 벤치에 사선으로 앉아 몸을 조금 앞으로 기울이되 판매 상품을 접어 가리지 않기',setting:'넓은 벤치'},
  {pose:'거울 앞 의자에 사선으로 앉아 한 발끝을 옆으로 두고 빈손은 몸 바깥쪽으로 내리기',setting:'단순한 등받이 의자'},
 ],
 STUDIO_0:[
  {pose:'정면으로 서서 한 발만 반 걸음 앞으로 두고 팔을 자연스럽게 내리기'},
  {pose:'정면으로 서서 양발을 골반 너비로 벌리고 양팔을 편하게 내리기'},
  {pose:'정면을 유지한 채 발목만 느슨하게 교차하고 어깨를 편안히 내리기',crossed:true},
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
const placements={
 left:'Place the model slightly left of centre with usable scene space on the right.',
 right:'Place the model slightly right of centre with usable scene space on the left.',
 center:'Use a balanced central placement with breathing room on both sides.',
};

function locationLayout(plan:Plan,index:number,seed:string,recent:Plan[]){
 const role=plan.shot_type+'_'+index;
 const prior=recent.flatMap(p=>p.layout&&p.variation_id?.startsWith(role)?[p.layout]:[]);
 const placement=rotate(['left','right','center'],prior.map(l=>l.placement),seed,role+'placement');
 const distance=rotate(['close','middle','open'],prior.map(l=>l.distance),seed,role+'distance');
 const scale={
  close:{wide:64,margin:10},
  middle:{wide:58,margin:12},
  open:{wide:52,margin:15},
 }[distance];
 const spacing=plan.shot_type==='LIFESTYLE'&&!plan.lifestyle_product
  ? `Aim for ${scale.wide}% of the frame height from head to shoes.`
  :plan.lifestyle_product==='BOTTOM'
  ? `Adjust distance for about ${scale.margin}% space below the shoes for long garments or below the hem for short ones. Keep the top crop just above the waistband.`
  : `Aim for about ${scale.margin}% headroom. Adjust distance within the required crop. Do not reveal excluded body regions.`;
 return {layout:{placement,distance},framing:placements[placement]+' '+spacing};
}

// Shared actions can be used with many cuts and fabrics. Each specific
// garment still supplies its own fit, framing, detail and coverage rules.
const upperActions:Variant[]=[
 {pose:'진열장 쪽으로 걷다 잠시 멈춰 몸통과 가까운 팔 사이에 여백을 두고 먼 쪽 손만 가볍게 들기',setting:'옆으로 이어지는 진열장과 열린 통로',expression:'진열장 끝을 보는 호기심 어린 시선'},
 {pose:'옆에 놓인 의자를 살짝 당긴 순간 한 손은 등받이 위에 두고 다른 어깨는 편하게 내리기',setting:'몸통 바깥에 놓인 낮은 등받이 의자'},
 {pose:'사선으로 서서 한 손으로 몸 옆의 커튼 끝을 조금 젖히고 반대팔은 옷에서 살짝 떼기',setting:'창 옆의 얇은 면 커튼과 바닥에 길게 번지는 빛',expression:'창 너머를 보는 차분한 표정'},
 {pose:'옆 벽의 작은 액자를 보다 한 걸음 물러나 양팔의 힘을 풀고 어깨를 열기',setting:'옆 벽의 눈높이에 걸린 작은 액자',expression:'고개를 살짝 기울이고 액자 쪽으로 시선 두기'},
];
const lowerActions:Variant[]=[
 {pose:'진열대 끝을 돌아 나오며 앞발은 통로 방향으로 내딛고 뒤쪽 무릎만 살짝 이완하기',setting:'몸 바깥에 낮은 진열대가 있는 넓은 통로'},
 {pose:'발을 나란히 두고 뒤꿈치 하나만 들어 양쪽 밑단의 움직임 차이를 드러내기'},
 {pose:'낮은 문턱을 지나 바닥에 발을 내려놓는 순간, 손은 허리선 바깥에 두고 두 발 사이에 간격 남기기',setting:'바닥 소재가 바뀌는 낮은 실내 문턱'},
 {pose:'한 발을 옆으로 옮기고 체중을 옮기기 직전 골반을 수평으로 둔 채 밑단에 남는 자연스러운 주름 보여주기'},
];

export function varyShot(plan:Plan,index:number,a:Analysis,o:Options,seed:string,recent:Plan[]):Plan{
 const lower=plan.lifestyle_product==='BOTTOM';
 const kind=garmentKind(a);
 const middleSlots:Partial<Record<ReturnType<typeof garmentKind>,string>>={
  short:'SHORT',wide:'WIDE',soft:'LONG',sweatshirt:'SWEATSHIRT',shearling:'SHEARLING',
  vneck:'NECK',round:'NECK',knit:'NECK',
 };
 const group=middleSlots[kind]||(lower?'BOTTOM':'');
 const slot=plan.lifestyle_product&&group?`LIFESTYLE_1_${group}`:`${plan.shot_type}_${index}`;
 const shared=lower?lowerActions:plan.lifestyle_product&&['TOP','OUTER'].includes(a.category)?upperActions:[];
 const choices=[
  ...variants[slot].map((v,n)=>({...v,id:`${slot}:${n}`})),
  ...shared.map((v,n)=>({...v,id:`${slot}:shared-${n}`})),
 ]
  .filter(v=>!v.forKind||v.forKind===kind)
  .filter(v=>!v.crossed||a.category!=='BOTTOM')
  .filter(v=>!v.seated||(!['BOTTOM','DRESS'].includes(a.category)&&(!plan.lifestyle_product||a.category==='TOP')));
 const paired:string[]=[];
 const history=recent.flatMap(p=>{
  // Carry shared gestures across product categories as well.
  const match=shared.length&&p.lifestyle_product?choices.find(v=>v.pose===p.pose):undefined;
  const id=match?.id??p.variation_id;
  if(!id)return [];
  if(plan.location_id&&p.location_id===plan.location_id)paired.push(id);
  return [id];
 });
 const id=rotate(choices.map(v=>v.id),history,seed,'',paired);
 const selected=choices.find(v=>v.id===id)!;
 const detail=plan.shot_type==='DETAIL';
 const studioFront=plan.shot_type==='STUDIO'&&index===0;
 const productHeight=lower?'upper thigh level, aimed horizontally at the garment'
  :plan.lifestyle_product==='TOP'?(selected.seated?'the seated model’s chest level':'chest level')
  :plan.lifestyle_product?'waist level':undefined;
 const wideStreet=kind==='wide'&&plan.shot_type==='LIFESTYLE'&&!plan.lifestyle_product;
 const height=productHeight??(wideStreet?'waist level, sensor parallel to the verticals'
  :studioFront?'eye level'
  :plan.shot_type==='MIRROR'?'face level beside the face'
  :pick(['eye level','upper-chest level with a level horizon','slightly below eye level, with parallel vertical lines'],seed,slot+'height'));
 const location=plan.shot_type==='LIFESTYLE'||plan.shot_type==='MIRROR'
  ?locationLayout(plan,index,seed,recent):undefined;
 const placement=location?.framing??(studioFront?placements.center:pick(detail?
  ['Center the selected seam or structure in the close crop.','Place the selected seam diagonally across the close crop; keep all texture in focus.']
  :Object.values(placements),seed,slot+'placement'));
 const direction=pick(['left','right'],seed,slot+'side');
 const view=selected.view==='profile'?'True 90-degree side profile, hips and legs in profile'
  :selected.view==='front'?'Straight front view, hips square to camera'
  :`Front three-quarter view, body rotated 45–60 degrees from camera, aiming for ${pick([45,52,60],seed,slot+'turn')} degrees`;
 let camera=plan.lifestyle_product?`${view}. ${plan.camera_angle}`:plan.camera_angle;
 if(!detail){
  camera+=` Camera height: ${height}. Keep the specified body rotation; no extreme high/low angle or wide-angle distortion.`;
  const chooseSide=(plan.shot_type==='LIFESTYLE'&&selected.view!=='front')||
   (index===1&&(plan.shot_type==='STUDIO'||plan.shot_type==='MIRROR'));
  if(chooseSide)camera+=` Photograph the model's ${direction} side while preserving the specified front/rear/side orientation.`;
  if(selected.seated&&plan.lifestyle_product)camera+=' Keep the foreground clear of furniture. Allow natural folds above the lap without hiding the hem.';
 }
 const pose=selected.pose+(studioFront?' 얼굴·어깨·골반은 정면, 카메라 렌즈를 시크하게 응시하기.':'')+(plan.shot_type==='MIRROR'?` 스마트폰은 얼굴 옆에 들고 상품을 가리지 않기.${index<2?' 얼굴 전체 노출.':''}`:'');
 return {...plan,...(location?{layout:location.layout}:{}),variation_id:selected.id,pose,scene:plan.scene+(selected.setting?` · ${selected.setting}`:''),camera_angle:camera,framing:plan.framing+' '+placement,
  expression:lower?'얼굴은 프레임 밖으로 제외':studioFront||plan.expression.includes('얼굴 노출 불필요')?plan.expression:selected.expression??pick(['은은한 미소, 턱과 눈에 힘을 빼기','입술을 편안히 둔 차분한 표정','시선을 카메라 살짝 옆에 둔 자연스러운 표정','미소가 막 사라지는 순간의 편안한 표정'],seed,slot+'expression'),
  hairstyle:o.hair==='자동 추천'?pick(['귀 뒤로 넘긴 긴 생머리','로우 포니테일','하프업','느슨하게 묶은 머리'],seed,slot+'hair'):o.hair,
  generation_prompt:plan.generation_prompt+(location?' Interpret this as a candid moment in a new location. Improvise small lived-in details, gesture timing and relaxed finger positions within the planned action. Adapt incidental props and finishes to this space. Do not reproduce the reference set, decor or exact stance.':'')+' Follow this specific physical action and composition. Use a centered straight standing portrait only when explicitly required by the shot plan. Do not copy the pose or camera crop from the identity reference images. Keep hands and props clear of the garment, preserve fit and all mandatory coverage. For detail crops, apply only actions relevant to the product region; do not bring excluded face or body parts into view.',
 };
}
