// =========================================================================
// Haftayı kilitle: _gizli/ klasöründeki açık kaynakları şifreleyip
// GitHub'a gidecek haftaN-kasa.js dosyasını üretir.
//
//   node araclar/kilitle.mjs 10
//
// · Ana anahtar _gizli/anahtar-haftaN.txt dosyasındadır (yoksa üretilir).
//   Bu dosya GİZLİDİR: .gitignore onu dışarıda tutar.
// · Öğretmen Firebase'de  kilit/haftaN/<ŞİFRE> = "<ANA ANAHTAR>"  kaydını
//   açar. Öğrenci şifreyi yazınca sayfa ana anahtarı veritabanından alır,
//   kasayı tarayıcıda çözer. Şifre değiştirmek için kodu yeniden
//   kilitlemek gerekmez: yalnızca veritabanındaki kaydın adı değişir.
// · Şifreleme: PBKDF2-SHA256 (250 000 tur) + AES-256-GCM.
// =========================================================================
import { webcrypto as C } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const n = String(process.argv[2] || '').trim();
const KAYNAKLAR = {
  10: ['_gizli/hafta10-py.js', '_gizli/hafta10.js'],
  11: ['_gizli/hafta11-py.js', '_gizli/hafta11.js'],
  '13_v2': ['_gizli/hafta13_v2-veri.js', '_gizli/hafta13_v2-py.js', '_gizli/hafta13_v2-ders.js', '_gizli/hafta13_v2.js'],
  14: ['_gizli/hafta14-veri.js', '_gizli/hafta14-py.js', '_gizli/hafta14-ders.js', '_gizli/hafta14.js']
};
// Firebase kayıt adı (kurallar yalnızca haftaNN kabul eder)
const DBYOL = { '13_v2': 'hafta13' };
const dbYol = DBYOL[n] || `hafta${n}`;
if (!KAYNAKLAR[n]) { console.error('Kullanım: node araclar/kilitle.mjs <hafta>   (bilinen: ' + Object.keys(KAYNAKLAR).join(', ') + ')'); process.exit(1); }

const ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function yeniAnahtar() {
  const b = C.getRandomValues(new Uint8Array(16));
  const s = Array.from(b, x => ABC[x % ABC.length]).join('');
  return s.match(/.{4}/g).join('-');
}
const anahtarYolu = path.join(KOK, '_gizli', `anahtar-hafta${n}.txt`);
let anahtar;
if (fs.existsSync(anahtarYolu)) anahtar = fs.readFileSync(anahtarYolu, 'utf8').match(/[A-Z0-9]{4}(-[A-Z0-9]{4}){3}/)[0];
else {
  anahtar = yeniAnahtar();
  fs.writeFileSync(anahtarYolu, `${anahtar}\n\n# ${n}. haftanın ana anahtarı. GİZLİ: GitHub'a yükleme, öğrencilerle paylaşma.\n# Firebase → Realtime Database → kilit → ${dbYol} → <istediğin ŞİFRE> = bu anahtar\n`);
  console.log('Yeni ana anahtar üretildi → ' + anahtarYolu);
}

const kaynak = KAYNAKLAR[n].map(y => {
  const t = fs.readFileSync(path.join(KOK, y), 'utf8');
  return `/* ${path.basename(y)} */\n` + t;
}).join('\n;\n');

const enc = new TextEncoder();
const tuz = C.getRandomValues(new Uint8Array(16)), iv = C.getRandomValues(new Uint8Array(12));
const TUR = 250000;
const temel = await C.subtle.importKey('raw', enc.encode(anahtar), 'PBKDF2', false, ['deriveKey']);
const k = await C.subtle.deriveKey({ name: 'PBKDF2', salt: tuz, iterations: TUR, hash: 'SHA-256' }, temel, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
const sifreli = new Uint8Array(await C.subtle.encrypt({ name: 'AES-GCM', iv }, k, enc.encode(kaynak)));
const b64 = u => Buffer.from(u).toString('base64');

const cikti = `/* ${n}. HAFTA — şifreli içerik (kasa). Ders başında öğretmenin verdiği şifreyle açılır.
   Bu dosyayı elle değiştirme: araclar/kilitle.mjs ${n} ile yeniden üretilir. */
window.NYP_KASA = window.NYP_KASA || {};
window.NYP_KASA[${JSON.stringify(n)}] = { v: 1, tur: ${TUR}, tuz: '${b64(tuz)}', iv: '${b64(iv)}', veri: '${b64(sifreli)}' };
`;
const hedef = path.join(KOK, `hafta${n}-kasa.js`);
fs.writeFileSync(hedef, cikti);
console.log(`hafta${n}-kasa.js yazıldı (${Math.round(cikti.length / 1024)} KB). Ana anahtar: ${anahtar}\nFirebase kaydı: kilit → ${dbYol} → <ŞİFRE> = ${anahtar}`);
