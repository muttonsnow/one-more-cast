// 屏幕平面使用游戏的逻辑像素，Z 轴朝玩家。所有钓具共用深度缓冲、一次提交。
// 不为每个导环、缠线或竿节单独创建 Mesh，逐帧只上传使用过的顶点。
function makeRigBatch(THREE){
 const canvas=document.createElement('canvas'),idle=document.createElement('canvas');
 const pixels=navigator.deviceMemory<=4?640000:1150000;
 let cache=null,prevCount=0;
 const options={alpha:true,antialias:true,stencil:false,powerPreference:'low-power',premultipliedAlpha:true};
 const gl=canvas.getContext('webgl2',options)||canvas.getContext('webgl',options);
 if(!gl||(!gl.createVertexArray&&!gl.getExtension('OES_standard_derivatives')))return null;
 const renderer=new THREE.WebGLRenderer({...options,canvas,context:gl});
 const scene=new THREE.Scene(),camera=new THREE.OrthographicCamera(0,1,0,1,1,4096);
 camera.position.z=1450;
 const material=new THREE.ShaderMaterial({
  side:THREE.DoubleSide,extensions:{derivatives:true},uniforms:{night:{value:0}},
  vertexShader:`
  attribute vec4 paint;
  attribute float level;
  varying vec3 world;
  varying vec4 tint;
  varying float edge;
  void main(){
   tint=paint;
   world=position;
   edge=level-position.y;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`,
  fragmentShader:`
  varying vec3 world;
  varying vec4 tint;
  varying float edge;
  uniform float night;
  void main(){
   vec3 normal=normalize(cross(dFdy(world),dFdx(world)));
   if(edge<0.)discard;
   vec3 light=vec3(-.54,-.57,.62);
   float sun=max(0.,dot(light,normal));
   float rim=pow(max(0.,1.-abs(normal.z)),2.);
   float gloss=pow(max(0.,dot(normal,normalize(light+vec3(0.,0.,1.)))),28.);
   vec3 base=tint.rgb;
   vec3 shade=base*(vec3(.47,.54,.63)+sun*vec3(.69,.63,.54))
    + gloss*vec3(.21,.19,.15)+rim*vec3(.08,.12,.14);
   vec3 color=mix(base,shade,tint.a);
   color=mix(color,color*vec3(.64,.7,.78)+vec3(.032,.047,.076),night*(.35+.65*tint.a));
   gl_FragColor=vec4(color,1.);
  }`
 });
 const geometry=new THREE.BufferGeometry(),max=32768;
 function attribute(key,array,n,normalized=false){
  const a=new THREE.BufferAttribute(array,n,normalized).setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute(key,a);return a
 }
 const xyz=attribute('position',new Float32Array(max*3),3),rgb=attribute('paint',new Uint8Array(max*4),4,true),
       clip=attribute('level',new Float32Array(max),1);
 const mesh=new THREE.Mesh(geometry,material);
 mesh.frustumCulled=false;scene.add(mesh);
 const colors=new Map(),circles=new Map();
 const transform=new THREE.Matrix4(),yaw=new THREE.Matrix4(),v=new THREE.Vector3();
 let count=0,scale=1,level=1e4,shade=255,minX,minY,maxX,maxY,w,h,ratio;
 const model={
  canvas,
  get lost(){return gl.isContextLost()},
  get triangles(){return (count||prevCount)/3},
  begin(width,height,dpr,night){
   count=0;w=width;h=height;minX=w;minY=h;maxX=maxY=0;
   // 限制透明钓具层的显存占用，避免在高分屏上重复渲染整个湖面。
   ratio=Math.min(2,Math.max(1.35,dpr),Math.sqrt(pixels/(w*h)));
   const W=Math.ceil(w*ratio),H=Math.ceil((h+4)*ratio);
   if(canvas.width!==W||canvas.height!==H){
    cache=null;renderer.setSize(W,H,false);
    camera.right=W/ratio;camera.bottom=H/ratio;camera.updateProjectionMatrix()
   }
   material.uniforms.night.value=night;
   this.place()
  },
  place(x=0,y=0,z=0,angle=0,size=1,roll=0,water=1e4){
   scale=size;level=water;
   transform.makeRotationZ(angle).multiply(yaw.makeRotationY(roll));
   transform.scale(v.setScalar(size));transform.setPosition(x,y,z)
  },
  point(p){
   v.fromArray(p).applyMatrix4(transform);
   return [v.x,v.y,v.z]
  },
  tri(a,b,c,col){face(this.point(a),this.point(b),this.point(c),color(col))},
  quad(a,b,c,d,col){quad(this.point(a),this.point(b),this.point(c),this.point(d),color(col))},
  tube(a,b,r,q,col,n=8,caps=true){
   if(!scale)return;
   const A=this.point(a),B=this.point(b),d=axis(A,B);
   if(!d)return;
   const ca=section(A,d,r*scale,n),cb=section(B,d,q*scale,n);
   join(ca,cb,col);
   if(caps){
    const ink=color(col);
    for(let i=0;i<n;i++){
     const j=(i+1)%n;
     face(A,ca[i],ca[j],ink);face(B,cb[j],cb[i],ink)
    }
   }
  },
  ball(center,rx,ry,rz,col,n=8){
   const ring=circle(n),rows=Math.ceil(n*.5);
   let old;
   for(let i=0;i<=rows;i++){
    const f=Math.PI*i/rows,r=Math.sin(f),y=center[1]-ry*Math.cos(f);
    const next=ring.map(([c,s])=>this.point([center[0]+rx*r*c,y,center[2]+rz*r*s]));
    if(i)join(old,next,col);
    old=next
   }
  },
  wire(points,r,col,n=5){
   const closed=points.length>2&&Math.hypot(...points[0].map((v,i)=>v-points[points.length-1][i]))<.001;
   const p=points.map(a=>this.point(a));
   let old;
   for(let i=0;i<p.length;i++){
    const a=p[i-1]||(closed?p[p.length-2]:p[i]),b=p[i+1]||(closed?p[1]:p[i]);
    const d=axis(a,b);
    if(!d)continue;
    const next=section(p[i],d,r*scale,n);
    if(old)join(old,next,col);
    old=next
   }
  },
  // 镜头朝向的连续细带，避免亚像素鱼线在斜视时消失。
  strand(points,width,col,depth=0){
   const ink=color(col);
   let a,b;
   shade=0;
   for(let i=0;i<points.length;i++){
    const p=points[i],l=points[i-1]||p,r=points[i+1]||p;
    const x=r[0]-l[0],y=r[1]-l[1],k=.5*width/(Math.hypot(x,y)||1);
    const c=[p[0]-y*k,p[1]+x*k,p[2]+depth],d=[p[0]+y*k,p[1]-x*k,p[2]+depth];
    if(i)quad(a,b,d,c,ink);
    a=c;b=d
   }
   shade=255
  },
  join,section,axis,
  invalidate(){cache=null},
  reuse(ctx,key,root){
   if(!cache||cache.key!==key)return false;
   ctx.drawImage(idle,cache.x,cache.y+root-cache.root,idle.width/ratio,idle.height/ratio);
   return true
  },
  render(ctx,key,root){
   if(!count||gl.isContextLost())return;
   for(const a of [xyz,rgb,clip]){
    a.clearUpdateRanges();a.addUpdateRange(0,count*a.itemSize);a.needsUpdate=true
   }
   geometry.setDrawRange(0,count);
   const x=Math.max(0,Math.floor(minX*ratio)-3),y=Math.max(0,Math.floor(minY*ratio)-3);
   const W=Math.min(canvas.width,Math.ceil(maxX*ratio)+3)-x,H=Math.min(canvas.height,Math.ceil(maxY*ratio)+3)-y;
   if(W<=0||H<=0)return;
   renderer.setScissor(x,canvas.height-H-y,W,H);renderer.setScissorTest(true);
   renderer.render(scene,camera);prevCount=count;
   if(key){
    idle.width=W;idle.height=H;
    idle.getContext('2d').drawImage(canvas,x,y,W,H,0,0,W,H);
    cache={key,root,x:x/ratio,y:y/ratio}
   }
   ctx.drawImage(canvas,x,y,W,H,x/ratio,y/ratio,W/ratio,H/ratio)
  },
  dispose(){geometry.dispose();material.dispose();renderer.dispose()}
 };
 idle.addEventListener('contextrestored',model.invalidate);
 canvas.addEventListener('webglcontextrestored',model.invalidate);
 renderer.debug.onShaderError=()=>{throw Error('钓具着色器不可用')};
 function color(s){
  let value=colors.get(s);
  if(value===undefined){
   if(!s||s[0]!=='#')throw Error('Unknown rig material '+s);
   value=parseInt(s.slice(1,7),16);colors.set(s,value)
  }
  return value
 }
 function vertex(p,ink){
  const i=count++,x=p[0],y=p[1];
  if(i>=max)throw Error('钓具顶点超额');
  minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y);
  const dst=xyz.array,j=i*3;
  dst[j]=x;dst[j+1]=y;dst[j+2]=p[2];clip.array[i]=level;
  const rgb8=rgb.array,k=i*4;
  rgb8[k]=ink>>16;rgb8[k+1]=ink>>8;rgb8[k+2]=ink;rgb8[k+3]=shade
 }
 function face(a,b,c,col){vertex(a,col);vertex(b,col);vertex(c,col)}
 function quad(a,b,c,d,col){face(a,b,c,col);face(a,c,d,col)}
 function circle(n){
  if(!circles.has(n))circles.set(n,Array.from({length:n},(_,i)=>[Math.cos(TAU*i/n),Math.sin(TAU*i/n)]));
  return circles.get(n)
 }
 function axis(a,b){
  const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],l=Math.hypot(x,y,z);
  return l<1e-6?null:[x/l,y/l,z/l]
 }
 function section(center,d,r,n){
  const [x,y,z]=d,L=Math.hypot(x,y),u=L>1e-6?-y/L:1,v=L>1e-6?x/L:0;
  return circle(n).map(([a,b])=>[center[0]+r*(a*u-b*z*v),center[1]+r*(a*v+b*z*u),center[2]+r*b*L])
 }
 function join(a,b,col){
  for(let i=0;i<a.length;i++){
   const j=(i+1)%a.length;
   quad(a[i],a[j],b[j],b[i],color(Array.isArray(col)?col[i%col.length]:col))
  }
 }
 return model
}
