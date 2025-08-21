import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  StatusBar,
  Alert,
  ImageBackground,
  Image,
  PermissionsAndroid,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Modal from 'react-native-modal';
import { useNavigation, NavigationProp } from '@react-navigation/native';
import {
  launchCamera,
  launchImageLibrary,
  ImagePickerResponse,
  Asset,
} from 'react-native-image-picker';
import { RootStackParamList } from '../types/navigation';

const { height } = Dimensions.get('window');

// ... existing code ...

type NavigationPropType = NavigationProp<RootStackParamList>;

const HomeScreen = () => {
  const navigation = useNavigation<NavigationPropType>();
  const [showCameraModal, setShowCameraModal] = useState(false);
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);
  const [checkbox1, setCheckbox1] = useState(false);
  const [checkbox2, setCheckbox2] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);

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
          },
        );
        return granted === PermissionsAndroid.RESULTS.GRANTED;
      } catch (err) {
        console.warn(err);
        return false;
      }
    } else {
      // iOS permissions are handled by react-native-image-picker
      return true;
    }
  };

  // Handle selfie mode
  const handleSelfieMode = async () => {
    const hasPermission = await requestCameraPermission();
    if (hasPermission) {
      setShowCameraModal(true);
    } else {
      Alert.alert(
        'Permission Denied',
        'Camera permission is required to use this feature.',
      );
    }
  };

  // Handle upload photo
  const handleUploadPhoto = async () => {
    navigation.navigate('PhotoInstructions');
  };

  const handleCameraCapture = async () => {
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
          setShowCameraModal(false);

          // Navigate to Virtual Try-On with the captured image
          navigation.navigate('VirtualTryOn', { selectedImage: asset.uri });
        }
      } else if (result.didCancel) {
        console.log('User cancelled camera');
      }
    } catch (error) {
      console.error('Camera error:', error);
      Alert.alert('Error', 'Failed to capture photo');
    }
  };

  const handleGalleryPick = async () => {
    const options = {
      mediaType: 'photo' as const,
      quality: 0.8 as const,
      includeBase64: false,
      selectionLimit: 1,
    };

    try {
      const result: ImagePickerResponse = await launchImageLibrary(options);
      if (result.assets && result.assets[0]) {
        const asset: Asset = result.assets[0];
        console.log('Gallery result:', asset);

        if (asset.uri) {
          setCapturedImage(asset.uri);
          setShowCameraModal(false);

          // Navigate to Virtual Try-On with the selected image
          navigation.navigate('VirtualTryOn', { selectedImage: asset.uri });
        }
      } else if (result.didCancel) {
        console.log('User cancelled gallery pick');
      }
    } catch (error) {
      console.error('Gallery error:', error);
      Alert.alert('Error', 'Failed to select photo');
    }
  };

  const handlePrivacyConsent = () => {
    if (checkbox1 && checkbox2) {
      setShowPrivacyModal(false);
      navigation.navigate('PhotoInstructions');
    }
  };

  return (
    <>
      <View style={styles.mainContainer}>
        <ImageBackground
          source={require('../assets/background.jpeg')}
          style={styles.background}
        >
          {/* Main Content */}
          <View style={styles.mainContent}>
            {/* Logo */}
            <View>
              <Image
                source={require('../assets/text_logo.png')}
                style={styles.glamMirror}
              />
            </View>

            {/* Virtual Try-On Section */}
            <View style={styles.tryOnSection}>
              <Text style={styles.tryOnTitle}>Virtual Try-On</Text>
              <Text style={styles.tryOnSubtitle}>
                Test the glam before you grab.
              </Text>
            </View>

            {/* Buttons */}
            <View style={styles.buttonContainer}>
              <TouchableOpacity
                style={[styles.button, styles.selfieModeButton]}
                onPress={handleSelfieMode}
                activeOpacity={0.8}
              >
                <Text style={styles.selfieModeText}>Selfie Mode</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.button, styles.uploadButton]}
                onPress={handleUploadPhoto}
                activeOpacity={0.8}
              >
                <Text style={styles.uploadText}>Upload Photo</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ImageBackground>

        {/* Camera/Gallery Modal */}
        <Modal
          isVisible={showCameraModal}
          onBackdropPress={() => setShowCameraModal(false)}
          onBackButtonPress={() => setShowCameraModal(false)}
          style={styles.modalStyle}
          backdropOpacity={0.7}
          animationIn="slideInUp"
          animationOut="slideOutDown"
          useNativeDriver={true}
          statusBarTranslucent={true}
          deviceHeight={Dimensions.get('window').height}
        >
          <SafeAreaView style={styles.modalSafeArea}>
            <View style={styles.cameraModalContent}>
              <Text style={styles.modalTitle}>Choose Photo Source</Text>

              <View style={styles.cameraOptionsContainer}>
                <TouchableOpacity
                  style={styles.cameraOption}
                  onPress={handleGalleryPick}
                >
                  <View style={styles.galleryIcon}>
                    <Text style={styles.galleryIconText}>🖼️</Text>
                  </View>
                  <Text style={styles.cameraOptionText}>Gallery</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.cameraOption}
                  onPress={handleCameraCapture}
                >
                  <View style={styles.cameraIcon}>
                    <Text style={styles.cameraIconText}>📷</Text>
                  </View>
                  <Text style={styles.cameraOptionText}>Camera</Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setShowCameraModal(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </SafeAreaView>
        </Modal>
      </View>

      {/* Privacy Modal */}
      <Modal
        isVisible={showPrivacyModal}
        onBackdropPress={() => setShowPrivacyModal(false)}
        onBackButtonPress={() => setShowPrivacyModal(false)}
        style={styles.modalStyle}
        backdropOpacity={0.7}
        animationIn="slideInUp"
        animationOut="slideOutDown"
        useNativeDriver={true}
        statusBarTranslucent={true}
        deviceHeight={Dimensions.get('window').height}
      >
        <SafeAreaView style={styles.modalSafeArea}>
          <View style={styles.privacyModalOverlay}>
            <View style={styles.privacyHeader}>
              <Text style={styles.privacyTitle}>
                Our Privacy Promise to You
              </Text>
              <TouchableOpacity onPress={() => setShowPrivacyModal(false)}>
                <Text style={styles.closeButton}>✕</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.privacyText}>
              At GlamMirror, your privacy matters. To give you a personalized
              and seamless try-on experience, we need access to your device's
              camera. This is used only to preview products like lipsticks,
              foundations, and blushes on your face in real-time — just like a
              Snapchat filter. We do not record, store, or share any images or
              videos. Your camera stays on your device. Your data stays yours.
              Always.
            </Text>

            <Text style={styles.privacyText}>
              You're in control — and we'll never use your camera without your
              permission.
            </Text>

            <View style={styles.checkboxContainer}>
              <TouchableOpacity
                style={styles.checkboxWrapper}
                onPress={() => setCheckbox1(!checkbox1)}
              >
                <View
                  style={[styles.checkbox, checkbox1 && styles.checkboxChecked]}
                >
                  {checkbox1 && <Text style={styles.checkmark}>✓</Text>}
                </View>
                <Text style={styles.checkboxText}>
                  I understand that the camera is only used for virtual try-on
                  and nothing is recorded or stored.
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.checkboxContainer}>
              <TouchableOpacity
                style={styles.checkboxWrapper}
                onPress={() => setCheckbox2(!checkbox2)}
              >
                <View
                  style={[styles.checkbox, checkbox2 && styles.checkboxChecked]}
                >
                  {checkbox2 && <Text style={styles.checkmark}>✓</Text>}
                </View>
                <Text style={styles.checkboxText}>
                  I agree to GlamMirror's Privacy Policy and Terms & Conditions.
                </Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={[
                styles.consentButton,
                (!checkbox1 || !checkbox2) && styles.consentButtonDisabled,
              ]}
              onPress={handlePrivacyConsent}
              disabled={!checkbox1 || !checkbox2}
            >
              <Text
                style={[
                  styles.consentButtonText,
                  (!checkbox1 || !checkbox2) &&
                    styles.consentButtonTextDisabled,
                ]}
              >
                I Consent & Continue
              </Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    height: '100%',
  },
  background: {
    backgroundColor: '#f8f8f8',
    flex: 1,
  },
  glamMirror: {
    width: Dimensions.get('window').width - 100,
    height: 41,
    textAlign: 'center',
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000',
    marginTop: height * 0.15,
  },
  mainContent: {
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 60,
    paddingHorizontal: 30,
  },
  lipstickIcon: {
    fontSize: 40,
    marginBottom: 0,
  },
  appName: {
    fontSize: 36,
    fontWeight: '500',
    color: '#000',
    letterSpacing: -0.5,
    fontFamily: '',
  },
  tryOnSection: {
    justifyContent: 'flex-end',
    width: '100%',
    marginTop: height * 0.51,
  },
  tryOnTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#000',
    marginBottom: 8,
    letterSpacing: -0.5,
  },
  tryOnSubtitle: {
    fontSize: 16,
    color: '#2C2C2C',
    fontWeight: '400',
  },
  buttonContainer: {
    width: '100%',
    gap: 10,
    marginTop: height * 0.02,
    marginBottom: height * 0.1,
  },
  button: {
    height: 40,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  selfieModeButton: {
    backgroundColor: '#000',
  },
  selfieModeText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
  uploadButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.1)',
  },
  uploadText: {
    color: '#000',
    fontSize: 15,
    fontWeight: '600',
  },
  demoNav: {
    flexDirection: 'row',
    gap: 15,
    marginTop: 20,
  },
  demoButton: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 15,
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.1)',
  },
  demoButtonText: {
    fontSize: 12,
    color: '#333',
    fontWeight: '500',
  },
  statusBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: StatusBar.currentHeight ? StatusBar.currentHeight + 10 : 54,
    height: StatusBar.currentHeight ? StatusBar.currentHeight + 30 : 74,
  },
  statusTime: {
    fontSize: 17,
    fontWeight: '600',
    color: '#000',
  },
  statusIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  signal: {
    fontSize: 16,
    color: '#000',
  },
  wifi: {
    fontSize: 14,
    color: '#000',
  },
  battery: {
    fontSize: 14,
    color: '#000',
  },
  cameraModalContent: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 30,
    width: '80%',
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 20,
    textAlign: 'center',
  },
  cameraOptionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginBottom: 20,
  },
  cameraOption: {
    alignItems: 'center',
    flex: 1,
  },
  galleryIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  cameraIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  galleryIconText: {
    fontSize: 24,
  },
  cameraIconText: {
    fontSize: 24,
    color: '#fff',
  },
  cancelButton: {
    paddingVertical: 12,
    paddingHorizontal: 25,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#ccc',
    width: '100%',
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    color: '#666',
  },
  cameraOptionText: {
    fontSize: 16,
    color: '#666',
  },

  // {/* Privacy Modal Style*/}

  privacyModalContent: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 2,
    maxHeight: '80%',
    gap: 21,
  },

  privacyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  checkbox: {
    borderWidth: 2,
    marginRight: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 5,
    width: 17,
    height: 17,
    borderColor: '#000',
    borderRadius: 1,
  },
  checkboxChecked: {
    backgroundColor: '#000',
    borderColor: '#000',
  },
  checkmark: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
    textAlign: 'center',
    lineHeight: 10,
    marginTop: 2,
  },
  consentButton: {
    backgroundColor: '#000',
    borderRadius: 25,
    alignItems: 'center',
    marginTop: 20,
    paddingVertical: 15,
  },
  consentButtonDisabled: {
    backgroundColor: '#000',
  },
  consentButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  consentButtonTextDisabled: {
    color: '#fff',
  },

  privacyModalOverlay: {
    width: '88%',
    borderRadius: 12,
    padding: 25,
    backgroundColor: '#fff',
    maxHeight: '85%',
  },

  privacyTitle: {
    fontWeight: '700',
    fontSize: 18,
    lineHeight: 24,
    color: '#191919ff',
    flex: 1,
  },

  closeButton: {
    fontSize: 17,
    color: '#000',
    fontWeight: 'bold',
  },
  privacyText: {
    fontSize: 12,
    fontWeight: '500',
    fontFamily: 'Montserrat',
    lineHeight: 19,
    color: '#000',
    letterSpacing: 0,
    marginBottom: 15,
  },
  checkboxContainer: {
    width: '95%',
    height: 'auto',
    marginBottom: 15,
  },
  checkboxWrapper: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  checkboxText: {
    fontSize: 12,
    fontWeight: '500',
    fontFamily: 'Montserrat',
    lineHeight: 19,
    color: '#000',
    letterSpacing: 0,
    paddingRight: 40,
  },
  modalStyle: {
    justifyContent: 'center',
    alignItems: 'center',
    margin: 0,
    padding: 0,
  },
  modalSafeArea: {
    flex: 1,
    backgroundColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default HomeScreen;
