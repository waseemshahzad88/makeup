import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NavigationProp } from '@react-navigation/native';

type RootStackParamList = {
  Home: undefined;
  Gallery: undefined;
  Camera: undefined;
};

type NavigationPropType = NavigationProp<RootStackParamList>;

const CameraScreen = () => {
  const navigate = useNavigation<NavigationPropType>();
  return (
    <View style={styles.cameraContainer}>
      <StatusBar
        barStyle="light-content"
        backgroundColor="transparent"
        translucent
      />

      <View style={styles.cameraHeader}>
        <TouchableOpacity onPress={() => navigate.goBack()}>
          <Text style={styles.cameraBackButton}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.cameraTitle}>Camera</Text>
        <View style={styles.cameraPlaceholder} />
      </View>

      <View style={styles.cameraPlaceholder}>
        <Text style={styles.cameraText}>📷 Camera</Text>
        <Text style={styles.cameraSubtext}>
          Tap the button below to take a photo
        </Text>
      </View>

      <View style={styles.cameraControls}>
        <TouchableOpacity style={styles.captureButton} onPress={() => {}}>
          <Text style={styles.captureButtonText}>📸</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  cameraContainer: {
    flex: 1,
    backgroundColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cameraText: {
    color: '#fff',
    fontSize: 20,
    marginBottom: 20,
  },
  cameraSubtext: {
    color: '#fff',
    fontSize: 16,
    textAlign: 'center',
  },
  cameraHeader: {
    position: 'absolute',
    top: StatusBar.currentHeight ? StatusBar.currentHeight + 10 : 54,
    left: 20,
    right: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    zIndex: 1,
  },
  cameraBackButton: {
    fontSize: 20,
    color: '#fff',
  },
  cameraTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    flex: 1,
    textAlign: 'center',
  },
  cameraPlaceholder: {
    width: 50,
    height: 50,
  },
  cameraControls: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    zIndex: 1,
  },
  captureButton: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  captureButtonText: {
    fontSize: 30,
    color: '#000',
  },
});

export default CameraScreen;
