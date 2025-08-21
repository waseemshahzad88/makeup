import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Alert,
  PermissionsAndroid,
  Platform,
  Image,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NavigationProp } from '@react-navigation/native';
import { launchCamera, ImagePickerResponse, Asset } from 'react-native-image-picker';
import { RootStackParamList } from '../types/navigation';

type NavigationPropType = NavigationProp<RootStackParamList>;

const CameraScreen = () => {
  const navigate = useNavigation<NavigationPropType>();
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);

  // Request camera permissions on component mount
  useEffect(() => {
    requestCameraPermission();
  }, []);

  // Request camera permissions
  const requestCameraPermission = async () => {
    if (Platform.OS === 'android') {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.CAMERA,
          {
            title: 'Camera Permission',
            message: 'This app needs access to your camera to take photos.',
            buttonNeutral: 'Ask Me Later',
            buttonNegative: 'Cancel',
            buttonPositive: 'OK',
          }
        );
        setHasPermission(granted === PermissionsAndroid.RESULTS.GRANTED);
      } catch (err) {
        console.warn(err);
        setHasPermission(false);
      }
    } else {
      // iOS permissions are handled by react-native-image-picker
      setHasPermission(true);
    }
  };

  const handleCapturePhoto = async () => {
    if (!hasPermission) {
      Alert.alert('Permission Denied', 'Camera permission is required to use this feature.');
      return;
    }

    const options = {
      mediaType: 'photo' as const,
      quality: 0.8 as const,
      includeBase64: false,
      saveToPhotos: false,
      cameraType: 'front' as const, // Use front camera for selfie mode
    };

    try {
      const result: ImagePickerResponse = await launchCamera(options);
      if (result.assets && result.assets[0]) {
        const asset: Asset = result.assets[0];
        console.log('Camera result:', asset);
        
        if (asset.uri) {
          setCapturedImage(asset.uri);
          Alert.alert(
            'Photo Captured!',
            'Would you like to use this photo for virtual try-on?',
            [
              {
                text: 'Retake',
                onPress: () => setCapturedImage(null),
                style: 'cancel',
              },
              {
                text: 'Use Photo',
                onPress: () => {
                  // Navigate to Virtual Try-On with the captured image
                  navigate.navigate('VirtualTryOn', { selectedImage: asset.uri! });
                },
              },
            ]
          );
        }
      } else if (result.didCancel) {
        console.log('User cancelled camera');
      }
    } catch (error) {
      console.error('Camera error:', error);
      Alert.alert('Error', 'Failed to capture photo');
    }
  };

  const handleRetake = () => {
    setCapturedImage(null);
  };

  if (hasPermission === null) {
    return (
      <View style={styles.cameraContainer}>
        <Text style={styles.cameraText}>Requesting camera permission...</Text>
      </View>
    );
  }

  if (hasPermission === false) {
    return (
      <View style={styles.cameraContainer}>
        <Text style={styles.cameraText}>No access to camera</Text>
        <TouchableOpacity style={styles.permissionButton} onPress={requestCameraPermission}>
          <Text style={styles.permissionButtonText}>Grant Permission</Text>
        </TouchableOpacity>
      </View>
    );
  }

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
        <Text style={styles.cameraTitle}>Selfie Camera</Text>
        <View style={styles.cameraPlaceholder} />
      </View>

      {capturedImage ? (
        // Show captured image
        <View style={styles.imagePreviewContainer}>
          <Image source={{ uri: capturedImage }} style={styles.imagePreview} />
          <View style={styles.previewControls}>
            <TouchableOpacity style={styles.retakeButton} onPress={handleRetake}>
              <Text style={styles.retakeButtonText}>Retake</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.usePhotoButton} 
              onPress={() => navigate.navigate('VirtualTryOn', { selectedImage: capturedImage })}
            >
              <Text style={styles.usePhotoButtonText}>Use Photo</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        // Show camera interface
        <View style={styles.cameraInterface}>
          <View style={styles.cameraFrame}>
            <Text style={styles.cameraText}>📷</Text>
            <Text style={styles.cameraSubtext}>
              Position your face in the frame
            </Text>
            <Text style={styles.cameraSubtext}>
              and tap the capture button
            </Text>
          </View>
        </View>
      )}

      <View style={styles.cameraControls}>
        {!capturedImage && (
          <TouchableOpacity style={styles.captureButton} onPress={handleCapturePhoto}>
            <Text style={styles.captureButtonText}>📸</Text>
          </TouchableOpacity>
        )}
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
    marginBottom: 10,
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
  cameraInterface: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cameraFrame: {
    width: 300,
    height: 400,
    borderWidth: 2,
    borderColor: '#fff',
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  imagePreviewContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },
  imagePreview: {
    width: 300,
    height: 400,
    borderRadius: 20,
    marginBottom: 20,
  },
  previewControls: {
    flexDirection: 'row',
    gap: 20,
  },
  retakeButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: '#666',
    borderRadius: 20,
  },
  retakeButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  usePhotoButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: '#fff',
    borderRadius: 20,
  },
  usePhotoButtonText: {
    color: '#000',
    fontSize: 16,
    fontWeight: '600',
  },
  permissionButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: '#fff',
    borderRadius: 20,
    marginTop: 20,
  },
  permissionButtonText: {
    color: '#000',
    fontSize: 16,
    fontWeight: '600',
  },
  cameraControls: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    flexDirection: 'row',
    justifyContent: 'center',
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
