# Geliştirme doğrulaması için örnek çözüm; öğrenci sayfasında yüklenmez.
class Asansor:
    def __init__(self, ad, kapasite=4, en_ust_kat=5):
        self.ad = ad
        self.kapasite = kapasite
        self.en_ust_kat = en_ust_kat
        self.kat = 0
        self.yolcu = 0
        self.cagrilar = []

    def kat_degistir(self, hedef):
        if type(hedef) is not int or not 0 <= hedef <= self.en_ust_kat:
            raise ValueError("Geçersiz kat")
        self.kat = hedef

    def yolcu_al(self, adet):
        if type(adet) is not int or adet <= 0 or self.yolcu + adet > self.kapasite:
            raise ValueError("Geçersiz yolcu alma")
        self.yolcu += adet

    def yolcu_indir(self, adet):
        if type(adet) is not int or adet <= 0 or adet > self.yolcu:
            raise ValueError("Geçersiz yolcu indirme")
        self.yolcu -= adet

    def cagri_ekle(self, hedef):
        if type(hedef) is not int or not 0 <= hedef <= self.en_ust_kat:
            raise ValueError("Geçersiz çağrı")
        if hedef not in self.cagrilar:
            self.cagrilar.append(hedef)

    def siradaki_cagri(self):
        if not self.cagrilar:
            return None
        hedef = self.cagrilar[0]
        self.kat_degistir(hedef)
        self.cagrilar.pop(0)
        return hedef


class Bina:
    def __init__(self, asansorler):
        if not asansorler:
            raise ValueError("En az bir asansör gerekli")
        self.asansorler = asansorler

    def cagri_yonlendir(self, hedef):
        if type(hedef) is not int:
            raise ValueError("Geçersiz hedef")
        adaylar = [a for a in self.asansorler if 0 <= hedef <= a.en_ust_kat]
        if not adaylar:
            raise ValueError("Hedef kata gidebilen asansör yok")
        secilen = min(adaylar, key=lambda a: abs(a.kat - hedef))
        secilen.cagri_ekle(hedef)
        return secilen
