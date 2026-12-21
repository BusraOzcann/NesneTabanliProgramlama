"""13_v2 (Masaüstü Akvaryumu) kaynaklarını derler.

  python3 araclar/h13v2_derle.py

_gizli/hafta13_v2/kaynak/*.py dosyalarındaki

    # >>> GOREV n | dosya.ad
    ...başlangıç gövdesi...
    # === COZUM
    ...çözüm gövdesi...
    # <<<

bölgelerinden şunları üretir:
  · _gizli/hafta13_v2/baslangic/*.py ve cozum/*.py  (gerçek Tkinter ile denemek için)
  · _gizli/hafta13_v2-veri.js  (tarayıcıya giden şablonlar, bölgeler, Python motoru)
Sonra:  node araclar/kilitle.mjs 13_v2
"""
import json
import os
import re
import textwrap

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GIZ = os.path.join(KOK, "_gizli", "hafta13_v2")
DOSYALAR = ["main.py", "model.py", "view.py", "controller.py", "akvaryum_cizim.py"]
BAS = re.compile(r"^(\s*)# >>> GOREV (\d+) \| (\S+)\s*$")


def ayikla(metin, dosya):
    sablon, bas, coz, bolgeler = [], [], [], {}
    satirlar = metin.split("\n")
    i = 0
    while i < len(satirlar):
        m = BAS.match(satirlar[i])
        if not m:
            sablon.append(satirlar[i]); bas.append(satirlar[i]); coz.append(satirlar[i])
            i += 1
            continue
        girinti, gorev, kimlik = m.group(1), int(m.group(2)), m.group(3)
        a, b = [], []
        hangisi = a
        i += 1
        while satirlar[i].strip() != "# <<<":
            if satirlar[i].strip() == "# === COZUM":
                hangisi = b
            else:
                hangisi.append(satirlar[i])
            i += 1
        i += 1
        duz = lambda ls: textwrap.dedent("\n".join(ls)).strip("\n")
        bolgeler[kimlik] = {"dosya": dosya, "gorev": gorev, "girinti": len(girinti),
                            "baslangic": duz(a), "cozum": duz(b)}
        sablon.append(girinti + "#@BOLGE " + kimlik)
        bas.extend(a); coz.extend(b)
    return "\n".join(sablon), "\n".join(bas), "\n".join(coz), bolgeler


def main():
    veri = {"sablon": {}, "bolgeler": {}}
    for klasor in ("baslangic", "cozum"):
        os.makedirs(os.path.join(GIZ, klasor), exist_ok=True)
    for d in DOSYALAR:
        metin = open(os.path.join(GIZ, "kaynak", d), encoding="utf-8").read()
        s, b, c, bol = ayikla(metin, d)
        veri["sablon"][d] = s
        veri["bolgeler"].update(bol)
        open(os.path.join(GIZ, "baslangic", d), "w", encoding="utf-8").write(b)
        open(os.path.join(GIZ, "cozum", d), "w", encoding="utf-8").write(c)
    veri["motor"] = open(os.path.join(GIZ, "motor.py"), encoding="utf-8").read()
    js = ("/* 13_v2 · Masaüstü Akvaryumu — şablonlar, bölgeler ve Python motoru.\n"
          "   ELLE DEĞİŞTİRME: python3 araclar/h13v2_derle.py ile üretilir.  GİZLİ. */\n"
          "window.H13V2_VERI = " + json.dumps(veri, ensure_ascii=False) + ";\n")
    open(os.path.join(KOK, "_gizli", "hafta13_v2-veri.js"), "w", encoding="utf-8").write(js)
    print("bölgeler:", ", ".join(f"{k}(G{v['gorev']})" for k, v in sorted(veri["bolgeler"].items(), key=lambda x: x[1]["gorev"])))
    print("hafta13_v2-veri.js:", len(js) // 1024, "KB")


if __name__ == "__main__":
    main()
