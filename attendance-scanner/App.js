import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import * as SecureStore from 'expo-secure-store';
import { refreshToken } from './services/api';

// We'll create these screens next
import LoginScreen from './screens/LoginScreen';
import DashboardScreen from './screens/DashboardScreen';

const Stack = createNativeStackNavigator();

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Check if user is already logged in
  useEffect(() => {
    checkLoginStatus();
  }, []);
  const handelRefreshToken = async () => {
    try {
      refreshToken = await SecureStore.getItemAsync('refresh');
      if (refreshToken) {
        const data = await refreshToken(refreshToken);
        await SecureStore.setItemAsync('access', data.access);
        setIsLoggedIn(true);
      }
      else {
        throw new Error("No refresh token found")
      }
      
    } catch (error) {
      console.error('Error logging out:', error);
      await SecureStore.deleteItemAsync('access');
      await SecureStore.deleteItemAsync('refresh');
      setIsLoggedIn(false);
    }
  }
  const checkLoginStatus = async () => {
    try {
      const token = await SecureStore.getItemAsync('access');
      setIsLoggedIn(!!token); // If token exists, user is logged in ' not fully my be the token hase expired but i don't want to toutch the server and add endpoint for that' // i will do this by refrehing the token but can get rate limet issues if user go on and of a lot 
    } catch (error) {
      console.error('Error checking login status:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    // Show loading screen while checking auth
    return null; // You can add a loading spinner here later
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!isLoggedIn ? (
          <Stack.Screen name="Login">
            {props => <LoginScreen {...props} onLoginSuccess={() => setIsLoggedIn(true)} />}
          </Stack.Screen>
        ) : (
          <Stack.Screen name="Dashboard">
            {props => <DashboardScreen {...props} onLogout={() => setIsLoggedIn(false)} onNotAuthorized={handelRefreshToken} />}
          </Stack.Screen>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}