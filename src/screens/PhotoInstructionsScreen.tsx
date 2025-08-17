import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  ScrollView,
  Image,
  Alert,
} from 'react-native';
import { useNavigation, NavigationProp } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { launchImageLibrary } from 'react-native-image-picker';

type RootStackParamList = {
  Home: undefined;
  Gallery: undefined;
  Camera: undefined;
  PhotoInstructions: undefined;
  VirtualTryOn: { selectedImage: string };
};

type NavigationPropType = NavigationProp<RootStackParamList>;

const PhotoInstructionsScreen = () => {
  const navigation = useNavigation<NavigationPropType>();
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  // Upload photo from gallery
  const uploadPhoto = async () => {
    try {
      setIsUploading(true);

      const options = {
        mediaType: 'photo' as const,
        quality: 0.8 as const,
        includeBase64: false,
        selectionLimit: 1,
        maxWidth: 1024,
        maxHeight: 1024,
      };

      const result = await launchImageLibrary(options);

      if (result.assets && result.assets[0]) {
        const imageUri = result.assets[0].uri;
        if (imageUri) {
          setSelectedImage(imageUri);
          console.log('Photo selected:', imageUri);

          // Navigate to VirtualTryOn with the selected image
          navigation.navigate('VirtualTryOn', { selectedImage: imageUri });
        }
      } else if (result.didCancel) {
        console.log('User cancelled photo selection');
      } else if (result.errorMessage) {
        Alert.alert('Error', `Failed to select photo: ${result.errorMessage}`);
      }
    } catch (error) {
      console.error('Error uploading photo:', error);
      Alert.alert('Error', 'Failed to upload photo. Please try again.');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <SafeAreaView style={styles.instructionsContainer}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor="transparent"
        translucent
      />

      {/* Header */}
      <View style={styles.instructionsHeader}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backArrow}>
            <Image
              source={require('../assets/images/icon-img.png')}
              style={styles.icon}
            />
          </Text>
        </TouchableOpacity>
        <TouchableOpacity>
          <Text style={{ fontWeight: 600 }}>✕</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.instructionsTitle}>Photo Instructions</Text>

      <ScrollView style={styles.instructionsContent}>
        <View style={styles.instructionItem}>
          <View style={styles.instructionImage}>
            <Text style={styles.instructionImagePlaceholder}>
              <Image
                source={require('../assets/images/image2.png')}
                style={{ width: 80, height: 90, borderRadius: 4 }}
              />
            </Text>
          </View>
          <Text style={styles.instructionText}>
            Use a photo that is of the face straight on.
          </Text>
        </View>

        <View style={styles.instructionItem}>
          <View style={styles.instructionImage}>
            <Text style={styles.instructionImagePlaceholder}>
              <Image
                source={require('../assets/images/image3.png')}
                style={{ width: 80, height: 90, borderRadius: 4 }}
              />
            </Text>
          </View>
          <Text style={styles.instructionText}>
            Make sure nothing is obstructing the face.
          </Text>
        </View>

        <View style={styles.withoutborder}>
          <View style={styles.instructionImage}>
            <Text style={styles.instructionImagePlaceholder}>
              <Image
                source={require('../assets/images/image4.png')}
                style={{ width: 80, height: 90, borderRadius: 4 }}
              />
            </Text>
          </View>
          <Text style={styles.instructionText}>
            Make sure that the lighting is not too dim or too bright.
          </Text>
        </View>
      </ScrollView>

      {/* Selected Image Preview */}
      {/* {selectedImage && (
        <View style={styles.selectedImageContainer}>
          <Image source={{ uri: selectedImage }} style={styles.selectedImage} />
          <Text style={styles.selectedImageText}>
            Photo selected successfully!
          </Text>
        </View>
      )} */}

      <TouchableOpacity
        style={[
          styles.uploadPhotoButton,
          isUploading && styles.uploadPhotoButtonDisabled,
        ]}
        onPress={uploadPhoto}
        disabled={isUploading}
      >
        <Text style={styles.uploadPhotoButtonText}>
          {isUploading ? 'Selecting Photo...' : 'Upload Photo'}
        </Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  icon: {
    width: 10,
    height: 10,
    flex: 1,
    paddingVertical: 8,
  },
  instructionsContainer: {
    backgroundColor: '#fff',
  },
  instructionsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: StatusBar.currentHeight ? StatusBar.currentHeight + 10 : 54,
    // paddingBottom: 20,
    // marginVertical: 20,
  },
  backArrow: {
    fontSize: 24,
    color: '#000',
  },
  instructionsLogoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  instructionsLipstickIcon: {
    fontSize: 24,
    marginRight: 8,
  },
  instructionsAppName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
  },
  instructionsTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000',
    textAlign: 'center',
    marginBottom: 30,
  },
  instructionsContent: {
    flex: 0,
    paddingHorizontal: 20,
  },
  instructionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 30,
    paddingBottom: 25,
    borderBottomWidth: 1.0,
    borderBottomColor: '#000000',
  },
  withoutborder: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 30,
    paddingBottom: 25,
    borderBottomWidth: 0,
    borderBottomColor: '#f0f0f0',
  },
  instructionImage: {
    width: 80,
    height: 90,
    backgroundColor: '#f0f0f0',
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 20,
  },
  instructionImagePlaceholder: {
    fontSize: 40,
  },
  instructionText: {
    fontSize: 16,
    color: '#000',
    flex: 1,
    padding: 10,
    fontWeight: 500,
    fontFamily: '',
  },
  uploadPhotoButton: {
    backgroundColor: '#000',
    paddingVertical: 10,
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 25,
    alignItems: 'center',
    marginTop: 10,
  },
  uploadPhotoButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
  uploadPhotoButtonDisabled: {
    backgroundColor: '#ccc',
    opacity: 0.7,
  },
  selectedImageContainer: {
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 20,
    paddingHorizontal: 20,
  },
  selectedImage: {
    width: 150,
    height: 150,
    borderRadius: 8,
    marginBottom: 10,
    borderWidth: 2,
    borderColor: '#007AFF',
  },
  selectedImageText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
    textAlign: 'center',
  },
});

export default PhotoInstructionsScreen;
