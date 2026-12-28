const fs=require('node:fs'),path=require('node:path');process.chdir(__dirname);
const read=f=>fs.readFileSync(f,'utf8');
const parts=['utils','data','icons','motion','species','water','lake','fish','sound','state','travel','art','rules','fight','ui','views','console','menus','actions','grid','storage','input','game','main'];
const html=read('shell.html').replace('/* CSS */',()=>read('style.css')+'\n'+read('menus.css')).replace('/* JS */',()=>parts.map(p=>{let src=read(p+'.js');new Function(src);return '// '+p+'\n'+src}).join('\n;\n'));
fs.writeFileSync('../index.html',html);console.log(Buffer.byteLength(html),'bytes');
