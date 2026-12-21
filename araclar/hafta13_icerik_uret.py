"""Statik ders verisini üretir. Öğrencilerin çalıştırması gerekmez."""
from pathlib import Path
import json

ROOT = Path(__file__).resolve().parent.parent
model = '''class OdakModeli:
    def __init__(self, dakika=25):
        # Pozitif tam sayı dakika kabul et. Geçersizse ValueError.
        # toplam_saniye, kalan_saniye, calisiyor, tamamlanan oluştur.
        pass

    def baslat(self):
        # Biten oturumu yeniden başlatırken kalan süreyi yenile.
        pass

    def duraklat(self):
        pass

    def sifirla(self):
        # Süreyi yenile; tamamlanan oturum sayısını koru.
        pass

    def bir_saniye(self):
        # Yalnızca çalışıyorsa azalt. Sıfırda dur ve bir kez say.
        pass
'''
view = '''import tkinter as tk
from bahce_cizim import bitki_ciz


class BahceGorunumu:
    def __init__(self, pencere):
        self.pencere = pencere
        self.tema = "#20765f"  # Kendi rengini seçebilirsin.
        pencere.title("Odak Bahçem")
        pencere.geometry("500x690")
        pencere.configure(bg="#f5f8f5")
        self.baslik = tk.Label(pencere, text="Misket'in bahçesi", bg="#f5f8f5", fg=self.tema, font=("Arial", 22, "bold"))
        self.baslik.pack(pady=14)
        self.tuval = tk.Canvas(pencere, width=440, height=300, bg="#eaf5f0", highlightthickness=0)
        self.tuval.pack(padx=16, pady=4)
        bitki_ciz(self.tuval, 0, self.tema)
        self.sure_etiketi = tk.Label(pencere, text="--:--", font=("Arial", 38, "bold"), fg=self.tema, bg="#f5f8f5")
        self.sure_etiketi.pack(pady=8)
        self.durum_etiketi = tk.Label(pencere, text="Hazır", font=("Arial", 12), bg="#f5f8f5", fg="#53665b")
        self.durum_etiketi.pack()
        dugmeler = tk.Frame(pencere, bg="#f5f8f5")
        dugmeler.pack(pady=18)
        self.baslat_dugmesi = tk.Button(dugmeler, text="Başlat", bg="#d7ebdf", fg=self.tema, padx=16, pady=10)
        self.baslat_dugmesi.pack(side="left", padx=4)
        self.duraklat_dugmesi = tk.Button(dugmeler, text="Duraklat", padx=12, pady=10)
        self.duraklat_dugmesi.pack(side="left", padx=4)
        self.sifirla_dugmesi = tk.Button(dugmeler, text="Sıfırla", padx=12, pady=10)
        self.sifirla_dugmesi.pack(side="left", padx=4)
        self.oturum_etiketi = tk.Label(pencere, text="Tamamlanan oturum: 0", bg="#f5f8f5", fg="#53665b", font=("Arial", 11))
        self.oturum_etiketi.pack(pady=8)

    def guncelle(self, model):
        # 1. Kalan süreyi MM:SS biçiminde sure_etiketi'ne yaz.
        # 2. Durumu ve tamamlanan oturum sayısını göster.
        # 3. İlerlemeye göre bitki_ciz(self.tuval, asama, self.tema) çağır.
        pass
'''
controller = '''class BahceDenetleyici:
    def __init__(self, model, view):
        self.model = model
        self.view = view
        self._zamanlayici = None
        # command=fonksiyon: burada parantez kullanılmaz.
        view.baslat_dugmesi.config(command=self.baslat)
        view.duraklat_dugmesi.config(command=self.duraklat)
        view.sifirla_dugmesi.config(command=self.sifirla)
        view.guncelle(model)
        view.pencere.protocol("WM_DELETE_WINDOW", self.kapat)

    def baslat(self):
        # Modeli başlat, görünümü güncelle, _planla() çağır.
        pass

    def duraklat(self):
        # Modeli duraklat, _iptal() çağır, görünümü güncelle.
        pass

    def sifirla(self):
        # Bekleyen işi iptal et, modeli sıfırla, görünümü güncelle.
        pass

    def _tik(self):
        # Çağrılan iş artık beklemiyor: self._zamanlayici = None
        # Bir saniyeyi işle, görünümü güncelle, gerekiyorsa yeniden planla.
        pass

    # Bu üç yardımcı metot hazır verildi.
    def _planla(self):
        if self.model.calisiyor and self._zamanlayici is None:
            self._zamanlayici = self.view.pencere.after(1000, self._tik)

    def _iptal(self):
        if self._zamanlayici is not None:
            self.view.pencere.after_cancel(self._zamanlayici)
            self._zamanlayici = None

    def kapat(self):
        self._iptal()
        self.view.pencere.destroy()
'''
labs = [
'''import tkinter as tk

pencere = tk.Tk()
pencere.title("İlk pencerem")
pencere.configure(bg="#eaf5f0")
etiket = tk.Label(pencere, text="Merhaba", fg="#20765f", bg="#eaf5f0", font=("Arial", 22))
etiket.pack(padx=24, pady=30)
pencere.mainloop()
''',
'''import tkinter as tk

pencere = tk.Tk()
pencere.title("Bir tıklama, bir olay")
etiket = tk.Label(pencere, text="Bir tıklama bekliyorum", font=("Arial", 16))
etiket.pack(padx=20, pady=24)

def sula():
    # Etiketin yazısını "Bir yaprak büyüdü!" yap.
    pass

dugme = tk.Button(pencere, text="Sula", command=sula)
dugme.pack(pady=16)
pencere.mainloop()
''',
'''import tkinter as tk

pencere = tk.Tk()
pencere.title("Bitkime bir isim")
girdi = tk.Entry(pencere)
girdi.pack(padx=24, pady=18)
etiket = tk.Label(pencere, text="Bitkimin adı")
etiket.pack(pady=10)

def adlandir():
    # Giriş kutusunu .get() ile oku ve etikete yaz.
    pass

dugme = tk.Button(pencere, text="İsmi kullan", command=adlandir)
dugme.pack(pady=12)
pencere.mainloop()
'''
]
stages = [
dict(id="lab0", title="İlk penceren", phase="GUI laboratuvarı", concept="Pencere · widget · görünüm", file="lab0", method="",
 brief="GUI, kullanıcının gördüğü pencere ve içindeki nesnelerdir. İlk pencerende bir etiketi değiştir.",
 rules=["Label içindeki Merhaba yazısını Odak Bahçem yap.","Etiketin rengini fg, arka planını bg ile değiştirmeyi dene. Renkler #20765f gibi yazılır.","Kodu çalıştır. Sağdaki pencere senin Tkinter nesnelerinden oluşur."],
 hint="tk.Label(..., text=\"Odak Bahçem\", fg=\"#20765f\") bir etiket nesnesi oluşturur. pack() onu pencereye yerleştirir.",
 explain="Tk ana pencereyi, Label bir yazıyı temsil eder. Aynı sınıftan farklı özellikleri olan birden fazla etiket oluşturabilirsin."),
dict(id="lab1", title="Tıklamanın hikâyesi", phase="GUI laboratuvarı", concept="Olay · callback · command", file="lab1", method="sula",
 brief="Program artık kullanıcıdan bir olay bekliyor. Sula düğmesine tıklanınca bir fonksiyon çalışacak.",
 rules=["sula() fonksiyonunu tamamla: etiketin yazısı Bir yaprak büyüdü! olsun.","command=sula bağlantısını koru. command=sula() yazarsan fonksiyonu tıklamadan çağırmış olursun.","Önizlemede Sula düğmesine bas; yazının o anda değiştiğini gözle."],
 hint="Var olan bir widget'ı etiket.config(text=\"Bir yaprak büyüdü!\") ile güncelleyebilirsin.",
 explain="Olay döngüsü tıklamayı alır, command ile kayıtlı callback'i çağırır; callback arayüzü günceller. GUI programının akışı yalnızca yukarıdan aşağıya değildir."),
dict(id="lab2", title="Kullanıcı da konuşsun", phase="GUI laboratuvarı", concept="Entry · veri okuma · olay", file="lab2", method="adlandir",
 brief="Şimdi bitkinin adını kullanıcı belirlesin. Giriş kutusu veri toplar; düğmenin görevi bu veriyi kullanmaktır.",
 rules=["adlandir() içinde girdi.get() ile yazılan adı oku.","etiket.config(...) ile o adı etikette göster.","Önizlemeye kendi bitki adını yaz ve İsmi kullan düğmesine bas."],
 hint="ad = girdi.get() satırı bir metin döndürür. Ardından etiket.config(text=ad) yazabilirsin.",
 explain="Giriş kutusunun değişmesi ile verinin kullanılması ayrı olaylardır. Kullanıcı düğmeye basana kadar etiketi değiştirmiyoruz."),
dict(id="app0", title="Bahçenin hafızası", phase="Kendi uygulaman", concept="Model · arayüzden bağımsız durum", file="model.py", method="__init__",
 brief="Odak Bahçem'i üç parçaya ayırıyoruz. Model süreyi bilir; ekranda hangi düğmenin bulunduğunu bilmez.",
 rules=["Pozitif tam sayı dakika kabul et; geçersiz değerde ValueError yükselt. toplam_saniye ve kalan_saniye dakika × 60 olsun.","calisiyor başlangıçta False, tamamlanan 0 olsun. baslat, duraklat ve sifirla metotlarını tamamla.","bir_saniye yalnızca çalışırken süreyi 1 azaltsın. Sıfırda dursun ve tamamlanan değerini yalnızca bir kez artırsın.","Biten oturum tekrar başlatılabilsin. Sıfırlama süreyi yenilesin, tamamlanan sayısını korusun. Model'de Tkinter kullanma."],
 hint="Başlatırken kalan_saniye == 0 ise önce süreyi yenile. Bir saniye işlerken calisiyor ve kalan_saniye > 0 koşullarını birlikte denetle.",
 explain="Model'i herhangi bir pencere açmadan test edebiliriz. Aynı model daha sonra farklı bir arayüzle de kullanılabilir."),
dict(id="app1", title="Bir durum, bir görünüm", phase="Kendi uygulaman", concept="View · widget nesneleri · Canvas", file="view.py", method="guncelle",
 brief="View, Model'deki bilgiyi görünür yapar. Bahçe çiziminin yardımcısı hazır; sen bu çizime ne zaman hangi aşamanın gösterileceğini söyleyeceksin.",
 rules=["guncelle(model) içinde sure_etiketi'ne MM:SS yaz. Örnek: 65 saniye → 01:05.","Durum yazıları: başlangıç Hazır; çalışırken Odaklanıyorum; duraklayınca Duraklatıldı; süre bitince Mola zamanı.","oturum_etiketi'ne Tamamlanan oturum: N yaz.","asama = min(4, int((toplam_saniye - kalan_saniye) * 4 / toplam_saniye)) hesapla ve bitki_ciz çağır. Model'in süre değerlerini değiştirme.","İstersen başlıkta bitkinin adını, self.tema içinde rengini değiştir."],
 hint="dakika, saniye = divmod(model.kalan_saniye, 60) ve f\"{dakika:02d}:{saniye:02d}\" kullan. Label nesneleri .config(text=...) ile güncellenir.",
 explain="Model durumu saklar, View onu gösterir. Canvas üzerindeki her yaprak bir çizim nesnesidir; çizim yardımcısı masaüstünde de aynı sonucu üretir."),
dict(id="app2", title="Düğmeler iş başında", phase="Kendi uygulaman", concept="Controller · nesneler arası iletişim", file="controller.py", method="baslat",
 brief="Controller, düğmedeki olayı Model'in işlemine dönüştürür. View ile Model'in arasındaki bağlantıyı kur.",
 rules=["baslat: modeli başlat, görünümü güncelle ve _planla() çağır.","duraklat: modeli duraklat, _iptal() çağır ve görünümü güncelle.","sifirla: bekleyen işi iptal et, modeli sıfırla ve görünümü güncelle.","Hazır _planla yardımcısı aynı anda ikinci bir zamanlayıcı açılmasını engeller. Düğmelere birkaç kez basmayı dene."],
 hint="self.model.baslat(), self.view.guncelle(self.model) ve self._planla() üç ayrı sorumluluğu bir araya getirir. command bağlantıları yapıcı metotta hazır.",
 explain="Düğme Model'i doğrudan değiştirmiyor: Button olayı Controller'a gider, Model güncellenir ve View yeniden çizilir."),
dict(id="app3", title="Bahçen büyüsün", phase="Kendi uygulaman", concept="after · olay döngüsü · tamamlanan MVC", file="controller.py", method="_tik",
 brief="Son bağlantı: pencereyi dondurmadan her saniye bir olay üret. Bahçen artık bilgisayarında kullanabileceğin bir uygulama olacak.",
 rules=["_tik başında self._zamanlayici = None yap. Çalışan callback artık bekleyen bir iş değildir.","self.model.bir_saniye() çalıştır, görünümü güncelle, sonra _planla() çağır. Model durmuşsa yardımcı metot yeni iş açmaz.","time.sleep veya sonsuz döngü kullanma. Pencere kendi olay döngüsünü sürdürebilmeli.","Başlat, duraklat, sıfırla ve yeniden başlat akışını dene. Önizlemedeki 1 dakika ilerlet düğmesi uzun beklemeden bitki gelişimini görmeni sağlar.","Tüm aşamalar geçince masaüstü ZIP'i ve okul numaralı PDF açılır."],
 hint="after(1000, callback) fonksiyonu yaklaşık bir saniye sonrasına iş kaydeder ve hemen geri döner. Hazır _planla metodu bu çağrıyı senin yerine yapıyor.",
 explain="Başlat → Controller → Model → View → after → yeni olay. Böylece arayüz düğmelere yanıt vermeye devam eder. Masaüstü sürümünde pencereyi kapatmak zamanlayıcıyı da iptal eder.")
]
main = '''import tkinter as tk
from model import OdakModeli
from view import BahceGorunumu
from controller import BahceDenetleyici


def main():
    pencere = tk.Tk()
    model = OdakModeli(25)  # Çalışma süresini dakika olarak değiştir.
    view = BahceGorunumu(pencere)
    controller = BahceDenetleyici(model, view)
    pencere.mainloop()


if __name__ == "__main__":
    main()
'''
readme = '''ODAK BAHÇEM — KENDİ MASAÜSTÜ UYGULAMAM

1. ZIP dosyasının tamamını bir klasöre çıkar. Dosyaları aynı klasörde tut.
2. Bilgisayarında Python 3 ve Tkinter bulunmalı.
3. Terminali bu klasörde aç; Windows'ta py main.py, macOS/Linux'ta python3 main.py çalıştır.
4. Tkinter kurulumu kontrolü: python3 -m tkinter (Windows: py -m tkinter).
   Bir deneme penceresi açılmalı. _tkinter bulunamadı hatasında Python dağıtımına uygun Tkinter paketini kur.

model.py: süre, çalışma durumu ve tamamlanan oturumlar.
view.py: etiketler, düğmeler ve bahçe görünümü.
controller.py: olaylar ve zamanlayıcı bağlantısı.
bahce_cizim.py: derste hazır verilen çizim yardımcısı.
main.py: uygulamayı birleştiren giriş dosyası.

main.py içindeki OdakModeli(25) çalışma süresini belirler.
view.py içindeki başlık ve tema senin tercihlerindir.
Oturumlar pencere açıkken tutulur; uygulama kapanınca sıfırlanır.
Bu paket çalıştırılabilir Python kaynak kodudur; bağımsız bir .exe/.app değildir.
Harici pip paketi veya internet bağlantısı gerekmez; Tkinter gerekir.
'''
data = dict(labs=labs, files={"model.py":model,"view.py":view,"controller.py":controller}, stages=stages,
            helper=(ROOT/"hafta13-cizim.py").read_text(), main=main, readme=readme)
(ROOT/"hafta13-ders.json").write_text(json.dumps(data,ensure_ascii=False,indent=2)+"\n")
print("Hafta 13 ders verisi üretildi.")
