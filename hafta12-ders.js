/* 12. hafta: tek öğrenci, tek Python dosyası, altı aşamalı asansör sistemi. */
window.H12Ders = {
  starter: `class Asansor:
    def __init__(self, ad, kapasite=4, en_ust_kat=5):
        # 1. aşama: nesnenin başlangıç özelliklerini tanımla.
        pass

    def kat_degistir(self, hedef):
        # 2. aşama: geçersiz kat için ValueError yükselt.
        pass

    def yolcu_al(self, adet):
        # 3. aşama: kapasiteyi aşmadan yolcu al.
        pass

    def yolcu_indir(self, adet):
        # 3. aşama: kabindeki yolcudan fazlasını indirme.
        pass

    def cagri_ekle(self, hedef):
        # 4. aşama: geçerli ve tekrarsız bir çağrı kuyruğu oluştur.
        pass

    def siradaki_cagri(self):
        # 5. aşama: sıradaki kata git; ulaştığın katı döndür.
        pass


class Bina:
    def __init__(self, asansorler):
        # 6. aşama: kendisine verilen asansör nesnelerini sakla.
        pass

    def cagri_yonlendir(self, hedef):
        # 6. aşama: en yakın asansöre çağrı ekle, nesneyi döndür.
        pass
`,
  stages: [
    {title:'Kabin doğuyor', concept:'Sınıf ve nesne durumu', method:'__init__',
      brief:'Altı katlı bir binanın asansörünü kuruyorsun. İlk iş, her kabinin kendine ait durumunu oluşturmak.',
      rules:['Asansor(ad, kapasite=4, en_ust_kat=5) parametrelerini self.ad, self.kapasite ve self.en_ust_kat üzerinde sakla.','Başlangıçta self.kat = 0, self.yolcu = 0 ve self.cagrilar = [] olsun.','Farklı kabinlerin özellikleri ve çağrı listeleri birbirinden bağımsız olsun.'],
      example:'a = Asansor("A")\nb = Asansor("B", 6, 8)\nprint(a.kat, a.yolcu)  # 0 0\nprint(b.kapasite)      # 6',
      hint:'Nesneye ait bilgileri __init__ içinde self ile oluştur. Her nesnenin kendi listesi için self.cagrilar = [] yazılır.',
      question:'cagrilar listesini sınıfın en üstünde tanımlarsan iki kabin birbirini nasıl etkileyebilir?'},
    {title:'Katlar arasında', concept:'Metotlar ve istisnalar', method:'kat_degistir',
      brief:'Kabin artık hareket edebilmeli. Ama binanın dışında bir kata gidemez.',
      rules:['kat_degistir(hedef), hedef geçerliyse self.kat değerini güncellesin.','Yalnızca 0 ile self.en_ust_kat arasındaki tam sayılar geçerli. bool değerlerini de kabul etme.','Geçersiz hedefte ValueError yükselt; kabinin önceki katı değişmesin.'],
      example:'a = Asansor("A")\na.kat_degistir(3)\nprint(a.kat)  # 3\na.kat_degistir(9)  # ValueError',
      hint:'Önce hedefi doğrula, sonra nesnenin durumunu değiştir. Tam sayı kontrolü için type(hedef) is int kullanabilirsin.',
      question:'self.kat değerini doğrulamadan önce değiştirirsen hata yakalansa bile nesne hangi durumda kalır?'},
    {title:'Kapılar kapanmadan', concept:'Kapsülleme ve geçerli durum', method:'yolcu_al',
      brief:'Her kabinin bir yolcu sınırı var. Yolcu almak ve indirmek, nesnenin durumunu bozmamalı.',
      rules:['yolcu_al(adet) kabindeki yolcu sayısını artırsın; kapasite aşılmasın.','yolcu_indir(adet) yolcu sayısını azaltsın; içeridekinden fazlası indirilemesin.','Adet pozitif bir tam sayı olmalı. Geçersiz işlemde ValueError yükselt ve yolcu sayısını koru.'],
      example:'a = Asansor("A", 4)\na.yolcu_al(3)\na.yolcu_indir(1)\nprint(a.yolcu)  # 2\na.yolcu_al(3)   # ValueError',
      hint:'Her iki metotta da önce adet kontrolünü yap. Sonra işlemin sonucu 0–kapasite aralığında kalıyor mu diye bak.',
      question:'Üç yolcu varken beş yolcu indirme isteğini sessizce sıfıra tamamlamak neden hatayı gizler?'},
    {title:'Çağrılar sıraya giriyor', concept:'Nesnenin içinde koleksiyon', method:'cagri_ekle',
      brief:'Kat düğmelerine peş peşe basılıyor. Kabin çağrıları unutmasın, aynı çağrıyı iki kez de kaydetmesin.',
      rules:['cagri_ekle(hedef), geçerli bir hedefi self.cagrilar listesinin sonuna eklesin.','Listede zaten varsa yeniden ekleme. Bulunulan kata gelen çağrı da bir kez sıraya alınabilir.','Geçersiz hedefte ValueError yükselt. Çağrı eklemek kabini hareket ettirmesin.'],
      example:'a = Asansor("A")\na.cagri_ekle(4)\na.cagri_ekle(1)\na.cagri_ekle(4)\nprint(a.cagrilar)  # [4, 1]',
      hint:'Kat doğrulaması hareket metodundakiyle aynı kuralı kullanır. Ancak doğrulamak için kat_degistir çağırma; bu aşamada kabin yerinde kalmalı.',
      question:'Çağrı doğrulamak için kat_degistir kullanırsan bekleyen çağrılarla kabinin konumu arasında ne olur?'},
    {title:'Bir isteği tamamla', concept:'Metotların birlikte çalışması', method:'siradaki_cagri',
      brief:'Çağrı kuyruğunu çalışan bir servise dönüştür. İlk gelen çağrı önce karşılanmalı.',
      rules:['siradaki_cagri(), listenin ilk hedefine kat_degistir metodunu kullanarak gitsin.','Başarıyla ulaşılan çağrıyı listeden çıkarsın ve ulaşılan katı döndürsün.','Liste boşsa None döndürsün. Hareket hata verirse çağrı listede kalsın.'],
      example:'a = Asansor("A")\na.cagri_ekle(4)\na.cagri_ekle(1)\nprint(a.siradaki_cagri())  # 4\nprint(a.cagrilar)         # [1]',
      hint:'Önce ilk hedefe bak, sonra hareket et, ancak işlem başarılı olursa hedefi listeden çıkar. pop(0) işlemini çok erken yapma.',
      question:'Hedefi listeden sildikten sonra hareket başarısız olursa sistem hangi bilgiyi kaybetmiş olur?'},
    {title:'İki kabin, tek bina', concept:'Bileşim ve nesneler arası iletişim', method:'cagri_yonlendir',
      brief:'Artık binada iki asansör var. Bina kabinlerin işini devralmaz; doğru kabine doğru isteği gönderir.',
      rules:['Bina(asansorler), verilen nesneleri self.asansorler içinde saklasın. En az bir asansör verilmeli; boş listeye ValueError yükselt.','cagri_yonlendir(hedef), hedef katın geçerli olduğu kabinler arasından en yakınını seçsin. Uzaklık eşitse listedeki ilk kabin seçilsin.','Seçilen kabinin cagri_ekle metodunu çağır ve kabin nesnesini döndür. Yönlendirme kabini hemen hareket ettirmesin.','Hedef hiçbir kabin için geçerli değilse ValueError yükselt; hiçbir kuyruğu değiştirme.'],
      example:'a = Asansor("A")\nb = Asansor("B")\nb.kat_degistir(5)\nbina = Bina([a, b])\nsecilen = bina.cagri_yonlendir(4)\nprint(secilen.ad)  # B\nprint(b.cagrilar)  # [4]',
      hint:'Geçerli adayları filtrele. min(adaylar, key=lambda a: abs(a.kat - hedef)) en yakın nesneyi verir. min eşitlikte ilk nesneyi korur.',
      question:'Bina neden katı doğrudan değiştirmek yerine seçilen nesnenin cagri_ekle metodunu çağırmalı?'}
  ]
};
