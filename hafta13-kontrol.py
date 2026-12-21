"""Öğrenci Python'unu çalıştıran sınırlı Tkinter önizlemesi ve ders kontrolleri.

Bu modül gerçek bir Tk uygulaması değildir. Desteklenen widget/Canvas/after
işlemlerini tarayıcıya taşır; indirilen kaynaklar standart Tkinter'ı kullanır.
"""
import ast
import json
import sys
import types
import traceback
from contextlib import contextmanager

_serial = 0
_preview = None


class _Widget:
    def __init__(self, master=None, **options):
        global _serial
        _serial += 1
        self.id = "w" + str(_serial)
        self.master = master
        self.children = []
        self.options = dict(options)
        self.layout = {}
        self.value = ""
        self.items = []
        if master is not None:
            master.children.append(self)

    def config(self, **options):
        self.options.update(options)

    configure = config

    def cget(self, key):
        return self.options.get(key, "")

    def __getitem__(self, key):
        return self.cget(key)

    def __setitem__(self, key, value):
        self.config(**{key: value})

    def pack(self, **options):
        self.layout = {"manager": "pack", **options}

    def grid(self, **options):
        self.layout = {"manager": "grid", **options}

    def place(self, **options):
        raise NotImplementedError("Bu derste pack veya grid kullan. place önizlemede desteklenmiyor.")

    def root(self):
        current = self
        while current.master is not None:
            current = current.master
        return current

    def after(self, ms, callback):
        return self.root().after(ms, callback)

    def after_cancel(self, ident):
        return self.root().after_cancel(ident)

    def winfo_children(self):
        return self.children[:]

    def destroy(self):
        if self.master:
            self.master.children.remove(self)


class _Tk(_Widget):
    def __init__(self):
        super().__init__()
        self.clock = 0
        self.pending = {}
        self.title_text = "Python pencerem"
        self.closed = False

    def title(self, value=None):
        if value is not None:
            self.title_text = str(value)
        return self.title_text

    def geometry(self, value):
        self.options["geometry"] = value

    def resizable(self, *args):
        pass

    def minsize(self, *args):
        pass

    def protocol(self, name, callback):
        self.options[name] = callback

    def mainloop(self):
        pass

    def after(self, ms, callback):
        if not callable(callback):
            raise TypeError("after bir callback bekliyor. Fonksiyonu parantezsiz ver.")
        global _serial
        _serial += 1
        ident = "after" + str(_serial)
        self.pending[ident] = (self.clock + max(0, int(ms)), callback)
        return ident

    def after_cancel(self, ident):
        self.pending.pop(ident, None)

    def advance(self, ms):
        target = self.clock + int(ms)
        iterations = 0
        while self.pending and not self.closed:
            ident = min(self.pending, key=lambda k: self.pending[k][0])
            due, callback = self.pending[ident]
            if due > target:
                break
            self.pending.pop(ident)
            self.clock = due
            callback()
            iterations += 1
            if iterations > 5000:
                raise RuntimeError("Çok fazla zamanlayıcı olayı. after süresini ve tekrar planlamayı kontrol et.")
        self.clock = target

    def destroy(self):
        self.closed = True
        self.pending.clear()


class _Label(_Widget):
    pass


class _Frame(_Widget):
    pass


class _Entry(_Widget):
    def get(self):
        return self.value

    def insert(self, index, value):
        index = len(self.value) if str(index) == "end" else int(index)
        self.value = self.value[:index] + str(value) + self.value[index:]

    def delete(self, first, last=None):
        if last == "end":
            self.value = self.value[:int(first)]
        else:
            start = int(first)
            end = start + 1 if last is None else int(last)
            self.value = self.value[:start] + self.value[end:]


class _Button(_Widget):
    def invoke(self):
        callback = self.options.get("command")
        if callable(callback) and self.options.get("state") != "disabled":
            return callback()


class _Canvas(_Widget):
    def _add(self, kind, coords, options):
        self.items.append({"kind": kind, "coords": list(coords), "options": options})
        return len(self.items)

    def delete(self, target):
        if target != "all":
            raise NotImplementedError("Çizim yardımcısında delete('all') kullanılıyor.")
        self.items.clear()

    def create_oval(self, *coords, **options):
        return self._add("oval", coords, options)

    def create_rectangle(self, *coords, **options):
        return self._add("rectangle", coords, options)

    def create_line(self, *coords, **options):
        return self._add("line", coords, options)

    def create_polygon(self, *coords, **options):
        return self._add("polygon", coords, options)

    def create_text(self, *coords, **options):
        return self._add("text", coords, options)


@contextmanager
def _environment(helper):
    names = ("tkinter", "bahce_cizim")
    previous = {name: sys.modules.get(name) for name in names}
    tk = types.ModuleType("tkinter")
    for name, cls in {"Tk": _Tk, "Label": _Label, "Frame": _Frame, "Entry": _Entry,
                      "Button": _Button, "Canvas": _Canvas}.items():
        setattr(tk, name, cls)
    tk.END = "end"
    tk.NORMAL = "normal"
    tk.DISABLED = "disabled"
    sys.modules["tkinter"] = tk
    drawing = types.ModuleType("bahce_cizim")
    exec(compile(helper, "bahce_cizim.py", "exec"), drawing.__dict__)
    sys.modules["bahce_cizim"] = drawing
    try:
        yield
    finally:
        for name, value in previous.items():
            if value is None:
                sys.modules.pop(name, None)
            else:
                sys.modules[name] = value


def _walk(widget):
    yield widget
    for child in widget.children:
        yield from _walk(child)


def _snapshot(root):
    def node(w):
        options = {k: v for k, v in w.options.items() if isinstance(v, (str, int, float, bool, list, tuple))}
        return {"id": w.id, "kind": type(w).__name__.lstrip("_"), "options": options,
                "layout": w.layout, "value": w.value, "items": w.items[:200],
                "children": [node(c) for c in w.children]}
    return {"title": root.title_text, "closed": root.closed, "pending": len(root.pending), "tree": node(root)}


def _lab(source, helper):
    ns = {"__name__": "__ogrenci__"}
    with _environment(helper):
        exec(compile(source, "laboratuvar.py", "exec"), ns)
    roots = [v for v in ns.values() if isinstance(v, _Tk)]
    if not roots:
        raise ValueError("tk.Tk() ile bir pencere oluşturmalısın.")
    return roots[0]


def _build(files, helper, minutes=25):
    classes = {}
    with _environment(helper):
        for name in ("model.py", "view.py", "controller.py"):
            ns = {"__name__": "__ogrenci__"}
            exec(compile(files[name], name, "exec"), ns)
            for key in ("OdakModeli", "BahceGorunumu", "BahceDenetleyici"):
                if key in ns:
                    classes[key] = ns[key]
        root = _Tk()
        model = classes["OdakModeli"](minutes)
        view = classes["BahceGorunumu"](root)
        controller = classes["BahceDenetleyici"](model, view)
    return root, model, view, controller


def _uml(files):
    result = []
    for name, role, x, y in [("model.py", "Model", 0, 0), ("view.py", "View", 650, 0), ("controller.py", "Controller", 325, 470)]:
        for node in ast.parse(files[name]).body:
            if not isinstance(node, ast.ClassDef):
                continue
            attrs = []
            for item in ast.walk(node):
                if isinstance(item, ast.Attribute) and isinstance(item.value, ast.Name) and item.value.id == "self" and isinstance(item.ctx, ast.Store) and item.attr not in attrs:
                    attrs.append(item.attr)
            methods = []
            for method in node.body:
                if isinstance(method, ast.FunctionDef):
                    args = ast.unparse(method.args)
                    args = "" if args == "self" else args.removeprefix("self, ")
                    methods.append({"text": "+ " + method.name + "(" + args + ")"})
            result.append({"id": node.name, "name": node.name, "stereo": role, "x": x, "y": y,
                           "attrs": [{"text": "+ " + a} for a in attrs], "meths": methods})
    return {"classes": result, "rels": [
        {"a": "BahceDenetleyici", "b": "OdakModeli", "type": "assoc", "role": "model"},
        {"a": "BahceDenetleyici", "b": "BahceGorunumu", "type": "assoc", "role": "view"}]}


def _check(data):
    global _preview
    checks = []
    selected = int(data.get("step", 0))
    labs, files, helper = data["labs"], data["files"], data["helper"]

    def equal(actual, expected):
        if actual != expected:
            raise AssertionError(f"Beklenen: {expected!r} · Gelen: {actual!r}")

    def case(stage, label, fn):
        try:
            fn()
            checks.append({"stage": stage, "label": label, "ok": True})
        except Exception as exc:
            checks.append({"stage": stage, "label": label, "ok": False, "detail": type(exc).__name__ + ": " + str(exc)})

    def lab_check(index):
        root = _lab(labs[index], helper)
        widgets = list(_walk(root))
        labels = [w for w in widgets if isinstance(w, _Label)]
        buttons = [w for w in widgets if isinstance(w, _Button)]
        if index == 0:
            if not any(w.cget("text") == "Odak Bahçem" for w in labels):
                raise AssertionError("Label nesnesindeki text değerini Odak Bahçem yap. Görünen yazılar: " + repr([w.cget("text") for w in labels]))
        elif index == 1:
            equal(any(w.cget("text") == "Bir yaprak büyüdü!" for w in labels), False)
            if not buttons or not callable(buttons[0].cget("command")):
                raise AssertionError("Düğmeye command=sula ile bir fonksiyon bağla.")
            buttons[0].invoke()
            equal(any(w.cget("text") == "Bir yaprak büyüdü!" for w in labels), True)
        else:
            entries = [w for w in widgets if isinstance(w, _Entry)]
            if not entries or not buttons:
                raise AssertionError("Entry ve Button nesnelerini koru.")
            for text in ("Fıstık", "Misket"):
                entries[0].delete(0, "end")
                entries[0].insert(0, text)
                buttons[0].invoke()
                equal(any(w.cget("text") == text for w in labels), True)

    for i in range(min(3, selected + 1)):
        case("lab" + str(i), ["Etiketin yazısı Python kodundan geliyor", "Tıklama callback'i çağırıyor; işlem önceden çalışmıyor", "Girişteki farklı adlar düğmeyle okunabiliyor"][i], lambda i=i: lab_check(i))

    if selected >= 3:
        def model_class():
            ns = {"__name__": "__ogrenci__"}
            exec(compile(files["model.py"], "model.py", "exec"), ns)
            return ns["OdakModeli"]

        def initial():
            m = model_class()(2)
            equal((m.toplam_saniye, m.kalan_saniye, m.calisiyor, m.tamamlanan), (120, 120, False, 0))

        def invalid():
            cls = model_class()
            for minutes in (0, -1, 1.5, "2", True):
                try:
                    cls(minutes)
                except ValueError:
                    continue
                raise AssertionError("Geçersiz dakika için ValueError bekleniyor: " + repr(minutes))

        def flow():
            m = model_class()(1)
            m.bir_saniye()
            equal(m.kalan_saniye, 60)
            m.baslat()
            m.bir_saniye()
            m.baslat()
            equal(m.kalan_saniye, 59)
            m.duraklat()
            m.bir_saniye()
            equal((m.kalan_saniye, m.calisiyor), (59, False))
            m.sifirla()
            equal((m.kalan_saniye, m.calisiyor), (60, False))

        def completion():
            m = model_class()(1)
            m.baslat()
            for _ in range(65):
                m.bir_saniye()
            equal((m.kalan_saniye, m.calisiyor, m.tamamlanan), (0, False, 1))
            m.sifirla()
            equal(m.tamamlanan, 1)
            m.baslat()
            for _ in range(60):
                m.bir_saniye()
            m.baslat()
            equal((m.kalan_saniye, m.calisiyor, m.tamamlanan), (60, True, 2))

        def model_separate():
            tree = ast.parse(files["model.py"])
            for node in ast.walk(tree):
                if isinstance(node, (ast.Import, ast.ImportFrom)):
                    names = [a.name for a in node.names] + [getattr(node, "module", "") or ""]
                    if any("tkinter" in n for n in names):
                        raise AssertionError("Model'in Tkinter'a bağımlılığı olmamalı.")

        for label, fn in [("Başlangıç durumu ve dakika parametresi", initial), ("Geçersiz süreler reddediliyor", invalid), ("Başlat, duraklat ve sıfırla durumu koruyor", flow), ("Tamamlama bir kez sayılıyor; yeniden başlatılabiliyor", completion), ("Model, Tkinter'dan bağımsız", model_separate)]:
            case("app0", label, fn)

    if selected >= 4:
        def view_time():
            root, m, v, c = _build(files, helper, 2)
            m.kalan_saniye = 65
            v.guncelle(m)
            equal(v.sure_etiketi.cget("text"), "01:05")
            equal(m.kalan_saniye, 65)

        def view_states():
            root, m, v, c = _build(files, helper, 1)
            for remaining, active, expected in [(60, False, "Hazır"), (59, True, "Odaklanıyorum"), (59, False, "Duraklatıldı"), (0, False, "Mola zamanı")]:
                m.kalan_saniye, m.calisiyor = remaining, active
                v.guncelle(m)
                equal(v.durum_etiketi.cget("text"), expected)

        def view_growth():
            root, m, v, c = _build(files, helper, 1)
            for remaining, phase in [(60, 0), (45, 1), (30, 2), (15, 3), (0, 4)]:
                m.kalan_saniye = remaining
                v.guncelle(m)
                equal(v.tuval._bahce_asamasi, phase)
            equal(len(v.tuval.items) > 10, True)

        def view_sessions():
            root, m, v, c = _build(files, helper)
            m.tamamlanan = 3
            v.guncelle(m)
            equal(v.oturum_etiketi.cget("text"), "Tamamlanan oturum: 3")

        for label, fn in [("Süre iki basamaklı dakika ve saniye olarak gösteriliyor", view_time), ("Durum mesajları Model'i izliyor", view_states), ("Bitki beş büyüme aşamasını gösteriyor", view_growth), ("Tamamlanan oturum etiketi güncelleniyor", view_sessions)]:
            case("app1", label, fn)

    if selected >= 5:
        def start():
            root, m, v, c = _build(files, helper, 1)
            equal(m.calisiyor, False)
            v.baslat_dugmesi.invoke()
            equal(m.calisiyor, True)
            equal(v.durum_etiketi.cget("text"), "Odaklanıyorum")
            equal(len(root.pending), 1)

        def pause():
            root, m, v, c = _build(files, helper, 1)
            v.baslat_dugmesi.invoke()
            v.duraklat_dugmesi.invoke()
            root.advance(5000)
            equal((m.calisiyor, m.kalan_saniye, len(root.pending)), (False, 60, 0))

        def reset():
            root, m, v, c = _build(files, helper, 1)
            m.kalan_saniye = 12
            m.tamamlanan = 2
            v.baslat_dugmesi.invoke()
            v.sifirla_dugmesi.invoke()
            equal((m.kalan_saniye, m.calisiyor, m.tamamlanan, len(root.pending)), (60, False, 2, 0))
            equal(v.sure_etiketi.cget("text"), "01:00")

        def repeated():
            root, m, v, c = _build(files, helper, 1)
            for _ in range(5):
                v.baslat_dugmesi.invoke()
            equal(len(root.pending), 1)

        for label, fn in [("Başlat düğmesi Model ve View'ı güncelliyor", start), ("Duraklat bekleyen olayı iptal ediyor", pause), ("Sıfırla süreyi yeniliyor, oturumları koruyor", reset), ("Tekrarlanan Başlat ikinci zamanlayıcı açmıyor", repeated)]:
            case("app2", label, fn)

    if selected >= 6:
        def ticking():
            root, m, v, c = _build(files, helper, 1)
            v.baslat_dugmesi.invoke()
            root.advance(2000)
            equal((m.kalan_saniye, v.sure_etiketi.cget("text"), len(root.pending)), (58, "00:58", 1))

        def paused_resume():
            root, m, v, c = _build(files, helper, 1)
            v.baslat_dugmesi.invoke()
            root.advance(3000)
            v.duraklat_dugmesi.invoke()
            root.advance(10000)
            equal(m.kalan_saniye, 57)
            v.baslat_dugmesi.invoke()
            root.advance(1000)
            equal(m.kalan_saniye, 56)

        def done():
            root, m, v, c = _build(files, helper, 1)
            v.baslat_dugmesi.invoke()
            root.advance(65000)
            equal((m.kalan_saniye, m.tamamlanan, m.calisiyor, len(root.pending)), (0, 1, False, 0))
            equal(v.durum_etiketi.cget("text"), "Mola zamanı")
            equal(v.tuval._bahce_asamasi, 4)

        def no_blocking():
            for name, src in files.items():
                for node in ast.walk(ast.parse(src)):
                    if isinstance(node, (ast.While, ast.AsyncFor)):
                        raise AssertionError("Zamanlayıcı için döngü yerine after kullan.")
                    if isinstance(node, ast.Call) and ((isinstance(node.func, ast.Attribute) and node.func.attr == "sleep") or (isinstance(node.func, ast.Name) and node.func.id == "sleep")):
                        raise AssertionError("sleep arayüzü dondurur. after kullan.")

        def closing():
            root, m, v, c = _build(files, helper, 1)
            v.baslat_dugmesi.invoke()
            c.kapat()
            equal((root.closed, len(root.pending)), (True, 0))

        for label, fn in [("after olayları her saniye süreyi ve görünümü güncelliyor", ticking), ("Duraklatılan süre duruyor; devam edilince sürüyor", paused_resume), ("Oturum bitince çiçek açıyor ve zamanlayıcı duruyor", done), ("Olay döngüsünü bloke eden sleep veya while yok", no_blocking), ("Pencere kapatılınca bekleyen iş iptal ediliyor", closing)]:
            case("app3", label, fn)

    report = None
    if selected == 6 and checks and all(c["ok"] for c in checks):
        report_root, report_model, report_view, report_controller = _build(files, helper, 1)
        report_view.baslat_dugmesi.invoke()
        report_root.advance(60000)
        report = _snapshot(report_root)
    # Kontrollerin değiştirdiği nesneler gösterilmez: yeni bir önizleme kur.
    preview_error = None
    try:
        if selected < 3:
            root = _lab(labs[selected], helper)
            _preview = (root, None, None, None)
        else:
            _preview = _build(files, helper)
        snapshot = _snapshot(_preview[0])
    except Exception as exc:
        _preview = None
        snapshot = None
        preview_error = type(exc).__name__ + ": " + str(exc)
    return {"checks": checks, "preview": snapshot, "previewError": preview_error,
            "uml": _uml(files) if selected >= 3 else None, "report": report}


def _h13_dispatch(payload):
    data = json.loads(payload)
    try:
        if data.get("action") == "check":
            result = _check(data)
        else:
            if _preview is None:
                raise ValueError("Önce kodunu çalıştırıp bir pencere oluştur.")
            root = _preview[0]
            if data["action"] == "advance":
                root.advance(max(0, min(60000, int(data.get("ms", 1000)))))
            else:
                widget = next((w for w in _walk(root) if w.id == data.get("id")), None)
                if data["action"] == "click" and isinstance(widget, _Button):
                    widget.invoke()
                elif data["action"] == "entry" and isinstance(widget, _Entry):
                    widget.delete(0, "end")
                    widget.insert(0, str(data.get("value", ""))[:100])
                else:
                    raise ValueError("Widget olayı bulunamadı. Önizlemeyi yenile.")
            result = {"preview": _snapshot(root)}
        return json.dumps(result, ensure_ascii=False)
    except Exception as exc:
        return json.dumps({"error": type(exc).__name__ + ": " + str(exc), "detail": traceback.format_exc(limit=4)}, ensure_ascii=False)
