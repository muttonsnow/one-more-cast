const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');process.chdir(__dirname);
const read=f=>fs.readFileSync(f,'utf8');
const parts=['version','utils','data','tackle','icons','motion','species','water','lake','fish','landing','sound','state','travel','rig-batch','hands3d','deck3d','reel3d','terminal3d','fish-carp3d','fish-long3d','fish-ocean3d','rig3d','art','rules','fight','ui','shops','keepers','views','console','menus','actions','grid','storage','input','game','main'];
const shell=read('shell.html'),style=read('style.css'),menus=read('menus.css');
// 保留独立 HTML：第三方库只嵌入一次，无需联网或本地服务器。
const three='/* '+read('../vendor/three/LICENSE')+' */\n'+read('../vendor/three/build/three.min.js').replace(/<\/script/gi,'<\\/script')+';\n';
let sources=parts.map(p=>({p,src:read(p+'.js')}));
// 构建标识：所有源码内容的短哈希（改动任意源码即变），与构建日期一起写进 version.js 供控制台显示。
const stamp=crypto.createHash('sha256').update(shell+style+menus+three+sources.map(s=>s.src).join('\n')).digest('hex').slice(0,7);
const now=new Date(),date=now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0')+'-'+String(now.getDate()).padStart(2,'0');
sources=sources.map(s=>s.p!=='version'?s:{p:s.p,src:s.src.replace("build:'dev'","build:'"+stamp+"'").replace("build: 'dev'","build: '"+stamp+"'").replace("date:'dev'","date:'"+date+"'").replace("date: 'dev'","date: '"+date+"'")});
const faces=fs.readFileSync('../assets/shops/faces.webp').toString('base64');
const html=shell.replace('/* CSS */',()=>style+'\n'+menus.replace('../assets/shops/faces.webp','data:image/webp;base64,'+faces).replace('../assets/shops/interiors.webp','data:image/webp;base64,'+fs.readFileSync('../assets/shops/interiors.webp').toString('base64'))).replace('/* JS */',()=>three+sources.map(s=>{new Function(s.src);return '// '+s.p+'\n'+s.src}).join('\n;\n'));
fs.writeFileSync('../index.html',html);console.log(Buffer.byteLength(html),'bytes','stamp',stamp,date);
