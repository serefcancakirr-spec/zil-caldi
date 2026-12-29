// Doğru / Yanlış questions written for this app, by file. More come in a later stage (samples first).
export type TrueFalse = { theme: string; type: 'tf'; prompt: string; options: string[]; correct: 0 | 1; explanation: string; outcome?: string };
const tf = (theme: string, prompt: string, isTrue: boolean, explanation: string): TrueFalse => ({ theme, type: 'tf', prompt, options: ['Doğru', 'Yanlış'], correct: isTrue ? 0 : 1, explanation });

export const TRUE_FALSE: Record<string, TrueFalse[]> = {
  '8-fen': [
    tf('Elektrik Yükleri ve Elektrik Enerjisi', 'Aynı cins elektrik yükleri birbirini iter.', true, 'Aynı cins yükler birbirini iter, zıt cins yükler birbirini çeker.'),
    tf('Mevsimler ve İklim', 'Mevsimlerin nedeni, Dünya’nın Güneş’e olan uzaklığının değişmesidir.', false, 'Mevsimler, Dünya’nın eksen eğikliği ve Güneş etrafında dolanması sonucu oluşur.'),
  ],
  '8-matematik': [
    tf('Kareköklü İfadeler', '√72 = 6√2', true, '72 = 36 · 2 ve √36 = 6’dır. Bu yüzden √72 = 6√2.'),
    tf('Üçgenler', 'Kenarları 2 cm, 3 cm ve 6 cm olan bir üçgen çizilebilir.', false, 'Her kenar, diğer ikisinin toplamından küçük olmalıdır. 2 + 3, 6’dan küçüktür.'),
  ],
};
