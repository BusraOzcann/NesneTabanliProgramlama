// Yerel, yalnızca statik önizleme. Veri tabanı ve ders sunucusu değildir.
'use strict';
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8'};
const port=Number(process.env.H12_PORT||8122);
const server=http.createServer((req,res)=>{
  res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');
  try{
    if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);return res.end();}
    const url=new URL(req.url,'http://localhost');const file=url.pathname==='/'?'index.html':decodeURIComponent(url.pathname.slice(1));
    const isHarness=file==='hafta12-kontrol.py';
    if(file.includes('/')||file.includes('\\')||file==='ogretmen.js'||(!types[path.extname(file)]&&!isHarness)){res.writeHead(404);return res.end('Bulunamadı.');}
    const content=fs.readFileSync(path.join(__dirname,file));res.writeHead(200,{'Content-Type':isHarness?'text/plain; charset=utf-8':types[path.extname(file)]});res.end(req.method==='HEAD'?undefined:content);
  }catch(_){res.writeHead(404);res.end('Bulunamadı.');}
});
server.listen(port,'127.0.0.1',()=>console.log('Asansör Atölyesi: http://127.0.0.1:'+port+'/#hafta12'));
server.on('error',e=>{console.error('Önizleme başlatılamadı: '+e.message);process.exitCode=1;});
