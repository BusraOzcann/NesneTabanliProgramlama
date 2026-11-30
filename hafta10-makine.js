/* =========================================================================
   10. HAFTA — Antik makinelerin çizimleri (açık dosya: sır içermez)
   Makineler yalnızca DIŞARIDAN görünen değerlerle (public API) çizilir:
   sebilin seviyesi/lambası, otomatın bakiyesi/stoğu, kazanın sıcaklığı...
   Gizli sayılar (kapasite, eşik, sınır) çizimde yoktur; ölçek sabittir.
     ciz(sinif, gozlem, { klon, hata })  → SVG metni
       klon: true → öğrencinin kopyası (mavi kopya kâğıdı, kesik çizgi)
       hata: istisna adı → makine sarsılır, üstüne kırmızı mühür basılır
   ========================================================================= */
window.H10Makine = (function () {
  'use strict';

  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = v => { const n = parseFloat(v); return Number.isFinite(n) ? n : null; };
  const str = v => (v == null ? '' : String(v).replace(/^'(.*)'$/, '$1').replace(/^"(.*)"$/, '$1'));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // Gözlem değerleri Python'dan repr() olarak gelir: '18', "'kırmızı'", 'True', '[0, 90]'
  const val = (g, k) => {
    const x = g && g[k];
    if (x == null) return null;
    if (typeof x === 'object') return x.t === 'ok' ? x.v : null;
    return x;
  };

  const GRUP = { Sebil: 'sebil', Otomat: 'otomat', Kazan: 'kazan', SicakCesme: 'cesme', SogukCesme: 'cesme', GokMakinesi: 'gok' };
  const AD = { sebil: 'Sebil', otomat: 'Lokum otomatı', kazan: 'Buhar kazanı', cesme: 'İkiz çeşmeler', gok: 'Gök makinesi' };
  const URUNLER = ['gul', 'fistik', 'limon'];
  const URUN_AD = { gul: 'Gül', fistik: 'Fıstık', limon: 'Limon' };
  const URUN_RENK = { gul: '#E98BA8', fistik: '#9CC86A', limon: '#F2D45C' };

  function stil(klon) {
    return klon
      ? { body: '#EEF6FC', body2: '#DCEBF8', st: '#2F7FC1', dash: ' stroke-dasharray="5 4"', ink: '#2F7FC1', glass: '#F7FBFE', water: '#9CCBEB', metal: '#C9DFF2', lamp: '#EEF6FC', txt: '#2F7FC1', klon: true }
      : { body: '#E7C27A', body2: '#C9973A', st: '#5A3E1B', dash: '', ink: '#5A3E1B', glass: '#F4FAFC', water: '#4D9BD1', metal: '#B98A3C', lamp: '#FFF6DE', txt: '#5A3E1B', klon: false };
  }
  const mühür = h => (h ? `<g class="h10-stamp"><rect x="18" y="86" width="164" height="34" rx="6" fill="#fff" fill-opacity=".9" stroke="#C0392B" stroke-width="3" transform="rotate(-9 100 103)"/><text x="100" y="109" text-anchor="middle" font-family="'Space Grotesk',sans-serif" font-weight="700" font-size="${h.length > 13 ? 14 : 17}" fill="#C0392B" transform="rotate(-9 100 103)">${esc(h)}</text></g>` : '');
  const kabuk = (inner, o, extra) => `<svg viewBox="0 0 200 230" class="h10-m ${o.hata ? 'hata' : ''} ${o.klon ? 'klon' : ''} ${extra || ''}" role="img" aria-hidden="true"><g class="h10-govde">${inner}</g>${mühür(o.hata)}</svg>`;

  /* ---------------- 1 · Sebil ---------------- */
  function sebil(g, o) {
    const P = stil(o.klon), sev = num(val(g, 'seviye')), lamba = str(val(g, 'lamba'));
    const h = sev == null ? 0 : clamp(sev / 150, 0, 1) * 112;
    const lc = /kırmızı/.test(lamba) ? '#E2493A' : /yeşil/.test(lamba) ? '#3FAE5A' : P.lamp;
    const yanik = lc !== P.lamp;
    return kabuk(`
      <ellipse cx="100" cy="222" rx="70" ry="5" fill="#33261A" opacity=".12"/>
      ${yanik && !P.klon ? `<circle cx="100" cy="26" r="20" fill="${lc}" opacity=".22"/>` : ''}
      <circle cx="100" cy="26" r="11" fill="${lc}" stroke="${P.st}" stroke-width="2.5"${P.dash}/>
      <rect x="92" y="36" width="16" height="9" rx="2" fill="${P.body2}" stroke="${P.st}" stroke-width="2.5"${P.dash}/>
      <path d="M44 66 Q100 30 156 66 Z" fill="${P.body2}" stroke="${P.st}" stroke-width="2.5"${P.dash}/>
      <rect x="40" y="64" width="120" height="140" rx="10" fill="${P.body}" stroke="${P.st}" stroke-width="2.5"${P.dash}/>
      <rect x="55" y="78" width="90" height="114" rx="5" fill="${P.glass}" stroke="${P.st}" stroke-width="2"/>
      <rect x="56" y="${191 - h}" width="88" height="${h}" fill="${P.water}" opacity=".85"/>
      ${h > 2 ? `<path d="M56 ${191 - h} q11 -4 22 0 t22 0 t22 0 t22 0" fill="none" stroke="#fff" stroke-width="1.5" opacity=".7"/>` : ''}
      ${[0.25, 0.5, 0.75].map(f => `<line x1="55" x2="63" y1="${191 - f * 112}" y2="${191 - f * 112}" stroke="${P.st}" stroke-width="1.2" opacity=".55"/>`).join('')}
      <path d="M160 150 h20 v12" fill="none" stroke="${P.st}" stroke-width="6" stroke-linecap="round"${P.dash}/>
      ${o.akti ? '<circle class="h10-damla" cx="180" cy="172" r="3.5" fill="#4D9BD1"/>' : ''}
      <rect x="30" y="202" width="140" height="16" rx="4" fill="${P.body2}" stroke="${P.st}" stroke-width="2.5"${P.dash}/>
      <text x="100" y="214" text-anchor="middle" font-family="'Space Grotesk',sans-serif" font-weight="700" font-size="10.5" letter-spacing="2" fill="${P.txt}">SEBİL</text>`, o);
  }

  /* ---------------- 2 · Lokum otomatı ---------------- */
  function otomat(g, o) {
    const P = stil(o.klon), bak = num(val(g, 'bakiye'));
    const raf = URUNLER.map((u, i) => {
      const s = num(val(g, `stok('${u}')`));
      const y = 70 + i * 40;
      const parca = s == null ? 0 : clamp(s, 0, 6);
      return `<rect x="46" y="${y}" width="108" height="32" rx="4" fill="${P.glass}" stroke="${P.st}" stroke-width="2"/>
        ${Array.from({ length: parca }, (_, k) => `<rect x="${52 + k * 16}" y="${y + 13}" width="12" height="12" rx="2.5" fill="${P.klon ? '#BCD9F0' : URUN_RENK[u]}" stroke="${P.st}" stroke-width="1.2"/>`).join('')}
        ${s === 0 ? `<text x="100" y="${y + 21}" text-anchor="middle" font-family="sans-serif" font-size="10" font-weight="700" fill="${P.klon ? P.st : '#A0522D'}">tükendi</text>` : ''}
        <text x="${150}" y="${y + 10}" text-anchor="end" font-family="sans-serif" font-size="8.5" fill="${P.txt}" opacity=".85">${URUN_AD[u]}</text>`;
    }).join('');
    const sayac = bak == null ? '--' : String(Math.round(bak)).padStart(3, '0').slice(-3);
    return kabuk(`
      <ellipse cx="100" cy="222" rx="70" ry="5" fill="#33261A" opacity=".12"/>
      <path d="M34 54 Q100 16 166 54 Z" fill="${P.body2}" stroke="${P.st}" stroke-width="2.5"${P.dash}/>
      <rect x="34" y="52" width="132" height="164" rx="9" fill="${P.body}" stroke="${P.st}" stroke-width="2.5"${P.dash}/>
      ${raf}
      <rect x="46" y="190" width="56" height="18" rx="3" fill="${P.klon ? '#fff' : '#33261A'}" stroke="${P.st}" stroke-width="2"/>
      <text x="74" y="203.5" text-anchor="middle" font-family="'JetBrains Mono',monospace" font-weight="600" font-size="12" fill="${P.klon ? P.st : '#F7D46A'}">${sayac}</text>
      <rect x="114" y="188" width="40" height="22" rx="4" fill="${P.metal}" stroke="${P.st}" stroke-width="2"${P.dash}/>
      <rect x="128" y="195" width="12" height="3" rx="1.5" fill="${P.st}"/>
      ${o.akti ? `<rect class="h10-lokum" x="124" y="214" width="14" height="10" rx="2.5" fill="${P.klon ? '#BCD9F0' : '#E98BA8'}" stroke="${P.st}" stroke-width="1.2"/>` : ''}
      <text x="100" y="44" text-anchor="middle" font-family="'Space Grotesk',sans-serif" font-weight="700" font-size="10" letter-spacing="1.5" fill="${P.txt}">LOKUM</text>`, o);
  }

  /* ---------------- 3 · Buhar kazanı ---------------- */
  function kazan(g, o) {
    const P = stil(o.klon), s = num(val(g, 'sicaklik'));
    const f = s == null ? 0 : clamp(s / 250, 0, 1);
    const kol = s == null ? P.water : s > 170 ? '#E2493A' : s > 100 ? '#F08A3C' : '#F2C14E';
    const ang = -120 + f * 240, rad = ang * Math.PI / 180;
    const buhar = s != null && s > 90 && !P.klon;
    return kabuk(`
      <ellipse cx="100" cy="222" rx="74" ry="5" fill="#33261A" opacity=".12"/>
      ${buhar ? `<g class="h10-buhar" fill="#fff" stroke="#C9C2B4" stroke-width="1.5"><circle cx="70" cy="34" r="9"/><circle cx="82" cy="24" r="11"/><circle cx="96" cy="30" r="8"/></g>` : ''}
      <rect x="74" y="40" width="16" height="24" rx="3" fill="${P.metal}" stroke="${P.st}" stroke-width="2.5"${P.dash}/>
      <rect x="30" y="62" width="120" height="124" rx="30" fill="${P.body}" stroke="${P.st}" stroke-width="2.5"${P.dash}/>
      ${[86, 120, 154].map(y => `<line x1="34" x2="146" y1="${y}" y2="${y}" stroke="${P.st}" stroke-width="1.5" opacity=".45"/>`).join('')}
      ${[44, 136].map(x => [74, 108, 142, 172].map(y => `<circle cx="${x}" cy="${y}" r="2" fill="${P.st}" opacity=".6"/>`).join('')).join('')}
      <circle cx="90" cy="124" r="24" fill="${P.glass}" stroke="${P.st}" stroke-width="2.5"/>
      ${[-120, -60, 0, 60, 120].map(a => { const r2 = a * Math.PI / 180; return `<line x1="${90 + 18 * Math.sin(r2)}" y1="${124 - 18 * Math.cos(r2)}" x2="${90 + 22 * Math.sin(r2)}" y2="${124 - 22 * Math.cos(r2)}" stroke="${P.st}" stroke-width="1.5"/>`; }).join('')}
      <line x1="90" y1="124" x2="${90 + 17 * Math.sin(rad)}" y2="${124 - 17 * Math.cos(rad)}" stroke="${P.klon ? P.st : '#C0392B'}" stroke-width="2.5" stroke-linecap="round"/>
      <circle cx="90" cy="124" r="3" fill="${P.st}"/>
      <rect x="160" y="54" width="18" height="140" rx="9" fill="${P.glass}" stroke="${P.st}" stroke-width="2.5"${P.dash}/>
      <rect x="164" y="${190 - f * 128}" width="10" height="${f * 128}" rx="5" fill="${kol}"/>
      <circle cx="169" cy="196" r="11" fill="${kol}" stroke="${P.st}" stroke-width="2.5"/>
      <rect x="42" y="186" width="96" height="22" rx="3" fill="${P.body2}" stroke="${P.st}" stroke-width="2.5"${P.dash}/>
      <rect x="62" y="192" width="${o.atesYok ? 0 : 56}" height="10" rx="3" fill="${P.klon ? '#BCD9F0' : (s != null && s > 120 ? '#F08A3C' : '#F2C14E')}" opacity=".85"/>
      <text x="90" y="80" text-anchor="middle" font-family="'Space Grotesk',sans-serif" font-weight="700" font-size="9.5" letter-spacing="1.5" fill="${P.txt}">KAZAN</text>`, o);
  }

  /* ---------------- 4 · İkiz çeşmeler ---------------- */
  function cesme(g, o, sicak) {
    const P = stil(o.klon), t = num(val(g, 'toplam'));
    const f = t == null ? 0 : clamp(t / 240, 0, 1);
    const kol = P.klon ? P.st : sicak ? '#D9473A' : '#2F7FC1';
    return kabuk(`
      <ellipse cx="100" cy="222" rx="74" ry="5" fill="#33261A" opacity=".12"/>
      <path d="M52 40 Q100 4 148 40 Z" fill="${P.body2}" stroke="${P.st}" stroke-width="2.5"${P.dash}/>
      <rect x="52" y="38" width="96" height="84" rx="6" fill="${P.body}" stroke="${P.st}" stroke-width="2.5"${P.dash}/>
      <circle cx="100" cy="66" r="14" fill="${P.glass}" stroke="${kol}" stroke-width="3"/>
      <text x="100" y="71" text-anchor="middle" font-family="sans-serif" font-weight="800" font-size="13" fill="${kol}">${sicak ? 'S' : 'Ç'}</text>
      <path d="M100 100 v14 h10 v6" fill="none" stroke="${P.st}" stroke-width="6" stroke-linecap="round"${P.dash}/>
      ${o.akti ? `<rect class="h10-akis" x="107" y="124" width="6" height="54" rx="3" fill="${P.klon ? '#9CCBEB' : '#6FB3E0'}" opacity=".85"/>` : ''}
      ${sicak && o.akti && !P.klon ? '<g class="h10-buhar" fill="#fff" stroke="#D8D0C2" stroke-width="1.2"><circle cx="124" cy="146" r="6"/><circle cx="132" cy="136" r="7"/></g>' : ''}
      <path d="M36 176 h128 l-12 36 h-104 z" fill="${P.body2}" stroke="${P.st}" stroke-width="2.5"${P.dash}/>
      <clipPath id="h10cl${sicak ? 's' : 'c'}${P.klon ? 'k' : ''}"><path d="M42 180 h116 l-10 28 h-96 z"/></clipPath>
      <rect clip-path="url(#h10cl${sicak ? 's' : 'c'}${P.klon ? 'k' : ''})" x="40" y="${208 - f * 28}" width="120" height="${f * 28 + 1}" fill="${P.water}" opacity=".8"/>
      <text x="100" y="34" text-anchor="middle" font-family="'Space Grotesk',sans-serif" font-weight="700" font-size="9" letter-spacing="1.2" fill="${P.txt}">${sicak ? 'SICAK' : 'SOĞUK'}</text>`, o);
  }

  /* ---------------- 5 · Gök makinesi (orrery) ---------------- */
  function gok(g, o) {
    const P = stil(o.klon), kil = /True/.test(String(val(g, 'kilitli')));
    let k = val(g, 'konumlar');
    let aci = [];
    if (Array.isArray(k)) aci = k; else if (typeof k === 'string') aci = (k.match(/-?\d+(\.\d+)?/g) || []).map(Number);
    const n = aci.length || 0;
    const halka = Array.from({ length: Math.max(n, 3) }, (_, i) => 22 + i * 12);
    const renk = ['#E2493A', '#F2C14E', '#3FAE5A', '#2F7FC1', '#8E5CC9', '#D9773A'];
    return kabuk(`
      <ellipse cx="100" cy="222" rx="70" ry="5" fill="#33261A" opacity=".12"/>
      <rect x="40" y="186" width="120" height="26" rx="5" fill="${P.body2}" stroke="${P.st}" stroke-width="2.5"${P.dash}/>
      <rect x="94" y="160" width="12" height="28" fill="${P.metal}" stroke="${P.st}" stroke-width="2"${P.dash}/>
      <g transform="translate(100 98)">
        ${halka.slice(0, Math.max(n, 1)).map((r, i) => `<circle r="${r}" fill="none" stroke="${P.st}" stroke-width="${i < n ? 1.4 : 0.8}" opacity="${i < n ? 0.7 : 0.25}"${P.klon ? ' stroke-dasharray="3 3"' : ''}/>`).join('')}
        <circle r="10" fill="${P.klon ? '#DCEBF8' : '#F7C948'}" stroke="${P.st}" stroke-width="2"/>
        ${aci.map((a, i) => { const r = halka[i], rd = (a - 90) * Math.PI / 180; return `<line x1="0" y1="0" x2="${(r * Math.cos(rd)).toFixed(1)}" y2="${(r * Math.sin(rd)).toFixed(1)}" stroke="${P.st}" stroke-width=".8" opacity=".35"/><circle cx="${(r * Math.cos(rd)).toFixed(1)}" cy="${(r * Math.sin(rd)).toFixed(1)}" r="${5 - i * 0.35}" fill="${P.klon ? '#BCD9F0' : renk[i]}" stroke="${P.st}" stroke-width="1.5"/>`; }).join('')}
      </g>
      ${kil ? `<g transform="translate(150 162)"><rect x="-11" y="-2" width="22" height="18" rx="3" fill="${P.klon ? '#fff' : '#33261A'}" stroke="${P.st}" stroke-width="2"/><path d="M-6 -2 v-6 a6 6 0 0 1 12 0 v6" fill="none" stroke="${P.st}" stroke-width="2.5"/></g>` : ''}
      <path d="M160 194 l18 -10" stroke="${P.st}" stroke-width="4" stroke-linecap="round"/><circle cx="180" cy="183" r="5" fill="${P.body}" stroke="${P.st}" stroke-width="2"/>
      <text x="100" y="204" text-anchor="middle" font-family="'Space Grotesk',sans-serif" font-weight="700" font-size="9" letter-spacing="1.2" fill="${P.txt}">GÖK MAKİNESİ</text>`, o);
  }

  function ciz(sinif, g, o) {
    o = o || {};
    if (sinif === 'Sebil') return sebil(g, o);
    if (sinif === 'Otomat') return otomat(g, o);
    if (sinif === 'Kazan') return kazan(g, o);
    if (sinif === 'SicakCesme') return cesme(g, o, true);
    if (sinif === 'SogukCesme') return cesme(g, o, false);
    if (sinif === 'GokMakinesi') return gok(g, o);
    return kabuk('<rect x="40" y="50" width="120" height="150" rx="10" fill="#F7F0E1" stroke="#7A6A55" stroke-width="2.5" stroke-dasharray="6 5"/><text x="100" y="132" text-anchor="middle" font-size="40" fill="#B5A88F">?</text>', o);
  }

  // Sergi salonu için dinlenme hâli (gözlem olmadan da güzel görünsün)
  const DURGUN = {
    Sebil: { seviye: '70', lamba: "'yeşil'" },
    Otomat: { bakiye: '0', "stok('gul')": '3', "stok('fistik')": '2', "stok('limon')": '4' },
    Kazan: { sicaklik: '60' },
    SicakCesme: { toplam: '120' }, SogukCesme: { toplam: '90' },
    GokMakinesi: { kilitli: 'False', konumlar: '[30, 120, 210, 300]' }
  };
  const vitrin = (sinif, o) => ciz(sinif, DURGUN[sinif], o);

  function heroArt() {
    return `<div class="h10-hart">
      <div class="h10-hwin a"><header><i></i><i></i><b>Kara kutu</b></header><pre><span class="p">&gt;&gt;&gt;</span> m.doldur(80)
<span class="e">SebilHatasi: Taşma: 110 &gt; 100</span>
<span class="p">&gt;&gt;&gt;</span> m.akit(5)
25</pre></div>
      <div class="h10-hwin b"><header><i></i><i></i><b>⚖️ Mihenk</b></header><div class="k"><b>Farklı davranış!</b><span>doldur(100) → akit(81)</span><span class="r">kara kutu: <i>'kırmızı'</i> · senin: <i>'yeşil'</i></span></div></div>
      <div class="h10-hm m1">${vitrin('Sebil')}</div><div class="h10-hm m2">${vitrin('Kazan')}</div><div class="h10-hm m3">${vitrin('GokMakinesi', { klon: true })}</div>
    </div>`;
  }

  return { ciz, vitrin, heroArt, GRUP, AD, URUNLER, URUN_AD };
})();
