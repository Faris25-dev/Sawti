import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import ScreenPlaceholder from '../components/ScreenPlaceholder';
import { categories, childProfiles, symbolCards } from '../data';
import { RootStackParamList } from '../navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'Board'>;

export default function BoardScreen({ navigation, route }: Props) {
  const selectedChild = childProfiles.find((child) => child.id === route.params.childId);
  const gridColumns = selectedChild?.gridColumns ?? 3;
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const childSymbols = symbolCards
    .filter((symbol) => symbol.childId === route.params.childId)
    .filter((symbol) => selectedCategoryId === null || symbol.categoryId === selectedCategoryId)
    .sort((first, second) => first.order - second.order);

  return (
    <ScreenPlaceholder title="Board">
      <View style={styles.topSection}>
        <View style={styles.headerRow}>
          <Text style={styles.childName}>{selectedChild ? selectedChild.name : 'الطفل غير موجود'}</Text>
          <Pressable style={styles.backButton} onPress={() => navigation.goBack()}>
            <Text style={styles.backButtonText}>Back</Text>
          </Pressable>
        </View>

        <View style={styles.sentenceBar}>
          <Text style={styles.sentenceText}>الجملة ستظهر هنا</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Categories</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pills}>
          <Pressable
            style={[styles.pill, selectedCategoryId === null && styles.pillSelected]}
            onPress={() => setSelectedCategoryId(null)}
          >
            <Text style={[styles.pillText, selectedCategoryId === null && styles.pillTextSelected]}>
              الكل
            </Text>
          </Pressable>
          {categories.map((category) => (
            <Pressable
              key={category.id}
              style={[styles.pill, selectedCategoryId === category.id && styles.pillSelected]}
              onPress={() => setSelectedCategoryId(category.id)}
            >
              <Text
                style={[
                  styles.pillText,
                  selectedCategoryId === category.id && styles.pillTextSelected,
                ]}
              >
                {category.nameArabic}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Symbols</Text>
        <View style={styles.symbolGrid}>
          {childSymbols.map((symbol) => (
            <Pressable
              key={symbol.id}
              style={[styles.symbolCard, { width: `${100 / gridColumns}%` }]}
              onPress={() => console.log(symbol.wordArabic)}
            >
              <View style={styles.symbolSquare} />
              <Text style={styles.symbolArabic}>{symbol.wordArabic}</Text>
            </Pressable>
          ))}
        </View>
      </View>
    </ScreenPlaceholder>
  );
}

const styles = StyleSheet.create({
  topSection: {
    width: '100%',
    maxWidth: 360,
    gap: 12,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  childName: {
    fontSize: 22,
    fontWeight: '700',
    color: '#111827',
    flex: 1,
  },
  backButton: {
    backgroundColor: '#e5e7eb',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 10,
  },
  backButtonText: {
    color: '#111827',
    fontWeight: '600',
  },
  sentenceBar: {
    backgroundColor: '#111827',
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  sentenceText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
  },
  section: {
    width: '100%',
    maxWidth: 360,
    marginTop: 18,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 10,
  },
  pills: {
    flexDirection: 'row',
    gap: 8,
    paddingRight: 8,
  },
  pill: {
    backgroundColor: '#f3f4f6',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 999,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  pillSelected: {
    backgroundColor: '#111827',
    borderColor: '#111827',
  },
  pillText: {
    color: '#111827',
    fontSize: 14,
    fontWeight: '600',
  },
  pillTextSelected: {
    color: '#fff',
  },
  symbolGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -6,
  },
  symbolCard: {
    paddingHorizontal: 6,
    marginBottom: 12,
  },
  symbolSquare: {
    aspectRatio: 1,
    width: '100%',
    backgroundColor: '#e5e7eb',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#d1d5db',
    marginBottom: 8,
  },
  symbolArabic: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    textAlign: 'center',
  },
});