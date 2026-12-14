/* Gerçek Python, ayrı Worker ve her çalıştırmada temiz öğrenci ortamı. */
window.H12Py = (() => {
  'use strict';
  const base='https://cdn.jsdelivr.net/pyodide/v0.26.4/full/';
  const workerSource=`let py;
self.onmessage=async({data:m})=>{
try{
 if(m.init){importScripts(m.base+'pyodide.js');py=await loadPyodide({indexURL:m.base});py.runPython(m.harness);self.postMessage({ready:true});return;}
 let output='';const append=s=>{output=(output+s+'\\n').slice(0,12000);};
 py.setStdout({batched:append});py.setStderr({batched:append});
 py.globals.set('_H12_SOURCE',m.source);py.globals.set('_H12_LEVEL',m.level);py.globals.set('_H12_CUSTOM',JSON.stringify(m.custom??null));
 const result=JSON.parse(await py.runPythonAsync('_h12_evaluate(_H12_SOURCE, _H12_LEVEL, json.loads(_H12_CUSTOM))'));
 result.output=output;py.globals.delete('_H12_SOURCE');self.postMessage({result});
}catch(e){self.postMessage({error:String(e.message||e).slice(0,8000)});}};`;
  let worker,pending,timer,harness,fetchController,running=false;
  const destroy=()=>{clearTimeout(timer);worker?.terminate();worker=null;};
  function request(data,ms){return new Promise((resolve,reject)=>{
    pending={resolve,reject};timer=setTimeout(()=>{pending=null;destroy();reject(new Error('Çalışma süresi doldu. Sonsuz döngü varsa kontrol et; ilk yüklemede internet bağlantını da denetle.'));},ms);worker.postMessage(data);
  });}
  async function boot(){
    if(!harness){fetchController=new AbortController();const r=await fetch('hafta12-kontrol.py?v=12.3',{signal:fetchController.signal});if(!r.ok)throw new Error('Kontrol dosyası yüklenemedi. Sayfayı yenile.');harness=await r.text();}
    const url=URL.createObjectURL(new Blob([workerSource],{type:'text/javascript'}));worker=new Worker(url);URL.revokeObjectURL(url);
    worker.onmessage=({data})=>{clearTimeout(timer);const p=pending;pending=null;if(!p)return;if(data.error){destroy();p.reject(new Error(data.error));}else p.resolve(data.result);};
    worker.onerror=()=>{const p=pending;pending=null;destroy();p?.reject(new Error('Python ortamı başlatılamadı. İnternet bağlantını kontrol et.'));};
    await request({init:true,base,harness},90000);
  }
  return {
    async evaluate(source,level,custom=null){if(running)throw new Error('Bir çalıştırma zaten sürüyor.');running=true;try{if(!worker)await boot();return await request({source,level,custom},8000);}finally{running=false;}},
    cancel(){fetchController?.abort();const p=pending;pending=null;destroy();p?.reject(new Error('Çalıştırma durduruldu.'));}
  };
})();
