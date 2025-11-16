import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ActivityIndicator, ImageBackground , Image } from 'react-native';
import { login } from '../services/api';
import {SafeAreaView, SafeAreaProvider} from 'react-native-safe-area-context';
import bg from '../assets/bg.png';
export default function LoginScreen({ onLoginSuccess }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!username || !password) {
      Alert.alert('Error', 'Please enter username and password');
      return;
    }

    setLoading(true);
    try {
      await login(username, password);
      onLoginSuccess();
    } catch (error) {
      Alert.alert('Login Failed', error.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <SafeAreaProvider>
    <SafeAreaView style={styles.containerimg} edges={['left', 'right']}>
      
    <ImageBackground
      source={bg}
      resizeMode="cover"
      style={styles.image}
    >

    <View style={styles.container}>
      <View>
      <Image style={styles.logo} source={require('../assets/ssl_logo.png')} />
      <View style={styles.hr}></View>
      <Text style={styles.subtitle}>Login</Text>

      <TextInput
        style={styles.input}
        placeholder="User Name"
        value={username}
        onChangeText={setUsername}
        autoCapitalize="none"
      />

      <TextInput
        style={styles.input}
        placeholder="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      <TouchableOpacity 
        style={styles.button} 
        onPress={handleLogin}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>Login</Text>
        )}
      </TouchableOpacity>
      </View>
    </View>
    </ImageBackground>
    </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  image: {
    flex: 1,
    justifyContent: 'center',
  },
  containerimg: {
    flex: 1,
    justifyContent: 'center',
  },
  container: {
    flex: 1,
    paddingVertical: 30,
    paddingHorizontal: 20,
    marginHorizontal: 20,
    marginTop: 325,
    marginBottom: 75,
    backgroundColor: 'rgba(255, 255, 255, 0.75)',
    borderRadius: 15,
  },
  logo: {
    marginBottom: 10,
    height: 40,
    resizeMode: 'contain',
    alignSelf: 'center',
  },
  hr: {
    height: 2,
    backgroundColor: '#141821',
    marginVertical: 10,
  },
  subtitle: {
    fontSize: 32,
    fontWeight: 'medium',
    color: '#0F1629',
    textAlign: 'center',
    marginBottom: 20,
  },
  input: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 8,
    marginBottom: 15,
    fontSize: 16,
  },
  button: {
    backgroundColor: '#4ecca3',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});