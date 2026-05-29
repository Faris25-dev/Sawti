import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import ScreenPlaceholder from '../components/ScreenPlaceholder';
import { childProfiles } from '../data';
import { RootStackParamList } from '../navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'ProfileSelect'>;

export default function ProfileSelectScreen({ navigation }: Props) {
  return (
    <ScreenPlaceholder title="Profile Select">
      <View style={styles.list}>
        {childProfiles.map((child) => (
          <Pressable
            key={child.id}
            style={styles.card}
            onPress={() => navigation.navigate('Board', { childId: child.id })}
          >
            <Text style={styles.cardTitle}>{child.name}</Text>
            {typeof child.age === 'number' ? <Text style={styles.cardMeta}>العمر: {child.age}</Text> : null}
            <Text style={styles.cardMeta}>الأعمدة: {child.gridColumns}</Text>
          </Pressable>
        ))}
      </View>
    </ScreenPlaceholder>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: 12,
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
  },
  card: {
    backgroundColor: '#f3f4f6',
    paddingVertical: 16,
    paddingHorizontal: 18,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    alignSelf: 'stretch',
    alignItems: 'flex-end',
    writingDirection: 'rtl',
  },
  cardTitle: {
    color: '#111827',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  cardMeta: {
    color: '#6b7280',
    fontSize: 14,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
});