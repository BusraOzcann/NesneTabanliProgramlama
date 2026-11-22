/* =========================================================================
   9. HAFTA — Ortak sahne bağlantısı (Firebase Realtime Database)
   Yalnızca en son adımda ("Gemiye Gönder") ve öğretmenin sahne.html
   sayfasında kullanılır. Yüklenemezse ödevin geri kalanı etkilenmez.
     · Öğrenciler hesap açmaz: anonim giriş, her cihaza görünmez bir kimlik.
     · Kayıt yolu: barinak/<SINIF_KODU>/<anonim kimlik>
     · Öğrencinin adı ya da numarası GÖNDERİLMEZ; yalnızca yaratık bilgisi
       ve isteğe bağlı bir takma ad.
   Bu yapılandırma bilgisi gizli değildir (Firebase tarayıcıda böyle çalışır);
   güvenliği veritabanı kuralları (firebase-kurallari.json) sağlar.
   ========================================================================= */
window.H9Bulut = (function () {
  'use strict';

  const CONFIG = {
    apiKey: 'AIzaSyDdo9WRgUGtjrhJduCuCcxOZirXLZSIFTg',
    authDomain: 'nyp-galaktik-barinak.firebaseapp.com',
    databaseURL: 'https://nyp-galaktik-barinak-default-rtdb.europe-west1.firebasedatabase.app',
    projectId: 'nyp-galaktik-barinak',
    storageBucket: 'nyp-galaktik-barinak.firebasestorage.app',
    messagingSenderId: '609533409464',
    appId: '1:609533409464:web:86076ff52d4e33c8dddc4d'
  };
  const SDK = 'https://www.gstatic.com/firebasejs/10.12.2/';
  const SINIF_RE = /^[A-Z0-9-]{3,16}$/;

  let P = null;
  const sure = (p, ms, msg) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error(msg || 'zaman aşımı')), ms))]);

  function yukle() {
    if (P) return P;
    P = sure(Promise.all([import(SDK + 'firebase-app.js'), import(SDK + 'firebase-auth.js'), import(SDK + 'firebase-database.js')]), 15000, 'Firebase yüklenemedi (internet?)')
      .then(([A, U, D]) => {
        const app = A.initializeApp(CONFIG, 'nyp-hafta9');
        return { U, D, auth: U.getAuth(app), db: D.getDatabase(app) };
      });
    P.catch(() => { P = null; });
    return P;
  }
  async function giris() {
    const F = await yukle();
    if (F.auth.currentUser) return F;
    await sure(F.U.signInAnonymously(F.auth), 12000, 'Giriş yapılamadı');
    return F;
  }
  const temizSinif = s => String(s || '').trim().toLocaleUpperCase('tr').replace(/İ/g, 'I').replace(/[^A-Z0-9-]/g, '');
  const kirp = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n);

  // kayit: { ad, tur, renk, bakici, ses, tehlike, marifet, gece, enerji, kod }
  async function gonder(sinif, kayit) {
    sinif = temizSinif(sinif);
    if (!SINIF_RE.test(sinif)) throw new Error('Sınıf kodu 3-16 karakter olmalı: harf, rakam ya da tire.');
    const F = await giris();
    const v = {
      ad: kirp(kayit.ad, 24) || 'İsimsiz', tur: kirp(kayit.tur, 30), renk: Math.max(0, Math.min(2, kayit.renk | 0)),
      bakici: kirp(kayit.bakici, 20), ses: kirp(kayit.ses, 40), tehlike: kirp(kayit.tehlike, 80), marifet: kirp(kayit.marifet, 80),
      gece: kirp(kayit.gece, 80), enerji: Math.max(0, Math.min(100, Math.round(+kayit.enerji || 0))), kod: kirp(kayit.kod, 12),
      zaman: F.D.serverTimestamp()
    };
    const yol = `barinak/${sinif}/${F.auth.currentUser.uid}`;
    await sure(F.D.set(F.D.ref(F.db, yol), v), 12000, 'Kayıt gönderilemedi');
    return { sinif, uid: F.auth.currentUser.uid };
  }

  // cb(kayitlar: {uid: kayit}) her değişiklikte çağrılır; dönen fonksiyon dinlemeyi bırakır.
  async function dinle(sinif, cb, hata) {
    sinif = temizSinif(sinif);
    if (!SINIF_RE.test(sinif)) throw new Error('Geçersiz sınıf kodu.');
    const F = await giris();
    return F.D.onValue(F.D.ref(F.db, `barinak/${sinif}`), s => cb(s.val() || {}), e => hata && hata(e));
  }

  return { gonder, dinle, temizSinif, SINIF_RE };
})();
