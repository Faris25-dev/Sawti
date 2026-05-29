import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Pressable, Text, StyleSheet } from 'react-native';

import ScreenPlaceholder from '../components/ScreenPlaceholder';
import { RootStackParamList } from '../navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'ProfileSelect'>;

export default function ProfileSelectScreen({ navigation }: Props) {
  return (
    <ScreenPlaceholder title="Profile Select">
      <Pressable style={styles.button} onPress={() => navigation.navigate('Board')}>
        <Text style={styles.buttonText}>Go to Board</Text>
      </Pressable>
    </ScreenPlaceholder>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: '#111827',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 10,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});