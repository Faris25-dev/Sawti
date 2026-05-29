import { createNativeStackNavigator } from '@react-navigation/native-stack';

import AddEditSymbolScreen from '../screens/AddEditSymbolScreen';
import BoardScreen from '../screens/BoardScreen';
import ManageSymbolsScreen from '../screens/ManageSymbolsScreen';
import ProfileSelectScreen from '../screens/ProfileSelectScreen';
import SettingsScreen from '../screens/SettingsScreen';

export type RootStackParamList = {
  ProfileSelect: undefined;
  Board: { childId: string };
  Settings: undefined;
  ManageSymbols: { childId: string };
  AddEditSymbol: { childId: string; symbolId?: string };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function AppNavigator() {
  return (
    <Stack.Navigator initialRouteName="ProfileSelect">
      <Stack.Screen
        name="ProfileSelect"
        component={ProfileSelectScreen}
        options={{ title: 'Profile Select' }}
      />
      <Stack.Screen name="Board" component={BoardScreen} options={{ title: 'Board' }} />
      <Stack.Screen
        name="Settings"
        component={SettingsScreen}
        options={{ title: 'Settings' }}
      />
      <Stack.Screen
        name="ManageSymbols"
        component={ManageSymbolsScreen}
        options={{ title: 'Manage Symbols' }}
      />
      <Stack.Screen
        name="AddEditSymbol"
        component={AddEditSymbolScreen}
        options={{ title: 'Add / Edit Symbol' }}
      />
    </Stack.Navigator>
  );
}