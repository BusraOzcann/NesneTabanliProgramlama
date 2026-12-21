# Hafta 13 — Odak Bahçem

Python GUI, olay tabanlı programlama ve MVC için yedi adımlı bireysel ders. Üç temel laboratuvarı dört uygulama adımı izler. Öğretmen oturumu veya veri tabanı gerekmez.

## Açılış

Mevcut sitenin ana sayfasından **13. Hafta · Bahçemi Geliştir** seçilir. Doğrudan yol `#hafta13`.

Yerel önizleme:

```sh
node hafta13-local.cjs
```

Ardından `http://127.0.0.1:8122/#hafta13` açılır. İlk Python yüklemesi ve PDF kütüphanesi internet gerektirir. Kaynak dosyalar düz dosya adresi yerine HTTP üzerinden sunulmalıdır. Mevcut siteye yayımlarken `hafta13*.js`, `hafta13*.css`, `hafta13-ders.json` ve `hafta13-kontrol.py` birlikte yüklenir. `.py` dosyası statik ders denetimidir; sunucuda Python çalıştırılmaz. Önceki haftaların dosyaları korunmalıdır. Bu değişiklik henüz canlı siteye yayımlanmadı.

## Akış

1. Label özellikleri ve ilk pencere.
2. Button, `command` ve callback.
3. Entry verisini okuyup etikete aktarma.
4. Arayüzden bağımsız süre Model'i.
5. Widget nesneleri, Canvas ve View güncellemesi.
6. Controller üzerinden Başlat / Duraklat / Sıfırla bağlantıları.
7. `after` ile bloklamayan zamanlayıcı, oturum tamamlama ve bitki gelişimi.

Her adımda örnek iskelet, görev, ipucu, kavram açıklaması, Python editörü, canlı önizleme ve davranış kontrolleri bulunur. Kod ve ilerleme aynı tarayıcıya otomatik kaydedilir. Düzenlenen kaynakların doğrulaması geçersizleşir; erişilmiş adımlar açık kalır. Son aşamada toplam 21 kontrol çalışır. Tüm adımlar tamamlanınca ZIP ve okul numaralı PDF açılır. İndirmeden önce güncel kaynaklar tekrar kontrol edilir.

## Tarayıcı önizlemesi

Python Pyodide Worker içinde çalışır. Sınırlı bir Tkinter uyarlaması, Python'un ürettiği widget ağacını ve Canvas çizimlerini tarayıcıya taşır. Düğmeler gerçek öğrenci callback'lerini çağırır; sayaç ve bitki durumu öğrenci Python kodundan gelir. Sabit bir JavaScript sayaç çözümü oynatılmaz.

Desteklenen alt küme: Tk, Label, Entry, Button, Frame, Canvas, temel pack/grid ve after/after_cancel. Yerleşim ve yerel işletim sistemi görünümü yaklaşık temsil edilir; bütün Tkinter veya ttk desteklenmez. Bu dersin kaynakları bu alt kümeyi kullanır. Zaman önizlemesi aktif sekmede ilerler. **1 dakika ilerlet** aynı Python olaylarını beklemeden yürütür. Sonsuz işlemler Worker zaman aşımıyla durdurulur.

Çizim yardımcısı hazırdır. Öğrencilerin görsel dosya, dosya işlemi veya harici pip paketi hazırlaması gerekmez.

## İndirilen masaüstü uygulaması

ZIP'te öğrenciye ait `model.py`, `view.py`, `controller.py` ile hazır `main.py`, `bahce_cizim.py`, `BENI_OKU.txt` bulunur. Paket tamamıyla çıkarılmalı, dosyalar aynı klasörde tutulmalıdır. Standart Tkinter kullanılır; tarayıcı uyarlaması ZIP'e konmaz.

VS Code'da **File > Open Folder** ile içinde `main.py` olan `OdakBahcem` klasörünü açın. Terminali bu klasörde açın:

```sh
python3 main.py
```

Windows'ta `py main.py` kullanılabilir. Python ve Tkinter gerekir; bağımsız .exe/.app paketi değildir. Bu Mac'in varsayılan Homebrew Python'unda `_tkinter` bulunmadı. Sistemdeki `/usr/bin/python3` ile çıkarılmış gerçek öğrenci paketinin pencere, Canvas, düğme ve after davranışları doğrulandı. Bu bilgisayarda şu komut kullanılabilir:

```sh
/usr/bin/python3 main.py
```

VS Code **Python: Select Interpreter** menüsünden aynı yorumlayıcı seçilebilir. Farklı bir bilgisayarda `python3 -m tkinter` (Windows: `py -m tkinter`) ile Tkinter kurulumu kontrol edilir. Kurulum dağıtıma göre değişir: [Python Tkinter belgeleri](https://docs.python.org/3/library/tkinter.html).

Çalışma süresi `main.py` içindeki `OdakModeli(25)` ile değişir. Oturum sayısı pencere açıkken tutulur; uygulama kapanınca sıfırlanır. Gerçek masaüstü uygulaması Tkinter kurulduktan sonra internet gerektirmez.

## PDF ve teslim

Önceki haftaların ortak PDF modülü kullanılır. Ad, soyad ve okul numarası zorunludur; okul numarası her sayfada ve dosya adında bulunur. Çıktı gerçek kaynaklardan çıkarılan MVC sınıf diyagramını, üç GUI laboratuvarını, öğrencinin üç uygulama dosyasını ve kendi kodundan çizilen tamamlanmış bahçeyi içerir. Öğrenci PDF'yi indirip öğretmene teslim eder; merkezi teslim sistemi yoktur.

## Geliştirme doğrulaması

```sh
python3 -m unittest discover -s tests -p 'test_hafta13.py' -v
```

10 test; yedi adımın kabulünü, hatalı callback bağlantısını, yinelenen zamanlayıcıları, tekrar sayılan oturumları, duraklatmayı ve gerçek Python önizleme olaylarını denetler. Referans çözüm test dizinindedir ve öğrenci sayfasında yüklenmez. `_gizli`, `tests`, `.git` ve öğretmen dosyaları statik web kökünde sunulmamalıdır. İndirilen ZIP bütünlük ve Python derleme kontrolünden; çıkarılmış paket ayrıca bu bilgisayarın gerçek Tkinter ortamında Başlat/Duraklat/Sıfırla/after testinden geçti.

## Genişletilmiş eğitim rehberi

Yedi uygulama adımı ve 21 kontrol korunur. Her adımda GUI'yi yeni öğrenenler için iki ayrıntılı açıklama, kavram sözlüğü, üç kademeli ipucu ve sık yapılan hatalar bulunur. İpuçlarının sonunda metot veya satır örnekleri gösterilir; sınıf içi girintiler örneklere işlenir.

**Kod yazmadan keşfet** bölümünde altı anlatım vardır:

- Pencere / Label / Button oluşturma, yerleştirme ve olay döngüsü.
- Tıklama, olay kuyruğu, callback ve ekran güncellemesi; `command=sula` / `command=sula()` karşılaştırması.
- Entry'den değişken okuyup etikete aktarma; farklı adlarla deneme.
- Sıfırdan View oluşturma, widget'ı self üzerinde saklama, `divmod` ve MM:SS; saniye değeri değiştirilebilir.
- Başlat, Duraklat, Sıfırla ve saniye olayının Controller / Model / View / olay döngüsü arasında gerçek kod sırasıyla ilerlemesi.
- `after` / `sleep` karşılaştırması, bekleyen iş kimliği ve olaylara yanıt verme.

Anlatımlar Oynat / Duraklat, tek adım ilerletme ve başa alma kontrolleri içerir. Etkin kod satırı ve değişen nesne birlikte vurgulanır. Sistem azaltılmış hareket tercihinde otomatik oynatmak yerine tek adım ilerler. Konu sekmelerinde sol/sağ ok, Home ve End tuşları kullanılabilir. Bölüm kapatılınca veya ders değiştirilince anlatım zamanlayıcısı durur.

Bunlar kavramları anlatan yerel canlandırmalardır; öğrenci editörüne kod yazmaz, ilerleme işaretlemez ve Python uygulamasının durumunu değiştirmez. main.py'nin üç nesneyi nasıl birleştirdiği ayrıca açıklanır. Esas Tkinter/Python önizlemesi, görevler, kaydedilmiş kodlar, ZIP ve PDF aynı akışta devam eder.

Yeni statik dosyalar: `hafta13-rehber-veri.js`, `hafta13-egitim.js`, `hafta13-egitim.css`. Güncellenen index.html ve hafta13.js ile birlikte yayımlanmalıdır. Kayıt anahtarı aynı tutulduğu için mevcut tarayıcı çalışmalarına göç gerekmez.
