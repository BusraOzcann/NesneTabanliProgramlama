window.H13Py=(()=>{
  const base='https://cdn.jsdelivr.net/pyodide/v0.26.4/full/';
  const code=`let py;self.onmessage=async({data:m})=>{try{if(m.init){importScripts(m.base+'pyodide.js');py=await loadPyodide({indexURL:m.base});py.runPython(m.harness);self.postMessage({ready:true});return;}let output='';py.setStdout({batched:s=>{output=(output+s+'\\n').slice(0,10000);}});py.setStderr({batched:s=>{output=(output+s+'\\n').slice(0,10000);}});py.globals.set('_H13_REQUEST',JSON.stringify(m));const result=JSON.parse(await py.runPythonAsync('_h13_dispatch(_H13_REQUEST)'));result.output=output;self.postMessage({result});}catch(e){self.postMessage({error:String(e.message||e).slice(0,8000)});}};`;
  let worker,pending,timer,harness,tail=Promise.resolve(),jobs=0,controller;
  function destroy(){clearTimeout(timer);worker?.terminate();worker=null;}
  function request(payload,ms){return new Promise((resolve,reject)=>{pending={resolve,reject};timer=setTimeout(()=>{pending=null;destroy();reject(new Error('Çalışma süresi doldu. Sonsuz döngü veya uzun işlem varsa kontrol et.'));},ms);worker.postMessage(payload);});}
  async function boot(){
    if(!harness){controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),20000);try{const r=await fetch('hafta13-kontrol.py?v=13.0',{signal:controller.signal});if(!r.ok)throw new Error('Python kontrol dosyası yüklenemedi.');harness=await r.text();}finally{clearTimeout(timeout);}}
    const url=URL.createObjectURL(new Blob([code],{type:'text/javascript'}));worker=new Worker(url);URL.revokeObjectURL(url);
    worker.onmessage=({data})=>{clearTimeout(timer);const p=pending;pending=null;if(!p)return;if(data.error){destroy();p.reject(new Error(data.error));}else p.resolve(data.result);};
    worker.onerror=()=>{const p=pending;pending=null;destroy();p?.reject(new Error('Python yüklenemedi. İnternet bağlantısını kontrol et.'));};
    await request({init:true,base,harness},90000);
  }
  return {call(payload){jobs++;const result=tail.then(async()=>{if(!worker)await boot();return request(payload,10000);});tail=result.catch(()=>{});return result.finally(()=>jobs--);},isBusy:()=>jobs>0,cancel(){controller?.abort();const p=pending;pending=null;destroy();p?.reject(new Error('Çalıştırma durduruldu.'));}};
})();
