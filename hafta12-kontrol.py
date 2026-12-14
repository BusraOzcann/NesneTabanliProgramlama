"""Tarayıcıda Pyodide ile çalışan ders kontrolleri. Sunucu bağlantısı içermez."""
import ast
import json
import traceback


def _h12_evaluate(source, level, custom=None):
    checks, events = [], []
    level = max(0, min(5, int(level)))
    namespace = {"__name__": "__ogrenci__"}

    def message(exc):
        if isinstance(exc, AttributeError):
            return "Eksik özellik veya metot: " + str(exc)
        return type(exc).__name__ + ": " + str(exc)

    try:
        tree = ast.parse(source, filename="asansor.py")
        if not any(isinstance(n, ast.ClassDef) and n.name == "Asansor" for n in tree.body):
            raise ValueError("Asansor adında bir sınıf tanımlamalısın.")
        exec(compile(tree, "asansor.py", "exec"), namespace)
        A = namespace["Asansor"]
    except Exception as exc:
        return json.dumps({"checks": [], "events": [], "error": message(exc),
                           "detail": traceback.format_exc(limit=3)}, ensure_ascii=False)

    def expect(condition, why):
        if not condition:
            raise AssertionError(why)

    def equal(actual, wanted):
        expect(actual == wanted, f"Beklenen: {wanted!r} · Gelen: {actual!r}")

    def rejects(callback, label="İşlem"):
        try:
            callback()
        except ValueError:
            return
        raise AssertionError(label + " için ValueError bekleniyordu.")

    def case(stage, label, callback):
        if stage > level or custom is not None:
            return
        try:
            callback()
            checks.append({"stage": stage, "label": label, "ok": True, "detail": "Beklenen davranış doğrulandı."})
        except Exception as exc:
            checks.append({"stage": stage, "label": label, "ok": False, "detail": message(exc)})

    def initial():
        a = A("A")
        equal((a.ad, a.kat, a.yolcu, a.kapasite, a.en_ust_kat, a.cagrilar), ("A", 0, 0, 4, 5, []))

    def parameters():
        b = A("B", 7, 9)
        equal((b.ad, b.kapasite, b.en_ust_kat), ("B", 7, 9))

    def independent():
        a, b = A("A"), A("B")
        a.cagrilar.append(2)
        a.kat = 3
        equal((b.kat, b.cagrilar), (0, []))

    case(0, "Başlangıçta zemin kat, boş kabin ve boş kuyruk", initial)
    case(0, "Yapıcı metot verilen kapasite ve kat sınırını kullanıyor", parameters)
    case(0, "İki nesnenin durumları birbirinden bağımsız", independent)

    def floors():
        a = A("A")
        for target in [3, 0, 5, 1]:
            a.kat_degistir(target)
            equal(a.kat, target)

    def invalid_floors():
        a = A("A")
        a.kat_degistir(2)
        for target in [-1, 6, 2.5, "3", True, None]:
            rejects(lambda: a.kat_degistir(target), "Geçersiz kat")
            equal(a.kat, 2)

    def own_limit():
        a = A("Uzun", 4, 8)
        a.kat_degistir(8)
        equal(a.kat, 8)
        rejects(lambda: a.kat_degistir(9))

    case(1, "Kat değişimi ve sınır katlar çalışıyor", floors)
    case(1, "Geçersiz kat reddediliyor; eski konum korunuyor", invalid_floors)
    case(1, "Kat sınırı nesnenin en_ust_kat özelliğinden okunuyor", own_limit)

    def passengers():
        a = A("A", 4)
        a.yolcu_al(3)
        a.yolcu_indir(1)
        equal(a.yolcu, 2)
        a.yolcu_al(2)
        equal(a.yolcu, 4)
        a.yolcu_indir(4)
        equal(a.yolcu, 0)

    def overflow():
        a = A("A", 3)
        a.yolcu_al(2)
        rejects(lambda: a.yolcu_al(2), "Kapasite aşımı")
        equal(a.yolcu, 2)
        rejects(lambda: a.yolcu_indir(3), "Fazla yolcu indirme")
        equal(a.yolcu, 2)

    def invalid_counts():
        a = A("A")
        for count in [0, -1, 1.5, "2", True]:
            rejects(lambda: a.yolcu_al(count), "Geçersiz yolcu adedi")
            rejects(lambda: a.yolcu_indir(count), "Geçersiz yolcu adedi")
            equal(a.yolcu, 0)

    case(2, "Yolcu alma, indirme ve tam kapasite", passengers)
    case(2, "Kapasite aşımı ve fazla indirme durumu bozmuyor", overflow)
    case(2, "Yolcu sayısı pozitif tam sayı olmalı", invalid_counts)

    def queue():
        a = A("A")
        for target in [4, 1, 4, 0, 1]:
            a.cagri_ekle(target)
        equal(a.cagrilar, [4, 1, 0])
        equal(a.kat, 0)

    def invalid_queue():
        a = A("A")
        a.cagri_ekle(2)
        for target in [-1, 6, 1.5, False]:
            rejects(lambda: a.cagri_ekle(target), "Geçersiz çağrı")
            equal(a.cagrilar, [2])
            equal(a.kat, 0)

    case(3, "Çağrılar tekrarsız ve geliş sırasıyla saklanıyor", queue)
    case(3, "Geçersiz çağrı kuyruğu veya katı değiştirmiyor", invalid_queue)

    def serve():
        a = A("A")
        for target in [4, 1, 5]:
            a.cagri_ekle(target)
        for target, remaining in [(4, [1, 5]), (1, [5]), (5, [])]:
            equal(a.siradaki_cagri(), target)
            equal((a.kat, a.cagrilar), (target, remaining))
        equal(a.siradaki_cagri(), None)
        equal(a.kat, 5)

    def use_method():
        a = A("A")
        a.cagri_ekle(3)
        calls = []
        original = a.kat_degistir

        def spy(target):
            calls.append(target)
            original(target)

        a.kat_degistir = spy
        a.siradaki_cagri()
        equal(calls, [3])

    def failed_move():
        a = A("A")
        a.cagri_ekle(2)

        def blocked(target):
            raise ValueError("Bakım nedeniyle hareket engellendi")

        a.kat_degistir = blocked
        rejects(a.siradaki_cagri, "Başarısız hareket")
        equal((a.kat, a.cagrilar), (0, [2]))

    case(4, "Çağrılar ilk gelen önce işlenerek tamamlanıyor", serve)
    case(4, "Servis işlemi kat_degistir metodunu kullanıyor", use_method)
    case(4, "Hareket başarısızsa çağrı kaybolmuyor", failed_move)

    def building():
        a, b = A("A"), A("B")
        b.kat_degistir(5)
        bina = namespace["Bina"]([a, b])
        equal(bina.asansorler, [a, b])
        expect(bina.cagri_yonlendir(4) is b, "4. kata en yakın nesne B olmalı.")
        expect(bina.cagri_yonlendir(1) is a, "1. kata en yakın nesne A olmalı.")
        equal((a.cagrilar, b.cagrilar, a.kat, b.kat), ([1], [4], 0, 5))

    def tie():
        a, b = A("A"), A("B")
        b.kat_degistir(4)
        bina = namespace["Bina"]([a, b])
        expect(bina.cagri_yonlendir(2) is a, "Uzaklık eşitse listedeki ilk kabin seçilmeli.")

    def candidate_limits():
        a, b = A("Kısa", 4, 2), A("Uzun", 4, 8)
        bina = namespace["Bina"]([a, b])
        expect(bina.cagri_yonlendir(6) is b, "Hedefin geçerli olmadığı kabin seçilmemeli.")
        before = (a.cagrilar[:], b.cagrilar[:])
        for target in [-1, 9, "2", True]:
            rejects(lambda: bina.cagri_yonlendir(target))
            equal((a.cagrilar, b.cagrilar), before)
        rejects(lambda: namespace["Bina"]([]), "Boş bina")

    def delegated():
        a = A("A")
        bina = namespace["Bina"]([a])
        calls = []
        original = a.cagri_ekle

        def spy(target):
            calls.append(target)
            original(target)

        a.cagri_ekle = spy
        bina.cagri_yonlendir(3)
        equal(calls, [3])

    case(5, "Bina en yakın asansör nesnesine çağrı yönlendiriyor", building)
    case(5, "Eşit uzaklıkta listedeki ilk kabin seçiliyor", tie)
    case(5, "Farklı kat sınırları, geçersiz hedef ve boş bina", candidate_limits)
    case(5, "Bina seçilen nesnenin cagri_ekle metodunu kullanıyor", delegated)

    def capture(label, lifts):
        data = []
        for lift in lifts:
            data.append({"ad": str(lift.ad)[:20], "kat": lift.kat, "yolcu": lift.yolcu,
                         "kapasite": lift.kapasite, "cagrilar": list(lift.cagrilar)[:20]})
        events.append({"label": label, "lifts": data})

    scene_error = None
    try:
        a = A("A")
        if level == 5:
            b = A("B")
            b.kat_degistir(5)
            lifts = [a, b]
            bina = namespace["Bina"](lifts)
            capture("A zeminde, B beşinci katta hazır.", lifts)
            for target in (custom if custom is not None else [4, 1, 3]):
                chosen = bina.cagri_yonlendir(target)
                capture(f"{target}. kat çağrısı {chosen.ad} kabinine verildi.", lifts)
                arrived = chosen.siradaki_cagri()
                capture(f"{chosen.ad} kabini {arrived}. kata ulaştı.", lifts)
        else:
            capture("A kabini zemin katta hazır.", [a])
            if custom is not None and level >= 1:
                for target in custom:
                    if level >= 4:
                        a.cagri_ekle(target)
                        capture(f"{target}. kat sıraya eklendi.", [a])
                    else:
                        a.kat_degistir(target)
                        capture(f"A kabini {target}. kata çağrıldı.", [a])
                if level >= 4:
                    for _ in range(len(custom)):
                        target = a.siradaki_cagri()
                        if target is not None:
                            capture(f"A kabini {target}. kata ulaştı.", [a])
            elif level == 1:
                for target in [3, 1, 5]:
                    a.kat_degistir(target)
                    capture(f"A kabini {target}. kata ulaştı.", [a])
            elif level == 2:
                a.yolcu_al(3)
                capture("Üç yolcu kabine bindi.", [a])
                a.kat_degistir(4)
                capture("Kabin dördüncü kata ulaştı.", [a])
                a.yolcu_indir(2)
                capture("İki yolcu indi, bir yolcu kaldı.", [a])
            elif level >= 3:
                for target in [4, 1, 4, 5]:
                    a.cagri_ekle(target)
                    capture(f"{target}. kat için çağrı geldi.", [a])
                if level == 4:
                    for _ in range(3):
                        target = a.siradaki_cagri()
                        capture(f"A kabini {target}. kata ulaştı.", [a])
    except Exception as exc:
        scene_error = message(exc)

    classes = []
    for node in tree.body:
        if not isinstance(node, ast.ClassDef) or node.name not in ("Asansor", "Bina"):
            continue
        attrs = []
        for item in ast.walk(node):
            targets = item.targets if isinstance(item, ast.Assign) else [item.target] if isinstance(item, ast.AnnAssign) else []
            for target in targets:
                if isinstance(target, ast.Attribute) and isinstance(target.value, ast.Name) and target.value.id == "self" and target.attr not in attrs:
                    attrs.append(target.attr)
        methods = []
        for method in node.body:
            if isinstance(method, (ast.FunctionDef, ast.AsyncFunctionDef)):
                args = ast.unparse(method.args)
                args = "" if args == "self" else args.removeprefix("self, ")
                methods.append({"text": "+ " + method.name + "(" + args + ")"})
        classes.append({"id": node.name, "name": node.name, "x": len(classes) * 570, "y": 0,
                        "attrs": [{"text": "+ " + attr} for attr in attrs], "meths": methods})
    ids = {c["id"] for c in classes}
    rels = [{"a": "Bina", "b": "Asansor", "type": "agg", "ma": "1", "mb": "1..*", "role": "asansorler"}] if {"Bina", "Asansor"} <= ids else []
    return json.dumps({"checks": checks, "events": events, "sceneError": scene_error,
                       "uml": {"classes": classes, "rels": rels}}, ensure_ascii=False)
