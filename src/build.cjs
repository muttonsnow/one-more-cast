const fs=require('node:fs'),path=require('node:path');process.chdir(__dirname);
const read=f=>fs.readFileSync(f,'utf8');
const parts=['utils','data','tackle','icons','motion','species','water','lake','fish','landing','sound','state','travel','art','rules','fight','ui','shops','keepers','views','console','menus','actions','grid','storage','input','game','main'];
const faces=fs.readFileSync('../assets/shops/faces.webp').toString('base64');
const html=read('shell.html').replace('/* CSS */',()=>read('style.css')+'\n'+read('menus.css').replace('../assets/shops/faces.webp','data:image/webp;base64,'+faces).replace('../assets/shops/interiors.webp','data:image/webp;base64,'+fs.readFileSync('../assets/shops/interiors.webp').toString('base64'))).replace('/* JS */',()=>parts.map(p=>{let src=read(p+'.js');new Function(src);return '// '+p+'\n'+src}).join('\n;\n'));
fs.writeFileSync('../index.html',html);console.log(Buffer.byteLength(html),'bytes');
