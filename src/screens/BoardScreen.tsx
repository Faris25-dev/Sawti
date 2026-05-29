import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import * as Speech from 'expo-speech';

import SymbolCard from '../components/SymbolCard';
import { categories, childProfiles, symbolCards } from '../data';
import { RootStackParamList } from '../navigation';
import type { SymbolCard as SymbolCardType } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Board'>;

export default function BoardScreen({ navigation, route }: Props) {
  const selectedChild = childProfiles.find((child) => child.id === route.params.childId);
  const gridColumns = selectedChild?.gridColumns ?? 3;
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [selectedSymbols, setSelectedSymbols] = useState<SymbolCardType[]>([]);
  const childSymbols = symbolCards
    .filter((symbol) => symbol.childId === route.params.childId)
    .filter((symbol) => selectedCategoryId === null || symbol.categoryId === selectedCategoryId)
    .sort((first, second) => first.order - second.order);
  const sentenceText =
    selectedSymbols.length > 0
      ? selectedSymbols.map((symbol) => symbol.wordArabic).join(' ')
      : 'الجملة ستظهر هنا';

  const handleSpeak = () => {
    if (selectedSymbols.length === 0) {
      return;
    }

    Speech.speak(selectedSymbols.map((symbol) => symbol.wordArabic).join(' '), {
      language: 'ar',
    });
  };

  return (
    <View style={styles.screen}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>
          <View style={styles.childInfoCard}>
            <Text style={styles.childInfoText}>
              الطفل: {selectedChild ? selectedChild.name : 'غير موجود'}
            </Text>
            <Text style={styles.childInfoText}>الأعمدة: {gridColumns}</Text>
          </View>

          <View style={styles.sentenceSection}>
            <View style={styles.sentenceBar}>
              <Text style={styles.sentenceText}>{sentenceText}</Text>
            </View>
            <View style={styles.controlsRow}>
              <Pressable
                style={styles.speakButton}
                onPress={handleSpeak}
                disabled={selectedSymbols.length === 0}
              >
                <Text style={styles.speakButtonText}>Speak</Text>
              </Pressable>
              <Pressable
                style={styles.undoButton}
                onPress={() => setSelectedSymbols((current) => current.slice(0, -1))}
                disabled={selectedSymbols.length === 0}
              >
                <Text style={styles.undoButtonText}>Undo</Text>
              </Pressable>
              <Pressable
                style={styles.clearButton}
                onPress={() => setSelectedSymbols([])}
                disabled={selectedSymbols.length === 0}
              >
                <Text style={styles.clearButtonText}>Clear</Text>
              </Pressable>
            </View>
            <Pressable
              style={styles.manageButton}
              onPress={() => navigation.navigate('ManageSymbols', { childId: route.params.childId })}
            >
              <Text style={styles.manageButtonText}>إدارة الرموز</Text>
            </Pressable>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>التصنيفات</Text>
            <Text style={styles.categoryHint}>اسحب لاختيار التصنيف</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.pills}
            >
              <Pressable
                style={[styles.pill, selectedCategoryId === null && styles.pillSelected]}
                onPress={() => setSelectedCategoryId(null)}
              >
                <Text
                  style={[styles.pillText, selectedCategoryId === null && styles.pillTextSelected]}
                >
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
            <Text style={styles.sectionTitle}>الرموز</Text>
            <View style={styles.symbolGrid}>
              {childSymbols.map((symbol) => (
                <View
                  key={symbol.id}
                  style={[styles.symbolCard, { width: `${100 / gridColumns}%` }]}
                >
                  <SymbolCard
                    symbol={symbol}
                    onPress={() => setSelectedSymbols((current) => [...current, symbol])}
                  />
                </View>
              ))}
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollView: {
    width: '100%',
    flex: 1,
  },
  scrollContent: {
    paddingVertical: 16,
  },
  content: {
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    paddingHorizontal: 16,
    gap: 18,
  },
  childInfoCard: {
    backgroundColor: '#f3f4f6',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 16,
    gap: 6,
  },
  childInfoText: {
    color: '#111827',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  sentenceSection: {
    gap: 10,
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
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  sentenceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  controlsRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
  },
  speakButton: {
    backgroundColor: '#dbeafe',
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  speakButtonText: {
    color: '#1d4ed8',
    fontSize: 14,
    fontWeight: '700',
  },
  manageButton: {
    alignSelf: 'flex-end',
    backgroundColor: '#f3f4f6',
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  manageButtonText: {
    color: '#111827',
    fontSize: 14,
    fontWeight: '700',
  },
  undoButton: {
    backgroundColor: '#e5e7eb',
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  undoButtonText: {
    color: '#111827',
    fontSize: 14,
    fontWeight: '700',
  },
  clearButton: {
    backgroundColor: '#e5e7eb',
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  clearButtonText: {
    color: '#111827',
    fontSize: 14,
    fontWeight: '700',
  },
  section: {
    width: '100%',
    gap: 10,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  pills: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 4,
    paddingVertical: 4,
  },
  pill: {
    backgroundColor: '#f3f4f6',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 999,
    paddingVertical: 10,
    paddingHorizontal: 18,
    flexShrink: 0,
    alignSelf: 'flex-start',
  },
  pillSelected: {
    backgroundColor: '#111827',
    borderColor: '#111827',
  },
  pillText: {
    color: '#111827',
    fontSize: 14,
    fontWeight: '600',
    includeFontPadding: false,
  },
  pillTextSelected: {
    color: '#fff',
  },
  categoryHint: {
    marginTop: 0,
    color: '#6b7280',
    fontSize: 12,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  symbolGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -6,
  },
  symbolCard: {
    marginBottom: 12,
  },
});