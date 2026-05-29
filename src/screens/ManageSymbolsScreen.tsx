import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useCallback, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';

import SymbolCard from '../components/SymbolCard';
import { childProfiles, deleteSymbolCard, getSymbolsForChild } from '../data/localData';
import { RootStackParamList } from '../navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'ManageSymbols'>;

export default function ManageSymbolsScreen({ navigation, route }: Props) {
  const selectedChild = childProfiles.find((child) => child.id === route.params.childId);
  const [childSymbols, setChildSymbols] = useState(() =>
    getSymbolsForChild(route.params.childId).sort((first, second) => first.order - second.order),
  );

  useFocusEffect(
    useCallback(() => {
      setChildSymbols(
        getSymbolsForChild(route.params.childId).sort(
          (first, second) => first.order - second.order,
        ),
      );
    }, [route.params.childId]),
  );

  const handleDelete = (symbolId: string) => {
    Alert.alert('حذف الرمز', 'هل أنت متأكد أنك تريد حذف هذا الرمز؟', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          deleteSymbolCard(symbolId);
          setChildSymbols((current) => current.filter((symbol) => symbol.id !== symbolId));
        },
      },
    ]);
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.childCard}>
        <Text style={styles.childText}>الطفل: {selectedChild ? selectedChild.name : 'غير موجود'}</Text>
      </View>

      <Pressable
        style={styles.addButton}
        onPress={() => navigation.navigate('AddEditSymbol', { childId: route.params.childId })}
      >
        <Text style={styles.addButtonText}>إضافة رمز جديد</Text>
      </Pressable>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>الرموز</Text>
        <View style={styles.symbolGrid}>
          {childSymbols.map((symbol) => (
            <View key={symbol.id} style={styles.symbolItem}>
              <View style={styles.symbolCardContainer}>
                <SymbolCard
                  symbol={symbol}
                  onPress={() =>
                    navigation.navigate('AddEditSymbol', {
                      childId: route.params.childId,
                      symbolId: symbol.id,
                    })
                  }
                />

                <View style={styles.actionRow}>
                  <Pressable
                    style={styles.actionButton}
                    onPress={() =>
                      navigation.navigate('AddEditSymbol', {
                        childId: route.params.childId,
                        symbolId: symbol.id,
                      })
                    }
                  >
                    <Text style={styles.actionButtonText}>تعديل ✎</Text>
                  </Pressable>
                  <Pressable
                    style={[styles.actionButton, styles.deleteButton]}
                    onPress={() => handleDelete(symbol.id)}
                  >
                    <Text style={[styles.actionButtonText, styles.deleteButtonText]}>حذف ×</Text>
                  </Pressable>
                </View>
              </View>
            </View>
          ))}
        </View>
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
  childCard: {
    backgroundColor: '#f3f4f6',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  childText: {
    color: '#111827',
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  addButton: {
    backgroundColor: '#111827',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  addButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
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
  symbolGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -6,
  },
  symbolItem: {
    width: '50%',
    paddingHorizontal: 6,
    paddingTop: 4,
    marginBottom: 12,
    alignSelf: 'flex-start',
  },
  symbolCardContainer: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 16,
    padding: 8,
    gap: 8,
    alignSelf: 'flex-start',
  },
  actionRow: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    flex: 1,
    backgroundColor: '#f3f4f6',
    borderRadius: 10,
    paddingVertical: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  actionButtonText: {
    color: '#111827',
    fontSize: 12,
    fontWeight: '700',
  },
  deleteButton: {
    backgroundColor: '#fee2e2',
    borderColor: '#fecaca',
  },
  deleteButtonText: {
    color: '#b91c1c',
  },
});