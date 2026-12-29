/* Original, resolution-independent faceted fish. All lengths use the same 500-unit model. */
(() => {
  const {sin,cos,abs,max,min,pow,PI}=Math;
  const models=[
    // station (x, back, belly), colors from dorsal to ventral, fin shadow & sun, iris, tail height
    [[[73,-21,20],[114,-28,29],[168,-60,56],[233,-85,77],[303,-92,84],[372,-78,71],[420,-56,52],[469,-25,30],[500,1,7]],'1a3f4c 417177 89ad9f c7d7b9 f7f6d9 4c6865 8e9b83 f1cd66',72],
    [[[77,-26,22],[125,-35,32],[181,-63,56],[247,-84,73],[322,-84,77],[377,-67,65],[424,-44,50],[477,-7,37],[500,12,24]],'3b4948 74683c c09544 f0c36b ffeabb 77472b c0743e ffe080',80],
    [[[83,-24,22],[133,-31,27],[198,-43,44],[269,-57,54],[330,-60,56],[397,-48,47],[451,-31,37],[489,-14,19],[500,-4,5]],'244044 48654e 89a567 c6d5a9 f5f5d9 455a52 8f946b f1ce72',65],
    [[[73,-22,25],[124,-28,30],[178,-50,49],[255,-64,63],[330,-72,66],[383,-62,59],[427,-44,45],[468,-28,30],[500,-16,0]],'173939 376444 88a64b cad27d f7efc2 3d513e 83945f edae46',65],
    [[[71,-27,23],[123,-39,32],[179,-64,59],[237,-76,76],[311,-81,75],[376,-65,68],[416,-50,53],[464,-27,26],[500,-21,-7]],'223739 546037 a6904a ddb960 fbe7b4 41413e b39662 fbd969',64],
    [[[82,-17,18],[136,-24,28],[216,-38,43],[278,-47,58],[340,-46,57],[402,-36,50],[458,-29,28],[488,-43,0],[500,-38,-26]],'1c4259 357889 87bfbe d7eae0 fff8ec 455978 889aa1 f1d754',73],
    [[[61,-27,24],[121,-35,33],[199,-39,38],[288,-48,48],[357,-45,46],[408,-39,41],[473,-24,25],[497,-12,11],[500,-2,1]],'172932 2c4547 596553 9c9a72 d2cc9e 193943 6c724f e88946',48],
    [[[77,-25,22],[124,-37,36],[187,-64,55],[255,-86,77],[321,-88,81],[385,-65,70],[435,-38,52],[476,-7,38],[500,10,22]],'9b3921 db631c f49416 ffc83a fff6a5 c64a14 ffa812 fffe96',85]
  ].map(([p,c,h])=>({p,c:c.split(' ').map(x=>'#'+x),h}));
  // 新图鉴共用骨架、各自的轮廓、鳍形和纹理。与原有 8 个模型共用 500 单位长度。
  function tint(hex,to,t){
    return '#'+[1,3,5].map(i=>Math.round(parseInt(hex.slice(i,i+2),16)*(1-t)+parseInt(to.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('')
  }
  // 体型只影响绘制。以清单编号而非存档下标索引，复用原来的连续体重变形。
  const profiles={
    fusiform:[.29,.36,.61,.85,1,.98,.83,.49,.12],
    torpedo:[.22,.36,.59,.8,.96,1,.82,.5,.12],
    perch:[.35,.42,.67,.85,1,.99,.8,.53,.19],
    blunt:[.4,.53,.71,.88,1,.98,.9,.69,.23],
    bluntLong:[.39,.6,.76,.87,.96,1,.96,.76,.23],
    rear:[.37,.55,.82,.95,1,.95,.73,.49,.13],
    disk:[.16,.36,.75,.97,1,.96,.78,.42,.08],
    slab:[.28,.47,.78,.96,1,.96,.86,.53,.12],
    diamond:[.22,.39,.68,.99,1,.88,.67,.37,.08],
    humped:[.29,.42,.67,.95,1,1.1,.99,.49,.12],
    flat:[.2,.35,.66,.94,1,.9,.68,.43,.1],
    ribbon:[.03,.27,.59,.78,.93,.99,1,.8,.13],
    lung:[.05,.32,.62,.85,.94,1,.93,.66,.21],
    eel:[.04,.42,.67,.9,1,.98,.96,.81,.25],
    tuna:[.14,.23,.51,.76,.96,1,.79,.46,.06],
    shark:[.24,.37,.63,.85,.99,1,.74,.44,.08],
    box:[.21,.38,.73,.96,1,1,.94,.68,.18]
  };
  // 轮廓，半高，尾鳍，鳍色，侧面主色。尾鳍从尾柄接向左侧。
  const skins={
    4:['torpedo',56,'fork','434d55','687980'],
    7:['bluntLong',40,'notch','b78248','667849'],
    8:['bluntLong',45,'round','756647','978462'],
    9:['torpedo',55,'notch','817975','92a68d'],
    11:['perch',71,'notch','826846','998453'],
    12:['torpedo',60,'notch','8c794b','94844b'],
    13:['bluntLong',43,'notch','9f6f42','919059'],
    14:['bluntLong',54,'round','9b724c','86764b'],
    15:['bluntLong',31,'round','ae985c','968c58'],
    16:['torpedo',46,'upper','5e7781','7894a4'],
    17:['torpedo',60,'notch','bd6130','6c774b'],
    18:['slab',100,'notch','627451','7c9555'],
    19:['slab',84,'round','827c63','869686'],
    20:['perch',73,'round','a4934e','a5ae68'],
    21:['bluntLong',46,'round','354953','425a5c'],
    22:['bluntLong',45,'round','514842','716359'],
    23:['eel',18,'none','a98049','a97a41'],
    24:['torpedo',58,'fork','c6833d','bd9951'],
    25:['blunt',72,'fork','566666','748686'],
    26:['fusiform',67,'fork','879392','adbeb7'],
    27:['perch',73,'round','495754','8a9894'],
    28:['slab',78,'notch','2655ab','3b95df'],
    29:['bluntLong',41,'round','a68f58','998d5f'],
    30:['lung',42,'none','676344','91845f'],
    31:['diamond',64,'fork','524a45','685c53'],
    32:['torpedo',63,'fork','ae5339','8b9ea3'],
    33:['blunt',64,'round','9a7155','a08067'],
    34:['slab',87,'round','716f62','98a285'],
    35:['disk',100,'notch','624844','938d86'],
    36:['bluntLong',52,'round','a84a36','567773'],
    37:['eel',31,'none','965035','424946'],
    38:['perch',77,'round','b3532c','b89a3c'],
    39:['blunt',68,'notch','ec542b','4c514a'],
    40:['rear',49,'round','c7b18e','aebebe'],
    41:['disk',139,'round','bf6441','d89c64'],
    42:['torpedo',63,'fork','d87822','e3af36'],
    43:['blunt',74,'round','666a44','8a9163'],
    44:['humped',81,'notch','917b42','c2ae64'],
    45:['perch',72,'notch','51606a','91a4ae'],
    46:['lung',56,'none','69644c','7f7758'],
    47:['shark',38,'upper','746f54','938e6b'],
    48:['diamond',78,'notch','cb6635','71bfc6'],
    49:['rear',58,'round','9a7d64','aa9b72'],
    50:['slab',90,'round','f56b12','ff7f12'],
    51:['blunt',82,'notch','399ba5','4bc1a2'],
    52:['humped',100,'round','318780','53ada2'],
    53:['blunt',81,'round','755f48','b8a674'],
    54:['perch',82,'round','efc3a0','ede0cf'],
    55:['diamond',97,'notch','465669','bc9f47'],
    56:['fusiform',76,'notch','c34936','d8836e'],
    57:['blunt',62,'upper','375b6c','4a7586'],
    58:['tuna',59,'sickle','394d59','38789c'],
    59:['tuna',47,'sickle','195394','276da5'],
    60:['humped',70,'sickle','e7bb36','44c88a'],
    61:['bluntLong',38,'fork','525c60','91acb4'],
    62:['diamond',98,'round','5a7078','e6ad46'],
    63:['disk',52,'none','425676','385675'],
    64:['shark',47,'upper','617677','939e94'],
    65:['tuna',74,'sickle','3d515f','527c9b'],
    66:['perch',65,'notch','8d7d54','a19976'],
    67:['torpedo',64,'fork','536e74','98b5b6'],
    68:['slab',109,'round','ffcd37','448ebb'],
    69:['fusiform',83,'notch','c73b39','d96262'],
    70:['perch',84,'round','997759','cfad79'],
    71:['torpedo',64,'notch','a86c51','b77e5a'],
    72:['tuna',39,'sickle','1f4987','3769a2'],
    73:['slab',90,'fork','bb6451','db9488'],
    74:['slab',88,'fork','596366','889397'],
    75:['perch',61,'notch','617477','7a979e'],
    76:['ribbon',19,'none','c9d4dc','b2c8da'],
    77:['tuna',49,'sickle','425775','6a92b7'],
    78:['flat',97,'notch','826e49','9a835b'],
    79:['perch',61,'notch','cba04a','d9b55f'],
    80:['box',86,'notch','ba5d43','72795a'],
    81:['torpedo',28,'fork','486885','749fba'],
    82:['torpedo',62,'fork','596c73','638e94'],
    83:['humped',91,'fork','aa6353','d7997a'],
    84:['blunt',62,'notch','41777e','5293a5'],
    85:['tuna',68,'sickle','334653','466e8c'],
    86:['torpedo',45,'fork','627e88','9cbfc7'],
    87:['blunt',60,'notch','393e45','585f67'],
    88:['shark',60,'upper','465769','697d8d'],
    89:['torpedo',46,'fork','737c79','90a099'],
    90:['torpedo',37,'fork','7c8b89','9ab7b6'],
    91:['flat',75,'notch','596060','707273'],
    92:['torpedo',56,'notch','db6b45','587881'],
    93:['rear',49,'round','828e8a','b8c6bf'],
    94:['blunt',67,'notch','626769','7f8785'],
    95:['bluntLong',45,'upper','495052','656760']
  };
  // 吻部控制点沿用鱼身坐标，末端与上下颌一起变形。长吻鱼不能在圆头外再贴一截矩形。
  const heads={
    // [眼横坐标，眼纵坐标，眼半径，口裂折线，顶线和腹线的后续断面]
    7:[399,-14,8,[389,9,425,6,459,1,488,-4,499,-7],[[385,-32,28],[410,-26,25],[438,-15,20],[473,-12,12],[488,-13,8],[499,-9,-3]]],
    13:[395,-15,8,[382,11,424,6,460,2,490,-6,499,-7],[[382,-35,32],[407,-28,27],[450,-16,18],[479,-13,10],[491,-15,6],[499,-10,-5]]],
    15:[355,-11,6,[347,7,389,3,486,-2,494,-2],[[344,-23,19],[365,-17,16],[392,-9,9],[459,-7,5],[488,-7,2],[494,-8,0],[499,-6,-4]]],
    61:[410,-13,9,[397,9,424,9,468,-1,486,-6,499,-14],[[387,-32,31],[419,-26,24],[452,-18,16],[481,-12,4],[490,-10,-3],[499,-16,-11]]],
    76:[449,-5,5,[441,5,462,3,489,-3,499,-7],[[434,-16,15],[459,-14,10],[485,-8,2],[499,-8,-5]]],
    77:[429,-16,8,[415,11,443,7,488,0,499,-3],[[376,-42,37],[400,-35,30],[431,-27,23],[465,-15,12],[493,-6,2],[499,-4,-1]]],
    81:[438,-6,5.2,[431,4,461,2,481,-1,499,-6],[[421,-19,15],[449,-13,10],[472,-6,4],[484,-3,1],[499,-7,-5]]],
    64:[453,-7,4.6,[429,17,442,14,462,12,471,14],[[405,-33,31],[440,-24,25],[465,-17,17],[490,-10,4],[499,-5,-1]]],
    88:[452,-8,4.9,[420,24,437,18,455,16,469,18],[[397,-44,42],[426,-36,35],[458,-25,23],[487,-12,7],[499,-6,-2]]],
    95:[465,-4,3.3,[438,20,445,16,458,13,473,13,480,12],[[102,-13,13],[141,-17,19],[191,-26,28],[248,-36,37],[299,-41,43],[346,-43,45],[392,-39,42],[426,-34,36],[456,-27,27],[477,-21,20],[491,-15,12],[497,-10,7],[499,-5,2]]]
  };
  for(let id=8;id<species.length;id++){
    const sp=species[id],n=sp.no;
    const [profile,h,tail,fin,base]=skins[n],color='#'+base;
    const start=tail==='none'?1:tail==='upper'?106:tail==='sickle'?73:tail==='round'?64:85;
    const stop=({16:325,31:452,40:483,47:332,49:484,59:372,72:371})[n]||499;
    const lip=({7:-5,13:-5,15:-3,31:12,35:-16,40:-35,49:-33,51:16,52:27,55:21,60:-18,62:22,67:-22,79:10,93:9})[n]||0;
    const p=profiles[profile].map((v,j)=>{
      const u=[0,.112,.265,.417,.57,.712,.837,.928,1][j],x=start+u*(stop-start);
      const rise=lip*u**5,top=rise-h*v,belly=rise+h*v*.91;
      return [x,top,belly]
    });
    if(n===60){p[6][1]=-78;p[7][1]=-72;p[7][2]=28}
    if(n===52){p[6][1]=-108;p[7][1]=-82;p[7][2]=52}
    if(n===57){p[7][1]=-46;p[7][2]=40;p[8][1]=-24;p[8][2]=17}
    if(n===93){p[6][1]=-27;p[7][1]=-8}
    if(n===80){p[5][2]=95;p[6][2]=78}
    if(n===63)for(const q of p)q[2]=40;
    if(n===47)for(const q of p)q[2]=q[0]>305?12:26;
    if(heads[n]){
      const sections=heads[n][4];
      // 眼后留出头骨斜面；全身重绘的睡鲨从尾柄开始替换。
      p.splice(n===95?0:p.findIndex(q=>q[0]>=sections[0][0]-16),p.length,...sections)
    }
    const dark=tint(color,'#031522',.67),shade=tint(color,'#061c2b',.39),pale=tint(color,'#fffada',.52),white=tint(color,'#fffef4',.87);
    models[id]={p,stop,h,n,tail,c:[dark,shade,color,pale,white,'#'+fin,tint('#'+fin,'#fff2c3',.42)]}
  }
  function wildFish(ctx,id,length,t,shadow,form){
    const {p,stop,h,n,tail,c}=models[id],{px,py,bend,phase,def}=form;
    const [dark,shade,mid,pale,white,fin,lit]=c,detail=length>132;
    const is=(...numbers)=>numbers.includes(n),start=p[0][0],span=stop-start;
    const xx=u=>start+span*u,up=x=>interp(p,x,1),lo=x=>interp(p,x,2);
    const flex=is(23,30,37,46,76)?1.4:1;
    function pg(col,...a){
      if(form.spine){
        // 长鳍、色带和鱼腹一起沿脊柱取样，避免一条直边横穿弯曲的鱼身。
        const pts=[];
        for(let j=0;j<a.length;j+=2){
          const k=(j+2)%a.length,x=a[j],y=a[j+1],dx=a[k]-x,dy=a[k+1]-y,steps=max(1,Math.ceil(abs(dx)/16));
          for(let i=0;i<steps;i++){
            const u=x+dx*i/steps,pt=form.spine(px(u),py(u,y+dy*i/steps));
            pts.push(pt[0],pt[1])
          }
        }
        poly(ctx,shadow?ink:col,...pts);return
      }
      for(let j=0;j<a.length;j+=2){
        const x=a[j];a[j]=px(x);a[j+1]=py(x,a[j+1])+flex*bend(x)
      }
      poly(ctx,shadow?ink:col,...a)
    }
    function dot(col,x,y,r){
      const pt=form.spine?form.spine(px(x),py(x,y)):null;
      ctx.beginPath();ctx.arc(pt?pt[0]:px(x),pt?pt[1]:py(x,y)+flex*bend(x),r,0,PI*2);ctx.fillStyle=shadow?ink:col;ctx.fill()
    }
    function eye(x,y,r){
      r*=def.eye;
      dot('#132531',x,y,r+2);dot(is(11,17,49,69,73,83)?'#e98956':'#f8d48b',x,y,r);
      dot('#091627',x+1,y,r*.74);dot('#fff',x+r*.27,y-r*.34,r*.26)
    }
    // 蝠鲼从背上方看。两翼共用拍动相位，尾鞭与头鳍各有自己的活动范围。
    if(n===63){
      const flap=sin(phase*.64),tip=5*(1-cos(phase*.64)),wave=sin(phase*.78)*19;
      const wing=(col,...a)=>poly(ctx,shadow?ink:col,...a);
      // 鞭尾用两条渐细的边缘，暗色水面与图鉴里都能读出轮廓。
      const whip=[];
      for(let j=0;j<=16;j++){
        const u=j/16;
        whip.push([250+u*u*(74+wave)-10*sin(PI*u),34+121*u+13*sin(PI*u),6-5.2*u])
      }
      const edge=w=>whip.flatMap(([x,y,r])=>[x-r-w,y]);
      wing('#8daeb6',...edge(1),...whip.slice().reverse().flatMap(([x,y,r])=>[x+r+1,y]));
      wing('#112438',...edge(0),...whip.slice().reverse().flatMap(([x,y,r])=>[x+r,y]));
      for(const s of [-1,1]){
        const x=250-tip,y=-19+flap*26,roll=3*sin(phase*.8);
        ctx.save();ctx.translate(250,0);ctx.scale(s,.95+def.belly*.25);
        wing('#0d1c2c',0,-98,45,-96,73,-76,144,-48,x,y,194,5,153,22,87,44,46,48,23,60,0,52);
        wing('#274355',40,-83,143,-48,x,y,174,0,101,21,46,45);
        wing('#507283',61,-75,146,-48,x,y,145,-44);
        wing('#1c3449',69,-49,145,-44,x,y,184,3,100,29);
        wing('#16293e',0,-97,52,-91,152,-29,104,26,36,48,0,44);
        wing('#091829',11,-76,47,-84,89,-29,24,35,0,45);
        wing('#344f64',0,-86,14,-55,26,10,0,46);
        wing('#f1f3e7',17,-69,57,-73,104,-55,120,-43,105,-38,62,-53,36,-41);
        wing('#b6d1cf',36,-41,62,-53,94,-46,51,-37,23,-10);
        wing('#779aa8',146,24,188,3,x,y,196,4);
        wing('#263e52',0,35,41,30,29,55,10,65,6,44);
        // 前口两侧的卷曲头鳍、侧眼和浅色内缘。
        wing('#193344',27,-86,29,-116,37+roll,-138,45+roll,-145,51+roll,-141,48,-119,55,-101,71,-79,51,-73);
        wing('#668998',49+roll,-140,46,-119,58,-99,67,-85,48,-96,38,-118);
        wing('#e4ecdf',26,-93,30,-118,38+roll,-138,44+roll,-141,37,-117,42,-98);
        wing('#c0d8d7',37+roll,-137,45+roll,-145,51+roll,-141,47+roll,-135,45+roll,-140);
        wing('#091828',0,-103,29,-100,46,-90,0,-94);
        wing('#95bac3',0,-105,29,-103,36,-99,0,-101);
        if(!shadow){
          for(const [r,col] of [[5,'#0a1924'],[2,'#94bdc8']]){ctx.fillStyle=col;ctx.beginPath();ctx.arc(60,-86,r,0,PI*2);ctx.fill()}
        }
        ctx.restore()
      }
      wing('#476277',246,18,256,44,247,54);
      return
    }
    // 锯鳐是背腹扁平的鳐，眼和喷水孔在背面，两列吻齿彼此分离。
    if(n===47){
      pg(dark,1,-49,76,-7,177,-16,181,15,64,9,16,23,37,1);
      pg(mid,1,-49,76,-2,37,1);
      for(const d of [-1,1]){
        pg(shade,76,0,162,-17*d,185,-42*d,224,-18*d,261,-78*d,311,-37*d,336,-16*d,344,0);
        pg(mid,201,0,249,-23*d,261,-78*d,306,-29*d,327,-20*d,335,0);
        pg(lit,257,-57*d,261,-78*d,311,-37*d,328,-25*d);
        for(let j=0;j<18;j++){let a=348+j*8.4;pg(white,a,7*d,a+1,(17-j*.21)*d,a+4,6*d)}

      }
      pg(pale,76,0,216,-9,326,-7,336,-12,495,-7,500,0,494,7,336,12,221,6);
      pg(mid,80,0,325,-3,498,0,337,7);
      if(!shadow)for(const d of [-1,1]){
        dot(dark,300,17*d,5);eye(315,16*d,4);
        pg('#fffede4f',269,d*44,279,d*13,241,d*7)
      }
      return
    }
    const shark=is(57,64,88,95),flat=is(78,91),bill=is(59,72),tuna=is(58,65,77,85);
    const noScale=shark||flat||bill||is(8,16,22,23,25,30,33,37,39,46,54,76,80,93);
    const th=min(is(41,50)?68:84,h*.63+25),fork=is(7,13)?29:12;
    const root=start+14;
    function fan(x,y,points,col=fin){
      pg(col,x,y,...points);
      if(shadow)return;
      for(let i=2;i<points.length;i+=2)pg(i%4?'#fff7c530':'#06162836',x,y,points[i-2],points[i-1],points[i],points[i+1])
    }
    if(n===95){
      // 睡鲨尾柄短而厚，上叶末端有缺刻，下叶宽圆。
      pg(fin,125,-10,95,-16,61,-46,31,-64,4,-70,13,-55,26,-41,33,-43,30,-35,52,-5,54,5,27,38,21,52,41,49,67,37,95,16,122,12);
      pg('#364044',105,-9,57,-27,33,-43,30,-35,52,-5,54,5,27,38,21,52,55,29);
      pg('#72766c',6,-69,31,-64,64,-43,95,-16,68,-28);
      pg('#60665f',30,46,61,20,98,10,67,37);
      pg('#646961',55,4,99,-15,123,3,86,12)
    }else if(tail==='upper'){
      const v=n===16?78:100;
      fan(root,0,[start,-12,72,-29,31,-v*.88,3,-v,25,-v*.49,25,-v*.38,55,2,24,v*.69,48,v*.58,91,15]);
      if(n===64){pg('#102335',3,-v,25,-91,26,-65);pg('#132435',24,69,35,45,48,58)}
    }else if(tail==='sickle'){
      const r=n===77?73:n===60?90:101;
      fan(root,0,[start,-10,34,-r*.8,3,-r,39,-25,48,0,38,26,3,r,37,r*.79,start,10])
    }else if(tail==='round'){
      fan(root,1,[start,-th*.44,33,-th,13,-th*.92,1,-th*.48,0,1,5,th*.62,19,th*.94,38,th,start,th*.47]);
    }else if(tail!=='none'){
      const v=tail==='fork'?49:fork;
      fan(root,1,[start,-h*.27,28,-th*.96,2,-th,v*.81,-th*.35,v,0,v*.75,th*.41,1,th,27,th*.98,start,h*.29])
    }
    if(n===12)pg(white,1,th,7,th*.56,34,th*.91,27,th*.98);
    if(is(7,13,15,19,34,53,54,9)){
      const col=is(19,34)?'#29383c9c':dark;
      for(let i=-3;i<=3;i++)for(let j=0;j<3;j++){
        const x=(tail==='round'?17:32)+j*12,y=i*th*.22;
        if((abs(i)===3&&j===2)||(tail!=='round'&&x<fork+4))continue;
        if(n===34)pg(col,x-1,y-6,x+2,y-4,x+2,y+7,x-1,y+6);
        else dot(col,x,y,3)
      }
    }
    // 鳍面紧贴背/腹曲线，软鳍、棘条、脂鳍与离鳍分别建模。
    function web(u,v,size,side=-1,spines=0,col=fin){
      let a=xx(u),b=xx(v),edge=side<0?up:lo,points=[],steps=spines||7;
      for(let j=0;j<=steps;j++){
        let f=j/steps,x=a+(b-a)*f,hei=size*(.23+.77*sin(.14+f*2.79)**.68);
        let y=edge(x)+side*hei;
        points.push(x-10-hei*.22,y);
        if(spines&&j<steps)points.push(x-1,y-side*min(14,hei*.55))
      }
      for(let j=7;j>=0;j--){let x=a+(b-a)*j/7;points.push(x,edge(x)-side*10)}
      pg(col,...points);
      if(!shadow)for(let j=0;j<=steps;j++){
        const k=j*(spines?4:2),x=a+(b-a)*j/steps;
        pg('#ffefc346',x-3,edge(x)-side*5,points[k],points[k+1],x+2,edge(x)-side*3)
      }
    }
    function blade(u,w,z,lean,col=fin){
      const x=xx(u),y=z<0?up(x):lo(x),d=z<0?-1:1;
      fan(x,y-d*8,[x-w*.53,y-d*14,x-lean*.78,y+z*.54,x-lean,y+z,x+w*.21,y+z*.54,x+w*.48,y-d*14],col)
    }
    if(n===95){
      for(const x of [158,278]){
        const y=up(x);
        pg(fin,x-23,y+8,x-25,y-3,x-23,y-17,x-17,y-21,x-7,y-20,x+8,y-14,x+28,y+7);
        pg('#313b3c',x-23,y+7,x-25,y-3,x-23,y-17,x-13,y-8,x+9,y+5);
        pg('#7b8074',x-23,y-17,x-17,y-21,x-7,y-20,x+8,y-14)
      }
      pg(fin,157,20,150,39,159,44,174,43,195,33,205,18);
      pg('#75776c',150,39,174,38,197,28,174,43,159,44)
    }else if(shark){
      const a=.52,x=xx(a),y=up(x),size=61;
      blade(a,91,-size,35);blade(.15,40,-16,15);
      if(n===64){pg('#e5f4ec',x-28,y-28,x-39,y-size,x+13,y-32,x+5,y-24);pg('#101d28',x-30,y-36,x-35,y-size,x+8,y-35)}
      blade(.31,56,21,33);blade(.14,39,14,18)
    }else if(tuna||bill||is(60,81)){
      if(n===72){
        fan(xx(.62),-17,[xx(.12),-10,xx(.1),-103,xx(.26),-97,xx(.47),-114,xx(.65),-142,xx(.73),-137,xx(.8),-28]);
        for(let j=0;j<12;j++){
          const x=xx(.15+j*.05);
          pg('#83bef580',x+9,up(x),x-8,-89-j*3,x+14,up(x));
          for(let m=0;m<3;m++)dot('#0e2346',x,-46-m*19,3)
        }
      }else if(n===60)web(.05,.94,25,-1,0,'#22628a');
      else if(n===59)web(.18,.78,39);
      else if(n===81)web(.14,.33,16);
      else {
        web(.38,.65,n===77?15:26);
        const z=n===58?52:26;
        for(let d of [-1,1]){
          const a=xx(.33),y=d<0?up(a):lo(a),v=n===58?124:50;
          pg(n===58?'#ffd83d':fin,a+31,y-d*8,a+8,y+d*16,a-v,y+z*d,a-30,y+12*d,a-11,y-d*9)
        }
      }
      if(tuna||n===81)for(let j=0;j<7;j++)for(let d of [-1,1]){
        const x=xx(.025+.036*j),y=d<0?up(x):lo(x);
        pg(n===77||n===81?fin:'#fcd55d',x-6,y+d*10,x+10,y-d*3,x-4,y-d*2)
      }
      if(bill||is(60,81))web(.09,.39,18,1)
    }else if(is(23,37,30,46,76)){
      if(n!==37&&n!==23)web(.015,n===76 ? .84:.49,n===76?12:14);
      if(n!==23&&n!==76)web(.02,n===37 ? .84:.56,n===37?19:13,1)
    }else if(flat){
      web(.025,.87,23);web(.03,.79,22,1)
    }else{
      if(is(7,13,15))web(.04,.27,30);
      else if(is(8,66,89)){
        web(.04,n===8 ? .51:.25,25);
        if(n!==8)web(.27,.47,26);
        web(.53,.69,32);web(.05,n===8 ? .54:.28,20,1);
        if(n!==8)web(.3,.48,22,1)
      }else if(is(21,14,22,36,40,49,29)){
        if(n===29)for(let j=0;j<11;j++)blade(.045+.048*j,18,-18,1);
        else web(.02,is(40,36,49) ? .38:.7,24);
        web(.02,n===40 ? .53:n===22 ? .7:.38,19,1)
      }else if(is(55,62,80,31)){
        web(.08,.35,32);web(.08,.35,25,1);
        if(n===55||n===62)blade(.62,44,-34,24)
      }else if(is(9,17,24,25,26,32,35,39,42,67,86,90,92,4,16,33)){
        if(n!==33)blade(n===16 ? .22:.5,100,n===90?-22:-37,19);
        if(!is(4,16,24,26,67,86))web(.07,n===33 ? .3:.16,14);
        if(n===67)pg(fin,xx(.42),up(xx(.42)),xx(.22),-97,xx(.52),up(xx(.52)));
      }else if(n===54){
        for(let j=0;j<12;j++){
          const x=xx(.2+j*.042),y=up(x),r=58+22*sin(j*1.5);
          pg('#edc9a5',x-9,y+12,x-42,y-r,x+6,y+10);
          pg('#843a2f',x-19,y-r*.48,x-35,y-r*.83,x-22,y-r*.46)
        }
      }else if(n===61){
        blade(.18,55,-27,18);blade(.51,57,-22,24)
      }else if(is(11,12,27,38,43,44,45,71,75,82,84,87,93,94)){
        web(.1,.42,25);web(.45,.69,34,-1,8);
        if(n===12)dot('#182223',xx(.45),up(xx(.45))-7,9)
      }else web(.09,n===41 ? .82:.71,n===41?36:32,-1,is(41,50,51,52,68)?0:13);
      if(!is(8,14,21,22,29,31,36,40,49,55,62,66,80,89)){
        web(.08,is(25,41,48,68) ? .63:.31,n===41?30:21,1)
      }
      if(!is(31,33,55,62,80))blade(.55,40,25,49);
      if(n===68)for(const d of [-1,1])pg('#3a7ee3',xx(.38),d*87,18,d*115,143,d*88,xx(.28),d*75)
    }
    // 吻部与身体分开，避免细吻被误画成剑或长刺。
    if(stop<499){
      if(is(40,49)){
        for(const d of [-1,1])pg(lit,stop-6,-32,500,-42+d*8,stop-7,-27)
      }else if(n===31){
        pg(shade,424,23,449,12,471,46,500,76,486,73,460,52);
        pg(pale,424,23,463,51,498,76,480,70,450,45)
      }else if(n===16){
        pg(shade,301,-24,418,-13,483,-17,499,-7,490,2,428,1,309,6);
        pg(lit,313,-12,429,-8,498,-9,484,-4,321,1)
      }else if(bill){
        pg(shade,stop-29,-15,stop+12,-6,500,-10,stop+16,0,stop-12,7);
        pg(lit,stop-12,-3,500,-10,stop,0);
        pg(pale,stop-31,10,stop+48,-2,stop+27,4,stop-9,11)
      }
    }
    const outline=[];
    for(const [x,y] of p)outline.push(x,y);
    for(let j=p.length-1;j>=0;j--)outline.push(p[j][0],p[j][2]);
    pg(mid,...outline);
    const head=heads[n];
    const gx=({7:344,13:341,15:314,61:363,95:385,64:382,88:373})[n]??xx(n===93 ? .63:shark ? .66:.738),gy=lo(gx)*.16;
    const ex=head?head[0]:xx(n===93 ? .74:n===57 ? .953:n===16 ? .89:.876);
    const ey=head?head[1]:up(ex)*(flat ? .26:n===57 ? .08:.51);
    if(!shadow){
      ctx.save();ctx.clip();
      const grad=ctx.createLinearGradient(0,-h,0,h);
      const belly=is(17,35,92)?'#f35b32':n===37?'#ba633c':n===79?'#f4c33b':n===18?'#f7a236':n===60?'#fee44b':flat?mid:is(50,54,28,41,51,68,55,62)?lit:is(30,33,46,95)?pale:white;
      const col=n===95?['#383e40','#494f50','#646662','#797a70','#989885']:[dark,shade,mid,is(50,28,68,51,62)?mid:pale,belly];
      col.forEach((v,i)=>grad.addColorStop([0,.21,.45,.68,.88][i],v));
      pg(grad,...outline);
      if(n===95){
        pg('#87918866',96,-14,203,-30,313,-49,389,-40,457,-30,491,-14,429,-22,342,-30,265,-31,159,-13);
        pg('#27333352',97,2,144,-11,209,-16,252,-28,318,-18,385,-32,418,-22,468,-15,480,-6,395,-11,352,-6,279,-14,194,-4);
        pg('#b5ab9350',153,13,261,16,314,26,396,21,462,12,427,36,335,41,252,33);
        pg('#42484066',217,1,292,10,317,24,342,17,404,18,365,5,324,11,296,-6);
        pg('#d3c3a75c',432,31,448,18,485,14,463,27);
        pg('#29333866',386,-14,423,-4,443,14,455,14,436,1);
        // 暗色碎斑，固定在皮肤上，避免贴一层亮圆点。
        for(let i=0;i<(detail?96:32);i++){
          const x=126+i*131%325,y=up(x)*.77+(lo(x)-up(x))*(.33+.31*sin(i*27.15)),r=1.1+3.6*(.5+.5*cos(i*5.67));
          pg(i%4?'#181e213f':'#d1c9ac33',x-r*1.5,y,x-r*.44,y-r,x+r,y-r*.63,x+1.44*r,y+.7*r,x,y+r)
        }
      }else for(let i=1;i<p.length;i++){
        const [x,y,z]=p[i-1],[u,v,w]=p[i],q=x+(u-x)*.56;
        pg('#021e3825',x,y,u,v,q,-4,x,z*.38);
        pg('#fffde421',q,-4,u,v,u,w*.22);
        pg('#00183214',x,z,q,-4,u,w*.63);
        pg('#fffddd32',x,z,u,w,u,w*.89,q,3);
        pg('#f4ffff38',x,y+3,u,v+2,q,y*.45+v*.31)
      }
      if(!noScale&&!tuna&&!is(50,21,38,53,54,62,61)&&(detail||is(4,24,26,36,40,49,67,55))){
        const k=is(36,40,49,67,55)?20:15;
        for(let j=-2;j<=2;j++)for(let x=start+17+(j%2)*k*.5;x<gx-5;x+=k){
          const y=(up(x)+lo(x))*.5+(lo(x)-up(x))*.096*j;
          pg('#0b1e322e',x-k*.48,y,x,y-k*.3,x+k*.42,y,x,y+k*.34);
          pg(n===36&&x<205?'#f46843':n===49?'#e49b6e':n===68?'#fed968':'#fff9d877',x-k*.48,y,x,y+k*.17,x+k*.42,y,x,y+k*.35)
        }
      }
      function band(u,w,col,skew=0){
        const x=xx(u);
        pg(col,x-w-skew,-h*1.4,x+w-skew,-h*1.4,x+w,0,x+w+skew,h*1.4,x-w+skew,h*1.4,x-w,0)
      }
      function spots(col,num,r,top=-.65,btm=.35){
        for(let j=0;j<num;j++){
          let x=xx(.03+(j*.381966%1)*.77),f=top+(btm-top)*((sin(j*83.21+1)*.483+.5)),y=(f<0?-up(x):lo(x))*f;
          dot(col,x,y,r*(.79+.3*cos(j*5.7)))
        }
      }
      function ocellus(u,v,r){
        const x=xx(u);dot('#f5d792',x,h*v,r+3);dot('#112333',x,h*v,r)
      }
      if(is(9,86,48,39,58,60,65,85,81)){
        const hue=({9:'#ec8296bd',48:'#143959',39:'#fffad7',58:'#ffe451',60:'#d7f53e',65:'#bde1f1',85:'#acd5eb',86:'#7099bf',81:'#122f55'})[n];
        const w=n===39?18:is(9,48)?10:3;
        pg(hue,start,0,xx(.48),-w-5,xx(.78),-w-7,stop,0,xx(.74),w-3,xx(.42),w*.56)
      }
      if(is(32,42,48,51,52,68)){
        const count=n===52?10:5;
        for(let j=0;j<count;j++){
          const f=(j-count*.5)*1.22/count;
          let pts=[];
          for(let i=0;i<=15;i++){
            const x=xx(.05+i*.049),y=f*(lo(x)-up(x))*.64+sin(i*1.6+j)*(n===52?4:1);
            pts.push(x,y)
          }
          for(let i=30;i>=0;i-=2)pts.push(pts[i],pts[i+1]+(n===51?4:2.6));
          pg(n===51?'#c7727d':n===48?'#ffe594':n===52?'#99df9e':'#0f355a88',...pts)
        }
      }
      if(n===35)pg('#ec5032bb',151,29,359,33,427,7,498,25,458,119,207,84);
      if(n===50){
        for(const u of [.105,.455,.789]){
          const x=xx(u),w=u===.105?13:20;
          for(const d of [4,0])pg(d?'#322a28':'#fffbee',x-w-d,-110,x+w+d,-110,x+w+6+d,-28,x+w+6+d+(u===.455?22:0),-3,x+w+d,23,x+w-6+d,100,x-w-d,100,x-w+1-d,12,x-w-4-d,-27)
        }
      }
      if(n===54){
        for(let j=0;j<9;j++){
          const u=.07+j*.107;
          band(u,10,'#802e21',10);band(u+.04,3,'#c06440',10)
        }
      }
      if(n===55){
        pg('#273241',xx(.56),-91,xx(.7),-10,xx(.8),-47,xx(.83),-77);
        pg('#334460',xx(.68),-17,xx(.84),-31,xx(.98),9,xx(.8),-13);
        pg('#718bac',xx(.765),91,xx(.87),3,stop,20,stop,66)
      }
      if(n===62){
        pg('#fff6d5',xx(.53),-119,stop,0,500,108,144,124);
        pg('#182336',start,10,xx(.32),27,xx(.68),-74,xx(.67),33,xx(.76),101,xx(.3),88);
        pg('#ffe058',start,4,xx(.28),4,xx(.46),-23,xx(.4),-1,xx(.62),50,xx(.29),20);
        pg('#121d2b',start,12,xx(.31),6,xx(.41),-9,xx(.38),1,xx(.5),28,xx(.3),15);
        band(.695,7,'#254880',8)
      }
      if(n===41){
        for(let j=0;j<12;j++){
          const y=-110+j*20;
          for(let i=0;i<10;i++){
            const x=xx(.04+i*.092),a=sin(i*1.35+j)*9,b=sin((i+1)*1.35+j)*9;
            pg('#7de9dd',x,y+a,x+40,y+b,x+40,y+b+8,x,y+a+8)
          }
        }
      }
      if(is(11,13,18,19,28,29,34,38,41,70,74,93)){
        const m=({13:9,28:6,29:5,38:3,41:9,70:5,93:5})[n]||7;
        for(let j=0;j<m;j++){
          const x=xx(.12+j*.65/(m-1)),w=n===38?19:10,v=up(x),e=lo(x);
          const fill=n===28?'#091f51db':is(38,70,29)?'#2d211cce':n===41?'#31152b80':'#0d202b57';
          pg(fill,x-w,v-4,x+w,v-5,x+w+4,v*.39,x+w*.51,e*.39,x-2,e*(n===28 ? .97:.67),x-w*.66,e*.18,x-w+2,v*.37)
        }
      }
      if(is(7,17,92,9,23,33,75,8,43,53,78,87,94,12,29,60,15,11,13)){
        const blotch=is(8,43,53,12),light=is(7,17,92,78);
        spots(light?'#ffe5acc9':n===60?'#1168a2':is(87,94)?'#d0ddcd69':'#14222d9c',detail?70:36,blotch?9:light?5:3.7,-.91,is(33,78,53) ? .74:is(9,75,60) ? .12:.31);
        if(blotch)spots('#2a201b76',32,4,-.66,.64);
        if(n===17)for(let i=0;i<9;i++){
          const x=xx(.15+i*.07),y=sin(i*5)*13;
          dot('#75cde8',x,y,6);dot('#fa5345',x,y,3)
        }
      }
      if(n===21)for(let i=0;i<14;i++){
        const x=xx(.08+i*.046);pg('#152c31',x,-4,x+5,5,x+22,lo(x)*.82,x+9,lo(x)*.73)
      }
      if(n===59)for(let i=0;i<11;i++){
        const x=xx(.12+i*.058);
        pg('#8cdcec9c',x,up(x),x+5,up(x),x+6,lo(x)*.39,x+1,0)
      }
      if(n===31)for(let u of [.17,.35])band(u,6,'#efdcb0',12);
      if(n===61)for(const [x,y,r] of [[143,8,3],[179,3,2],[218,13,5],[230,9,2],[281,9,3],[309,16,4],[341,6,2]])dot('#203743',x,y,r);
      if(is(61,77,86))for(let j=0;j<12;j++){
        const x=xx(.07+j*.063),y=n===86?-4:up(x)*.52;
        if(n===61)pg('#24363f96',x-8,y-9,x+6,y-12,x+4,4,x-4,-1);
        else for(let k=0;k<(n===77?3:1);k++)dot('#1e3147b8',x+k*3,y+k*10,n===77?4:3.6)
      }
      if(n===57){
        for(let i=0;i<10;i++){
          const x=xx(.11+i*.077);pg('#cfe8e581',x,up(x),x+6,up(x),x+3,lo(x)*.32,x,0);
          for(let j=0;j<4;j++)dot('#e1f3ec',x+14,up(x)*(.83-.29*j),detail?3.5:4)
        }
      }
      if(is(64,88,57)){
        pg('#e0eee9',start,4,xx(.23),11,xx(.37),6,xx(.53),21,xx(.62),14,xx(.73),23,stop,6,stop,99,start,99)
      }
      if(n===80){
        pg('#eef1d6',start,1,xx(.29),13,xx(.55),8,stop,27,stop,120,start,120);
        spots('#28342b',23,6,-.78,0);ocellus(.64,-.22,22);ocellus(.15,-.04,12)
      }
      if(n===68){dot('#79dcef',xx(.78),-75,19);dot('#14284d',xx(.78),-75,13);band(.85,7,'#2151aa',-18)}
      if(is(73,83))spots('#91ecfa',24,4,-.8,-.07);
      if(n===18)ocellus(.745,-.22,16);
      if(n===70)band(.035,12,'#493624',7);
      if(is(38,14,20,71))ocellus(.082,-.12,n===71?10:13);
      if(n===70)band(.852,7,'#5c3b2cbe',21);
      if(is(66,89))pg('#eee9cc',start,1,xx(.37),-2,xx(.59),-13,gx,-10,gx,-5,xx(.62),-8,xx(.42),2);
      if(!shark&&!flat){
        pg('#112a3657',gx+3,up(gx),gx-17,gy,gx+3,lo(gx),gx+15,lo(gx),gx-10,gy);
        pg('#fffada44',gx-9,gy,ex,ey+10,stop,lo(stop),gx+14,lo(gx))
      }
      ctx.restore()
    }
    if(n===95){
      const dy=cos(phase*.66)*3;
      pg('#565e58',79,-4,103,-13,126,-10,159,-12,126,-5,96,-1);
      pg('#77796e',65,7,113,2,153,7,121,12,102,13);
      pg('#353e40',391,18,384,38,361,59+dy,343,61+dy,333,54+dy,339,39,352,24,363,20);
      pg('#4b5453',386,18,353,26,339,39,333,54+dy,348,51+dy);
      pg('#70746a',386,18,362,22,351,28,339,39,363,29);
      pg('#272f3166',386,23,361,59+dy,343,61+dy,362,47);
    }else if(n===30||n===46){
      for(let x of [xx(.36),gx]){
        const w=n===30?5:20;
        fan(x,6,[x-54,49-w,x-94,68,x-66,49+w,x-24,26+w])
      }
    }else if(n===54){
      for(let j=0;j<9;j++){
        const x=gx-154+j*14,y=57+sin(j*.3)*83;
        pg('#f0dac3',gx,gy,x,y,x+14,y+3);
        for(let k of [.48,.69,.87])pg('#7a3227',gx+(x-gx)*k,y*k,gx+(x-gx)*(k+.12),y*(k+.12),gx+(x-gx+13)*(k+.1),y*(k+.1),gx+(x-gx+14)*k,y*k)
      }
    }else if(!is(23,76)){
      const reach=shark?94:bill?94:flat?40:is(37,80)?38:n===58?112:71;
      const y=shark?87:bill?52:flat?17:31+cos(phase)*5;
      fan(gx,gy,[gx-13,gy-6,gx-reach*.5,gy+4,gx-reach,gy+y,gx-reach*.73,gy+y+(shark?-5:4),gx-16,gy+18],n===39?shade:fin);
      if(!shadow)pg('#fff8cc5c',gx,gy,gx-reach,gy+y,gx-reach*.66,gy+y*.46)
    }
    if(is(8,66,89))pg(pale,stop-23,11,stop-41,44,stop-17,12);
    if(is(22,33,39,24)){
      const whisk=n===39?185:n===24?35:95;
      for(let j=0;j<(n===24?2:4);j++){
        const a=stop-9-j*5,y=6+j*3;
        pg(lit,a,y,a-26,35+j*9,a-whisk*(.35+j*.2),41+j*12+sin(phase)*5,a-30,32+j*9,a-5,y)
      }
    }
    if(shadow)return;
    if(n===95){
      for(let j=0;j<5;j++){
        const x=388+j*6,y=4-j*.74;
        pg('#2a3030',x+2,y,x+1,y+7,x+3,y+15,x+.5,y+12,x-1,y+7);
        pg('#bbbaa454',x+2,y+3,x+3,y+8,x+3,y+15,x+1,y+8)
      }
      pg('#26292a',485,3,491,1,489,4,486,6);
      pg('#353937',448,-5,458,-11,470,-10,479,-4,468,0,457,-2);
      pg('#989987',455,-1,463,0,475,-3,468,2,462,2);
      dot('#232b2b',ex,ey,head[2]+1.3);
      dot('#86918b',ex,ey,head[2]);
      dot('#353e42',ex+.6,ey+.3,2.3);
      dot('#c9d1c3',ex+1,ey-1.3,1)
    }else if(shark)for(let j=0;j<5;j++)pg(dark,gx+6+j*8,-19,gx+1+j*8,10,gx+5+j*8,17,gx+4+j*8,1,gx+9+j*8,-15);
    if(head){
      const [,,radius,line]=head;
      if(n!==95){
        if(shark){
          dot('#1c2529',ex,ey,radius+1);
          dot('#899ba4',ex+1,ey-1.2,radius*.31);
          pg(dark,480,1,485,0,482,3,478,3)
        }else eye(ex,ey,radius)
      }
      // 嘴缝在体色上方绘制，末端收拢，避免两道嘴或悬空的下巴。
      const lower=[];
      for(let j=line.length-2;j>=0;j-=2)lower.push(line[j],line[j+1]+(j===0||j===line.length-2?0:n===95?2.4:n===15||n===81?1.8:3.5));
      pg(n===95?'#252928':'#11202a',...line,...lower);
      if(n===81)pg('#ecb437',490,-4,499,-7,496,-4,489,-2);
      if(is(61,76))for(let j=0;j<3;j++){
        const x=(n===61?450:469)+j*6,y=(n===61?3:2)-j*1.3;
        pg(white,x-2,y,x+1,y+3.7,x+2,y-1)
      }
      return
    }
    const r=min(14,h*.18,span*.034)*(shark ? .68:n===89?1.28:1);
    eye(ex,ey,r);
    if(flat)eye(ex-16,ey+24,r*.92);
    if(bill)pg(dark,ex-10,10,stop+38,-1,stop+9,3,ex,12);
    else if(n!==31){
      const m=(p[8][1]+p[8][2])*.5,big=is(11,12,27,32,35,38,43,53,67,70,75,87,93,94);
      const x=stop-(shark&&n!==57?14:1),y=m+(shark?10:0);
      pg('#162330',x,y-2,x-6,y+4,x-(big?66:34),y+(big?14:7),x-21,y+3);
      if(is(32,35,87,94))for(let j=0;j<5;j++)pg(white,x-10-j*8,y+1+j*1.5,x-14-j*8,y+9+j*1.5,x-18-j*8,y+3+j*1.5)
    }
    if(n===51)pg('#f7dbae',stop-17,4,stop+1,15,stop-3,25,stop-19,15)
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
  // 限制静态图标高度，保留长鳍、尾鞭和上下缘。上岸展示仍按体重放大。
  window.fishIconLength=function(id,w,h,desired){
    const no=species[id].no;
    const extent=({41:437,54:411,63:328,68:351,72:362,78:303,52:346,35:315,1:311})[no]||(id===7?324:300);
    return min(desired,w*.976,h*488/extent)
  }
  window.drawFish=function(ctx,id,x,y,length,t=0,flip=false,shadow=false,body=1){
    ctx.save();ctx.translate(x,y);ctx.scale((flip?-1:1)*length/500,length/500);ctx.translate(-250,0);
    fish(ctx,id,length,t,shadow,0,pose(id,t,shadow?1:body,0));ctx.restore();
  };
  // 固定托鱼手势：手指藏在鱼腹后，掌心和袖口共用静止的锚点。
  // 从尾柄向尾尖逐段按切线积分，鳍和花纹沿鱼身一起弯曲。
  function curvedTail(ribbon,wave){
    const path=new Float32Array(19*4);
    let x=180,y=0;
    const angle=u=>ribbon?-1.78*u**.56+wave*u*.16:-1.16*sin(u*4.65)+wave*u*.24;
    for(let j=18;j>=0;j--){
      const u=1-j/18,r=angle(u),a=angle(u+1/36);
      path[4*j]=x;path[4*j+1]=y;path[4*j+2]=sin(r);path[4*j+3]=cos(r);
      x-=10*cos(a);y-=10*sin(a)
    }
    return (u,v)=>{
      if(u>=180)return [u,v];
      const t=max(0,u/10),i=Math.floor(t),w=t-i,k=i*4;
      return [(path[k]-v*path[k+2])*(1-w)+(path[k+4]-v*path[k+6])*w,
       (path[k+1]+v*path[k+3])*(1-w)+(path[k+5]+v*path[k+7])*w]
    }
  }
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
    // 只弯曲托点以外的鱼尾，手掌的造型、握点和角度沿用原版。
    const no=species[id].no;
    if(no===23||no===37||no===76)form.spine=curvedTail(no===76,form.wave);
    fish(ctx,id,length,tt,false,leap,form);
    ctx.restore();
  };
})();
