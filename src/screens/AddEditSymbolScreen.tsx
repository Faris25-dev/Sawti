import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import SymbolCard from '../components/SymbolCard';
import {
  addSymbolCard,
  categories,
  childProfiles,
  getSymbolById,
  updateSymbolCard,
} from '../data/localData';
import { RootStackParamList } from '../navigation';
import type { SymbolCard as SymbolCardType } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'AddEditSymbol'>;

export default function AddEditSymbolScreen({ navigation, route }: Props) {
  const selectedChild = childProfiles.find((child) => child.id === route.params.childId);
  const existingSymbol = route.params.symbolId ? getSymbolById(route.params.symbolId) : undefined;
  const isEditMode = Boolean(existingSymbol);
  const [arabicWord, setArabicWord] = useState(existingSymbol?.wordArabic ?? '');
  const [englishWord, setEnglishWord] = useState(existingSymbol?.wordEnglish ?? '');
  const [selectedCategoryId, setSelectedCategoryId] = useState(
    existingSymbol?.categoryId ?? categories[0]?.id ?? '',
  );

  const previewSymbol = useMemo<SymbolCardType>(
    () => ({
      id: 'preview-symbol',
      childId: route.params.childId,
      categoryId: selectedCategoryId,
      wordArabic: arabicWord.trim() || 'معاينة الرمز',
      wordEnglish: englishWord.trim() || undefined,
      speechTextArabic: arabicWord.trim(),
      order: 0,
    }),
    [arabicWord, englishWord, route.params.childId, selectedCategoryId],
  );

  const handleSave = () => {
    const trimmedArabicWord = arabicWord.trim();

    if (!trimmedArabicWord) {
      return;
    }

    if (existingSymbol) {
      updateSymbolCard(existingSymbol.id, {
        ...existingSymbol,
        childId: route.params.childId,
        categoryId: selectedCategoryId,
        wordArabic: trimmedArabicWord,
        wordEnglish: englishWord.trim() || undefined,
        speechTextArabic: trimmedArabicWord,
      });
    } else {
      const newSymbol: SymbolCardType = {
        id: `symbol-${Date.now()}`,
        childId: route.params.childId,
        categoryId: selectedCategoryId,
        wordArabic: trimmedArabicWord,
        wordEnglish: englishWord.trim() || undefined,
        speechTextArabic: trimmedArabicWord,
        order: Date.now(),
      };

      addSymbolCard(newSymbol);
    }

    navigation.goBack();
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.headerCard}>
        <Text style={styles.modeTitle}>{isEditMode ? 'تعديل رمز' : 'إضافة رمز جديد'}</Text>
        <Text style={styles.headerText}>
          الطفل: {selectedChild ? selectedChild.name : 'غير موجود'}
        </Text>
        <Text style={styles.headerText}>Child ID: {route.params.childId}</Text>
        {isEditMode && route.params.symbolId ? (
          <Text style={styles.headerText}>Symbol ID: {route.params.symbolId}</Text>
        ) : null}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>الرمز العربي *</Text>
        <TextInput
          style={styles.input}
          value={arabicWord}
          onChangeText={setArabicWord}
          placeholder="اكتب الكلمة العربية"
          placeholderTextColor="#9ca3af"
          textAlign="right"
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>الرمز الإنجليزي</Text>
        <TextInput
          style={styles.input}
          value={englishWord}
          onChangeText={setEnglishWord}
          placeholder="Optional"
          placeholderTextColor="#9ca3af"
          textAlign="right"
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>التصنيف</Text>
        <View style={styles.categoryWrap}>
          {categories.map((category) => {
            const isSelected = category.id === selectedCategoryId;

            return (
              <Pressable
                key={category.id}
                style={[styles.categoryButton, isSelected && styles.categoryButtonSelected]}
                onPress={() => setSelectedCategoryId(category.id)}
              >
                <Text
                  style={[
                    styles.categoryButtonText,
                    isSelected && styles.categoryButtonTextSelected,
                  ]}
                >
                  {category.nameArabic}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>المعاينة</Text>
        <View style={styles.previewBox}>
          <View style={styles.previewCardWrap}>
            <SymbolCard symbol={previewSymbol} />
          </View>
        </View>
      </View>

      <View style={styles.actionsRow}>
        <Pressable style={styles.cancelButton} onPress={() => navigation.goBack()}>
          <Text style={styles.cancelButtonText}>Cancel</Text>
        </Pressable>
        <Pressable style={styles.saveButton} onPress={handleSave}>
          <Text style={styles.saveButtonText}>{isEditMode ? 'Update' : 'Save'}</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#fff',
  },
  content: {
    padding: 16,
    gap: 16,
  },
  headerCard: {
    backgroundColor: '#f3f4f6',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 14,
    padding: 16,
    gap: 6,
  },
  modeTitle: {
    color: '#111827',
    fontSize: 18,
    fontWeight: '800',
    textAlign: 'right',
    writingDirection: 'rtl',
    marginBottom: 2,
  },
  headerText: {
    color: '#111827',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  section: {
    gap: 10,
  },
  sectionTitle: {
    color: '#111827',
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  input: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    color: '#111827',
    backgroundColor: '#fff',
  },
  categoryWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryButton: {
    backgroundColor: '#f3f4f6',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 999,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  categoryButtonSelected: {
    backgroundColor: '#111827',
    borderColor: '#111827',
  },
  categoryButtonText: {
    color: '#111827',
    fontSize: 14,
    fontWeight: '600',
  },
  categoryButtonTextSelected: {
    color: '#fff',
  },
  previewBox: {
    backgroundColor: '#f9fafb',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 14,
    padding: 12,
  },
  previewCardWrap: {
    width: 160,
    alignSelf: 'center',
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#e5e7eb',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#111827',
    fontSize: 16,
    fontWeight: '700',
  },
  saveButton: {
    flex: 1,
    backgroundColor: '#111827',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});