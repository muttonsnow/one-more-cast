// water.js — A perspective lake plane shaded from a scrolling slope field.
// The static reflection and shallow bed are painted by lake.js once per map.
// On software-only browsers draw the same map in moving bands instead.
const WaterSurface=(()=>{
 const vertex=`
 attribute vec2 pos;
 varying vec2 uv;
 void main(){
   uv=vec2(.5+.5*pos.x,.5-.5*pos.y);
   gl_Position=vec4(pos,0.,1.);
 }`;
 const fragment=`
 precision highp float;
 varying vec2 uv;
 uniform sampler2D lake,slopes;
 uniform float time,aspect,sun,cloud,wind,wakeSize,night;
 uniform vec4 wake;
 uniform vec2 fetch;
 void main(){
   // Intersect the view ray with the lake. A unit of water projects to a
   // smaller distance at the far bank, especially along the viewing axis.
   float v=uv.y;
   vec2 screen=vec2(uv.x-.5, v*aspect);
   vec3 ray=vec3(screen.x,-(.17+v*.82),1.25);
   vec3 V=-normalize(ray);
   vec2 p=ray.xz/(-ray.y);
   vec2 flow=vec2(.021,-.029)*time-fetch*vec2(.090,.088);
   vec2 coarse=texture2D(slopes,p*vec2(.28,.39)+flow).rg-.5;
   vec2 fine=texture2D(slopes,p*vec2(.56,.88)-flow.yx+coarse*.018).rg-.5;
   vec2 facet=texture2D(slopes,p*vec2(.52,.92)+flow+fine*.012).ba-.5;
   vec2 slope=(coarse*.51+fine*.49+facet*.36)*vec2(.57,.49)*(1.+.42*wind);
   // Widen a wave towards the camera. Each event starts at the real point
   // of contact, including the mirrored half of the seeded landscapes.
   // wakeSize is the float's perspective scale: nearer ripples are larger and
   // farther ones shrink, while the edge fade keeps the wake on the lake.
   vec2 d=vec2(uv.x-wake.x,(v-wake.y)*aspect/(.15+.35*wake.y));
   float radius=length(d);
   float edge=min(wake.x,1.-wake.x);
   float reach=min(.29*wakeSize,edge-.012);
   float exposed=smoothstep(.033,.154,radius);
   float swell=sin(dot(p-fetch*.245,vec2(5.,14.))+coarse.r*3.);
   slope+=wind*exposed*vec2(.036,.09)*swell;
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
   float calm=mix(.22,1.,smoothstep(.02,.14,radius));
   // 夜里水面的反光变成清亮月色，月光光路保留高光不被压暗
   vec3 gleam=mix(vec3(1.,.83,.52),vec3(.80,.90,1.),night)*(1.-.12*night);
   color+=gleam*light*beam*(.045+gloss*.135+glint*.68)*calm;
   color+=mix(vec3(.65,.95,1.),vec3(.34,.50,.74),night)*(.115*max(0.,pulse)+.18*smoothstep(.105,.21,shade))*(1.-.35*night);
   float crest=smoothstep(.182,.31,shade)*smoothstep(.1,.86,swell);
   color+=vec3(.48,.62,.64)*wind*wind*exposed*crest*(1.-night*.6);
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
  const canvas=document.createElement('canvas');
  const gl=canvas.getContext('webgl',{alpha:false,antialias:false,depth:false,stencil:false,
   preserveDrawingBuffer:true,powerPreference:'low-power',failIfMajorPerformanceCaveat:true});
  if(!gl)return null;
  canvas.addEventListener('webglcontextlost',e=>e.preventDefault());
  canvas.addEventListener('webglcontextrestored',()=>{surface=undefined});
  const program=gl.createProgram();
  for(const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
   const sh=gl.createShader(type);
   gl.shaderSource(sh,src);gl.compileShader(sh);
   gl.attachShader(program,sh);gl.deleteShader(sh);
  }
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)){
   console.warn('Water shader unavailable',gl.getProgramInfoLog(program));
   gl.deleteProgram(program);return null;
  }
  gl.useProgram(program);
  const loc=n=>gl.getUniformLocation(program,n);
  const u={};
  for(const key of ['time','aspect','sun','wind','fetch','cloud','wake','wakeSize','night'])u[key]=loc(key);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  const a=gl.getAttribLocation(program,'pos');
  gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
  function texture(name,unit,wrap){
   gl.activeTexture(gl.TEXTURE0+unit);
   gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
   for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,wrap);
   for(const p of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,gl.LINEAR);
   gl.uniform1i(loc(name),unit);
  }
  texture('slopes',1,gl.REPEAT);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,128,128,0,gl.RGBA,gl.UNSIGNED_BYTE,slopeMap());
  texture('lake',0,gl.CLAMP_TO_EDGE);
  let previous,stamp=-1,lastPower=-1;
  return (map,t,sky,env,hit)=>{
   if(gl.isContextLost())return null;
   const {pond,sunX}=map;
   if(previous!==pond){
    // Only the lake, at most 290k pixels even on high-DPI phones.
    const ratio=pond.height/pond.width;
    canvas.width=Math.min(512,Math.floor(Math.sqrt(290000/ratio)));
    canvas.height=Math.round(canvas.width*ratio);
    gl.viewport(0,0,canvas.width,canvas.height);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,pond);
    gl.uniform1f(u.aspect,ratio);gl.uniform1f(u.sun,sunX/pond.width);
    if(gl.getError()!==gl.NO_ERROR){surface=null;return null}
    previous=pond;stamp=-1;
   }
   const frame=Math.floor(t*30);
   const power=hit?.power||0;
   if(stamp!==frame||Math.abs(power-lastPower)>.1){
    lastPower=power;
    gl.uniform1f(u.time,frame/30);gl.uniform1f(u.cloud,sky);
    gl.uniform1f(u.wind,env.wind||0);
    gl.uniform2f(u.fetch,(map.flip?-1:1)*(env.travel||0),env.fetchZ||0);gl.uniform1f(u.night,map.night||0);
    gl.uniform1f(u.wakeSize,hit?hit.depth||1:1);
    if(hit)gl.uniform4f(u.wake,map.flip?1-hit.x:hit.x,(hit.y*map.H-map.Z)/pond.height,hit.power,hit.phase);
    else gl.uniform4f(u.wake,-1,0,0,0);
    gl.drawArrays(gl.TRIANGLES,0,3);stamp=frame;
   }
   return canvas;
  }
 }
 function available(){
  if(surface===undefined){
   try{surface=init()}catch(err){console.warn('Water setup failed',err);surface=null}
  }
  return !!surface;
 }
 function draw(c,map,t,sky,env,hit){
  const {pond,base,Z,H,W}=map;
  if(pond){
   let buffer;
   try{if(available())buffer=surface(map,t,sky,env,hit)}catch(err){console.warn('Water rendering failed',err);surface=null}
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
   const dx=(Math.sin(.56*y+1.65*t)+Math.sin(.21*y-1.18*t))*(1+(env.wind||0))*(1.6+f);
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
