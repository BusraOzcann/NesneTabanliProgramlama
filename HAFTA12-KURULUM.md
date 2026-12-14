# Hafta 12 — Asansör Atölyesi

Öğrencinin kendi hızında ilerlediği, altı aşamalı Python uygulaması. Öğretmen oturumu, şifre, yarışma, rol dağıtımı ve veri tabanı kurulumu gerektirmez.

## Çalıştırma

Mevcut site normal şekilde açılır. Ana sayfada **12. Hafta Uygulamasını Aç** düğmesini seçin. Doğrudan adres: `#hafta12`.

Yerel önizleme için bu klasörde:

```sh
node hafta12-local.cjs
```

Ardından `http://127.0.0.1:8122/#hafta12` adresini açın. Önizleme yalnızca bu bilgisayarda çalışır. Siteyi yayımlamak için güncellenen ön yüz dosyalarını mevcut sitenizin yayımlama yöntemiyle yüklemek yeterlidir. `hafta12-kontrol.py` dosyası da statik olarak erişilebilir olmalı; Python sunucusu gerektirmez. İlk Python yüklemesi internet ve Pyodide CDN erişimi gerektirir.

## Aşamalar

1. **Kabin doğuyor:** `Asansor` sınıfı, yapıcı metot ve bağımsız nesne özellikleri.
2. **Katlar arasında:** kat sınırları, tam sayı kontrolü ve `ValueError`.
3. **Kapılar kapanmadan:** yolcu alma/indirme, kapasite ve geçersiz işlemde durumu koruma.
4. **Çağrılar sıraya giriyor:** tekrarsız çağrılar, nesneye ait liste, hareket etmeden çağrı kabul etme.
5. **Bir isteği tamamla:** ilk gelen çağrıyı işleme, metotları birlikte kullanma, başarısız harekette çağrıyı koruma.
6. **İki kabin, tek bina:** `Bina` içinde `Asansor` nesneleri; geçerli adaylar arasından en yakın kabine çağrı yönlendirme.

Öğrenci baştan sona aynı kodu geliştirir. Her aşamada o aşamanın ve önceki aşamaların davranışları gerçek Python ile kontrol edilir. Kontroller geçince sonraki aşama açılır. Kod düzenlenirse doğrulama işaretleri temizlenir; erişilmiş aşamalar açık kalır. Örnek kullanım, isteğe bağlı ipucu ve düşünme sorusu her aşamada bulunur.

## Bina görünümü

Görünüm hazır bir doğru çözümü oynatmaz. Öğrencinin sınıflarından oluşturulan nesnelerin kat, yolcu ve çağrı bilgilerini gösterir. Çalıştırmadan sonra olaylar sırayla oynatılır; sahne tekrar oynatılabilir. İlk aşamadan sonra özel bir kat senaryosu da denenebilir. Beşinci aşamada çağrılar kuyruğa alınıp sırayla işlenir; altıncı aşamada seçilen kabine yönlendirilir.

Ekrandaki tek komutluk kat geçişi eğitim amaçlı bir soyutlamadır; fiziksel hareket, kapı sensörleri ve gerçek asansör güvenliği modellenmez.

## Kayıt ve indirme

Kod ve ilerleme bu tarayıcının `localStorage` alanına kaydedilir. Sayfayı veya sekmeyi kapatmak kaydı silmez. Gizli gezinme, tarayıcı verilerini temizleme veya farklı cihaz kullanma kaydı etkiler. Kayıt kullanılamıyorsa ekranda bildirilir. **Kodumu indir** ile `.py` dosyası alınabilir; öğrencinin dosya işlemlerini kodlaması gerekmez.

**Baştan başla** onaydan sonra yalnızca bu uygulamanın kodunu ve ilerlemesini sıfırlar. Önceki haftalar etkilenmez.

## Dosyalar

- `hafta12.js`: arayüz, ilerleme, kayıt ve bina görünümü.
- `hafta12.css`: sade, duyarlı görünüm.
- `hafta12-ders.js`: başlangıç kodu ve görev açıklamaları.
- `hafta12-py.js`: Pyodide Worker; çalıştırma başına temiz öğrenci alanı, 8 saniye sınırı.
- `hafta12-kontrol.py`: tarayıcıda çalışan davranış kontrolleri ve senaryo kaydı.
- `hafta12-local.cjs` / `hafta12-sunum.cjs`: isteğe bağlı statik yerel önizleme.

Önceki hacker/polis sürümü `_gizli` altına arşivlenir; yeni sayfa bu modülleri yüklemez. Önceki haftaların Firebase bağlantısı ve kuralları korunur. Bu hafta için Cloud Functions veya Blaze planı gerekmez.

## Geliştirme doğrulaması

```sh
python3 -m unittest discover -s tests -p 'test_hafta12.py' -v
```

Kontrollerin doğru çözümleri kabul ettiği ve ortak liste, kapasite sınırı, yanlış yönlendirme ve erken kuyruk silme gibi hataları yakaladığı sınanır. Altıncı aşamada toplam 18 davranış kontrolü çalışır. Referans çözüm `tests/hafta12_ornek.py` içindedir; öğrenci ekranında yüklenmez. `tests`, `_gizli`, `.git` ve öğretmen dosyaları statik yayıma dahil edilmemelidir.

## Okul numarasıyla PDF teslimi

**PDF çıktısı al** düğmesi yalnızca altıncı aşamada, altı aşamanın kontrolleri geçtikten sonra açılır. Kod düzenlenirse yeniden kilitlenir. PDF alınmadan önce güncel kod 18 davranış kontrolünden tekrar geçirilir; başarısızsa çıktı verilmez.

Önceki haftaların ortak PDF modülü kullanılır. Ad, soyad ve 3–15 rakamdan oluşan okul numarası zorunludur. Numara metin olarak korunur; baştaki sıfırlar silinmez. Dosya adı `OKULNO-ad-soyad-hafta12-asansor.pdf` biçimindedir. Kimlik her sayfanın başında bulunur. PDF; koddan çıkarılan sınıf diyagramı, tam Python kodu ve son kontrol raporunu içerir. Bu, resmi kimlik doğrulaması veya merkezi bir teslim sistemi değildir; öğrenci indirilen dosyayı öğretmene iletir.
