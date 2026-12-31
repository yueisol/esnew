import type {Plan} from './schema';
export function photographicLighting(type:string){
 if(type==='STUDIO')return 'A large daylight-balanced softbox with gentle fill, real contact shadows and natural light falloff. Neutral white balance, accurate garment color, controlled highlights; not flat shadowless CGI lighting.';
 if(type==='DETAIL')return 'Soft directional window or diffused studio light grazing the real weave and seams. Enough depth of field for the product detail; true fiber relief without invented texture or sharpening halos.';
 if(type==='MIRROR')return 'Plausible available window/room light with clean highlight roll-off. Natural exposure and a little shadow variation; physically consistent reflected light, no artificial beauty glow or aggressive phone HDR.';
 return 'A real location lit by one plausible window or daylight direction with ambient bounce. Gentle variation in exposure, natural contact shadows and restrained highlights. Neutral, believable color; no cinematic color cast.';
}
export function focusDirection(type:string){
 const optics=type==='DETAIL'
  ? 'Align the focal plane with the selected fabric surface. Resolve weave, stitch edges and seam construction across the detail; only folds well outside that plane may soften slightly.'
  : type==='MIRROR'
  ? 'Keep the deep depth of field of a wide-angle mirror selfie. Focus at the virtual distance of the reflected outfit, accounting for the path to the mirror and back to the subject. Keep reflected room details legible, with only slight distant softness. Disable portrait mode.'
  : type==='STUDIO'
  ? 'Keep the full visible garment crisp across the silhouette and all visible hems, edges and seams. Separate the model from the backdrop by physical spacing, tonal contrast and light falloff, with barely perceptible backdrop softness and grounded contact shadows.'
  : 'Use gentle optical background defocus on location. Objects beside the model retain detail, midground textures soften gradually and distant scenery stays recognizable. At a wider or more distant framing, increase depth of field and reduce blur.';
 const subject=type==='DETAIL'?'':'Prioritize the garment and model together, keeping visible eyes and fabric detail within the same depth of field. ';
 return subject+optics+' Let sharpness change continuously with optical distance from the focal plane. Equal distances have equal sharpness, including through gaps between arms and around loose hair. Avoid uniform background blur, cutout edges, halos, segmentation seams and oversized bokeh.';
}
export function photographicDirection(type:string){
 const camera=type==='MIRROR'?'Preserve an authentic smartphone mirror selfie composition. Keep the phone visible in the reflection and the reflected geometry physically accurate. Match the same professional image quality as the rest of the shoot.'
  :type==='DETAIL'?'A commercial garment-detail photograph with a close focusing lens, roughly f/5.6–f/8 depth of field: weave and seams clearly resolved; no portrait blur.'
  :type==='STUDIO'?'A professional shopping-mall fashion photograph with natural 50–85mm-equivalent perspective and moderate depth of field.'
  :'A location fashion photograph by a working photographer, with natural 35–50mm-equivalent perspective and moderate depth of field. Keep the wider environmental framing when requested; background objects remain believable, not melted into excessive bokeh.';
 const capture='Render the optical detail of a flagship high-resolution professional full-frame camera with a premium lens. Preserve subtle tonal transitions, fine natural fabric contrast, true color and detail in bright and dark fibers. Keep the specified depth of field and framing.';
 return `${capture} ${camera} ${focusDirection(type)} Follow the mandatory shot angle and crop. Let the model hold a relaxed, believable weight distribution and subtle expression, without changing facial features or body proportions. Keep natural skin microtexture and soft tonal variation at a realistic viewing scale; no porcelain/wax skin, airbrushing, plastic shine, enlarged pores, invented freckles/moles or changed skin tone. Preserve real individual hair strands and the source garment's weave, stitching and folds. No CGI gloss, HDR tone mapping, oversaturation, sharpening halos, uniformly razor-sharp edges, artificial skin glow or synthetic background blur. Use minimal photographic retouching, faithful product color and a very faint fine luminance sensor texture. Never use coarse film grain, chroma speckles, scratches, haze, heavy vintage grading, an out-of-focus product or fake fabric texture. A subtle grain finish is added by the server, so do not bake pronounced grain into the image. ${photographicLighting(type)}`;
}

export function locationDirection(plan:Plan){
 const type=plan.shot_type;
 const street=plan.variation_id?.startsWith('LIFESTYLE_0:')||plan.variation_id?.startsWith('LIFESTYLE_2:');
 if(type!=='LIFESTYLE'&&type!=='MIRROR')return '';
 const setting=type==='MIRROR'
  ? 'Use a full-length mirror in the specified room or fitting area. Reflect only what the mirror can see behind the subject, with correct occlusion, reversed details, a single phone and continuous floor lines. Keep other customers out of the fitting area.'
  :!plan.lifestyle_product&&!street
  ? 'Use depth, ambient light and natural wear appropriate to the saved location.'
  :plan.lifestyle_product
  ? 'For a shop setting, use the specified interior and keep clear space behind the garment. Show furnishings or merchandise at varied depths, subtle wear at touch points and daylight mixing softly with practical lights. Glass should show a single plausible reflection, never a second model.'
  : 'For a street setting, balance a quiet facade behind the garment with a deeper view down the sidewalk on one side. Keep the ground level with natural curb wear and modest reflections. Any distant people are seated or standing still.';
 const creative=type!=='LIFESTYLE'?'':plan.location_idea
  ? 'Develop the suggested location as one coherent place, adapting fixtures to the action.'
  : plan.lifestyle_product
  ? 'Invent a fresh, locally plausible business of any trade. Design its distinctive layout, working equipment and evidence of daily use to suit the action and neighborhood.'
  : 'Invent a new block in this neighborhood, choosing its local trades, building ages, shopfronts and everyday street activity freely.';
 return `LOCATION REALISM: Photograph one believable everyday Seoul location matching the specified scene. A specific user location takes priority over all default scene suggestions. ${creative} ${setting} Keep one horizon, consistent scale and perspective, grounded feet when visible, contact shadows and the same light direction and color spill on clothing and surroundings. Keep the main silhouette clear. Respect the contact point of each hand with any specified fixture and keep background edges from intersecting the outline of the head. Let incidental signage be small, oblique or naturally occluded; use plausible Korean lettering only where legible. Avoid prominent brands, gibberish, repeated people, cloned props, immaculate CGI sets, tourist montages and pasted-in backgrounds. Fill the frame edge to edge.`;
}

export function reviewLocation(type:string){
 if(type!=='LIFESTYLE'&&type!=='MIRROR')return '';
 return 'Check the planned location for credible local architecture, shop layout, scale, shadows and reflections. Check that the planned gesture has physical support and hands do not float beside handles, shelves or railings. Flag cloned bystanders, prominent garbled signage or a pasted-in subject. Do not require readable text or proof of a real business address.';
}
