import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ScrollView, ActivityIndicator, Image } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import * as SecureStore from 'expo-secure-store';
import { getWorkshops, addAttendance } from '../services/api';
import CameraScanner from '../components/CameraScanner';
import { LinearGradient } from 'expo-linear-gradient';

export default function DashboardScreen({ onLogout, onNotAuthorized }) {
  const [workshops, setWorkshops] = useState([]);
  const [selectedWorkshop, setSelectedWorkshop] = useState(null);
  const [showScanner, setShowScanner] = useState(false);
  const [lastScannedInfo, setLastScannedInfo] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadWorkshops();
  }, []);

  const loadWorkshops = async () => {
    try {
      const data = await getWorkshops();
      setWorkshops(data);
    } catch (error) {
      if (error.message === "Unauthorized") {
        onNotAuthorized();
      }
      Alert.alert('Error', 'Failed to load workshops');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await SecureStore.deleteItemAsync('access');
    await SecureStore.deleteItemAsync('refresh');
    onLogout();
  };

  const handleQRScanned = async (qrData) => {
    try {
      const data = JSON.parse(qrData);
      
      // Validate workshop match
      const selectedWorkshopData = workshops.find(w => w.id === selectedWorkshop);
      if (data.workshop !== selectedWorkshopData?.title) {
        Alert.alert('Wrong Workshop!', `This QR code is for "${data.workshop}" but you selected "${selectedWorkshopData?.title}"`);
        return;
      }

      // Add attendance
      await addAttendance(data.registration_id).catch((error) => {
        Alert.alert('Error', error.message || 'Failed to add attendance');
        if (error.message === "Unauthorized") {
          onNotAuthorized();
        }
      });
      
      // Update UI with scanned info
      setLastScannedInfo({
        registration: data.registration_id,
        name: data.name,
        workshop: data.workshop
      });
      
      Alert.alert('Success', `Attendance added for ${data.name}`);
      setShowScanner(false);
    } catch (error) {
      Alert.alert('Error', error.message || 'Invalid QR code');
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#4ecca3" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <Image style={styles.logo} source={require('../assets/ssl_logo.png')} />
          <TouchableOpacity onPress={handleLogout}>
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </View>

        {/* Registration Info Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Registration Infos</Text>
          {lastScannedInfo ? (
            <>
              <Text style={styles.infoText}>Registration: {lastScannedInfo.registration}</Text>
              <Text style={styles.infoText}>Full name: {lastScannedInfo.name}</Text>
              <Text style={styles.infoText}>Workshop: {lastScannedInfo.workshop}</Text>
              <Text style={styles.statusText}>count: not institute</Text>
            </>
          ) : (
            <Text style={styles.infoText}>No scan yet</Text>
          )}
        </View>

        {/* Workshop Selection Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Workshop: {selectedWorkshop ? workshops.find(w => w.id === selectedWorkshop)?.title : 'Not selected'}</Text>
          
          <Picker
            selectedValue={selectedWorkshop}
            onValueChange={setSelectedWorkshop}
            style={styles.picker}
          >
            <Picker.Item label="Select Workshop..." value={null} />
            {workshops.map(workshop => (
              <Picker.Item key={workshop.id} label={workshop.title} value={workshop.id} />
            ))}
          </Picker>

          {/* QR Code Placeholder */}
           <LinearGradient
            colors={['#3F4FBC', '#F93FFA']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.gradientBorder}
          >
          <View style={styles.qrPlaceholder}>
            <Image source={require('../assets/qrcode.jpg')} style={styles.qrCodeImage} />
          </View>
            </LinearGradient>
          {/* Add Attendance Button */}
          <TouchableOpacity 
            style={[styles.addButton, !selectedWorkshop && styles.addButtonDisabled]}
            onPress={() => setShowScanner(true)}
            disabled={!selectedWorkshop}
          >
            <Text style={styles.addButtonText}>+ Add Attendance</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Camera Scanner Modal */}
      {showScanner && (
        <CameraScanner 
          onClose={() => setShowScanner(false)}
          onScanned={handleQRScanned}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollContent: {
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    marginTop: 40,
  },
  logo: {
    marginBottom: 10,
    width: 150,
    height: 50,
    resizeMode: 'contain',
    alignSelf: 'center',
  },
  logoutText: {
    color: '#ED1216',
    fontSize: 16,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  infoText: {
    fontSize: 14,
    marginBottom: 8,
    color: '#333',
  },
  statusText: {
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic',
  },
  picker: {
    marginVertical: 10,
  },
  gradientBorder: {
    flex: 1,
    alignItems: 'center',
    alignSelf: 'center',
    padding: 2,
    borderRadius: 12,
    height: 205,
    width: 205,
  },
  qrPlaceholder: {
    height: 200,
    width: 200,
    backgroundColor: '#fff',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    margin:1,
    padding:5
  },
  qrCodeImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'contain',
  },
  addButton: {
    marginTop: 20,
    backgroundColor: '#4ecca3',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  addButtonDisabled: {
    backgroundColor: '#ccc',
  },
  addButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});