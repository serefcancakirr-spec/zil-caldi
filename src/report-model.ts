// A report about a ready question, kept under reports/<id>. Pure.
export const KINDS = { answer: 'Doğru cevap yanlış', explanation: 'Açıklama yanlış', typo: 'Yazım hatası', unclear: 'Soru anlaşılmıyor', level: 'Sınıfa ya da konuya uygun değil', other: 'Başka' };
export type Kind = keyof typeof KINDS;
export const NOTE_MAX = 300;
export type Report = { uid: string; kind: Kind; pool: string; prompt: string; theme: string; outcome?: string; note?: string; at: number };

/** The list to paste into a chat: no names and no account codes. */
export const reportText = (rows: Array<Report & { place: string }>): string =>
  [
    `Zil Çaldı: ${rows.length} soru bildirildi. Kontrol edip düzelt.`,
    ...rows.map((r, i) => [`${i + 1}) ${KINDS[r.kind] ?? r.kind}`, `Yer: ${r.place} (${r.pool})`, `Soru: ${r.prompt}`, ...(r.note ? [`Öğretmenin notu: ${r.note}`] : [])].join('\n')),
  ].join('\n\n');
