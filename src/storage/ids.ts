/** A new ID that is never reused and never holds Arabic text (C1). */
export function newId(kind: 'profile' | 'word' | 'page' | 'phrase' | 'file') {
  const random = Math.random().toString(36).slice(2, 10).padEnd(8, '0');
  return `${kind}-${Date.now().toString(36)}-${random}`;
}
