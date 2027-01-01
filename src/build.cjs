const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');process.chdir(__dirname);
const read=f=>fs.readFileSync(f,'utf8');
const parts=['version','utils','data','fishing203','tackle','icons','motion','species','water','weather-art','mapart','lake','fish','net','landing','sound','state','travel','art','rules','fight','lesson','ui','shops','keepers','views','console','menus','actions','grid','storage','input','game','main'];
const shell=read('shell.html'),style=read('style.css'),menus=read('menus.css').replace(/\.\.\/assets\/shops\/(?:counter|wood)\.webp/g,f=>'data:image/webp;base64,'+fs.readFileSync(f).toString('base64'));
// 13 张地图原画：上半部分（WebP，压缩后每张 30–85 KB）与水面贴图（每张 5–22 KB）内联为 data URL，随 index.html 单文件分发。
const mapDir='../assets/maps';
const maps=fs.readdirSync(mapDir).filter(f=>/^\d+\.webp$/.test(f)).sort().map(f=>'data:image/webp;base64,'+fs.readFileSync(mapDir+'/'+f).toString('base64'));
const waters=fs.readdirSync(mapDir).filter(f=>/^w\d+\.webp$/.test(f)).sort().map(f=>'data:image/webp;base64,'+fs.readFileSync(mapDir+'/'+f).toString('base64'));
let sources=parts.map(p=>({p,src:read(p+'.js')}));
sources=sources.map(s=>s.p!=='mapart'?s:{p:s.p,src:s.src.replace('/* MAP_IMG */',()=>JSON.stringify(maps)).replace('/* MAP_WATER */',()=>JSON.stringify(waters))});
// 构建标识：所有源码内容的短哈希（改动任意源码即变），与构建日期一起写进 version.js 供控制台显示。
const stamp=crypto.createHash('sha256').update(shell+style+menus+maps.join('')+waters.join('')+sources.map(s=>s.src).join('\n')).digest('hex').slice(0,7);
const now=new Date(),date=now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0')+'-'+String(now.getDate()).padStart(2,'0');
sources=sources.map(s=>s.p!=='version'?s:{p:s.p,src:s.src.replace("build:'dev'","build:'"+stamp+"'").replace("build: 'dev'","build: '"+stamp+"'").replace("date:'dev'","date:'"+date+"'").replace("date: 'dev'","date:'"+date+"'")});
const faces=fs.readFileSync('../assets/shops/faces.webp').toString('base64');
const html=shell.replace('/* CSS */',()=>style+'\n'+menus.replace('../assets/shops/faces.webp','data:image/webp;base64,'+faces).replace('../assets/shops/interiors.webp','data:image/webp;base64,'+fs.readFileSync('../assets/shops/interiors.webp').toString('base64'))).replace('/* JS */',()=>sources.map(s=>{new Function(s.src);return '// '+s.p+'\n'+s.src}).join('\n;\n'));
fs.writeFileSync('../index.html',html);console.log(Buffer.byteLength(html),'bytes','stamp',stamp,date);
