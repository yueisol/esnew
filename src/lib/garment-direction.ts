import type {Analysis} from './schema';

// Use evidence from the sales item only. Styling suggestions often mention
// an entirely different garment and should never decide the crop.
export function garmentKind(a:Analysis){
 const item=a.subcategory;
 if(a.category==='BOTTOM'){
  if(/스커트|치마|skirt/i.test(item)||!/바지|팬츠|데님|쇼츠|슬랙스|진$|trousers|jeans|pants|shorts/i.test(item))return 'other';
  const length=item+' '+a.garment_length;
  if(/반바지|숏\s*팬츠|쇼츠|핫팬츠|허벅지|무릎\s*위|\bshorts\b/i.test(length))return 'short';
  if(/와이드|통바지|wide/i.test([item,a.fit,a.silhouette].join(' ')))return 'wide';
  if(/밴딩|고무줄|니트|모직|울\s*팬츠|elastic/i.test([item,a.waistline].join(' ')))return 'soft';
 }
 if(a.category==='TOP'){
  if(/맨투맨|스웨트|스웻|sweatshirt/i.test(item))return 'sweatshirt';
  if(/니트|스웨터|knit|sweater/i.test(item)){
   const neck=item+' '+a.neckline;
   if(/브이|v[ -]?(넥|neck)/i.test(neck))return 'vneck';
   if(/라운드|크루|round|crew/i.test(neck))return 'round';
   return 'knit';
  }
 }
 if(a.category==='OUTER'&&/무스탕|시어링|shearling/i.test(item+' '+a.material))return 'shearling';
 return 'other';
}

const emphasis={
 short:'Show the actual rise, side seam and both leg openings. Keep the lower edge distinct from the thighs. Preserve the visible contour without inventing padding.',
 wide:'Show the width of each leg separately from hip to cuff, including the fabric break over the shoes. Keep the trouser legs uncrossed and avoid tapering or stretching them. Stack the rib cage over a neutral pelvis, with shoulders relaxed. Let the actual waist definition flow into a softly rounded hip line where supported by the model references. Show a long, uninterrupted leg line through the drape and shoe contact, without changing the body or lifting the waistband.',
 soft:'Show the relaxed waistband and the natural weight of the fabric as it falls. Preserve soft folds without cinching the waist or adding pleats.',
 sweatshirt:'Show the shoulder line, space between the arms and body, sleeve volume and how the hem rests naturally. Let soft folds gather at the cuffs and show the actual shoulder drop. Preserve the actual ease without tucking or pulling the garment. Keep any existing chest print readable.',
 vneck:'Keep both sides and the lowest point of the V neckline clear of hair and hands. Preserve the original depth and knit texture under soft grazing side light.',
 round:'Keep the complete round neckline, shoulder slope and knit surface visible, with hair behind the shoulders. Let soft side light graze the yarn and preserve fine fibers against the background.',
 knit:'Show the original neckline and soft yarn relief under gentle side light. Keep the knit relaxed.',
 shearling:'Show the actual collar thickness, edge finish and panel volume. Keep the garment in its evidenced orientation. Never display a second side or reverse the material on inference alone.',
 other:'',
};

export function fitDirection(a:Analysis){
 const fit=emphasis[garmentKind(a)];
 const waist=a.category==='BOTTOM'&&/로우\s*라이즈|골반에|low[ -]?rise/i.test(a.waistline+' '+a.subcategory)
  ? 'Keep the waistband at its evidenced low rise on the hips. Do not raise it to the natural waist.':'';
 const padding=a.category==='BOTTOM'&&a.design_details.some(detail=>
  /골반\s*패드|힙\s*패드|hip pad/i.test(detail)&&!/없|불확실|추정|확인 불가|미확인|without|no /i.test(detail))
  ? 'Show only the externally visible shape of the padded garment. Do not change the model’s anatomy or expose internal padding.':'';
 const lower=a.category==='BOTTOM'
  ? 'Preserve the registered model’s natural waist-to-hip transition, thigh proportions and leg length. Let the real waistband position and garment construction define the silhouette. No pinched waist, widened pelvis, arched back or elongated legs.'
  : '';
 return [fit,waist,padding,lower].filter(Boolean).join(' ');
}

// Select two distinct, visible regions without inferring hidden features.
export function detailTargets(a:Analysis):[string,string]|undefined{
 switch(garmentKind(a)){
  case 'sweatshirt':return ['shoulder construction and sleeve volume where the arm meets the body','cuff edge, or the actual hem finish and fabric folds'];
  case 'round':return ['curved round neckline and the join to the shoulder knit','yarn texture and the visible cuff or hem edge'];
  case 'vneck':return ['the V point and neckline edge in the knit','yarn texture and a visible sleeve or hem finish'];
  case 'shearling':return ['collar edge and the visible transition between materials','the outer face of the hem or cuff with its actual seam finish. Keep the same side facing out'];
 }
}

export function productCamera(a:Analysis){
 const kind=garmentKind(a);
 if(kind==='short')return 'Use a 38–40mm full-frame perspective, level with the upper thighs. End a little below the actual short hem, leaving clear space above the knees where possible. Show the complete hip line.';
 if(kind==='wide'||kind==='soft')return 'Use a 35–38mm full-frame perspective. Allow enough distance to retain both hems, shoes and a strip of floor. Keep the two leg silhouettes distinct.';
 if(a.category==='BOTTOM')return 'Use a level 35–38mm full-frame perspective, varying distance for the actual garment length.';
 if(a.category==='TOP'||a.category==='OUTER')return 'Use a 35–38mm full-frame perspective. Leave about 16–20% headroom and shop context beyond both elbows, widening for a long hem.';
 return 'Use a 35–38mm full-frame perspective. Adjust distance for the complete product silhouette.';
}
