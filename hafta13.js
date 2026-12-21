window.Hafta13=(()=>{
  'use strict';
  const KEY='nyp-hafta13-odak-bahcem-v1',R=window.H13Render,esc=R.esc,E=window.H13Egitim;
  let root,D,S,loading=false,busy=false,hasPreview=false,epoch=0,clock,lastClock=0,lastResult=null;
  const $=s=>root?.querySelector(s);
  const ids=()=>D.stages.map(s=>s.id);
  const stage=()=>D.stages[S.active];
  const complete=()=>S.active===6&&ids().every(id=>S.passed.includes(id));
  function save(){try{localStorage.setItem(KEY,JSON.stringify(S));if($('#g-save'))$('#g-save').textContent='Otomatik kaydedildi';}catch(_){if($('#g-save'))$('#g-save').textContent='Kayıt kullanılamıyor; bu sekmeyi açık tut.';}}
  function notice(text,error=false){const el=$('#g-notice');if(el){el.textContent=text;el.classList.toggle('g-error',error);}}
  function source(){return S.active<3?S.labs[S.active]:S.files[S.tab];}
  function navigation(){return D.stages.map((s,i)=>`${i===0?'<p class="g-nav-group">ÖNCE KEŞFET</p>':i===3?'<p class="g-nav-group g-app-label">SONRA KENDİN YAP</p>':''}<button type="button" class="g-step ${S.passed.includes(s.id)?'g-done':''}" data-step="${i}" ${i>S.unlocked?'disabled':''} ${i===S.active?'aria-current="step"':''}><b>${S.passed.includes(s.id)?'✓':i+1}</b><span>${esc(s.title)}</span></button>`).join('')+'<p class="g-side-note">Her tıklamanın arkasında senin Python kodun var.</p>';}
  const illustration=`<svg viewBox="0 0 220 190" aria-hidden="true"><circle cx="110" cy="90" r="76" fill="#e4efdf"/><circle cx="165" cy="42" r="19" fill="#f3d58a"/><path d="M77 127H143L135 173H85Z" fill="#c98560"/><rect x="72" y="122" width="76" height="14" rx="4" fill="#dfa782"/><path d="M110 125V66" fill="none" stroke="#39765a" stroke-width="7" stroke-linecap="round"/><ellipse cx="90" cy="83" rx="26" ry="12" transform="rotate(30 90 83)" fill="#39765a"/><ellipse cx="130" cy="66" rx="25" ry="13" transform="rotate(-28 130 66)" fill="#80ae81"/></svg>`;
  function emptyPreview(){return `<div class="g-empty">${illustration}<p>Bir satır kod.<br>Bahçene açılan ilk pencere.</p><small>Kodunu çalıştırınca önizleme burada açılır.</small></div>`;}
  function render(){
    E.stop();epoch++;hasPreview=false;lastResult=null;const t=stage();
    root.innerHTML=`<div class="g-shell"><header class="g-header"><div class="g-brand"><div class="g-logo" aria-hidden="true">🌱</div><div><h1>Odak Bahçem</h1><p>13. hafta · Python ile kendi masaüstü uygulaman</p></div></div><button type="button" data-action="home">Haftalara dön</button></header><div class="g-layout"><nav class="g-nav" aria-label="Ders adımları">${navigation()}</nav><main><section class="g-task"><span class="g-kicker">${esc(t.phase)} · ${S.active+1} / 7</span><h2>${esc(t.title)}</h2><p>${esc(t.brief)}</p><small>${esc(t.concept)}</small>${E.introduction(t.id)}<ol>${t.rules.map(s=>`<li>${esc(s)}</li>`).join('')}</ol>${E.hints(t.id,t.hint)}<details><summary>Burada ne öğreniyorum?</summary><p>${esc(t.explain)}</p></details></section>${E.markup()}${S.active>=3?`<div class="g-tabs" role="tablist" aria-label="MVC kaynak dosyaları">${Object.keys(S.files).map(f=>`<button type="button" role="tab" class="g-tab" data-tab="${f}" aria-selected="${S.tab===f}">${esc(f)} · ${f==='model.py'?'Model':f==='view.py'?'View':'Controller'}</button>`).join('')}</div>`:''}<section class="g-editor" aria-label="Python çalışma alanı"><div class="g-editor-bar"><label for="g-code">${S.active<3?'laboratuvar.py':esc(S.tab)}</label><small id="g-save"></small></div><div class="g-editor-body"><pre class="g-lines" id="g-lines" aria-hidden="true"></pre><textarea id="g-code" class="g-code" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" maxlength="22000" wrap="off" aria-label="Python kodu">${esc(source())}</textarea></div><div class="g-editor-actions"><div class="g-buttons"><button type="button" class="g-primary" data-action="run">Çalıştır ve dene</button><button type="button" data-action="cancel" hidden>Durdur</button></div><button type="button" data-action="next" ${S.unlocked>S.active&&S.active<6?'':'disabled'}>${S.active===6?'Son adımdasın':'Sonraki adım'}</button></div></section><p class="g-notice" id="g-notice" role="status" aria-live="polite">${S.active<3?'Soldaki kodu değiştir, çalıştır ve sağdaki pencereyi kullan.':'Üç dosya tek uygulamayı oluşturur. Bu adımın ilgili dosyası otomatik açıldı.'}</p><div id="g-results" class="g-results"></div><section class="g-export"><h3>Bahçeni yanında götür</h3><small>Yedi adım tamamlanınca Python uygulamanın ZIP paketi ve okul numaralı PDF açılır.</small><div class="g-buttons"><button type="button" class="g-primary" data-action="zip" ${complete()?'':'disabled'}>Masaüstü uygulamamı indir</button><button type="button" data-action="pdf" ${complete()?'':'disabled'}>PDF çıktısı al</button></div><details><summary>Bilgisayarımda nasıl açacağım?</summary><p>ZIP'in tamamını çıkar. Python ve Tkinter bulunan bilgisayarında klasör içindeki <code>main.py</code> dosyasını çalıştır. Paket, senin Model, View ve Controller kodlarını içerir. Ayrıntılı yönerge de pakette bulunur.</p><p>Bu bir Python kaynak paketi; bağımsız .exe veya .app dosyası değildir.</p></details></section></main><aside class="g-preview"><section class="g-card"><div class="g-preview-heading"><h3>Penceren burada</h3><span class="g-badge" id="g-preview-badge">Önizleme</span></div><div class="g-window"><div class="g-window-chrome"><i></i><i></i><i></i><span id="g-window-title">Odak Bahçem</span></div><div id="g-surface" class="g-surface">${emptyPreview()}</div></div><p class="g-preview-caption" id="g-preview-caption">Önizlemedeki düğmeler kendi Python fonksiyonlarını çalıştırır.</p><div class="g-preview-controls"><small>Canvas, etiketler ve düğmeler</small><button type="button" data-action="minute" ${S.active>=3?'':'hidden'} disabled>1 dakika ilerlet</button></div></section><section class="g-card"><span class="g-kicker">Birlikte çalışan üç parça</span><div class="g-mvc"><div><b>Model</b>Ne biliyorum?</div><div><b>View</b>Ne gösteriyorum?</div><div><b>Controller</b>Olayda ne yapıyorum?</div></div><p style="font-size:.875rem;margin:14px 0 0">Süre Model'de saklanır. View onu gösterir. Controller, tıklamayı ve saniye olayını karşılar.</p></section><p><small>Tarayıcıdaki pencere bir Tkinter önizlemesidir. Masaüstüne indirdiğinde uygulama gerçek bir pencere açar. İlk Python yüklemesi internet gerektirir.</small></p></aside></div><footer class="g-footer"><span id="g-progress">${S.passed.length} / 7 adım tamamlandı</span><button type="button" data-action="reset">Çalışmamı sıfırla</button></footer></div>`;
    E.mount($('.g-learning'),t.id);bindEditor();lineNumbers();focusMethod(false);save();
  }
  function updateControls(){
    if(!D)return;
    const nav=$('.g-nav');if(nav)nav.innerHTML=navigation();
    root.querySelectorAll('[data-action="zip"],[data-action="pdf"]').forEach(b=>b.disabled=busy||!complete());
    const next=$('[data-action="next"]');if(next)next.disabled=busy||S.active===6||S.unlocked<=S.active;
    const minute=$('[data-action="minute"]');if(minute)minute.disabled=busy||!hasPreview;
    const progress=$('#g-progress');if(progress)progress.textContent=S.passed.length+' / 7 adım tamamlandı';E.sync();
  }
  function setBusy(value){busy=value;$('#g-code').readOnly=value;root.querySelectorAll('button').forEach(b=>b.disabled=value);$('[data-action="cancel"]').hidden=!value;$('[data-action="cancel"]').disabled=false;if(!value)updateControls();}
  function lineNumbers(){const e=$('#g-code'),n=$('#g-lines');if(e&&n){n.textContent=e.value.split('\n').map((_,i)=>i+1).join('\n');n.scrollTop=e.scrollTop;}}
  function focusMethod(focus=true){const name=stage().method,e=$('#g-code');if(!name||!e)return;const at=e.value.indexOf('def '+name+'(');if(at>=0){e.setSelectionRange(at,at);e.scrollTop=Math.max(0,(e.value.slice(0,at).split('\n').length-3)*25.2);if(focus)e.focus({preventScroll:true});lineNumbers();}}
  function invalidate(){
    epoch++;hasPreview=false;lastResult=null;
    if(S.active<3)S.passed=S.passed.filter(id=>id!=='lab'+S.active);
    else S.passed=S.passed.filter(id=>id.startsWith('lab'));
    $('#g-results').replaceChildren();$('#g-surface').inert=true;$('#g-preview-badge').textContent='Kod değişti';$('#g-preview-caption').textContent='Yeni kodu görmek için Çalıştır ve dene düğmesine bas.';notice('Kod değişti. Kontrolleri yeniden çalıştır.');updateControls();save();
  }
  function bindEditor(){
    const e=$('#g-code');
    e.addEventListener('input',()=>{if(S.active<3)S.labs[S.active]=e.value;else S.files[S.tab]=e.value;lineNumbers();invalidate();});
    e.addEventListener('scroll',lineNumbers);
    e.addEventListener('keydown',ev=>{if(ev.key==='Tab'){ev.preventDefault();e.setRangeText('    ',e.selectionStart,e.selectionEnd,'end');e.dispatchEvent(new Event('input'));}if((ev.ctrlKey||ev.metaKey)&&ev.key==='Enter'){ev.preventDefault();run();}});
  }
  function preview(data){
    if(!data||data.closed){hasPreview=false;$('#g-surface').innerHTML='<div class="g-empty"><p>Pencere kapalı. Kodu yeniden çalıştır.</p></div>';return;}
    const focused=document.activeElement,entryId=focused?.dataset?.entry,buttonId=focused?.dataset?.widget,selection=entryId?[focused.selectionStart,focused.selectionEnd]:null;
    hasPreview=true;$('#g-window-title').textContent=data.title;$('#g-surface').innerHTML=R.widget(data.tree);$('#g-surface').inert=false;$('#g-preview-badge').textContent='Kendi kodun';$('#g-preview-caption').textContent=S.active<3?'Pencereni kullan; tıklamalar Python callback’lerine gider.':'Sayaç bu sekme açıkken ilerler. 1 dakika ilerlet, beklemeden aynı olayları çalıştırır.';lastClock=performance.now();
    if(entryId||buttonId){const next=[...$('#g-surface').querySelectorAll('[data-entry],[data-widget]')].find(el=>entryId?el.dataset.entry===entryId:el.dataset.widget===buttonId);if(next){next.focus({preventScroll:true});if(selection)next.setSelectionRange(...selection);}}
    const minute=$('[data-action="minute"]');if(minute)minute.disabled=busy;
  }
  function checkRows(rows){return rows.map(c=>`<div class="g-check ${c.ok?'':'g-fail'}"><span>${c.ok?'✓':'!'}</span><div><p>${esc(c.label)}</p>${c.detail?`<small>${esc(c.detail)}</small>`:''}</div></div>`).join('');}
  function results(r){
    const target=$('#g-results');
    if(r.error){target.innerHTML=`<section class="g-card"><h3>Python bir soruna rastladı</h3><pre>${esc(r.error)}</pre>${r.detail?`<details><summary>Hata ayrıntısı</summary><pre>${esc(r.detail)}</pre></details>`:''}</section>`;return;}
    const rows=r.checks||[],current=rows.filter(c=>c.stage===stage().id),previous=rows.filter(c=>c.stage!==stage().id),ok=rows.length>0&&rows.every(c=>c.ok);
    target.innerHTML=`${ok?`<div class="g-success"><strong>${S.active===6?'Bahçen hazır. Artık kendi bilgisayarına götürebilirsin.':'Bu adım tamamlandı. Yeni bir şey öğrendin.'}</strong><p style="margin:5px 0 0">${S.active===6?'Model, View ve Controller birlikte çalışıyor. ZIP ve PDF düğmeleri açıldı.':'Sağdaki pencereyi dene; ardından sonraki adıma geç.'}</p></div>`:''}<section class="g-card"><h3>${rows.filter(c=>c.ok).length} / ${rows.length} davranış kontrolü geçti</h3>${checkRows(current)}${previous.length?`<details ${previous.some(c=>!c.ok)?'open':''}><summary>Önceki adımların kontrolleri</summary>${checkRows(previous)}</details>`:''}${r.previewError?`<p class="g-notice g-error">Önizleme: ${esc(r.previewError)}</p>`:''}${r.output?`<details open><summary>Python çıktısı</summary><pre>${esc(r.output)}</pre></details>`:''}</section>`;
  }
  async function evaluate(step=S.active){return window.H13Py.call({action:'check',step,labs:S.labs,files:S.files,helper:D.helper});}
  function accept(r){
    lastResult=r;const rows=r.checks||[],present=[...new Set(rows.map(c=>c.stage))];
    for(const id of present){S.passed=S.passed.filter(v=>v!==id);if(rows.filter(c=>c.stage===id).every(c=>c.ok))S.passed.push(id);}
    if(rows.length&&rows.every(c=>c.ok)&&!r.error)S.unlocked=Math.max(S.unlocked,Math.min(6,S.active+1));
    if(r.error)S.passed=S.passed.filter(id=>id.startsWith('lab')&&S.active>=3);
    results(r);if(r.preview)preview(r.preview);else{hasPreview=false;$('#g-surface').innerHTML=emptyPreview();}
    updateControls();save();
  }
  async function run(){
    if(busy)return;epoch++;hasPreview=false;setBusy(true);notice('Python hazırlanıyor; kodun ve olaylar kontrol ediliyor. İlk yükleme biraz sürebilir…');
    try{const r=await evaluate();accept(r);notice(r.error?'Hata mesajını inceleyip yeniden dene.':r.checks?.every(c=>c.ok)?'Kontroller tamam. Şimdi pencereni kullanabilirsin.':'Bazı davranışlar beklenenden farklı. Geri bildirimleri incele.',!!r.error);}catch(e){notice(e.message,true);}finally{setBusy(false);}
  }
  async function event(payload){
    if(busy||!hasPreview)return;const current=epoch;
    try{const r=await window.H13Py.call(payload);if(current!==epoch)return;if(r.error){hasPreview=false;notice(r.error,true);$('#g-surface').inert=true;return;}if(payload.action!=='entry')preview(r.preview);}catch(e){hasPreview=false;notice(e.message,true);}
  }
  async function tick(){
    if(!root||root.hidden||document.hidden||busy||!hasPreview||S.active<3){lastClock=performance.now();return;}
    if(window.H13Py.isBusy())return;
    const elapsed=Math.floor(performance.now()-lastClock);if(elapsed<900)return;
    await event({action:'advance',ms:Math.min(60000,elapsed)});
  }
  function download(blob,name){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);}
  async function exportWork(kind){
    if(busy)return;if(!complete()){notice('İndirmek için yedi adımın kontrollerini tamamla.',true);return;}
    epoch++;hasPreview=false;setBusy(true);notice('Son kodun teslim öncesinde yeniden kontrol ediliyor…');
    try{
      const r=await evaluate(6);accept(r);
      if(r.error||r.previewError||r.checks?.length!==21||r.checks.some(c=>!c.ok)){notice('Son kod bütün kontrolleri geçemedi. Geri bildirimleri düzeltip yeniden dene.',true);return;}
      if(kind==='zip'){
        const files={};for(const [name,src]of Object.entries(S.files))files['OdakBahcem/'+name]=src;
        files['OdakBahcem/bahce_cizim.py']=D.helper;files['OdakBahcem/main.py']=D.main;files['OdakBahcem/BENI_OKU.txt']=D.readme;
        download(window.H13Zip.make(files),'odak-bahcem.zip');notice('Python uygulamanın ZIP paketi indirildi. Tüm dosyaları aynı klasöre çıkar.');
      }else{
        if(!window.NYPPdf)throw new Error('Ortak PDF modülü yüklenemedi. Sayfayı yenile.');
        const canvas=R.findCanvas(r.report?.tree||r.preview.tree);
        const code=S.labs.map((src,i)=>`# GUI LABORATUVARI ${i+1}\n${src}`).concat(Object.entries(S.files).map(([name,src])=>`# DOSYA: ${name}\n${src}`)).join('\n\n');
        const result=await window.NYPPdf.exportUML({title:'Odak Bahçem · MVC tasarımı',week:'13. Hafta',...r.uml,code,require:true,filename:'hafta13-odak-bahcem',scene:{svg:canvas?R.canvas(canvas):'<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"/>',title:'Kendi Python kodumdan bahçem',pageTitle:'Uygulama raporu',heading:'Neler geliştirdim?',story:[
          'Üç GUI laboratuvarını ve dört uygulama adımını tamamladım. Son kodum PDF alınmadan önce 21 davranış kontrolünden geçti.',
          'OdakModeli süre ve oturum bilgisini saklar; BahceGorunumu arayüzü çizer; BahceDenetleyici düğmeler ve after olaylarını yönetir.',
          'Bu bahçe, kodumun bir dakikalık örnek oturumu tamamladığı durumdan çizildi. Masaüstü ZIP paketi aynı Model, View ve Controller dosyalarını içerir.'
        ]}});
        notice(result.cancelled?'PDF işlemi iptal edildi.':result.pdf?'Okul numaralı PDF indirildi.':result.msg||'PDF oluşturulamadı.',!result.ok);
      }
    }catch(e){notice(e.message,true);}finally{setBusy(false);}
  }
  function onClick(e){
    const b=e.target.closest('button');if(!b||b.disabled)return;
    if(b.dataset.step!==undefined){if(busy)return;S.active=+b.dataset.step;S.tab=stage().file in S.files?stage().file:'model.py';save();render();return;}
    if(b.dataset.tab){if(busy)return;S.tab=b.dataset.tab;render();return;}
    if(b.dataset.widget){event({action:'click',id:b.dataset.widget});return;}
    const a=b.dataset.action;
    if(a==='run')run();if(a==='cancel')window.H13Py.cancel();
    if(a==='minute')event({action:'advance',ms:60000});
    if(a==='home'){E.stop();hasPreview=false;epoch++;window.NYP?.home();}
    if(a==='next'&&S.active<6&&S.active<S.unlocked){S.active++;S.tab=stage().file in S.files?stage().file:'model.py';save();render();focusMethod();}
    if(a==='zip'||a==='pdf')exportWork(a);
    if(a==='reset'&&confirm('Bu haftanın kodları ve ilerlemesi sıfırlansın mı? Önceki haftalar etkilenmez.')){S=fresh();save();render();}
  }
  function fresh(){return {active:0,unlocked:0,passed:[],labs:D.labs.slice(),files:{...D.files},tab:'model.py'};}
  async function load(){
    if(loading)return;loading=true;root.innerHTML='<div class="g-loading"><h1>Bir tohumla başlıyoruz 🌱</h1><p>Odak Bahçem hazırlanıyor…</p></div>';
    try{
      const response=await fetch('hafta13-ders.json?v=13.0');if(!response.ok)throw new Error('Ders dosyası yüklenemedi.');D=await response.json();S=fresh();
      try{const saved=JSON.parse(localStorage.getItem(KEY)||'null');if(saved&&Array.isArray(saved.labs)&&saved.labs.length===3&&saved.labs.every(x=>typeof x==='string'&&x.length<=22000)&&Object.keys(D.files).every(k=>typeof saved.files?.[k]==='string'&&saved.files[k].length<=22000))S={...S,...saved,active:Math.max(0,Math.min(6,saved.active|0)),unlocked:Math.max(0,Math.min(6,saved.unlocked|0)),passed:Array.isArray(saved.passed)?ids().filter(id=>saved.passed.includes(id)):[],tab:saved.tab in D.files?saved.tab:'model.py'};}catch(_){}
      root.addEventListener('click',onClick);
      root.addEventListener('input',e=>{if(e.target.dataset.entry&&hasPreview)event({action:'entry',id:e.target.dataset.entry,value:e.target.value});});
      render();clearInterval(clock);lastClock=performance.now();clock=setInterval(tick,1000);
    }catch(e){root.innerHTML=`<div class="g-loading"><h1>Bahçeye ulaşılamadı</h1><p>${esc(e.message)}</p><button type="button" id="g-retry">Yeniden dene</button></div>`;$('#g-retry').addEventListener('click',load);}finally{loading=false;}
  }
  return {mount(el){root=el;load();},refresh(){if(D)save();else load();}};
})();
