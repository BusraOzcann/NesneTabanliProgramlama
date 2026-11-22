/* =========================================================================
   9. HAFTA — Galaktik Barınak: yaratık kataloğu (öğrenci uygulaması ve
   sahne.html ortak kullanır)
     · 15 yaratık türü. Her öğrenciye okul numarasından türetilen tek bir
       yaratık düşer; aynı numara hep aynı yaratığı ve aynı sayıları verir.
     · spec(no)     → yaratığın bütün kuralları (kimlik kartı, testler)
     · cizim(...)   → 2D SVG (ruh hâli: idle, eat, sleep, awake, scared, trick, talk)
     · kodla/coz    → Firebase yoksa elle taşınabilen "yaratık kodu"
   ========================================================================= */
window.H9Yaratik = (function () {
  'use strict';

  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------------- katalog ----------------
     besle.t: 'bonus' (yediğine +n), 'kat' (yediğinin n katı), 'sinir' (en fazla n yer)
     gece.t : 'ek' (uyur + ek davranış: super + ekleme), 'uyanik' (uyumaz: tamamen başka davranış) */
  const TURLER = [
    { key: 'zipzip', cls: 'Zipzip', tur: 'Uzay tavşanı', gezegen: 'Kepler-22', oz: 'zipla_gucu', ozAd: 'zıplama gücü', ozR: [2, 5], carpan: 5,
      sesler: ['bip-bip', 'bip-bop', 'pıt-pıt'], besle: { t: 'bonus', r: [5, 12] }, gece: { t: 'ek', ek: 'Kulakları mor mor parlıyor.' },
      tehlike: { r: [25, 40], az: 'Titreyerek havuç dolabına saklandı!', cok: 'Üç zıplayışta kaçtı!' }, marifet: 'zıplamak',
      renk: [['#C9B6FF', '#F3EDFF', '#FF9EC7'], ['#9FDCFF', '#EAF8FF', '#FFB86B'], ['#FFC4D8', '#FFF0F5', '#8B7BFF']] },
    { key: 'lavkaplumbaga', cls: 'LavKaplumbaga', tur: 'Lav kaplumbağası', gezegen: 'Vulkan-9', oz: 'kabuk_isisi', ozAd: 'kabuk ısısı', ozR: [3, 6], carpan: 5,
      sesler: ['hısss', 'fışşş', 'pısss'], besle: { t: 'sinir', r: [20, 30] }, gece: { t: 'uyanik', metin: 'Gece uyumaz, kabuğu kor gibi parlıyor.' },
      tehlike: { r: [20, 35], az: 'Kabuğuna çekildi, sadece duman çıkıyor.', cok: 'Kabuğunu kızdırıp kalkan oldu!' }, marifet: 'kabuğundan ısı yaymak',
      renk: [['#9FD98B', '#E9F8E2', '#FF8A4C'], ['#B8C77A', '#F1F5DE', '#FF5E7A'], ['#8ED1C0', '#E3F6F1', '#FFB13B']] },
    { key: 'aynaahtapot', cls: 'AynaAhtapot', tur: 'Ayna ahtapotu', gezegen: 'Okyanus-X', oz: 'kol_sayisi', ozAd: 'kol sayısı', ozR: [6, 8], carpan: 4,
      sesler: ['blub-blub', 'şlap-şlap', 'vıyy-blub'], besle: { t: 'kat', r: [2, 2] }, gece: { t: 'ek', ek: 'Uyurken rengi gümüşe dönüyor.' },
      tehlike: { r: [30, 45], az: 'Mürekkep püskürtüp kayboldu!', cok: 'Gemi duvarının rengine büründü!' }, marifet: 'renk değiştirmek',
      renk: [['#A7E3F0', '#EAFAFD', '#B497FF'], ['#D3C6FF', '#F5F1FF', '#5FD3C6'], ['#FFC2B0', '#FFF1EC', '#6DB8FF']] },
    { key: 'uykucuejder', cls: 'UykucuEjder', tur: 'Uykucu ejder', gezegen: 'Drakon-3', oz: 'ates_gucu', ozAd: 'ateş gücü', ozR: [2, 4], carpan: 8,
      sesler: ['hırrr', 'grrr-pof', 'pof-pof'], besle: { t: 'kat', r: [3, 3] }, gece: { t: 'ek', ek: 'Horlarken burnundan minik alevler çıkıyor.' },
      tehlike: { r: [25, 40], az: 'Kuyruğunu başına sarıp uyuyormuş gibi yaptı.', cok: 'Kanatlarını açıp kükredi!' }, marifet: 'ateş üflemek',
      renk: [['#9EDFA8', '#EAF9EC', '#FF9A5C'], ['#B9A7F5', '#F1ECFF', '#FFC94D'], ['#F7B2C8', '#FFEEF3', '#7FD0B8']] },
    { key: 'kristalkedi', cls: 'KristalKedi', tur: 'Kristal kedi', gezegen: 'Prizma', oz: 'parlaklik', ozAd: 'parlaklık', ozR: [3, 6], carpan: 5,
      sesler: ['miyav-çın', 'çın-çın', 'mır-çın'], besle: { t: 'bonus', r: [6, 10] }, gece: { t: 'ek', ek: 'Uyurken sırtındaki kristaller gökkuşağı saçıyor.' },
      tehlike: { r: [20, 35], az: 'Kristallerini kapatıp görünmez oldu.', cok: 'Kör edici bir ışık patlattı!' }, marifet: 'ışık saçmak',
      renk: [['#F6C8E8', '#FFF0FA', '#7FD8F5'], ['#CFE0FF', '#F1F6FF', '#C59BFF'], ['#FFE0A8', '#FFF7E6', '#8EE0C4']] },
    { key: 'bulutbalina', cls: 'BulutBalina', tur: 'Bulut balinası', gezegen: 'Nimbus', oz: 'su_deposu', ozAd: 'su deposu', ozR: [3, 5], carpan: 6,
      sesler: ['vuuuum', 'huuuu-u', 'pışşş'], besle: { t: 'sinir', r: [25, 35] }, gece: { t: 'ek', ek: 'Uyurken etrafına çiseleyen yağmur yağıyor.' },
      tehlike: { r: [30, 45], az: 'Sise dönüşüp dağıldı.', cok: 'Fıskiyesinden fırtına püskürttü!' }, marifet: 'yağmur yağdırmak',
      renk: [['#B6D8FF', '#F2F8FF', '#8ED8F0'], ['#D6CCFF', '#F7F4FF', '#9FE3FF'], ['#BDEBDF', '#F0FBF8', '#A9C8FF']] },
    { key: 'yildizbocek', cls: 'YildizBocek', tur: 'Yıldız böceği', gezegen: 'Lumen-7', oz: 'isik_gucu', ozAd: 'ışık gücü', ozR: [2, 5], carpan: 6,
      sesler: ['vızz-tink', 'tink-tink', 'vızzz'], besle: { t: 'bonus', r: [8, 14] }, gece: { t: 'uyanik', metin: 'Gece uyumaz, yıldız gibi parlayarak etrafta uçuyor.' },
      tehlike: { r: [25, 40], az: 'Işığını söndürüp karanlığa karıştı.', cok: 'Yüzlerce kıvılcımla göz kamaştırdı!' }, marifet: 'yıldız tozu saçmak',
      renk: [['#FFD86B', '#FFF6D6', '#8C7BFF'], ['#9FE6C8', '#EBFBF4', '#FFB347'], ['#FFB3A1', '#FFEFEA', '#6FC3FF']] },
    { key: 'mantarfil', cls: 'MantarFil', tur: 'Mantar fil', gezegen: 'Sporia', oz: 'hortum_boyu', ozAd: 'hortum boyu', ozR: [3, 6], carpan: 5,
      sesler: ['tuuut-puf', 'puf-tuut', 'bööt'], besle: { t: 'kat', r: [2, 2] }, gece: { t: 'ek', ek: 'Uyurken şapkasından ışıltılı sporlar dökülüyor.' },
      tehlike: { r: [30, 45], az: 'Şapkasının altına büzüldü.', cok: 'Hortumundan spor bulutu üfledi!' }, marifet: 'hortumuyla su püskürtmek',
      renk: [['#C8CFE0', '#F2F4F9', '#FF7A7A'], ['#D9C7F2', '#F6F0FD', '#FF9F43'], ['#BFE3D6', '#EEF9F5', '#E86BB0']] },
    { key: 'ruzgartilki', cls: 'RuzgarTilki', tur: 'Rüzgâr tilkisi', gezegen: 'Zefir', oz: 'hiz', ozAd: 'hız', ozR: [3, 6], carpan: 5,
      sesler: ['vıııız', 'huuu-fış', 'yip-yip'], besle: { t: 'bonus', r: [5, 10] }, gece: { t: 'uyanik', metin: 'Gece uyumaz, rüzgârla birlikte koridorlarda koşuyor.' },
      tehlike: { r: [20, 35], az: 'Bir esintiye dönüşüp kayboldu.', cok: 'Kasırga gibi dönüp meteoru savuşturdu!' }, marifet: 'kasırga gibi dönmek',
      renk: [['#FFB984', '#FFF1E6', '#7FD6F2'], ['#C2B5FF', '#F3F0FF', '#FFD166'], ['#9ED9F0', '#ECF8FD', '#FF8FB1']] },
    { key: 'joleyilan', cls: 'JoleYilan', tur: 'Jöle yılanı', gezegen: 'Gelatin-5', oz: 'esneklik', ozAd: 'esneklik', ozR: [3, 6], carpan: 5,
      sesler: ['şlurp', 'vıb-vıb', 'tısss-blop'], besle: { t: 'sinir', r: [20, 30] }, gece: { t: 'ek', ek: 'Uyurken jöle gibi titreyip top oluyor.' },
      tehlike: { r: [25, 40], az: 'Kendini düğüm yapıp küçüldü.', cok: 'Lastik gibi esneyip meteoru geri fırlattı!' }, marifet: 'kendini düğümlemek',
      renk: [['#9BE7B5', '#E8FBEF', '#FF8FB8'], ['#FFB0D0', '#FFF0F6', '#7CCBFF'], ['#B4A6FF', '#F1EEFF', '#FFD36E']] },
    { key: 'kumkirpi', cls: 'KumKirpi', tur: 'Kum kirpisi', gezegen: 'Duna', oz: 'diken_sayisi', ozAd: 'diken sayısı', ozR: [4, 7], carpan: 4,
      sesler: ['çıt-çıt', 'hışır-hışır', 'fıs-fıs'], besle: { t: 'bonus', r: [5, 10] }, gece: { t: 'ek', ek: 'Uyurken dikenleri kum taneleri gibi parıldıyor.' },
      tehlike: { r: [25, 40], az: 'Top gibi kıvrılıp kuma gömüldü.', cok: 'Dikenlerini kabartıp kalkan yaptı!' }, marifet: 'kum fırtınası çıkarmak',
      renk: [['#E8C79A', '#FFF5E6', '#9B7BFF'], ['#C9B8A6', '#F7F1EA', '#5FC9B7'], ['#F2B5A0', '#FFEFE9', '#7FA8FF']] },
    { key: 'buzpenguen', cls: 'BuzPenguen', tur: 'Buz pengueni', gezegen: 'Kutup-1', oz: 'kar_topu', ozAd: 'kar topu sayısı', ozR: [3, 6], carpan: 5,
      sesler: ['vak-tıkır', 'kırç-kırç', 'vaaak'], besle: { t: 'kat', r: [3, 3] }, gece: { t: 'ek', ek: 'Uyurken etrafında kar taneleri dönüyor.' },
      tehlike: { r: [30, 45], az: 'Buz kalıbının içine saklandı.', cok: 'Kar topu yağmuruna tuttu!' }, marifet: 'buzda kaymak',
      renk: [['#8FA4D9', '#F4F7FF', '#FFB14E'], ['#9CC9C4', '#F1FAF9', '#FF8C6B'], ['#B19CD9', '#F7F3FF', '#FFC94A']] },
    { key: 'metalkopek', cls: 'MetalKopek', tur: 'Metal köpek', gezegen: 'Ferrum', oz: 'kuyruk_hizi', ozAd: 'kuyruk hızı', ozR: [3, 6], carpan: 5,
      sesler: ['hav-bip', 'bip-hav', 'hav-hav-çınk'], besle: { t: 'sinir', r: [25, 35] }, gece: { t: 'uyanik', metin: 'Gece uyumaz, nöbetçi modunda koridoru dolaşıyor.' },
      tehlike: { r: [20, 35], az: 'Bataryasını korumak için kapandı.', cok: 'Kalkan modunu açıp herkesi korudu!' }, marifet: 'kuyruğunu pervane gibi döndürmek',
      renk: [['#C5D0DE', '#EEF2F7', '#5FD3A5'], ['#D8C9B4', '#F6F1EA', '#6FB7FF'], ['#C9C2EA', '#F2F0FB', '#FF8F8F']] },
    { key: 'sisbaykus', cls: 'SisBaykus', tur: 'Sis baykuşu', gezegen: 'Nebula-4', oz: 'goz_capi', ozAd: 'göz çapı', ozR: [2, 5], carpan: 7,
      sesler: ['huu-huu', 'hu-huuu', 'uhuu'], besle: { t: 'bonus', r: [6, 12] }, gece: { t: 'uyanik', metin: 'Gece uyumaz, kocaman gözleriyle gemiyi gözlüyor.' },
      tehlike: { r: [25, 40], az: 'Sisin içinde görünmez oldu.', cok: 'Herkesi uyarmak için var gücüyle öttü!' }, marifet: 'başını tam tur döndürmek',
      renk: [['#BBA8E8', '#F3EFFC', '#FFD15C'], ['#A9C9E8', '#EFF5FB', '#FF9E6B'], ['#D4B8A0', '#F8F1EB', '#7FD8C8']] },
    { key: 'gokkusagisalyangoz', cls: 'GokkusagiSalyangoz', tur: 'Gökkuşağı salyangozu', gezegen: 'Iris', oz: 'iz_uzunlugu', ozAd: 'iz uzunluğu', ozR: [3, 6], carpan: 4,
      sesler: ['şlık', 'vıjj', 'pıt-şlık'], besle: { t: 'sinir', r: [20, 30] }, gece: { t: 'ek', ek: 'Uyurken kabuğu yedi renge bürünüyor.' },
      tehlike: { r: [25, 40], az: 'Kabuğuna girip kapıyı kapattı.', cok: 'Kaygan bir gökkuşağı izi çekti, meteor kaydı!' }, marifet: 'gökkuşağı izi bırakmak',
      renk: [['#B8E6C9', '#EDFAF2', '#FF8FB1'], ['#F3D0A8', '#FFF6EC', '#9F8CFF'], ['#C9D4FF', '#F2F5FF', '#FFB86B']] }
  ];
  const BY = Object.fromEntries(TURLER.map(t => [t.key, t]));

  /* ---------------- tohum: okul no → yaratık ---------------- */
  function fnv(s) {
    let h = 0x811c9dc5;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); }
    return h >>> 0;
  }
  function rng(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const snake = s => s.replace(/([a-z0-9])([A-Z])/g, '$1_$2').toLowerCase();

  function spec(no) {
    no = String(no || '').replace(/\D/g, '');
    const h = fnv('nyp9|' + no);
    const T = TURLER[h % TURLER.length];
    const r = rng(h ^ 0x9E3779B9);
    const ri = (a, b) => a + Math.floor(r() * (b - a + 1));
    const ozv = ri(T.ozR[0], T.ozR[1]);
    const ses = T.sesler[ri(0, T.sesler.length - 1)];
    const bn = ri(T.besle.r[0], T.besle.r[1]);
    const esik = Math.round(ri(T.tehlike.r[0], T.tehlike.r[1]) / 5) * 5;
    const renk = ri(0, 2);
    return {
      no, h, kod: T.cls.slice(0, 3).toUpperCase() + '-' + String(1000 + (h % 9000)),
      key: T.key, cls: T.cls, tur: T.tur, gezegen: T.gezegen, oz: T.oz, ozAd: T.ozAd, ozv, carpan: T.carpan, maliyet: ozv * T.carpan,
      ses, besle: { t: T.besle.t, n: bn }, gece: Object.assign({}, T.gece), tehlike: { esik, az: T.tehlike.az, cok: T.tehlike.cok },
      marifet: T.marifet, renk, dosya: 'yaratiklar/' + snake(T.cls) + '.py'
    };
  }

  /* ---------------- kimlik kartı (Dr. Ada'nın tarifi) ---------------- */
  function kart(s) {
    const B = s.besle, G = s.gece, X = s.tehlike;
    return [
      ['🪐', `<b>${esc(s.gezegen)}</b> gezegeninden geldi. Bütün yaratıklar gibi o da bir <code>Yaratik</code>.`],
      ['🔒', `Gizli bir <b>${esc(s.ozAd)}</b> değeri var: <b>${s.ozv}</b>. Dışarıdan okunabilir ama <b>kimse değiştiremez</b>.`],
      ['🔊', `Ses çıkarınca <b>"${esc(s.ses)}"</b> der.`],
      ['🍽️', B.t === 'bonus' ? `Mamayı çok verimli yakar: her öğünde yediğinin üstüne <b>${B.n} enerji fazladan</b> kazanır.`
        : B.t === 'kat' ? `Hızlı sindirir: yediği mamanın <b>${B.n} katı</b> kadar enerji kazanır.`
          : `Midesi küçük: bir öğünde <b>en fazla ${B.n}</b>'lik mama yiyebilir, fazlasını yemez.`],
      ['🌙', G.t === 'ek' ? `Gece herkes gibi uyur; ama uyurken: <i>${esc(G.ek)}</i>`
        : `<b>Gece uyumaz!</b> ${esc(G.metin.replace(/^Gece uyumaz, /, '').replace(/^./, c => c.toLocaleUpperCase('tr')))} Bu nöbet ona <b>5 enerjiye</b> mal olur.`],
      ['☄️', `Tehlikede: enerjisi <b>${X.esik}</b>'ten azsa <i>"${esc(X.az)}"</i>, değilse <i>"${esc(X.cok)}"</i>`],
      ['✨', `Marifeti <b>${esc(s.marifet)}</b>. Her gösteri <b>${esc(s.ozAd)} × ${s.carpan}</b> (= ${s.maliyet}) enerji harcar. Enerjisi yetmezse gösteri yapmaz.`]
    ];
  }

  /* ---------------- 2D çizim ---------------- */
  // c: [gövde, açık, vurgu]; m: ruh hâli
  const INK = '#3A3358';
  function goz(x, y, r, m) {
    if (m === 'sleep') return `<path d="M${x - r} ${y} q${r} ${r * 0.9} ${r * 2} 0" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`;
    const pr = m === 'scared' ? r * 0.32 : r * 0.55, py = m === 'scared' ? y : y + r * 0.1;
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="${INK}" stroke-width="2"/><circle cx="${x}" cy="${py}" r="${pr}" fill="${INK}"/><circle cx="${x - pr * 0.4}" cy="${py - pr * 0.45}" r="${pr * 0.35}" fill="#fff"/>`;
  }
  const gozler = (x1, x2, y, r, m) => goz(x1, y, r, m) + goz(x2, y, r, m);
  function agiz(x, y, m, w) {
    w = w || 7;
    if (m === 'eat') return `<ellipse cx="${x}" cy="${y + 1}" rx="${w * 0.6}" ry="${w * 0.55}" fill="#7A3B5E" stroke="${INK}" stroke-width="2"/>`;
    if (m === 'scared') return `<path d="M${x - w} ${y + 2} l${w / 2} -3 l${w / 2} 3 l${w / 2} -3 l${w / 2} 3" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`;
    if (m === 'talk') return `<ellipse cx="${x}" cy="${y + 1}" rx="${w * 0.45}" ry="${w * 0.35}" fill="#7A3B5E" stroke="${INK}" stroke-width="2"/>`;
    if (m === 'sleep') return `<path d="M${x - w * 0.4} ${y + 1} h${w * 0.8}" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>`;
    return `<path d="M${x - w} ${y} q${w} ${w * 0.9} ${w * 2} 0" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>`;
  }
  const yanak = (x1, x2, y) => `<ellipse cx="${x1}" cy="${y}" rx="4.5" ry="3" fill="#FF9EB8" opacity=".55"/><ellipse cx="${x2}" cy="${y}" rx="4.5" ry="3" fill="#FF9EB8" opacity=".55"/>`;
  const S = (fill, extra) => `fill="${fill}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round" ${extra || ''}`;

  const CIZ = {
    zipzip: (c, m) => `
      <ellipse cx="47" cy="30" rx="8" ry="23" transform="rotate(-12 47 30)" ${S(c[0])}/><ellipse cx="47" cy="32" rx="3.6" ry="15" transform="rotate(-12 47 32)" fill="${c[2]}" opacity=".75"/>
      <ellipse cx="73" cy="30" rx="8" ry="23" transform="rotate(12 73 30)" ${S(c[0])}/><ellipse cx="73" cy="32" rx="3.6" ry="15" transform="rotate(12 73 32)" fill="${c[2]}" opacity=".75"/>
      <circle cx="92" cy="86" r="8" ${S(c[1])}/>
      <ellipse cx="60" cy="76" rx="31" ry="28" ${S(c[0])}/><ellipse cx="60" cy="86" rx="18" ry="14" fill="${c[1]}"/>
      <ellipse cx="44" cy="103" rx="10" ry="5.5" ${S(c[0])}/><ellipse cx="76" cy="103" rx="10" ry="5.5" ${S(c[0])}/>
      ${gozler(49, 71, 70, 6.5, m)}${yanak(41, 79, 80)}${agiz(60, 80, m, 5)}`,
    lavkaplumbaga: (c, m) => `
      <ellipse cx="42" cy="99" rx="8" ry="6" ${S(c[0])}/><ellipse cx="86" cy="99" rx="8" ry="6" ${S(c[0])}/>
      <circle cx="27" cy="78" r="15" ${S(c[0])}/>
      <path d="M33 94 Q40 38 66 38 Q96 38 104 94 Z" ${S(c[2])}/>
      <path d="M50 92 L56 66 L76 62 L88 92 M56 66 L66 48 M76 62 L84 50" fill="none" stroke="${INK}" stroke-width="1.8" opacity=".55"/>
      <path d="M30 94 H106" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
      ${gozler(21, 32, 75, 4.6, m)}${agiz(27, 85, m, 4)}`,
    aynaahtapot: (c, m) => {
      let t = '';
      [[30, 1], [42, -1], [54, 1], [66, -1], [78, 1], [90, -1]].forEach(([x, d]) => { t += `<path d="M${x} 70 q${d * 9} 14 0 24 q${-d * 7} 8 ${d * 4} 14" fill="none" stroke="${INK}" stroke-width="11" stroke-linecap="round"/><path d="M${x} 70 q${d * 9} 14 0 24 q${-d * 7} 8 ${d * 4} 14" fill="none" stroke="${c[0]}" stroke-width="6.6" stroke-linecap="round"/>`; });
      return `${t}<ellipse cx="60" cy="52" rx="33" ry="30" ${S(c[0])}/><path d="M38 34 q8 -10 18 -8" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/>
      <circle cx="60" cy="27" r="4" fill="${c[2]}"/><circle cx="44" cy="40" r="3" fill="${c[2]}" opacity=".7"/><circle cx="77" cy="38" r="3.5" fill="${c[2]}" opacity=".7"/>
      ${gozler(48, 72, 54, 7, m)}${yanak(40, 80, 64)}${agiz(60, 66, m, 5)}`;
    },
    uykucuejder: (c, m) => `
      <path d="M86 92 q24 -4 20 -24 q-4 10 -14 10" ${S(c[0])}/>
      <path d="M32 66 L10 50 L18 72 Z" ${S(c[2])}/><path d="M88 66 L110 50 L102 72 Z" ${S(c[2])}/>
      <ellipse cx="60" cy="82" rx="30" ry="23" ${S(c[0])}/><ellipse cx="60" cy="88" rx="17" ry="13" fill="${c[1]}"/>
      <path d="M45 34 L41 18 L52 30 Z M75 34 L79 18 L68 30 Z" ${S(c[2])}/>
      <circle cx="60" cy="50" r="23" ${S(c[0])}/>
      <ellipse cx="54" cy="59" rx="2" ry="1.5" fill="${INK}"/><ellipse cx="66" cy="59" rx="2" ry="1.5" fill="${INK}"/>
      ${gozler(47, 73, 48, 5.5, m)}${m === 'idle' || m === 'talk' ? `<path d="M41.5 48 a5.5 5.5 0 0 1 11 0 Z M67.5 48 a5.5 5.5 0 0 1 11 0 Z" fill="${c[0]}" stroke="${INK}" stroke-width="2"/>` : ''}
      ${agiz(60, 63, m, 5)}`,
    kristalkedi: (c, m) => `
      <path d="M86 94 q22 -2 18 -26" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><path d="M86 94 q22 -2 18 -26" fill="none" stroke="${c[0]}" stroke-width="4" stroke-linecap="round"/>
      <ellipse cx="60" cy="86" rx="28" ry="19" ${S(c[0])}/>
      <path d="M52 72 L57 60 L62 72 Z M64 70 L70 56 L76 70 Z M74 73 L80 64 L84 75 Z" ${S(c[2], 'opacity=".9"')}/>
      <path d="M43 42 L40 20 L56 34 Z M77 42 L80 20 L64 34 Z" ${S(c[0])}/><path d="M45 38 L43 26 L52 34 Z M75 38 L77 26 L68 34 Z" fill="${c[2]}" opacity=".7"/>
      <circle cx="60" cy="52" r="21" ${S(c[0])}/>
      <path d="M38 58 h-10 M38 62 l-9 3 M82 58 h10 M82 62 l9 3" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>
      ${gozler(51, 69, 50, 5.8, m)}${yanak(44, 76, 60)}<path d="M58 57 h4 l-2 2.5 Z" fill="${INK}"/>${agiz(60, 62, m, 4)}`,
    bulutbalina: (c, m) => `
      <path d="M94 64 q14 -14 20 -4 q-8 2 -8 10 q8 4 2 12 q-8 -8 -16 -6 Z" ${S(c[0])}/>
      <path d="M16 74 Q16 46 52 46 Q96 46 98 74 Q98 100 56 100 Q16 100 16 74 Z" ${S(c[0])}/>
      <path d="M22 84 Q56 104 92 82 Q90 98 56 98 Q26 98 22 84 Z" fill="${c[1]}"/>
      <circle cx="36" cy="46" r="9" ${S(c[1])}/><circle cx="50" cy="40" r="11" ${S(c[1])}/><circle cx="66" cy="43" r="9" ${S(c[1])}/>
      <path d="M52 28 q-3 -8 0 -14 M52 28 q-8 -4 -12 -10 M52 28 q7 -4 11 -10" fill="none" stroke="${c[2]}" stroke-width="3" stroke-linecap="round"/>
      ${gozler(36, 54, 68, 5.6, m)}${yanak(30, 60, 77)}${agiz(45, 78, m, 5)}`,
    yildizbocek: (c, m) => `
      <path d="M46 34 Q40 18 30 14 M74 34 Q80 18 90 14" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M30 9 l1.8 3.6 4 .6 -2.9 2.8 .7 4 -3.6 -1.9 -3.6 1.9 .7 -4 -2.9 -2.8 4 -.6 Z" fill="${c[0]}" stroke="${INK}" stroke-width="1.4"/><path d="M90 9 l1.8 3.6 4 .6 -2.9 2.8 .7 4 -3.6 -1.9 -3.6 1.9 .7 -4 -2.9 -2.8 4 -.6 Z" fill="${c[0]}" stroke="${INK}" stroke-width="1.4"/>
      <path d="M34 92 l-10 8 M86 92 l10 8 M30 80 l-12 2 M90 80 l12 2" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
      <circle cx="60" cy="76" r="30" ${S(c[0])}/><path d="M60 48 V106" stroke="${INK}" stroke-width="2"/>
      <path d="M60 64 l4.4 9 9.8 1.4 -7.1 6.9 1.7 9.8 -8.8 -4.6 -8.8 4.6 1.7 -9.8 -7.1 -6.9 9.8 -1.4 Z" fill="${c[1]}" stroke="${INK}" stroke-width="1.6"/>
      <circle cx="44" cy="92" r="3" fill="${c[2]}"/><circle cx="76" cy="92" r="3" fill="${c[2]}"/>
      <circle cx="60" cy="44" r="16" ${S(c[2])}/>${gozler(53, 67, 43, 5, m)}${agiz(60, 51, m, 3.6)}`,
    mantarfil: (c, m) => `
      <ellipse cx="30" cy="62" rx="12" ry="17" ${S(c[0])}/><ellipse cx="90" cy="62" rx="12" ry="17" ${S(c[0])}/>
      <ellipse cx="60" cy="88" rx="30" ry="20" ${S(c[0])}/>
      <rect x="38" y="96" width="11" height="12" rx="4" ${S(c[0])}/><rect x="71" y="96" width="11" height="12" rx="4" ${S(c[0])}/>
      <circle cx="60" cy="62" r="22" ${S(c[0])}/>
      <path d="M60 70 q2 18 -8 26 q-4 2 -4 -2" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round"/><path d="M60 70 q2 18 -8 26 q-4 2 -4 -2" fill="none" stroke="${c[0]}" stroke-width="5.8" stroke-linecap="round"/>
      <path d="M30 48 Q34 18 60 18 Q86 18 90 48 Z" ${S(c[2])}/>
      <circle cx="48" cy="32" r="4" fill="#fff"/><circle cx="66" cy="27" r="3.2" fill="#fff"/><circle cx="76" cy="38" r="3.6" fill="#fff"/><circle cx="58" cy="40" r="2.6" fill="#fff"/>
      ${gozler(51, 69, 60, 5, m)}${yanak(44, 76, 69)}`,
    ruzgartilki: (c, m) => `
      <path d="M84 92 Q112 92 108 66 Q104 50 92 58 Q102 64 98 76 Q92 86 80 82" ${S(c[0])}/><path d="M98 60 Q104 52 108 62" fill="none" stroke="${c[1]}" stroke-width="5" stroke-linecap="round"/>
      <ellipse cx="60" cy="88" rx="26" ry="18" ${S(c[0])}/><ellipse cx="60" cy="92" rx="13" ry="10" fill="${c[1]}"/>
      <path d="M38 46 L34 16 L54 34 Z M82 46 L86 16 L66 34 Z" ${S(c[0])}/><path d="M40 40 L38 24 L50 34 Z M80 40 L82 24 L70 34 Z" fill="${c[2]}" opacity=".7"/>
      <path d="M36 44 Q60 26 84 44 Q86 64 60 74 Q34 64 36 44 Z" ${S(c[0])}/>
      <path d="M44 56 Q60 50 76 56 Q72 72 60 74 Q48 72 44 56 Z" fill="${c[1]}"/>
      ${gozler(50, 70, 50, 5.4, m)}<circle cx="60" cy="62" r="3" fill="${INK}"/>${agiz(60, 66, m, 4)}
      <path d="M8 40 q8 -4 16 0 M4 52 q8 -4 14 0" fill="none" stroke="${c[2]}" stroke-width="2.6" stroke-linecap="round" opacity=".8"/>`,
    joleyilan: (c, m) => `
      <path d="M20 100 Q40 112 56 98 Q70 84 56 72 Q42 60 58 50 Q70 44 74 40" fill="none" stroke="${INK}" stroke-width="22" stroke-linecap="round"/>
      <path d="M20 100 Q40 112 56 98 Q70 84 56 72 Q42 60 58 50 Q70 44 74 40" fill="none" stroke="${c[0]}" stroke-width="17" stroke-linecap="round" opacity=".92"/>
      <path d="M24 100 Q40 108 52 98" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>
      <circle cx="34" cy="103" r="3" fill="${c[2]}"/><circle cx="58" cy="84" r="3" fill="${c[2]}"/><circle cx="52" cy="62" r="3" fill="${c[2]}"/>
      <circle cx="80" cy="36" r="18" ${S(c[0])}/><path d="M70 26 q5 -5 11 -4" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/>
      ${gozler(73, 88, 33, 5, m)}${m === 'talk' || m === 'idle' ? `<path d="M80 46 v8 l-3 3 M80 54 l3 3" fill="none" stroke="#FF6B8B" stroke-width="2" stroke-linecap="round"/>` : agiz(80, 44, m, 4)}`,
    kumkirpi: (c, m) => `
      <path d="M22 84 L18 66 L30 70 L28 50 L40 58 L44 38 L54 52 L60 32 L66 52 L76 38 L80 58 L92 50 L90 70 L102 66 L98 84 Z" ${S(c[2])}/>
      <ellipse cx="60" cy="82" rx="36" ry="24" ${S(c[0])}/>
      <ellipse cx="60" cy="86" rx="21" ry="16" fill="${c[1]}"/>
      <ellipse cx="44" cy="104" rx="7" ry="5" ${S(c[0])}/><ellipse cx="76" cy="104" rx="7" ry="5" ${S(c[0])}/>
      ${gozler(51, 69, 78, 5, m)}<ellipse cx="60" cy="86" rx="4" ry="3" fill="${INK}"/>${yanak(44, 76, 88)}${agiz(60, 91, m, 3.5)}`,
    buzpenguen: (c, m) => `
      <path d="M44 34 L48 20 L54 30 L60 16 L66 30 L72 20 L76 34 Z" ${S('#DFF6FF')}/>
      <ellipse cx="30" cy="74" rx="8" ry="18" transform="rotate(18 30 74)" ${S(c[0])}/><ellipse cx="90" cy="74" rx="8" ry="18" transform="rotate(-18 90 74)" ${S(c[0])}/>
      <ellipse cx="60" cy="70" rx="29" ry="37" ${S(c[0])}/><ellipse cx="60" cy="80" rx="19" ry="25" fill="${c[1]}"/>
      <ellipse cx="48" cy="107" rx="9" ry="4.5" ${S(c[2])}/><ellipse cx="72" cy="107" rx="9" ry="4.5" ${S(c[2])}/>
      ${gozler(51, 69, 54, 5.4, m)}<path d="M55 62 L65 62 L60 69 Z" ${S(c[2])}/>${yanak(44, 76, 66)}`,
    metalkopek: (c, m) => `
      <path d="M90 82 q16 -6 14 -20" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><circle cx="104" cy="60" r="4.5" ${S(c[2])}/>
      <rect x="32" y="72" width="58" height="30" rx="10" ${S(c[0])}/>
      <circle cx="44" cy="86" r="2.6" fill="${INK}"/><circle cx="78" cy="86" r="2.6" fill="${INK}"/><rect x="52" y="80" width="18" height="10" rx="3" fill="${c[2]}" stroke="${INK}" stroke-width="1.8"/>
      <rect x="38" y="100" width="10" height="9" rx="3" ${S(c[0])}/><rect x="74" y="100" width="10" height="9" rx="3" ${S(c[0])}/>
      <path d="M60 22 V12" stroke="${INK}" stroke-width="2.4"/><circle cx="60" cy="10" r="4" ${S(c[2])}/>
      <rect x="22" y="30" width="12" height="24" rx="5" ${S(c[1])}/><rect x="86" y="30" width="12" height="24" rx="5" ${S(c[1])}/>
      <rect x="32" y="22" width="56" height="46" rx="14" ${S(c[0])}/>
      ${m === 'sleep' ? gozler(48, 72, 42, 6, m) : `<rect x="41" y="36" width="14" height="11" rx="3" fill="#E9FFF6" stroke="${INK}" stroke-width="2"/><rect x="65" y="36" width="14" height="11" rx="3" fill="#E9FFF6" stroke="${INK}" stroke-width="2"/><circle cx="${m === 'scared' ? 48 : 49}" cy="41.5" r="${m === 'scared' ? 1.8 : 3}" fill="${INK}"/><circle cx="${m === 'scared' ? 72 : 73}" cy="41.5" r="${m === 'scared' ? 1.8 : 3}" fill="${INK}"/>`}
      <ellipse cx="60" cy="54" rx="5" ry="3.6" fill="${INK}"/>${agiz(60, 59, m, 4)}`,
    sisbaykus: (c, m) => `
      <path d="M8 98 q14 -8 28 0 M84 100 q14 -8 28 0" fill="none" stroke="${c[1]}" stroke-width="5" stroke-linecap="round" opacity=".9"/>
      <path d="M38 34 L34 14 L50 28 Z M82 34 L86 14 L70 28 Z" ${S(c[0])}/>
      <ellipse cx="60" cy="70" rx="32" ry="36" ${S(c[0])}/>
      <path d="M30 70 Q22 92 40 100 M90 70 Q98 92 80 100" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
      <ellipse cx="60" cy="84" rx="18" ry="18" fill="${c[1]}"/><path d="M52 80 q4 4 8 0 q4 4 8 0 M50 90 q5 4 10 0 q5 4 10 0" fill="none" stroke="${INK}" stroke-width="1.4" opacity=".5"/>
      <circle cx="46" cy="52" r="14" fill="${c[1]}" stroke="${INK}" stroke-width="2"/><circle cx="74" cy="52" r="14" fill="${c[1]}" stroke="${INK}" stroke-width="2"/>
      ${gozler(46, 74, 52, 9, m)}<path d="M56 62 L64 62 L60 70 Z" ${S(c[2])}/>
      <ellipse cx="46" cy="108" rx="6" ry="3.5" ${S(c[2])}/><ellipse cx="74" cy="108" rx="6" ry="3.5" ${S(c[2])}/>`,
    gokkusagisalyangoz: (c, m) => `
      <path d="M8 100 Q8 88 30 88 H96 Q112 88 112 100 Q112 106 100 106 H18 Q8 106 8 100 Z" ${S(c[0])}/>
      <path d="M28 52 L22 30 M40 50 L42 28" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
      ${m === 'sleep' ? `<circle cx="22" cy="28" r="4" ${S(c[0])}/><circle cx="42" cy="26" r="4" ${S(c[0])}/>` : goz(22, 27, 5.4, m) + goz(42, 25, 5.4, m)}
      <path d="M18 90 Q16 56 34 52 Q48 50 50 70 L52 90 Z" ${S(c[0])}/>
      ${yanak(26, 44, 72)}${agiz(34, 66, m, 4)}
      <circle cx="78" cy="64" r="30" fill="#FF9AA8" stroke="${INK}" stroke-width="2.4"/><circle cx="78" cy="64" r="24" fill="#FFC57A"/><circle cx="78" cy="64" r="18" fill="#FFF08A"/>
      <circle cx="78" cy="64" r="12.5" fill="#9BE7A8"/><circle cx="78" cy="64" r="7.5" fill="#8EC8FF"/><circle cx="78" cy="64" r="3.5" fill="${c[2]}"/>
      <path d="M78 64 m0 -27 a27 27 0 1 1 -27 27" fill="none" stroke="${INK}" stroke-width="1.6" opacity=".35"/>`,
    // ---- komşular ve Efe'nin yaratıkları (kataloğun dışında)
    pufbalik: (c, m) => {
      let d = ''; for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, x = 60 + Math.cos(a) * 34, y = 66 + Math.sin(a) * 32, x2 = 60 + Math.cos(a) * 44, y2 = 66 + Math.sin(a) * 42; d += `M${x.toFixed(1)} ${y.toFixed(1)} L${x2.toFixed(1)} ${y2.toFixed(1)} `; }
      return `<path d="${d}" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><path d="M94 66 l16 -10 v20 Z" ${S(c[2])}/>
      <circle cx="60" cy="66" r="34" ${S(c[0])}/><ellipse cx="56" cy="78" rx="20" ry="13" fill="${c[1]}"/>${gozler(48, 66, 58, 6.5, m)}${agiz(57, 74, m, 4)}`;
    },
    tasdev: (c, m) => `
      <path d="M24 70 L16 96 L32 100 Z M96 70 L104 96 L88 100 Z" ${S(c[2])}/>
      <path d="M30 104 L26 58 L40 30 L80 28 L94 56 L90 104 Z" ${S(c[0])}/>
      <path d="M40 30 L52 46 L80 28 M26 58 L44 62 M94 56 L76 64 M52 46 L56 70" fill="none" stroke="${INK}" stroke-width="1.6" opacity=".45"/>
      <circle cx="40" cy="88" r="3" fill="${c[1]}"/><circle cx="78" cy="92" r="4" fill="${c[1]}"/>
      ${gozler(48, 72, 54, 5.5, m)}${agiz(60, 70, m, 6)}`,
    gecekusu: (c, m) => CIZ.sisbaykus(c, m),
    pamuk: (c, m) => `
      <rect x="40" y="94" width="8" height="14" rx="3" fill="${INK}"/><rect x="72" y="94" width="8" height="14" rx="3" fill="${INK}"/>
      <circle cx="36" cy="74" r="16" ${S(c[1])}/><circle cx="60" cy="64" r="20" ${S(c[1])}/><circle cx="84" cy="74" r="16" ${S(c[1])}/><circle cx="48" cy="88" r="16" ${S(c[1])}/><circle cx="72" cy="88" r="16" ${S(c[1])}/>
      <ellipse cx="60" cy="78" rx="30" ry="18" fill="${c[1]}"/>
      <ellipse cx="60" cy="58" rx="14" ry="16" ${S(c[0])}/><ellipse cx="44" cy="52" rx="9" ry="4.5" transform="rotate(-20 44 52)" ${S(c[0])}/><ellipse cx="76" cy="52" rx="9" ry="4.5" transform="rotate(20 76 52)" ${S(c[0])}/>
      ${gozler(54, 66, 56, 3.8, m)}${agiz(60, 66, m, 3)}`,
    blob: (c, m) => `
      <path d="M60 16 V30" stroke="${INK}" stroke-width="2.4"/><circle cx="60" cy="14" r="5" ${S(c[2])}/>
      <path d="M24 100 Q14 60 36 40 Q60 22 84 40 Q106 60 96 100 Q92 108 82 102 Q72 110 60 102 Q48 110 38 102 Q28 108 24 100 Z" ${S(c[0])}/>
      <ellipse cx="60" cy="80" rx="20" ry="14" fill="${c[1]}" opacity=".8"/>${gozler(48, 72, 60, 6.5, m)}${yanak(40, 80, 72)}${agiz(60, 74, m, 5)}`
  };
  const EKSTRA = {
    Pufbalik: { ciz: 'pufbalik', renk: ['#FFD27A', '#FFF5DC', '#FF8FA3'], tur: 'Puf balığı' },
    TasDev: { ciz: 'tasdev', renk: ['#C9C4D6', '#F2F0F6', '#9FD6C2'], tur: 'Taş dev' },
    Gecekusu: { ciz: 'gecekusu', renk: ['#A8A0E0', '#EFEDFB', '#FFE07A'], tur: 'Gece kuşu' },
    Pamuk: { ciz: 'pamuk', renk: ['#E8B8C8', '#FFFFFF', '#B8D8FF'], tur: 'Pamuk koyunu' },
    Firfir: { ciz: 'blob', renk: ['#FFB8E0', '#FFF0F8', '#7FD6F2'], tur: 'Fırfır' },
    Uykusuz: { ciz: 'blob', renk: ['#B8E0FF', '#EFF8FF', '#FFC86B'], tur: 'Uykusuz' },
    Hileci: { ciz: 'blob', renk: ['#C8F0B0', '#F3FCEE', '#FF8F8F'], tur: 'Hileci' }
  };

  // cizim(kaynak, ruh hâli): kaynak bir spec, { key, renk } ya da sınıf adı olabilir
  function cizim(src, m, cls) {
    m = m || 'idle';
    let fn, c;
    if (typeof src === 'string') {
      const e = EKSTRA[src];
      const t = TURLER.find(x => x.cls === src);
      if (t) { fn = CIZ[t.key]; c = t.renk[0]; } else { fn = CIZ[(e && e.ciz) || 'blob']; c = (e && e.renk) || ['#D9D3F5', '#F5F3FD', '#FFB86B']; }
    } else {
      const t = BY[src.key] || TURLER[0];
      fn = CIZ[t.key]; c = t.renk[(src.renk || 0) % 3];
    }
    const glow = m === 'awake' || m === 'trick' ? `<circle cx="60" cy="66" r="52" fill="url(#h9g)" opacity=".9"/>` : '';
    const zz = m === 'sleep' ? `<text x="92" y="30" font-size="16" font-weight="800" fill="${INK}" opacity=".6" font-family="sans-serif">z</text><text x="102" y="18" font-size="12" font-weight="800" fill="${INK}" opacity=".45" font-family="sans-serif">z</text>` : '';
    const ter = m === 'scared' ? `<path d="M96 40 q4 8 0 10 q-4 -2 0 -10 Z" fill="#8ED8FF" stroke="${INK}" stroke-width="1.5"/>` : '';
    const mm = m === 'awake' ? 'idle' : m;
    return `<svg class="h9c ${cls || ''} m-${m}" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs><radialGradient id="h9g"><stop offset="0" stop-color="#FFF6B0" stop-opacity=".95"/><stop offset="1" stop-color="#FFF6B0" stop-opacity="0"/></radialGradient></defs>${glow}<ellipse cx="60" cy="112" rx="34" ry="5" fill="${INK}" opacity=".12"/><g class="bd">${fn(c, mm)}</g>${zz}${ter}</svg>`;
  }

  /* ---------------- yaratık kodu (Firebase yoksa elle taşıma) ---------------- */
  const b64 = s => btoa(unescape(encodeURIComponent(s)));
  const unb64 = s => decodeURIComponent(escape(atob(s)));
  function kodla(k) {
    const j = JSON.stringify(k);
    return 'GB9-' + b64(j).replace(/=+$/, '') + '-' + (fnv(j) % 1000).toString().padStart(3, '0');
  }
  function coz(t) {
    const m = /GB9-([A-Za-z0-9+/]+)-(\d{3})/.exec(String(t || '').replace(/\s/g, ''));
    if (!m) return null;
    try {
      let s = m[1]; while (s.length % 4) s += '=';
      const j = unb64(s);
      if ((fnv(j) % 1000).toString().padStart(3, '0') !== m[2]) return null;
      return JSON.parse(j);
    } catch (_) { return null; }
  }

  return { TURLER, BY, EKSTRA, spec, kart, cizim, kodla, coz, esc };
})();
