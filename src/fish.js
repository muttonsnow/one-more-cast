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
    {shoulders:-.20, belly:-.24, tail:-.06, eye:1.03, tempo:1.23, bend:1.06, grip:[169,383], palm:1.20},
    {shoulders:0, belly:0, tail:0, eye:1, tempo:1, bend:1, grip:[156,394], palm:1},
    {shoulders:.125, belly:.182, tail:.08, eye:.91, tempo:.82, bend:.84, grip:[178,362], palm:.835}
  ];
  function pose(id,t,body,leap){
    const def=shapes[body]||shapes[1];
    const phase=t*5.65*def.tempo+id*.87;
    const wave=(sin(phase)*(.6+.3*cos(phase*.4))+leap*.85)*def.bend;
    const flex=(sin(phase+.93)+leap*.42)*def.bend;
    const bend=x=>x>=280?0:(x<100?(100-x)*.17*flex:0)+(280-x)*(280-x)*.00036*wave;
    // Broad-shouldered adult fish keep a long tail; the eye remains inside
    // the frame even when the tip of the snout and tail are outside.
    function px(x){
      if(body!==2)return x;
      if(x<145)return x+.15*x*(1-x/145);
      if(x<441)return x-19*(x-145)/296;
      return x-19*(500-x)/59;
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
  function hand(ctx,mirrored,x,y,angle,front,scale){
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(mirrored?-scale:scale,scale);
    const pg=(...a)=>poly(ctx,...a);
    const skin='#e49a67',light='#ffc58e',middle='#f5aa73',shade='#bc6446',dark='#994d39';
    if(!front){
      // Jacket sleeves and palm behind the fish
      pg('#173642',-620,240,-169,141,-72,29,2,54,-28,166,-290,635,-620,650);
      pg('#285765',-300,218,-156,131,-78,35,-28,81,-88,164,-212,286);
      pg('#407478',-274,212,-158,131,-78,35,-54,60,-128,145);
      pg('#193d4c',-144,151,-75,144,-126,212,-87,156);
      pg('#488685',-209,219,-129,137,-100,133);
      pg('#11313e',-102,67,-67,20,11,53,-15,109,-57,108);
      pg('#3b6c6c',-102,67,-67,20,-54,57,-62,100);
      pg('#f7b34c',-92,54,-87,47,-51,84,-14,88,-15,96,-56,95);
      const knuckle=scale>1.1?28:47;
      pg(shade,-72,31,-59,-7,-71,-20,-63,-knuckle,-50,-knuckle-2,-32,-20,15,-24,44,-3,15,42,-11,81,-48,73,-67,50);
      pg(middle,-72,31,-49,-7,-25,40,-12,79,-50,69,-66,50);
      pg(light,-72,31,-58,-5,-43,44,-68,41);
      pg(skin,-67,43,-42,47,-48,68);
      pg(dark,-59,11,39,-14,17,35,-14,50,-43,39);
    }else{
      // Fingertips cross the lower edge. Fingers have separate distal and middle phalanges.
      pg(shade,-66,7,-38,-10,37,4,17,32,-8,54,-43,42,-60,32);
      pg(skin,-63,10,22,21,-13,54,-44,40);
      pg(middle,-65,8,-43,6,-30,39,-44,42,-61,27);
      for(let i=0;i<4;i++){
        ctx.save();
        ctx.translate(-54+i*23,[4,3,6,10][i]);
        ctx.rotate([-.18,-.085,.015,.075][i]);
        let h=[27,37,32,21][i],k=[.96,1.03,1,.81][i];
        ctx.scale(k,1);
        pg(dark,-12,-h+8,-5,-h-1,6,-h-2,12,-h+7,12,14,1,30,-12,22);
        pg(middle,-12,-h+6,-6,-h,4,-h,10,-h+6,10,13,3,25,-10,21,-12,8);
        pg(light,-12,-h+6,-6,-h,3,-h,8,-h+6,5,-h+15,-10,-h+19);
        pg(skin,8,-h+7,11,-h+9,10,13,4,24,1,12);
        pg('#ffd4ab',-8,-h+6,-4,-h+2,2,-h+2,6,-h+5,5,-h+12,-6,-h+13);
        pg('#ffe2be',-8,-h+6,-4,-h+2,2,-h+2,5,-h+5,-6,-h+6);
        pg(shade,-6,-h+20,6,-h+17,1,-h+20);
        pg('#ffbe87',-11,-h+20,-3,-h+20,-6,13,-10,15);
        pg(skin,-10,17,4,13,2,26,-5,32);
        ctx.restore();
      }
    }
    ctx.restore();
  }
  window.drawTrophy=function(ctx,id,cx,cy,length,t=0,body=1){
    const p=(models[id]||models[0]).p;
    const speed=(shapes[body]||shapes[1]).tempo;
    const burst=pow(.5+.5*cos(2.72*t*speed+.57),7), leap=sin(t*24*speed)*burst;
    const form=pose(id,t,body,leap);
    const {def,px,py,bend}=form;
    const belly=x=>py(x,interp(p,x,2))+bend(x);
    ctx.save();ctx.translate(cx,cy+(sin(t*2.4)*.008+leap*.018)*length);
    ctx.rotate(-.045+sin(t*2.45)*.026+leap*.078);
    ctx.scale(length/500,length/500);ctx.translate(-250,0);
    function hands(front){
      for(let x of def.grip){
        const tilt=Math.atan2(belly(x+23)-belly(x-23),px(x+23)-px(x-23));
        hand(ctx,x>250,px(x),belly(x)+2,max(-.41,min(.41,tilt)),front,def.palm);
      }
    }
    hands(false);
    fish(ctx,id,length,t,false,leap,form);
    hands(true);
    ctx.restore();
  };
})();
