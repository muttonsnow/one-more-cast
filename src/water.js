// water.js — A perspective lake plane shaded from a scrolling slope field.
// The static reflection and shallow bed are painted by lake.js once per map.
// On software-only browsers draw the same map in moving bands instead.
const WaterSurface=(()=>{
 const vertex=`
 precision highp float;
 attribute vec3 position;
 uniform float time,wind,sea,drift;
 varying vec2 uv,tilt;
 varying float crest;
 void main(){
   // Uneven world spacing keeps the same number of vertices per screen row.
   uv=vec2(.5+.5*position.x,.5-.5*position.y);
   float invZ=.17+uv.y*.82;
   vec2 p=vec2(uv.x-.5,1.25)/invZ;
   vec2 d1=vec2(.65*drift,1.),d2=vec2(-1.,.74*drift);
   vec2 phase=vec2(dot(p,d1)*7.2-time*1.84,dot(p,d2)*13.4+time*2.45);
   float gain=(.008+.011*sea+.011*wind)*smoothstep(.04,.29,uv.y);
   vec2 wave=sin(phase)*vec2(1.,.42);
   crest=wave.x+wave.y;
   tilt=gain*(7.2*d1*cos(phase.x)+5.63*d2*cos(phase.y));
   // Project height into screen space, pinning the far shore and lower edge.
   float height=crest*gain*(1.-smoothstep(.86,1.,uv.y));
   gl_Position=vec4(p.x*2.,position.y/invZ+height*2.,0.,1./invZ);
 }`;
 const fragment=`
 precision highp float;
 varying vec2 uv,tilt;
 varying float crest;
 uniform sampler2D lake,slopes;
 uniform float time,aspect,sun,cloud,wind,wakeSize,night,sea;
 uniform vec4 wake;
 void main(){
   // Intersect the view ray with the lake. A unit of water projects to a
   // smaller distance at the far bank, especially along the viewing axis.
   float v=uv.y;
   vec2 screen=vec2(uv.x-.5, v*aspect);
   vec3 ray=vec3(screen.x,-(.17+v*.82),1.25);
   vec3 V=-normalize(ray);
   vec2 p=ray.xz/(-ray.y);
   vec2 flow=vec2(.021,-.029)*time;
   vec2 coarse=texture2D(slopes,p*vec2(.28,.39)+flow).rg-.5;
   vec2 fine=texture2D(slopes,p*vec2(.56,.88)-flow.yx+coarse*.018).rg-.5;
   vec2 facet=texture2D(slopes,p*vec2(.52,.92)+flow+fine*.012).ba-.5;
   vec2 slope=(coarse*.51+fine*.49+facet*.36)*vec2(.49,.42)*(1.+.32*wind+.14*sea)+tilt*.27;
   // Widen a wave towards the camera. Each event starts at the real point
   // of contact, including the mirrored half of the seeded landscapes.
   // wakeSize is the float's perspective scale: nearer ripples are larger and
   // farther ones shrink, while the edge fade keeps the wake on the lake.
   vec2 d=vec2(uv.x-wake.x,(v-wake.y)*aspect/(.15+.35*wake.y));
   float radius=length(d);
   float calm=mix(.24,1.,smoothstep(.018,.132,radius));
   slope*=mix(.66,1.,calm);
   float edge=min(wake.x,1.-wake.x);
   float reach=min(.29*wakeSize,edge-.012);
   float pulse=0.;
   if(wake.z>0. && reach>.025 && radius<reach){
     float r=radius/(wakeSize*(.95+wake.z*.28));
     float a=(1.-smoothstep(.012,.205,r))*smoothstep(0.,.025,r);
     pulse=sin(145.*r-wake.w)*wake.z*a*(1.-smoothstep(reach*.74,reach,radius));
     slope+=d/max(radius,.001)*pulse*.19;
   }
   vec3 N=normalize(vec3(slope.x,1.,slope.y));
   float facing=clamp(dot(N,V),0.,1.);
   float fresnel=pow(1.-facing,3.);
   float depth=smoothstep(.015,.67,v);
   // Distort only the cached reflection texture. Shoreline geometry is drawn
   // on top, so roofs, piers and reeds never stretch with their reflections.
   vec2 shift=slope*vec2(.115,.113)*smoothstep(0.,.105,v);
   vec3 base=texture2D(lake,uv+shift).rgb;
   vec3 sky=mix(vec3(.55,.87,.94),vec3(.16,.24,.38),night);
   vec3 color=mix(base,sky,fresnel*(.22+.30*depth)*(1.-.35*night));
   float shade=dot(slope,vec2(.28,1.));
   color+=shade*mix(vec3(.29,.49,.51),vec3(.23,.35,.49),night)*(.67+depth*.53);
   // Bright broken streaks on the sun/moon path, subdued at the float.
   vec3 L=normalize(vec3((sun-.5)*.78,.25,1.));
   float h=clamp(dot(normalize(V+L),N),0.,1.);
   float gloss=pow(h,210.);
   float glint=pow(h,2900.);
   float beam=1.-smoothstep(.012,.18+v*.23,abs(uv.x-sun+.13*slope.x));
   float light=(1.-cloud*.90)*(1.-smoothstep(.28,.78,v));
   float cap=smoothstep(.88,1.45,crest)*smoothstep(.03,.23,shade);
   color+=vec3(.12,.23,.25)*cap*(sea+.48*wind)*calm*(1.-.68*night);
   color=mix(color,vec3(.62,.76,.82)*(1.-.69*night),cloud*.14*(1.-smoothstep(.04,.53,v)));
   // 夜里水面的反光变成清亮月色，月光光路保留高光不被压暗
   vec3 gleam=mix(vec3(1.,.83,.52),vec3(.80,.90,1.),night)*(1.-.12*night);
   color+=gleam*light*beam*(.045+gloss*.135+glint*.68)*calm;
   color+=mix(vec3(.65,.95,1.),vec3(.34,.50,.74),night)*(.115*max(0.,pulse)+.18*smoothstep(.105,.21,shade))*(1.-.35*night);
   gl_FragColor=vec4(color,1.);
 }`;

 // A small seamless height map. Store gradients once, no per-frame readback.
 function slopeMap(){
  const n=128,data=new Uint8Array(n*n*4),height=new Float32Array(n*n);
  const at=(x,y)=>(x&127)+((y&127)<<7);
  // Integral frequencies wrap at tile edges. Reuse one sine row per wave.
  const row=new Float32Array(n);
  for(let j=0;j<16;j++){
   const a=j*2.4,k=4+j*.85,dx=Math.round(k*Math.cos(a)),dy=Math.round(k*Math.sin(a));
   for(let i=0;i<n;i++)row[i]=Math.sin(i*TAU/n+j*1.7)/k;
   for(let y=0;y<n;y++)for(let x=0;x<n;x++)height[y*n+x]+=row[(x*dx+y*dy)&127];
  }
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const i=at(x,y)*4;
   data[i]=clamp(128+142*(height[at(x+1,y)]-height[at(x-1,y)]),0,255);
   data[i+1]=clamp(128+142*(height[at(x,y+1)]-height[at(x,y-1)]),0,255);
   // BA stores a second, faceted surface. Each half-cell has one slope.
   const x0=x&~3,y0=y&~3,step=(x&3)+(y&3)<4?4:-4;
   const a=step>0?x0:x0+4,b=step>0?y0:y0+4;
   const h=height[at(a,b)];
   data[i+2]=clamp(128+350*(height[at(a+step,b)]-h)/step,0,255);
   data[i+3]=clamp(128+350*(height[at(a,b+step)]-h)/step,0,255);
  }
  return data;
 }

 let surface;
 function init(){
  if(typeof THREE==='undefined')return null;
  const canvas=document.createElement('canvas');
  const options={alpha:false,antialias:false,depth:false,stencil:false,
   preserveDrawingBuffer:true,powerPreference:'low-power',failIfMajorPerformanceCaveat:true};
  const gl=canvas.getContext('webgl2',options)||canvas.getContext('webgl',options);
  if(!gl)return null;
  const renderer=new THREE.WebGLRenderer({...options,canvas,context:gl});
  const slopes=new THREE.DataTexture(slopeMap(),128,128);
  slopes.wrapS=slopes.wrapT=THREE.RepeatWrapping;
  slopes.minFilter=slopes.magFilter=THREE.LinearFilter;
  slopes.needsUpdate=true;
  const lake=new THREE.Texture();
  lake.flipY=false;lake.generateMipmaps=false;
  lake.minFilter=lake.magFilter=THREE.LinearFilter;
  const u={lake:{value:lake},slopes:{value:slopes},wake:{value:new THREE.Vector4()}};
  for(const key of ['time','aspect','sun','wind','cloud','wakeSize','night','sea','drift'])u[key]={value:0};
  const material=new THREE.RawShaderMaterial({
   vertexShader:vertex,fragmentShader:fragment,uniforms:u,depthTest:false,depthWrite:false,side:THREE.DoubleSide
  });
  const lean=navigator.deviceMemory<=4;
  const geometry=new THREE.PlaneGeometry(2,2,lean?28:48,lean?40:68);
  const plane=new THREE.Mesh(geometry,material),scene=new THREE.Scene(),camera=new THREE.Camera();
  plane.frustumCulled=false;scene.add(plane);
  let previous,stamp=-1,lastPower=-1;
  canvas.addEventListener('webglcontextrestored',()=>{
   previous=null;stamp=-1;slopes.needsUpdate=true
  });
  renderer.debug.onShaderError=()=>{throw Error('湖面着色器不可用')};
  return (map,t,sky,rain,hit)=>{
   if(gl.isContextLost())return null;
   const {pond,sunX}=map;
   if(previous!==pond){
    const ratio=pond.height/pond.width;
    const w=Math.min(512,Math.floor(Math.sqrt((lean?192000:290000)/ratio)));
    renderer.setSize(w,Math.round(w*ratio),false);
    lake.image=pond;lake.needsUpdate=true;
    u.aspect.value=ratio;u.sun.value=sunX/pond.width;
    u.sea.value=map.sea?1:0;u.drift.value=map.drift;
    previous=pond;stamp=-1
   }
   const frame=Math.floor(t*30),power=hit?.power||0;
   if(stamp!==frame||Math.abs(power-lastPower)>.1){
    lastPower=power;
    u.time.value=frame/30;u.cloud.value=sky;
    u.wind.value=.22*sky+rain*(map.winter?.36:.78);u.night.value=map.night||0;
    u.wakeSize.value=hit?.depth||1;
    if(hit)u.wake.value.set(map.flip?1-hit.x:hit.x,(hit.y*map.H-map.Z)/pond.height,hit.power,hit.phase);
    else u.wake.value.set(-1,0,0,0);
    try{renderer.render(scene,camera)}catch(err){
     lake.dispose();slopes.dispose();material.dispose();geometry.dispose();renderer.dispose();
     throw err
    }
    stamp=frame
   }
   return canvas
  }
 }
 function available(){
  if(surface===undefined){
   try{surface=init()}catch(err){console.warn('Water setup failed',err);surface=null}
  }
  return !!surface;
 }
 function draw(c,map,t,sky,rain,hit){
  const {pond,base,Z,H,W}=map;
  if(pond){
   let buffer;
   try{if(available())buffer=surface(map,t,sky,rain,hit)}catch(err){console.warn('Water rendering failed',err);surface=null}
   c.clearRect(0,0,pond.width,Z+1);
   c.drawImage(buffer||pond,0,Z,pond.width,pond.height);
   return !!buffer;
  }
  // The 2D path caches the water sheet alone. Displace just the narrow
  // reflection band between the piers and the first lily pads.
  const px=base.width/W,m=c.getTransform();
  // 水面顶边对齐到设备像素并多盖半像素：主画布不逐帧清屏，顶边若是半透明
  // 抗锯齿行会把上一帧透出来，远处的涟漪/天空接缝就会闪。
  const top=(Math.floor(m.d*Z+m.f+1e-6)-m.f)/m.d;
  c.drawImage(base,0,0,base.width,base.height,0,top,W,H-top);
  const end=H*.478,band=Z+H*.045;
  for(let y=band;y<end;){
   const f=(y-band)/(end-band),h=1.8+f*6;
   const dx=(Math.sin(.56*y+1.65*t)+Math.sin(.21*y-1.18*t))*(1+rain)*(1.6+f);
   const dy=Math.sin(.8*y+1.9*t)*Math.min(1,(y-band)*.3)*(1+2*f);
   c.drawImage(base,0,(y-Z+dy)*px,base.width,(h+.5)*px,dx,y,W,h+.5);
   y+=h;
  }
  return false;
 }
 // Banks, plants and pads sit in front of the water-surface effects.
 function overlay(c,map){c.drawImage(map.img,0,0,map.W,map.H)}
 return {draw,overlay,available};
})();
