import type {Plan} from './schema';
import {pick,rotate} from './selection';

const districts=[
 {name:'홍대',match:/홍대|홍익대|hongdae/i,street:'걷고싶은거리 옆 저층 상가와 작은 공연장 골목'},
 {name:'성수',match:/성수|seongsu/i,street:'연무장길의 붉은 벽돌 공장과 개조한 상가'},
 {name:'종로',match:/종로|익선동|서촌|jongno/i,street:'낮은 한옥 처마와 현대식 상가가 섞인 종로 골목'},
];

// Describe the space independently of the garment. The pose supplies any
// necessary point of contact (chair, window ledge, door handle, etc.).
const streets={
 arcade:'접힌 천막과 닳은 돌 문턱이 보이는 보행로, 맞은편 쇼윈도에 비치는 행인',
 corner:'건물 모서리를 돌아가는 보도블록과 작은 횡단보도, 멀리 멈춘 버스',
 workshop:'낮은 공방 앞, 철제 셔터와 작업대가 보이는 유리창, 배수로를 따라 이어지는 길',
 courtyard:'작은 상가 안뜰로 열린 입구, 나무 그림자가 드리운 벽과 멀리 놓인 벤치',
 florist:'꽃집 바깥의 물기 어린 포장도로와 화분 몇 개, 건너편 가게로 들어가는 손님',
 market:'골목 시장 초입의 천막 그늘과 오래된 금속 문틀, 드문드문 오가는 쇼핑객',
 terrace:'비스듬히 이어진 카페 테라스와 양지에 놓인 빈 의자, 멀리 교차하는 골목',
 plaza:'낮은 석재 화단과 작은 광장으로 이어지는 보도, 멀리 줄지어 선 가로수',
};
const interiors={
 cafe:'카페 매장 안, 옅은 민트색 창틀과 나뭇결이 닳은 마루, 뒤편 선반의 잔과 커피 머신',
 bakery:'베이커리 매장 안, 바깥의 부드러운 빛과 유리 진열장 조명, 뒤편 나무 선반에 쌓인 접시',
 home:'주거 공간처럼 꾸민 리빙 매장 안, 흰 벽과 나무 바닥의 경계, 뒤로 물러난 주방 가구',
 books:'독립 서점 안, 손이 닿아 닳은 책 매대와 낮은 책장 사이로 통하는 작은 열람 공간',
 records:'독립 음반 매장 안, 레코드가 꽂힌 낮은 나무 상자와 창가의 작은 청음 공간',
 ceramics:'도자기 매장 안, 회벽과 밝은 합판 선반, 높낮이가 다른 그릇과 포장대',
 textile:'패브릭 매장 안, 큰 창과 무광 철제 레일, 천 샘플과 안쪽 상담 공간',
 plants:'식물 매장 안, 유리창 너머 빛과 낮은 화분을 정리한 벽면, 안쪽 분갈이 작업대',
 vintage:'빈티지 가구 매장 안, 황동 조명과 세월이 묻은 캐비닛, 뒤쪽에 작은 액자',
 leather:'가죽 공방 매장 안, 작업등과 작은 가방이 놓인 선반, 안쪽 재단대와 공구',
};
const mirrors={
 bedroom:'리빙 쇼룸 침실 코너, 살짝 구겨진 흰 침구와 옆 창에서 들어오는 빛',
 fitting:'빈티지 의류 매장 피팅 공간, 주름진 캔버스 커튼과 높낮이가 다른 행거',
 boutique:'편집숍 피팅 공간, 노출 기둥 옆 금속 옷걸이와 낮은 신발 진열대',
 wood:'나무 창과 짙은 커튼이 있는 옷방, 벽의 작은 액자와 부드러운 측광',
 lobby:'작은 호텔 객실의 현관, 옅은 석재 바닥과 나무 격자문, 벽등의 은은한 반사',
 atelier:'디자이너 작업실 한쪽, 옷감 견본과 스틸 선반, 마룻바닥에 드리운 빛',
 lounge:'의류 쇼룸의 안쪽 라운지, 낮은 소파와 천장 레일 조명, 세로로 긴 창',
 alcove:'리빙 매장의 창가 코너, 옆으로 비켜난 수납장과 빛바랜 작은 러그',
};

export function seoulScenes(seed:string,notes:string,recent:Plan[]){
 const requested=districts.filter(d=>d.match.test(notes));
 const previous=recent.find(p=>p.shot_type==='LIFESTYLE')?.scene;
 const pool=requested.length?requested:districts;
 const start=pick(pool.filter(d=>pool.length===1||!previous?.startsWith(d.name)),seed,'district');
 const at=(i:number)=>pool[(pool.indexOf(start)+i)%pool.length];

 // Avoid all venues of the previous set, even if their slot or district changes.
 const used=new Set<string>();
 function venue(type:string,options:Record<string,string>,count:number,prefix:string){
  const history=recent.flatMap(p=>p.location_id?.startsWith(type+'/')?[p.location_id]:[]);
  const ids=Object.keys(options).map(k=>type+'/'+k).filter(id=>!used.has(id));
  const fresh=ids.filter(id=>!history.slice(0,count).includes(id));
  const id=rotate(fresh.length?fresh:ids,history,seed,type+used.size);
  used.add(id);
  return {location_id:id,scene:prefix+' '+options[id.split('/')[1]]};
 }
 function street(i:number){
  const d=at(i);
  const scene=venue('street',streets,2,d.name+' '+d.street+' ·');
  scene.scene+=' · '+pick([
   '외벽의 그늘과 길 맞은편에서 돌아오는 부드러운 반사광',
   '흐린 날의 열린 그늘과 멀리 낮아지는 건물 대비',
   '오후 측광에 드러나는 보도 이음새와 건물 그림자',
  ],seed,'street-light'+i);
  return scene;
 }
 const shop=venue('shop',interiors,1,at(1).name);
 shop.scene+=' · '+pick([
  '유리문 너머 거리 반사와 안쪽 선반의 따뜻한 조명이 겹쳐 보임',
  '측면 창의 확산광과 손때 묻은 문틀, 깊이가 다른 진열물',
  '문 옆의 여백 뒤로 실제 동선이 이어지며 바닥에는 희미한 반사광',
 ],seed,'shop-depth');
 return {
  lifestyle:[street(0),shop,street(2)],
  mirror:[0,1,2].map(i=>{
   const room=venue('mirror',mirrors,3,at(i).name);
   room.scene+=' · 바닥까지 비치는 전신거울과 충분한 촬영 거리';
   return room;
  }),
 };
}
