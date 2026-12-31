// The short guide for teachers (#/nasil): open to everyone, no sign-in.
import { goHome } from './back.tsx';
import { Brand } from './look.tsx';

const STEPS: [string, string][] = [
  ['Oyunu tabletinde aç', 'Sınıfı, dersi ve yazılıda çıkacak konuları seç. Kendi sorularını da yazıp ekleyebilirsin, istersen fotoğrafıyla. İstersen sınıfı takımlara ayır, araya eğlence soruları koy. Bütün oyun eğlence olsun istersen en üstte “Eğlence”yi seç. “Oyunu aç” düğmesine dokun.'],
  ['Tahtayı hazırla', 'Tahtanın tarayıcısında tablette yazan adresi aç, 6 rakamlı kodu yaz.'],
  ['Öğrenciler katılsın', 'Tahtadaki karekodu okutup takma ad yazarlar. Hesap açmazlar, gerçek adlarını yazmazlar.'],
  ['Zili çal', 'Soru tahtada, cevap düğmeleri telefonda. Oyunu tabletten sen ilerletirsin.'],
  ['Sonuca bak', 'Sınıfın zorlandığı öğrenme çıktılarını gör, onlardan yeni oyun hazırla ya da sonucu PDF yap. Hatalı bir soru görürsen cevabın altından bildir.'],
];
export const Help = () => (
  <main className="page narrow">
    <Brand back={() => (history.length > 1 ? history.back() : goHome())} />
    <h1>Nasıl kullanılır?</h1>
    <ol className="steps">
      {STEPS.map(([title, text], i) => (
        <li className="card" key={title}>
          <span className="letter" aria-hidden="true">
            {i + 1}
          </span>
          <span>
            <strong>{title}</strong>
            <br />
            {text}
          </span>
        </li>
      ))}
    </ol>
    <p>Tahta yoksa öğrenciler karekodu tabletinden okutabilir. Oyunu kapatınca takma adlar ve puanlar silinir.</p>
  </main>
);
