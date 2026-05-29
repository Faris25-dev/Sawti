import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Pressable, StyleSheet, Text } from 'react-native';

import ScreenPlaceholder from '../components/ScreenPlaceholder';
import { RootStackParamList } from '../navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'ManageSymbols'>;

export default function ManageSymbolsScreen({ navigation }: Props) {
  return (
    <ScreenPlaceholder title="Manage Symbols">
      <Pressable style={styles.button} onPress={() => navigation.navigate('AddEditSymbol')}>
        <Text style={styles.buttonText}>Add / Edit Symbol</Text>
      </Pressable>
      <Pressable style={styles.button} onPress={() => navigation.goBack()}>
        <Text style={styles.buttonText}>Back</Text>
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