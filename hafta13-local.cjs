// Yerel statik ders önizlemesi. Gizli dosyaları ve alt klasörleri sunmaz.
'use strict';
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8'};
const extras={'hafta13-ders.json':'application/json; charset=utf-8','hafta13-kontrol.py':'text/plain; charset=utf-8','hafta12-kontrol.py':'text/plain; charset=utf-8'};
const port=Number(process.env.H13_PORT||8122);
http.createServer((req,res)=>{
  res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');
  try{
    if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);return res.end();}
    const url=new URL(req.url,'http://localhost'),file=url.pathname==='/'?'index.html':decodeURIComponent(url.pathname.slice(1));
    if(file.includes('/')||file.includes('\\')||file==='ogretmen.js'||(!types[path.extname(file)]&&!extras[file])){res.writeHead(404);return res.end('Bulunamadı.');}
    const content=fs.readFileSync(path.join(__dirname,file));res.writeHead(200,{'Content-Type':extras[file]||types[path.extname(file)]});res.end(req.method==='HEAD'?undefined:content);
  }catch(_){res.writeHead(404);res.end('Bulunamadı.');}
}).listen(port,'127.0.0.1',()=>console.log('Odak Bahçem: http://127.0.0.1:'+port+'/#hafta13'));
