import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { SymbolCard as SymbolCardType } from '../types';

type Props = {
  symbol: SymbolCardType;
  onPress?: () => void;
};

export default function SymbolCard({ symbol, onPress }: Props) {
  return (
    <Pressable
      style={styles.card}
      onPress={onPress}
      accessibilityLabel={symbol.wordArabic}
    >
      <View style={styles.square} />
      <Text style={styles.arabic}>{symbol.wordArabic}</Text>
      {symbol.wordEnglish ? <Text style={styles.english}>{symbol.wordEnglish}</Text> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    paddingHorizontal: 6,
    marginBottom: 12,
  },
  square: {
    aspectRatio: 1,
    width: '100%',
    backgroundColor: '#e5e7eb',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#d1d5db',
    marginBottom: 8,
  },
  arabic: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    textAlign: 'center',
  },
  english: {
    marginTop: 4,
    fontSize: 12,
    color: '#6b7280',
    textAlign: 'center',
  },
});