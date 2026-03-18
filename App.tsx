import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { HomeScreen } from './src/presentation/screens/HomeScreen';
import { RulesScreen } from './src/presentation/screens/RulesScreen';
import { SettingsScreen } from './src/presentation/screens/SettingsScreen';
import { AppProvider } from './src/presentation/state/AppProvider';

const Tab = createBottomTabNavigator();

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <AppProvider>
          <NavigationContainer>
            <StatusBar style="dark" />
            <Tab.Navigator
              screenOptions={({ route }) => ({
                headerShown: true,
                tabBarActiveTintColor: '#0B6E4F',
                tabBarInactiveTintColor: '#6A7A8A',
                tabBarStyle: {
                  height: 64,
                  paddingBottom: 8,
                  paddingTop: 8,
                },
                tabBarIcon: ({ color, size }) => {
                  const iconByRoute: Record<string, keyof typeof MaterialCommunityIcons.glyphMap> = {
                    Home: 'message-processing',
                    Reglas: 'filter-variant',
                    Configuracion: 'cog-outline',
                  };

                  return <MaterialCommunityIcons name={iconByRoute[route.name] ?? 'circle'} size={size} color={color} />;
                },
              })}
            >
              <Tab.Screen name="Home" component={HomeScreen} />
              <Tab.Screen name="Reglas" component={RulesScreen} />
              <Tab.Screen name="Configuracion" component={SettingsScreen} options={{ title: 'Configuracion' }} />
            </Tab.Navigator>
          </NavigationContainer>
        </AppProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
