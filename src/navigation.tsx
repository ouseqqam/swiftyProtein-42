import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import LigandDetailsScreen from './screens/LigandDetailsScreen';
import LigandListScreen from './screens/LigandListScreen';

export type RootStackParamList = {
  LigandList: undefined;
  LigandDetails: { id: string };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function Navigation() {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen
          name="LigandList"
          component={LigandListScreen}
          options={{ title: 'Ligands' }}
        />
        <Stack.Screen
          name="LigandDetails"
          component={LigandDetailsScreen}
          options={({ route }) => ({ title: route.params.id })}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
