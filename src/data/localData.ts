import type { ChildProfile, Category, SymbolCard } from '../types';

export const childProfiles: ChildProfile[] = [
  {
    id: 'child-1',
    name: 'أحمد',
    age: 6,
    gridColumns: 3,
  },
  {
    id: 'child-2',
    name: 'مريم',
    age: 8,
    gridColumns: 4,
  },
];

export const categories: Category[] = [
  { id: 'category-food', nameArabic: 'الطعام', nameEnglish: 'Food', order: 1 },
  { id: 'category-drinks', nameArabic: 'المشروبات', nameEnglish: 'Drinks', order: 2 },
  { id: 'category-feelings', nameArabic: 'المشاعر', nameEnglish: 'Feelings', order: 3 },
  { id: 'category-people', nameArabic: 'الأشخاص', nameEnglish: 'People', order: 4 },
  { id: 'category-actions', nameArabic: 'الأفعال', nameEnglish: 'Actions', order: 5 },
  { id: 'category-places', nameArabic: 'الأماكن', nameEnglish: 'Places', order: 6 },
];

export const symbolCards: SymbolCard[] = [
  {
    id: 'symbol-i-child-1',
    childId: 'child-1',
    categoryId: 'category-people',
    wordArabic: 'أنا',
    wordEnglish: 'I',
    speechTextArabic: 'أنا',
    order: 1,
  },
  {
    id: 'symbol-want-child-1',
    childId: 'child-1',
    categoryId: 'category-actions',
    wordArabic: 'أريد',
    wordEnglish: 'Want',
    speechTextArabic: 'أريد',
    order: 2,
  },
  {
    id: 'symbol-water-child-1',
    childId: 'child-1',
    categoryId: 'category-drinks',
    wordArabic: 'ماء',
    wordEnglish: 'Water',
    speechTextArabic: 'ماء',
    order: 3,
  },
  {
    id: 'symbol-food-child-1',
    childId: 'child-1',
    categoryId: 'category-food',
    wordArabic: 'أكل',
    wordEnglish: 'Food',
    speechTextArabic: 'أكل',
    order: 4,
  },
  {
    id: 'symbol-mom-child-1',
    childId: 'child-1',
    categoryId: 'category-people',
    wordArabic: 'أمي',
    wordEnglish: 'Mom',
    speechTextArabic: 'أمي',
    order: 5,
  },
  {
    id: 'symbol-happy-child-1',
    childId: 'child-1',
    categoryId: 'category-feelings',
    wordArabic: 'سعيد',
    wordEnglish: 'Happy',
    speechTextArabic: 'سعيد',
    order: 6,
  },
  {
    id: 'symbol-play-child-1',
    childId: 'child-1',
    categoryId: 'category-actions',
    wordArabic: 'ألعب',
    wordEnglish: 'Play',
    speechTextArabic: 'ألعب',
    order: 7,
  },
  {
    id: 'symbol-go-child-1',
    childId: 'child-1',
    categoryId: 'category-places',
    wordArabic: 'أذهب',
    wordEnglish: 'Go',
    speechTextArabic: 'أذهب',
    order: 8,
  },
  {
    id: 'symbol-water-child-2',
    childId: 'child-2',
    categoryId: 'category-drinks',
    wordArabic: 'ماء',
    wordEnglish: 'Water',
    speechTextArabic: 'ماء',
    order: 1,
  },
  {
    id: 'symbol-happy-child-2',
    childId: 'child-2',
    categoryId: 'category-feelings',
    wordArabic: 'سعيد',
    wordEnglish: 'Happy',
    speechTextArabic: 'سعيد',
    order: 2,
  },
  {
    id: 'symbol-go-child-2',
    childId: 'child-2',
    categoryId: 'category-places',
    wordArabic: 'أذهب',
    wordEnglish: 'Go',
    speechTextArabic: 'أذهب',
    order: 3,
  },
];

export function getSymbolsForChild(childId: string): SymbolCard[] {
  return symbolCards.filter((symbol) => symbol.childId === childId);
}

export function getSymbolById(symbolId: string): SymbolCard | undefined {
  return symbolCards.find((symbol) => symbol.id === symbolId);
}

export function addSymbolCard(symbol: SymbolCard) {
  symbolCards.push(symbol);
}

export function updateSymbolCard(symbolId: string, updatedSymbol: SymbolCard) {
  const index = symbolCards.findIndex((symbol) => symbol.id === symbolId);

  if (index === -1) {
    return;
  }

  symbolCards[index] = updatedSymbol;
}

export function deleteSymbolCard(symbolId: string) {
  const index = symbolCards.findIndex((symbol) => symbol.id === symbolId);

  if (index === -1) {
    return;
  }

  symbolCards.splice(index, 1);
}