# Zil Çaldı

Sınıfta birlikte oynanan canlı soru yarışması. Öğretmen tabletinden yönetir, soru tahtada görünür, öğrenciler kendi
telefon ya da tabletlerinden kodla katılıp cevap verir. Öğrenciler hesap açmaz, yalnızca takma ad yazar.

- Sorular sınıfa, derse, temaya ve öğrenme çıktısına göre seçilir (yazılı çalışması için).
- Oyun sonunda öğretmen, sınıfın hangi öğrenme çıktılarında zorlandığını görür.
- Öğrenciler oyun yokken tek başına çalışabilir; yanlışları yalnızca kendi cihazında durur.
- Oyun kapatılınca takma adlar, cevaplar ve puanlar silinir.

Bir okulun AI Kulübü tarafından hazırlanıyor. Sorular MEB tarafından hazırlanmamış ve onaylanmamıştır.

## Geliştirme

`pnpm install`, sonra `bash tests/run-tests.sh` (Node 22+, Java 21+, Playwright). Testler Firebase hesabı kullanmaz.
