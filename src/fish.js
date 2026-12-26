/* Original, resolution-independent faceted fish. All lengths use the same 500-unit model. */
(() => {
  const {sin,cos,abs,max,min,pow,PI}=Math;
  const models=[
    // station (x, back, belly), colors from dorsal to ventral, fin shadow & sun, iris, tail height
    [[[73,-21,20],[114,-28,29],[168,-60,56],[233,-85,77],[303,-92,84],[372,-78,71],[420,-56,52],[469,-25,30],[500,1,7]],'1a3f4c 417177 89ad9f c7d7b9 f7f6d9 4c6865 b6b36b f1cd66',72],
    [[[77,-26,22],[125,-35,32],[181,-63,56],[247,-84,73],[322,-84,77],[377,-67,65],[424,-44,50],[477,-7,37],[500,12,24]],'3b4948 74683c c09544 f0c36b ffeabb 9d4832 fc9142 ffe080',80],
    [[[83,-24,22],[133,-31,27],[198,-43,44],[269,-57,54],[330,-60,56],[397,-48,47],[451,-31,37],[489,-14,19],[500,-4,5]],'244044 48654e 89a567 c6d5a9 f5f5d9 405d54 a59956 f1ce72',65],
    [[[73,-22,25],[124,-28,30],[178,-50,49],[255,-64,63],[330,-72,66],[383,-62,59],[427,-44,45],[468,-28,30],[500,-16,0]],'173939 376444 88a64b cad27d f7efc2 2b5146 98ab55 edae46',65],
    [[[71,-27,23],[123,-39,32],[179,-64,59],[237,-76,76],[311,-81,75],[376,-65,68],[416,-50,53],[464,-27,26],[500,-21,-7]],'223739 546037 a6904a ddb960 fbe7b4 364737 c49943 fbd969',64],
    [[[82,-17,18],[136,-24,28],[216,-38,43],[278,-47,58],[340,-46,57],[402,-36,50],[458,-29,28],[488,-43,0],[500,-38,-26]],'1c4259 357889 87bfbe d7eae0 fff8ec 455978 e07f55 f1d754',73],
    [[[61,-27,24],[121,-35,33],[199,-39,38],[288,-48,48],[357,-45,46],[408,-39,41],[473,-24,25],[497,-12,11],[500,-2,1]],'172932 2c4547 596553 9c9a72 d2cc9e 193943 6c724f e88946',48],
    [[[77,-25,22],[124,-37,36],[187,-64,55],[255,-86,77],[321,-88,81],[385,-65,70],[435,-38,52],[476,-7,38],[500,10,22]],'9b3921 db631c f49416 ffc83a fff6a5 c64a14 ffa812 fffe96',85]
  ].map(([p,c,h])=>({p,c:c.split(' ').map(x=>'#'+x),h}));
  // 新图鉴共用骨架、各自的轮廓、鳍形和纹理。与原有 8 个模型共用 500 单位长度。
  function tint(hex,to,t){
    return '#'+[1,3,5].map(i=>Math.round(parseInt(hex.slice(i,i+2),16)*(1-t)+parseInt(to.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('')
  }
  for(let id=8;id<species.length;id++){
    const sp=species[id],{form:k,color,fin,depth:h}=sp;
    const is=(...names)=>names.includes(k);
    const long=is('eel','lung','ribbon','bichir','snake'),round=is('disc','puff','trigger','flat','beak','wrasse');
    const nose=({gar:123,paddle:133,saw:145,bill:109,sail:100,pike:56,nose:51})[k]||0;
    const start=is('eel','ribbon')?13:long?65:k==='ray'?145:round?97:80,stop=500-nose;
    const ys=k==='puff'?[.12,.26,.73,.98,1,.98,.82,.51,.13]:
     is('beak','wrasse')?[.22,.43,.68,.88,.98,1,.94,.55,.16]:
     is('flat','disc')?[.18,.31,.67,.94,1,.87,.57,.31,.08]:
     is('eel','ribbon','lung')?[.09,.49,.8,.96,1,.97,.84,.53,.1]:
     k==='ray'?[.04,.22,.53,.84,1,.84,.62,.38,.1]:
     long?[.44,.72,.84,.93,1,.98,.88,.48,.12]:
     round?[.22,.33,.7,.95,1,.92,.68,.39,.08]:
     is('tuna','shark','swift','sail','bill')?[.18,.25,.54,.84,1,.9,.65,.31,.04]:
     [.29,.36,.66,.87,1,.91,.76,.4,.12];
    const p=[0,.115,.27,.415,.58,.74,.86,.95,1].map((u,j)=>{
      let a=ys[j]*h,offset=(k==='dorado'||k==='wrasse')&&j>4&&j<8?-h*.28:k==='dragon'?-(u**3)*h*.57:0;
      return [start+(stop-start)*u,offset-a,offset+a*.91]
    });
    const dark=tint(color,'#041728',.64),shade=tint(color,'#071626',.33),pale=tint(color,'#fffadf',.55),white=tint(color,'#fffdee',.87);
    models[id]={p,stop,h,k,long,round,sp,c:[dark,shade,color,pale,white,fin,tint(fin,'#ffeeb5',.43)]}
  }
  function wildFish(ctx,id,length,t,shadow,form){
    const {p,stop,h,k,long,round,sp,c}=models[id],{px,py,bend,phase}=form;
    const [dark,shade,mid,pale,white,fin,lit]=c,detail=length>132;
    const is=(...names)=>names.includes(k),start=p[0][0],span=stop-start;
    const xx=u=>start+u*span,up=x=>interp(p,x,1),lo=x=>interp(p,x,2);
    const pos=(x,y)=>[px(x),py(x,y)+bend(x)];
    function pg(col,...a){
      for(let j=0;j<a.length;j+=2){const [x,y]=pos(a[j],a[j+1]);a[j]=x;a[j+1]=y}
      poly(ctx,shadow?ink:col,...a)
    }
    function dot(col,x,y,r){
      const [X,Y]=pos(x,y);ctx.beginPath();ctx.arc(X,Y,r,0,PI*2);ctx.fillStyle=col;ctx.fill()
    }
    const wing=is('ray','saw'),shark=is('whale','shark','saw');
    const wide=is('tuna','swift','sail','bill','dorado');
    const th=long?h*.98:wide?96:round?61:shark?84:72;
    const flap=sin(phase)*9;
    if(k==='ray'){
      pg(dark,0,flap*3,209,-13,225,11,75,flap*1.4);
      pg(shade,175,0,140,-133,369,-60,399,2,334,61,152,133);
      pg(mid,175,0,140,-133,253,-51,243,67,152,133);
    }else if(is('snake','lung','bichir','beak','disc','puff')){
      pg(dark,start+16,0,26,-th,7,-th*.74,2,flap,11,th*.79,29,th);
      for(let j=-3;j<3;j++)pg(j%2?lit:fin,start+8,0,11+j*j*2,th*j*.29,11+(j+1)**2*2,th*(j+1)*.29)
    }else if(!is('eel','ribbon')){
      const v=shark?34:wide?59:round||long?10:34;
      pg(dark,start+26,0,start-7,-th*.46,2,-th*(shark?1.4:1),v,flap,6,th,start-2,th*.48);
      pg(fin,start+13,0,11,-th*.86,v+2,flap,13,th*.84);
      pg(lit,start+6,2,v+4,flap+4,14,th*.8);
      if(!wide&&!shark)pg(lit,start+4,-4,v+3,flap-4,16,-th*.74)
    }
    if(!wing&&!is('eel','puff')){
      const x=xx(.57),d=up(x),height=shark?67:k==='sail'?81:round?31:28;
      if(shark||wide){
        pg(dark,x-82,d+18,x-43,d-height,x+10,d+4,x+48,d+20);
        pg(fin,x-72,d+14,x-42,d-height+9,x-17,d+4);
        if(k==='tuna')for(let j=0;j<5;j++){let a=xx(.09+j*.05);pg(fin,a-8,up(a)-10,a+15,up(a),a-3,up(a)+7)}
      }
      if(is('pike','gar','trout','cat','carp','deep','cod')){
        const u=is('pike','gar')?.22:.48,b=xx(u),y=up(b);
        pg(shade,b-66,up(b-66)+5,b-27,y-41,b+49,up(b+49)+10);
        pg(fin,b-55,up(b-55)+4,b-28,y-37,b+38,up(b+38)+3);
        pg(lit,b-42,up(b-42),b-28,y-37,b-11,up(b-11));
        if(is('cod','trout','cat'))pg(fin,xx(.09),up(xx(.09)),xx(.12),up(xx(.12))-16,xx(.23),up(xx(.23))+3)
      }else if(!shark&&(!wide||is('sail','dorado'))){
        const n=is('lion','bichir','bass','ribbon','disc')?12:6;
        for(let i=0;i<n;i++){
          let u=.08+.65*i/n,a=xx(u),b=xx(u+.66/n),z=up(a)-(k==='lion'?60+28*sin(i*.86):k==='bichir'?18:height*(.4+.61*sin(i*2.8/n)));
          pg(fin,a-3,up(a)+7,a-19,z,b-8,k==='bichir'?up(b):z+6,b+5,up(b)+8);
          pg(lit,a,up(a)+4,a-19,z,b,up(b)+4)
        }
      }
      pg(fin,x-86,lo(x)-12,x-116,lo(x)+21,x-62,lo(x)+18,x-19,lo(x)-4)
    }
    if(stop<500){
      const y=k==='nose'?58:0,w=k==='paddle'?16:8;
      pg(shade,stop-19,-15,493,y-w,500,y,494,y+w,stop-18,14);
      pg(pale,stop,-4,498,y,494,y+w,stop,8);
      if(k==='saw')for(let j=stop+8;j<490;j+=14)for(let d of [-1,1])pg(white,j,7*d,j+5,17*d,j+7,6*d)
    }
    for(let i=1;i<p.length;i++){
      const [a,b,e]=p[i-1],[x,y,z]=p[i],m=(e+b)*.5,v=(y+z)*.5;
      if(shadow){pg(ink,a,b,x,y,x,z,a,e);continue}
      pg(mid,a,b,x,y,x,z,a,e);
      pg(dark,a,b,x,y,x,y*.76,a,b*.76);
      pg(shade,a,b*.8,x,y*.79,a,m);
      pg(pale,a,m+e*.25,x,v+z*.15,x,z,a,e);
      pg(sp.pattern==='red'||sp.pattern==='fire'&&i<=4?fin:white,a,e*.62,x,z*.53,x,z,a,e);
      pg('#ffffff26',a,m,x,y*.68,x,v)
    }
    if(shadow)return;
    const pat=sp.pattern;
    if(k==='puff'){
      for(let j=0;j<12;j++){
        const x=xx(.24+j*.052),y=lo(x);
        pg(white,x-7,y-5,x-3,y+7,x+4,y-5);
        dot(dark,x,up(x)*.26,3+2*sin(j))
      }
    }
    if(is('eel','ribbon','lung','bichir')){
      for(let m=1;m<p.length-1;m++){
        const [x,y,z]=p[m],[u,v,w]=p[m+1];
        pg(lit,x,z-4,u,w-3,u,w+5,x,z+6)
      }
    }
    if(k==='whale')for(let j=0;j<7;j++){
      const x=xx(.21+j*.08);pg('#bbdcef7d',x,up(x)+5,x+2,lo(x)*.2,x+8,up(x)+8)
    }
    if(detail&&!is('eel','ribbon','shark','whale','ray','cat','flat')){
      for(let j=0;j<4;j++)for(let x=xx(.16)+j%2*7;x<xx(.74);x+=15){
        let y=up(x)*.46+(lo(x)-up(x))*.116*j;
        pg(j%2?'#fffde53d':'#152e4533',x-6,y,x,y-4,x+6,y,x,y+3)
      }
    }
    if(['band','clown','bars','mask','coral'].includes(pat)){
      const n=pat==='clown'||pat==='mask'?3:pat==='coral'?8:6;
      for(let j=0;j<n;j++){
        let x=xx(.15+j*.64/(n-1)),w=span*(pat==='clown'?.043:.022),y=up(x),z=lo(x);
        const fill=pat==='clown'?white:pat==='band'?pale:pat==='coral'?fin:dark+'bc';
        pg(pat==='clown'?dark:fill,x-w-3,y+2,x+w+3,y+3,x+w+12,0,x+w+3,z*.83,x-w-3,z*.79,x-w+5,0);
        pg(fill,x-w,y+4,x+w,y+4,x+w+9,0,x+w,z*.81,x-w,z*.76,x-w+8,0)
      }
    }
    if(['spot','dot','marble','rose','fire'].includes(pat)||k==='trout'){
      for(let j=0;j<(detail?43:17);j++){
        const x=xx(.13+(j*.38197%1)*.64),y=up(x)*.73+(lo(x)-up(x))*(.09+.54*(j*.731%1));
        const r=min(h*.13,pat==='marble'?10:detail?4:6);
        dot(pat==='dot'?white:pat==='fire'?fin:dark,x,y,r*(.64+.42*cos(j*7)));
        if(pat==='marble')dot(mid,x,y,r*.4)
      }
    }
    if(['stripe','gold','rainbow','rose','lines'].includes(pat)){
      const n=pat==='lines'||pat==='rainbow'?3:1;
      for(let j=0;j<n;j++){
        const col=pat==='rainbow'?['#f66a45','#ffdb23','#37deda'][j]:pat==='gold'?'#ffd343':pat==='rose'?'#fa829a':k==='cat'?white:dark;
        const y=h*(j-1)*.19;
        pg(col+'ce',start,0,xx(.5),y,xx(.78),y+h*.11,xx(.48),y+h*(n===1?.23:.09))
      }
    }
    if(pat==='eye'||pat==='ear'||sp.name==='孔雀鲈'){
      const x=xx(pat==='ear'?.74:.16);dot(lit,x,-h*.08,14);dot(dark,x,-h*.08,10)
    }
    if(k==='ray')for(let d of [-1,1])pg(mid,384,d*22,480,d*74,445,d*28,403,0);
    const gx=xx(.755),gy=lo(gx)*.28,drift=cos(phase)*6;
    if(k!=='ray')pg(shade,gx,up(gx)*.81,gx-19,gy,gx+10,lo(gx)*.77,gx-10,gy);
    if(!wing&&(!long||k==='snake')){
      const ext=shark?89:k==='lion'?98:39;
      pg(dark,gx,gy-6,gx-46,gy+drift,gx-98,gy+ext+drift,gx-28,gy+25);
      pg(fin,gx-3,gy-3,gx-48,gy+5+drift,gx-91,gy+ext-5+drift);
      pg(lit,gx,gy,gx-88,gy+ext-6+drift,gx-62,gy+ext*.79+drift);
      if(shark)for(let j=0;j<4;j++)pg(dark,gx+5+j*8,-19,gx+1+j*8,13,gx+9+j*8,-4)
    }
    if(k==='lion')for(let j=0;j<6;j++){
      pg(j%2?lit:fin,gx,gy,gx-159+j*18,gy+38+j*16,gx-137+j*17,gy+45+j*14)
    }
    if(k==='cod')pg(pale,stop-27,11,stop-41,44,stop-20,16);
    if(is('bill','sail'))pg(dark,stop-4,-6,500,0,stop-7,3);
    if(k==='cat')for(let d of [1,2,3]){
      pg(pale,stop-10,6,stop-17,18*d,stop-53*d,38+d*15+flap,stop-22,18*d,stop-12,3)
    }
    const ex=xx(k==='flat'?.85:.875),ey=up(ex)*.5,r=min(14,h*.2,span*.038);
    function eye(x,y){dot(dark,x,y,r+3);dot('#ffda78',x,y,r);dot('#0e2430',x+1,y,r*.7);dot('#fff',x+r*.34,y-r*.3,r*.22)}
    eye(ex,ey);if(k==='flat')eye(ex-39,ey-5);
    if(k==='beak')pg('#ffd070',stop-27,-26,stop,0,stop-18,15);
    const lip=p[p.length-1][1]+h*.09;
    if(!is('saw','ray','nose','gar','paddle','bill','sail','pike')){
      pg(dark,stop-2,lip,stop-5,lip+6,stop-(shark?50:31),lip+7);
      if(shark||[32,35].includes(sp.no)){
        for(let j=0;j<4;j++)pg(white,stop-9-j*6,lip+3,stop-12-j*6,lip+9,stop-15-j*6,lip+4)
      }
    }
  }

  const ink='#09222c';
  function interp(points,x,k){
    let i=1;
    while(i<points.length-1&&points[i][0]<x)i++;
    let a=points[i-1],b=points[i],u=max(0,min(1,(x-a[0])/(b[0]-a[0])));
    return a[k]+(b[k]-a[k])*u;
  }
  function poly(ctx,col,...a){
    ctx.beginPath();ctx.moveTo(a[0],a[1]);
    for(let i=2;i<a.length;i+=2)ctx.lineTo(a[i],a[i+1]);
    ctx.closePath();ctx.fillStyle=col;ctx.fill();
  }
  // Convert every landmark (body, fin roots, gills, markings, eyes and grip)
  // to the same life-stage profile. Keep the tail fork and mouth distinct.
  const shapes=[
    {shoulders:-.20, belly:-.24, tail:-.06, eye:1.03, tempo:1.23, bend:1.06, grip:[178,361]},
    {shoulders:0, belly:0, tail:0, eye:1, tempo:1, bend:1, grip:[186,360]},
    {shoulders:.125, belly:.182, tail:.08, eye:.91, tempo:.82, bend:.84, grip:[187,352]}
  ];
  // 体态支持 0–2 的连续值：在 瘦(0)–标准(1)–宽厚(2) 三套模板之间线性插值，随重量平滑过渡。
  function shapeAt(b){
    const u=max(0,min(2,isFinite(b)?b:1)),i=min(1,Math.floor(u)),k=u-i,a=shapes[i],c=shapes[i+1];
    return {shoulders:a.shoulders+(c.shoulders-a.shoulders)*k,belly:a.belly+(c.belly-a.belly)*k,tail:a.tail+(c.tail-a.tail)*k,eye:a.eye+(c.eye-a.eye)*k,tempo:a.tempo+(c.tempo-a.tempo)*k,bend:a.bend+(c.bend-a.bend)*k,grip:[a.grip[0]+(c.grip[0]-a.grip[0])*k,a.grip[1]+(c.grip[1]-a.grip[1])*k]};
  }
  function pose(id,t,body,leap){
    const def=shapeAt(body),broad=max(0,min(1,(isFinite(body)?body:1)-1));
    const phase=t*5.65*def.tempo+id*.87;
    const wave=(sin(phase)*(.6+.3*cos(phase*.4))+leap*.85)*def.bend;
    const flex=(sin(phase+.93)+leap*.42)*def.bend;
    const bend=x=>x>=280?0:(x<100?(100-x)*.17*flex:0)+(280-x)*(280-x)*.00036*wave;
    // Broad-shouldered adult fish keep a long tail; the eye remains inside
    // the frame even when the tip of the snout and tail are outside.
    function px(x){
      if(broad<=0)return x;
      if(x<145)return x+.15*broad*x*(1-x/145);
      if(x<441)return x-19*broad*(x-145)/296;
      return x-19*broad*(500-x)/59;
    }
    function py(x,y){
      if(body===1)return y;
      let axis=y<0?269:302;
      // The back rises most at the shoulder, the belly behind the pectoral fin.
      let d=(x-axis)/(x<axis?206:192),full=max(0,1-d*d);
      let depth=def.tail*(1-full)+(y<0?def.shoulders:def.belly)*full;
      return y*(1+depth);
    }
    return {def,phase,wave,bend,px,py};
  }
  function fish(ctx,id,length,t,shadow,leap,form){
    if(id>=8)return wildFish(ctx,id,length,t,shadow,form);
    const {p,c,h}=models[id]||models[0];
    const [back,dark,mid,light,bone,fin,sun,iris]=c;
    const carp=id===1||id===7, pred=id===3||id===4||id===6||id===5;
    const small=length<128, detailed=length>175;
    const {def,phase,wave,bend,px,py}=form;
    const top=x=>interp(p,x,1), bot=x=>interp(p,x,2);
    const trim=x=>x<140&&!shadow?px(x)+(140-x)*.034*abs(wave):px(x);
    function pg(col,...a){
      if(shadow)col=ink;
      for(let i=0;i<a.length;i+=2){a[i+1]=py(a[i],a[i+1])+bend(a[i]);a[i]=trim(a[i])}
      poly(ctx,col,...a);
    }
    function circle(color,x,y,r){
      ctx.beginPath();ctx.arc(px(x),py(x,y),r,0,2*PI);ctx.fillStyle=color;ctx.fill();
    }
    function fan(x,y,border,shade=fin,shine=sun){
      pg(shade,x,y,...border);
      if(shadow)return;
      for(let i=2;i<border.length;i+=2){
        let a=border[i-2],b=border[i-1],f=border[i],g=border[i+1];
        if(i%4===2)pg(shine,x,y,a,b,f,g);
        if(!small)pg('#ffffff38',x,y,a,b,a+(f-a)*.18,b+(g-b)*.18);
      }
    }
    const r=sin(phase-.6)*3;
    if(id===6){
      fan(84,0,[78,-25,39,-h,15,-h*.9,0,-20,0,21,17,h*.9,40,h,83,20]);
    }else if(id===7){
      fan(97,0,[86,-20,59,-50,20,-91,0,-103,10,-68,33,-29,16,-25,48,0,21,28,37,25,11,67,0,100,27,85,59,54,89,23]);
    }else if(id===3||id===4){
      fan(97,0,[84,-20,49,-h*.78,13,-h,0,-h*.78,9,-h*.29,12,1,8,h*.34,1,h*.85,13,h,50,h*.78,82,20]);
    }else {
      const split=id===5?67:id===0?42:53;
      fan(98,0,[86,-20,48,-h*.76,17,-h*.98,0,-h+2,9,-h*.72,split*.57,-h*.37,split,0,split*.58,h*.34,10,h*.71,0,h,23,h*.96,54,h*.64,90,18]);
    }
    // Dorsal fins, including the comb of hard spines on bass and mandarin fish.
    if(id===3||id===4){
      fan(196,-37,[108,-42,118,-67,142,-88,183,-96,209,-85,227,-70,230,-46]);
      let teeth=[204,top(204)+11],n=id===3?9:12;
      for(let i=0;i<=n;i++){
        const x=217+i*(131/n),y=top(x)-12-(id===4?36:29)*sin(i/n*2.96);
        teeth.push(x-11,y,x-2,y+15);
      }
      teeth.push(354,-45);
      fan(285,-44,teeth);
    }else if(id===6){
      fan(216,-29,[80,-25,92,-43,130,-50,165,-51,224,-58,270,-64,322,-66,350,-55,360,-33]);
    }else if(carp){
      if(id===7)fan(264,-66,[140,-35,130,-71,181,-79,204,-96,232,-123,244,-105,275,-139,303,-77]);
      else fan(264,-66,[140,-35,153,-63,183,-73,226,-89,254,-106,284,-131,303,-77]);
    }else{
      const x=id===0?287:id===2?259:236, y=top(x);
      fan(x-18,y+15,[x-104,top(x-104)+6,x-127,y-12,x-99,y-13,x-69,y-18,x-50,y-32,x-21,y-44,x,y+8]);
    }
    let a=id===5?188:177,b=bot(a);
    if(id===6)fan(190,22,[88,28,99,46,142,55,178,58,216,59,251,54,275,36]);
    else fan(a,b-13,[a-57,b-19,a-83,b+22+r,a-56,b+19+r,a-32,b+22+r,a-14,b+25+r,a+14,b-7]);
    a=id===3?330:id===6?359:278;b=bot(a);
    fan(a,b-18,[a-3,b+8,a-24,b+24-r,a-48,b+32-r,a-74,b+31-r,a-52,b+3,a-49,b-19]);
    const outline=[];
    for(const q of p)outline.push(q[0],q[1]);
    for(let i=p.length-1;i>=0;i--)outline.push(p[i][0],p[i][2]);
    let gape=1+2*sin(phase*.8)+2*abs(leap);
    pg(mid,...outline);
    const mouth=p[p.length-1][1]+(carp?4:2);
    if(pred&&shadow)pg(bone,412,6,458,0,500,mouth+gape+1,498,mouth+10+gape,472,bot(472)+1,437,bot(437)-4);
    if(shadow){
      if(carp)pg(ink,476,26,467,48,453,53,464,46,471,25);
      return;
    }
    ctx.save();ctx.clip();
    let g=ctx.createLinearGradient(0,py(p[4][0],p[4][1]),0,py(p[4][0],p[4][2]));
    [back,dark,mid,light,bone].forEach((v,i)=>g.addColorStop([0,.23,.49,.72,1][i],v));
    pg(g,...outline);
    for(let i=1;i<p.length;i++){
      let [x,y,z]=p[i-1],[u,v,w]=p[i];
      let dx=u-x;
      pg(i%2?'#ffffff1c':'#1026321a',x,y,u,v,u-dx*.64,v*.31);
      pg('#152e3717',x,y,u-dx*.64,v*.31,x,z*.46);
      pg('#ffffff2b',x,z,u,w,u-dx*.58,w*.46);
      pg(i%2?'#18333712':'#ffffff17',u,v,u,w,u-dx*.58,w*.46);
      pg('#ffffff29',x,y+4,u,v+4,x+dx*.77,v+12);
    }
    let neck=id===6?347:pred?352:384;
    if(id===3){
      for(let i=0;i<14;i++){
        const x=83+i*20, y=sin(i*2)*5-6;
        pg('#1a4228c9',x,y-5,x+11,y-11,x+24,y-6,x+24,y+9,x+15,y+6,x+7,y+11,x-1,y+7);
        pg('#233d2a99',x+4,y-16,x+13,y-18,x+9,y-10,x-1,y-12);
      }
      pg('#ffffff55',93,16,354,11,330,21,201,21);
    }else if(id===6||id===4){
      for(let i=0;i<9;i++){
        const x=100+i*31, y=top(x), z=bot(x);
        if(id===4&&i%2===1)pg('#262e2cc7',x-15,y,x+8,y-8,x+5,y*.46,x+22,4,x+17,z*.55,x+10,z*.53,x+6,7,x-4,-12);
        if(id===6)pg('#162630cd',x-10,-7,x,+4,x+13,-3,x+25,9,x+19,z*.66,x+6,13,x-13,12);
        for(let j=0;j<5;j++){
          let xx=x+sin(i*29+j*6.7)*14,yy=y*.8+j*(z-y)*.173+cos(i+j*2)*8;
          let rr=3+(1+sin(i*1.2+j*3))*2.6;
          pg('#12232bc9',xx-rr,yy-2,xx,yy-rr,xx+rr*1.2,yy-2,xx+rr,yy+rr,xx-rr*.45,yy+rr*.83);
        }
      }
    }else if(id===5){
      pg('#edf6ffae',82,-1,402,-11,384,-3,100,4);
      pg('#287993aa',109,-7,381,-23,352,-16);
    }
    if(!small){
      const step=carp?24:id===0?21:18;
      for(let j=-4;j<5;j++)for(let x=104+(j%2)*step/2;x<neck-12;x+=step){
        const y=(j+(x-282)*(x-282)*.000022)*step*.62;
        if(y<top(x)+8||y>bot(x)-9)continue;
        const d=step*.47;
        pg((j<1?'#09223340':'#37545224'),x+d*.7,y-d*.67,x-d*.47,y-d*.44,x-d,y,x-d*.63,y+d*.5,x+d,y+d*.67,x-d*.35,y+d*.18,x-d*.61,y,x-d*.17,y-d*.34);
        if(detailed)pg((cos(x*3+j)>0.72?'#ffffe997':'#ffffff37'),x-d*.53,y,x-d*.2,y-d*.32,x+d*.64,y-d*.54,x,y+d*.15);
      }
    }
    if(carp||id===0||id===2)pg('#16384830',92,-3,235,-4,neck,-8,neck,-5,205,1);
    const ex=id===6?438:pred?429:443,ey=top(ex)*.58;
    let y=top(neck),z=bot(neck);
    pg(back,neck+16,y,neck-9,-9,neck-6,19,neck+8,z,451,bot(451),500,mouth,493,-50,429,-79);
    pg(mid,neck+19,y,neck-4,-6,neck-1,20,neck+11,z,455,bot(455),500,mouth,491,-36,429,-72);
    pg(dark,neck+18,y,415,ey-9,499,mouth-6,501,-61,389,-90);
    pg(light,neck-4,-4,neck+15,22,ex-7,ey+8,464,mouth,500,mouth+6,450,bot(450),neck+8,z);
    pg(bone,neck+1,20,neck+26,z*.65,470,bot(470)-7,467,bot(467)+4,neck+8,z);
    pg('#fffcea65',neck-3,-2,neck+30,ey-7,neck+15,22);
    pg('#284c553f',neck+15,22,ex-7,ey+8,ex+1,11,neck+25,z*.65);
    if(id===4||id===6)pg('#16242cbc',neck,18,ex,ey-3,ex+10,ey+1,neck+15,28);
    if(pred)pg('#242c2e',ex-5,13,ex+7,8,508,mouth-5,495,mouth+6,ex+8,13);
    else pg('#493929',468,mouth-6,493,mouth-3,504,mouth,501,mouth+5,485,mouth+2);
    ctx.restore();
    if(carp){
      pg(sun,473,24,467,43,459,50,446,51,459,47,462,42,468,26);
      pg(fin,493,mouth+5,494,34,486,46,488,35,488,mouth+6);
    }
    if(pred){
      pg(bone,ex+3,14,481,mouth+11,502,mouth+2+gape,498,mouth+11+gape,472,bot(472)+2);
      pg(light,ex+3,14,469,bot(469)+4,490,mouth+14+gape,477,mouth+13);
    }
    const er=(id===6?9:id===5?12:13)*def.eye;
    circle(back,ex,ey,er+2.2);circle(iris,ex,ey,er);circle('#172629',ex+1,ey-1,er*.716);
    circle('#fff',ex+er*.31,ey-er*.35,er*.235);
    if(!small)circle('#fff',ex-er*.27,ey+er*.3,er*.105);
    circle(dark,ex+(500-ex)*.65,top(ex+(500-ex)*.65)+7,2);
    const q=neck+1,v=bot(q)*.24,gill=cos(phase*.83)*6;
    pg('#163d4147',q,v+5,q-83,v+39+gill,q-58,v+14,q-14,v-1);
    fan(q,v,[q-10,v-8,q-39,v-6+gill,q-63,v+2+gill,q-82,v+14+gill,q-90,v+29+gill,q-65,v+29+gill,q-36,v+26+gill,q-9,v+11]);
    pg('#fff4b35e',q,v-4,q-40,v-3+gill,q-71,v+11+gill,q-13,v+1);
    if(detailed){
      for(let i=0;i<3;i++){
        let x=173+i*63,y=top(x)*.57, k=max(0,sin(t*3+i*2.12))**8*5;
        if(k>.4)pg('#fffef4ea',x-k*1.4,y,x-k*.25,y-k*.22,x,y-k*1.8,x+k*.25,y-k*.22,x+k*1.4,y,x+k*.2,y+k*.23,x,y+k*1.8,x-k*.23,y+k*.2);
      }
    }
  }
  window.drawFish=function(ctx,id,x,y,length,t=0,flip=false,shadow=false,body=1){
    ctx.save();ctx.translate(x,y);ctx.scale((flip?-1:1)*length/500,length/500);ctx.translate(-250,0);
    fish(ctx,id,length,t,shadow,0,pose(id,t,shadow?1:body,0));ctx.restore();
  };
  // 固定托鱼手势：手指藏在鱼腹后，掌心和袖口共用静止的锚点。
  function cradle(ctx,side,x,y,unit,slope){
    const roll=side*.035;
    ctx.save();ctx.translate(x,y);ctx.scale(side*unit,unit);
    ctx.transform(1,0,-.23,1,0,0);
    const pg=(...a)=>poly(ctx,...a);
    const rim='#93462e',warm='#d57946',skin='#ed985b',sun='#ffb776',lit='#ffd79d';
    // Keep the forearm below the wrist; it doesn't rotate with the tail.
    ctx.save();ctx.translate(-16,64);ctx.rotate(.36+roll);
    pg('#102f3b',-30,4,29,4,36,55,53,169,88,490,-91,490,-42,92);
    pg('#225864',-27,15,26,12,25,66,47,193,54,490,-72,490,-37,83);
    pg('#377674',-26,19,16,38,-14,73,-38,92);
    pg('#4b8c83',-31,18,-9,32,-32,58);
    pg('#183f4c',-35,93,25,55,47,194,6,110);
    pg('#2c696c',-36,108,5,127,25,256,-53,192);
    pg('#143745',-27,35,29,29,31,49,-12,68,8,46);
    ctx.restore();
    // 手指弯在鱼身后，仅绘制托住鱼腹的指根、虎口、拇指和掌缘。
    const mx=-43,my=28,ix=-49,iy=7,tipX=-42,tipY=-11,webX=-35,webY=14;
    ctx.beginPath();
    ctx.moveTo(-34,-8);ctx.lineTo(-34,6);ctx.quadraticCurveTo(-35,webY,webX,webY);
    ctx.quadraticCurveTo(mx+5,my-5,ix+8,iy-1);
    ctx.lineTo(tipX+8,tipY+10);ctx.lineTo(tipX+7,tipY+5);
    ctx.quadraticCurveTo(tipX+5,tipY-2,tipX-2,tipY-1);
    ctx.quadraticCurveTo(tipX-9,tipY,tipX-8,tipY+8);
    ctx.lineTo(ix-8.5,iy+2);
    ctx.lineTo(mx-10,my+5);ctx.lineTo(-43,44);
    ctx.lineTo(-38,53);ctx.lineTo(-38,62);ctx.lineTo(1,75);
    ctx.lineTo(7,54);ctx.lineTo(19,42);ctx.lineTo(31,25);
    ctx.lineTo(34,12);ctx.lineTo(33,0);
    ctx.lineJoin='round';ctx.lineWidth=4;ctx.strokeStyle=rim;ctx.stroke();

    ctx.lineTo(26,-3);ctx.lineTo(19,0);ctx.lineTo(12,-9);
    ctx.lineTo(2,-7);ctx.lineTo(-6,-13);ctx.lineTo(-18,-8);
    ctx.lineTo(-26,-11);ctx.closePath();ctx.fillStyle=skin;ctx.fill();
    ctx.save();ctx.clip();
    // 小鱼际、腕部和掌心凹面。
    pg('#d77946',-38,51,-20,53,-1,48,19,37,31,23,19,42,7,54,1,75,-38,62);
    pg(sun,-35,44,-9,46,9,41,3,54,-14,62,-34,56);
    pg(skin,-28,53,-11,55,3,50,-1,64);
    pg('#f8a966',-14,31,-5,15,25,6,33,3,29,23,15,37,-3,46);
    pg('#ffc182',-12,38,6,26,32,10,26,25,6,40,-6,43);
    pg(lit,9,30,26,19,17,30,3,38);
    ctx.restore();
    // 指根从关节过渡到掌垫，指缝随掌弓错开。
    pg(sun,-34,-8,-29,-9,-22,-9,-18,-6,-22,5,-33,9);
    pg(sun,-17,-8,-10,-10.5,-1,-10,1,-6,-7,3,-22,6);
    pg(sun,2,-6,9,-7.5,17,-6,19,0,12,5,-5,6);
    pg('#ffbd77',19,0,25,-3,32,0,33,3,18,7,9,7);
    pg('#c47045',-18,-10,-15,-7,-17,-3);
    pg('#c47045',1,-9,4,-6,1,-2);
    pg('#c47045',18,-4,21,0,18,3);
    pg('#d47643',-9,10,4,7,19,8,33,4,21,10,7,9);
    pg('#ffbd76',-23,10,6,11,12,13,-3,20);
    pg('#ca6b3e',-30,9,-18,11,-4,19,14,24,-3,21,-19,13);
    // 虎口的投影停在掌内，拇指球从掌根抬起，内侧不画一圈硬边。
    pg('#c46a44',webX+2,webY,-33,10,-25,13,-17,20,-12,30,-13,40,-18,46,-14,39,-14,31,-20,21,-28,15);
    pg('#ee9758',mx-10,my+5,mx+3,my-8,webX,webY,-30,14,-20,23,-15,35,-21,47,-31,52,-43,43);
    pg('#ffb471',mx-6,my+3,mx+4,my-6,-32,19,-22,25,-16,34,-18,42,-25,47,-32,47,-43,38);
    pg('#ffc47c',mx+2,my-3,-33,21,-24,25,-18,34,-27,31,-39,29);
    pg('#df844d',mx-10,my+5,mx-5,my+4,-34,46,-26,49,-19,45,-25,51,-32,53,-42,44);
    // 拇指两节与指腹。用外侧阴面塑造圆度，内侧留出虎口。
    pg(warm,tipX-8,tipY+7,ix-8.5,iy+2,mx-10,my+5,mx-6,my+6,ix-4,iy+3,tipX-5,tipY+5);
    pg(sun,ix-4,iy+4,ix+5,iy+3,mx+6,my-6,mx+4,my+1,mx-6,my+5);
    pg('#ffbd7c',tipX-7,tipY+6,tipX-4,tipY+1,tipX+4,tipY,tipX+7,tipY+5,ix+7,iy-2,ix-4,iy+2);
    pg(lit,tipX-5,tipY+4,tipX,tipY,tipX+4,tipY+1,tipX+5,tipY+5,tipX-2,tipY+4,tipX-5,tipY+10);
    pg('#bc6037',ix-6,iy+4,ix,iy+1,ix+6,iy+2,ix,iy+2.5);
    pg('#cd7444',mx-6,my+4,mx-2,my-1,mx+3,my-3,mx,my-1);
    pg('#ad5734',-33,-6,-20,-7,-8,-10,10,-7,31,0,14,4+9*slope,-4,6,-20,3-8*slope);
    ctx.save();ctx.translate(-16,64);ctx.rotate(.36+roll);
    pg('#0d2934',-30,0,-25,-6,23,-6,29,-1,32,28,24,34,-25,34,-32,29);
    pg('#22575a',-29,1,23,-3,26,26,-22,30,-30,26);
    pg('#3a766d',-27,1,-12,0,-11,29,-26,26);
    for(let j=-25;j<26;j+=5)pg('#09273966',j,3,j+1.6,3,j+2,21,j,21);
    pg('#c77a32',-31,19,30,17,31,23,-31,25);
    pg('#ffd277',-31,19,14,18,14,22,-31,23);
    ctx.restore();
    ctx.restore();
  }
  window.drawTrophy=function(ctx,id,cx,cy,length,t=0,body=1,width=length/(.62+.30*(isFinite(body)?body:1)),flop=0){
    const p=(models[id]||models[0]).p,def=shapeAt(body);
    const speed=def.tempo,tt=t*(1+.9*flop),thrash=sin(tt*19)*flop;
    const burst=pow(.5+.5*cos(2.72*tt*speed+.57),7);
    const leap=sin(tt*24*speed)*burst,form=pose(id,tt,body,leap);
    const {px,py}=form,z=length/500;
    const belly=x=>py(x,interp(p,x,2));
    // 掌托只用鱼种和体型计算，鱼尾摆动与挣扎不再带动双手。
    const wrist=-.042,unit=width/402;
    for(const x of def.grip){
      const side=x<250?1:-1,dx=(px(x)-250)*z,dy=belly(x)*z;
      const tilt=Math.atan2(belly(x+18)-belly(x-18),px(x+18)-px(x-18));
      cradle(ctx,side,cx+dx*cos(wrist)-dy*sin(wrist),
        cy+dx*sin(wrist)+dy*cos(wrist)-unit*10,unit,
        side*max(-.42,min(.42,tilt+wrist)));
    }
    const angle=wrist+sin(t*2.45)*.016+leap*.033+thrash*.055;
    ctx.save();ctx.translate(cx,cy+leap*.011*length);ctx.rotate(angle);
    ctx.scale(z,z);ctx.translate(-250,0);
    fish(ctx,id,length,tt,false,leap,form);
    ctx.restore();
  };
})();
