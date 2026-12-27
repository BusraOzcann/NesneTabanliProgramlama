/* =========================================================================
   HAFTA KİLİDİ (10. haftadan itibaren)
   Kilitli bir haftanın kodu GitHub'da ŞİFRELİ durur (haftaN-kasa.js).
   Şifreyi çözen ana anahtar yalnızca Firebase'dedir:
       kilit / haftaN / <ŞİFRE>  =  "<ANA ANAHTAR>"
   Öğretmen ders başında şifreyi söyler; öğrenci yazar, sayfa veritabanından
   o şifrenin altındaki anahtarı okur ve kasayı tarayıcıda açar.
     · Şifrenin kendisi hiçbir dosyada yok; veritabanında da yalnızca KAYIT
       ADI olarak var. Kurallar kilit/haftaN altını listelemeye izin vermez:
       şifreyi bilmeyen anahtara ulaşamaz.
     · Şifreyi değiştirmek için kodu değiştirmek gerekmez: veritabanında
       kaydın adını değiştirmek (yeni kayıt açıp eskisini silmek) yeter.
     · Veritabanı çalışmazsa öğretmen ana anahtarın kendisini (XXXX-XXXX-
       XXXX-XXXX) tahtaya yazabilir: aynı kutuya yazılınca da açılır.
     · Açılan anahtar yalnızca bu sekmede hatırlanır (sessionStorage).
   ========================================================================= */
window.NYPKilit = (function () {
  'use strict';

  const DB = 'https://nyp-galaktik-barinak-default-rtdb.europe-west1.firebasedatabase.app';
  const GLOBAL = { 10: 'Hafta10', 11: 'Hafta11', '13_v2': 'Hafta13v2', 14: 'Hafta14' };
  // Veritabanındaki kayıt adı (kurallar yalnızca haftaNN kabul eder): 13_v2 → kilit/hafta13
  const DBYOL = { '13_v2': 'hafta13' };
  const etiket = n => String(n).replace(/_v\d+$/, '');
  const ANAHTAR_RE = /^[A-Z0-9]{4}-?[A-Z0-9]{4}-?[A-Z0-9]{4}-?[A-Z0-9]{4}$/;
  const yerel = location.protocol === 'file:' || /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const TR = { 'Ç': 'C', 'Ğ': 'G', 'İ': 'I', 'I': 'I', 'Ö': 'O', 'Ş': 'S', 'Ü': 'U' };
  const temiz = s => String(s || '').trim().toLocaleUpperCase('tr').replace(/[ÇĞİIÖŞÜ]/g, c => TR[c] || c).replace(/\s+/g, '');
  const anahtarBicim = s => { const t = s.replace(/-/g, ''); return t.match(/.{4}/g).join('-'); };
  let hatali = 0, bekle = 0;

  const acikMi = n => !!window[GLOBAL[n]];

  function stil() {
    if (document.getElementById('nk-stil')) return;
    const s = document.createElement('style');
    s.id = 'nk-stil';
    s.textContent = `
.nk { min-height: 100vh; display: grid; place-items: center; padding: 24px; background-color: #EFE5CF; background-image: linear-gradient(90deg, rgba(120,90,50,.07) 1px, transparent 1px), linear-gradient(rgba(120,90,50,.07) 1px, transparent 1px); background-size: 28px 28px; color: #33261A; font-family: var(--f-body, system-ui, sans-serif); }
.nk-kart { width: min(460px, 100%); background: #FFFDF7; border: 2px solid #33261A; border-radius: 14px; box-shadow: 6px 6px 0 #33261A; padding: 22px 24px 20px; text-align: center; }
.nk-kart svg { width: 150px; height: 150px; display: block; margin: -4px auto 4px; }
.nk-kart h2 { font: 700 26px 'Space Grotesk', system-ui, sans-serif; margin: 0 0 4px; }
.nk-kart p { margin: 0 0 12px; color: #6E5F4A; font-size: 15px; line-height: 1.45; }
.nk-row { display: flex; gap: 8px; }
.nk-row input { flex: 1; min-width: 0; border: 2px solid #33261A; border-radius: 8px; padding: 9px 11px; font: 600 18px 'JetBrains Mono', ui-monospace, monospace; letter-spacing: .08em; text-transform: uppercase; background: #fff; color: #33261A; }
.nk-row input:focus { outline: 3px solid #E7C27A; outline-offset: 1px; }
.nk-row button, .nk-alt button { border: 2px solid #33261A; border-radius: 8px; background: #B0641F; color: #fff; font: 700 16px 'Space Grotesk', system-ui, sans-serif; padding: 8px 16px; box-shadow: 2px 2px 0 #33261A; cursor: pointer; }
.nk-row button:disabled { opacity: .6; cursor: progress; }
.nk-msg { min-height: 22px; margin: 10px 0 0; font-weight: 700; font-size: 14px; }
.nk-msg.bad { color: #B42323; } .nk-msg.ok { color: #2E7D4F; }
.nk-alt { display: flex; gap: 8px; justify-content: center; margin-top: 14px; flex-wrap: wrap; }
.nk-alt button { background: #fff; color: #33261A; font-size: 14px; padding: 5px 12px; box-shadow: none; }
.nk-kart.titre { animation: nkTitre .35s; }
.nk-kilit { transform-origin: 75px 70px; }
.nk-kart.acil .nk-kilit { animation: nkAc .5s forwards; }
@keyframes nkTitre { 25% { transform: translateX(-7px); } 75% { transform: translateX(7px); } }
@keyframes nkAc { to { transform: translateY(-10px) rotate(-14deg); } }
@media (prefers-reduced-motion: reduce) { .nk-kart, .nk-kilit { animation: none !important; } }`;
    document.head.appendChild(s);
  }
  const KAPI = `<svg viewBox="0 0 150 150" aria-hidden="true">
    <path d="M22 140 V62 Q75 8 128 62 V140 Z" fill="#E7C27A" stroke="#33261A" stroke-width="3"/>
    <path d="M36 140 V68 Q75 26 114 68 V140 Z" fill="#C9973A" stroke="#33261A" stroke-width="2.5"/>
    <line x1="75" y1="40" x2="75" y2="140" stroke="#33261A" stroke-width="2.5"/>
    ${[78, 100, 122].map(y => `<circle cx="44" cy="${y}" r="2.5" fill="#5A3E1B"/><circle cx="106" cy="${y}" r="2.5" fill="#5A3E1B"/>`).join('')}
    <g class="nk-kilit"><path d="M63 76 v-10 a12 12 0 0 1 24 0 v10" fill="none" stroke="#33261A" stroke-width="5"/>
    <rect x="57" y="74" width="36" height="30" rx="5" fill="#33261A"/><circle cx="75" cy="86" r="4.5" fill="#E7C27A"/><rect x="73" y="88" width="4" height="9" rx="1.5" fill="#E7C27A"/></g>
    <rect x="12" y="138" width="126" height="8" rx="3" fill="#7A6A55"/></svg>`;

  function kasaYukle(n) {
    if (window.NYP_KASA && window.NYP_KASA[n]) return Promise.resolve(window.NYP_KASA[n]);
    return new Promise((res, rej) => {
      const s = document.createElement('script');
      s.src = `hafta${n}-kasa.js?v=${Math.floor(Date.now() / 3600000)}`;
      s.onload = () => (window.NYP_KASA && window.NYP_KASA[n] ? res(window.NYP_KASA[n]) : rej(new Error('Kasa dosyası bozuk.')));
      s.onerror = () => rej(new Error('Kasa dosyası indirilemedi (internet?).'));
      document.head.appendChild(s);
    });
  }
  const b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  async function coz(n, anahtar) {
    if (!window.crypto || !crypto.subtle) throw new Error('Bu tarayıcı şifre çözmeyi desteklemiyor (https gerekli).');
    const K = await kasaYukle(n);
    const temel = await crypto.subtle.importKey('raw', new TextEncoder().encode(anahtar), 'PBKDF2', false, ['deriveKey']);
    const k = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: b64(K.tuz), iterations: K.tur, hash: 'SHA-256' }, temel, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
    let acik;
    try { acik = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64(K.iv) }, k, b64(K.veri)); } catch (_) { const e = new Error('anahtar'); e.anahtar = true; throw e; }
    calistir(new TextDecoder().decode(acik));
  }
  function calistir(src) {
    const s = document.createElement('script');
    s.textContent = src;
    document.head.appendChild(s);
  }
  async function veritabani(n, sifre) {
    const ac = new AbortController(), t = setTimeout(() => ac.abort(), 10000);
    let r;
    try { r = await fetch(`${DB}/kilit/${DBYOL[n] || 'hafta' + n}/${encodeURIComponent(sifre)}.json`, { signal: ac.signal, cache: 'no-store' }); }
    catch (_) { throw new Error('Veritabanına ulaşılamadı. İnternetini kontrol et; olmazsa hocandan yedek anahtarı iste.'); }
    finally { clearTimeout(t); }
    if (r.status === 401 || r.status === 403) throw new Error('Veritabanı kilit okumaya izin vermiyor. (Hocan: Firebase kurallarını yayınlamalı.)');
    if (!r.ok) throw new Error('Veritabanı hata verdi (' + r.status + '). Biraz sonra tekrar dene.');
    const v = await r.json();
    return typeof v === 'string' ? v.trim() : null;
  }
  async function ac(n, girdi) {
    const s = temiz(girdi);
    if (!s) throw new Error('Şifreyi yaz.');
    if (ANAHTAR_RE.test(s)) {
      try { await coz(n, anahtarBicim(s)); return anahtarBicim(s); } catch (e) { if (!e.anahtar) throw e; }
    }
    if (!/^[A-Z0-9-]{3,24}$/.test(s)) throw new Error('Şifre yalnızca harf ve rakamlardan oluşur.');
    const anahtar = await veritabani(n, s);
    if (!anahtar) { const e = new Error('Şifre yanlış ya da bu hafta henüz açılmadı.'); e.yanlis = true; throw e; }
    try { await coz(n, anahtar); } catch (e) { throw e.anahtar ? new Error('Veritabanındaki anahtar bu haftanın kasasına uymuyor. (Hocan: anahtarı kontrol etmeli.)') : e; }
    return anahtar;
  }

  async function otomatik(n) {
    if (acikMi(n)) return true;
    let k = null;
    try { k = sessionStorage.getItem('nyp-kilit-' + n); } catch (_) { /* yok */ }
    if (!k) return false;
    try { await coz(n, k); return acikMi(n); } catch (_) { try { sessionStorage.removeItem('nyp-kilit-' + n); } catch (__) { /* yok */ } return false; }
  }

  async function yerelAc(n) {
    const dosyalar = { 10: ['_gizli/hafta10-py.js', '_gizli/hafta10.js'], 11: ['_gizli/hafta11-py.js', '_gizli/hafta11.js'],
      '13_v2': ['_gizli/hafta13_v2-veri.js', '_gizli/hafta13_v2-py.js', '_gizli/hafta13_v2-ders.js', '_gizli/hafta13_v2.js'],
      14: ['_gizli/hafta14-veri.js', '_gizli/hafta14-py.js', '_gizli/hafta14-ders.js', '_gizli/hafta14.js'] }[n] || [];
    for (const d of dosyalar) {
      const r = await fetch(d + '?t=' + Date.now(), { cache: 'no-store' });
      if (!r.ok) throw new Error(d + ' bulunamadı (bu bilgisayarda _gizli klasörü yok mu?).');
      calistir(await r.text());
    }
  }

  // el: haftanın <section>'ı. Kilit açılınca onAcik() çağrılır.
  async function goster(el, n, onAcik) {
    stil();
    el.innerHTML = `<div class="nk"><div class="nk-kart"><p>Kilit kontrol ediliyor…</p></div></div>`;
    if (await otomatik(n)) { onAcik(); return; }
    el.innerHTML = `<div class="nk"><div class="nk-kart" id="nk-kart">${KAPI}
      <h2>${etiket(n)}. Hafta kilitli</h2>
      <p>Hocan dersin başında bu haftanın <b>şifresini</b> söyleyecek. Şifreyi yaz, kapı açılsın.</p>
      <form class="nk-row" id="nk-form" autocomplete="off"><input id="nk-in" maxlength="24" placeholder="ŞİFRE" aria-label="Haftanın şifresi" autocapitalize="characters" spellcheck="false"><button id="nk-btn">🔓 Aç</button></form>
      <div class="nk-msg" id="nk-msg" role="status"></div>
      <div class="nk-alt"><button type="button" data-nk="home">← Haftalara dön</button>${yerel ? '<button type="button" data-nk="yerel" title="Yalnızca öğretmenin bilgisayarında: _gizli klasöründeki açık kaynakları yükler">🧪 Yerel kopya (kilitsiz)</button>' : ''}</div>
    </div></div>`;
    const kart = el.querySelector('#nk-kart'), inp = el.querySelector('#nk-in'), btn = el.querySelector('#nk-btn'), msg = el.querySelector('#nk-msg');
    const yaz = (t, k) => { msg.textContent = t; msg.className = 'nk-msg ' + (k || ''); };
    const basari = anahtar => {
      if (anahtar) { try { sessionStorage.setItem('nyp-kilit-' + n, anahtar); } catch (_) { /* yok */ } }
      yaz('Kapı açıldı! 🗝️', 'ok'); kart.classList.add('acil');
      setTimeout(onAcik, 650);
    };
    setTimeout(() => inp.focus(), 50);
    el.querySelector('#nk-form').addEventListener('submit', async e => {
      e.preventDefault();
      if (Date.now() < bekle) { yaz(`Çok fazla yanlış deneme. ${Math.ceil((bekle - Date.now()) / 1000)} saniye bekle.`, 'bad'); return; }
      btn.disabled = true; yaz('Açılıyor…');
      try { basari(await ac(n, inp.value)); }
      catch (err) {
        if (err.yanlis && ++hatali >= 5) { bekle = Date.now() + 15000; hatali = 0; }
        yaz(err.message || String(err), 'bad');
        kart.classList.remove('titre'); void kart.offsetWidth; kart.classList.add('titre');
        inp.select();
      } finally { btn.disabled = false; }
    });
    el.addEventListener('click', async e => {
      const b = e.target.closest('[data-nk]'); if (!b) return;
      if (b.dataset.nk === 'home') { if (window.NYP) window.NYP.home(); return; }
      if (b.dataset.nk === 'yerel') {
        try { await yerelAc(n); if (acikMi(n)) basari(null); else yaz('Yerel dosyalar yüklendi ama hafta başlamadı.', 'bad'); }
        catch (err) { yaz(err.message || String(err), 'bad'); }
      }
    });
  }

  return { acikMi, goster, otomatik, ac };
})();
