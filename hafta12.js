window.Hafta12 = (() => {
  'use strict';
  const D=window.H12Ders,KEY='nyp-hafta12-asansor-v1';
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let root,source=D.starter,level=0,unlocked=0,passed=[],busy=false,last=null,events=[],playTimer,frame=0;
  let storageOK=true;
  try{
    const saved=JSON.parse(localStorage.getItem(KEY)||'null');
    if(saved&&typeof saved.source==='string'&&saved.source.length<=18000){source=saved.source;level=Math.max(0,Math.min(5,saved.level|0));unlocked=Math.max(level,Math.min(5,saved.unlocked|0));passed=Array.isArray(saved.passed)?saved.passed.filter(x=>Number.isInteger(x)&&x>=0&&x<=5):[];}
  }catch(_){storageOK=false;}
  const $=s=>root?.querySelector(s);
  function save(){try{localStorage.setItem(KEY,JSON.stringify({source,level,unlocked,passed}));storageOK=true;}catch(_){storageOK=false;}const e=$('#as-save');if(e)e.textContent=storageOK?'Bu tarayıcıya kaydedildi':'Kayıt kullanılamıyor; kodunu indir.';}
  function notice(text,error=false){const e=$('#as-notice');if(e){e.textContent=text;e.classList.toggle('as-error',error);}}
  function stop(){clearTimeout(playTimer);playTimer=null;}
  function steps(){return D.stages.map((s,i)=>`<button type="button" class="as-step ${passed.includes(i)?'as-done':''}" data-step="${i}" ${i>unlocked?'disabled':''} ${i===level?'aria-current="step"':''}><b>${passed.includes(i)?'✓':i+1}</b><span>${esc(s.title)}</span></button>`).join('');}
  function render(){
    stop();last=null;events=[];
    const s=D.stages[level];
    root.innerHTML=`<div class="as-shell"><header class="as-header"><div class="as-heading"><div class="as-mark" aria-hidden="true"><i></i><i></i></div><div><h1>Asansör Atölyesi</h1><p>12. hafta · Nesne durumu, çağrı kuyruğu ve bileşim</p></div></div><button type="button" data-action="home">Haftalara dön</button></header><nav class="as-steps" aria-label="Uygulama aşamaları">${steps()}</nav><div class="as-layout"><div><section class="as-task"><span class="as-kicker">Aşama ${level+1} / 6 · ${esc(s.concept)}</span><h2>${esc(s.title)}</h2><p>${esc(s.brief)}</p><ol class="as-rules">${s.rules.map(x=>`<li>${esc(x)}</li>`).join('')}</ol><details><summary>Örnek kullanım</summary><pre>${esc(s.example)}</pre></details><details><summary>Bir ipucu göster</summary><p>${esc(s.hint)}</p></details></section><section class="as-editor" aria-label="Python çalışma alanı"><div class="as-editor-bar"><label for="as-code" style="margin:0">asansor.py</label><small id="as-save"></small></div><div class="as-editor-body"><pre class="as-lines" id="as-lines" aria-hidden="true"></pre><textarea class="as-code" id="as-code" maxlength="18000" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off" aria-label="Python kodu">${esc(source)}</textarea></div><div class="as-editor-foot"><div class="as-buttons"><button type="button" class="as-primary" data-action="run">Kodu çalıştır ve kontrol et</button><button type="button" data-action="cancel" hidden>Durdur</button></div><button type="button" data-action="next" ${passed.includes(level)&&level<5?'':'disabled'}>${level===5?'Son aşamadasın':'Sonraki aşama'}</button></div></section><p class="as-notice" id="as-notice" role="status" aria-live="polite">Aynı kodu altı aşamada geliştireceksin. Her aşamada önceki davranışlar da kontrol edilir.</p><div id="as-results" class="as-results" aria-live="polite"></div></div><aside><section class="as-card"><div class="as-scene-head"><h3>Binada neler oluyor?</h3><span class="as-badge">Zemin + 5 kat</span></div><div class="as-building" aria-label="Asansörün konumunu gösteren bina"><div aria-hidden="true">${[5,4,3,2,1,0].map(i=>`<div class="as-floor">${i===0?'Z':i}</div>`).join('')}</div><div class="as-shafts" id="as-shafts"></div></div><p id="as-caption" class="as-caption" role="status">Kodunu çalıştırınca kabinin gerçek durumu burada görünecek.</p><div id="as-state" class="as-state"></div><button type="button" data-action="replay" disabled>Sahneyi yeniden oynat</button><div class="as-custom" ${level>=1?'':'hidden'}><label for="as-route">Kendi kat senaryon</label><input id="as-route" value="4, 1, 5" maxlength="40" inputmode="text" aria-describedby="as-route-help"><small id="as-route-help">0–5 arası katları virgülle ayır. En fazla 8 çağrı.</small><div class="as-buttons"><button type="button" data-action="scenario">Senaryoyu dene</button></div></div></section><section class="as-card"><span class="as-kicker">Bir dakika düşün</span><p style="margin-top:10px">${esc(s.question)}</p><small>Bu sorunun yanıtını kendi kodundan bir örnekle açıkla.</small></section><p><small>Çalışman bu tarayıcıda kalır. İlk Python yüklemesi internet gerektirir. Ders boyunca öğretmen oturumu gerekmez.</small></p></aside></div><footer class="as-footer"><div><span id="as-progress">${passed.length} / 6 aşama doğrulandı</span><br><small>PDF, son aşamadaki tüm kontroller geçince açılır.</small></div><div class="as-buttons"><button type="button" data-action="pdf" class="as-primary" ${canPdf()?'':'disabled'}>PDF çıktısı al</button><button type="button" data-action="download">Kodumu indir</button><button type="button" data-action="reset">Baştan başla</button></div></footer></div>`;
    // Mutlak konumlu bina satırlarını kapsayan katman tüm yüksekliği kaplar.
    const floorLayer=$('.as-building>div');floorLayer.style.height='100%';
    bind();lineNumbers();save();draw({label:'Kodunu çalıştırınca kabinin gerçek durumu burada görünecek.',lifts:[]});focusMethod(false);
  }
  function lineNumbers(){const text=$('#as-code'),gutter=$('#as-lines');if(!text||!gutter)return;gutter.textContent=Array.from({length:text.value.split('\n').length},(_,i)=>i+1).join('\n');gutter.scrollTop=text.scrollTop;}
  function focusMethod(focus=true){const e=$('#as-code'),index=source.indexOf('def '+D.stages[level].method+'(');if(index>=0){e.setSelectionRange(index,index);e.scrollTop=Math.max(0,(source.slice(0,index).split('\n').length-3)*24.5);if(focus)e.focus({preventScroll:true});lineNumbers();}}
  function canPdf(){return level===5&&[0,1,2,3,4,5].every(i=>passed.includes(i));}
  function updateSteps(){const nav=$('.as-steps');if(nav)nav.innerHTML=steps();const next=$('[data-action="next"]');if(next)next.disabled=busy||!passed.includes(level)||level===5;const progress=$('#as-progress');if(progress)progress.textContent=passed.length+' / 6 aşama doğrulandı';const pdf=$('[data-action="pdf"]');if(pdf)pdf.disabled=busy||!canPdf();}
  function setBusy(value){busy=value;$('#as-code').readOnly=value;root.querySelectorAll('button').forEach(b=>{if(b.dataset.action==='cancel')return;if(value)b.disabled=true;});$('[data-action="cancel"]').hidden=!value;if(!value){root.querySelectorAll('button').forEach(b=>b.disabled=false);updateSteps();$('[data-action="replay"]').disabled=!events.length;}}
  function checksHTML(checks){return checks.map(c=>`<div class="as-check ${c.ok?'':'as-fail'}"><span aria-hidden="true">${c.ok?'✓':'!'}</span><div><p>${esc(c.label)}</p>${!c.ok?`<small>${esc(c.detail)}</small>`:''}</div></div>`).join('');}
  function showResult(result){
    const box=$('#as-results');
    if(result.error){box.innerHTML=`<section class="as-card"><h3>Kod henüz çalışamadı</h3><p class="as-error">${esc(result.error)}</p><details><summary>Python hata ayrıntısı</summary><pre>${esc(result.detail)}</pre></details></section>`;return;}
    const checks=result.checks||[],current=checks.filter(c=>c.stage===level),earlier=checks.filter(c=>c.stage<level);
    const success=checks.length>0&&checks.every(c=>c.ok);
    box.innerHTML=`${success?`<div class="as-success"><strong>${level===5?'Bina çalışıyor. Altı aşamayı tamamladın.':'Bu aşama tamam. Sonraki aşamaya geçebilirsin.'}</strong><p style="margin:4px 0 0">${checks.length} davranış kontrolü geçti. ${level===5?'Kendi senaryonu dene ve kodunu indir.':'Aynı kodu geliştirmeye devam edeceğiz.'}</p></div>`:''}<section class="as-card"><div class="as-scene-head"><h3>Davranış kontrolleri</h3><small>${checks.filter(c=>c.ok).length} / ${checks.length} geçti</small></div>${checksHTML(current)}${earlier.length?`<details ${earlier.some(c=>!c.ok)?'open':''}><summary>Önceki aşamaların ${earlier.length} kontrolü</summary>${checksHTML(earlier)}</details>`:''}${result.sceneError?`<p class="as-error">Sahne tamamlanamadı: ${esc(result.sceneError)}</p>`:''}${result.output?`<details open><summary>Python çıktısı</summary><pre>${esc(result.output)}</pre></details>`:''}</section>`;
  }
  function draw(event){
    const lifts=Array.isArray(event.lifts)?event.lifts.slice(0,2):[],holder=$('#as-shafts');
    if(!lifts.length){holder.innerHTML='<div class="as-shaft"><div class="as-cabin as-placeholder" aria-label="Temsili kabin; henüz nesne durumu yok"><span>A · bekliyor</span></div></div>';}
    else if(holder.children.length!==lifts.length||holder.querySelector('.as-placeholder'))holder.innerHTML=lifts.map((_,i)=>`<div class="as-shaft"><div class="as-cabin ${i?'as-b':''}"><span></span></div></div>`).join('');
    lifts.forEach((lift,i)=>{const cabin=holder.children[i].firstElementChild;const raw=Number(lift.kat),floor=Number.isFinite(raw)?Math.max(0,Math.min(5,raw)):0;cabin.style.bottom=`calc(${floor*100/6}% + 5px)`;cabin.querySelector('span').textContent=lift.ad+' · '+lift.yolcu+' kişi';cabin.setAttribute('aria-label',`${lift.ad} kabini, ${lift.kat}. kat, ${lift.yolcu} yolcu`);});
    $('#as-caption').textContent=event.label;
    $('#as-state').innerHTML=lifts.map(l=>`<div class="as-state-row"><b>Kabin ${esc(l.ad)}</b><span>Kat ${esc(l.kat)} · ${esc(l.yolcu)} / ${esc(l.kapasite)} kişi</span></div><div class="as-state-row"><span>Çağrı sırası</span><div class="as-queue">${l.cagrilar?.length?l.cagrilar.map(c=>`<span>${esc(c)}</span>`).join(''):'<span>Boş</span>'}</div></div>`).join('')||'<span>Henüz nesne durumu yok.</span>';
  }
  function play(){stop();frame=0;if(!events.length)return;const advance=()=>{if(root.hidden)return stop();draw(events[frame]);frame++;if(frame<events.length)playTimer=setTimeout(advance,1100);};advance();}
  async function run(custom=null){
    if(busy)return;stop();source=$('#as-code').value;save();setBusy(true);notice('Python hazırlanıyor ve kodun çalıştırılıyor. İlk yükleme biraz sürebilir…');
    try{
      const result=await window.H12Py.evaluate(source,level,custom);last=result;
      if(custom===null){
        const checks=result.checks||[];
        const later=checks.length&&checks.every(c=>c.ok)?passed.filter(i=>i>level):[];
        passed=[...later,...Array.from({length:level+1},(_,i)=>i).filter(i=>{const subset=checks.filter(c=>c.stage===i);return subset.length>0&&subset.every(c=>c.ok);})];
        if(checks.length&&checks.every(c=>c.ok)&&!result.error)unlocked=Math.max(unlocked,Math.min(5,level+1));
        showResult(result);save();
      }
      events=Array.isArray(result.events)?result.events:[];
      if(events.length)play();else draw({label:'Nesne durumu oluşturulamadı. Eksik özellikleri ve hata mesajını kontrol et.',lifts:[]});
      if(custom!==null)notice(result.error||result.sceneError||'Senaryon kendi kodunla çalıştırıldı. Bu deneme aşama kontrollerini değiştirmez.',!!(result.error||result.sceneError));
      else notice(result.error?'Python hatasını düzeltip yeniden dene.':(result.checks||[]).every(c=>c.ok)?'Kontroller tamamlandı.':'Bazı davranışlar beklenenden farklı. Aşağıdaki geri bildirimlere bak.',!!result.error);
    }catch(e){notice(e.message,true);}finally{setBusy(false);}
  }
  function reportSVG(result){
    const rows=result.checks.map((c,i)=>`<text x="52" y="${138+i*36}" font-family="Arial, sans-serif" font-size="22" fill="#173c36">${i+1}. ${esc(c.label)} — GEÇTİ</text>`).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" width="1500" height="850" viewBox="0 0 1500 850"><rect width="1500" height="850" fill="#f5f8f7"/><text x="52" y="62" font-family="Arial, sans-serif" font-size="34" font-weight="bold" fill="#12685f">Asansör Atölyesi · Son kontrol raporu</text><text x="52" y="100" font-family="Arial, sans-serif" font-size="22" fill="#53646b">6 aşama tamamlandı · ${result.checks.length} / ${result.checks.length} kontrol geçti</text>${rows}</svg>`;
  }
  async function exportPdf(){
    if(busy)return;
    if(!canPdf()){notice('PDF için son aşamadaki tüm kontrolleri tamamlamalısın.',true);return;}
    if(!window.NYPPdf){notice('PDF modülü yüklenemedi. Sayfayı yenile.',true);return;}
    setBusy(true);notice('PDF öncesinde son kodun yeniden kontrol ediliyor…');
    try{
      const result=await window.H12Py.evaluate(source,5);
      const checks=result.checks||[];
      if(result.error||result.sceneError||checks.length!==18||checks.some(c=>!c.ok)){
        passed=[];save();showResult(result);notice('Son kod tüm kontrolleri geçemedi. PDF kilitli; hataları düzeltip yeniden çalıştır.',true);return;
      }
      const finalLifts=result.events.at(-1)?.lifts||[];
      const r=await window.NYPPdf.exportUML({title:'Asansör Atölyesi · Sınıf Diyagramı',week:'12. Hafta',...result.uml,code:source,require:true,filename:'hafta12-asansor',
        scene:{svg:reportSVG(result),title:'Son kontrol raporu',pageTitle:'Tamamlama raporu',heading:'Uygulama özeti',story:[
          'Altı aşamalı uygulamanın 18 davranış kontrolü bu PDF alınmadan hemen önce öğrencinin son koduyla yeniden çalıştırıldı ve tamamı geçti.',
          'Asansor sınıfında kat değişimi, kapasite kontrolü ve çağrı kuyruğu; Bina sınıfında en yakın kabine yönlendirme tamamlandı.',
          'Son deneme durumu: '+finalLifts.map(a=>`${a.ad} kabini ${a.kat}. katta, ${a.yolcu} yolcu`).join('; ')+'.'
        ]}});
      if(!r.ok){if(!r.cancelled)notice(r.msg||'PDF oluşturulamadı.',true);else notice('PDF işlemi iptal edildi.');}
      else notice(r.pdf?'Okul numaranın bulunduğu PDF indirildi.':r.msg,!r.pdf);
    }catch(e){notice(e.message||'PDF oluşturulamadı.',true);}finally{setBusy(false);}
  }
  function bind(){
    root.addEventListener('click',onClick);
    const editor=$('#as-code');
    editor.addEventListener('input',()=>{source=editor.value;passed=[];last=null;stop();events=[];$('#as-results').replaceChildren();$('[data-action="replay"]').disabled=true;notice('Kod değişti. Kontrolleri yeniden çalıştır.');lineNumbers();updateSteps();save();});
    editor.addEventListener('scroll',lineNumbers);
    editor.addEventListener('keydown',e=>{if(e.key==='Tab'){e.preventDefault();editor.setRangeText('    ',editor.selectionStart,editor.selectionEnd,'end');editor.dispatchEvent(new Event('input'));}if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();run();}});
  }
  function onClick(e){
    const b=e.target.closest('button');if(!b||b.disabled)return;
    if(b.dataset.step!==undefined){if(busy)return;const next=+b.dataset.step;if(next>unlocked)return;level=next;save();root.removeEventListener('click',onClick);render();return;}
    const a=b.dataset.action;
    if(a==='run')run();
    if(a==='cancel')window.H12Py.cancel();
    if(a==='home'){stop();window.NYP?.home();}
    if(a==='replay')play();
    if(a==='next'&&passed.includes(level)&&level<5){level++;save();root.removeEventListener('click',onClick);render();focusMethod();}
    if(a==='scenario'){
      const parts=$('#as-route').value.split(',').map(s=>s.trim());
      if(parts.length<1||parts.length>8||parts.some(x=>!/^[0-5]$/.test(x))){notice('Senaryo için 0–5 arası en fazla 8 kat yaz. Örnek: 4, 1, 5',true);return;}
      run(parts.map(Number));
    }
    if(a==='pdf')exportPdf();
    if(a==='download'){
      const url=URL.createObjectURL(new Blob([source],{type:'text/x-python;charset=utf-8'}));const link=document.createElement('a');link.href=url;link.download='hafta12-asansor.py';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
    }
    if(a==='reset'&&confirm('Bu uygulamadaki kodun ve ilerlemen sıfırlanacak. Saklamak istiyorsan önce Kodumu indir düğmesini kullan. Baştan başlansın mı?')){source=D.starter;level=0;unlocked=0;passed=[];save();root.removeEventListener('click',onClick);render();}
  }
  return {mount(el){root=el;render();},refresh(){if(root)save();}};
})();
