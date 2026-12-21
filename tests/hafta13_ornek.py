"""Dersin doğrulama örneği; öğrenci sayfasında sunulmaz."""
import ast
import json
from pathlib import Path
import textwrap

ROOT = Path(__file__).resolve().parent.parent


def replace_method(source, name, body):
    node = next(n for n in ast.walk(ast.parse(source)) if isinstance(n, ast.FunctionDef) and n.name == name)
    lines = source.splitlines(keepends=True)
    lines[node.body[0].lineno - 1:node.end_lineno] = [textwrap.indent(textwrap.dedent(body).strip(), "        ") + "\n"]
    return "".join(lines)


def solution():
    data = json.loads((ROOT / "hafta13-ders.json").read_text())
    data["labs"][0] = data["labs"][0].replace('text="Merhaba"', 'text="Odak Bahçem"')
    data["labs"][1] = data["labs"][1].replace("    pass", '    etiket.config(text="Bir yaprak büyüdü!")')
    data["labs"][2] = data["labs"][2].replace("    pass", '    etiket.config(text=girdi.get())')
    model = data["files"]["model.py"]
    for name, body in {
        "__init__": '''
if type(dakika) is not int or dakika <= 0:
    raise ValueError("Dakika pozitif bir tam sayı olmalı")
self.toplam_saniye = dakika * 60
self.kalan_saniye = self.toplam_saniye
self.calisiyor = False
self.tamamlanan = 0
''',
        "baslat": '''
if self.kalan_saniye == 0:
    self.kalan_saniye = self.toplam_saniye
self.calisiyor = True
''',
        "duraklat": 'self.calisiyor = False',
        "sifirla": '''
self.calisiyor = False
self.kalan_saniye = self.toplam_saniye
''',
        "bir_saniye": '''
if self.calisiyor and self.kalan_saniye > 0:
    self.kalan_saniye -= 1
    if self.kalan_saniye == 0:
        self.calisiyor = False
        self.tamamlanan += 1
'''
    }.items():
        model = replace_method(model, name, body)
    data["files"]["model.py"] = model
    data["files"]["view.py"] = replace_method(data["files"]["view.py"], "guncelle", '''
dakika, saniye = divmod(model.kalan_saniye, 60)
self.sure_etiketi.config(text=f"{dakika:02d}:{saniye:02d}")
if model.kalan_saniye == 0:
    durum = "Mola zamanı"
elif model.calisiyor:
    durum = "Odaklanıyorum"
elif model.kalan_saniye < model.toplam_saniye:
    durum = "Duraklatıldı"
else:
    durum = "Hazır"
self.durum_etiketi.config(text=durum)
self.oturum_etiketi.config(text=f"Tamamlanan oturum: {model.tamamlanan}")
asama = min(4, int((model.toplam_saniye - model.kalan_saniye) * 4 / model.toplam_saniye))
bitki_ciz(self.tuval, asama, self.tema)
''')
    controller = data["files"]["controller.py"]
    for name, body in {
        "baslat": 'self.model.baslat()\nself.view.guncelle(self.model)\nself._planla()',
        "duraklat": 'self.model.duraklat()\nself._iptal()\nself.view.guncelle(self.model)',
        "sifirla": 'self._iptal()\nself.model.sifirla()\nself.view.guncelle(self.model)',
        "_tik": 'self._zamanlayici = None\nself.model.bir_saniye()\nself.view.guncelle(self.model)\nself._planla()'
    }.items():
        controller = replace_method(controller, name, body)
    data["files"]["controller.py"] = controller
    return data


if __name__ == "__main__":
    print(json.dumps(solution(), ensure_ascii=False))
