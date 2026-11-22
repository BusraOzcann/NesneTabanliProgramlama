/* =========================================================================
   9. HAFTA — Galaktik Barınak: Yaratığın Gemideki İlk Günü
   (Kalıtım + override + super() + kapsülleme/property + sınıf değişkeni
    + çok biçimlilik). Vize sonrası ilk uygulama.
   Öğrenci uzay gemisinde bakıcıdır. Okul numarasından ona özel bir yaratık
   çıkar (15 tür, sayılar da numaraya göre değişir); bütün görevler o
   yaratığın kurallarıyla yazılır ve test edilir.
     · Telsiz   → ekip mesajları ve görev kartı
     · Kod      → çok dosyalı Python editörü; "Gemiye Yükle" kodu test eder
     · Barınak  → yaratığın 2D kabini, gemide bir gün, koğuş ve meteor alarmı
     · Mimari   → UML öğrencinin KODUNDAN kendiliğinden çizilir
   Durum yalnızca bu sekme açıkken saklanır (sessionStorage), 7. haftadaki gibi.
   PDF: UML + kod + bakıcı raporu (ad, soyad, okul no zorunlu).
   En son adım (isteğe bağlı): yaratığı öğretmenin ortak sahnesine gönder (Firebase).
   ========================================================================= */
window.Hafta9 = (function () {
  'use strict';

  /* ---------------- küçük yardımcılar ---------------- */
  const $ = (s, r) => (r || document).querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  function debounce(fn, ms) { let t; const f = (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; return f; }
  const fold = s => String(s || '').toLocaleLowerCase('tr').replace(/ç/g, 'c').replace(/ğ/g, 'g').replace(/ı/g, 'i').replace(/ö/g, 'o').replace(/ş/g, 's').replace(/ü/g, 'u').replace(/[^a-z0-9]/g, '');
  const Y = () => window.H9Yaratik;
  const kucuk = s => String(s || '').toLocaleLowerCase('tr');

  /* =====================================================================
     EKİP ve İÇERİK
     ===================================================================== */
  const SAVE_KEY = 'nyp-hafta9-barinak-v1';
  const WHO = {
    nova: { ad: 'Kaptan Nova', rol: 'Gemi kaptanı', em: '👩‍🚀', c: '#D9D0FF' },
    ada: { ad: 'Dr. Ada', rol: 'Veteriner', em: '🩺', c: '#C9F2DF' },
    tarik: { ad: 'Tarık', rol: 'Baş mühendis', em: '🔧', c: '#FFE3B8' },
    efe: { ad: 'Efe', rol: 'Stajyer', em: '😅', c: '#FFD3E2' },
    orbit: { ad: 'ORBİT', rol: 'Gemi bilgisayarı', em: '🛰️', c: '#E4E8F2' }
  };
  const CHAPTERS = ['🥚 Yumurta', 'Ata sınıf', 'Senin yaratığın', 'Gemide bir gün', 'Koğuş', '📨 Kaptanın talepleri', '☄️ Meteor alarmı'];
  // Spec gerektiren metinler fonksiyondur: V(x) onları öğrencinin yaratığıyla doldurur.
  const SP = () => S.spec;
  let DEF = null;
  const V = x => (typeof x === 'function' ? x(SP() || DEF || (DEF = Y().spec('0'))) : x);
  const beslenen = (s, m) => (s.besle.t === 'bonus' ? m + s.besle.n : s.besle.t === 'kat' ? m * s.besle.n : Math.min(m, s.besle.n));

  const T_ = (id, ch, type, title, o) => Object.assign({ id, ch, type, title }, o);
  const TICKETS = [
    /* ---------------- 0 · Yumurta ---------------- */
    T_('GB-01', 0, 'egg', 'Yumurtayı çatlat', {
      say: [['nova', 'Hoş geldin bakıcı! 🚀 Ben Kaptan Nova. Burası <b>Galaktik Barınak</b>: uzayda kaybolmuş yaratıkları topluyor, onlara bakıyoruz.'],
        ['nova', 'Bu sabah kargo bölmesine bir <b>yumurta</b> geldi ve üstünde senin adın yazıyor. Bakalım içinden ne çıkacak!'],
        ['ada', 'Ben Dr. Ada, geminin veterineri. Yumurta çatlayınca yaratığın <b>kimlik kartını</b> ben hazırlayacağım. 🩺']],
      why: 'Her bakıcıya başka bir yaratık düşer. Yaratığın okul numarana bağlı: aynı numara hep aynı yaratığı çıkarır.',
      spec: ['<b>🥚 Yumurtayı çatlat</b> düğmesine bas.', '<b>Okul numaranı</b> yaz. Bu numara PDF\'ine de yazılır; hocan yaratığının sana ait olduğunu buradan kontrol eder.', 'Çıkan yaratığın kimlik kartını oku.'],
      done: s => [['ada', `Tebrikler, bir <b>${s.tur}</b>! 🎉 Kimlik kartı <b>Barınak</b> penceresinde, <b>📋 Kimlik</b> sekmesinde duruyor. Bütün kurallarını oraya yazdım.`],
        ['tarik', 'Selam, ben Tarık, baş mühendis. 🔧 Yaratığını sisteme hemen kaydedemeyiz: önce gemideki <b>bütün</b> yaratıkların ortak atası olan sınıf lazım.'],
        ['ada', 'Ama önce küçük bir kontrol: kartı gerçekten okudun mu? 🧐']]
    }),
    T_('GB-02', 0, 'quiz', 'Kimlik kartını oku', {
      why: 'Bütün kodu bu karttan yazacaksın; önce yaratığının kurallarını anlaman gerekiyor.',
      spec: ['<b>Barınak</b> penceresinde <b>📋 Kimlik</b> sekmesine bak.', 'Aşağıda, sohbetteki soruyu cevapla. Yanlış yaparsan neden yanlış olduğunu söyler, tekrar dene.'],
      ask: s => `Dr. Ada soruyor: Kartına göre senin ${kucuk(s.tur)} <b>gece</b> ne yapar?`,
      opts: s => [s.gece.t === 'ek' ? 'Uyur, 20 enerji kazanır; uyurken de kartta yazan ek davranışı yapar' : 'Uyur ve 20 enerji kazanır, başka bir şey yapmaz',
        'Uyumaz; nöbet tutar ve bu ona 5 enerjiye mal olur', 'Gece hiçbir şey yapmaz, sadece ses çıkarır', 'Uyur ama hiç enerji kazanmaz'],
      a: s => (s.gece.t === 'ek' ? 0 : 1),
      why_: s => s.gece.t === 'ek'
        ? ['Doğru! Uyku ata sınıfınki gibi, üstüne bir ek var. Bunu ileride super() ile yazacaksın.', 'Kartına tekrar bak: senin yaratığın uyuyor.', 'Kartta 🌙 satırına bak.', 'Uyuyan yaratık enerji kazanır.']
        : ['Kartına tekrar bak: 🌙 satırında "Gece uyumaz!" yazıyor.', 'Doğru! Senin yaratığın uyumuyor. İleride ata sınıfın uyku davranışını tamamen değiştireceksin.', 'Kartta 🌙 satırına bak.', 'Uyumuyor; enerji kazanmak bir yana, harcıyor.'],
      done: [['ada', 'Aferin. Bu ayrıntı önemli; ileride tam olarak bunu koda dökeceksin.'], ['tarik', 'Hadi başlayalım. İlk iş: bütün yaratıkların atası, <code>Yaratik</code> sınıfı.']]
    }),

    /* ---------------- 1 · Ata sınıf ---------------- */
    T_('GB-03', 1, 'code', 'Yaratik: ortak ata', {
      tests: ['yaratik'], wiki: 'gizli', files: ['yaratiklar/yaratik.py'],
      say: [['tarik', 'Gemideki her yaratığın bir adı, bir gezegeni ve bir <b>enerjisi</b> var. Enerji çok önemli: kimse onu dışarıdan bozamamalı. O yüzden <b>gizli</b> (private) olacak.']],
      why: 'Bütün yaratıkların ortak noktalarını taşıyan ata sınıfla başlıyoruz. Senin yaratığın da komşuları da bu sınıftan türeyecek.',
      spec: ['<code>Yaratik</code> adında bir sınıf yaz.', '<code>__init__</code> metodu yaratığın adını ve gezegenini alsın; bunları <code>ad</code> ve <code>gezegen</code> özelliklerinde saklasın.',
        'Her yaratık <b>50 enerjiyle</b> doğar. Enerjiyi dışarıdan kimse göremesin: <b>gizli</b> (private) <code>__enerji</code> özelliğinde sakla.',
        '<code>durum</code> metodu adı, gezegeni ve enerjiyi tek bir metin olarak <b>geri versin</b>.', '<b>🚀 Gemiye Yükle</b>\'ye bas.'],
      ex: [['Yaratik("Bobo", "Mars").durum()', '"Bobo (Mars) · enerji 50"']],
      hints: ['7. haftada YemekKarti\'nın bakiyesini nasıl gizlediğini hatırla: özelliğin adı iki alt çizgiyle başlıyordu.', 'durum metodunda metinleri birleştirirken sayıyı str() ile metne çevirmen gerekir.'],
      done: [['tarik', 'Güzel. Ama bir sorun var: enerji gizli, şimdi kimse onu okuyamıyor bile! Dr. Ada her sabah kontrol etmek zorunda.'], ['efe', 'Selaaam, ben Efe, stajyer 😅 Ben bir şey denedim, bakın ne oldu...']]
    }),
    T_('GB-04', 1, 'quiz', 'Efe gizliliği deliyor mu?', {
      code: `y = Yaratik("Bobo", "Mars")
y.__enerji = 999
print(y.durum())`,
      say: [['efe', 'Gizli dediniz ama ben dışarıdan <code>y.__enerji = 999</code> yazdım, hata da vermedi! 😎 Bobo süper güçlü oldu bence.']],
      why: 'Çift alt çizginin gerçekte ne yaptığını göreceksin.',
      spec: ['Aşağıda, sohbetteki soruyu oku.', 'Kodu çalıştırmadan doğru cevaba tıkla.'],
      ask: 'Bu kod ne yazdırır?',
      opts: ['Bobo (Mars) · enerji 999', 'Bobo (Mars) · enerji 50', 'AttributeError verir', 'Bobo (Mars) · enerji 100'], a: 1,
      why_: ['Öyle görünüyor ama hayır. Sınıfın içindeki __enerji\'nin gerçek adı _Yaratik__enerji\'dir; Efe dışarıda bambaşka, yeni bir özellik yarattı.', 'Evet! Python sınıfın içindeki self.__enerji\'nin adını gizlice _Yaratik__enerji yapar. Dışarıdan yazılan y.__enerji yeni, alakasız bir özellik olur; gerçek enerji 50 kalır.', 'Python dışarıdan yeni özellik eklemeye izin verir; hata vermez. Ama gerçek enerjiye de dokunmaz.', 'Henüz bir sınır kuralı yok; zaten gerçek enerji hiç değişmedi.'],
      done: [['ada', 'Gördün mü Efe? Bobo\'nun enerjisi hâlâ 50. Gizlilik çalışıyor.'], ['efe', 'Ama ben Bobo\'yu süper güçlü sanmıştım 😭'], ['tarik', 'Şimdi Dr. Ada\'nın enerjiyi <b>okuyabilmesi</b> ama <b>bozamaması</b> lazım. Python\'da bunun şık bir yolu var: <b>property</b>.']]
    }),
    T_('GB-05', 1, 'code', 'enerji: property ile kontrollü kapı', {
      tests: ['enerji'], wiki: 'property', files: ['yaratiklar/yaratik.py'],
      say: [['ada', 'Bir kural daha: enerji asla <b>0\'ın altına inemez</b>, <b>100\'ü geçemez</b>. Yaratıklar patlamasın! 💥']],
      why: 'Gizli bir alana erişmek için get_enerji() gibi metotlar yazabilirsin. Python\'da daha şık bir yol var: property. Dışarıdan y.enerji diye sıradan bir özellik gibi kullanılır ama arkada senin metodun çalışır ve kuralı uygular.',
      spec: ['<code>Yaratik</code>\'e <code>enerji</code> adında bir <b>property</b> ekle: gizli enerjiyi geri versin.', 'Aynı adla bir de <b>setter</b> ekle: gelen değeri gizli enerjiye yazsın ama önce sınırlasın. 0\'dan küçükse 0, 100\'den büyükse 100 olsun.', 'Setter\'ın içinde gizli alanı kullan. Property\'nin kendisine değer atarsan setter kendini çağırıp durur.'],
      ex: [['y = Yaratik("Bobo", "Mars")', ''], ['y.enerji', '50'], ['y.enerji = 150', ''], ['y.enerji', '100   # sınırda kaldı'], ['y.enerji = -20', ''], ['y.enerji', '0']],
      hints: ['📚 Rehber\'deki "Property" sayfasında başka bir sınıf (Termometre) üzerinde örneği var: önce @property, sonra @isim.setter.', 'Sınırlamak için iki if yazabilir ya da max ve min fonksiyonlarını iç içe kullanabilirsin.'],
      done: [['tarik', 'İşte <b>kapsülleme</b>: dışarıdan bakınca sıradan bir özellik, içeride bir bekçi. Kimse kuralı atlayamaz.'], ['efe', 'Bunu da denedim 😅']]
    }),
    T_('GB-06', 1, 'quiz', 'Bekçi nasıl çalışıyor?', {
      code: `y = Yaratik("Bobo", "Mars")
y.enerji = 150
y.enerji -= 30
print(y.enerji)`,
      why: 'Setter\'ın hangi satırlarda devreye girdiğini göreceksin.',
      spec: ['Aşağıda, sohbetteki soruyu oku ve cevapla.'],
      ask: 'Efe yine deniyor. Bu kod ne yazdırır?',
      opts: ['120', '70', '100', 'Hata: enerji bir metot'], a: 1,
      why_: ['150 hiç saklanmadı: setter onu 100\'e çekti. 100 − 30 = 70.', 'Evet! y.enerji = 150 → setter 100 yazar. y.enerji -= 30 aslında y.enerji = y.enerji − 30 demektir: getter 100 verir, setter 70 yazar.', 'İkinci satır da setter\'dan geçer: 100 − 30 = 70.', 'Property dışarıdan özellik gibi kullanılır: parantez yok, hata yok.'],
      done: [['tarik', 'Şimdi yaratıkların <b>davranışları</b>. Her yaratık yemek yer, ses çıkarır, gece uyur...']]
    }),
    T_('GB-07', 1, 'code', 'Yaratik: varsayılan davranışlar', {
      tests: ['davranis'], wiki: 'property', files: ['yaratiklar/yaratik.py'],
      say: [['tarik', 'ORBİT, yani geminin bilgisayarı, her yaratıkla aynı metotlarla konuşur. Bu metotların <b>varsayılan</b> hâlini ata sınıf yazar; her tür sonra kendine göre değiştirir.']],
      why: 'Burada yazdığın davranışlar bütün yaratıklar için başlangıç noktası olacak. Yaratığın bunları ya aynen kullanacak ya da kendine göre değiştirecek.',
      spec: ['<code>besle</code> metodu mama miktarını alsın ve enerjiyi o kadar artırsın. Enerjiyi <b>property üzerinden</b> değiştir ki sınır kuralı işlesin. Sonra <code>ad + " karnını doyurdu."</code> metnini geri versin.',
        '<code>ses_cikar</code> metodu <code>"..."</code> versin. Sesi her tür kendisi bilecek.',
        '<code>gece_olunca</code> metodu: yaratık uyur, enerjisi 20 artar. <code>ad + " uyuyor. Zzz"</code> metnini geri versin.',
        '<code>tehlikede</code> metodu <code>ad + " saklanıyor!"</code> versin.', '<code>marifet</code> metodu <code>ad + " bir marifet bilmiyor."</code> versin.'],
      ex: [['y = Yaratik("Bobo", "Mars")', ''], ['y.besle(30)', '"Bobo karnını doyurdu."   # enerji 80'], ['y.besle(30)', '# enerji 100: sınırı geçmedi!'], ['y.gece_olunca()', '"Bobo uyuyor. Zzz"']],
      hints: ['Gizli alanı (self.__enerji) doğrudan değiştirirsen setter atlanır ve 95 + 30 = 125 olur. self.enerji kullan.', 'Beş metot da kısa, her biri bir iki satır. Hepsi metin döndürüyor; hiçbiri print kullanmıyor.'],
      done: [['efe', 'Bir şey merak ettim: gemide kaç yaratık var? Tek tek mi sayacağız? 🤔'], ['tarik', 'İyi soru Efe! Bunu tek tek yaratıklar değil, <b>sınıfın kendisi</b> bilmeli.']]
    }),
    T_('GB-08', 1, 'code', 'Yaratik.sayac: sınıfın ortak hafızası', {
      tests: ['sayac'], wiki: 'sinif', files: ['yaratiklar/yaratik.py'],
      why: 'Şimdiye kadarki her özellik tek bir nesneye aitti: Bobo\'nun enerjisi, Pofi\'nin adı. Bazı bilgiler ise bütün sınıfa aittir. Bunlara sınıf değişkeni denir.',
      spec: ['<code>Yaratik</code> sınıfına <code>sayac</code> adında bir <b>sınıf değişkeni</b> ekle, 0\'dan başlasın. Metotların içine değil, class satırının hemen altına yaz.', 'Her yeni yaratık doğduğunda (<code>__init__</code> içinde) sayaç 1 artsın.', 'Dikkat: sayacı nesne üzerinden değil, <b>sınıfın adı üzerinden</b> artır.'],
      ex: [['Yaratik("A", "Mars")', ''], ['Yaratik("B", "Venüs")', ''], ['Yaratik.sayac', '2']],
      hints: ['📚 Rehber\'deki "Sınıf değişkeni" sayfasında Okul sınıfı üzerinde örneği var.', 'self.sayac += 1 yazarsan Python o nesneye ait yeni bir sayac oluşturur; sınıfınki hiç artmaz.'],
      done: [['tarik', 'Ata sınıf hazır. 👏'], ['efe', 'Bir soru daha soracağım ama 😅']]
    }),
    T_('GB-09', 1, 'quiz', 'Kimin sayacı?', {
      code: `a = Yaratik("A", "Mars")
b = Yaratik("B", "Venüs")
a.sayac = 10
print(Yaratik.sayac, b.sayac, a.sayac)`,
      why: 'Sınıf değişkeniyle nesne özelliği arasındaki farkı göreceksin.',
      spec: ['Aşağıda, sohbetteki soruyu oku ve cevapla.'],
      ask: 'Sayaç 0\'dan başlıyorsa bu kod ne yazdırır?',
      opts: ['2 2 10', '10 10 10', '2 10 10', '1 2 10'], a: 0,
      why_: ['Evet! a.sayac = 10 sınıfınkini değiştirmez; a nesnesinin üstüne yeni, ona özel bir sayac yapıştırır. b ve sınıf hâlâ 2\'yi görür.', 'a.sayac = 10 yalnızca a\'ya özel yeni bir özellik yarattı; sınıfın sayacı 2 kaldı.', 'b\'nin kendine ait bir sayacı yok, sınıfınkini okur: 2.', 'İki yaratık üretildi, sayaç 2.'],
      done: [['tarik', 'İşte bu yüzden sayacı <code>Yaratik.sayac</code> diye artırdık.'], ['nova', 'Ata sınıf tamam mı? Harika! 🚀 Şimdi o yumurtadan çıkan yaratığı sisteme <b>kaydedelim</b>.']]
    }),

    /* ---------------- 2 · Senin yaratığın ---------------- */
    T_('GB-10', 2, 'code', s => `Yaratığını kaydet: ${s.cls}`, {
      tests: ['kayit'], wiki: 'super', files: s => [s.dosya, 'gemi.py'],
      say: s => [['ada', `Kartını aç: senin ${kucuk(s.tur)} <b>${s.gezegen}</b> gezegeninden geldi ve gizli bir <b>${s.ozAd}</b> değeri var.`], ['tarik', 'Yaratığın bir <code>Yaratik</code>; bütün ortak işleri ata sınıftan <b>miras</b> alacak. Sen sadece ona özgü olanları yazacaksın.']],
      why: s => `${s.cls}, Yaratik'ten miras alır: adı, enerjisi, sayacı ve davranışları hazır gelir. Ama gezegeni ve ${s.ozAd} değeri ona özgüdür.`,
      spec: s => [`<b>${s.dosya}</b> dosyasında <code>${s.cls}</code> sınıfını yaz; <code>Yaratik</code>'ten miras alsın.`,
        `<code>__init__</code> metodu <b>yalnızca adı</b> alsın. Gezegen her ${s.cls} için aynı: adı ve <code>"${s.gezegen}"</code> metnini ata sınıfın <code>__init__</code> metoduna ver.`,
        `Kartındaki <b>${s.ozAd}</b> değerini (<b>${s.ozv}</b>) gizli <code>__${s.oz}</code> özelliğinde sakla.`,
        `Bu değer dışarıdan <b>okunabilsin ama değiştirilemesin</b>: <code>${s.oz}</code> adında bir property yaz, setter yazma.`,
        `<b>gemi.py</b> dosyasında kendi yaratığını üret ve ona bir isim ver: <code>benim = ${s.cls}("...")</code>`],
      ex: s => [[`benim = ${s.cls}("Pofuduk")`, ''], ['benim.gezegen', `"${s.gezegen}"`], ['benim.enerji', '50   # ata sınıftan geldi'], [`benim.${s.oz}`, String(s.ozv)], [`benim.${s.oz} = 99`, 'AttributeError   # salt okunur!']],
      hints: s => ['Ata sınıfın __init__ metodunu çağırmazsan yaratığın adsız, enerjisiz kalır. 📚 Rehber\'deki "super()" sayfasına bak.', `${s.oz} için yalnızca @property yaz. @${s.oz}.setter yazmazsan Python o özelliğe değer atamayı kendisi engeller.`],
      done: s => [['orbit', `🛰️ Kayıt alındı: ${s.cls} · ${s.gezegen} · kimlik ${s.kod}`], ['nova', 'Bakalım kabininde nasıl görünecek! 👀']]
    }),
    T_('GB-11', 2, 'live', 'Gemiye yükle: ilk uyanış', {
      fresh: true, needBenim: true,
      say: [['nova', '<b>🚀 Gemiye Yükle</b>\'ye bas, yaratığın kabininde uyansın!']],
      why: 'Yazdığın sınıf artık geminin içinde çalışacak.',
      spec: ['Kod yazmana gerek yok. <b>🚀 Gemiye Yükle</b>\'ye bas (<kbd>Ctrl</kbd>+<kbd>Enter</kbd>).', '<b>Barınak</b> penceresinde <b>🛏️ Kabin</b> sekmesine bak: yaratığın, verdiğin isimle orada.'],
      done: [['ada', 'Ne kadar tatlı! 😍 Ama dikkat ettin mi, günlükte sesi <b>"..."</b> Henüz kendi sesini bilmiyor; ata sınıfınki çalışıyor.'], ['tarik', 'Çünkü <code>ses_cikar()</code> metodunu henüz <b>override</b> etmedin. Yaratığın ata sınıftan ne aldıysa onu kullanıyor.']]
    }),
    T_('GB-12', 2, 'code', 'ses_cikar(): kendi sesi', {
      tests: ['ses'], wiki: 'override', files: s => [s.dosya],
      why: 'Miras aldığın bir metodu alt sınıfta aynı adla yeniden yazmaya override denir. Artık ORBİT ses_cikar() dediğinde senin yazdığın çalışacak.',
      spec: s => [`<code>${s.cls}</code> sınıfına <code>ses_cikar</code> metodunu yaz.`, `Kartındaki sesi geri versin: <code>"${s.ses}"</code>`],
      ex: s => [['benim.ses_cikar()', `"${s.ses}"`], ['Yaratik("Bobo", "Mars").ses_cikar()', '"..."   # ata sınıf değişmedi']],
      hints: ['Metodun adı ata sınıftakiyle harfi harfine aynı olmalı; yoksa override olmaz, yeni bir metot olur.'],
      done: [['ada', 'Bu bir <b>tam değiştirme</b>: ata sınıfın "..." sesi hiç kullanılmadı. Ama her metot böyle değil. Beslenmeye bak...']]
    }),
    T_('GB-13', 2, 'code', 'besle(): ata sınıfı genişlet', {
      tests: ['besle'], wiki: 'super', files: s => [s.dosya],
      say: s => [['ada', s.besle.t === 'bonus' ? `Senin ${kucuk(s.tur)} mamayı çok verimli yakıyor: her öğünde yediğinin üstüne <b>${s.besle.n} enerji fazladan</b> kazanıyor.`
        : s.besle.t === 'kat' ? `Senin ${kucuk(s.tur)} çok hızlı sindiriyor: yediği mamanın <b>${s.besle.n} katı</b> kadar enerji kazanıyor.`
          : `Senin ${kucuk(s.tur)} midesi küçük: bir öğünde <b>en fazla ${s.besle.n}</b>'lik mama yiyebiliyor, fazlasını yemiyor.`],
      ['tarik', 'Dikkat: enerjiyi artırma işi ve sınır kuralı ata sınıfta zaten var. Onları <b>yeniden yazma</b>; sadece mamayı hesapla, işi ata sınıfa devret.']],
      why: 'Bu sefer ata sınıfın davranışını atmıyorsun, genişletiyorsun: önce kendi hesabını yaparsın, sonra işi super() ile ata sınıfa bırakırsın.',
      spec: s => [`<code>${s.cls}</code> sınıfında <code>besle</code> metodunu yeniden yaz; mama miktarını alsın.`,
        s.besle.t === 'bonus' ? `Ata sınıfın <code>besle</code> metodunu çağır ama ona mamanın <b>${s.besle.n} fazlasını</b> ver.`
          : s.besle.t === 'kat' ? `Ata sınıfın <code>besle</code> metodunu çağır ama ona mamanın <b>${s.besle.n} katını</b> ver.`
            : `Mama ${s.besle.n}'ten fazlaysa ${s.besle.n} kabul et, değilse olduğu gibi. Bu miktarı ata sınıfın <code>besle</code> metoduna ver.`,
        'Ata sınıfın döndürdüğü metni sen de <b>geri ver</b>.', 'Enerjiye kendin dokunma: hesap ve sınır kuralı ata sınıfta.'],
      ex: s => s.besle.t === 'sinir'
        ? [['benim.enerji = 0', ''], ['benim.besle(50)', `# enerji ${s.besle.n}: fazlasını yemedi`], ['benim.enerji = 0', ''], ['benim.besle(10)', '# enerji 10']]
        : [['benim.enerji = 0', ''], ['benim.besle(10)', `# enerji ${beslenen(s, 10)}`], ['benim.enerji = 90', ''], ['benim.besle(10)', '# enerji 100: sınır ata sınıfta!']],
      hints: ['📚 Rehber\'deki "super()" sayfası: alt sınıfın metodu ata sınıfın aynı adlı metodunu çağırabilir.', 'Bu metot tek satırda bitebilir: return super().besle(...)'],
      done: [['tarik', 'Gördün mü? Sınır kuralını hiç yazmadın ama yaratığın 100\'ü geçemiyor. Kural ata sınıfta; sen sadece mamayı değiştirdin.'], ['efe', 'Ben de bir kedi yazdım ama bende patladı 😩']]
    }),
    T_('GB-14', 2, 'quiz', 'Efe\'nin kedisi', {
      code: `class Kedi(Yaratik):
    def besle(self, miktar):
        self.__enerji += miktar
        return "Mama yedim"

Kedi("Tekir", "Dünya").besle(10)`,
      why: 'Alt sınıfın, ata sınıfın gizli alanını görüp göremediğini öğreneceksin.',
      spec: ['Aşağıda, sohbetteki soruyu oku ve cevapla.'],
      ask: 'Efe\'nin kedisi ne yapar?',
      opts: ['Enerji 60 olur', "AttributeError: 'Kedi' object has no attribute '_Kedi__enerji'", 'Enerji 10 olur', 'Hiçbir şey olmaz, sessizce çalışır'], a: 1,
      why_: ['Olmaz. Kedi\'nin içinde yazılan self.__enerji, Python için _Kedi__enerji demektir; ata sınıfın enerjisi ise _Yaratik__enerji.', 'Evet! Çift alt çizgili ad sınıfa özeldir: Python, Kedi\'nin içindekinin adını _Kedi__enerji yapar ve böyle bir alan yok. Alt sınıf enerjiye property ile ulaşmalı: self.enerji', 'Olmaz: += önce okumaya çalışır ve okuyacak _Kedi__enerji bulamaz.', 'Python hata verir: _Kedi__enerji diye bir özellik yok.'],
      done: [['tarik', '<b>Gizli</b> gerçekten gizli: çocuk sınıf bile göremez. Çocuklar enerjiye <b>property</b> üzerinden ulaşır; böylece kural her zaman işler.'], ['ada', 'Sıra gecede. Kartına bak: yaratığın gece ne yapıyordu?']]
    }),
    T_('GB-15', 2, 'code', 'gece_olunca(): uyku mu, nöbet mi?', {
      tests: ['gece'], wiki: s => (s.gece.t === 'ek' ? 'super' : 'override'), files: s => [s.dosya],
      say: s => s.gece.t === 'ek'
        ? [['ada', `Yaratığın gece herkes gibi uyuyor; ama uyurken: <i>${s.gece.ek}</i>`], ['tarik', 'Yani uyku aynı, üstüne bir şey ekleniyor. Bu bir <b>genişletme</b>.']]
        : [['ada', `Senin ${kucuk(s.tur)} gece <b>uyumuyor</b>! ${s.gece.metin}`], ['tarik', 'Yani ata sınıfın "uyu, 20 enerji kazan" davranışı ona hiç uymuyor. Bu sefer davranışı <b>tamamen değiştir</b>.']],
      why: s => (s.gece.t === 'ek' ? 'Bu metodu genişleteceksin: uyuma işini super() ile ata sınıfa yaptırıp üstüne ekleme yapacaksın.' : 'Bu metodu tamamen değiştireceksin: super() çağırmayacaksın, çünkü yaratığın uyumuyor.'),
      spec: s => s.gece.t === 'ek'
        ? [`<code>${s.cls}</code> sınıfında <code>gece_olunca</code> metodunu yeniden yaz.`, 'Önce ata sınıfın <code>gece_olunca</code> metodunu çağır: yaratık uyusun, 20 enerji kazansın. Döndürdüğü metni sakla.', `O metnin sonuna bir boşluk ve <code>"${s.gece.ek}"</code> ekleyip geri ver.`]
        : [`<code>${s.cls}</code> sınıfında <code>gece_olunca</code> metodunu yeniden yaz.`, 'Ata sınıfınkini <b>çağırma</b>: yaratığın uyumuyor.', 'Nöbet yorucu: enerjiyi 5 azalt (property üzerinden).', `<code>"${s.gece.metin}"</code> metnini geri ver.`],
      ex: s => s.gece.t === 'ek'
        ? [['benim.enerji = 50', ''], ['benim.gece_olunca()', `"Pofuduk uyuyor. Zzz ${s.gece.ek}"   # enerji 70`]]
        : [['benim.enerji = 50', ''], ['benim.gece_olunca()', `"${s.gece.metin}"   # enerji 45`]],
      hints: s => s.gece.t === 'ek'
        ? ['super().gece_olunca() bir metin döndürüyor; onu bir değişkene al, sonra + ile birleştir.', 'Uyuma ve enerji işini yeniden yazma; ata sınıf yapıyor.']
        : ['super() yazarsan yaratık uyur ve 20 enerji kazanır; test bunu yakalar.', 'Enerjiyi azaltırken self.enerji -= 5 yaz. Alt sınıf gizli __enerji\'yi göremez (Efe\'nin kedisini hatırla).'],
      done: s => [['tarik', (s.gece.t === 'ek' ? 'Genişlettin: ata sınıfın işi + senin eklemen.' : 'Tamamen değiştirdin: ata sınıfın kodu hiç çalışmadı.') + ' İkisi de override; fark, <code>super()</code> çağırıp çağırmaman.'], ['nova', 'Uzayda meteor yağmurları olur. Alarm çalınca her yaratık kendine göre tepki verir. ☄️']]
    }),
    T_('GB-16', 2, 'code', 'tehlikede(): enerjiye göre karar', {
      tests: ['tehlike'], wiki: 'property', files: s => [s.dosya],
      why: 'Yaratığın kararı kendi durumuna göre veriyor. Bu bir tür kontrolü değil: nesne başka bir nesnenin türüne değil, kendi enerjisine bakıyor.',
      spec: s => [`<code>${s.cls}</code> sınıfında <code>tehlikede</code> metodunu yeniden yaz.`, `Enerjisi <b>${s.tehlike.esik}</b>'ten <b>azsa</b> <code>"${s.tehlike.az}"</code> metnini geri ver.`, `Değilse <code>"${s.tehlike.cok}"</code> metnini geri ver.`, 'Enerjiye property üzerinden bak.'],
      ex: s => [[`benim.enerji = ${s.tehlike.esik - 1}`, ''], ['benim.tehlikede()', `"${s.tehlike.az}"`], [`benim.enerji = ${s.tehlike.esik}`, ''], ['benim.tehlikede()', `"${s.tehlike.cok}"`]],
      hints: s => [`Tam ${s.tehlike.esik} enerjide "az" sayılmaz; karşılaştırmayı < ile yap.`],
      done: [['ada', 'Son bir şey kaldı: yaratığının <b>marifeti</b>! Gemide her gün gösteri saatleri var. ✨']]
    }),
    T_('GB-17', 2, 'code', 'marifet(): gizli değerle hesap', {
      tests: ['marifet'], wiki: 'gizli', files: s => [s.dosya],
      say: s => [['ada', `Yaratığının marifeti <b>${s.marifet}</b>. Ama her gösteri yorucu: <b>${s.ozAd} × ${s.carpan}</b> enerji harcıyor.`], ['nova', 'Gösteri yapamayacak kadar yorgunsa zorlamayalım. 🙏']],
      why: s => `Gizli ${s.oz} değerini sınıfın içinden kullanacaksın. Dışarıdan değiştirilemiyor ama sınıf onu biliyor.`,
      spec: s => [`<code>${s.cls}</code> sınıfında <code>marifet</code> metodunu yeniden yaz.`, `Gösterinin maliyetini hesapla: gizli <code>__${s.oz}</code> değeri × <b>${s.carpan}</b>. (Şu an ${s.ozv} × ${s.carpan} = ${s.maliyet}.)`,
        'Enerjisi maliyete <b>yetiyorsa</b> (en az o kadarsa) enerjiden maliyeti düş ve gösteriyi anlatan bir metin geri ver. Metni sen yaz, yaratıcı ol! 🎭', 'Yetmiyorsa enerjiye dokunma; yorgun olduğunu söyleyen bir metin geri ver.'],
      ex: s => [['benim.enerji = 100', ''], ['benim.marifet()', `"(senin metnin)"   # enerji ${100 - s.maliyet}`], [`benim.enerji = ${s.maliyet - 1}`, ''], ['benim.marifet()', '"Çok yorgunum..."   # enerji değişmedi']],
      hints: s => ['Maliyeti hazır sayı olarak yazma; gizli değerden hesapla. Test değeri değiştirip maliyetin de değiştiğini kontrol ediyor.', `Gizli değere sınıfın içinden self.__${s.oz} ile ya da property ile self.${s.oz} diye ulaşabilirsin.`],
      done: [['orbit', '🛰️ Bütün davranışlar kayıtlı. Gün planı hazır.'], ['nova', 'Yaratığın gemideki ilk tam gününe hazır! 🌅']]
    }),

    /* ---------------- 3 · Gemide bir gün ---------------- */
    T_('GB-18', 3, 'live', 'Gemide bir gün', {
      fresh: true, needGun: true,
      say: [['nova', 'Sabah 07:00, uyanma zili! ⏰'], ['tarik', 'ORBİT\'in gün planı <code>orbit.py</code> dosyasında. Sonra aç, oku: hiçbir yaratığın adı geçmiyor.']],
      why: 'Bütün metotların birlikte çalışacak. ORBİT, yaratığının türünü bilmeden bütün gün onunla konuşacak.',
      spec: ['<b>🚀 Gemiye Yükle</b>\'ye bas.', '<b>Barınak</b> penceresinde günü izle: her saat ORBİT bir metot çağırır, yaratığın kendi koduyla cevap verir.', 'Günlükte hiçbir olay hata vermemeli; enerji hep 0 ile 100 arasında kalmalı.', 'Sonra soldaki dosya ağacından <code>🔒 orbit.py</code>\'yi aç ve oku.'],
      done: [['ada', 'Ne güzel bir gün! Bak, enerjisi yetmeyince gösteriyi reddetti; yazdığın kural işe yaradı.'], ['tarik', '<code>orbit.py</code>\'ye baktın mı? Sadece <code>y.besle()</code>, <code>y.marifet()</code> diyor; senin yaratığın olduğunu bilmiyor bile. Yarın başka bir yaratık gelse ORBİT\'e tek satır yazmayacağız.'], ['nova', 'Gece oldu. Yaratığını koğuşa, komşularının yanına taşıyoruz. 🌙']]
    }),

    /* ---------------- 4 · Koğuş ---------------- */
    T_('GB-19', 4, 'quiz', 'Koğuştaki komşular', {
      komsu: true,
      say: [['tarik', 'Koğuşta 4 komşu var; sınıflarını ben yazdım: <code>🔒 komsular.py</code>. Hepsi <b>senin</b> <code>Yaratik</code> sınıfından türüyor! Bir göz at.']],
      code: () => `kogus = [benim, Pufbalik("Pofi"), Pamuk("Pamuk")]
for y in kogus:
    print(y.ses_cikar())`,
      why: 'Komşuların kodunu okuyup aynı döngüde farklı nesnelerin nasıl davrandığını tahmin edeceksin.',
      spec: ['Soldaki dosya ağacında <code>🔒 komsular.py</code>\'yi aç ve oku.', 'Aşağıdaki soruyu cevapla.'],
      ask: 'Bu döngü ne yazdırır? (Satırları · ile ayırdık.)',
      opts: s => [`${s.ses} · Blup blup! · Meee?`, '... · ... · ...', `${s.ses} · ${s.ses} · ${s.ses}`, 'Hata: listede farklı türler var'], a: 0,
      why_: ['Evet! Tek satır var: y.ses_cikar(). Ama her nesnede kendi sınıfının metodu çalışıyor. Pamuk bile kendi sesini yazmış.', 'Üçü de ses_cikar()\'ı override etti; ata sınıfın "..." sesi kimsede çalışmaz.', 'Her nesne kendi sınıfının metodunu kullanır; senin sesin yalnızca seninki.', 'Python listesi her türü tutabilir. Önemli olan hepsinin ses_cikar() bilmesi; hepsi Yaratik olduğu için biliyorlar.'],
      done: [['tarik', 'Bu <b>çok biçimlilik</b>: tek çağrı, çok davranış.'], ['efe', 'Ben de gece bakımını yazdım! Her yaratığı tek tek kontrol ediyorum, çok güvenli 😎 Bakar mısın?']]
    }),
    T_('GB-20', 4, 'review', 'Efe\'nin gece bakımını incele', {
      rev: 'efe',
      why: 'Efe\'nin kodu çalışıyor. Ama koğuşa yeni bir yaratık gelince ne olacak? Türe bakan satırları bulacaksın.',
      spec: ['<b>Kod İnceleme</b> penceresinde Efe\'nin kodunu oku.', 'Yaratığın <b>türüne</b> bakan bütün satırlara tıkla.', '<b>Gönder</b>\'e bas.'],
      done: [['nova', 'Yarın 30 yeni yaratık gelecek. Efe\'nin koduna 30 tane daha <code>elif</code> mi ekleyeceğiz?! 😱'], ['tarik', 'Hayır. Koğuşu düzgün yazacağız: koğuş, yaratıkların türünü <b>hiç bilmeyecek</b>.']]
    }),
    T_('GB-21', 4, 'code', 'Kogus: türe bakmayan koğuş', {
      tests: ['kogus'], wiki: 'poly', files: ['kogus.py'],
      say: [['nova', 'Tek kuralım var: <b>Kogus sınıfında "bu hangi yaratık?" diye soran tek satır görmek istemiyorum.</b>']],
      why: 'Koğuş sadece yaratıkları tutar ve onların metotlarını çağırır. Kimin ne yapacağını yaratık kendisi bilir.',
      spec: ['<b>kogus.py</b> dosyasında <code>Kogus</code> sınıfını yaz. <code>__init__</code> dışarıdan bilgi almasın; <code>yaratiklar</code> adında boş bir liste oluştursun.', '<code>ekle</code> metodu verilen yaratığı listeye eklesin.', '<code>__len__</code> metodu koğuştaki yaratık sayısını versin.',
        '<code>gece</code> metodu her yaratığın <code>gece_olunca()</code> cevabını <b>sırayla</b> bir listede toplayıp geri versin.', '<code>alarm</code> metodu aynı şekilde her yaratığın <code>tehlikede()</code> cevabını bir listede geri versin.', '<b>Yasak:</b> türü soran hiçbir kod (<code>isinstance</code>, <code>type</code>, metinle karşılaştıran <code>if</code>).'],
      ex: [['k = Kogus()', ''], ['k.ekle(benim)', ''], ['k.ekle(Pufbalik("Pofi"))', ''], ['len(k)', '2'], ['k.alarm()', '["...", "Pofi diken diken şişti!"]']],
      hints: ['Test, koğuşa hiç görmediği sahte yaratıklar koyuyor. Türe bakmıyorsan çalışır.', 'gece ve alarm metotları neredeyse aynı: boş liste, döngü, append, return.'],
      done: [['tarik', 'Kısa ve temiz. Yarın 30 yaratık da gelse <code>Kogus</code>\'a dokunmayacağız.']]
    }),
    T_('GB-22', 4, 'live', 'Koğuş gecesi', {
      fresh: true, needGece: true,
      say: [['nova', 'Işıklar sönüyor. Koğuşu yükle, gece nasıl geçiyor görelim. 🌙']],
      why: 'Yazdığın Kogus, komşularla birlikte çalışacak.',
      spec: ['<b>🚀 Gemiye Yükle</b>\'ye bas.', '<b>Barınak</b> penceresinde <b>🏠 Koğuş</b> sekmesine bak: ORBİT herkese aynı <code>gece_olunca()</code> çağrısını yapıyor.'],
      done: [['ada', 'Bak: Taş Dev horluyor, Nina nöbette, Pamuk mışıl mışıl. Herkes kendi gecesini yaşıyor. 🌙'], ['nova', 'Sabah oldu ve masamda yeni talepler var. 📨']]
    }),

    /* ---------------- 5 · Kaptanın talepleri ---------------- */
    T_('GB-23', 5, 'code', 'Talep 1 · rapor_ver(): herkese tek seferde', {
      tests: ['rapor'], wiki: 'sablon', freeze: true, files: ['yaratiklar/yaratik.py'],
      say: [['nova', 'Talep 1: Her yaratık bana tek satırlık bir <b>rapor</b> versin: adı, sesi ve enerjisi.'], ['tarik', 'Kural: <b>yaratığının dosyası donduruldu 🧊</b>. Komşulara da dokunamazsın. Yine de hepsi rapor verecek.']],
      why: 'Ata sınıfa eklediğin bir metot bütün alt sınıflara bir anda geçer. Üstelik o metot, alt sınıfların override ettiği metotları çağırabilir.',
      spec: s => ['<b>yaratik.py</b> dosyasında <code>Yaratik</code>\'e <code>rapor_ver</code> metodunu ekle. Dışarıdan bilgi almasın.', 'Adı, <b>yaratığın kendi sesini</b> ve enerjisini içeren bir metin geri versin. Sesi <code>ses_cikar</code> metodundan öğren.', `🧊 <code>${s.dosya}</code> dosyasına dokunma.`],
      ex: s => [['benim.rapor_ver()', `"Pofuduk: ${s.ses} · enerji 50"`], ['Pufbalik("Pofi").rapor_ver()', '"Pofi: Blup blup! · enerji 50"']],
      hints: ['Ata sınıfta ses "..." ama rapor_ver içinde self.ses_cikar() dersen, metodu hangi nesne çağırıyorsa onun sesi gelir.'],
      done: [['tarik', 'Tek metot yazdın, gemideki bütün yaratıklar rapor veriyor. Üstelik her biri kendi sesiyle: ata sınıfın metodu çocukların metodunu çağırdı.'], ['orbit', '🚨 UYARI: efe.py yayına alındı. Koğuşta hata!']]
    }),
    T_('GB-24', 5, 'code', '🚨 Efe 1: Fırfır kimliksiz', {
      tests: ['efe1'], wiki: 'super', efe: 1, incident: true, files: ['efe.py'],
      say: [['efe', 'Şey... gece bir yaratık daha buldum, adı <b>Fırfır</b>, Girdap gezegeninden. <code>efe.py</code>\'ye yazıp yükledim ama... 🙃'], ['nova', 'Koğuş çöktü! EFE!']],
      why: 'Başkasının yazdığı hatalı kodu bulup düzelteceksin. Gerçek işin büyük kısmı budur.',
      spec: ['<b>🚀 Gemiye Yükle</b>\'ye bas, konsoldaki kırmızı hatayı oku.', '<code>efe.py</code> içinde <code>Firfir</code>\'in <code>__init__</code> metoduna bak: ata sınıf kuruluyor mu?', 'Eksik olanı ekle. Fırfır\'ın gezegeni <code>"Girdap"</code>; kendi <code>donme_hizi</code> özelliği de kalsın.'],
      ex: [['f = Firfir("Fırfır")', ''], ['f.ad', '"Fırfır"'], ['f.enerji', '50']],
      hints: ['AttributeError: bir özellik yok. O özelliği kim oluşturacaktı?', 'Alt sınıf kendi __init__ metodunu yazınca ata sınıfınki kendiliğinden çalışmaz; çağırman gerekir.'],
      done: [['ada', 'Fırfır artık bir isme ve enerjiye sahip. 🌀'], ['efe', 'Bir tane daha var aslında... 😅']]
    }),
    T_('GB-25', 5, 'code', '🚨 Efe 2: Uykusuz uyuyor?!', {
      tests: ['efe2'], wiki: 'override', efe: 2, incident: true, files: ['efe.py'],
      say: [['efe', '<b>Uykusuz</b> diye bir yaratık yazdım; gece hiç uyumuyor, nöbet tutuyor. Ama ORBİT ne diyor biliyor musunuz: "Uyku uyuyor. Zzz" 🤨'], ['ada', 'Hata mesajı yok ama davranış yanlış. En sinsisi bu.']],
      why: 'Bu sefer hata yok; kod çalışıyor ama yanlış metot çalışıyor.',
      spec: ['<code>efe.py</code>\'de <code>Uykusuz</code> sınıfını oku.', 'ORBİT hangi metodu çağırıyor (<code>gece_olunca</code>)? Efe hangi metodu yazmış? Harf harf karşılaştır.', 'Düzelt ve <b>🚀 Gemiye Yükle</b>\'ye bas.'],
      ex: [['u = Uykusuz("Uyku", "Efe-2")', ''], ['u.gece_olunca()', '"Uyku gece nöbetinde, gözü kapıda."   # enerji değişmez']],
      hints: ['Python hata vermedi çünkü Efe\'nin yazdığı da geçerli bir metot. Sadece kimse onu çağırmıyor.', 'Metodun adında bir harf eksik.'],
      done: [['tarik', 'Buna <b>sessiz hata</b> denir: ad bir harf farklıysa override olmaz, ata sınıfın metodu çalışmaya devam eder.'], ['orbit', '🚨 UYARI: Hileci\'nin enerjisi 150!']]
    }),
    T_('GB-26', 5, 'code', '🚨 Efe 3: Hileci kuralı deliyor', {
      tests: ['efe3'], wiki: 'gizli', efe: 3, incident: true, files: ['efe.py'],
      say: [['efe', 'Son bir tane: <b>Hileci</b>. 10 kat yesin, çabuk büyüsün dedim 💪 Gizli alana da kısa bir yoldan ulaştım...'], ['ada', 'Enerjisi 150! Bu imkânsız olmalıydı!'], ['tarik', 'Efe kilidi açmamış, <b>duvarı delmiş</b>: gizli alanın Python\'daki gerçek adını yazıp setter\'ı atlamış.']],
      why: 'Python\'da gizlilik bir anlaşmadır: kural "dokunma" der ama kapıyı kilitlemez. Gerçek koruma, herkesin property\'den geçmesidir.',
      spec: ['<code>efe.py</code>\'de <code>Hileci</code>\'nin <code>besle</code> metodunu oku.', 'Gizli alana dolambaçlı yoldan (<code>self._Yaratik__enerji</code>) yazan satırı kaldır.', 'Hileci yine <b>10 kat</b> yesin ama mamayı ata sınıfın <code>besle</code> metoduna versin; sınır kuralı işlesin.'],
      ex: [['h = Hileci("Hilo", "Efe-3")', ''], ['h.besle(10)', '# enerji 100: sınırda kaldı']],
      hints: ['Bu iş senin yaratığının besle metoduna çok benziyor.', 'Tek satır yeter: return super().besle(...)'],
      done: [['ada', 'Hileci 100\'de durdu. Patlama yok. 😮‍💨'], ['efe', 'Kaptan bana kızgın mı? 😬'], ['nova', 'Değilim Efe. Ama son talebim geliyor ve bu herkesi ilgilendiriyor. 📨']]
    }),
    T_('GB-27', 5, 'code', 'Talep 2 · Yeni besleme kuralı', {
      tests: ['kural'], wiki: 'acik', freeze: true, files: ['yaratiklar/yaratik.py'],
      say: [['ada', 'Hileci olayından sonra karar verdik: <b>hiçbir yaratık bir öğünde 40\'tan fazla enerji kazanamaz.</b> Seninki, komşular, Efe\'ninkiler; hepsi.'], ['tarik', 'Kaç dosyayı değiştireceksin? 🤔 İpucu: yaratığının dosyası hâlâ donmuş 🧊']],
      why: 'Kural bütün yaratıklar için. Hepsi beslenirken ata sınıfı kullandığı için değişikliği tek bir yerde yapman yetecek.',
      spec: s => ['<b>yaratik.py</b> dosyasında <code>Yaratik</code>\'in <code>besle</code> metodunu değiştir: mama 40\'tan fazlaysa yalnızca 40 enerji eklensin.', `🧊 <code>${s.dosya}</code> dosyasına dokunma.`, 'Başka dosyalara da dokunmana gerek yok.'],
      ex: s => [['y = Yaratik("A", "Mars")', ''], ['y.enerji = 0', ''], ['y.besle(100)', '# enerji 40'], ['benim.enerji = 0', ''], ['benim.besle(50)', `# enerji ${Math.min(beslenen(s, 50), 40)}`]],
      hints: ['min() fonksiyonu iki sayıdan küçük olanı verir.', 'Senin yaratığın ve Hileci super().besle() kullanıyor; kural ata sınıfa girince onlara da geçer.'],
      done: [['tarik', '<b>Tek satır</b> değiştirdin, gemideki bütün yaratık sınıfları yeni kurala uydu. Kalıtımın asıl gücü bu.'], ['nova', 'Radarda bir şey var... ☄️ Ama önce son bir kontrol.']]
    }),

    /* ---------------- 6 · Meteor alarmı ---------------- */
    T_('GB-28', 6, 'uml', 'Mimari: kim kendi tehlikesini biliyor?', {
      win: 'arch',
      say: [['tarik', 'Bugün hiç UML çizmedin, fark ettin mi? Ama <b>Mimari</b> penceresine bak: yazdığın kodun UML\'i kendiliğinden çizildi.']],
      why: 'Kalıtımın ve override\'ın diyagramda nasıl göründüğünü göreceksin.',
      spec: ['<b>Mimari</b> penceresinde herhangi bir kutudaki <code>tehlikede()</code> satırına tıkla; aynı metodu kendisi yazan bütün sınıflar parlayacak.', 'Parlayan kutuları say.', 'Sayıyı pencerenin üstündeki kutuya yaz, <b>Gönder</b>\'e bas.'],
      hints: ['Mimari penceresi açık değilse alttaki görev çubuğundan aç.', 'tehlikede()\'yi miras alan ama kendisi yazmayan sınıfların kutusunda o satır görünmez.'],
      done: [['tarik', 'Ata sınıfın kutusundaki her metot bir varsayılan; çocuk kutularda tekrar görünen her metot bir override.']]
    }),
    T_('GB-29', 6, 'live', '☄️ Meteor alarmı!', {
      fresh: true, needAlarm: true, allTests: true,
      say: [['orbit', '🚨🚨 METEOR YAĞMURU! Bütün yaratıklar alarmda!'], ['nova', 'Herkes yerine! <b>Son sınav</b>: alarm çalacak, her yaratık kendi tepkisini verecek. Tek bir hata görmek istemiyorum.']],
      why: 'Bugün yazdığın her şey birlikte çalışacak.',
      spec: ['<b>🚀 Gemiye Yükle</b>\'ye bas.', '<b>🏠 Koğuş</b>\'ta alarmı izle: ORBİT tek bir <code>kogus.alarm()</code> çağrısı yapıyor.', 'Koğuşta 8 yaratık olmalı: seninki, 4 komşu ve Efe\'nin 3 yaratığı.', 'Sabahtan beri kapattığın görevlerin testleri bozulmamış olmalı.'],
      done: [['orbit', '✅ Meteor yağmuru atlatıldı. Kayıp yok.'], ['nova', 'Bakıcı! Bugünden itibaren bu koğuştan sen sorumlusun. 👏'], ['efe', 'Bana da öğretir misin? 🙃']]
    }),
    T_('GB-30', 6, 'pdf', 'Vardiya bitti: PDF\'ini teslim et', {
      say: [['nova', 'Vardiya bitiyor. Dr. Ada yaratığının sağlık raporunu istiyor.'], ['ada', 'PDF\'te kodundan çizilen UML, bütün kodun ve yaratığının bakıcı raporu olacak. 🩺']],
      why: 'Bugünkü çalışmanı hocana teslim edeceğin dosya.',
      spec: ['<b>📄 PDF Al</b>\'a bas.', '<b>Adını, soyadını ve okul numaranı</b> yaz. Numara, yumurtayı çatlattığın numarayla aynı olmalı.', 'İnen PDF\'i hocana teslim et.'],
      done: [['ada', 'Rapor tamam. Son bir şey kaldı...']]
    }),
    T_('GB-31', 6, 'send', '🛸 Gemiye gönder: ortak sahne', {
      say: [['nova', 'Hocanın ekranında bütün sınıfın yaratıklarını topladığı <b>dev bir gemi</b> var! Yaratığını oraya gönder. 🛸'], ['ada', 'Oraya yalnızca yaratığın gider: adı, türü, sesi. Senin adın ya da numaran <b>gitmez</b>.']],
      why: 'Bu son adım isteğe bağlı. Bağlantı olmazsa ödevin yine tamam; PDF\'ini zaten aldın.',
      spec: ['Hocanın tahtaya yazdığı <b>sınıf kodunu</b> yaz.', 'İstersen bir <b>takma ad</b> yaz (gerçek adını yazma).', '<b>🛸 Gönder</b>\'e bas ve hocanın ekranına bak!', 'Gönderemezsen <b>Atla</b>\'ya bas; sorun değil.'],
      done: [['nova', 'Yaratığın büyük gemiye ulaştı! Bugün harikaydın, bakıcı. 🚀']]
    })
  ];
  const TBY = Object.fromEntries(TICKETS.map(t => [t.id, t]));

  const EFE = {
    1: `class Firfir(Yaratik):
    def __init__(self, ad):
        self.donme_hizi = 3

    def ses_cikar(self):
        return "Fırrr!"
`,
    2: `class Uykusuz(Yaratik):
    def ses_cikar(self):
        return "Uyumam ben!"

    def gece_olnca(self):
        return self.ad + " gece nöbetinde, gözü kapıda."
`,
    3: `class Hileci(Yaratik):
    def besle(self, miktar):
        # "10 kat yesin, çabuk büyüsün" — Efe
        self._Yaratik__enerji = self.enerji + miktar * 10
        return self.ad + " tıkındı!"
`
  };
  const EFE_SINIF = { 1: 'Firfir', 2: 'Uykusuz', 3: 'Hileci' };
  const REVIEWS = {
    efe: {
      title: 'bakim.py', by: 'efe',
      ask: 'Efe\'nin gece bakım kodu. Yeni bir yaratık gelince bu kodun kaç yerine dokunmak gerekir? Yaratığın <b>türüne</b> bakan bütün satırlara tıkla.',
      code: s => `# bakim.py — Efe: "Her yaratığı tek tek kontrol ediyorum, çok güvenli!" 😎
def gece_rutini(kogus):
    sonuc = []
    for y in kogus:
        if type(y).__name__ == "${s.cls}":
            sonuc.append(y.ad + " uyuyor (sanırım)")
        elif type(y).__name__ == "Pufbalik":
            sonuc.append(y.ad + " uyuyor. Zzz")
        elif isinstance(y, TasDev):
            sonuc.append(y.ad + " uyuyor. Zzz Horultusu gemiyi titretiyor.")
        elif isinstance(y, Gecekusu):
            sonuc.append(y.ad + " gece nöbetinde.")
        else:
            sonuc.append("???")
    return sonuc
`, bad: [5, 7, 9, 11],
      miss: 'Hepsi bu kadar değil. Türe bakan satır kılık değiştirebilir: type(y).__name__ de, isinstance de aynı soruyu soruyor.',
      wrong: 'İşaretlediğin satırlardan bazıları masum. Yalnızca "bu nesnenin türü ne?" diye soran satırları işaretle.'
    }
  };
  const TEST_LBL = {
    yaratik: 'Yaratik: kurulum + durum()', enerji: 'enerji property', davranis: 'Yaratik davranışları', sayac: 'Yaratik.sayac',
    kayit: 'Yaratığının kaydı', ses: 'ses_cikar()', besle: 'besle()', gece: 'gece_olunca()', tehlike: 'tehlikede()', marifet: 'marifet()',
    kogus: 'Kogus', rapor: 'rapor_ver()', efe1: 'Firfir', efe2: 'Uykusuz', efe3: 'Hileci', kural: '40 kuralı'
  };

  const WIKI = [
    { k: 'gizli', t: 'Gizli (private)', sub: 'çift alt çizgi', code:
`class Kasa:
    def __init__(self):
        self.__sifre = "1234"     # gizli

    def ac(self, deneme):
        return deneme == self.__sifre

k = Kasa()
print(k.ac("0000"))       # False
# print(k.__sifre)        → AttributeError!

# Python adı gizlice değiştirir:
#   sınıfın içindeki self.__sifre → k._Kasa__sifre
# Alt sınıf bile bu adı GÖREMEZ.`, note: 'Python\'da gizlilik bir anlaşmadır: _Kasa__sifre yazarak arka kapıdan girilebilir ama girilmez. Gizli değere dışarıdan property ya da metot üzerinden ulaşılır.' },
    { k: 'property', t: 'Property', sub: '@property ve setter', code:
`class Termometre:
    def __init__(self):
        self.__derece = 20

    @property
    def derece(self):              # okuma: t.derece
        return self.__derece

    @derece.setter
    def derece(self, deger):       # yazma: t.derece = 99
        if deger > 60:
            deger = 60
        self.__derece = deger      # gizli alana yaz!

t = Termometre()
t.derece = 99
print(t.derece)                    # 60`, note: 'Dışarıdan sıradan bir özellik gibi görünür (parantez yok) ama okurken ve yazarken senin metodun çalışır. Setter yazmazsan özellik salt okunur olur. Setter içinde self.derece = ... yazarsan setter kendini çağırır: gizli alanı kullan.' },
    { k: 'sinif', t: 'Sınıf değişkeni', sub: 'herkesin ortak sayacı', code:
`class Ogrenci:
    toplam = 0                     # sınıf değişkeni: hepsine ortak

    def __init__(self, ad):
        self.ad = ad               # nesne özelliği: herkese ayrı
        Ogrenci.toplam += 1        # sınıfın adı üzerinden!

Ogrenci("Ali")
Ogrenci("Ayşe")
print(Ogrenci.toplam)              # 2`, note: 'self.toplam += 1 yazarsan Python o nesneye özel yeni bir toplam yaratır; sınıfınki artmaz. Sınıf değişkenini sınıfın adıyla değiştir.' },
    { k: 'super', t: 'super()', sub: 'ata sınıfa sor', code:
`class Calisan:
    def __init__(self, ad, maas):
        self.ad = ad
        self.maas = maas

    def odeme(self):
        return self.maas

class Mudur(Calisan):
    def __init__(self, ad):
        super().__init__(ad, 9000)   # sabit değeri ben veririm
        self.__prim = 500            # bu bana özgü

    def odeme(self):                 # genişlet: ataya sor, ekle
        return super().odeme() + self.__prim`, note: 'Alt sınıf __init__ yazarsa atanınki KENDİLİĞİNDEN çalışmaz: super().__init__(...) ile çağırırsın. super().metot() ata sınıfın işini yaptırır; sen üstüne eklersin.' },
    { k: 'override', t: 'Override', sub: 'aynı ad, yeni davranış', code:
`class Arac:
    def korna(self):
        return "Düt!"

class Bisiklet(Arac):
    def korna(self):          # tamamen değiştir: super yok
        return "Zırrr!"

class Tren(Arac):
    def kornaa(self):         # ❌ yanlış ad! override DEĞİL
        return "Tuuut!"

print(Bisiklet().korna())     # Zırrr!
print(Tren().korna())         # Düt!  (atanınki çalıştı)`, note: 'Metodu tamamen değiştirmek için super() çağırma. Adı bir harf bile farklıysa Python hata vermez; sadece override olmaz.' },
    { k: 'poly', t: 'Çok biçimlilik', sub: 'tek çağrı, çok davranış', code:
`class Oyun:
    def __init__(self):
        self.oyuncular = []

    def ekle(self, o):
        self.oyuncular.append(o)

    def tur(self):
        hamleler = []
        for o in self.oyuncular:
            hamleler.append(o.hamle())   # kim olduğunu sormaz!
        return hamleler

# KÖTÜSÜ:
#   if type(o).__name__ == "Sovalye": ...
#   elif isinstance(o, Buyucu): ...      ← yeni tür = yeni elif`, note: 'Bir listedeki nesnelerin türüne bakan if zinciri görürsen dur: bu iş o nesnenin kendi metodu olamaz mı?' },
    { k: 'sablon', t: 'Atadan çocuğa çağrı', sub: 'ata, çocuğun metodunu kullanır', code:
`class Hayvan:
    def ses(self):
        return "..."

    def tanit(self):                       # yalnızca atada!
        return "Ben böyle konuşurum: " + self.ses()

class Kedi(Hayvan):
    def ses(self):
        return "Miyav"

print(Kedi().tanit())    # Ben böyle konuşurum: Miyav`, note: 'tanit() yalnızca atada yazıldı ama self.ses() dediği için, çağıran nesne hangi sınıftansa onun ses()\'i çalışır. Ata sınıf iskeleti kurar, ayrıntıyı çocuklar doldurur.' },
    { k: 'acik', t: 'Tek yerde değiştir', sub: 'kural atada yaşar', code:
`class Hesap:
    def yatir(self, miktar):
        miktar = min(miktar, 5000)      # YENİ kural: tek satır
        self.bakiye += miktar

class OgrenciHesabi(Hesap):
    def yatir(self, miktar):
        super().yatir(miktar + 10)      # dokunulmadı, kuralı miras aldı

class AileHesabi(Hesap):
    pass                                # dokunulmadı`, note: 'Ortak kural ata sınıfta, çocuklar da super() ile ataya devrediyorsa, kural değiştiğinde yalnızca ata sınıf değişir. Çocuklar kendi işini kendi değiştirmeden yeni kurala uyar.' }
  ];

  /* ---------------- dosyalar ---------------- */
  const BASE_DOSYA = 'yaratiklar/yaratik.py';
  const fileInfo = () => {
    const o = { [BASE_DOSYA]: 'Yaratik' };
    if (SP()) o[SP().dosya] = SP().cls;
    o['kogus.py'] = 'Kogus'; o['efe.py'] = null; o['gemi.py'] = null;
    return o;
  };
  const fileOrder = () => Object.keys(fileInfo());
  const newFile = yol => {
    if (yol === 'gemi.py') return `# gemi.py — Geminin kayıt defteri.\n# Kendi yaratığını burada üret ve ona bir isim ver!\n# Bu dosyadaki benim değişkeni, ORBİT'in bakacağı yaratıktır.\n\n`;
    if (yol === 'efe.py') return `# efe.py — Efe'nin dosyası. "Benim bilgisayarımda çalışıyordu." 😅\n\n`;
    const ad = fileInfo()[yol];
    return `# ${yol}\n# ${ad} sınıfını buraya yaz. Ne yapacağın Telsiz penceresindeki görev kartında, yazım örnekleri 📚 Rehber'de.\n# Diğer dosyalardaki sınıfları doğrudan kullanabilirsin; import yazmana gerek yok.\n\n`;
  };
  const DENEME = `# deneme.py — DENEME ALANI
#
# Burası senin karalama defterin. Sınıfları buraya YAZMA; her sınıfın kendi
# dosyası var (soldaki dosya ağacına bak). Burada nesne üretip ne yaptıklarını
# kendi gözünle görebilirsin.
#
# Bu dosya gemiye yüklenmez, testlere de girmez. 🚀 Gemiye Yükle'ye basınca
# çalışır ve print() çıktıları alttaki Konsol'da görünür.
#
# Denemek istediğin satırların başındaki # işaretini sil:

# y = Yaratik("Bobo", "Mars")
# print(y.durum())

`;

  /* =====================================================================
     DURUM
     ===================================================================== */
  const fresh = () => ({
    v: 1, intro: false, cur: -1, done: {}, chat: [], hint: {}, no: null, spec: null, komsu: false,
    files: { 'deneme.py': DENEME }, file: 'deneme.py',
    deploys: 0, openDeploy: 0, tests: {}, analysis: null, last: null, freeze: null, liveTab: 'kabin',
    win: {}, events: {}, sent: null, teacherUsed: false
  });
  let S = load() || fresh();
  const T = { z: 10, shown: 0, pump: null, runBusy: false, plays: [], hiMeth: null, drag: null, teacherOk: false, revMarks: [], revMsg: '', errFile: null, errLine: null, wikiK: null, sending: false, sendMsg: '', kfaz: null, draft: { sinif: '', bakici: '' } };
  let root = null;

  function load() {
    try { const t = sessionStorage.getItem(SAVE_KEY); return t ? Object.assign(fresh(), JSON.parse(t)) : null; } catch (_) { return null; }
  }
  function saveNow() { try { sessionStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (_) { /* depolama yoksa sorun değil */ } }
  const save = debounce(saveNow, 300);
  const curT = () => TICKETS[S.cur] || null;
  const doneCount = () => Object.keys(S.done).length;
  const allDone = () => doneCount() >= TICKETS.length;
  const pdfOpen = () => (curT() && (curT().type === 'pdf' || curT().type === 'send')) || allDone() || T.teacherOk;
  const OGR = () => window.NYP_OGRETMEN || null;
  const filesPayload = () => {
    const o = { 'orbit.py': H9Py.ORBIT };
    fileOrder().forEach(y => {
      if (y === 'kogus.py' && S.komsu) o['komsular.py'] = H9Py.KOMSULAR;
      if (S.files[y] != null) o[y] = S.files[y];
    });
    if (S.komsu && !o['komsular.py']) o['komsular.py'] = H9Py.KOMSULAR;
    o['deneme.py'] = S.files['deneme.py'];
    return o;
  };
  const benimAd = () => (S.last && S.last.benim && S.last.benim.ad) || null;
  const cizBenim = m => (SP() ? Y().cizim(SP(), m) : '');

  /* ---- gemi saati: her görev vardiyayı ilerletir (06:00 → 24:00) ---- */
  function clock() {
    const m = 6 * 60 + Math.round((doneCount() / TICKETS.length) * 18 * 60);
    return String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  }

  /* =====================================================================
     GÖREV AKIŞI
     ===================================================================== */
  function openTicket(i) {
    S.cur = i; S.openDeploy = S.deploys;
    const t = curT();
    if (!t) { saveNow(); return; }
    const prev = TICKETS[i - 1];
    if (!prev || prev.ch !== t.ch) S.chat.push({ div: CHAPTERS[t.ch] });
    (V(t.say) || []).forEach(m => S.chat.push({ w: m[0], h: m[1] }));
    S.chat.push({ yeni: t.id });
    if (t.type === 'quiz') S.chat.push({ q: t.id });
    if (t.komsu && !S.komsu) { S.komsu = true; }
    if (t.efe && !new RegExp('^class ' + EFE_SINIF[t.efe] + '\\b', 'm').test(S.files['efe.py'] || '')) {
      const k = S.files['efe.py'];
      S.files['efe.py'] = (k ? k.replace(/\s*$/, '\n\n\n') : newFile('efe.py')) + EFE[t.efe];
      if (S.file === 'efe.py' && ED.ta) ED.ta.value = S.files['efe.py'];
    }
    const files = V(t.files);
    (files || []).forEach(y => { if (S.files[y] == null) S.files[y] = newFile(y); });
    if (files && ED.ta) { switchFile(files[0]); openWin('code'); }
    if (t.freeze) S.freeze = freezeHash();
    if (t.type === 'review') { T.revMarks = []; T.revMsg = ''; openWin('review'); }
    if (t.win) openWin(t.win);
    if (t.type === 'egg' || t.id === 'GB-02') { S.liveTab = t.type === 'egg' ? 'kabin' : 'kart'; openWin('live'); }
    saveNow(); pump();
  }
  const freezeHash = () => { const c = SP() && S.analysis && S.analysis.classes && S.analysis.classes[SP().cls]; return c ? c.hash : null; };
  function finish(t) {
    S.done[t.id] = true;
    (V(t.done) || []).forEach(m => S.chat.push({ w: m[0], h: m[1] }));
    toast(`📡 ${t.id} tamam · ${strip(V(t.title))}`, 'star');
    if (t.type === 'review') closeWin('review');
    openTicket(S.cur + 1);
    if (allDone()) setTimeout(finale, 2600);
  }
  const strip = s => String(s).replace(/<[^>]+>/g, '');
  // Görevin kapanma koşulları: her satır bir koşul
  function ticketRows(t) {
    const rows = [], denendi = S.deploys > S.openDeploy, L = S.last || {};
    const R = (label, ok, msg) => rows.push({ label, ok, msg });
    const tests = t.allTests ? Object.keys(TEST_LBL) : (t.tests || []);
    tests.forEach(k => {
      const r = S.tests[k];
      if (t.allTests && r && r[0]) return;
      R(TEST_LBL[k] + ' testi', !!(r && r[0]), !denendi ? '' : r ? r[1] : 'Kod derlenemedi.');
    });
    if (t.allTests && !rows.length && S.deploys > 0) R('Bütün testler', true, '');
    if (t.freeze) {
      R('🧊 Yaratığının dosyası değişmedi', !S.freeze || freezeHash() === S.freeze || !freezeHash(), `Tarık: "${SP() ? SP().cls : 'Yaratığın'} sınıfına dokunmuşsun. Bu talep yalnızca ata sınıfta çözülmeli." Yaratığının sınıfını eski hâline getir.`);
    }
    if (t.fresh) R('Gemiye yüklendi', S.deploys > S.openDeploy, '');
    if (t.needBenim) R('Yaratığın kabininde uyandı', !!(L.benim && L.benim.cls === (SP() && SP().cls)), denendi ? 'gemi.py dosyasında benim = ' + (SP() ? SP().cls : '...') + '("bir isim") satırı olmalı.' : '');
    if (t.needGun) {
      const g = L.gun, ok = !!(g && !g.err && g.olaylar.length === 10 && g.olaylar.every(e => e.enerji != null && e.enerji >= 0 && e.enerji <= 100));
      R('Gün hatasız geçti', ok, !denendi ? '' : !g ? 'Gün başlayamadı: gemi.py\'de benim yaratığı olmalı.' : g.err ? `${g.nerede || 'Bir olay'} sırasında hata: ${H9Py.explain(g.err).title}` : 'Enerji 0-100 aralığının dışına çıktı.');
    }
    if (t.needGece || t.needAlarm) {
      const k = L.kogus;
      const gok = !!(k && !k.err && !k.gece_err && k.gece && k.gece.length === k.uyeler.length);
      R('Koğuş gecesi hatasız', gok, !denendi ? '' : !k ? 'Koğuş kurulamadı: Kogus sınıfı ve benim yaratığı olmalı.' : k.err ? H9Py.explain(k.err).title : k.gece_err ? 'gece(): ' + H9Py.explain(k.gece_err).title : 'gece() her yaratık için bir cevap döndürmeli.');
      if (t.needAlarm) {
        R('Alarmda herkes tepki verdi', !!(k && !k.alarm_err && k.alarm && k.alarm.length === k.uyeler.length), !denendi ? '' : k && k.alarm_err ? 'alarm(): ' + H9Py.explain(k.alarm_err).title : '');
        R('Koğuşta 8 yaratık', !!(k && k.uyeler.length >= 8), !denendi || !k ? '' : `Koğuşta ${k.uyeler.length} yaratık var. Efe'nin 3 yaratığı da üretilebiliyor mu?`);
      }
    }
    return rows;
  }
  const ticketOk = t => (t.type === 'code' || t.type === 'live') && ticketRows(t).every(r => r.ok);
  function advance() {
    let t = curT(), n = 0;
    while (t && ticketOk(t) && n++ < 40) { finish(t); t = curT(); }
    renderAll();
  }
  function finale() {
    confetti(); setTimeout(confetti, 700);
    const s = SP() || DEF;
    modal(`<div class="w9-idcard"><div class="h">GALAKTİK BARINAK · BAKICI KARTI</div><div class="b"><span class="p">${cizBenim('trick')}</span><div><small>Unvan</small><b>Baş Bakıcı</b><small>Yaratığın</small><i>${esc(benimAd() || '?')} · ${esc(s.tur)} · ${esc(s.kod)}</i><small>Bugün</small><i>${TICKETS.length} / ${TICKETS.length} görev · meteor yağmuru atlatıldı</i></div></div></div>
      <h3>Vardiya bitti, barınak emin ellerde! 🛸</h3>
      <p>Bugün <b>kalıtım</b>, <b>override</b> (değiştirme ve genişletme), <b>super()</b>, <b>gizli alanlar</b>, <b>property</b>, <b>sınıf değişkeni</b> ve <b>çok biçimlilik</b> ile çalıştın.</p>
      <p class="w9-sub">PDF'ini hocana teslim etmeyi unutma.</p>`, [{ label: 'Harika!', cls: 'w9-go' }]);
  }

  /* =====================================================================
     MODAL / TOAST / KONFETİ
     ===================================================================== */
  function ensureGlobals() {
    if (!$('#nyp-modal')) {
      const m = document.createElement('div'); m.className = 'modal'; m.id = 'nyp-modal'; m.hidden = true;
      m.innerHTML = '<div class="modal-card" id="nyp-modal-card" role="dialog" aria-modal="true"></div>';
      document.body.appendChild(m);
    }
    if (!$('#nyp-toasts')) { const t = document.createElement('div'); t.className = 'toasts'; t.id = 'nyp-toasts'; t.setAttribute('aria-live', 'polite'); document.body.appendChild(t); }
  }
  function modal(html, buttons, cls) {
    const m = $('#nyp-modal'), card = $('#nyp-modal-card');
    card.className = 'modal-card ' + (cls || 'w9m');
    card.innerHTML = html + (buttons && buttons.length ? `<div class="row">${buttons.map((b, i) => `<button class="btn ${b.cls || ''}" data-mb="${i}">${b.label}</button>`).join('')}</div>` : '');
    m.hidden = false;
    card.onclick = e => {
      const b = e.target.closest('[data-mb]');
      if (b) { const B = buttons[+b.dataset.mb]; if (!B.keep) closeModal(); if (B.fn) B.fn(); }
    };
    const btns = card.querySelectorAll('.row .btn');
    const risky = buttons && buttons.length && buttons[buttons.length - 1].cls === 'lava';
    const f = risky ? btns[0] : btns[btns.length - 1];
    if (f) f.focus({ preventScroll: true });
    return card;
  }
  function closeModal() { $('#nyp-modal').hidden = true; $('#nyp-modal-card').className = 'modal-card'; }
  function toast(text, kind, ms) {
    const box = $('#nyp-toasts');
    const t = document.createElement('div');
    t.className = 'toast ' + (kind || '');
    t.textContent = text;
    box.appendChild(t);
    while (box.children.length > 3) box.firstChild.remove();
    setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 320); }, ms || 3000);
  }
  function confetti() {
    const cols = ['#B497FF', '#FFD15C', '#7FD8C8', '#FF8FB1', '#8EC8FF', '#3A3358'];
    for (let i = 0; i < 70; i++) {
      const p = document.createElement('div');
      p.className = 'confetti';
      p.style.left = Math.random() * 100 + 'vw';
      p.style.background = pick(cols);
      p.style.animationDuration = 1.8 + Math.random() * 1.4 + 's';
      p.style.animationDelay = Math.random() * 0.4 + 's';
      document.body.appendChild(p);
      setTimeout(() => p.remove(), 3800);
    }
  }

  /* =====================================================================
     YUMURTA
     ===================================================================== */
  function hatch() {
    if (SP()) { showCard(); return; }
    const card = modal(`<div class="w9-egg big">${eggSVG()}</div><h3>Yumurtayı çatlat</h3>
      <p>Okul numaranı yaz. Yaratığın bu numaraya göre belirlenir ve <b>PDF'ine de yazılır</b>; hocan yaratığın sana ait olduğunu buradan kontrol eder.</p>
      <input id="w9-no" class="w9-in" inputmode="numeric" autocomplete="off" placeholder="Okul numaran">
      <p class="pdf-err" id="w9-noerr" hidden></p>`,
    [{ label: 'Vazgeç' }, { label: '🥚 Çatlat!', cls: 'w9-go', keep: true, fn: () => {
      const no = $('#w9-no').value.trim();
      if (!/^\d{3,15}$/.test(no)) { const e = $('#w9-noerr'); e.textContent = 'Okul numaran yalnızca rakamlardan oluşmalı.'; e.hidden = false; return; }
      S.no = no; S.spec = Y().spec(no); DEF = null;
      try { const st = JSON.parse(sessionStorage.getItem('nyp-ogrenci') || '{}'); st.no = no; sessionStorage.setItem('nyp-ogrenci', JSON.stringify(st)); } catch (_) { /* yok */ }
      saveNow();
      crackAnim();
    } }]);
    const i = $('#w9-no', card); i.focus();
    i.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); card.querySelector('.row .btn:last-child').click(); } });
  }
  function eggSVG(cr) {
    return `<svg viewBox="0 0 120 140" aria-hidden="true"><ellipse cx="60" cy="132" rx="34" ry="5" fill="#3A3358" opacity=".12"/>
      <path d="M60 10 C88 10 104 58 104 86 C104 114 84 130 60 130 C36 130 16 114 16 86 C16 58 32 10 60 10 Z" fill="#FFF6E3" stroke="#3A3358" stroke-width="3"/>
      <circle cx="44" cy="62" r="8" fill="#C9B6FF"/><circle cx="76" cy="50" r="6" fill="#9FE3D2"/><circle cx="70" cy="96" r="10" fill="#FFC4D8"/><circle cx="40" cy="100" r="5" fill="#FFD86B"/>
      ${cr ? '<path d="M18 78 L34 70 L44 82 L58 68 L70 82 L84 70 L102 80" fill="none" stroke="#3A3358" stroke-width="3" stroke-linejoin="round"/>' : ''}</svg>`;
  }
  function crackAnim() {
    const s = SP();
    modal(`<div class="w9-hatch"><div class="w9-egg shake">${eggSVG(true)}</div><div class="w9-born">${cizBenim('talk')}</div></div><h3 class="w9-hatch-t">Çatlıyor… 🥚</h3><p class="w9-sub" id="w9-hatchp">Bir saniye…</p>`, []);
    setTimeout(() => {
      const c = $('#nyp-modal-card');
      if (!c) return;
      c.querySelector('.w9-hatch').classList.add('open');
      c.querySelector('.w9-hatch-t').textContent = `Bir ${s.tur}! 🎉`;
      $('#w9-hatchp').innerHTML = `Kimlik kodu <b>${esc(s.kod)}</b> · ${esc(s.gezegen)} gezegeninden`;
      setTimeout(showCard, 1500);
    }, 1400);
  }
  function kartHTML() {
    const s = SP();
    if (!s) return '<p class="w9-empty">Yumurta henüz çatlamadı. 🥚</p>';
    return `<div class="w9-card"><div class="w9-card-h"><span>🩺 Dr. Ada · Kimlik Kartı</span><b>${esc(s.kod)}</b></div>
      <div class="w9-card-b"><div class="w9-card-p">${cizBenim('idle')}<b>${esc(benimAd() || 'adı henüz yok')}</b><small>${esc(s.tur)}</small></div>
      <ul>${Y().kart(s).map(([i, t]) => `<li><span>${i}</span><div>${t}</div></li>`).join('')}</ul></div>
      <div class="w9-card-f">Sınıf adı: <code>${esc(s.cls)}</code> · dosya: <code>${esc(s.dosya)}</code> · okul no: ${esc(s.no)}</div></div>`;
  }
  function showCard() {
    modal(kartHTML() + '<p class="w9-sub">Bu kart her zaman <b>Barınak → 📋 Kimlik</b> sekmesinde.</p>', [{ label: 'Kartı aldım 👍', cls: 'w9-go', fn: () => {
      const t = curT();
      if (t && t.type === 'egg') { S.liveTab = 'kart'; finish(t); renderAll(); }
    } }], 'w9m wide');
  }

  /* =====================================================================
     MASAÜSTÜ: pencereler ve görev çubuğu
     ===================================================================== */
  const WINS = {
    chat: { t: 'Telsiz', i: '📡', x: 0, y: 0, w: 28, h: 100, open: true },
    code: { t: 'Kod', i: '⌨️', x: 28, y: 0, w: 44, h: 100, open: true },
    live: { t: 'Barınak', i: '🛸', x: 72, y: 0, w: 28, h: 100, open: true },
    review: { t: 'Kod İnceleme', i: '🔍', x: 28, y: 2, w: 44, h: 96, open: false },
    board: { t: 'Görevler', i: '📋', x: 28, y: 3, w: 60, h: 90, open: false },
    arch: { t: 'Mimari', i: '🏛️', x: 28, y: 0, w: 72, h: 100, open: false },
    wiki: { t: 'Rehber', i: '📚', x: 28, y: 2, w: 52, h: 94, open: false }
  };
  const winOf = k => { S.win[k] = S.win[k] || { x: WINS[k].x, y: WINS[k].y, w: WINS[k].w, h: WINS[k].h, open: WINS[k].open, z: 1 }; return S.win[k]; };
  const winEl = k => root.querySelector(`.w9-win[data-win="${k}"]`);
  function applyWin(k) {
    const W = winOf(k), el = winEl(k);
    el.hidden = !W.open;
    el.style.left = W.x + '%'; el.style.top = W.y + '%'; el.style.width = W.w + '%'; el.style.height = W.h + '%'; el.style.zIndex = W.z;
  }
  function focusWin(k) {
    const W = winOf(k);
    W.z = ++T.z;
    Object.keys(WINS).forEach(x => winEl(x).classList.toggle('top', x === k));
    applyWin(k); renderTaskbar(); save();
  }
  function openWin(k) {
    winOf(k).open = true;
    if (k === 'board') renderBoard();
    if (k === 'arch') renderArch();
    if (k === 'wiki') renderWiki();
    if (k === 'review') renderReview();
    if (k === 'live') renderHab();
    focusWin(k);
    if (k === 'code') setTimeout(syncScroll, 0);
  }
  function closeWin(k) {
    const wasTop = winEl(k).classList.contains('top');
    winOf(k).open = false; applyWin(k);
    if (wasTop) {
      let best = null;
      Object.keys(WINS).forEach(x => { const w = winOf(x); if (w.open && (!best || w.z > winOf(best).z)) best = x; });
      if (best) focusWin(best);
    }
    renderTaskbar(); save();
  }
  function tile() {
    Object.keys(WINS).forEach(k => { const d = WINS[k], w = winOf(k); Object.assign(w, { x: d.x, y: d.y, w: d.w, h: d.h, open: d.open }); applyWin(k); });
    focusWin('code');
  }
  function winShell(k, body) {
    return `<section class="w9-win" data-win="${k}" aria-label="${WINS[k].t}" hidden>
      <header class="w9-wt" data-wdrag="${k}"><span class="i">${WINS[k].i}</span><b id="w9-wt-${k}">${WINS[k].t}</b><button data-act="wmin" data-k="${k}" title="Küçült" aria-label="Küçült">—</button></header>
      <div class="w9-wb">${body}</div><span class="w9-wr" data-wres="${k}" aria-hidden="true"></span></section>`;
  }
  function shellHTML() {
    return `<div class="w9-stars" aria-hidden="true"></div><div class="w9-desk" id="w9-desk">
        ${winShell('chat', '<div class="w9-pin" id="w9-pin"></div><div class="w9-feed" id="w9-chat" role="log"></div><div class="w9-typing" id="w9-typing" hidden></div>')}
        ${winShell('code', codeShell())}
        ${winShell('live', habShell())}
        ${winShell('review', '<div class="w9-rev" id="w9-rev"></div>')}
        ${winShell('board', '<div class="w9-board" id="w9-board"></div>')}
        ${winShell('arch', '<div class="w9-archtop" id="w9-archtop"></div><div class="w9-archc" id="w9-archc"></div>')}
        ${winShell('wiki', '<div class="w9-wiki" id="w9-wiki"></div>')}
      </div>
      <footer class="w9-task">
        <div class="w9-startw"><button class="w9-start" data-act="start" aria-haspopup="true">🛸 <b>ORBİT</b></button>
          <div class="w9-startm" id="w9-startm" hidden>
            <div class="brand">ORBİT<small>Galaktik Barınak · gemi bilgisayarı</small></div>
            <button data-act="help">❓ Nasıl çalışır?</button>
            <button data-act="card">📋 Kimlik kartım</button>
            <button data-act="tile">🗂️ Pencereleri düzenle</button>
            <button data-act="teacher" id="w9-tbtn" hidden>👩‍🏫 Öğretmen</button>
            <button data-act="reset" class="danger">↺ Her şeyi sıfırla</button>
            <hr><button data-act="home">⏻ Haftalara dön</button>
          </div></div>
        <nav class="w9-apps" id="w9-apps"></nav>
        <div class="w9-tray"><span class="w9-prog" id="w9-prog"></span><button class="w9-pdf" data-act="pdf" id="w9-pdfb"></button><span class="w9-clock" id="w9-clock" title="Gemi saati: her görev vardiyayı ilerletir"></span></div>
      </footer>
      <div class="w9-boot" id="w9-boot" hidden><div class="in"><div class="lg9">🛸</div><b>ORBİT</b><div class="bar"><i></i></div><small id="w9-bootm">Yıldız haritası yükleniyor…</small></div></div>`;
  }
  function renderTaskbar() {
    const top = Object.keys(WINS).find(k => winEl(k).classList.contains('top'));
    const L = S.last || {}, alarm = !!(L.kogus && (L.kogus.err || L.kogus.gece_err || L.kogus.alarm_err)) || !!(L.gun && L.gun.err);
    $('#w9-apps').innerHTML = Object.keys(WINS).filter(k => k !== 'review' || winOf(k).open || (curT() && curT().type === 'review')).map(k => {
      const W = winOf(k), al = k === 'live' && alarm;
      return `<button class="w9-app ${W.open ? 'open' : ''} ${top === k && W.open ? 'on' : ''} ${al ? 'alarm' : ''}" data-act="app" data-k="${k}"><span>${WINS[k].i}</span>${WINS[k].t}</button>`;
    }).join('');
    $('#w9-clock').textContent = '🕒 ' + clock();
    $('#w9-prog').textContent = `📡 ${doneCount()}/${TICKETS.length}`;
    const pb = $('#w9-pdfb'), open = pdfOpen();
    pb.classList.toggle('locked', !open);
    pb.textContent = open ? '📄 PDF Al' : '🔒 PDF';
    pb.title = open ? 'UML, kod ve bakıcı raporunu PDF olarak indir' : 'PDF son görevlerde açılır';
  }

  /* =====================================================================
     TELSİZ ve AKTİF GÖREV
     ===================================================================== */
  function msgHTML(m) {
    if (m.div) return `<div class="w9-div"><span>${esc(m.div)}</span></div>`;
    if (m.q) return quizHTML(TBY[m.q]);
    if (m.yeni) return `<div class="w9-yeni">📡 <b>Yeni görev: ${esc(strip(V(TBY[m.yeni].title)))}</b><span>Ne yapacağın en üstteki kartta yazıyor. ☝️</span></div>`;
    const W = WHO[m.w];
    return `<div class="w9-msg"><span class="av" style="background:${W.c}" title="${W.rol}">${W.em}</span><div><div class="n"><b>${W.ad}</b><small>${W.rol}</small></div><div class="t">${m.h}</div></div></div>`;
  }
  function quizHTML(t) {
    const st = S.hint['q' + t.id] || [], solved = !!S.done[t.id], son = st[st.length - 1], a = V(t.a), why = V(t.why_), code = V(t.code);
    return `<div class="w9-quiz" data-q="${t.id}"><div class="ask">${V(t.ask)}</div>${code ? `<pre class="w9-snip">${hlBlock(code)}</pre>` : ''}
      <div class="opts">${V(t.opts).map((o, i) => `<button data-qa="${i}" class="${st.includes(i) ? (i === a ? 'right' : 'wrong') : ''}" ${solved ? 'disabled' : ''}>${esc(o)}</button>`).join('')}</div>
      ${st.length ? `<div class="why ${son === a ? 'ok' : 'no'}">${son === a ? '✓ ' : '✗ '}${why[son]}</div>` : ''}</div>`;
  }
  function pump() {
    if (T.pump || T.shown >= S.chat.length) return;
    const next = S.chat[T.shown], ty = $('#w9-typing');
    const go = () => {
      T.pump = null; ty.hidden = true;
      const box = $('#w9-chat'), d = document.createElement('div');
      d.innerHTML = msgHTML(S.chat[T.shown]);
      while (d.firstChild) box.appendChild(d.firstChild);
      T.shown++;
      box.scrollTop = box.scrollHeight;
      pump();
    };
    if (next.w) {
      ty.hidden = false; ty.textContent = `${WHO[next.w].ad} yazıyor…`;
      T.pump = setTimeout(go, Math.min(1100, 350 + next.h.length * 3));
    } else T.pump = setTimeout(go, 150);
  }
  function renderChat() {
    const box = $('#w9-chat');
    box.innerHTML = S.chat.slice(0, T.shown).map(msgHTML).join('');
    box.scrollTop = box.scrollHeight;
    pump();
  }
  function refreshQuiz(id) {
    const el = root.querySelector(`.w9-quiz[data-q="${id}"]`);
    if (el) el.outerHTML = quizHTML(TBY[id]);
  }
  function sendForm() {
    const ok = !!(S.last && S.last.benim);
    const kod = ok ? Y().kodla(kayit('')) : '';
    return `<div class="sec w9-send"><label>Sınıf kodu<input id="w9-sinif" class="w9-in sm" maxlength="16" placeholder="tahtadaki kod" autocomplete="off" value="${esc(T.draft.sinif || (S.sent && S.sent.sinif) || '')}"></label>
      <label>Takma ad <small>(isteğe bağlı)</small><input id="w9-bakici" class="w9-in sm" maxlength="20" placeholder="ör. Uzay Kaptanı" autocomplete="off" value="${esc(T.draft.bakici)}"></label>
      ${T.sendMsg ? `<div class="w9-smsg">${T.sendMsg}</div>` : ''}
      ${ok ? `<details class="w9-yedek"><summary>Bağlantı yoksa: yaratık kodun</summary><p>Hocan isterse bu kodu ona ilet; sahneye elle ekleyebilir.</p><code>${esc(kod)}</code></details>` : '<p class="w9-smsg">Önce kodunu gemiye yükle (🚀); yaratığın gemide olmalı.</p>'}</div>`;
  }
  function renderPin() {
    const t = curT(), box = $('#w9-pin');
    if (!t) {
      box.innerHTML = S.cur < 0 ? '' : '<div class="w9-tk done"><div class="tt"><span class="id">🎉</span><b>Bütün görevler tamam</b></div><div class="bd">Vardiya bitti. Eline sağlık, bakıcı!</div></div>';
      return;
    }
    const rows = ticketRows(t), hints = V(t.hints) || [], shown = S.hint[t.id] || 0, files = V(t.files), wiki = V(t.wiki);
    const act = [];
    if (t.type === 'egg') act.push('<button class="btn w9-go sm" data-act="hatch">🥚 Yumurtayı çatlat</button>');
    if (t.type === 'review') act.push('<button class="btn w9-go sm" data-act="showrev">🔍 İncelemeyi aç</button>');
    if (t.type === 'uml') act.push('<button class="btn w9-go sm" data-act="showarch">🏛️ Mimari\'yi aç</button>');
    if (t.type === 'pdf') act.push('<button class="btn w9-go sm" data-act="pdf">📄 PDF Al</button>');
    if (t.type === 'send') act.push(`<button class="btn w9-go sm" data-act="send" ${T.sending ? 'disabled' : ''}>${T.sending ? '⏳ Gönderiliyor…' : '🛸 Gönder'}</button><button class="btn sm" data-act="skipsend">Atla</button>`);
    if (t.type === 'code' || t.type === 'live') act.push('<button class="btn w9-go sm" data-act="deploy">🚀 Gemiye Yükle</button>');
    if (shown < hints.length) act.push(`<button class="btn sm" data-act="hint">💡 Tarık'a sor (${hints.length - shown})</button>`);
    if (wiki) act.push(`<button class="btn sm" data-act="wikigo" data-k="${wiki}">📚 Rehber</button>`);
    if (t.type === 'code' && SP()) act.push('<button class="btn sm" data-act="card">📋 Kart</button>');
    const ex = V(t.ex);
    box.innerHTML = `<div class="w9-tk ${t.incident ? 'inc' : ''}"><div class="tt"><span class="id">${t.id}</span><b>${esc(strip(V(t.title)))}</b></div>
      <div class="sec why"><b>Neden?</b> ${V(t.why)}</div>
      ${files ? `<div class="sec nere"><b>Dosya:</b> ${files.map(y => `<button class="w9-fbtn ${S.file === y ? 'on' : ''}" data-act="file" data-k="${y}">📄 ${y}</button>`).join(' ')}</div>` : ''}
      <div class="sec"><b>Yapılacaklar</b><ol>${V(t.spec).map(x => `<li>${x}</li>`).join('')}</ol></div>
      ${t.type === 'send' ? sendForm() : ''}
      ${ex ? `<div class="sec"><b>Böyle çalışmalı</b><pre class="w9-ex">${ex.map(e => hlBlock(e[0]) + (e[1] ? `\n<span class="ar">→ ${esc(e[1])}</span>` : '')).join('\n')}</pre></div>` : ''}
      ${rows.length ? `<ul class="ck">${rows.map(r => `<li class="${r.ok ? 'ok' : 'no'}"><i>${r.ok ? '✓' : '○'}</i><span>${esc(r.label)}${!r.ok && r.msg ? `<small>${esc(r.msg)}</small>` : ''}</span></li>`).join('')}</ul>` : ''}
      ${shown ? `<div class="hints">${hints.slice(0, shown).map(h => `<div>🔧 ${esc(h)}</div>`).join('')}</div>` : ''}
      <div class="ac">${act.join('')}</div></div>`;
  }
  function renderBoard() {
    const col = (title, cls, list) => `<div class="w9-col ${cls}"><h4>${title}<small>${list.length}</small></h4>${list.map(t => `<div class="w9-card2 ${t.incident ? 'inc' : ''}"><small>${t.id}</small><b>${esc(strip(V(t.title)))}</b></div>`).join('') || '<p class="none">Boş</p>'}</div>`;
    const c = curT(), later = TICKETS.filter((t, i) => i > S.cur);
    $('#w9-board').innerHTML = `<div class="w9-sprint"><b>Vardiya planı</b><span>${CHAPTERS.map((n, i) => `<i class="${c && c.ch === i ? 'on' : (!c || i < c.ch) ? 'ok' : ''}">${esc(n)}</i>`).join('')}</span></div>
      <div class="w9-cols">${col('Sırada', 'todo', later.slice(0, 4))}${col('Sende', 'doing', c ? [c] : [])}${col('Bitti', 'finished', TICKETS.filter(t => S.done[t.id]).reverse())}</div>
      ${later.length > 4 ? `<p class="w9-sub">…ve ${later.length - 4} görev daha. Efe bugün ne yapacak, kim bilir. 😅</p>` : ''}`;
  }

  /* ---- kod inceleme ---- */
  function renderReview() {
    const t = curT(), box = $('#w9-rev');
    if (!t || t.type !== 'review') { box.innerHTML = '<p class="w9-empty">Şu an bekleyen kod incelemesi yok. ☕</p>'; return; }
    const R = REVIEWS[t.rev], lines = highlightPy(V(R.code).replace(/\n$/, ''));
    $('#w9-wt-review').textContent = 'Kod İnceleme · ' + R.title;
    box.innerHTML = `<div class="w9-revh"><span class="av" style="background:${WHO[R.by].c}">${WHO[R.by].em}</span><div>${R.ask}</div></div>
      <div class="w9-revc">${lines.map((h, i) => `<button class="${T.revMarks.includes(i + 1) ? 'mark' : ''}" data-rl="${i + 1}"><i>${i + 1}</i><code>${h || ' '}</code></button>`).join('')}</div>
      <div class="w9-revf"><span>${T.revMarks.length} satır işaretli</span>${T.revMsg ? `<em>${T.revMsg}</em>` : ''}<button class="btn w9-go" data-act="revsend">Gönder</button></div>`;
  }
  function reviewSend() {
    const t = curT(); if (!t || t.type !== 'review') return;
    const R = REVIEWS[t.rev], M = T.revMarks;
    const wrong = M.some(x => !R.bad.includes(x)), miss = R.bad.some(x => !M.includes(x));
    if (wrong) T.revMsg = R.wrong; else if (miss) T.revMsg = R.miss;
    if (wrong || miss) { renderReview(); return; }
    T.revMsg = ''; finish(t); renderAll();
  }
  function quizAnswer(id, i) {
    const t = TBY[id];
    if (!t || S.done[id]) return;
    const k = 'q' + id;
    S.hint[k] = (S.hint[k] || []).concat([i]);
    if (i === V(t.a) && curT() === t) { S.done[id] = true; refreshQuiz(id); delete S.done[id]; finish(t); renderAll(); }
    else { refreshQuiz(id); saveNow(); }
  }

  /* =====================================================================
     KOD PENCERESİ
     ===================================================================== */
  const LH = 21;
  const ED = { ta: null, hl: null, gut: null, cur: 1, lint: {}, hist: [], hi: -1 };
  const SNIPS = [['self.', 'self.'], ['def', 'def |(self):'], ['__init__', 'def __init__(self|):'], ['super().__init__()', 'super().__init__(|)'], ['super().', 'super().'], ['@property', '@property'], ['.setter', '@|.setter'], ['self.__', 'self.__'], ['return', 'return '], ['[ ]', '[|]']];
  const RO = { 'orbit.py': () => H9Py.ORBIT, 'komsular.py': () => H9Py.KOMSULAR };
  const CRUMB = { 'orbit.py': 'Salt okunur. Geminin bilgisayarı: sınıflarını nasıl kullandığına bak.', 'komsular.py': 'Salt okunur. Tarık\'ın yazdığı komşular; hepsi senin Yaratik sınıfından türüyor.', 'deneme.py': 'Deneme alanı: nesne üret, dene. Gemiye yüklenmez.', 'efe.py': 'Efe\'nin kodu. Düzeltmek senin işin. 😅', 'gemi.py': 'Kayıt defteri: benim = ... satırı burada.' };

  function codeShell() {
    return `<div class="w9-ebar">
        <button class="w9-deploy" data-act="deploy" id="w9-deploy">🚀 Gemiye Yükle <kbd>Ctrl</kbd><kbd>Enter</kbd></button>
        <ol class="w9-pipe" id="w9-pipe"><li data-p="derle">Derle</li><li data-p="test">Testler</li><li data-p="canli">Barınak</li></ol>
        <span class="w9-pys" id="w9-pys"></span>
      </div>
      <div class="w9-ide">
        <nav class="w9-tree" id="w9-tree" aria-label="Dosyalar"></nav>
        <div class="w9-edw">
          <div class="w9-crumb" id="w9-crumb"></div>
          <div class="w9-snips" id="w9-snips">${SNIPS.map((s, i) => `<button data-snip="${i}" tabindex="-1">${esc(s[0])}</button>`).join('')}</div>
          <div class="w9-ed">
            <div class="w9-gut" id="w9-gut" aria-hidden="true"></div>
            <div class="w9-edc"><pre class="w9-hl" id="w9-hl" aria-hidden="true"></pre><textarea id="w9-ta" spellcheck="false" wrap="off" autocapitalize="off" autocomplete="off" aria-label="Python kodu"></textarea></div>
            <div class="w9-chip" id="w9-chip" hidden></div>
          </div>
        </div>
      </div>
      <div class="w9-con">
        <div class="w9-conh"><b>Konsol</b><button data-act="clearcon">Temizle</button></div>
        <div class="w9-cout" id="w9-cout"><div class="w9-cl info">🚀 Gemiye Yükle: kodun derlenir, testlerden geçer, yaratığın Barınak'ta canlanır. print() çıktıları ve hatalar burada.</div></div>
        <label class="w9-repl"><span>&gt;&gt;&gt;</span><input id="w9-repl" placeholder='Bir ifade dene: Yaratik("Bobo", "Mars").durum()' spellcheck="false" autocomplete="off"></label>
      </div>`;
  }
  const PY_TOK = /(#[^\n]*)|("""[\s\S]*?(?:"""|$)|'''[\s\S]*?(?:'''|$)|[rRbBuUfF]{0,2}"(?:[^"\\\n]|\\.)*"?|[rRbBuUfF]{0,2}'(?:[^'\\\n]|\\.)*'?)|(@[A-Za-z_][\w.]*)|\b(class|def|return|if|elif|else|for|while|in|not|and|or|is|None|True|False|pass|import|from|as|try|except|finally|raise|with|lambda|break|continue|global|nonlocal|yield|del|assert)\b|\b(self|super)\b|\b(print|len|range|isinstance|issubclass|list|dict|str|int|float|bool|max|min|sum|abs|round|type|hasattr|getattr|sorted|property)\b|\b(\d+(?:\.\d+)?)\b|(?<=\bclass\s+)([A-Za-z_ÇĞİÖŞÜçğıöşü][\wÇĞİÖŞÜçğıöşü]*)|(?<=\bdef\s+)([A-Za-z_ÇĞİÖŞÜçğıöşü][\wÇĞİÖŞÜçğıöşü]*)/g;
  const TOK_CLS = ['', 'cm', 'st', 'dc', 'kw', 'sf', 'bi', 'nu', 'cn', 'fn'];
  function highlightPy(code) {
    const lines = [''];
    const push = (text, c) => text.split('\n').forEach((p, i) => { if (i) lines.push(''); if (p) lines[lines.length - 1] += c ? `<span class="${c}">${esc(p)}</span>` : esc(p); });
    let last = 0, m;
    PY_TOK.lastIndex = 0;
    while ((m = PY_TOK.exec(code))) {
      if (!m[0]) { PY_TOK.lastIndex++; continue; }
      push(code.slice(last, m.index));
      let g = 1; while (!m[g]) g++;
      push(m[0], TOK_CLS[g]);
      last = PY_TOK.lastIndex;
    }
    push(code.slice(last));
    return lines;
  }
  const hlBlock = code => highlightPy(code).map(l => l || ' ').join('\n');
  const readOnly = () => !!RO[S.file];
  const curText = () => (readOnly() ? RO[S.file]() : (S.files[S.file] || ''));
  function renderTabs() {
    const item = (y, ad, cls) => `<button class="f ${S.file === y ? 'on' : ''} ${cls || ''}" data-act="file" data-k="${y}" title="${y}">${ad}</button>`;
    const fr = S.freeze && curT() && curT().freeze;
    const yr = fileOrder().filter(y => y.startsWith('yaratiklar/') && S.files[y] != null);
    $('#w9-tree').innerHTML = (yr.length ? '<div class="d">🐾 yaratiklar/</div>' + yr.map(y => item(y, y.slice(11) + (fr && SP() && y === SP().dosya ? ' 🧊' : ''), 'in')).join('') : '') +
      (S.files['kogus.py'] != null ? item('kogus.py', 'kogus.py') : '') +
      (S.files['efe.py'] != null ? item('efe.py', 'efe.py', 'hot') : '') +
      (S.files['gemi.py'] != null ? item('gemi.py', '🛸 gemi.py') : '') +
      '<hr>' + item('deneme.py', '✏️ deneme.py') + item('orbit.py', '🔒 orbit.py', 'ro') + (S.komsu ? item('komsular.py', '🔒 komsular.py', 'ro') : '');
    const y = S.file, ad = fileInfo()[y];
    $('#w9-crumb').innerHTML = `<b>${y}</b> <span>${CRUMB[y] || (ad ? ad + ' sınıfı burada.' : '')}</span>`;
  }
  function switchFile(k) {
    if (S.files[k] == null && !RO[k]) k = 'deneme.py';
    S.file = k; ED.ta.value = curText(); ED.ta.readOnly = readOnly(); ED.ta.scrollTop = 0; ED.ta.scrollLeft = 0; ED.cur = 1;
    $('#w9-snips').hidden = readOnly();
    renderTabs(); hlRender(); save();
  }
  function hlRender() {
    const lines = highlightPy(ED.ta.value);
    const bad = T.errFile === S.file ? T.errLine : ED.lint[S.file];
    ED.hl.innerHTML = lines.map((h, i) => `<div class="${i + 1 === bad ? 'err' : ''}${i + 1 === ED.cur ? ' cur' : ''}">${h || ' '}</div>`).join('') + '<div> </div>';
    ED.gut.innerHTML = lines.map((_, i) => `<div class="${i + 1 === bad ? 'err' : ''}${i + 1 === ED.cur ? ' cur' : ''}">${i + 1}</div>`).join('') + '<div></div>';
    syncScroll();
  }
  function syncScroll() { ED.hl.scrollTop = ED.ta.scrollTop; ED.hl.scrollLeft = ED.ta.scrollLeft; ED.gut.scrollTop = ED.ta.scrollTop; }
  function updateCur() {
    const n = ED.ta.value.slice(0, ED.ta.selectionStart).split('\n').length;
    if (n === ED.cur) return;
    [ED.hl, ED.gut].forEach(el => { const a = el.children[ED.cur - 1], b = el.children[n - 1]; if (a) a.classList.remove('cur'); if (b) b.classList.add('cur'); });
    ED.cur = n;
  }
  function insertText(text) {
    const ta = ED.ta; ta.focus();
    let ok = false;
    try { ok = document.execCommand('insertText', false, text); } catch (_) { ok = false; }
    if (!ok) { ta.setRangeText(text, ta.selectionStart, ta.selectionEnd, 'end'); onEdInput(); }
  }
  const lineStart = pos => ED.ta.value.lastIndexOf('\n', pos - 1) + 1;
  function mapLines(fn) {
    const ta = ED.ta, v = ta.value, s = lineStart(ta.selectionStart);
    let e = ta.selectionEnd; if (e > ta.selectionStart && v[e - 1] === '\n') e--;
    let e2 = v.indexOf('\n', e); if (e2 < 0) e2 = v.length;
    const out = fn(v.slice(s, e2).split('\n')).join('\n');
    ta.setSelectionRange(s, e2); insertText(out);
    ta.setSelectionRange(s, s + out.length);
  }
  function onEdKey(e) {
    const ta = ED.ta, mod = e.ctrlKey || e.metaKey;
    if (mod && e.key === 'Enter') { e.preventDefault(); deploy(); return; }
    if (mod && (e.key === 's' || e.key === 'S')) { e.preventDefault(); saveNow(); toast('Otomatik kaydediliyor zaten 😉', 'info', 1600); return; }
    if (readOnly()) return;
    if (mod && e.key === '/') {
      e.preventDefault();
      mapLines(ls => { const all = ls.filter(l => l.trim()).every(l => /^\s*#/.test(l)); return ls.map(l => (!l.trim() ? l : all ? l.replace(/^(\s*)# ?/, '$1') : l.replace(/^(\s*)/, '$1# '))); });
      return;
    }
    if (e.key === 'Tab') {
      e.preventDefault();
      if (e.shiftKey) mapLines(ls => ls.map(l => l.replace(/^ {1,4}/, '')));
      else if (ta.value.slice(ta.selectionStart, ta.selectionEnd).includes('\n')) mapLines(ls => ls.map(l => '    ' + l));
      else insertText(' '.repeat(4 - ((ta.selectionStart - lineStart(ta.selectionStart)) % 4)));
      return;
    }
    if (e.key === 'Enter' && !e.shiftKey && !mod) {
      e.preventDefault();
      const before = ta.value.slice(lineStart(ta.selectionStart), ta.selectionStart);
      let ind = (/^ */.exec(before) || [''])[0].length;
      const tr = before.trim();
      if (/:\s*(#.*)?$/.test(tr)) ind += 4;
      else if (/^(return\b|pass$|break$|continue$|raise\b)/.test(tr)) ind = Math.max(0, ind - 4);
      insertText('\n' + ' '.repeat(ind));
      return;
    }
    if (e.key === 'Backspace' && ta.selectionStart === ta.selectionEnd && !mod) {
      const before = ta.value.slice(lineStart(ta.selectionStart), ta.selectionStart);
      if (before.length && /^ +$/.test(before)) {
        e.preventDefault();
        const n = before.length % 4 || 4;
        ta.setSelectionRange(ta.selectionStart - n, ta.selectionStart);
        try { if (!document.execCommand('delete')) throw 0; } catch (_) { ta.setRangeText('', ta.selectionStart, ta.selectionEnd, 'end'); onEdInput(); }
      }
    }
  }
  function onEdInput() {
    if (readOnly()) return;
    S.files[S.file] = ED.ta.value; save();
    if (T.errFile === S.file) { T.errFile = null; T.errLine = null; }
    ED.lint[S.file] = null;
    hlRender(); updateCur(); lintSoon();
  }
  function gotoLine(file, n) {
    if (file && (S.files[file] != null || RO[file]) && file !== S.file) switchFile(file);
    openWin('code');
    const v = ED.ta.value.split('\n'); n = clamp(n, 1, v.length);
    let s = 0; for (let i = 0; i < n - 1; i++) s += v[i].length + 1;
    ED.ta.focus(); ED.ta.setSelectionRange(s, s + v[n - 1].length);
    ED.ta.scrollTop = Math.max(0, (n - 4) * LH);
    syncScroll(); updateCur();
  }
  const lintSoon = debounce(async () => {
    if (H9Py.status() !== 'ready') return;
    const snap = JSON.stringify(S.files);
    try {
      const r = await H9Py.lint(filesPayload());
      if (snap !== JSON.stringify(S.files)) return;
      ED.lint = {};
      (r.errs || []).forEach(e => { if (e.file) ED.lint[e.file] = e.line; });
      const chip = $('#w9-chip'), er = (r.errs || []).find(e => e.file === S.file);
      chip.hidden = !er;
      if (er) { chip.textContent = `⚠ ${er.line}. satır: ${H9Py.explain(er).title}`; chip.dataset.line = er.line; }
      S.analysis = r.analysis;
      if (winOf('arch').open) renderArch();
      hlRender();
    } catch (_) { /* motor meşgul */ }
  }, 900);

  /* ---- konsol ve gemiye yükleme ---- */
  function conAdd(html, cls) {
    const box = $('#w9-cout');
    const d = document.createElement('div'); d.className = 'w9-cl ' + (cls || ''); d.innerHTML = html;
    box.appendChild(d);
    while (box.children.length > 300) box.firstChild.remove();
    box.scrollTop = box.scrollHeight;
  }
  function errHTML(err, pre) {
    const x = H9Py.explain(err);
    const yer = err.line && err.file ? ` <button class="w9-goto" data-goto="${esc(err.file || '')}:${err.line}">${esc(err.file || '')} ${err.line}. satır</button>` : '';
    return `<div class="t">✖ ${pre || ''}${esc(x.title)}${yer}</div><div class="tip">${esc(x.tip)}</div><div class="raw">${esc(err.type)}: ${esc(err.msg)}${err.text ? `<br><code>${esc(err.text)}</code>` : ''}</div>`;
  }
  function pipe(step, state) {
    const li = root.querySelector(`.w9-pipe [data-p="${step}"]`);
    if (li) li.className = state || '';
  }
  const wait = ms => new Promise(r => setTimeout(r, ms));
  async function deploy() {
    if (T.runBusy) return;
    if (!SP()) { toast('Önce yumurtayı çatlat! 🥚', 'info'); return; }
    T.runBusy = true;
    const btn = $('#w9-deploy'); btn.disabled = true;
    saveNow(); stopPlays();
    ['derle', 'test', 'canli'].forEach(s => pipe(s, ''));
    pipe('derle', 'run');
    conAdd(`<span>🚀 Gemiye yükleniyor · sürüm #${S.deploys + 1}</span>`, 'sep');
    T.errFile = null; T.errLine = null;
    const t = curT();
    try {
      const r = await H9Py.deploy(filesPayload(), SP());
      if (r.fail) { pipe('derle', 'bad'); conAdd('⚠ ' + esc(r.fail), 'warnl'); return; }
      if (r.out) conAdd(esc(r.out.replace(/\n$/, '')), 'out');
      r.errs.forEach(e => conAdd(errHTML(e), 'err'));
      const first = r.errs.find(e => e.file !== 'deneme.py') || null;
      if (first) { T.errFile = first.file || null; T.errLine = first.line; }
      hlRender();
      if (!r.derlendi) {
        pipe('derle', 'bad');
        if (first && first.file && first.file !== S.file && S.files[first.file] != null) switchFile(first.file);
        conAdd('🛰️ ORBİT: kod derlenemedi, gemiye yüklenmedi.', 'warnl');
        return;
      }
      pipe('derle', first ? 'warn' : 'ok');
      S.deploys++;
      S.analysis = r.analysis;
      S.tests = r.tests || {};
      if (r.analysis && r.analysis.deneme_sinif && r.analysis.deneme_sinif.length) conAdd(`⚠️ deneme.py içinde sınıf var (${esc(r.analysis.deneme_sinif.join(', '))}). Sınıflar kendi dosyasında olmalı; deneme.py gemiye yüklenmez.`, 'warnl');
      await wait(220);
      pipe('test', 'run');
      await wait(260);
      const curOk = !t || !(t.tests || []).length || t.tests.every(k => S.tests[k] && S.tests[k][0]);
      const geri = TICKETS.filter(x => S.done[x.id] && (x.tests || []).some(k => S.tests[k] && !S.tests[k][0]));
      pipe('test', !curOk ? 'bad' : geri.length ? 'warn' : 'ok');
      if (!curOk) conAdd(`🧪 ${esc(t.id)} testleri henüz geçmedi; ayrıntı Telsiz penceresindeki görev kartında.`, 'warnl');
      geri.forEach(x => conAdd(`⚠️ ${esc(x.id)} (${esc(strip(V(x.title)))}) geri bozuldu: ${esc(((x.tests || []).map(k => S.tests[k]).find(v => v && !v[0]) || [])[1] || '')}`, 'warnl'));
      S.last = { benim: r.benim, gun: r.gun, kogus: r.kogus };
      if (r.gun && r.gun.err) conAdd(errHTML(r.gun.err, 'Barınakta (' + esc(r.gun.nerede || '') + '): '), 'err');
      const K = r.kogus;
      if (K) ['err', 'gece_err', 'alarm_err'].forEach(k => { if (K[k]) conAdd(errHTML(K[k], 'Koğuşta: '), 'err'); });
      const sorun = (r.gun && r.gun.err) || (K && (K.err || K.gece_err || K.alarm_err));
      pipe('canli', !r.benim ? '' : sorun ? 'bad' : 'ok');
      if (!r.benim && SP() && S.files['gemi.py'] != null) conAdd(`🛰️ ORBİT: gemi.py'de yaratık yok. benim = ${esc(SP().cls)}("bir isim") yaz.`, 'warnl');
      // Barınak: koğuş görevlerinde koğuşu, diğerlerinde günü oynat
      if (K && t && (t.needGece || t.needAlarm || t.ch >= 5)) { S.liveTab = 'kogus'; renderHab(); playKogus(K, !!(t.needAlarm)); }
      else if (r.gun) { S.liveTab = 'kabin'; renderHab(); playDay(r.gun); }
      else renderHab();
      advance();
      saveNow();
    } catch (e) {
      pipe('derle', 'bad');
      if (e && e.timeout) conAdd('⏱ Kod 8 saniyede bitmedi. Sonsuz döngü ya da kendini çağıran bir metot olabilir (setter içinde self.enerji = ... ?). Python yeniden başlatılıyor.', 'warnl');
      else conAdd('⚠ ' + esc((e && e.fatal) || String(e)), 'warnl');
    } finally {
      T.runBusy = false; btn.disabled = false; setPyStatus(H9Py.status());
    }
  }
  async function replRun(expr) {
    if (!expr.trim()) return;
    ED.hist.push(expr); ED.hi = ED.hist.length;
    conAdd(`<span class="p">&gt;&gt;&gt;</span> ${esc(expr)}`, 'in');
    try {
      const r = await H9Py.evaluate(filesPayload(), expr, SP());
      if (r.out) conAdd(esc(r.out.replace(/\n$/, '')), 'out');
      if (r.err) conAdd(errHTML(r.err), 'err');
      else if (r.val != null) {
        const obj = /^<__main__\.(\w+) object at/.exec(r.val);
        conAdd(esc(r.val) + (obj ? ` <small>← bir ${esc(obj[1])} nesnesi. İçine bakmak için: .durum()</small>` : ''), 'val');
      }
    } catch (e) { conAdd(e && e.timeout ? '⏱ Zaman aşımı.' : '⚠ ' + esc((e && e.fatal) || String(e)), 'warnl'); }
  }
  function setPyStatus(s) {
    const el = $('#w9-pys'); if (!el) return;
    el.className = 'w9-pys ' + s;
    el.textContent = { idle: '⚪ Python bekliyor', loading: '⏳ Python yükleniyor…', ready: '🟢 Python hazır', busy: '⚙️ Çalışıyor…', error: '🔴 Python yüklenemedi (internet?)' }[s] || s;
    const b = $('#w9-deploy'); if (b && !T.runBusy) b.disabled = s === 'loading' || s === 'busy';
  }

  /* =====================================================================
     BARINAK: kabin (gemide bir gün), koğuş, kimlik kartı
     ===================================================================== */
  function habShell() {
    return `<div class="w9-hab">
      <div class="w9-htabs" id="w9-htabs"></div>
      <div class="w9-kabin" id="w9-kabin">
        <div class="w9-room" id="w9-room">
          <div class="w9-window" aria-hidden="true"><i></i><i></i><i></i><i></i><b></b></div>
          <span class="w9-saat" id="w9-saat">06:00</span>
          <div class="w9-crw"><div class="w9-bub" id="w9-bub" hidden></div><div class="w9-cr" id="w9-cr"></div><div class="w9-np" id="w9-np"></div></div>
        </div>
        <div class="w9-stat"><span>⚡</span><div class="w9-en"><i id="w9-enb"></i></div><b id="w9-env">50</b></div>
        <div class="w9-log" id="w9-log"></div>
      </div>
      <div class="w9-kogus" id="w9-kogus" hidden><div class="w9-kbar" id="w9-kbar"></div><div class="w9-kg" id="w9-kg"></div><div class="w9-meteors" id="w9-met" aria-hidden="true"></div></div>
      <div class="w9-kartp" id="w9-kartp" hidden></div>
    </div>`;
  }
  function renderHabTabs() {
    $('#w9-htabs').innerHTML = [['kabin', '🛏️ Kabin'], ['kogus', S.komsu ? '🏠 Koğuş' : '🔒 Koğuş'], ['kart', '📋 Kimlik']].map(([k, l]) => `<button class="${S.liveTab === k ? 'on' : ''}" data-act="htab" data-k="${k}">${l}</button>`).join('');
    $('#w9-kabin').hidden = S.liveTab !== 'kabin';
    $('#w9-kogus').hidden = S.liveTab !== 'kogus';
    $('#w9-kartp').hidden = S.liveTab !== 'kart';
  }
  function setMood(m, bub) {
    const cr = $('#w9-cr');
    cr.innerHTML = SP() ? cizBenim(m) : `<div class="w9-egg">${eggSVG()}</div>`;
    const b = $('#w9-bub');
    b.hidden = !bub; if (bub) { b.textContent = bub; b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); }
  }
  function setEnerji(v) {
    const n = v == null ? null : clamp(+v, 0, 100);
    $('#w9-env').textContent = n == null ? '?' : Math.round(n);
    const bar = $('#w9-enb');
    bar.style.width = (n == null ? 0 : n) + '%';
    bar.className = n == null ? '' : n < 25 ? 'az' : n < 60 ? 'orta' : '';
  }
  function renderHab() {
    if (!root) return;
    renderHabTabs();
    const L = S.last || {};
    // kabin (oynatma sürmüyorsa durağan hâl)
    if (!T.plays.length) {
      const son = L.gun && L.gun.olaylar.length ? L.gun.olaylar[L.gun.olaylar.length - 1] : null;
      const once = L.gun && L.gun.olaylar.length > 1 ? L.gun.olaylar[L.gun.olaylar.length - 2].enerji : 50;
      setMood(son ? moodOf(son, once) : 'idle', son ? son.cevap : SP() && !L.benim ? 'Merhaba? Adım ne benim? 🥺' : null);
      $('#w9-np').innerHTML = SP() ? `<b>${esc(benimAd() || '?')}</b><small>${esc(SP().tur)}</small>` : '<b>Yumurta</b><small>henüz çatlamadı</small>';
      setEnerji(son ? son.enerji : L.benim ? L.benim.enerji : SP() ? 50 : null);
      $('#w9-room').classList.toggle('gece', !!(son && /^2[1-3]/.test(son.saat)));
      $('#w9-saat').textContent = son ? son.saat : '06:00';
      const log = $('#w9-log');
      if (!SP()) log.innerHTML = '<p class="w9-empty">🥚 Telsiz\'deki görev kartından yumurtayı çatlat.</p>';
      else if (!L.gun) log.innerHTML = `<p class="w9-empty">${L.benim ? 'Gün planı için bütün davranışların hazır olmalı.' : 'Yaratığın sisteme kayıtlı değil. Kodunu yaz ve 🚀 Gemiye Yükle.'}</p>`;
      else log.innerHTML = gunRows(L.gun);
    }
    // koğuş
    renderKogus(L.kogus, T.kfaz);
    // kart
    $('#w9-kartp').innerHTML = kartHTML();
  }
  const moodOf = (ev, prev) => {
    const o = ev.olay;
    if (/besle/.test(o)) return 'eat';
    if (/marifet/.test(o)) return ev.enerji != null && prev != null && ev.enerji < prev ? 'trick' : 'talk';
    if (/tehlike/.test(o)) return 'scared';
    if (/gece/.test(o)) return /Zzz/.test(ev.cevap) ? 'sleep' : 'awake';
    return 'talk';
  };
  function gunRow(ev, prev) {
    const d = ev.enerji != null && prev != null ? ev.enerji - prev : null;
    return `<div class="w9-lr"><span class="s">${esc(ev.saat)}</span><div><code>${esc(ev.olay.split(' · ')[1] || ev.olay)}</code> <small>${esc(ev.olay.split(' · ')[0])}</small><p>${esc(ev.cevap)}</p></div><b class="${d > 0 ? 'up' : d < 0 ? 'dn' : ''}">⚡${ev.enerji == null ? '?' : Math.round(ev.enerji)}${d ? `<i>${d > 0 ? '+' : ''}${Math.round(d)}</i>` : ''}</b></div>`;
  }
  function gunRows(g) {
    let prev = 50, h = '';
    g.olaylar.forEach(ev => { h = gunRow(ev, prev) + h; prev = ev.enerji; });
    if (g.err) h = `<div class="w9-lr bad"><span class="s">💥</span><div><code>${esc(g.nerede || '')}</code><p>${esc(H9Py.explain(g.err).title)}</p></div></div>` + h;
    return h;
  }
  function stopPlays() { T.plays.forEach(clearTimeout); T.plays = []; }
  function playDay(g) {
    stopPlays();
    const log = $('#w9-log'); log.innerHTML = '';
    let prev = 50;
    $('#w9-room').classList.remove('gece');
    setEnerji(50); setMood('sleep', null); $('#w9-saat').textContent = '06:00';
    g.olaylar.forEach((ev, i) => {
      const p = prev;
      T.plays.push(setTimeout(() => {
        $('#w9-saat').textContent = ev.saat;
        if (/^2[1-3]/.test(ev.saat)) $('#w9-room').classList.add('gece');
        setMood(moodOf(ev, p), ev.cevap);
        setEnerji(ev.enerji);
        log.insertAdjacentHTML('afterbegin', gunRow(ev, p));
      }, 300 + i * 850));
      prev = ev.enerji;
    });
    const n = g.olaylar.length;
    T.plays.push(setTimeout(() => {
      if (g.err) { setMood('scared', '💥 ' + H9Py.explain(g.err).title); log.insertAdjacentHTML('afterbegin', `<div class="w9-lr bad"><span class="s">💥</span><div><code>${esc(g.nerede || '')}</code><p>${esc(H9Py.explain(g.err).title)}</p></div></div>`); }
      T.plays = [];
    }, 300 + n * 850 + 200));
  }
  function kogusUyeler(K) {
    if (K && K.uyeler) return K.uyeler;
    const u = SP() ? [{ ad: benimAd() || '?', cls: SP().cls, ben: true }] : [];
    return u.concat([['Pofi', 'Pufbalik'], ['Kaya', 'TasDev'], ['Nina', 'Gecekusu'], ['Pamuk', 'Pamuk']].map(([ad, cls]) => ({ ad, cls })));
  }
  function renderKogus(K, faz) {
    const box = $('#w9-kg'), bar = $('#w9-kbar');
    if (!S.komsu) { bar.innerHTML = ''; box.innerHTML = '<p class="w9-empty">🔒 Koğuş, "Gemide bir gün" bölümünden sonra açılır.</p>'; return; }
    const U = kogusUyeler(K);
    const metin = i => (!K || !faz ? '' : (K[faz] || [])[i] || '');
    const m = (u, i) => (faz === 'gece' ? (/Zzz/.test(metin(i)) ? 'sleep' : 'awake') : faz === 'alarm' ? 'scared' : 'idle');
    box.innerHTML = U.map((u, i) => `<div class="w9-cell ${u.ben ? 'ben' : ''}">${metin(i) ? `<div class="w9-bub pop">${esc(metin(i))}</div>` : ''}${u.ben ? cizBenim(m(u, i)) : Y().cizim(u.cls, m(u, i))}<b>${esc(u.ad)}</b><small>${esc(u.cls)}${u.ben ? ' · sen' : ''}</small></div>`).join('');
    const hata = K && (K.err || (faz && K[faz + '_err']));
    bar.innerHTML = `<span>${faz === 'gece' ? '🌙 <code>kogus.gece()</code>' : faz === 'alarm' ? '☄️ <code>kogus.alarm()</code>' : `${U.length} yaratık`}</span>${hata ? `<em>💥 ${esc(H9Py.explain(hata).title)}</em>` : ''}
      ${K && K.gece ? '<button class="btn sm" data-act="kgece">🌙 Gece</button>' : ''}${K && K.alarm ? '<button class="btn sm" data-act="kalarm">☄️ Alarm</button>' : ''}`;
    $('#w9-kogus').classList.toggle('gece', faz === 'gece');
    $('#w9-kogus').classList.toggle('alarm', faz === 'alarm');
  }
  function playKogus(K, alarmda) {
    stopPlays();
    T.kfaz = K.gece ? 'gece' : null;
    renderKogus(K, T.kfaz);
    if ((alarmda || !K.gece) && K.alarm) T.plays.push(setTimeout(() => { T.kfaz = 'alarm'; meteor(); renderKogus(K, 'alarm'); T.plays = []; }, K.gece ? 2600 : 200));
  }
  function meteor() {
    const box = $('#w9-met'); if (!box) return;
    box.innerHTML = '';
    for (let i = 0; i < 7; i++) {
      const m = document.createElement('i');
      m.style.left = (10 + Math.random() * 90) + '%'; m.style.animationDelay = (i * 0.18) + 's';
      box.appendChild(m);
    }
    setTimeout(() => { box.innerHTML = ''; }, 2600);
  }

  /* =====================================================================
     ORTAK SAHNE (Firebase) — son ve isteğe bağlı adım
     ===================================================================== */
  function kayit(bakici) {
    const s = SP(), B = (S.last && S.last.benim) || {}, k = B.kart || {};
    return { ad: B.ad || '?', tur: s.key, renk: s.renk, bakici: bakici || '', ses: k.ses || s.ses, tehlike: k.tehlike || '', marifet: k.marifet || '', gece: k.gece || '', enerji: B.enerji == null ? 50 : B.enerji, kod: s.kod };
  }
  async function sendCloud() {
    const t = curT(); if (!t || t.type !== 'send' || T.sending) return;
    if (!(S.last && S.last.benim)) { T.sendMsg = '⚠ Önce kodunu gemiye yükle (🚀).'; renderPin(); return; }
    const sinif = ($('#w9-sinif') || {}).value || '', bakici = ($('#w9-bakici') || {}).value || '';
    T.draft = { sinif, bakici };
    if (!window.H9Bulut) { T.sendMsg = '⚠ Bağlantı modülü yüklenemedi. Atla\'ya basabilirsin.'; renderPin(); return; }
    if (!window.H9Bulut.SINIF_RE.test(window.H9Bulut.temizSinif(sinif))) { T.sendMsg = '⚠ Sınıf kodunu tahtadaki gibi yaz (3-16 harf/rakam).'; renderPin(); return; }
    T.sending = true; T.sendMsg = ''; renderPin();
    try {
      const r = await window.H9Bulut.gonder(sinif, kayit(bakici));
      S.sent = { sinif: r.sinif, at: Date.now() };
      T.sending = false; T.sendMsg = '';
      toast('🛸 Yaratığın büyük gemiye uçtu! Hocanın ekranına bak.', 'good', 5000);
      finish(t); renderAll();
    } catch (e) {
      T.sending = false;
      const m = String((e && (e.code || e.message)) || e);
      T.sendMsg = '⚠ Gönderilemedi: ' + esc(/permission|PERMISSION/i.test(m) ? 'gemi izin vermedi (sınıf kodu doğru mu?)' : /admin-restricted|operation-not-allowed/.test(m) ? 'gemi şu an misafir kabul etmiyor' : m) + '. Tekrar dene ya da Atla\'ya bas.';
      renderPin();
    }
  }
  function skipSend() {
    const t = curT(); if (!t || t.type !== 'send') return;
    modal('<h3>Gönderme adımını atla?</h3><p>Sorun değil: ödevin tamam, PDF\'ini zaten aldın. Yaratığın yalnızca hocanın ortak ekranında görünmeyecek.</p>', [{ label: 'Vazgeç' }, { label: 'Atla', cls: 'w9-go', fn: () => { T.sendMsg = ''; finish(t); renderAll(); } }]);
  }

  /* =====================================================================
     MİMARİ: UML'yi öğrencinin KODUNDAN çiz
     ===================================================================== */
  const INFER = (name, CC) => {
    const f = fold(name), base = f.replace(/(ler|lar)$/, '');
    return Object.keys(CC).find(n => fold(n) === f || fold(n) === base) || null;
  };
  function archModel() {
    const CC = (S.analysis && S.analysis.classes) || {};
    const rels = [];
    // property'ye yapılan atamalar (self.enerji -= 5) yeni bir özellik değildir
    const PROPS = new Set([].concat(...Object.values(CC).map(c => Object.keys(c.methods).filter(m => c.methods[m].prop))));
    const vis = n => (/^__.*__$/.test(n) ? '+ ' + n : /^__/.test(n) ? '- ' + n.slice(2) : /^_/.test(n) ? '# ' + n.slice(1) : '+ ' + n);
    const classes = Object.keys(CC).map(n => {
      const c = CC[n], roles = {};
      c.bases.forEach(b => { if (CC[b] && b !== n) rels.push({ a: n, b, type: 'gen', ma: '', mb: '', role: '' }); });
      Object.keys(c.attrs).forEach(at => {
        const v = c.attrs[at].val || '';
        let to = null, type = 'assoc', mb = '1';
        if (v.startsWith('new:') && CC[v.slice(4)]) { to = v.slice(4); type = 'comp'; }
        else if (v === 'list' && c.appends[at]) { to = INFER(c.appends[at], CC) || INFER(at, CC); type = 'agg'; mb = '0..*'; }
        else if (v === 'list') { to = INFER(at, CC); type = 'agg'; mb = '0..*'; }
        if (to && to !== n) { rels.push({ a: n, b: to, type, ma: '', mb, role: at }); roles[at] = 1; }
      });
      const props = Object.keys(c.methods).filter(m => c.methods[m].prop);
      const attrs = (c.cvars || []).map(a => ({ text: '+ ' + a + ' {static}' }))
        .concat(Object.keys(c.attrs).filter(a => !roles[a] && !PROPS.has(a)).map(a => ({ text: vis(a) })))
        .concat(props.map(p => ({ text: '+ ' + p + (c.methods[p].setter ? ' {property}' : ' {readOnly}') })));
      const meths = Object.keys(c.methods).filter(m => m !== '__init__' && !c.methods[m].prop).map(m => ({ key: m, text: vis(m) + '(' + c.methods[m].params.join(', ') + ')', abstract: c.methods[m].abstract }));
      return { id: n, name: n, stereo: null, abstract: false, attrs, meths };
    });
    const byId = Object.fromEntries(classes.map(c => [c.id, c]));
    classes.forEach(c => {
      const longest = Math.max(c.name.length * 1.2, ...c.attrs.concat(c.meths).map(l => l.text.length));
      c.w = Math.round(Math.max(130, longest * 7.9 + 28));
      c.ah = c.attrs.length ? c.attrs.length * 20 + 10 : 16;
      c.hd = 40;
      c.h = c.hd + c.ah + (c.meths.length ? c.meths.length * 20 + 10 : 16);
      c.kids = []; c.parent = null;
    });
    rels.filter(r => r.type === 'gen').forEach(r => { const k = byId[r.a]; if (!k.parent) { k.parent = r.b; byId[r.b].kids.push(k); } });
    // Öğrencinin yaratığı Yaratik'in hemen altında ilk sırada dursun
    if (byId.Yaratik && SP()) byId.Yaratik.kids.sort((p, q) => (q.id === SP().cls) - (p.id === SP().cls));
    const roots = classes.filter(c => !c.parent);
    const span = c => { c.span = c.kids.length ? Math.max(c.w, c.kids.reduce((s, k) => s + span(k), 0) + (c.kids.length - 1) * 34) : c.w; return c.span; };
    const yerlestir = (kok, x, y) => {
      span(kok);
      const depthH = {}, rowY = {};
      let yy = y;
      const walk = (c, d) => { depthH[d] = Math.max(depthH[d] || 0, c.h); c.d = d; c.kids.forEach(k => walk(k, d + 1)); };
      walk(kok, 0);
      Object.keys(depthH).sort((p, q) => p - q).forEach(d => { rowY[d] = yy; yy += depthH[d] + 70; });
      const place = (c, cx) => {
        c.x = Math.round(cx + (c.span - c.w) / 2); c.y = rowY[c.d];
        const tot = c.kids.reduce((t, k) => t + k.span, 0) + (c.kids.length - 1) * 34;
        let kx = cx + (c.span - tot) / 2;
        c.kids.forEach(k => { place(k, kx); kx += k.span + 34; });
      };
      place(kok, x);
      return { right: x + kok.span, bottom: yy - 70 };
    };
    let x = 30, maxX = 0, bottom = 30;
    roots.sort((p, q) => (q.id === 'Yaratik') - (p.id === 'Yaratik')).forEach(c => {
      const r = yerlestir(c, x, c.id === 'Yaratik' ? 30 : 30);
      x = r.right + 80; maxX = Math.max(maxX, r.right); bottom = Math.max(bottom, r.bottom);
    });
    return { classes, rels, W: maxX + 30, H: bottom + 40 };
  }
  function archSVG(M) {
    const G = NYPPdf.geom, rects = Object.fromEntries(M.classes.map(c => [c.id, { x: c.x, y: c.y, w: c.w, h: c.h }])), pc = {};
    const hi = T.hiMeth;
    let edges = '';
    M.rels.forEach(r => {
      const k = [r.a, r.b].sort().join('|'), n = pc[k] = (pc[k] || 0) + 1;
      const off = n === 1 ? 0 : (n % 2 ? 1 : -1) * Math.ceil((n - 1) / 2) * 18;
      const g = G.edge(rects[r.a], rects[r.b], off), d = G.decorate(g, r.type), L = G.labels(g, r.type);
      const pts = sh => sh.pts.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
      edges += `<g class="w9-e"><line x1="${d.s.x}" y1="${d.s.y}" x2="${d.e.x}" y2="${d.e.y}"/>${d.shapes.map(sh => `<${sh.closed ? 'polygon' : 'polyline'} class="${sh.fill}" points="${pts(sh)}"/>`).join('')}${r.type !== 'gen' ? `<text class="m" x="${L.mb.x}" y="${L.mb.y}">${esc(r.mb)}</text><text class="r" x="${L.role.x}" y="${L.role.y}">${esc(r.role)}</text>` : ''}</g>`;
    });
    const mine = SP() && SP().cls;
    const boxes = M.classes.map(c => {
      const lit = hi && c.meths.some(m => m.key === hi);
      const line = (l, i, y0, click) => `<text x="${c.x + 10}" y="${y0 + 19 + 20 * i}" class="ln ${click ? 'mt' : ''} ${click && hi === l.key ? 'on' : ''}" ${click ? `data-meth="${esc(l.key)}"` : ''}>${esc(l.text)}</text>`;
      return `<g class="w9-b ${lit ? 'lit' : ''} ${c.id === mine ? 'mine' : ''}">
        <rect class="f" x="${c.x}" y="${c.y}" width="${c.w}" height="${c.h}"/><rect class="hd" x="${c.x}" y="${c.y}" width="${c.w}" height="${c.hd}"/><rect class="o" x="${c.x}" y="${c.y}" width="${c.w}" height="${c.h}"/>
        <line x1="${c.x}" x2="${c.x + c.w}" y1="${c.y + c.hd}" y2="${c.y + c.hd}"/><line x1="${c.x}" x2="${c.x + c.w}" y1="${c.y + c.hd + c.ah}" y2="${c.y + c.hd + c.ah}"/>
        <text class="nm" x="${c.x + c.w / 2}" y="${c.y + 27}">${esc(c.name)}</text>
        ${c.attrs.map((l, i) => line(l, i, c.y + c.hd, false)).join('')}${c.meths.map((l, i) => line(l, i, c.y + c.hd + c.ah, true)).join('')}</g>`;
    }).join('');
    const w = Math.max(M.W, 600), h = Math.max(M.H, 300);
    return `<svg class="w9-arch" viewBox="0 0 ${w} ${h}" width="${Math.round(w * 0.8)}" height="${Math.round(h * 0.8)}">${edges}${boxes}</svg>`;
  }
  function renderArch() {
    const box = $('#w9-archc'), M = archModel();
    if (!M.classes.length) {
      $('#w9-archtop').innerHTML = '';
      box.innerHTML = '<p class="w9-empty">Henüz sınıf yok. Bir sınıf yazınca burada kendiliğinden belirecek. ✨</p>';
      return;
    }
    const hi = T.hiMeth;
    $('#w9-archtop').innerHTML = `<div><b>Kodundan çizildi.</b> Yazdıkça değişir. Bir metot satırına tıkla: aynı metodu kendisi yazan sınıflar parlasın.</div>
      <div class="lg"><span>${M.classes.length} sınıf</span><span>${M.rels.length} ilişki</span>${hi ? `<span class="hi"><code>${esc(hi)}()</code> parladı <button data-act="unhi" aria-label="Temizle">✕</button></span>` : ''}</div>
      ${curT() && curT().type === 'uml' ? `<label class="w9-umlq">📡 Kaç sınıf kendi <code>tehlikede()</code> metodunu yazmış? <input id="w9-umla" type="number" min="0" inputmode="numeric"><button class="btn w9-go sm" data-act="umla">Gönder</button></label>` : ''}`;
    box.innerHTML = archSVG(M);
  }
  function umlAnswer() {
    const t = curT(); if (!t || t.type !== 'uml') return;
    const CC = (S.analysis && S.analysis.classes) || {};
    const need = Object.keys(CC).filter(n => CC[n].methods.tehlikede).length;
    if (parseInt($('#w9-umla').value, 10) === need) { closeWin('arch'); finish(t); renderAll(); }
    else toast('Tarık: "Bir daha say." Mimari\'de tehlikede() satırına tıkla, parlayan kutuları say.', 'bad', 4200);
  }

  /* ---- rehber ---- */
  function renderWiki() {
    const W = WIKI.find(x => x.k === T.wikiK) || WIKI[0];
    $('#w9-wiki').innerHTML = `<nav>${WIKI.map(x => `<button class="${x.k === W.k ? 'on' : ''}" data-act="wiki" data-k="${x.k}"><b>${x.t}</b><small>${x.sub}</small></button>`).join('')}</nav>
      <article><h3>${W.t}</h3><p class="w9-sub">Örnekler bilerek başka konulardan. Kalıbı anla, kendi sınıfına uyarla.</p><pre class="w9-snip big">${hlBlock(W.code)}</pre><p class="w9-wnote">${W.note}</p></article>`;
  }

  /* =====================================================================
     PDF, YARDIM, ÖĞRETMEN
     ===================================================================== */
  function reportSVG() {
    const s = SP(), L = S.last || {}, B = L.benim || {}, g = L.gun;
    const ret = g ? g.olaylar.filter(e => /marifet/.test(e.olay)) : [];
    let prev = 50, yapti = 0;
    (g ? g.olaylar : []).forEach(e => { if (/marifet/.test(e.olay) && e.enerji < prev) yapti++; prev = e.enerji; });
    const cr = Y().cizim(s, 'trick').replace('<svg ', '<svg x="92" y="150" width="300" height="300" ');
    const T2 = (x, y, t, o) => `<text x="${x}" y="${y}" font-family="sans-serif" ${o || 'font-size="21" fill="#3A3358"'}>${esc(t)}</text>`;
    const satir = [['Kimlik kodu', s.kod], ['Okul no', s.no], ['Tür', s.tur + ' (' + s.cls + ')'], ['Gezegen', s.gezegen], [s.ozAd[0].toLocaleUpperCase('tr') + s.ozAd.slice(1), String(s.ozv) + ' (gizli, salt okunur)'], ['Sesi', B.kart && B.kart.ses ? B.kart.ses : s.ses],
      ['Gösteriler', !ret.length ? '—' : yapti < ret.length ? `${yapti} / ${ret.length} yapıldı, ${ret.length - yapti} kez yorgunluktan reddetti` : `${yapti} / ${ret.length} yapıldı`], ['Gün sonu enerjisi', g && g.olaylar.length ? String(Math.round(g.olaylar[g.olaylar.length - 1].enerji)) : '—']];
    const bol = CHAPTERS.map((n, i) => {
      const list = TICKETS.filter(t => t.ch === i), tam = list.every(t => t.type === 'pdf' || t.type === 'send' || S.done[t.id]);
      return T2(560 + (i % 2) * 300, 470 + Math.floor(i / 2) * 30, (tam ? '✓ ' : '○ ') + n.replace(/^[^\wÇĞİÖŞÜçğıöşü]+\s*/, ''), 'font-size="19" fill="#3A3358"');
    }).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" width="1180" height="600" viewBox="0 0 1180 600"><rect width="1180" height="600" fill="#F6F3FF"/>
      ${T2(60, 70, 'Galaktik Barınak · Bakıcı Raporu', 'font-size="36" font-weight="800" fill="#3A3358"')}
      <rect x="60" y="100" width="420" height="470" rx="18" fill="#FFFFFF" stroke="#3A3358" stroke-width="3"/>
      <rect x="60" y="100" width="420" height="46" rx="18" fill="#D9D0FF" stroke="#3A3358" stroke-width="3"/><rect x="62" y="128" width="416" height="18" fill="#D9D0FF"/>
      ${T2(80, 131, '🩺 Dr. Ada · Kimlik Kartı', 'font-size="19" font-weight="700" fill="#3A3358"')}
      ${cr}
      ${T2(270, 500, B.ad || '?', 'font-size="34" font-weight="800" fill="#3A3358" text-anchor="middle"')}
      ${T2(270, 535, s.tur, 'font-size="20" fill="#6B6488" text-anchor="middle"')}
      ${satir.map(([k, v], i) => T2(540, 130 + i * 38, k + ':', 'font-size="19" font-weight="700" fill="#6B6488"') + T2(760, 130 + i * 38, v, 'font-size="19" fill="#3A3358"')).join('')}
      ${T2(540, 440, 'Vardiya', 'font-size="21" font-weight="800" fill="#3A3358"')}${bol}</svg>`;
  }
  function exportPdf() {
    if (!pdfOpen()) {
      modal(`<div class="w9-art">🔒</div><h3>PDF son görevlerde açılır</h3><p>Önce kalan <b>${TICKETS.length - 2 - doneCount()}</b> görevi bitirmelisin. Dr. Ada, vardiya bitmeden rapor almıyor. 🩺</p>`, [{ label: 'Tamam', cls: 'w9-go' }]);
      return;
    }
    if (!window.NYPPdf) { toast('PDF modülü yüklenemedi.', 'bad'); return; }
    const M = archModel();
    if (!M.classes.length || !SP()) { toast('Kodda henüz sınıf yok.', 'info'); return; }
    const code = fileOrder().filter(y => S.files[y] != null).map(y => `# ---------- ${y} ----------\n` + S.files[y].replace(/^(\s*#[^\n]*\n)+\s*/, '').replace(/\s*$/, '')).join('\n\n\n');
    const classes = M.classes.map(c => ({ id: c.id, name: c.name, stereo: c.stereo, abstract: c.abstract, x: c.x, y: c.y, attrs: c.attrs.map(l => ({ text: l.text })), meths: c.meths.map(l => ({ text: l.text, abstract: l.abstract })) }));
    const s = SP();
    NYPPdf.exportUML({
      title: 'Galaktik Barınak · UML Sınıf Diyagramı', week: '9. Hafta', classes, rels: M.rels, code, require: true, filename: 'galaktik-barinak',
      scene: { svg: reportSVG(), title: 'Bakıcı raporu', pageTitle: 'Bakıcı Raporu', heading: 'Bugün ne yaptım?', story: [`Yumurtamdan ${s.tur} çıktı (kimlik ${s.kod}, okul no ${s.no}). Onun ${s.cls} sınıfını Yaratik'ten türettim.`, 'Bazı metotları tamamen değiştirdim, bazılarını super() ile genişlettim. Enerji gizli bir alanda duruyor ve yalnızca property üzerinden, 0 ile 100 arasında değişebiliyor.', 'ORBİT ve koğuş, yaratıkların türünü hiç bilmeden hepsine aynı metotları çağırdı; her yaratık kendi koduyla cevap verdi.'] }
    }).then(r => {
      if (!r.ok) { if (!r.cancelled) toast(r.msg || 'PDF oluşturulamadı.', 'bad'); return; }
      toast(r.pdf ? '📄 PDF indirildi!' : r.msg, r.pdf ? 'good' : 'info', 4600);
      const t = curT();
      if (t && t.type === 'pdf') { finish(t); renderAll(); }
    });
  }
  function help() {
    modal(`<h3>🛸 Galaktik Barınak'a hoş geldin!</h3>
      <p>Bugün uzay gemisinde <b>bakıcısın</b>. Ekran bir gemi bilgisayarı gibi çalışıyor: pencereleri başlığından tutup taşı, köşesinden boyutlandır, alttaki çubuktan aç/kapat.</p>
      <ul class="w9-how">
        <li><b>📡 Telsiz:</b> Görevin her zaman en üstteki kartta yazar: neden, hangi dosya, neler yapılacak ve sonuç nasıl görünmeli. Altında ekip konuşur.</li>
        <li><b>🥚 Yaratığın:</b> Okul numarana göre sana özel bir yaratık çıkar. Kuralları, sayıları, sesi başkasınınkinden farklı; kopya işe yaramaz. 😉</li>
        <li><b>⌨️ Kod:</b> Python'u sen yazarsın; her sınıfın kendi dosyası var. <b>🚀 Gemiye Yükle</b> (<kbd>Ctrl</kbd>+<kbd>Enter</kbd>) kodunu derler, test eder ve yaratığını canlandırır.</li>
        <li><b>🛸 Barınak:</b> Yaratığının kabini, koğuşu ve kimlik kartı. Gün boyunca ne yaptığını burada izlersin.</li>
        <li><b>🏛️ Mimari:</b> UML çizmiyorsun: kodundan kendiliğinden çiziliyor.</li>
        <li><b>📚 Rehber:</b> Takıldığında bak; ya da karttaki <b>💡 Tarık'a sor</b>.</li>
      </ul>
      <p class="w9-sub">⚠️ Sayfayı yenilersen kaldığın yerden devam edersin, ama <b>sekmeyi kapatırsan her şey silinir</b>. Sonunda PDF'ini alıp teslim edeceksin.</p>`,
    [{ label: 'Vardiyaya başla!', cls: 'w9-go', fn: () => { S.intro = true; saveNow(); if (S.cur < 0) { openTicket(0); renderAll(); } } }], 'w9m wide');
  }
  function teacher() {
    if (!T.teacherOk) {
      const card = modal(`<h3>👩‍🏫 Öğretmen</h3><p>Öğretmen kodunu gir.</p><input type="password" id="w9-pin-in" class="w9-in" autocomplete="off" placeholder="öğretmen kodu">`,
        [{ label: 'Vazgeç' }, { label: 'Giriş', cls: 'w9-go', keep: true, fn: () => {
          if (OGR() && $('#w9-pin-in').value.trim() === OGR().pin) { T.teacherOk = true; S.teacherUsed = true; renderTaskbar(); teacher(); }
          else { $('#w9-pin-in').value = ''; toast('Kod yanlış.', 'bad'); }
        } }]);
      const i = $('#w9-pin-in', card); i.focus();
      i.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); card.querySelector('.row .btn:last-child').click(); } });
      return;
    }
    modal(`<h3>👩‍🏫 Öğretmen paneli</h3><p>Derste göstermek için kısayollar. Öğrenci kopyasında bu panel yok.</p>
      <ul><li><b>Görevi geç:</b> şu anki görevi kapatır.</li><li><b>Sona git:</b> PDF görevine kadar hepsini kapatır.</li></ul>`,
    [{ label: 'Kapat' },
      { label: 'Görevi geç', fn: () => { const t = curT(); if (t) { if (t.type === 'egg' && !SP()) { S.no = '1000'; S.spec = Y().spec('1000'); } finish(t); renderAll(); } } },
      { label: 'Sona git', cls: 'w9-go', fn: () => { if (!SP()) { S.no = '1000'; S.spec = Y().spec('1000'); } while (curT() && curT().type !== 'pdf') finish(curT()); T.shown = S.chat.length; clearTimeout(T.pump); T.pump = null; $('#w9-typing').hidden = true; renderChat(); renderAll(); } }], 'w9m wide');
  }
  function resetAll() {
    modal('<h3>Her şey sıfırlansın mı?</h3><p>Kodun ve görevlerin silinir; vardiya 06:00\'a döner. Aynı okul numarasını yazarsan yine aynı yaratık çıkar.</p>',
      [{ label: 'Vazgeç' }, { label: 'Sıfırla', cls: 'lava', fn: () => {
        stopPlays(); const w = S.win; S = fresh(); S.win = w; S.intro = true;
        T.shown = 0; clearTimeout(T.pump); T.pump = null; T.revMarks = []; T.errFile = null; T.sendMsg = '';
        $('#w9-typing').hidden = true; $('#w9-chat').innerHTML = ''; $('#w9-cout').innerHTML = '';
        ['derle', 'test', 'canli'].forEach(s => pipe(s, ''));
        switchFile('deneme.py'); openTicket(0); renderAll(); toast('Yeni vardiya, yeni yumurta. 🥚', 'info');
      } }]);
  }

  /* =====================================================================
     OLAYLAR ve BAĞLAMA
     ===================================================================== */
  function renderAll() {
    renderPin(); renderTaskbar(); renderTabs(); renderHab();
    if (winOf('board').open) renderBoard();
    if (winOf('review').open) renderReview();
    if (winOf('arch').open) renderArch();
    const L = S.last || {};
    winEl('live').classList.toggle('alarm', !!((L.gun && L.gun.err) || (L.kogus && (L.kogus.err || L.kogus.gece_err || L.kogus.alarm_err))));
    saveNow();
  }
  function onClick(e) {
    const t = e.target;
    const menu = $('#w9-startm');
    if (!menu.hidden && !t.closest('.w9-startw')) menu.hidden = true;
    const rl = t.closest('[data-rl]');
    if (rl) { const n = +rl.dataset.rl, i = T.revMarks.indexOf(n); if (i >= 0) T.revMarks.splice(i, 1); else T.revMarks.push(n); T.revMsg = ''; renderReview(); return; }
    const qa = t.closest('[data-qa]');
    if (qa) { quizAnswer(qa.closest('[data-q]').dataset.q, +qa.dataset.qa); return; }
    const mt = t.closest('[data-meth]');
    if (mt) { T.hiMeth = T.hiMeth === mt.dataset.meth ? null : mt.dataset.meth; renderArch(); return; }
    const g = t.closest('[data-goto]');
    if (g) { const [f, l] = g.dataset.goto.split(':'); gotoLine(f, +l); return; }
    const sn = t.closest('[data-snip]');
    if (sn) { if (!readOnly()) { const s = SNIPS[+sn.dataset.snip][1], c = s.indexOf('|'), txt = s.replace('|', ''); insertText(txt); if (c >= 0) { const p = ED.ta.selectionStart - (txt.length - c); ED.ta.setSelectionRange(p, p); } } return; }
    if (t.closest('#w9-chip')) { gotoLine(null, +$('#w9-chip').dataset.line); return; }
    const b = t.closest('[data-act]'); if (!b) return;
    const k = b.dataset.k;
    if (b.closest('#w9-startm')) menu.hidden = true;
    switch (b.dataset.act) {
      case 'start': menu.hidden = !menu.hidden; break;
      case 'home': stopPlays(); saveNow(); if (window.NYP) window.NYP.home(); break;
      case 'help': help(); break;
      case 'card': if (SP()) { S.liveTab = 'kart'; openWin('live'); } else hatch(); break;
      case 'tile': tile(); break;
      case 'teacher': if (OGR()) teacher(); break;
      case 'reset': resetAll(); break;
      case 'wmin': closeWin(k); break;
      case 'app': { if (winOf(k).open && winEl(k).classList.contains('top')) closeWin(k); else openWin(k); break; }
      case 'hatch': hatch(); break;
      case 'showrev': openWin('review'); break;
      case 'showarch': openWin('arch'); break;
      case 'deploy': deploy(); break;
      case 'pdf': exportPdf(); break;
      case 'send': sendCloud(); break;
      case 'skipsend': skipSend(); break;
      case 'file': switchFile(k); break;
      case 'clearcon': $('#w9-cout').innerHTML = ''; break;
      case 'htab': S.liveTab = k; stopPlays(); renderHab(); save(); break;
      case 'kgece': if (S.last && S.last.kogus) { stopPlays(); T.kfaz = 'gece'; renderKogus(S.last.kogus, 'gece'); } break;
      case 'kalarm': if (S.last && S.last.kogus) { stopPlays(); T.kfaz = 'alarm'; meteor(); renderKogus(S.last.kogus, 'alarm'); } break;
      case 'hint': { const c = curT(); if (c) { S.hint[c.id] = (S.hint[c.id] || 0) + 1; renderPin(); saveNow(); } break; }
      case 'wikigo': T.wikiK = k; openWin('wiki'); break;
      case 'wiki': T.wikiK = k; renderWiki(); break;
      case 'revsend': reviewSend(); break;
      case 'unhi': T.hiMeth = null; renderArch(); break;
      case 'umla': umlAnswer(); break;
    }
  }
  function onDown(e) {
    const w = e.target.closest('.w9-win');
    if (w && !w.classList.contains('top')) focusWin(w.dataset.win);
    const dr = e.target.closest('[data-wdrag]'), rs = e.target.closest('[data-wres]');
    if (e.target.closest('button') || (!dr && !rs) || root.clientWidth < 1100) return;
    const k = (dr || rs).dataset[dr ? 'wdrag' : 'wres'], W = winOf(k), d = $('#w9-desk').getBoundingClientRect();
    T.drag = { k, res: !!rs, sx: e.clientX, sy: e.clientY, x: W.x, y: W.y, w: W.w, h: W.h, dw: d.width, dh: d.height };
    root.classList.add('dragging');
    e.preventDefault();
  }
  function onMove(e) {
    const D = T.drag; if (!D) return;
    const W = winOf(D.k), dx = ((e.clientX - D.sx) / D.dw) * 100, dy = ((e.clientY - D.sy) / D.dh) * 100;
    if (D.res) { W.w = clamp(D.w + dx, 20, 100 - W.x); W.h = clamp(D.h + dy, 25, 100 - W.y); }
    else { W.x = clamp(D.x + dx, -W.w + 12, 95); W.y = clamp(D.y + dy, 0, 94); }
    applyWin(D.k);
  }
  function onUp() { if (T.drag) { T.drag = null; root.classList.remove('dragging'); save(); } }
  function onKeyGlobal(e) {
    if (!root || root.hidden || e.key !== 'Escape') return;
    if (!$('#nyp-modal').hidden) { closeModal(); return; }
    $('#w9-startm').hidden = true;
  }
  function bootAnim() {
    const b = $('#w9-boot'); b.hidden = false;
    const said = ['Yıldız haritası yükleniyor…', 'Efe\'nin değişiklikleri geri alınıyor…', 'Mama depoları dolduruluyor…'];
    let i = 0;
    const iv = setInterval(() => { i++; if (said[i]) $('#w9-bootm').textContent = said[i]; }, 550);
    setTimeout(() => {
      clearInterval(iv); b.hidden = true;
      if (!S.intro) help();
    }, 1700);
  }
  function mount(el) {
    root = el;
    ensureGlobals();
    root.innerHTML = shellHTML();
    ED.ta = $('#w9-ta'); ED.hl = $('#w9-hl'); ED.gut = $('#w9-gut');
    Object.keys(WINS).forEach(applyWin);
    let top = 'code', tz = winOf('code').z;
    Object.keys(WINS).forEach(k => { if (winOf(k).open && winOf(k).z > tz) { tz = winOf(k).z; top = k; } T.z = Math.max(T.z, winOf(k).z); });
    root.addEventListener('click', onClick);
    root.addEventListener('input', e => { if (e.target.id === 'w9-sinif') T.draft.sinif = e.target.value; if (e.target.id === 'w9-bakici') T.draft.bakici = e.target.value; });
    root.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    document.addEventListener('keydown', onKeyGlobal);
    ED.ta.addEventListener('keydown', onEdKey);
    ED.ta.addEventListener('input', onEdInput);
    ED.ta.addEventListener('scroll', syncScroll);
    ['keyup', 'click', 'select'].forEach(k => ED.ta.addEventListener(k, updateCur));
    $('#w9-repl').addEventListener('keydown', e => {
      const i = e.target;
      if (e.key === 'Enter') { e.preventDefault(); const v = i.value; i.value = ''; replRun(v); }
      else if (e.key === 'ArrowUp' && ED.hist.length) { e.preventDefault(); ED.hi = Math.max(0, ED.hi - 1); i.value = ED.hist[ED.hi] || ''; }
      else if (e.key === 'ArrowDown' && ED.hist.length) { e.preventDefault(); ED.hi = Math.min(ED.hist.length, ED.hi + 1); i.value = ED.hist[ED.hi] || ''; }
    });
    H9Py.onStatus(setPyStatus);
    const showT = () => { const b = $('#w9-tbtn'); if (b) b.hidden = !OGR(); };
    showT(); document.addEventListener('nyp-ogretmen', showT);
    T.shown = S.chat.length;
    switchFile(S.file);
    focusWin(top);
    renderChat(); renderAll();
    bootAnim();
    setTimeout(() => { H9Py.boot().then(() => lintSoon()).catch(() => { /* durum çipi gösterir */ }); }, 900);
  }
  function refresh() { renderAll(); syncScroll(); }

  function heroArt() {
    const c = (k, r, m) => Y().cizim({ key: k, renk: r }, m);
    return `<div class="w9-hart">
      <div class="w9-hwin a"><header><i></i><i></i><b>Telsiz</b></header><div class="m"><span>🩺</span><p>Yumurtadan bir <b>Lav kaplumbağası</b> çıktı!</p></div><div class="m"><span>🔧</span><p>Önce ata sınıf: <code>Yaratik</code></p></div></div>
      <div class="w9-hwin b"><header><i></i><i></i><b>zipzip.py</b></header><pre><span class="kw">class</span> <span class="cn">Zipzip</span>(Yaratik):
    <span class="kw">def</span> <span class="fn">besle</span>(<span class="sf">self</span>, m):
        <span class="kw">return</span> <span class="sf">super</span>().besle(m + <span class="nu">8</span>)</pre></div>
      <div class="w9-hcr c1">${c('zipzip', 0, 'talk')}</div><div class="w9-hcr c2">${c('lavkaplumbaga', 0, 'awake')}</div><div class="w9-hcr c3">${c('sisbaykus', 0, 'idle')}</div>
    </div>`;
  }

  return { mount, refresh, heroArt };
})();
