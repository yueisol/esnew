export function photographicLighting(type:string){
 if(type==='STUDIO')return 'A large daylight-balanced softbox with gentle fill, real contact shadows and natural light falloff. Neutral white balance, accurate garment color, controlled highlights; not flat shadowless CGI lighting.';
 if(type==='DETAIL')return 'Soft directional window or diffused studio light grazing the real weave and seams. Enough depth of field for the product detail; true fiber relief without invented texture or sharpening halos.';
 if(type==='MIRROR')return 'Plausible available window/room light recorded by a smartphone. Natural exposure and a little shadow variation; physically consistent reflected light, no artificial beauty glow or aggressive phone HDR.';
 return 'A real location lit by one plausible window or daylight direction with ambient bounce. Gentle variation in exposure, natural contact shadows and restrained highlights. Neutral, believable color; no cinematic color cast.';
}
export function focusDirection(type:string){
 const optics=type==='DETAIL'
  ? 'Align the focal plane with the selected fabric surface. Resolve weave, stitch edges and seam construction across the detail; only folds well outside that plane may soften slightly.'
  : type==='MIRROR'
  ? 'Use the deep depth of field of a standard wide smartphone camera. Focus at the virtual distance of the reflected outfit, accounting for the path to the mirror and back to the subject. Keep reflected room details legible, with only slight distant softness. Disable portrait mode.'
  : type==='STUDIO'
  ? 'Keep the full visible garment crisp across the silhouette and all visible hems, edges and seams. Separate the model from the backdrop by physical spacing, tonal contrast and light falloff, with barely perceptible backdrop softness and grounded contact shadows.'
  : 'Use gentle optical background defocus on location. Objects beside the model retain detail, midground textures soften gradually and distant scenery stays recognizable. At a wider or more distant framing, increase depth of field and reduce blur.';
 const subject=type==='DETAIL'?'':'Prioritize the garment and model together, keeping visible eyes and fabric detail within the same depth of field. ';
 return subject+optics+' Let sharpness change continuously with optical distance from the focal plane. Equal distances have equal sharpness, including through gaps between arms and around loose hair. Avoid uniform background blur, cutout edges, halos, segmentation seams and oversized bokeh.';
}
export function photographicDirection(type:string){
 const camera=type==='MIRROR'?'An authentic handheld smartphone mirror photograph, with believable phone perspective and exposure; not a studio portrait pasted into a mirror.'
  :type==='DETAIL'?'A commercial garment-detail photograph with a close focusing lens, roughly f/5.6–f/8 depth of field: weave and seams clearly resolved; no portrait blur.'
  :type==='STUDIO'?'A professional shopping-mall fashion photograph with natural 50–85mm-equivalent perspective and moderate depth of field.'
  :'A location fashion photograph by a working photographer, with natural 35–50mm-equivalent perspective and moderate depth of field. Keep the wider environmental framing when requested; background objects remain believable, not melted into excessive bokeh.';
 return `${camera} ${focusDirection(type)} Follow the mandatory shot angle and crop. Let the model hold a relaxed, believable weight distribution and subtle expression, without changing facial features or body proportions. Keep natural skin microtexture and soft tonal variation at a realistic viewing scale; no porcelain/wax skin, airbrushing, plastic shine, enlarged pores, invented freckles/moles or changed skin tone. Preserve real individual hair strands and the source garment's weave, stitching and folds. No CGI gloss, HDR tone mapping, oversaturation, sharpening halos, uniformly razor-sharp edges, artificial skin glow or synthetic background blur. Use minimal photographic retouching, faithful product color and a very faint fine luminance sensor texture. Never use coarse film grain, chroma speckles, scratches, haze, heavy vintage grading, an out-of-focus product or fake fabric texture. A subtle grain finish is added by the server, so do not bake pronounced grain into the image. ${photographicLighting(type)}`;
}
