// Sunburst/Flare: both sides divisible by 16, <=3840 per side and <=8,294,400 pixels.
// Maximize the native request at each exact ratio. Do not crop or stretch garments.
export const ratios=['9:16','3:4','4:5','1:1'] as const;
export type Ratio=typeof ratios[number];
export const resolution={
 '9:16':{size:'2160x3840',width:2160,height:3840},
 '3:4':{size:'2448x3264',width:2880,height:3840},
 '4:5':{size:'2560x3200',width:3072,height:3840},
 '1:1':{size:'2880x2880',width:3840,height:3840},
} as const;
export function resolutionLabel(ratio:Ratio){
 const {size,width,height}=resolution[ratio];
 return ratio==='9:16'?'4K 원본 생성 · 2160 × 3840':size.replace('x',' × ')+' 생성 → '+width+' × '+height+' 확대 저장';
}
