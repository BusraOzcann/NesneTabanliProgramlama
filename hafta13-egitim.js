/* Kod editöründen ve değerlendirmeden bağımsız, adım adım öğrenme sahneleri. */
window.H13Egitim=(()=>{
  'use strict';
  const esc=window.H13Render.esc,V=window.H13RehberVeri;
  const topics=[['gui','Pencere'],['event','Olay'],['entry','Girdi'],['view','View kur'],['mvc','Controller + MVC'],['after','Zamanlayıcı']];
  let root,topic='gui',frame=0,timer=null,action='baslat',wrong=false,name='Fıstık',seconds=65,clicks=0;
  const $=s=>root?.querySelector(s);
  const reduced=()=>window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const hintCode=(id,code)=>id.startsWith('app')?code.split('\n').map(line=>line?(' '.repeat(code.startsWith('def ')?4:8)+line):'').join('\n'):code;
  const clock=n=>`${String(Math.floor(n/60)).padStart(2,'0')}:${String(n%60).padStart(2,'0')}`;
  function introduction(id){const d=V[id];if(!d)return '';return `<div class="g-primer">${d.paragraphs.map(p=>`<p>${esc(p)}</p>`).join('')}<details><summary>Bu adımdaki kelimeleri tanı</summary><dl>${d.glossary.map(([word,meaning])=>`<div><dt>${esc(word)}</dt><dd>${esc(meaning)}</dd></div>`).join('')}</dl></details></div>`;}
  function hints(id,fallback){const d=V[id];if(!d)return `<details><summary>Bir ipucu göster</summary><p>${esc(fallback)}</p></details>`;return `<details class="g-help"><summary>Takıldım: adım adım yardım</summary><p>İhtiyacın oldukça sıradaki ipucunu aç. ${id.startsWith('app')?'Sınıf içindeki def satırı 4, metot gövdesi en az 8 boşlukla başlar. Örneklerde bu girintiler gösterildi.':'Fonksiyon gövdesindeki satırlar def satırından bir girinti içeride olmalıdır.'} Örnekleri dosyandaki ilgili bölüme uygula.</p>${d.hints.map((h,i)=>`<details class="g-hint"><summary>${i+1}. ${esc(h.title)}</summary><p>${esc(h.text)}</p><pre><code>${esc(hintCode(id,h.code))}</code></pre></details>`).join('')}<details class="g-hint"><summary>Sık yapılan hatalar</summary><ul>${d.mistakes.map(m=>`<li>${esc(m)}</li>`).join('')}</ul></details></details>`;}
  function markup(){return `<details class="g-learning" open><summary>Kod yazmadan keşfet: hareketli anlatım</summary><div class="g-learning-inner"><p class="g-learn-intro">Bir konu seç, adımları oynat veya tek tek ilerlet. Her adımda çalışan satırı ve değişen nesneyi birlikte izle.</p><div class="g-learn-tabs" role="tablist" aria-label="Öğrenme konuları">${topics.map(([id,label])=>`<button type="button" role="tab" data-guide-topic="${id}">${label}</button>`).join('')}</div><div id="g-guide-panel" role="tabpanel" aria-label="Öğrenme canlandırması"><div id="g-guide-options" class="g-guide-options"></div><div id="g-guide-scene" class="g-guide-scene"></div><div class="g-guide-caption" role="status" aria-live="polite"><b id="g-guide-title"></b><p id="g-guide-caption"></p></div><div class="g-guide-controls"><button type="button" data-guide="play" aria-pressed="false">Oynat</button><button type="button" data-guide="next">Bir adım ilerle</button><button type="button" data-guide="reset">Başa al</button><span id="g-guide-count"></span></div><div class="g-guide-code-head"><b id="g-guide-code-title">Öğretici örnek</b><small>Vurgulu satırı sahnedeki adımla karşılaştır.</small></div><pre class="g-guide-code" id="g-guide-code" aria-label="Canlandırmada izlenen Python örneği"></pre><p class="g-guide-note">Bu öğrenme sahnesi bir anlatım canlandırmasıdır. Kendi Python kodunu aşağıdaki editörde çalıştırırsın.</p><details class="g-guide-assembly"><summary>Bu sınıflar nerede bir araya geliyor?</summary><p>Bağlantı main.py içinde kurulur. Önce pencere, Model ve View nesneleri oluşturulur. Sonra mevcut Model ve View, Controller'a verilir. Controller aynı nesneler üzerinde çalışır. En sonda olay döngüsü başlar.</p><pre><code>import tkinter as tk
from model import OdakModeli
from view import BahceGorunumu
from controller import BahceDenetleyici

pencere = tk.Tk()
model = OdakModeli(25)
view = BahceGorunumu(pencere)
controller = BahceDenetleyici(model, view)
pencere.mainloop()</code></pre><p>ZIP içindeki main.py bu bağlantıyı hazır kurar. View widget'ları oluşturur, Controller callback'leri bağlar, Model süre bilgisini saklar.</p></details></div></div></details>`;}
  function mvcScene(f){
    const paused=action==='duraklat',reset=action==='sifirla',tick=action==='tik';
    const initial=paused||reset||tick?65:120;
    const modelChanged=reset?f>=3:f>=2,viewChanged=(paused||reset)?f>=4:f>=3;
    const modelSeconds=reset&&modelChanged?120:tick&&modelChanged?64:initial;
    const modelActive=action==='baslat'?modelChanged:paused||reset?!modelChanged:true;
    const shown=viewChanged?modelSeconds:initial;
    const status=viewChanged?(reset?'Hazır':paused?'Duraklatıldı':'Odaklanıyorum'):(paused||reset||tick?'Odaklanıyorum':'Hazır');
    const sequence=paused?['user','controller','model','queue','view']:reset?['user','controller','queue','model','view']:['user','controller','model','view','queue'];
    const active=sequence[f],cancelled=(paused&&f>=3)||(reset&&f>=2);
    const queueText=paused||reset?(cancelled?'Bekleyen iş iptal edildi':'Sırada: after17'):(f<4?'Yeni saniye henüz kaydedilmedi':'after: yeni saniye kaydedildi');
    const nodes=[['user','Kullanıcı',tick?'1 saniye doldu':paused?'Duraklat tıklaması':reset?'Sıfırla tıklaması':'Başlat tıklaması'],['controller','Controller','Hangi işlem çağrılacak?'],['model','Model',`kalan_saniye: ${modelSeconds}\ncalisiyor: ${modelActive?'True':'False'}`],['view','View',`${clock(shown)}\n${status}`],['queue','Olay döngüsü',queueText]];
    return `<div class="g-route">${nodes.map(([id,label,text])=>`<div class="g-route-node ${id===active?'is-active':''}" ${id===active?'aria-current="step"':''}><b>${label}</b><span>${esc(text)}</span></div>`).join('')}</div><p class="g-guide-observe">${modelChanged&&!viewChanged?'Model değişti; View henüz bu bilgiyi okumadı.':viewChanged?'Aynı Model nesnesinin güncel bilgisi etikete aktarıldı.':'Bir olayı tek bir sorumluluk zinciri boyunca takip ediyorsun.'}</p>`;
  }
  function config(){
    if(topic==='gui')return {
      code:['import tkinter as tk','pencere = tk.Tk()','pencere.title("İlk bahçem")','etiket = tk.Label(pencere, text="Odak Bahçem")','etiket.pack(pady=12)','dugme = tk.Button(pencere, text="Başlat")','dugme.pack(pady=8)','pencere.mainloop()'],
      frames:[
        ['Önce ana pencere',1,'tk.Tk() bir pencere nesnesi oluşturur. İçindeki widget’lara bu nesneyi üst nesne olarak vereceğiz.'],
        ['Pencerenin başlığı',2,'title(), işletim sisteminin pencere çubuğundaki yazıyı değiştirir. İçerideki etiketle aynı şey değildir.'],
        ['Etiket nesnesi oluşturuldu',3,'Label bellekte var; henüz yerleşime eklenmedi. Widget oluşturmak ve göstermek iki ayrı adımdır.'],
        ['Etiketi yerleştir',4,'pack() etiketi pencerenin yerleşimine ekledi. padx ve pady kenarlardaki boşluğu belirleyebilir.'],
        ['Düğmeyi de yerleştir',6,'Bir Button nesnesi oluşturuldu ve pack ile eklendi. Henüz callback bağlanmadığı için tıklamanın bir işi yok.'],
        ['Olay döngüsü bekliyor',7,'mainloop() pencerenin tıklama, klavye ve zamanlayıcı olaylarını işlemesini sağlar. Olay konusuna geçerek düğmeye davranış bağlayabilirsin.']
      ],scene:f=>`<div class="g-story-window"><div class="g-story-bar">${f>=1?'İlk bahçem':'tk.Tk()'}</div><div class="g-story-content">${f>=3?'<span class="g-story-label">Odak Bahçem</span>':f===2?'<span class="g-ghost-widget">Label oluşturuldu; pack bekliyor.</span>':'<span class="g-story-placeholder">Pencere şu anda boş.</span>'}${f>=4?'<span class="g-story-button">Başlat</span>':''}</div></div>`};
    if(topic==='event'){
      if(wrong)return {code:['def sula():','    etiket.config(text="Bir yaprak büyüdü!")','','dugme = tk.Button(','    pencere, text="Sula",','    command=sula()  # Hemen çağrılır!',' )'],frames:[
        ['Düğme kurulurken fonksiyon çağrıldı',5,'sula() parantezli olduğu için Python düğmeyi oluştururken fonksiyonu hemen çalıştırır. Kullanıcı daha tıklamadı.'],
        ['Dönüş değeri kaydedildi',5,'sula fonksiyonunda return olmadığı için None döner. command’a fonksiyonun kendisi yerine bu değer verilir.'],
        ['Kullanıcı şimdi tıklıyor',5,'Düğmede çağrılabilecek sula fonksiyonu kayıtlı değildir. Tıklama yeni bir callback çalıştırmaz.'],
        ['Doğru bağlantıyı dene',5,'Doğru bağlantıda command=sula yazılır. Fonksiyonu çağırma işini, olay geldiğinde Tkinter yapar.']
      ],scene:f=>`<div class="g-event-row"><span>Kuruluş</span><span class="is-warning">sula() hemen çalıştı</span><span>command = None</span></div><div class="g-story-window"><div class="g-story-bar">Yanlış bağlantı örneği</div><div class="g-story-content"><span class="g-story-label">Bir yaprak büyüdü!</span><button type="button" data-guide="trigger">Sula (örnek)</button><small>Callback sayısı: 1 · Tıklamadan çalıştı</small></div></div><p class="g-guide-observe">${f>=2?'Tıklama geldi ama kayıtlı callback yok.':'Daha ilk anda etiket değişti; bu bir tıklama sonucu değil.'}</p>`};
      return {code:['etiket = tk.Label(pencere, text="Bir tıklama bekliyorum")','','def sula():','    etiket.config(text="Bir yaprak büyüdü!")','','dugme = tk.Button(pencere, text="Sula", command=sula)','dugme.pack()','pencere.mainloop()'],frames:[
        ['Düğme olayı bekliyor',5,'command=sula yalnızca fonksiyonu kaydeder. İstersen bu sahnedeki Sula düğmesine basarak olayı başlat.'],
        ['Kullanıcı tıkladı',5,'Kullanıcının eylemi olayın kaynağıdır. Tkinter bu düğme tıklamasını alır.'],
        ['Olay sıraya alındı',7,'Olay döngüsü işlenecek olayı seçer. Program her seferinde bütün dosyayı baştan çalıştırmaz.'],
        ['Callback çağrıldı',2,'Düğmeye kaydedilen sula fonksiyonuna geçilir. Fonksiyon tıklama anında çağrılır.'],
        ['Etiketin özelliği değiştirildi',3,'config, aynı Label nesnesinin text özelliğini günceller. Yeni bir etiket oluşturmuyoruz.'],
        ['Yeni yazı ekranda',7,'Callback geri döner; olay döngüsü görünümü yeniler ve başka olayları beklemeye devam eder.']
      ],scene:f=>`<div class="g-event-row"><span class="${f===1?'is-active':''}">Tıklama</span><span class="${f===2?'is-active':''}">Olay kuyruğu ${f===2?'●':''}</span><span class="${f===3||f===4?'is-active':''}">sula()</span><span class="${f===5?'is-active':''}">Görünüm</span></div><div class="g-story-window"><div class="g-story-bar">Tıklamanın yolculuğu</div><div class="g-story-content"><span class="g-story-label">${f>=5?'Bir yaprak büyüdü!':'Bir tıklama bekliyorum'}</span><button type="button" data-guide="trigger">Sula (örnek)</button><small>Callback sayısı: ${f>=3?1:0}</small></div></div>`};
    }
    if(topic==='entry')return {code:['girdi = tk.Entry(pencere)','etiket = tk.Label(pencere, text="Bitkimin adı")','','def adlandir():','    ad = girdi.get()','    etiket.config(text=ad)','','dugme = tk.Button(pencere, text="İsmi kullan", command=adlandir)'],frames:[
      ['Kullanıcı kutuya yazdı',0,'Kutunun içeriği değişti; etiket henüz değiştirilmedi. Yukarıdaki örnek adını değiştirerek farklı bir değerle izleyebilirsin.'],
      ['Düğme callback’i çağırdı',7,'İsmi kullan tıklaması adlandir fonksiyonunu başlatır.'],
      ['Metin Entry’den okundu',4,'get() kutunun o andaki içeriğini bir metin olarak döndürür. ad değişkenine bu değer yazılır.'],
      ['Okunan değer etikete aktarıldı',5,'text=ad, değişkenin içeriğini gösterir. text="ad" yazılsaydı ekranda yalnızca ad kelimesi görünürdü.']
    ],scene:f=>`<div class="g-story-window"><div class="g-story-bar">Veri nereden nereye gidiyor?</div><div class="g-story-content"><span class="g-story-entry">${esc(name||'(boş metin)')}</span><button type="button" data-guide="trigger">İsmi kullan (örnek)</button><span class="g-story-label">${f>=3?esc(name):'Bitkimin adı'}</span></div></div><div class="g-state-strip"><span>Entry.get() <b>${f>=2?esc(JSON.stringify(name)):'henüz çağrılmadı'}</b></span><span>ad değişkeni <b>${f>=2?esc(JSON.stringify(name)):'henüz okunmadı'}</b></span></div>`};
    if(topic==='view')return {code:['import tkinter as tk','','class MiniBahceView:','    def __init__(self, pencere):','        self.pencere = pencere','        self.sure_etiketi = tk.Label(pencere, text="25:00")','        self.sure_etiketi.pack(pady=12)','        self.baslat_dugmesi = tk.Button(pencere, text="Başlat")','        self.baslat_dugmesi.pack(pady=8)','','    def guncelle(self, model):','        dakika, saniye = divmod(model.kalan_saniye, 60)','        self.sure_etiketi.config(text=f"{dakika:02d}:{saniye:02d}")'],frames:[
      ['View da bir sınıftır',3,'View nesnesi, dışarıdan verilen pencereyi kullanır. Her güncellemede yeni bir pencere açmaz.'],
      ['Widget’ı self üzerinde sakla',5,'self.sure_etiketi bir Label nesnesidir. self ile saklandığı için guncelle metodundan da erişilebilir.'],
      ['Nesneyi yerleşime ekle',6,'pack() görünür yerleşimi kurar. Widget’ın oluşturulması bir kez, yazısının güncellenmesi birçok kez yapılabilir.'],
      ['Düğmeyi oluştur ve yerleştir',8,'View düğmenin görünümünü kurar. Hangi işlemin çalışacağı daha sonra Controller tarafından bağlanabilir.'],
      ['Model’den değeri oku',11,'Örnek Model’in kalan_saniye değeri okunur. divmod değeri dakika ve saniye olarak ayırır. Model bu okumadan etkilenmez.'],
      ['Var olan etiketi güncelle',12,'config yeni bir widget oluşturmaz. Aynı nesnenin görünen yazısını değiştirir. Asıl uygulamandaki guncelle(model) aynı mantıkla diğer etiketleri ve bitkiyi de günceller.']
    ],scene:f=>`<div class="g-state-strip"><span>Model.kalan_saniye <b>${seconds}</b></span><span>divmod(${seconds}, 60) <b>${f>=4?`(${Math.floor(seconds/60)}, ${seconds%60})`:'henüz okunmadı'}</b></span></div><div class="g-story-window"><div class="g-story-bar">Bir View’ı sıfırdan kurmak</div><div class="g-story-content">${f>=2?`<span class="g-story-clock">${f>=5?clock(seconds):'25:00'}</span>`:'<span class="g-ghost-widget">Widget yerleşimi hazırlanıyor.</span>'}${f>=3?'<span class="g-story-button">Başlat</span>':''}</div></div><p class="g-guide-observe">Model’in kalan_saniye değeri: ${seconds}. Görünüm bu değeri ${f>=5?'okuyup yazıya dönüştürdü.':'henüz ekrana aktarmadı.'}</p>`};
    if(topic==='mvc'){
      const methods={baslat:['self.model.baslat()','self.view.guncelle(self.model)','self._planla()'],duraklat:['self.model.duraklat()','self._iptal()','self.view.guncelle(self.model)'],sifirla:['self._iptal()','self.model.sifirla()','self.view.guncelle(self.model)'],tik:['self._zamanlayici = None','self.model.bir_saniye()','self.view.guncelle(self.model)','self._planla()']};
      const names={baslat:'baslat',duraklat:'duraklat',sifirla:'sifirla',tik:'_tik'},m=methods[action];
      const code=['class BahceDenetleyici:','    def __init__(self, model, view):','        self.model = model','        self.view = view','        view.baslat_dugmesi.config(command=self.baslat)','','    def '+names[action]+'(self):',...m.map(s=>'        '+s)];
      const modelLine=code.findIndex(s=>s.includes(action==='tik'?'self.model.bir_saniye()':`self.model.${names[action]}()`)),viewLine=code.findIndex(s=>s.includes('self.view.guncelle'));
      const frames=[
        ['Bir olay bekleniyor',4,'Model ve View, Controller’a verilen mevcut nesnelerdir. Controller aynı nesnelere self.model ve self.view ile erişir.'],
        ['İstek Controller’a geldi',6,action==='tik'?'after tarafından çağrılan _tik de bir callback’tir. Önce biten işin kaydı temizlenir.':'Düğmenin command bağlantısı, Controller’ın ilgili metoduna geçer.'],
        ['Model’in işlemi çağrıldı',modelLine,action==='sifirla'?'Önce bekleyen iş iptal edilir, sonra Model sıfırlanır. Ekran bir sonraki adımda güncellenecek.':'Controller veriyi kendi içinde yeniden kurmaz; Model’in davranışını çağırır. Şu anda Model değişti, View hâlâ eski bilgiyi gösteriyor.'],
        ['View yeni bilgiyi okudu',viewLine,'guncelle(self.model), değişmiş olan aynı Model nesnesini View’a verir. Böylece etiketler verinin güncel halini gösterir.'],
        ['Sıradaki olay için hazır',action==='duraklat'?8:code.length-1,action==='duraklat'||action==='sifirla'?'Duraklat/Sıfırla akışındaki _iptal, önceden kaydedilmiş işi kaldırır. Sıfırla akışında iptal en başta yapılır.':'Hazır _planla yardımcısı, gerekiyorsa tek bir yeni after işi kaydeder. Callback geri döner ve pencere diğer olayları alabilir.']
      ];
      if(action==='duraklat'){frames[3]=['Bekleyen zamanlayıcı iptal edildi',8,'_iptal(), önceden kaydedilmiş işi sıradan kaldırır. Model durmuştur; View bir sonraki satırda güncellenir.'];frames[4]=['View yeni durumu gösteriyor',viewLine,'Son olarak guncelle çağrılır. Ekrandaki durum artık Duraklatıldı olur.'];}
      if(action==='sifirla'){frames[2]=['Önce bekleyen işi iptal et',7,'Sıfırla işleminde ilk satır _iptal() olur. Böylece önceden planlanmış bir saniye yeni duruma karışmaz.'];frames[3]=['Model başlangıç süresine döndü',modelLine,'Model şimdi sıfırlandı; View henüz eski süreyi gösteriyor.'];frames[4]=['View sıfırlanmış Model’i okudu',viewLine,'guncelle en son çağrılır. Etiket 02:00 ve Hazır durumunu gösterir.'];}
      return {code,frames,scene:mvcScene,codeTitle:'Controller’dan ilgili bölüm · _planla ve _iptal yardımcıları uygulamada hazır'};
    }
    if(wrong)return {code:['def baslat(self):','    time.sleep(1)  # Bu sırada olay döngüsü bekler.','    self.model.bir_saniye()','    self.view.guncelle(self.model)'],frames:[
      ['Callback başladı',0,'Bu, yanlış yaklaşımı gösteren bir anlatım örneğidir. Sayaç koduna sleep eklemiyoruz.'],
      ['Callback uyuyor',1,'sleep sırasında callback geri dönmediği için aynı GUI olay döngüsü düğme olaylarını işleyemez. Örnekteki düğme bunu temsil etmek için pasiftir.'],
      ['Uyku bitti',2,'İş ancak bekleme bittiğinde devam eder. Uzun işlemler arayüzün yanıt vermesini geciktirir.'],
      ['after yaklaşımını seç',3,'after bekleme işini olay döngüsüne bırakır ve hemen geri döner. Diğer düğmeler bu sırada yanıt verebilir.']
    ],scene:f=>`<div class="g-timer-lanes"><div class="${f===1?'is-warning':''}"><b>Callback</b><span>${f===1?'sleep içinde bekliyor':'İşleniyor / geri dönebiliyor'}</span></div><div><b>Olay döngüsü</b><span>${f===1?'Callback’in dönmesini bekliyor':'Başka olayı alabilir'}</span></div></div><div class="g-story-content"><button type="button" data-guide="counter" ${f===1?'disabled':''}>Tıklamayı dene</button><span>Yanıtlanan tıklama: ${clicks}</span></div>`};
    return {code:['def _planla(self):','    if self.model.calisiyor and self._zamanlayici is None:','        self._zamanlayici = self.view.pencere.after(1000, self._tik)','','def _tik(self):','    self._zamanlayici = None','    self.model.bir_saniye()','    self.view.guncelle(self.model)','    self._planla()'],frames:[
      ['Bir saniye sonrasına iş kaydet',2,'after(1000, self._tik), yaklaşık bir saniye sonrası için callback kaydeder. Buradaki parantezsiz self._tik bir fonksiyon başvurusudur.'],
      ['Callback hemen geri döner',2,'Python burada bir saniye uyumaz. İşi kaydeder ve olay döngüsüne geri döner. Tıklamayı dene düğmesi bu sırada da kullanılabilir.'],
      ['Süre doldu; _tik çağrılıyor',4,'Bekleyen işin zamanı geldiğinde olay döngüsü callback’i çalıştırır. Bu, bir düğmenin callback’i çağırmasına benzer.'],
      ['Eski iş kaydını temizle',5,'İş artık çalıştığı için bekleyen iş sayılmaz. _zamanlayici = None bu kaydı temizler; kalan süreyi değiştirmez.'],
      ['Veriyi ve görünümü güncelle',7,'Model bir saniyeyi işler. View yeni değeri gösterir. Daha sonra _planla gerekiyorsa bir sonraki saniyeyi kaydeder.']
    ],scene:f=>`<div class="g-timer-lanes"><div class="${f<2?'is-active':''}"><b>Olay döngüsü</b><span>${f<2?'Düğmelere yanıt verebilir':'Callback’i işliyor'}</span></div><div class="${f>=2?'is-active':''}"><b>Zamanlayıcı işi</b><span>${f<2?'Sırada: after17':f===2?'_tik çağrıldı':f===3?'Kayıt: None':'Gerekirse yeni bir iş kaydedilir'}</span></div></div><div class="g-story-content"><button type="button" data-guide="counter">Tıklamayı dene</button><span>Yanıtlanan tıklama: ${clicks}</span></div>`};
  }
  function stop(){clearTimeout(timer);timer=null;sync();}
  function alive(){return root?.isConnected&&!root.closest('[hidden]')&&!document.hidden;}
  function sync(){
    if(!root)return;const c=config(),play=$('[data-guide="play"]');root.classList.toggle('is-running',!!timer);
    if(play){play.textContent=timer?'Duraklat':frame===c.frames.length-1?'Yeniden oynat':'Oynat';play.setAttribute('aria-pressed',String(!!timer));}
    const next=$('[data-guide="next"]');if(next)next.disabled=frame>=c.frames.length-1;
    const reset=$('[data-guide="reset"]');if(reset)reset.disabled=frame===0&&!timer;
  }
  function paint(){
    if(!root)return;const c=config();frame=Math.min(frame,c.frames.length-1);const [title,line,description]=c.frames[frame];
    $('#g-guide-scene').innerHTML=c.scene(frame);$('#g-guide-title').textContent=title;$('#g-guide-caption').textContent=description;$('#g-guide-count').textContent=`${frame+1} / ${c.frames.length} adım`;
    $('#g-guide-code-title').textContent=c.codeTitle||'Öğretici Python örneği';
    $('#g-guide-code').innerHTML=c.code.map((s,i)=>`<span class="g-guide-code-row ${i===line?'is-current':''}"><i aria-hidden="true">${i+1}</i><code>${esc(s)||' '}</code></span>`).join('');sync();
  }
  function schedule(){timer=setTimeout(()=>{timer=null;if(!alive()){sync();return;}const c=config();if(frame<c.frames.length-1){frame++;paint();}if(frame<c.frames.length-1)schedule();sync();},1500);sync();}
  function play(fromTrigger=false){
    if(timer){stop();return;}
    if(fromTrigger||frame===config().frames.length-1)frame=0;
    if(reduced()){frame=Math.min(config().frames.length-1,frame+1);paint();return;}
    if(fromTrigger&&frame<config().frames.length-1)frame++;
    paint();schedule();
  }
  function options(){
    let html='';
    if(topic==='event'||topic==='after')html=`<div class="g-guide-choice" role="group" aria-label="Karşılaştırılacak yaklaşım"><button type="button" data-guide-mode="good" aria-pressed="${!wrong}">${topic==='event'?'command=sula':'after ile planla'}</button><button type="button" data-guide-mode="bad" aria-pressed="${wrong}">${topic==='event'?'command=sula()':'sleep ile beklet'}</button></div>`;
    if(topic==='entry')html=`<label>Örnek bitki adı<input data-guide-name value="${esc(name)}" maxlength="24" aria-label="Canlandırmadaki bitki adı"></label>`;
    if(topic==='view')html=`<label>Örnek Model’in kalan saniyesi<input type="number" data-guide-seconds min="0" max="3600" value="${seconds}" aria-label="Canlandırmadaki kalan saniye"></label>`;
    if(topic==='mvc')html=`<div class="g-guide-choice" role="group" aria-label="İzlenecek olay">${[['baslat','Başlat'],['duraklat','Duraklat'],['sifirla','Sıfırla'],['tik','Bir saniye']].map(([id,label])=>`<button type="button" data-guide-action="${id}" aria-pressed="${action===id}">${label}</button>`).join('')}</div>`;
    $('#g-guide-options').innerHTML=html;
    root.querySelectorAll('[data-guide-topic]').forEach(b=>{const selected=b.dataset.guideTopic===topic;b.setAttribute('aria-selected',String(selected));b.tabIndex=selected?0:-1;});
  }
  function switchTopic(next){stop();topic=next;frame=0;wrong=false;clicks=0;options();paint();}
  function handleClick(e){
    const b=e.target.closest('button');if(!b||b.disabled)return;e.stopPropagation();
    if(b.dataset.guideTopic){switchTopic(b.dataset.guideTopic);return;}
    if(b.dataset.guideMode){stop();wrong=b.dataset.guideMode==='bad';frame=0;options();paint();return;}
    if(b.dataset.guideAction){stop();action=b.dataset.guideAction;frame=0;options();paint();return;}
    const cmd=b.dataset.guide;
    if(cmd==='play')play();if(cmd==='trigger')play(true);
    if(cmd==='next'){stop();frame=Math.min(frame+1,config().frames.length-1);paint();}
    if(cmd==='reset'){stop();frame=0;clicks=0;paint();}
    if(cmd==='counter'){clicks++;paint();}
  }
  function mount(container,id){
    stop();root=container;if(!root)return;topic=V[id]?.topic||'gui';frame=0;action='baslat';wrong=false;clicks=0;
    options();paint();
    root.addEventListener('click',handleClick);
    root.addEventListener('input',e=>{if(e.target.hasAttribute('data-guide-name')){name=e.target.value;stop();frame=0;paint();}if(e.target.hasAttribute('data-guide-seconds')){seconds=Math.max(0,Math.min(3600,Math.floor(Number(e.target.value)||0)));stop();frame=0;paint();}});
    root.addEventListener('keydown',e=>{if(!e.target.dataset.guideTopic||!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();const index=topics.findIndex(([id])=>id===topic),next=e.key==='Home'?0:e.key==='End'?topics.length-1:(index+(e.key==='ArrowRight'?1:-1)+topics.length)%topics.length;switchTopic(topics[next][0]);root.querySelector(`[data-guide-topic="${topic}"]`).focus();});
    root.addEventListener('toggle',e=>{if(e.target===root&&!root.open)stop();});
  }
  return {introduction,hints,markup,mount,stop,sync};
})();
