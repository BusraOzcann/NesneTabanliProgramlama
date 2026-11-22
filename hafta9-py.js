/* =========================================================================
   9. HAFTA — Python çalışma ortamı (Galaktik Barınak)
   Öğrencinin dosyaları tarayıcıda gerçek Python 3 ile (Pyodide, Web Worker
   içinde) sırayla, aynı isim uzayında çalışır. "Gemiye Yükle" komutu kodu
   çalıştırır, sınıfları AST ile analiz eder, testleri öğrencinin KENDİ
   yaratığının kurallarıyla (spec) koşar; sonra gemide bir gün ve koğuş
   gecesi/meteor alarmı olay listesi olarak döner.
   ========================================================================= */
window.H9Py = (function () {
  'use strict';

  const BASE = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/';
  const RUN_MS = 8000;

  const WORKER = `
let py = null;
self.onmessage = async (e) => {
  const m = e.data;
  try {
    if (m.cmd === 'init') {
      importScripts(m.base + 'pyodide.js');
      py = await loadPyodide({ indexURL: m.base });
      py.runPython(m.harness);
      self.postMessage({ id: m.id, ok: true });
      return;
    }
    py.globals.set('_REQ', JSON.stringify(m));
    const out = py.runPython('_dispatch(_REQ)');
    self.postMessage({ id: m.id, ok: true, data: out });
  } catch (err) {
    self.postMessage({ id: m.id, ok: false, error: String((err && err.message) || err) });
  }
};`;

  // Öğrencinin okuyabildiği ama değiştiremediği dosya: geminin bilgisayarı.
  const ORBIT = `# orbit.py — Geminin bilgisayarı ORBİT. Bu dosya salt okunur.
#
# Dikkatli bak: burada hiçbir yaratığın adı geçmiyor! Tavşan, ejder, kirpi... yok.
# ORBİT hangi yaratıkla konuştuğunu BİLMİYOR; sadece Yaratik'in metotlarını çağırıyor.
# Hangi kodun çalışacağına yaratığın kendi sınıfı karar veriyor.
# Bunun adı ÇOK BİÇİMLİLİK (polymorphism).


def bir_gun(y, gunluk):
    """Bir yaratığın gemideki bir günü. Her satır: saat, olay, cevap, enerji."""
    def yaz(saat, olay, cevap):
        gunluk.append((saat, olay, cevap, y.enerji))

    yaz("07:00", "Uyanma zili · ses_cikar()", y.ses_cikar())
    yaz("08:00", "Kahvaltı · besle(30)", y.besle(30))
    yaz("10:00", "Gösteri · marifet()", y.marifet())
    yaz("12:00", "Gösteri · marifet()", y.marifet())
    yaz("13:00", "Öğle yemeği · besle(15)", y.besle(15))
    yaz("15:00", "Tatbikat · tehlikede()", y.tehlikede())
    yaz("16:00", "Gösteri · marifet()", y.marifet())
    yaz("19:00", "Akşam yemeği · besle(20)", y.besle(20))
    yaz("21:00", "Rapor · durum()", y.durum())
    yaz("23:00", "Işıklar söndü · gece_olunca()", y.gece_olunca())
    return gunluk


def kogus_gecesi(kogus):
    return kogus.gece()


def meteor_alarmi(kogus):
    return kogus.alarm()
`;

  // Mühendis Tarık'ın koğuş komşuları. Öğrencinin Yaratik sınıfından türerler.
  const KOMSULAR = `# komsular.py — Mühendis Tarık'ın yazdığı koğuş komşuları. Salt okunur.
#
# Hepsi SENİN Yaratik sınıfından türüyor. Yaratik'i bozarsan onlar da bozulur!
# Bak: her biri yalnızca kendine özgü olan metotları yazmış, gerisini miras alıyor.


class Pufbalik(Yaratik):
    def __init__(self, ad):
        super().__init__(ad, "Akva-2")

    def ses_cikar(self):
        return "Blup blup!"

    def tehlikede(self):
        return self.ad + " diken diken şişti!"


class TasDev(Yaratik):
    def __init__(self, ad):
        super().__init__(ad, "Granit")
        self.__agirlik = 900

    @property
    def agirlik(self):
        return self.__agirlik

    def ses_cikar(self):
        return "Gumm."

    def gece_olunca(self):
        return super().gece_olunca() + " Horultusu gemiyi titretiyor."

    def tehlikede(self):
        return self.ad + " kımıldamıyor; " + str(self.agirlik) + " kiloluk taştan meteor korksun."


class Gecekusu(Yaratik):
    def __init__(self, ad):
        super().__init__(ad, "Noktürn")

    def ses_cikar(self):
        return "Huu-huu"

    def gece_olunca(self):
        self.enerji -= 5
        return self.ad + " gece nöbetinde, gözleri parlıyor."

    def tehlikede(self):
        if self.enerji < 30:
            return self.ad + " titreyerek tüneğine saklandı."
        return self.ad + " alarmı bütün gemiye duyuruyor!"


class Pamuk(Yaratik):
    def __init__(self, ad):
        super().__init__(ad, "Lanos")

    def ses_cikar(self):
        return "Meee?"
`;

  const HARNESS = String.raw`
# Galaktik Barınak — tarayıcıdaki Python motoru (Pyodide içinde çalışır).
import ast, json, io, traceback, contextlib, inspect, hashlib, copy, __future__

_MAXOUT = 20000
_ANNO = __future__.annotations.compiler_flag
_G = None
_KAYNAK = {}
_SP = {}
_RO = ('orbit.py', 'komsular.py')


class _Cap(io.StringIO):
    def write(self, s):
        if self.tell() > _MAXOUT:
            return len(s)
        return super().write(s)


class _Fail(Exception):
    pass


def _no_input(*a, **k):
    raise RuntimeError('input() bu editörde çalışmaz')


def _errinfo(e, dosya=None):
    d = {'type': type(e).__name__, 'msg': str(e), 'line': None, 'func': None, 'file': dosya}
    if isinstance(e, SyntaxError):
        d['msg'] = e.msg or str(e)
        d['line'] = e.lineno
        d['col'] = e.offset
        d['text'] = (e.text or '').rstrip()
        if e.filename in _KAYNAK:
            d['file'] = e.filename
    else:
        fr = [f for f in traceback.extract_tb(e.__traceback__) if f.filename in _KAYNAK]
        if fr:
            d['line'] = fr[-1].lineno
            d['func'] = fr[-1].name
            d['file'] = fr[-1].filename
    return d


def _yukle(files):
    """Dosyaları sırayla aynı isim uzayında çalıştırır."""
    global _G, _KAYNAK
    g = {'__name__': '__main__', 'input': _no_input}
    out = _Cap()
    errs = []
    derlendi = True
    _KAYNAK = {}
    for ad, src in files.items():
        src = src or ''
        _KAYNAK[ad] = src
        try:
            c = compile(src, ad, 'exec', flags=_ANNO, dont_inherit=True)
        except SyntaxError as e:
            errs.append(_errinfo(e, ad))
            if ad != 'deneme.py':
                derlendi = False
            continue
        try:
            with contextlib.redirect_stdout(out):
                exec(c, g)
        except SystemExit:
            errs.append({'type': 'SystemExit', 'msg': 'exit() çağrıldı', 'line': None, 'file': ad})
        except RecursionError:
            errs.append({'type': 'RecursionError', 'msg': 'maximum recursion depth exceeded', 'line': None, 'file': ad})
        except Exception as e:
            errs.append(_errinfo(e, ad))
    _G = g
    return out.getvalue(), errs, derlendi


# ---------------------------------------------------------------- AST analizi
def _vkind(v):
    if v is None:
        return ''
    if isinstance(v, ast.List) or (isinstance(v, ast.Call) and isinstance(v.func, ast.Name) and v.func.id == 'list'):
        return 'list'
    if isinstance(v, ast.Constant) and v.value is None:
        return 'none'
    if isinstance(v, ast.Call) and isinstance(v.func, ast.Name):
        return 'new:' + v.func.id
    if isinstance(v, ast.Name):
        return 'name:' + v.id
    return 'other'


def _trivial(body):
    for s in body:
        if isinstance(s, ast.Pass):
            continue
        if isinstance(s, ast.Expr) and isinstance(s.value, ast.Constant):
            continue
        return False
    return True


def _tip_kontrolu(dugum):
    """Tür sorgulayan satırı bulur: isinstance, type, hasattr, __class__ ya da metne göre if."""
    for n in ast.walk(dugum):
        if isinstance(n, ast.Call) and isinstance(n.func, ast.Name) and n.func.id in ('isinstance', 'type', 'hasattr'):
            return n.lineno
        if isinstance(n, ast.Attribute) and n.attr in ('__class__', '__name__'):
            return n.lineno
        if isinstance(n, ast.If) and isinstance(n.test, ast.Compare):
            for c in [n.test.left] + list(n.test.comparators):
                if isinstance(c, ast.Constant) and isinstance(c.value, str):
                    return n.lineno
    return None


def _super_var(dugum):
    for n in ast.walk(dugum):
        if isinstance(n, ast.Call) and isinstance(n.func, ast.Name) and n.func.id == 'super':
            return True
    return False


def _analiz_dosya(src, dosya, res):
    try:
        tree = ast.parse(src)
    except Exception:
        return
    for node in tree.body:
        if not isinstance(node, ast.ClassDef):
            continue
        c = {'file': dosya, 'line': node.lineno, 'end': getattr(node, 'end_lineno', node.lineno),
             'bases': [ast.unparse(b) for b in node.bases], 'methods': {}, 'attrs': {}, 'appends': {}, 'cvars': [],
             'hash': hashlib.md5(ast.dump(node).encode('utf-8')).hexdigest(),
             'tipkontrol': _tip_kontrolu(node)}
        for it in node.body:
            if isinstance(it, ast.Assign):
                for t in it.targets:
                    if isinstance(t, ast.Name):
                        c['cvars'].append(t.id)
                continue
            if not isinstance(it, (ast.FunctionDef, ast.AsyncFunctionDef)):
                continue
            args = [a.arg for a in it.args.args]
            decos = [ast.unparse(d) for d in it.decorator_list]
            hasself = bool(args) and args[0] == 'self'
            prop = 'property' in decos
            setter = any(d.endswith('.setter') for d in decos)
            if setter and it.name in c['methods']:
                c['methods'][it.name]['setter'] = True
                continue
            c['methods'][it.name] = {'line': it.lineno, 'params': args[1:] if hasself else args, 'self': hasself,
                                     'abstract': any(d.split('.')[-1] == 'abstractmethod' for d in decos),
                                     'prop': prop, 'setter': False,
                                     'trivial': _trivial(it.body), 'super': _super_var(it)}
            for sub in ast.walk(it):
                if isinstance(sub, ast.Assign):
                    targets, val = sub.targets, sub.value
                elif isinstance(sub, (ast.AnnAssign, ast.AugAssign)):
                    targets, val = [sub.target], sub.value
                elif isinstance(sub, ast.Call) and isinstance(sub.func, ast.Attribute) and sub.func.attr == 'append':
                    o = sub.func.value
                    if isinstance(o, ast.Attribute) and isinstance(o.value, ast.Name) and o.value.id == 'self' and sub.args and isinstance(sub.args[0], ast.Name):
                        c['appends'][o.attr] = sub.args[0].id
                    continue
                else:
                    continue
                for t in targets:
                    if isinstance(t, ast.Attribute) and isinstance(t.value, ast.Name) and t.value.id == 'self':
                        if t.attr not in c['attrs'] or it.name == '__init__':
                            c['attrs'][t.attr] = {'line': t.lineno, 'val': _vkind(val) if not isinstance(sub, ast.AugAssign) else 'aug'}
        res['classes'][node.name] = c


def _analiz(files):
    res = {'classes': {}}
    for ad, src in files.items():
        if ad not in ('orbit.py', 'deneme.py'):
            _analiz_dosya(src or '', ad, res)
    d = {'classes': {}}
    _analiz_dosya(files.get('deneme.py', '') or '', 'deneme.py', d)
    res['deneme_sinif'] = list(d['classes'].keys())
    return res


def _lint(files):
    errs = []
    for ad, src in files.items():
        try:
            ast.parse(src or '')
        except SyntaxError as e:
            e.filename = ad
            errs.append(_errinfo(e, ad))
    return {'errs': errs, 'analysis': _analiz(files)}


# ---------------------------------------------------------------- test yardımcıları
def _need(ad):
    c = _G.get(ad) if _G else None
    if not isinstance(c, type):
        raise _Fail("Kodda '%s' adında bir sınıf bulamadım." % ad)
    return c


def _chk(cond, msg):
    if not cond:
        raise _Fail(msg)


def _mk(cls, *a):
    try:
        with contextlib.redirect_stdout(io.StringIO()):
            return cls(*a)
    except TypeError as e:
        m = str(e)
        if '__init__() takes' in m and 'were given' in m:
            eb = m.split('.__init__')[0]
            if eb != cls.__name__:
                raise _Fail("%s, miras aldığı %s sınıfına yanlış sayıda değer gönderiyor. super().__init__(...) içine self yazılmaz; Python onu kendisi ekler." % (cls.__name__, eb))
        if '__init__() takes' in m or 'takes no arguments' in m or 'missing' in m:
            raise _Fail("%s, %d değerle üretilemiyor. __init__ parametrelerini görevde yazan sırayla yaz. (Python: %s)" % (cls.__name__, len(a), m))
        raise _Fail("%s üretilemedi → %s" % (cls.__name__, m))
    except AttributeError as e:
        raise _Fail("%s üretilirken hata → AttributeError: %s" % (cls.__name__, e))


def _dugum(sinif):
    for ad in _KAYNAK:
        if ad in _RO:
            continue
        try:
            for n in ast.parse(_KAYNAK.get(ad, '')).body:
                if isinstance(n, ast.ClassDef) and n.name == sinif:
                    return n
        except Exception:
            pass
    return None


def _metot_dugum(sinif, metot):
    d = _dugum(sinif)
    if d is None:
        return None
    for it in d.body:
        if isinstance(it, ast.FunctionDef) and it.name == metot:
            return it
    return None


def _kendi_yazmis(cls, metot):
    _chk(metot in vars(cls), "%s sınıfı %s() metodunu kendisi yazmalı (override)." % (cls.__name__, metot))


def _super_lazim(sinif, metot, ipucu):
    d = _metot_dugum(sinif, metot)
    _chk(d is not None and _super_var(d), ipucu)


def _en(o):
    try:
        return o.enerji
    except AttributeError as e:
        raise _Fail("enerji okunamadı → %s" % e)


def _set(o, v):
    try:
        o.enerji = v
    except AttributeError as e:
        raise _Fail("enerji'ye değer atanamadı (setter yok mu?) → %s" % e)


def _q(f, *a):
    with contextlib.redirect_stdout(io.StringIO()):
        return f(*a)


_TESTLER = {}


def _test(ad):
    def deco(f):
        _TESTLER[ad] = f
        return f
    return deco


# ---- ata sınıf
@_test('yaratik')
def _t_yaratik():
    Y = _need('Yaratik')
    y = _mk(Y, 'Bobo', 'Mars')
    _chk(getattr(y, 'ad', None) == 'Bobo', "Yaratik('Bobo', 'Mars') → ad özelliği 'Bobo' olmalı.")
    _chk(getattr(y, 'gezegen', None) == 'Mars', "Yaratik('Bobo', 'Mars') → gezegen özelliği 'Mars' olmalı.")
    _chk(hasattr(y, '_Yaratik__enerji'), "Enerji gizli (private) olmalı: __init__ içinde self.__enerji = 50 (iki alt çizgi).")
    _chk(getattr(y, '_Yaratik__enerji') == 50, "Her yaratık 50 enerjiyle doğar: self.__enerji = 50")
    _chk('enerji' not in vars(y) and '_enerji' not in vars(y), "Enerjinin herkese açık bir kopyası olmamalı; sadece self.__enerji.")
    d = _q(y.durum)
    _chk(isinstance(d, str), "durum() bir metin DÖNDÜRMELİ (print değil return), %r döndü." % (d,))
    _chk('Bobo' in d and 'Mars' in d and '50' in d, "durum() içinde ad, gezegen ve enerji geçmeli: 'Bobo (Mars) · enerji 50'. Şu an: %r" % (d,))


@_test('enerji')
def _t_enerji():
    Y = _need('Yaratik')
    p = vars(Y).get('enerji')
    _chk(isinstance(p, property), "Yaratik'te @property ile işaretlenmiş bir enerji metodu olmalı.")
    _chk(p.fset is not None, "enerji'nin bir de setter'ı olmalı: @enerji.setter")
    y = _mk(Y, 'Bobo', 'Mars')
    _chk(_en(y) == 50, "y.enerji yeni yaratıkta 50 olmalı, %r oldu." % (_en(y),))
    _set(y, 150)
    _chk(_en(y) == 100, "y.enerji = 150 → enerji 100'de kalmalı (üst sınır), %r oldu." % (_en(y),))
    _set(y, -20)
    _chk(_en(y) == 0, "y.enerji = -20 → enerji 0 olmalı (alt sınır), %r oldu." % (_en(y),))
    _set(y, 42)
    _chk(_en(y) == 42, "y.enerji = 42 → 42 olmalı, %r oldu." % (_en(y),))
    _chk(getattr(y, '_Yaratik__enerji', None) == 42, "Setter değeri gizli self.__enerji alanına yazmalı.")


@_test('davranis')
def _t_davranis():
    Y = _need('Yaratik')
    y = _mk(Y, 'Bobo', 'Mars')
    for m in ('besle', 'ses_cikar', 'gece_olunca', 'tehlikede', 'marifet'):
        _chk(m in vars(Y), "Yaratik'te %s() metodu yok." % m)
    r = _q(y.besle, 30)
    _chk(_en(y) == 80, "besle(30): enerji 50 → 80 olmalı, %r oldu." % (_en(y),))
    _chk(isinstance(r, str) and r.strip(), "besle() bir metin döndürmeli: ad + ' karnını doyurdu.'")
    _set(y, 95)
    _q(y.besle, 30)
    _chk(_en(y) == 100, "besle de sınır kuralına uymalı: 95 + 30 → 100. Enerjiyi property üzerinden değiştir: self.enerji += miktar")
    _chk(_q(y.ses_cikar) == '...', "Ata sınıfta ses_cikar() '...' döndürmeli (sesi alt sınıflar bilir).")
    _set(y, 10)
    g = _q(y.gece_olunca)
    _chk(_en(y) == 30, "gece_olunca() enerjiyi 20 artırmalı: 10 → 30, %r oldu." % (_en(y),))
    _chk(isinstance(g, str) and 'Bobo' in g and 'Zzz' in g, "gece_olunca() ad + ' uyuyor. Zzz' döndürmeli. Şu an: %r" % (g,))
    t = _q(y.tehlikede)
    _chk(isinstance(t, str) and 'Bobo' in t and 'saklan' in t.lower(), "tehlikede() ad + ' saklanıyor!' döndürmeli. Şu an: %r" % (t,))
    mf = _q(y.marifet)
    _chk(isinstance(mf, str) and mf.strip(), "marifet() bir metin döndürmeli: ad + ' bir marifet bilmiyor.'")


@_test('sayac')
def _t_sayac():
    Y = _need('Yaratik')
    _chk('sayac' in vars(Y), "Yaratik'in sayac adında bir SINIF değişkeni olmalı: class satırının hemen altına sayac = 0")
    n0 = Y.sayac
    a = _mk(Y, 'A', 'Mars')
    _chk('sayac' not in vars(a), "self.sayac += 1 yazınca nesnenin üstünde YENİ bir özellik oluşur, sınıfınki değişmez. Yaratik.sayac += 1 yaz.")
    _mk(Y, 'B', 'Mars')
    _chk(Y.sayac == n0 + 2, "İki yaratık üretilince Yaratik.sayac 2 artmalı (%r → %r oldu). __init__ içinde artırıyor musun?" % (n0, Y.sayac))


# ---- öğrencinin yaratığı
def _C():
    return _need(_SP['cls'])


def _yeni():
    return _mk(_C(), 'Deneme')


def _gizli():
    return '_%s__%s' % (_SP['cls'], _SP['oz'])


@_test('kayit')
def _t_kayit():
    Y = _need('Yaratik')
    C = _C()
    _chk(issubclass(C, Y), "%s, Yaratik'ten türemeli: class %s(Yaratik):" % (C.__name__, C.__name__))
    n0 = getattr(Y, 'sayac', 0)
    o = _yeni()
    _chk(getattr(o, 'ad', None) == 'Deneme', "%s('Deneme') → ad 'Deneme' olmalı. Adı super().__init__ ile ata sınıfa ver." % C.__name__)
    _chk(getattr(o, 'gezegen', None) == _SP['gezegen'], "%s'in gezegeni %r olmalı; gezegeni __init__ almaz, sen super().__init__(ad, %r) diye verirsin." % (C.__name__, _SP['gezegen'], _SP['gezegen']))
    _chk(_en(o) == 50, "Yeni %s 50 enerjiyle doğmalı." % C.__name__)
    if 'sayac' in vars(Y):
        _chk(Y.sayac == n0 + 1, "Yeni %s üretilince Yaratik.sayac artmalı: super().__init__ çağrılıyor mu?" % C.__name__)
    g = _gizli()
    _chk(hasattr(o, g), "%s gizli (private) olmalı: __init__ içinde self.__%s = %d" % (_SP['oz'], _SP['oz'], _SP['ozv']))
    _chk(getattr(o, g) == _SP['ozv'], "Kartına göre %s değeri %d olmalı, %r oldu." % (_SP['oz'], _SP['ozv'], getattr(o, g)))
    p = vars(C).get(_SP['oz'])
    _chk(isinstance(p, property), "%s dışarıdan okunabilmeli: @property ile %s() metodu yaz." % (_SP['oz'], _SP['oz']))
    _chk(getattr(o, _SP['oz']) == _SP['ozv'], "o.%s → %d döndürmeli." % (_SP['oz'], _SP['ozv']))
    _chk(p.fset is None, "%s salt okunur olmalı: kimse değiştiremez, o yüzden setter YAZMA." % _SP['oz'])
    B = _G.get('benim')
    _chk(B is not None, "gemi.py'de kendi yaratığını üret: benim = %s(\"bir isim\")" % C.__name__)
    _chk(isinstance(B, C), "benim değişkeni bir %s nesnesi olmalı: benim = %s(\"bir isim\")" % (C.__name__, C.__name__))


@_test('ses')
def _t_ses():
    C = _C()
    _kendi_yazmis(C, 'ses_cikar')
    r = _q(_yeni().ses_cikar)
    _chk(isinstance(r, str) and _SP['ses'] in r, "ses_cikar() kartındaki sesi döndürmeli: %r. Şu an: %r" % (_SP['ses'], r))


def _besle_beklenen(m):
    b = _SP['besle']
    if b['t'] == 'bonus':
        return m + b['n']
    if b['t'] == 'kat':
        return m * b['n']
    return min(m, b['n'])


@_test('besle')
def _t_besle():
    C = _C()
    _kendi_yazmis(C, 'besle')
    o = _yeni()
    _set(o, 0)
    r = _q(o.besle, 10)
    _chk(isinstance(r, str), "besle() de ata sınıftaki gibi bir metin döndürmeli: super().besle(...)'nin cevabını return et.")
    _chk(_en(o) == _besle_beklenen(10), "0 enerjiyle besle(10) → %d olmalı, %r oldu." % (_besle_beklenen(10), _en(o)))
    if _SP['besle']['t'] == 'sinir':
        _set(o, 0)
        _q(o.besle, 50)
        _chk(_en(o) == _SP['besle']['n'], "Midesi küçük: besle(50) sadece %d yemeli, %r oldu." % (_SP['besle']['n'], _en(o)))
    _super_lazim(_SP['cls'], 'besle', "Enerji hesabını yeniden yazma: hesaplayacağın mamayı super().besle(...) ile ata sınıfa ver. (Sınır kuralı orada.)")


@_test('gece')
def _t_gece():
    C = _C()
    _kendi_yazmis(C, 'gece_olunca')
    o = _yeni()
    _set(o, 50)
    r = _q(o.gece_olunca)
    G = _SP['gece']
    _chk(isinstance(r, str), "gece_olunca() bir metin döndürmeli, %r döndü." % (r,))
    if G['t'] == 'ek':
        _chk(_en(o) == 70, "Yaratığın uyuyor: ata sınıftaki gibi 20 enerji kazanmalı (50 → 70), %r oldu. super().gece_olunca() çağırdın mı?" % (_en(o),))
        _chk('Zzz' in r and G['ek'] in r, "Uyku metnine kartındaki ek eklenmeli: super().gece_olunca() + ' ' + %r. Şu an: %r" % (G['ek'], r))
        _super_lazim(_SP['cls'], 'gece_olunca', "Uyuma işini yeniden yazma: super().gece_olunca() çağır, sonuna ekle.")
    else:
        _chk('Zzz' not in r, "Senin yaratığın gece UYUMAZ! super().gece_olunca() çağırırsan uyur. Bu sefer ata sınıfın davranışını tamamen değiştir.")
        _chk(_en(o) == 45, "Gece nöbeti 5 enerji harcar: 50 → 45 olmalı, %r oldu." % (_en(o),))
        _chk(G['metin'] in r, "gece_olunca() kartındaki metni döndürmeli: %r. Şu an: %r" % (G['metin'], r))


@_test('tehlike')
def _t_tehlike():
    C = _C()
    _kendi_yazmis(C, 'tehlikede')
    X = _SP['tehlike']
    o = _yeni()
    _set(o, X['esik'] - 1)
    a = _q(o.tehlikede)
    _chk(isinstance(a, str) and X['az'] in a, "Enerji %d iken (%d'ten az) %r dönmeli. Şu an: %r" % (X['esik'] - 1, X['esik'], X['az'], a))
    _set(o, X['esik'])
    b = _q(o.tehlikede)
    _chk(isinstance(b, str) and X['cok'] in b, "Enerji tam %d iken (az değil) %r dönmeli. Şu an: %r" % (X['esik'], X['cok'], b))
    _set(o, 100)
    _chk(X['cok'] in (_q(o.tehlikede) or ''), "Enerji 100 iken %r dönmeli." % X['cok'])


@_test('marifet')
def _t_marifet():
    C = _C()
    _kendi_yazmis(C, 'marifet')
    o = _yeni()
    M = _SP['maliyet']
    _set(o, 100)
    r = _q(o.marifet)
    _chk(isinstance(r, str) and r.strip(), "marifet() gösteriyi anlatan bir metin döndürmeli, %r döndü." % (r,))
    _chk(_en(o) == 100 - M, "Gösteri %s × %d = %d enerji harcamalı: 100 → %d, %r oldu." % (_SP['oz'], _SP['carpan'], M, 100 - M, _en(o)))
    _set(o, M - 1)
    r2 = _q(o.marifet)
    _chk(_en(o) == M - 1, "Enerji %d iken (%d gerekiyor) gösteri yapılmamalı; enerji değişmemeli, %r oldu." % (M - 1, M, _en(o)))
    _chk(isinstance(r2, str) and r2.strip(), "Enerji yetmeyince de bir metin döndür (ör. 'Çok yorgunum...').")
    _set(o, M)
    _q(o.marifet)
    _chk(_en(o) == 0, "Enerji tam %d iken gösteri yapılabilmeli (en az %d ise yeter) ve enerji 0 olmalı, %r oldu." % (M, M, _en(o)))
    setattr(o, _gizli(), 1)
    _set(o, 100)
    _q(o.marifet)
    _chk(_en(o) == 100 - _SP['carpan'], "Maliyeti hazır sayı olarak yazma: gizli %s değerinden hesapla (%s × %d)." % (_SP['oz'], _SP['oz'], _SP['carpan']))


# ---- koğuş
class _SahteY:
    def __init__(self, ad):
        self.ad = ad

    def gece_olunca(self):
        return self.ad + '-gece'

    def tehlikede(self):
        return self.ad + '-alarm'

    def ses_cikar(self):
        return self.ad + '-ses'


@_test('kogus')
def _t_kogus():
    K = _need('Kogus')
    d = _dugum('Kogus')
    if d is not None:
        sat = _tip_kontrolu(d)
        _chk(sat is None, "Kaptan %d. satırı reddetti: Kogus türe bakmamalı (isinstance, type, __class__ ya da metinle if yok)." % (sat or 0))
    k = _mk(K)
    _chk(getattr(k, 'yaratiklar', None) == [], "Yeni koğuşun yaratiklar listesi boş başlamalı: self.yaratiklar = []")
    a, b = _SahteY('A'), _SahteY('B')
    _q(k.ekle, a)
    _q(k.ekle, b)
    _chk(k.yaratiklar == [a, b], "ekle(y) yaratığı yaratiklar listesinin sonuna eklemeli.")
    try:
        n = len(k)
    except TypeError:
        raise _Fail("len(kogus) çalışmıyor: __len__ yaz.")
    _chk(n == 2, "len(kogus) yaratık sayısını vermeli: 2, %r oldu." % (n,))
    g = _q(k.gece)
    _chk(g == ['A-gece', 'B-gece'], "gece() her yaratığın gece_olunca() cevabını SIRAYLA bir listede döndürmeli. Şu an: %r" % (g,))
    al = _q(k.alarm)
    _chk(al == ['A-alarm', 'B-alarm'], "alarm() her yaratığın tehlikede() cevabını sırayla bir listede döndürmeli. Şu an: %r" % (al,))


# ---- değişiklik talepleri
@_test('rapor')
def _t_rapor():
    Y = _need('Yaratik')
    C = _C()
    _chk('rapor_ver' in vars(Y), "rapor_ver() Yaratik'te yazılmalı; böylece BÜTÜN yaratıklar onu miras alır.")
    _chk('rapor_ver' not in vars(C), "%s'e rapor_ver() yazma; ata sınıftakini miras alsın." % C.__name__)
    o = _yeni()
    r = _q(o.rapor_ver)
    _chk(isinstance(r, str), "rapor_ver() bir metin döndürmeli.")
    _chk('Deneme' in r and _SP['ses'] in r and '50' in r, "rapor_ver() içinde ad, yaratığın KENDİ sesi (%r) ve enerji geçmeli. Sesi self.ses_cikar() ile öğren. Şu an: %r" % (_SP['ses'], r))
    P = _G.get('Pufbalik')
    if isinstance(P, type):
        pr = _q(_mk(P, 'Pofi').rapor_ver)
        _chk('Blup' in pr, "Pufbalik'in raporunda kendi sesi (Blup blup!) olmalı: rapor_ver içinde sabit ses değil self.ses_cikar() kullan.")


@_test('efe1')
def _t_efe1():
    F = _need('Firfir')
    f = _mk(F, 'Fırfır')
    _chk(getattr(f, 'ad', None) == 'Fırfır', "Firfir('Fırfır') → ad özelliği yok! Fırfır'ın __init__'i ata sınıfı kurmayı unutmuş.")
    _chk(getattr(f, 'gezegen', None) == 'Girdap', "Fırfır'ın gezegeni 'Girdap' olmalı: super().__init__(ad, \"Girdap\")")
    _chk(_en(f) == 50, "Fırfır da 50 enerjiyle doğmalı.")
    _chk(getattr(f, 'donme_hizi', None) == 3, "Fırfır'ın kendi donme_hizi özelliği (3) kaybolmamalı.")


@_test('efe2')
def _t_efe2():
    U = _need('Uykusuz')
    u = _mk(U, 'Uyku', 'Efe-2')
    _set(u, 50)
    r = _q(u.gece_olunca)
    _chk(isinstance(r, str) and 'nöbet' in r, "Uykusuz gece uyumamalı, nöbet tutmalı. Ama hâlâ ata sınıfınki çalışıyor: %r. Efe'nin metodunun adı ata sınıftakiyle birebir aynı mı?" % (r,))
    _chk(_en(u) == 50, "Uykusuz'un gece nöbeti enerjisini değiştirmemeli (50 kalmalı), %r oldu." % (_en(u),))


@_test('efe3')
def _t_efe3():
    Y = _need('Yaratik')
    H = _need('Hileci')
    ref = _mk(Y, 'r', 'r')
    _set(ref, 50)
    _q(ref.besle, 100)
    h = _mk(H, 'Hilo', 'Efe-3')
    _set(h, 50)
    _q(h.besle, 10)
    _chk(_en(h) == _en(ref), "Hileci kuralı deliyor: besle(10) sonrası enerji %r. Ata sınıfın kuralıyla %r olmalıydı." % (_en(h), _en(ref)))
    d = _metot_dugum('Hileci', 'besle')
    if d is not None:
        s = ast.unparse(d)
        _chk('_Yaratik__enerji' not in s and '__enerji' not in s, "Hileci gizli alana kılık değiştirerek (self._Yaratik__enerji) erişmemeli. 10 katı mamayı super().besle(...) ile ver.")
        _chk(_super_var(d), "Hileci'nin besle'si mamayı super().besle(...) ile ata sınıfa vermeli.")


@_test('kural')
def _t_kural():
    Y = _need('Yaratik')
    y = _mk(Y, 'A', 'Mars')
    _set(y, 0)
    _q(y.besle, 100)
    _chk(_en(y) == 40, "Yeni kural: bir öğünde en fazla 40 enerji. besle(100) → 40 olmalı, %r oldu." % (_en(y),))
    _set(y, 0)
    _q(y.besle, 25)
    _chk(_en(y) == 25, "40'tan az mama aynen yenmeli: besle(25) → 25, %r oldu." % (_en(y),))
    o = _yeni()
    _set(o, 0)
    _q(o.besle, 50)
    bek = min(_besle_beklenen(50), 40)
    _chk(_en(o) == bek, "Senin yaratığın da kurala uymalı: besle(50) → %d olmalı, %r oldu. Kuralı yalnızca Yaratik'e yaz; yaratığın super() ile onu kullanıyor." % (bek, _en(o)))


def _testler():
    res = {}
    for k, f in _TESTLER.items():
        try:
            with contextlib.redirect_stdout(io.StringIO()):
                f()
            res[k] = [True, '']
        except _Fail as e:
            res[k] = [False, str(e)]
        except RecursionError:
            res[k] = [False, 'Sonsuz özyineleme: bir metot kendini çağırıp duruyor. (Setter içinde self.enerji = ... mı yazdın? Orada self.__enerji kullanılır. Ya da ata sınıfın metodunu mu çağıracaktın?)']
        except Exception as e:
            i = _errinfo(e)
            res[k] = [False, 'Çalışırken hata → %s: %s' % (type(e).__name__, e) + (' (%s, %s. satır)' % (i.get('file'), i.get('line')) if i.get('line') else '')]
    return res


# ---------------------------------------------------------------- canlı: gün, koğuş
def _kisa(x, n=140):
    s = x if isinstance(x, str) else repr(x)
    return s if len(s) <= n else s[:n] + '…'


def _num(v):
    try:
        return round(float(v), 1)
    except Exception:
        return None


def _benim():
    B = _G.get('benim') if _G else None
    if B is None:
        return None
    d = {'ad': _kisa(getattr(B, 'ad', '?'), 30), 'cls': type(B).__name__}
    try:
        d['enerji'] = _num(B.enerji)
    except Exception:
        d['enerji'] = None
    try:
        d['durum'] = _kisa(_q(B.durum), 80)
    except Exception:
        pass
    kart = {}
    for k, m in (('ses', 'ses_cikar'), ('tehlike', 'tehlikede'), ('marifet', 'marifet'), ('gece', 'gece_olunca')):
        try:
            o = copy.copy(B)
            v = _q(getattr(o, m))
            if isinstance(v, str):
                kart[k] = v[:80]
        except Exception:
            pass
    d['kart'] = kart
    return d


_GUN = ['Uyanma zili · ses_cikar()', 'Kahvaltı · besle(30)', 'Gösteri · marifet()', 'Gösteri · marifet()', 'Öğle yemeği · besle(15)',
        'Tatbikat · tehlikede()', 'Gösteri · marifet()', 'Akşam yemeği · besle(20)', 'Rapor · durum()', 'Işıklar söndü · gece_olunca()']


def _gun():
    B = _G.get('benim')
    f = _G.get('bir_gun')
    if B is None or not callable(f):
        return None
    log = []
    err = None
    buf = _Cap()
    try:
        with contextlib.redirect_stdout(buf):
            f(B, log)
    except RecursionError:
        err = {'type': 'RecursionError', 'msg': 'maximum recursion depth exceeded', 'line': None, 'file': None}
    except Exception as e:
        err = _errinfo(e)
    ev = [{'saat': a, 'olay': b, 'cevap': _kisa(c), 'tip': type(c).__name__, 'enerji': _num(d)} for a, b, c, d in log]
    r = {'olaylar': ev, 'err': err}
    if err and len(ev) < len(_GUN):
        r['nerede'] = _GUN[len(ev)]
    return r


_UYE = [('Pufbalik', ('Pofi',)), ('TasDev', ('Kaya',)), ('Gecekusu', ('Nina',)), ('Pamuk', ('Pamuk',)),
        ('Firfir', ('Fırfır',)), ('Uykusuz', ('Uyku', 'Efe-2')), ('Hileci', ('Hilo', 'Efe-3'))]


def _kogus():
    K = _G.get('Kogus')
    B = _G.get('benim')
    if not isinstance(K, type) or B is None or not callable(_G.get('kogus_gecesi')):
        return None
    uyeler = [B]
    for cls, a in _UYE:
        C = _G.get(cls)
        if isinstance(C, type):
            try:
                uyeler.append(_q(C, *a))
            except Exception:
                pass
    r = {'uyeler': [{'ad': _kisa(getattr(u, 'ad', type(u).__name__), 30), 'cls': type(u).__name__, 'ben': u is B} for u in uyeler]}
    try:
        k = _q(K)
        for u in uyeler:
            _q(k.ekle, u)
    except Exception as e:
        r['err'] = _errinfo(e)
        return r
    for ad, fn in (('gece', 'kogus_gecesi'), ('alarm', 'meteor_alarmi')):
        try:
            v = _q(_G[fn], k)
            r[ad] = [_kisa(x, 110) for x in v] if isinstance(v, list) else None
            if not isinstance(v, list):
                r[ad + '_err'] = {'type': 'TypeError', 'msg': '%s() bir liste döndürmeli, %s döndürdü' % (ad, type(v).__name__), 'line': None, 'file': 'kogus.py'}
        except RecursionError:
            r[ad + '_err'] = {'type': 'RecursionError', 'msg': 'maximum recursion depth exceeded', 'line': None, 'file': None}
        except Exception as e:
            r[ad + '_err'] = _errinfo(e)
    return r


# ---------------------------------------------------------------- dağıtıcı
def _eval(files, expr):
    if _G is None or _KAYNAK != files:
        _yukle(files)
    out = _Cap()
    val = None
    err = None
    try:
        try:
            c = compile(expr, '<konsol>', 'eval', flags=_ANNO, dont_inherit=True)
            kip = 'eval'
        except SyntaxError:
            c = compile(expr, '<konsol>', 'exec', flags=_ANNO, dont_inherit=True)
            kip = 'exec'
        with contextlib.redirect_stdout(out):
            r = eval(c, _G) if kip == 'eval' else exec(c, _G)
        if kip == 'eval' and r is not None:
            val = repr(r)
    except RecursionError:
        err = {'type': 'RecursionError', 'msg': 'maximum recursion depth exceeded', 'line': None, 'file': None}
    except Exception as e:
        err = _errinfo(e)
    return {'out': out.getvalue(), 'val': val, 'err': err}


def _dispatch(req):
    global _SP
    r = json.loads(req)
    cmd = r.get('cmd')
    files = r.get('files') or {}
    _SP = r.get('spec') or _SP
    try:
        if cmd == 'lint':
            return json.dumps(_lint(files))
        if cmd == 'eval':
            return json.dumps(_eval(files, r['expr']), default=str)
        if cmd == 'deploy':
            out, errs, derlendi = _yukle(files)
            res = {'out': out, 'errs': errs, 'derlendi': derlendi, 'analysis': _analiz(files), 'tests': {}, 'benim': None, 'gun': None, 'kogus': None}
            if derlendi:
                res['tests'] = _testler()
                res['benim'] = _benim()
                res['gun'] = _gun()
                res['kogus'] = _kogus()
            return json.dumps(res, default=str)
        return json.dumps({'fail': 'bilinmeyen komut'})
    except RecursionError:
        return json.dumps({'fail': 'Sonsuz özyineleme: bir metot kendini çağırıp duruyor.'})
    except Exception as e:
        return json.dumps({'fail': 'Beklenmeyen hata → %s: %s' % (type(e).__name__, e), 'err': _errinfo(e)}, default=str)
`;

  let worker = null, ready = null, seq = 0, status = 'idle';
  const pending = new Map(), subs = [];

  function setStatus(s) { status = s; subs.forEach(f => { try { f(s); } catch (_) { /* yok */ } }); }
  function onStatus(f) { subs.push(f); f(status); }

  function kill(reason) {
    if (worker) worker.terminate();
    worker = null; ready = null;
    pending.forEach(p => { clearTimeout(p.t); p.reject(reason || { fatal: 'Python durduruldu.' }); });
    pending.clear();
  }

  function post(msg, ms) {
    return new Promise((resolve, reject) => {
      const id = ++seq;
      const t = setTimeout(() => {
        pending.delete(id);
        kill({ timeout: true });
        setStatus('idle');
        reject({ timeout: true });
      }, ms);
      pending.set(id, { resolve, reject, t });
      worker.postMessage(Object.assign({ id }, msg));
    });
  }

  function boot() {
    if (ready) return ready;
    setStatus('loading');
    try {
      worker = new Worker(URL.createObjectURL(new Blob([WORKER], { type: 'text/javascript' })));
    } catch (e) {
      setStatus('error');
      return Promise.reject({ fatal: 'Tarayıcı Python motorunu başlatamadı (Web Worker yok).' });
    }
    worker.onmessage = e => {
      const m = e.data, p = pending.get(m.id);
      if (!p) return;
      pending.delete(m.id); clearTimeout(p.t);
      if (!m.ok) p.reject({ fatal: m.error });
      else p.resolve(m.data ? JSON.parse(m.data) : true);
    };
    worker.onerror = () => { kill({ fatal: 'Python motoru yüklenemedi. İnternet bağlantını kontrol et.' }); setStatus('error'); };
    ready = post({ cmd: 'init', base: BASE, harness: HARNESS }, 120000)
      .then(() => { setStatus('ready'); })
      .catch(e => { kill(); setStatus('error'); throw e.timeout ? { fatal: 'Python motoru çok yavaş yüklendi. Sayfayı yenileyip tekrar dene.' } : e; });
    return ready;
  }

  async function req(cmd, data, ms) {
    await boot();
    setStatus('busy');
    try { return await post(Object.assign({ cmd }, data), ms || RUN_MS); }
    finally { if (worker) setStatus('ready'); }
  }

  /* ---------------- Türkçe hata açıklamaları ---------------- */
  function explain(err, ctx) {
    const t = err.type || '', m = err.msg || '';
    const R = (title, tip) => ({ title, tip });
    let x;
    if (t === 'AttributeError' && (x = /'(\w+)' object has no attribute '_(\w+?)__(\w+)'/.exec(m)) && x[1] !== 'Yaratik' && x[2] !== 'Yaratik') {
      return R(`${x[1]}, ata sınıfın gizli alanına erişemez`, `Çift alt çizgili alanlar (self.__${x[3]}) yalnızca kendi sınıfının içinde görünür; Python adını _${x[2]}__${x[3]} diye değiştirir. Alt sınıftan enerjiye property ile ulaş: self.enerji`);
    }
    if (t === 'AttributeError' && /can't set attribute|has no setter|object has no setter/.test(m)) {
      return R('Salt okunur bir özelliğe değer atandı', 'Bu property\'nin setter\'ı yok, yani dışarıdan değiştirilemez. Değeri değiştirmek gerekiyorsa sınıfın içinde gizli alanı (self.__...) kullan.');
    }
    if (t === 'TypeError' && /'(int|float)' object is not callable/.test(m)) {
      return R('Property, metot gibi çağrıldı', 'enerji bir property: parantez yazılmaz. y.enerji() değil, y.enerji');
    }
    if (t === 'TypeError' && /unsupported operand type\(s\) for .*'NoneType'/.test(m)) {
      return R('Bir metot sonuç döndürmemiş (None)', 'Toplamaya çalışılan değerlerden biri None. Bir metotta return unutulmuş olabilir: print ekrana yazar, return sonucu geri verir.');
    }
    if (t === 'TypeError' && /can only concatenate str \(not "NoneType"\)/.test(m)) {
      return R('Metne None eklenmeye çalışıldı', 'super().gece_olunca() gibi bir çağrı None döndürmüş olabilir: ata sınıftaki metotta return unutulmuş mu?');
    }
    if (t === 'AttributeError') {
      x = /'(\w+)' object has no attribute '(ad|gezegen|_Yaratik__enerji|enerji|yaratiklar)'/.exec(m);
      if (x) return R(`${x[1]} nesnesinde '${x[2]}' yok`, `${x[1]} kendi __init__'ini yazmış ama ata sınıfın __init__ metodunu (super().__init__) çağırmamış olabilir. Alt sınıf __init__ yazınca üst sınıfınki kendiliğinden çalışmaz.`);
    }
    if (t === 'RecursionError') {
      return R('Metot kendini çağırıp duruyor', 'Setter içinde self.enerji = ... yazarsan setter yine kendini çağırır; orada self.__enerji kullanılır. Override ettiğin metodun içinden aynı metodu çağırıyorsan da kendine dönersin: ata sınıfınkini super() ile çağır.');
    }
    if (t === 'TypeError' && /__init__\(\) takes \d+ positional arguments? but \d+ were given/.test(m)) {
      return R('__init__ yanlış sayıda değer aldı', 'super().__init__(...) içine self yazılmaz; Python onu kendisi ekler. Değilse nesneyi üretirken verdiğin değerlerin sayısı __init__ parametreleriyle tutmuyor.');
    }
    if (t === 'TypeError' && /missing \d+ required positional argument/.test(m)) {
      return R('Eksik değer', 'Bir metot ya da sınıf beklediğinden az değerle çağrıldı. Parametre listesini görevde yazan sırayla kontrol et.');
    }
    if (window.H5Py && window.H5Py.explain) return window.H5Py.explain(err, ctx || {});
    return R(t || 'Hata', 'Hata mesajını oku; satır numarası nereye bakacağını söyler.');
  }

  return {
    ORBIT, KOMSULAR, boot, onStatus, status: () => status, explain,
    lint: files => req('lint', { files }, 5000),
    deploy: (files, spec) => req('deploy', { files, spec }),
    evaluate: (files, expr, spec) => req('eval', { files, expr, spec })
  };
})();
