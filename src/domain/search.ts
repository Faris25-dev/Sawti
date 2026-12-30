/** Search only. The saved text never changes (C14). */
export function normalizeArabic(text: string): string {
  return text
    .normalize('NFC')
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

export function matchesSearch(text: string, query: string): boolean {
  return normalizeArabic(text).includes(normalizeArabic(query));
}
