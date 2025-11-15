import React from 'react';
import { StyleSheet, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import AppNavigator from './src/navigation/AppNavigator';
import { UserProvider } from './src/context/UserContext';
import { LocationProvider } from './src/context/LocationContext';
import { SafetyProvider } from './src/context/SafetyContext';

export default function App() {
  return (
    <UserProvider>
      <LocationProvider>
        <SafetyProvider>
          <NavigationContainer>
            <View style={styles.container}>
              <AppNavigator />
            </View>
          </NavigationContainer>
        </SafetyProvider>
      </LocationProvider>
    </UserProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
});
