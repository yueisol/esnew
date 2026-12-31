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
 lookBack?:boolean;
 forKind?:ReturnType<typeof garmentKind>;
};
const variants:Record<string,Variant[]>={
 LIFESTYLE_0:[
  {pose:'한쪽 다리에 편히 기대고 가까운 손으로 귀 뒤 잔머리를 정리하며 반대쪽 어깨 낮추기'},
  {pose:'무릎 한쪽의 힘을 빼고 한 팔꿈치만 느슨하게 굽혀 손목을 몸 바깥으로 두기'},
  {pose:'발목을 가볍게 교차해 서고 한 손만 귀 옆 잔머리를 정리하기',crossed:true},
  {pose:'낮은 담에 한 손을 짚고 그쪽으로 살짝 기대며 반대쪽 무릎의 힘 풀기',setting:'평평한 인도와 허리 높이의 낮은 담'},
  {pose:'몸은 사선으로 두고 한 손을 눈썹 위로 살짝 들어 빛을 가리며 먼 곳 바라보기'},
  {pose:'기둥에 한쪽 어깨를 기대고 가까운 팔꿈치를 살짝 굽혀 손끝을 기둥에 대기',setting:'평지에 선 기둥'},
  {pose:'벽 모서리를 한 손으로 가볍게 짚고 반대쪽 어깨를 낮춰 길 건너 바라보기',setting:'밝은 타일 외벽 끝에서 보도가 깊게 이어지는 건물 모서리'},
  {pose:'신호등 옆에서 한쪽 다리에 체중을 싣고 반대 손으로 귀 뒤 머리 정리하기',setting:'평평한 인도 옆 신호등'},
  {pose:'유리문 옆에서 한 손끝을 문틀에 대고 먼 쪽 어깨를 뒤로 살짝 열기',setting:'골목을 희미하게 반사하는 상점 유리 출입문'},
  {forKind:'shearling',pose:'타일 벽 끝에 서서 한 손을 칼라 바깥쪽 가까이 올리고 반대쪽 팔을 내려 앞 여밈과 두꺼운 소맷단 보여주기',setting:'밝은 타일 벽 옆으로 길게 열린 보도와 멀리 정차한 차량',expression:'렌즈를 향한 작은 미소'},
  {forKind:'shearling',pose:'바람이 부는 길가에 서서 귀 옆 머리를 정리하고 반대팔은 자연스럽게 내리기',setting:'가로수와 낮은 난간이 이어지는 길'},
  {forKind:'sweatshirt',pose:'골목 입구에 서서 한 팔을 살짝 굽혀 양쪽 소매의 접힘과 자연스럽게 떨어지는 어깨선을 보여주기'},
  {forKind:'wide',pose:'한쪽 무릎을 느슨하게 풀고 반대 손은 귀 뒤에 두어 허리선과 신발 위 바짓단 드러내기'},
 ],
 LIFESTYLE_1:[
  {pose:'창틀 옆에 서서 한 손을 몸 바깥쪽 창틀에 살짝 얹고 시선을 내리기',setting:'몸 옆으로 낮은 창틀이 있는 창가'},
  {pose:'스툴 가장자리에 비스듬히 걸터앉아 한 손은 옆 좌면을 짚고 한쪽 어깨를 낮추기',setting:'팔걸이 없는 원목 스툴',seated:true},
  {pose:'한쪽 어깨를 벽에 기대고 반대 손으로 옆머리를 살짝 넘기기'},
  {pose:'벤치 끝에 비스듬히 앉아 한 손은 좌면을 짚고 반대 손끝은 무릎 바깥에 얹기',setting:'팔걸이 없는 넓은 벤치',seated:true},
  {pose:'상품을 가리지 않도록 몸 바깥쪽에서 한 손을 귀 뒤로 넘기며 서 있기'},
  {pose:'한 손끝으로 테이블 모서리를 짚고 먼 쪽 무릎의 힘을 빼며 상체를 살짝 기울이기',setting:'모델 옆 허리 높이의 미니멀한 테이블'},
 ],
 LIFESTYLE_1_BOTTOM:[
  {pose:'사선으로 한쪽 다리에 체중을 싣고 반대쪽 무릎을 이완해 옆선 드러내기'},
  {pose:'가까운 발끝만 살짝 바깥으로 돌리고 먼 쪽 다리에 기대어 밑단의 자연스러운 여유 보여주기'},
  {pose:'한쪽 무릎을 가볍게 굽히고 반대쪽 팔꿈치는 살짝 접어 허리선 가리지 않기'},
  {pose:'한쪽 다리에 중심을 두고 다른 발끝만 살짝 바깥으로 향하게 해 허리선과 주머니 드러내기'},
  {pose:'체중을 한쪽으로 옮긴 채 반대쪽 무릎의 힘을 살짝 빼고 옷의 흐름 보여주기'},
 ],
 LIFESTYLE_1_SHORT:[
  {pose:'양발 사이에 여유를 두고 한쪽 무릎을 느슨하게 풀어 양쪽 바짓단과 허리선 드러내기'},
  {pose:'양발 간격을 좁게 두고 한쪽 무릎만 살짝 이완해 자연스러운 밑단 여유 보여주기'},
  {pose:'카메라에서 먼 다리에 편히 기대고 가까운 발끝을 바깥으로 향하게 해 옆선과 밑위 보여주기'},
  {pose:'발바닥은 지면에 두고 한쪽 무릎만 살짝 굽혀 양쪽 끝단이 만드는 주름 차이 보여주기'},
 ],
 LIFESTYLE_1_LONG:[
  {pose:'한쪽 다리로 몸을 받치고 다른 발끝을 옆으로 돌려 두 바짓단 사이로 바닥이 보이게 하기'},
  {pose:'창가에서 먼 쪽 다리에 체중을 싣고 가까운 무릎의 힘을 빼 신발 위에 떨어지는 주름 드러내기',setting:'창에서 들어오는 측광과 바닥의 은은한 반사'},
  {pose:'두 발을 바닥에 붙인 채 한쪽 무릎만 살짝 구부려 양쪽 원단의 서로 다른 주름 보여주기'},
  {pose:'창 옆에서 한쪽 무릎만 느슨하게 풀고 같은 쪽 발끝을 바깥으로 향해 바지통과 밑단 보여주기'},
 ],
 LIFESTYLE_1_WIDE:[
  {view:'front',pose:'골반은 정면을 유지하고 한쪽 무릎만 살짝 이완해 양쪽 바지통과 밑단 차이 보여주기'},
  {view:'profile',pose:'골반과 무릎을 정확히 옆으로 두고 먼 쪽 다리에 체중을 실어 가까운 무릎을 부드럽게 풀기'},
  {pose:'한쪽 다리에 기대고 반대쪽 발끝을 살짝 열어 허리부터 내려오는 주름의 차이 보여주기'},
  {pose:'수납장 모서리에 먼 쪽 손끝을 얹고 한쪽 무릎만 부드럽게 굽혀 두 바짓단 사이에 틈 남기기',setting:'동선에서 비켜난 낮은 무광 수납장과 작은 손잡이'},
 ],
 LIFESTYLE_1_SWEATSHIRT:[
  {pose:'곡목 의자 끝에 비스듬히 앉아 한 손은 좌면에 짚고 다른 손은 무릎 옆에 얹어 소매 주름 드러내기',setting:'창가의 곡목 의자와 옆으로 비켜난 흰 원형 테이블',seated:true,expression:'고개를 조금 숙여 손끝을 바라보는 편안한 표정'},
  {pose:'의자에 옆으로 앉아 먼 쪽 팔꿈치만 테이블 가장자리에 살짝 대고 가까운 팔은 편하게 내려놓기',setting:'원목 의자 옆 낮은 원형 테이블, 상판은 몸통과 겹치지 않음',seated:true,expression:'창밖을 보며 옅은 미소'},
  {pose:'나무 문틀 옆에 서서 한쪽 팔꿈치만 굽혀 어깨에서 떨어지는 소매선 보여주기',setting:'마룻바닥에서 복도로 이어지는 좁은 나무 문틀'},
  {pose:'한 손을 관자놀이 옆에 가볍게 올리고 반대팔은 몸에서 떼어 앞판과 밑단 전체를 드러내기',expression:'카메라 옆을 흘끗 보는 담담한 표정'},
  {pose:'낮은 벤치 끝에 앉아 한 손은 옆 좌면을 짚고 다른 손은 무릎 옆에 두어 어깨 높이를 살짝 다르게 하기',setting:'색이 조금 바랜 벽 옆 낮은 원목 벤치',seated:true},
 ],
 LIFESTYLE_1_SHEARLING:[
  {pose:'한 손으로 유리문 세로 손잡이를 가볍게 잡고 다른 손은 칼라 바깥 가까이에 두어 여밈과 가장자리를 드러내기',setting:'실내 쪽에서 연 유리문, 손때 묻은 세로 나무 손잡이와 옅은 거리 반사',expression:'문밖을 내다보는 차분한 표정'},
  {pose:'유리문 옆에 한 손끝을 가볍게 대고 반대쪽 어깨를 낮춰 소매와 옆선 사이에 틈 만들기',setting:'반쯤 열린 유리문과 바깥 보도가 보이는 평평한 출입구'},
  {pose:'벽에 한쪽 어깨 끝만 기대고 반대 손은 귀 옆에 올려 턱과 칼라 사이에 여백 두기',setting:'출입구 옆 미색 회벽에 비치는 창틀 그림자',expression:'시선만 렌즈 쪽으로 두고 입술은 편하게 닫기'},
  {pose:'한 손은 귀 옆까지 올리고 다른 팔은 느슨하게 굽혀 칼라와 소맷단의 두께를 함께 보여주기',setting:'나무 패널과 안쪽 유리 진열장에 맺힌 작은 반사광'},
 ],
 LIFESTYLE_1_NECK:[
  {pose:'창가의 깊은 나무 창턱에 걸터앉아 한 손으로 옆을 짚고 반대쪽 어깨를 편하게 내려 목선 드러내기',setting:'앉을 수 있는 넓고 낮은 원목 창턱과 한쪽으로 묶어 둔 짙은 커튼',seated:true,expression:'창밖을 향해 시선을 둔 편안한 옆얼굴'},
  {pose:'한 손만 정수리 뒤로 올려 옆머리를 정리하고 반대팔은 내려 앞목과 어깨의 짜임 드러내기',expression:'렌즈를 가볍게 바라보는 표정'},
  {pose:'테이블 옆에 비스듬히 앉아 먼 쪽 팔꿈치를 상판에 대고 손끝을 뺨에 살짝 대되 팔은 목선 밖에 두기',setting:'몸 옆의 짙은 목재 테이블과 등받이 낮은 의자',seated:true,expression:'테이블 너머를 바라보며 편하게 쉬는 표정'},
  {pose:'어깨를 사선으로 둔 채 고개만 카메라로 돌리고 한 손끝은 몸 뒤쪽 나무 패널에 가볍게 대기',setting:'측면 창에서 들어온 빛이 닿는 짙은 나무 패널'},
  {pose:'낮은 창틀에 손끝을 올리고 몸과 팔 사이에 틈을 두어 목둘레와 소매의 여유를 보여주기',setting:'옆으로 긴 낮은 창틀과 오래된 황동 걸쇠',expression:'빛이 드는 쪽으로 살짝 시선을 옮기기'},
 ],
 LIFESTYLE_2:[
  {pose:'사선으로 한쪽 다리에 기대고 가까운 팔꿈치를 느슨히 접어 얼굴을 렌즈 쪽으로 돌리기'},
  {lookBack:true,pose:'옆으로 서서 먼 다리에 체중을 싣고 한 손을 귀 뒤에 둔 채 가까운 어깨 너머로 카메라 돌아보기'},
  {pose:'사선으로 선 채 한 손은 귀 뒤에 두고 얼굴을 카메라 쪽으로 돌려 미소 짓기',expression:'렌즈를 향한 가벼운 미소'},
  {lookBack:true,pose:'몸 옆 난간에 한 손끝을 얹고 가까운 어깨를 낮추며 그 너머로 렌즈를 돌아보기',setting:'옷을 가리지 않는 낮은 난간과 평평한 바닥'},
  {pose:'가까운 무릎의 힘을 빼고 한 손으로 옆머리를 정리하며 사선으로 렌즈 바라보기'},
  {lookBack:true,pose:'한쪽 다리에 기대어 등판을 조금 보이고 가까운 팔꿈치를 살짝 굽힌 채 어깨 너머로 뒤돌아보기'},
  {pose:'쇼윈도 옆에서 한 손끝으로 유리창 프레임을 짚고 어깨를 느슨히 낮춰 렌즈 바라보기',setting:'측면에 길게 이어지는 쇼윈도'},
  {lookBack:true,pose:'벽 모서리 옆에 서서 한 손은 벽에 가볍게 대고 어깨 너머로 카메라를 돌아보기',setting:'그늘에서 햇빛으로 이어지는 모퉁이'},
  {forKind:'shearling',pose:'난간에 한 손끝을 얹고 가까운 어깨를 낮춰 칼라 위로 렌즈 바라보기',setting:'평탄한 길 가장자리의 금속 난간'},
  {forKind:'sweatshirt',lookBack:true,pose:'한 손끝을 나무 문틀에 짚고 반대쪽 무릎을 느슨하게 풀며 어깨 너머로 카메라 돌아보기',setting:'가게 옆 목재 문틀'},
 ],
 MIRROR_0:[
  {pose:'거울을 정면으로 보며 한쪽 다리에 체중을 싣고 빈손은 팔꿈치를 굽혀 귓바퀴 뒤에 가볍게 대기'},
  {pose:'전신거울을 향해 한쪽 무릎의 힘을 빼고 빈손으로 목선 밖의 머리 끝을 살짝 잡기'},
  {pose:'전신거울 앞에서 한쪽 어깨를 벽에 가볍게 기대고 빈손은 팔꿈치를 굽혀 벽에 손끝만 대기',setting:'거울에 비치는 몸 옆의 매끈한 벽'},
  {pose:'거울을 정면으로 보며 폰 반대쪽 무릎을 살짝 굽히고 빈손을 옆 선반 가장자리에 얹기',setting:'반사 속 몸 옆의 허리 높이 선반'},
  {pose:'전신거울 앞에서 발목을 느슨하게 교차하고 빈손으로 머리 뒤를 가볍게 짚어 팔꿈치를 옆으로 열기',crossed:true},
  {pose:'거울을 향해 한쪽 어깨를 편하게 낮추고 빈손을 옆 의자 등받이에 얹어 살짝 기대기',setting:'거울에 비치는 옆쪽 의자와 등받이'},
 ],
 MIRROR_1:[
  {pose:'사선으로 먼 쪽 다리에 체중을 싣고 빈손은 팔꿈치를 굽혀 머리 뒤에 느슨하게 대기'},
  {pose:'사선으로 한쪽 무릎을 부드럽게 풀고 빈손으로 귀 뒤의 머리카락 정리하기'},
  {pose:'사선으로 옆 테이블에 빈손을 가볍게 짚고 그쪽으로 상체를 아주 조금 기울이기',setting:'반사 안쪽 몸 옆에 낮은 테이블'},
  {pose:'사선으로 한쪽 어깨를 낮추고 빈손을 의자 등받이 끝에 살짝 걸치기',setting:'몸을 가리지 않는 옆쪽 의자'},
  {pose:'사선으로 한쪽 다리에 편하게 기대고 빈손으로 옆 커튼 끝을 느슨하게 잡기',setting:'거울에 비친 창가의 가벼운 커튼'},
  {pose:'사선으로 선 채 한쪽 어깨만 내리고 빈손은 목선 바깥에서 머리 끝을 정리하기'},
 ],
 MIRROR_2:[
  {pose:'스툴 가장자리에 사선으로 앉아 빈손으로 옆 좌면을 짚고 그쪽으로 살짝 기울이기',setting:'팔걸이 없는 낮은 스툴'},
  {pose:'벤치 끝에 비스듬히 앉아 한쪽 무릎을 옆으로 열고 빈손을 무릎 바깥에 가볍게 얹기',setting:'낮은 미니멀 벤치'},
  {pose:'의자 끝에 사선으로 앉아 발목을 느슨하게 교차하고 빈손으로 옆머리를 정리하기',setting:'팔걸이 없는 의자',crossed:true},
  {pose:'원형 의자에 사선으로 앉아 한쪽 어깨를 살짝 낮추고 빈손으로 귀 뒤를 짚기',setting:'원형 원목 의자'},
  {pose:'벤치에 사선으로 앉아 빈손은 몸 옆 좌면을 짚고 상품을 접지 않는 범위에서 상체를 살짝 기울이기',setting:'넓은 벤치'},
  {pose:'의자에 비스듬히 앉아 빈손을 등받이에 가볍게 걸치고 가까운 어깨를 낮추기',setting:'단순한 등받이 의자'},
 ],
 STUDIO_0:[
  {pose:'정면으로 서서 두 발을 평행하게 모으고 팔을 자연스럽게 내리기'},
  {pose:'정면으로 서서 양발을 골반 너비로 벌리고 양팔을 편하게 내리기'},
  {pose:'정면을 유지한 채 발목만 느슨하게 교차하고 어깨를 편안히 내리기',crossed:true},
  {pose:'정면으로 한쪽 다리에 체중을 싣되 골반과 어깨는 카메라와 평행하게 유지하기'},
  {pose:'정면으로 서서 한쪽 무릎만 부드럽게 이완하고 양손은 허벅지 바깥에 내리기'},
  {pose:'정면으로 서서 한 발끝만 옆으로 살짝 두고 팔은 몸 옆에서 편안하게 펴기'},
 ],
 STUDIO_1:[
  {pose:'몸통과 골반을 정확한 측면으로 두고 양발을 고정해 가까운 쪽 팔을 살짝 굽히기'},
  {pose:'몸통과 골반을 정확한 측면으로 두고 양발을 나란히 모아 편하게 서기'},
  {pose:'정확한 측면을 유지하며 양발을 바닥에 붙이고 먼 쪽 손만 귀 뒤에 두기'},
  {pose:'정확한 측면으로 서서 한 손끝을 몸 뒤쪽 의자 등받이에 가볍게 대기',setting:'모델 뒤쪽의 낮은 의자'},
  {pose:'정확한 측면으로 양발을 고정하고 한쪽에 체중을 싣고 양팔은 서로 겹치지 않게 내리기'},
  {pose:'정확한 측면으로 서서 양손은 몸에서 살짝 띄우고 턱을 가볍게 당기기'},
 ],
 STUDIO_2:[
  {pose:'사선으로 서서 한쪽 무릎을 이완하고 한 손만 귀 옆에 올려 비대칭 라인을 만드는 모델 화보 포즈'},
  {pose:'사선으로 선 채 양발을 어깨너비로 두고 한 손끝은 몸 바깥 의자 등받이에 얹어 어깨와 팔의 비대칭 라인을 만드는 화보 포즈',setting:'모델 옆에 놓인 미니멀한 의자'},
  {pose:'사선으로 두 발을 넓게 고정하고 한쪽 팔꿈치를 구부려 손끝을 관자놀이에 두고 반대팔은 내려 대각선을 만드는 화보 포즈'},
  {pose:'사선으로 서서 한쪽 골반에 체중을 싣고 반대쪽 팔을 몸 바깥으로 부드럽게 벌리는 화보 포즈'},
  {pose:'스툴 끝에 사선으로 앉아 상체를 길게 세우고 한 다리는 앞으로 뻗고 한 손은 옆 좌면에 두어 비대칭 실루엣을 만드는 화보 포즈',setting:'팔걸이 없는 낮은 촬영용 스툴',seated:true},
  {pose:'넓은 벤치 끝에 사선으로 앉아 한 다리는 옆으로 뻗고 한 손은 귀 옆으로 올려 어깨와 팔에 서로 다른 선을 만드는 화보 포즈',setting:'단순한 촬영용 벤치',seated:true},
 ],
 DETAIL_0:[
  {pose:'착용 모델이 편안히 서서 구조적 디테일을 정면으로 드러내고 팔은 화면 밖으로 내리기'},
  {pose:'착용 모델이 어깨를 이완해 넥라인이나 허리 여밈의 실제 구조를 자연스럽게 보여주기'},
  {pose:'착용 모델이 양발을 고정하고 어깨의 힘을 빼서 구조적 봉제선의 입체감을 보여주기'},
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
  close:{wide:64,margin:16},
  middle:{wide:58,margin:18},
  open:{wide:52,margin:20},
 }[distance];
 const spacing=plan.shot_type==='LIFESTYLE'&&!plan.lifestyle_product
  ? `Aim for ${scale.wide}% of the frame height from head to shoes.`
  :plan.shot_type==='MIRROR'
  ? `Aim for the complete reflected figure to span ${scale.wide}% of image height in this pose, with room above and below.`
  :plan.lifestyle_product==='BOTTOM'
  ? `Adjust distance for about ${scale.margin}% space below the shoes for long garments or below the hem for short ones. Keep the top crop just above the waistband.`
  : `Aim for about ${scale.margin}% headroom. Adjust distance within the required crop. Do not reveal excluded body regions.`;
 return {layout:{placement,distance},framing:placements[placement]+' '+spacing};
}

// Shared actions can be used with many cuts and fabrics. Each specific
// garment still supplies its own fit, framing, detail and coverage rules.
const upperActions:Variant[]=[
 {pose:'진열장 옆에 서서 몸통과 가까운 팔 사이에 여백을 두고 먼 쪽 손만 가볍게 들기',setting:'옆으로 이어지는 진열장과 열린 통로',expression:'진열장 끝을 보는 호기심 어린 시선'},
 {pose:'옆에 놓인 의자를 살짝 당긴 순간 한 손은 등받이 위에 두고 다른 어깨는 편하게 내리기',setting:'몸통 바깥에 놓인 낮은 등받이 의자'},
 {pose:'사선으로 서서 한 손으로 몸 옆의 커튼 끝을 조금 젖히고 반대팔은 옷에서 살짝 떼기',setting:'창 옆의 얇은 면 커튼과 바닥에 길게 번지는 빛',expression:'창 너머를 보는 차분한 표정'},
 {pose:'옆 벽의 작은 액자를 보며 한쪽 팔꿈치를 굽혀 머리를 귀 뒤로 넘기고 어깨를 살짝 기울이기',setting:'옆 벽의 눈높이에 걸린 작은 액자',expression:'고개를 살짝 기울이고 액자 쪽으로 시선 두기'},
];
const lowerActions:Variant[]=[
 {pose:'진열대 끝에 서서 양발을 고정한 채 한쪽 무릎만 살짝 이완하기',setting:'몸 바깥에 낮은 진열대가 있는 넓은 통로'},
 {pose:'한쪽 발끝을 바깥으로 열고 반대 다리에 체중을 실어 양쪽 밑단의 자연스러운 차이 드러내기'},
 {pose:'바닥 재질이 바뀌는 곳 옆에서 한쪽 다리에 편안히 기대고 다른 무릎만 살짝 이완하기',setting:'높이가 같은 두 바닥 소재의 경계'},
 {pose:'가까운 발끝은 옆으로 열고 먼 쪽 무릎의 힘을 빼 밑단에 남는 자연스러운 주름 보여주기'},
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
 if(plan.shot_type==='LIFESTYLE'&&index===2){
  const orientation=selected.lookBack
   ? 'Over-the-shoulder glance. Hips at 95–105 degrees from front, with just a sliver of the back visible. Ease the shoulders toward the lens.'
   : 'Diagonal side view. Torso at 65–80 degrees from front, near shoulder relaxed.';
  camera=orientation+' '+camera;
 }
 if(!detail){
  camera+=` Camera height: ${height}. Keep the specified body rotation; no extreme high/low angle or wide-angle distortion.`;
  const chooseSide=(plan.shot_type==='LIFESTYLE'&&selected.view!=='front')||
   (index===1&&(plan.shot_type==='STUDIO'||plan.shot_type==='MIRROR'));
  if(chooseSide)camera+=` Photograph the model's ${direction} side while preserving the specified body orientation.`;
  if(selected.seated&&plan.lifestyle_product)camera+=' Keep the foreground clear of furniture. Allow natural folds above the lap without hiding the hem.';
 }
 const pose=selected.pose+(studioFront?' 얼굴·어깨·골반은 정면, 카메라 렌즈를 시크하게 응시하기.':'')+(plan.shot_type==='MIRROR'?` 스마트폰은 얼굴 옆에 들고 상품을 가리지 않기.${index<2?' 얼굴 전체 노출.':''}`:'');
 return {...plan,...(location?{layout:location.layout}:{}),variation_id:selected.id,pose,scene:plan.scene+(selected.setting?` · ${selected.setting}`:''),camera_angle:camera,framing:plan.framing+' '+placement,
  expression:lower?'얼굴은 프레임 밖으로 제외':studioFront||plan.expression.includes('얼굴 노출 불필요')?plan.expression:selected.expression??pick(['은은한 미소, 턱과 눈에 힘을 빼기','입술을 편안히 둔 차분한 표정','시선을 카메라 살짝 옆에 둔 자연스러운 표정','미소가 막 사라지는 순간의 편안한 표정'],seed,slot+'expression'),
  hairstyle:o.hair==='자동 추천'?pick(['귀 뒤로 넘긴 긴 생머리','로우 포니테일','하프업','느슨하게 묶은 머리'],seed,slot+'hair'):o.hair,
  generation_prompt:plan.generation_prompt+(location?' Treat the assigned angle as the camera view only. Keep a candid, visibly asymmetric pose. Improvise small lived-in details, subtle shoulder angles and relaxed finger positions within the planned action. Adapt incidental props and finishes to this space. Do not reproduce the reference set, decor or exact stance.':'')+' Follow this specific physical action and composition. Do not copy the pose or camera crop from the identity reference images. Keep hands and props clear of the garment, preserve fit and all mandatory coverage. For detail crops, apply only actions relevant to the product region; do not bring excluded face or body parts into view.',
 };
}
