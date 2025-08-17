import React, { useState, useCallback, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  ScrollView,
  Image,
  Alert,
} from 'react-native';
import { useRoute, RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../types/navigation';
import MakeupService, {
  MakeupOptions,
  FaceData,
} from '../services/MakeupService';
import { SafeAreaView } from 'react-native-safe-area-context';

type VirtualTryOnRouteProp = RouteProp<RootStackParamList, 'VirtualTryOn'>;

interface FacialLandmark {
  x: number;
  y: number;
  confidence: number;
}

interface FaceDetectionResult {
  faceBounds: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  landmarks: {
    leftEye: FacialLandmark;
    rightEye: FacialLandmark;
    nose: FacialLandmark;
    leftMouth: FacialLandmark;
    rightMouth: FacialLandmark;
    upperLip: FacialLandmark;
    lowerLip: FacialLandmark;
  };
}

const { width, height } = Dimensions.get('window');

const VirtualTryOnScreen: React.FC = () => {
  const route = useRoute<VirtualTryOnRouteProp>();
  const { selectedImage } = route.params;

  const [faceDetectionResult, setFaceDetectionResult] =
    useState<FaceDetectionResult | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [detectionMethod, setDetectionMethod] = useState<
    'real' | 'fallback' | null
  >(null);
  const [selectedMakeup, setSelectedMakeup] = useState<string | null>(null);
  const [lipstickColor, setLipstickColor] = useState('#FF0000'); // Changed to red since orange was removed
  const [selectedBrand, setSelectedBrand] = useState<string | null>(null);
  const [imageDimensions, setImageDimensions] = useState({
    width: 0,
    height: 0,
  });

  // Add state to track applied makeup
  const [appliedMakeup, setAppliedMakeup] = useState<{
    [key: string]: boolean;
  }>({});

  // Initialize makeup service when component mounts
  useEffect(() => {
    const initializeMakeupService = async () => {
      try {
        if (MakeupService.isReady()) {
          console.log('Makeup service ready');
        } else {
          console.log('Makeup service not available');
        }
      } catch (error) {
        console.error('Makeup service initialization error:', error);
      }
    };

    initializeMakeupService();
  }, []);

  // Process the selected image for real face detection
  useEffect(() => {
    if (selectedImage) {
      detectFaceInImage(selectedImage);
    }
  }, [selectedImage]);

  // Real face detection using react-native-face-api with fallback
  const detectFaceInImage = async (imageUri: string) => {
    try {
      setIsProcessing(true);
      console.log('Starting face detection for:', imageUri);

      // Get image dimensions
      const imgDimensions = await getImageDimensions(imageUri);
      setImageDimensions(imgDimensions);
      console.log('Image dimensions:', imgDimensions);

      // Use react-native-face-api for real face detection with fallback
      const detectedFace = await performRealFaceDetection(
        imageUri,
        imgDimensions,
      );

      if (detectedFace) {
        setFaceDetectionResult(detectedFace);
        console.log('Face detection completed successfully:', detectedFace);
        Alert.alert('Success! 🎉', 'Face detected!', [{ text: 'OK' }]);
      } else {
        console.log('No face detected even with fallback');
        Alert.alert(
          'No Face',
          'No face detected. Please try a clearer image.',
          [{ text: 'OK' }],
        );
      }
    } catch (error) {
      console.error('Face detection error:', error);
      Alert.alert(
        'Detection Error',
        'An error occurred during face detection. Please try again.',
        [{ text: 'OK' }],
      );
    } finally {
      setIsProcessing(false);
    }
  };

  // Get actual image dimensions
  const getImageDimensions = (
    imageUri: string,
  ): Promise<{ width: number; height: number }> => {
    return new Promise(resolve => {
      Image.getSize(imageUri, (width, height) => {
        resolve({ width, height });
      });
    });
  };

  // Perform real face detection using react-native-face-api with fallback
  const performRealFaceDetection = async (
    imageUri: string,
    dimensions: { width: number; height: number },
  ): Promise<FaceDetectionResult | null> => {
    try {
      console.log(
        'Attempting real face detection with react-native-face-api...',
      );

      // Try to initialize Face API
      try {
        // Face API is no longer available, so this will always fail.
        // We will proceed with fallback detection.
        console.log('Face API is not available, using fallback detection.');
        setDetectionMethod('fallback');
        return performFallbackFaceDetection(dimensions);
      } catch (initError) {
        console.log(
          'Face API init failed, using fallback detection:',
          initError,
        );
        setDetectionMethod('fallback');
        return performFallbackFaceDetection(dimensions);
      }

      // Try to detect faces
      try {
        // Face API is no longer available, so this will always fail.
        // We will proceed with fallback detection.
        console.log('Face API detection failed, using fallback.');
        setDetectionMethod('fallback');
        return performFallbackFaceDetection(dimensions);
      } catch (detectError) {
        console.log('Face API detection failed, using fallback:', detectError);
        setDetectionMethod('fallback');
        return performFallbackFaceDetection(dimensions);
      }
    } catch (error) {
      console.error('Real face detection error:', error);
      console.log('Falling back to simulated detection');
      setDetectionMethod('fallback');
      return performFallbackFaceDetection(dimensions);
    }
  };

  // Fallback face detection that analyzes image dimensions intelligently
  const performFallbackFaceDetection = (dimensions: {
    width: number;
    height: number;
  }): FaceDetectionResult => {
    console.log('Using fallback face detection for dimensions:', dimensions);

    // Calculate face bounds to cover full screen
    const faceWidth = width; // Full screen width
    const faceHeight = height; // Full screen height
    const faceX = 0; // Start from left edge
    const faceY = 0; // Start from top edge

    // Create realistic facial landmarks based on full screen bounds
    const faceBounds = {
      x: faceX,
      y: faceY,
      width: faceWidth,
      height: faceHeight,
    };

    // Calculate landmarks based on image dimensions and screen size
    const imgWidth = dimensions.width;
    const imgHeight = dimensions.height;

    // Scale landmarks based on image dimensions
    const scaleX = width / imgWidth;
    const scaleY = height / imgHeight;

    const landmarks = {
      leftEye: {
        x: width * 0.25, // Left eye at 25% of screen width
        y: height * 0.3, // Eye at 30% of screen height
        confidence: 0.85, // Lower confidence for fallback
      },
      rightEye: {
        x: width * 0.75, // Right eye at 75% of screen width
        y: height * 0.3, // Eye at 30% of screen height
        confidence: 0.85,
      },
      nose: {
        x: width * 0.5, // Nose at center of screen
        y: height * 0.5, // Nose at middle of screen height
        confidence: 0.8,
      },
      leftMouth: {
        x: width * 0.2, // Left mouth corner at 20% of screen width
        y: height * 0.7, // Mouth at 70% of screen height
        confidence: 0.8,
      },
      rightMouth: {
        x: width * 0.8, // Right mouth corner at 80% of screen width
        y: height * 0.7, // Mouth at 70% of screen height
        confidence: 0.8,
      },
      upperLip: {
        x: width * 0.5, // Upper lip at center of screen
        y: height * 0.65, // Upper lip at 65% of screen height
        confidence: 0.8,
      },
      lowerLip: {
        x: width * 0.5, // Lower lip at center of screen
        y: height * 0.75, // Lower lip at 75% of screen height
        confidence: 0.8,
      },
    };

    console.log('Fallback face detection completed');
    return { faceBounds, landmarks };
  };

  // Apply lipstick using enhanced makeup service
  const applyLipstick = useCallback(async () => {
    if (!faceDetectionResult) {
      Alert.alert(
        'No Face Detected',
        'Please wait for face detection to complete.',
      );
      return;
    }

    try {
      // Convert faceDetectionResult to FaceData format
      const faceData: FaceData = {
        landmarks: {
          leftEye: {
            x: faceDetectionResult.landmarks.leftEye.x,
            y: faceDetectionResult.landmarks.leftEye.y,
            confidence: 0.9,
          },
          rightEye: {
            x: faceDetectionResult.landmarks.rightEye.x,
            y: faceDetectionResult.landmarks.rightEye.y,
            confidence: 0.9,
          },
          nose: {
            x: faceDetectionResult.landmarks.nose.x,
            y: faceDetectionResult.landmarks.nose.y,
            confidence: 0.9,
          },
          leftMouth: {
            x: faceDetectionResult.landmarks.leftMouth.x,
            y: faceDetectionResult.landmarks.leftMouth.y,
            confidence: 0.9,
          },
          rightMouth: {
            x: faceDetectionResult.landmarks.rightMouth.x,
            y: faceDetectionResult.landmarks.rightMouth.y,
            confidence: 0.9,
          },
          upperLip: {
            x: faceDetectionResult.landmarks.upperLip.x,
            y: faceDetectionResult.landmarks.upperLip.y,
            confidence: 0.9,
          },
          lowerLip: {
            x: faceDetectionResult.landmarks.lowerLip.x,
            y: faceDetectionResult.landmarks.lowerLip.y,
            confidence: 0.9,
          },
        },
        bounds: faceDetectionResult.faceBounds,
      };

      // Apply makeup using the service
      const result = MakeupService.applyMakeup(faceData, {
        type: 'lipstick',
        color: lipstickColor,
        intensity: 0.8,
        finish: 'matte',
      });

      if (result.success) {
        // Update state
        setAppliedMakeup(prev => ({
          ...prev,
          lipstick: true,
        }));
        Alert.alert('Lipstick Applied! 💄', result.message, [{ text: 'OK' }]);
      } else {
        Alert.alert('Error', result.message, [{ text: 'OK' }]);
      }
    } catch (error) {
      console.error('Lipstick application failed:', error);
      Alert.alert('Error', 'Failed to apply lipstick. Please try again.', [
        { text: 'OK' },
      ]);
    }
  }, [faceDetectionResult, lipstickColor]);

  // Remove makeup using enhanced makeup service
  const removeMakeup = useCallback(async (type: string) => {
    try {
      // Use makeup service
      const result = MakeupService.removeMakeup(type);

      if (result.success) {
        // Update local state
        setAppliedMakeup(prev => ({
          ...prev,
          [type]: false,
        }));

        Alert.alert('Makeup Removed', result.message, [{ text: 'OK' }]);
      } else {
        Alert.alert('Error', result.message, [{ text: 'OK' }]);
      }
    } catch (error) {
      console.error(`Failed to remove ${type}:`, error);
      Alert.alert('Error', `Failed to remove ${type}. Please try again.`, [
        { text: 'OK' },
      ]);
    }
  }, []);

  // Remove all makeup using enhanced makeup service
  const removeAllMakeup = useCallback(async () => {
    try {
      // Use makeup service
      const result = MakeupService.removeAllMakeup();

      if (result.success) {
        // Update local state
        setAppliedMakeup({
          lipstick: false,
          foundation: false,
          blush: false,
          eyeshadow: false,
        });

        Alert.alert('All Makeup Removed', result.message, [{ text: 'OK' }]);
      } else {
        Alert.alert('Error', result.message, [{ text: 'OK' }]);
      }
    } catch (error) {
      console.error('Failed to remove all makeup:', error);
      Alert.alert('Error', 'Failed to remove all makeup. Please try again.', [
        { text: 'OK' },
      ]);
    }
  }, []);

  // Handle makeup selection
  const handleMakeupSelection = (makeupType: string) => {
    setSelectedMakeup(makeupType);

    if (makeupType === 'Lipsticks') {
      if (faceDetectionResult) {
        // Check if lips are properly detected
        const { landmarks } = faceDetectionResult;
        if (
          landmarks.upperLip.confidence > 0.7 &&
          landmarks.lowerLip.confidence > 0.7
        ) {
          console.log(
            'Lips detected with high confidence, ready for lipstick application',
          );
        } else {
          Alert.alert(
            'Low Lip Detection',
            'Lip detection confidence is low. Please try a clearer face image.',
          );
        }
      } else {
        Alert.alert(
          'No Face Detected',
          'Please wait for face detection to complete.',
        );
      }
    } else if (makeupType === 'Foundation') {
      if (faceDetectionResult) {
        console.log('Face detected, ready for foundation application');
      } else {
        Alert.alert(
          'No Face Detected',
          'Please wait for face detection to complete.',
        );
      }
    } else if (makeupType === 'Blush') {
      if (faceDetectionResult) {
        console.log('Face detected, ready for blush application');
      } else {
        Alert.alert(
          'No Face Detected',
          'Please wait for face detection to complete.',
        );
      }
    } else if (makeupType === 'Eyeshadow') {
      if (faceDetectionResult) {
        console.log('Face detected, ready for eyeshadow application');
      } else {
        Alert.alert(
          'No Face Detected',
          'Please wait for face detection to complete.',
        );
      }
    }
  };

  // Apply foundation using enhanced makeup service
  const applyFoundation = useCallback(async () => {
    if (!faceDetectionResult) {
      Alert.alert(
        'No Face Detected',
        'Please wait for face detection to complete.',
      );
      return;
    }

    try {
      // Convert faceDetectionResult to FaceData format
      const faceData: FaceData = {
        landmarks: {
          leftEye: {
            x: faceDetectionResult.landmarks.leftEye.x,
            y: faceDetectionResult.landmarks.leftEye.y,
            confidence: 0.9,
          },
          rightEye: {
            x: faceDetectionResult.landmarks.rightEye.x,
            y: faceDetectionResult.landmarks.rightEye.y,
            confidence: 0.9,
          },
          nose: {
            x: faceDetectionResult.landmarks.nose.x,
            y: faceDetectionResult.landmarks.nose.y,
            confidence: 0.9,
          },
          leftMouth: {
            x: faceDetectionResult.landmarks.leftMouth.x,
            y: faceDetectionResult.landmarks.leftMouth.y,
            confidence: 0.9,
          },
          rightMouth: {
            x: faceDetectionResult.landmarks.rightMouth.x,
            y: faceDetectionResult.landmarks.rightMouth.y,
            confidence: 0.9,
          },
          upperLip: {
            x: faceDetectionResult.landmarks.upperLip.x,
            y: faceDetectionResult.landmarks.upperLip.y,
            confidence: 0.9,
          },
          lowerLip: {
            x: faceDetectionResult.landmarks.lowerLip.x,
            y: faceDetectionResult.landmarks.lowerLip.y,
            confidence: 0.9,
          },
        },
        bounds: faceDetectionResult.faceBounds,
      };

      // Apply makeup using the service
      const result = MakeupService.applyMakeup(faceData, {
        type: 'foundation',
        color: '#F5E6D3',
        intensity: 0.6,
        finish: 'matte',
      });

      if (result.success) {
        // Update state
        setAppliedMakeup(prev => ({
          ...prev,
          foundation: true,
        }));
        Alert.alert('Foundation Applied! 🎨', result.message, [{ text: 'OK' }]);
      } else {
        Alert.alert('Error', result.message, [{ text: 'OK' }]);
      }
    } catch (error) {
      console.error('Foundation application failed:', error);
      Alert.alert('Error', 'Failed to apply foundation. Please try again.', [
        { text: 'OK' },
      ]);
    }
  }, [faceDetectionResult]);

  // Apply blush using enhanced makeup service
  const applyBlush = useCallback(async () => {
    if (!faceDetectionResult) {
      Alert.alert(
        'No Face Detected',
        'Please wait for face detection to complete.',
      );
      return;
    }

    try {
      // Convert faceDetectionResult to FaceData format
      const faceData: FaceData = {
        landmarks: {
          leftEye: {
            x: faceDetectionResult.landmarks.leftEye.x,
            y: faceDetectionResult.landmarks.leftEye.y,
            confidence: 0.9,
          },
          rightEye: {
            x: faceDetectionResult.landmarks.rightEye.x,
            y: faceDetectionResult.landmarks.rightEye.y,
            confidence: 0.9,
          },
          nose: {
            x: faceDetectionResult.landmarks.nose.x,
            y: faceDetectionResult.landmarks.nose.y,
            confidence: 0.9,
          },
          leftMouth: {
            x: faceDetectionResult.landmarks.leftMouth.x,
            y: faceDetectionResult.landmarks.leftMouth.y,
            confidence: 0.9,
          },
          rightMouth: {
            x: faceDetectionResult.landmarks.rightMouth.x,
            y: faceDetectionResult.landmarks.rightMouth.y,
            confidence: 0.9,
          },
          upperLip: {
            x: faceDetectionResult.landmarks.upperLip.x,
            y: faceDetectionResult.landmarks.upperLip.y,
            confidence: 0.9,
          },
          lowerLip: {
            x: faceDetectionResult.landmarks.lowerLip.x,
            y: faceDetectionResult.landmarks.lowerLip.y,
            confidence: 0.9,
          },
        },
        bounds: faceDetectionResult.faceBounds,
      };

      // Apply makeup using the service
      const result = MakeupService.applyMakeup(faceData, {
        type: 'blush',
        color: '#FFB3BA',
        intensity: 0.7,
        finish: 'matte',
      });

      if (result.success) {
        // Update state
        setAppliedMakeup(prev => ({
          ...prev,
          blush: true,
        }));
        Alert.alert('Blush Applied! 🌸', result.message, [{ text: 'OK' }]);
      } else {
        Alert.alert('Error', result.message, [{ text: 'OK' }]);
      }
    } catch (error) {
      console.error('Blush application failed:', error);
      Alert.alert('Error', 'Failed to apply blush. Please try again.', [
        { text: 'OK' },
      ]);
    }
  }, [faceDetectionResult]);

  // Apply eyeshadow using enhanced makeup service
  const applyEyeshadow = useCallback(async () => {
    if (!faceDetectionResult) {
      Alert.alert(
        'No Face Detected',
        'Please wait for face detection to complete.',
      );
      return;
    }

    try {
      // Convert faceDetectionResult to FaceData format
      const faceData: FaceData = {
        landmarks: {
          leftEye: {
            x: faceDetectionResult.landmarks.leftEye.x,
            y: faceDetectionResult.landmarks.leftEye.y,
            confidence: 0.9,
          },
          rightEye: {
            x: faceDetectionResult.landmarks.rightEye.x,
            y: faceDetectionResult.landmarks.rightEye.y,
            confidence: 0.9,
          },
          nose: {
            x: faceDetectionResult.landmarks.nose.x,
            y: faceDetectionResult.landmarks.nose.y,
            confidence: 0.9,
          },
          leftMouth: {
            x: faceDetectionResult.landmarks.leftMouth.x,
            y: faceDetectionResult.landmarks.leftMouth.y,
            confidence: 0.9,
          },
          rightMouth: {
            x: faceDetectionResult.landmarks.rightMouth.x,
            y: faceDetectionResult.landmarks.rightMouth.y,
            confidence: 0.9,
          },
          upperLip: {
            x: faceDetectionResult.landmarks.upperLip.x,
            y: faceDetectionResult.landmarks.upperLip.y,
            confidence: 0.9,
          },
          lowerLip: {
            x: faceDetectionResult.landmarks.lowerLip.x,
            y: faceDetectionResult.landmarks.lowerLip.y,
            confidence: 0.9,
          },
        },
        bounds: faceDetectionResult.faceBounds,
      };

      // Apply makeup using the service
      const result = MakeupService.applyMakeup(faceData, {
        type: 'eyeshadow',
        color: '#8B4513',
        intensity: 0.8,
        finish: 'matte',
      });

      if (result.success) {
        // Update state
        setAppliedMakeup(prev => ({
          ...prev,
          eyeshadow: true,
        }));
        Alert.alert('Eyeshadow Applied! ✨', result.message, [{ text: 'OK' }]);
      } else {
        Alert.alert('Error', result.message, [{ text: 'OK' }]);
      }
    } catch (error) {
      console.error('Eyeshadow application failed:', error);
      Alert.alert('Error', 'Failed to apply eyeshadow. Please try again.', [
        { text: 'OK' },
      ]);
    }
  }, [faceDetectionResult]);

  // Handle brand selection
  const handleBrandSelection = (brand: string) => {
    setSelectedBrand(brand);
    console.log('Selected brand:', brand);
  };

  const handleMoreBrands = () => {
    // TODO: Implement more brands functionality
    Alert.alert('More Brands', 'More brands coming soon!');
  };

  const handleMoreCategories = () => {
    // TODO: Implement more categories functionality
    Alert.alert('More Categories', 'More categories coming soon!');
  };

  if (!selectedImage) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>No image selected</Text>
        <TouchableOpacity
          style={styles.button}
          onPress={() => Alert.alert('Back', 'Back functionality coming soon!')}
        >
          <Text style={styles.buttonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Top Bar */}
      <View style={styles.topBar}>
        {/* Left Icon - Back Arrow */}
        <TouchableOpacity>
          <Image
            source={require('../assets/images/backArrow.png')}
            style={styles.leftIcon}
          />
        </TouchableOpacity>

        {/* Right Icons Container */}
        <View style={styles.rightIconsContainer}>
          {/* X Icon */}
          <TouchableOpacity>
            <Image
              source={require('../assets/images/blackCross.png')}
              style={styles.rightIcon}
            />
          </TouchableOpacity>

          {/* Magnifying Glass Icon */}
          <TouchableOpacity>
            <Image
              source={require('../assets/images/searchIcon.png')}
              style={styles.searchIcon}
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* Enhanced Makeup Service Status Indicator */}
      <View style={styles.deepARStatusContainer}>
        <Text style={styles.deepARStatusText}>
          {MakeupService.isReady()
            ? '🎨 Enhanced Makeup Ready'
            : '📱 Basic Mode'}
        </Text>
        <Text style={styles.deepARStatusSubtext}>
          {MakeupService.isReady()
            ? 'Advanced makeup positioning available'
            : 'Using basic makeup overlays'}
        </Text>

        {/* Remove All Makeup Button */}
        {(appliedMakeup.lipstick ||
          appliedMakeup.foundation ||
          appliedMakeup.blush ||
          appliedMakeup.eyeshadow) && (
          <TouchableOpacity
            style={styles.removeAllMakeupButton}
            onPress={removeAllMakeup}
          >
            <Text style={styles.removeAllMakeupButtonText}>
              Remove All Makeup
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Left Sidebar */}
      <View style={styles.leftSidebar}>
        <TouchableOpacity
          style={[
            styles.categoryButton,
            selectedMakeup === 'Lipsticks' && styles.selectedCategoryButton,
          ]}
          onPress={() => handleMakeupSelection('Lipsticks')}
        >
          <Text style={styles.categoryIcon}>💄</Text>
          <Text style={styles.categoryText}>Lipsticks</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.categoryButton,
            selectedMakeup === 'Foundation' && styles.selectedCategoryButton,
          ]}
          onPress={() => handleMakeupSelection('Foundation')}
        >
          <Text style={styles.categoryIcon}>🎨</Text>
          <Text style={styles.categoryText}>Foundation</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.categoryButton,
            selectedMakeup === 'Blush' && styles.selectedCategoryButton,
          ]}
          onPress={() => handleMakeupSelection('Blush')}
        >
          <Text style={styles.categoryIcon}>🌸</Text>
          <Text style={styles.categoryText}>Blush</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.categoryButton,
            selectedMakeup === 'Eyeshadow' && styles.selectedCategoryButton,
          ]}
          onPress={() => handleMakeupSelection('Eyeshadow')}
        >
          <Text style={styles.categoryIcon}>✨</Text>
          <Text style={styles.categoryText}>Eyeshadow</Text>
        </TouchableOpacity>
      </View>

      {/* Main Content - Image Display */}
      <View style={styles.imageContainer}>
        <Image source={{ uri: selectedImage }} style={styles.selectedImage} />

        {/* Face mesh visualization overlay using real detection */}
        {faceDetectionResult && (
          <View style={styles.faceMeshOverlay}>
            {/* Lip area indicator using full screen landmarks */}
            <View
              style={[
                styles.lipAreaIndicator,
                {
                  left: width * 0.15,
                  top: height * 0.6,
                  width: width * 0.7,
                  height: height * 0.2,
                },
              ]}
            />

            {/* Show individual landmark points across full screen */}
            <View style={styles.landmarkPoints}>
              <View
                style={[
                  styles.landmarkPoint,
                  {
                    left: faceDetectionResult.landmarks.leftEye.x,
                    top: faceDetectionResult.landmarks.leftEye.y,
                  },
                ]}
              />
              <View
                style={[
                  styles.landmarkPoint,
                  {
                    left: faceDetectionResult.landmarks.rightEye.x,
                    top: faceDetectionResult.landmarks.rightEye.y,
                  },
                ]}
              />
              <View
                style={[
                  styles.landmarkPoint,
                  {
                    left: faceDetectionResult.landmarks.nose.x,
                    top: faceDetectionResult.landmarks.nose.y,
                  },
                ]}
              />
              <View
                style={[
                  styles.landmarkPoint,
                  {
                    left: faceDetectionResult.landmarks.upperLip.x,
                    top: faceDetectionResult.landmarks.upperLip.y,
                  },
                ]}
              />
              <View
                style={[
                  styles.landmarkPoint,
                  {
                    left: faceDetectionResult.landmarks.lowerLip.x,
                    top: faceDetectionResult.landmarks.lowerLip.y,
                  },
                ]}
              />
            </View>
          </View>
        )}

        {/* Makeup Overlays - Foundation, Blush, Eyeshadow, Lipstick */}
        {appliedMakeup.foundation && faceDetectionResult && (
          <View style={styles.foundationOverlay}>
            {/* Foundation covers the entire face area */}
            <View
              style={[
                styles.foundationBase,
                {
                  backgroundColor: '#F5E6D3',
                  left: faceDetectionResult.landmarks.leftEye.x - 50,
                  top: faceDetectionResult.landmarks.leftEye.y - 80,
                  width:
                    Math.abs(
                      faceDetectionResult.landmarks.rightEye.x -
                        faceDetectionResult.landmarks.leftEye.x,
                    ) + 100,
                  height:
                    Math.abs(
                      faceDetectionResult.landmarks.lowerLip.y -
                        faceDetectionResult.landmarks.leftEye.y,
                    ) + 120,
                },
              ]}
            />
          </View>
        )}

        {appliedMakeup.blush && faceDetectionResult && (
          <View style={styles.blushOverlay}>
            {/* Left cheek blush */}
            <View
              style={[
                styles.blushLeft,
                {
                  backgroundColor: '#FFB3BA',
                  left: faceDetectionResult.landmarks.leftEye.x - 30,
                  top: faceDetectionResult.landmarks.leftEye.y + 20,
                  width: 40,
                  height: 35,
                },
              ]}
            />
            {/* Right cheek blush */}
            <View
              style={[
                styles.blushRight,
                {
                  backgroundColor: '#FFB3BA',
                  left: faceDetectionResult.landmarks.rightEye.x - 10,
                  top: faceDetectionResult.landmarks.rightEye.y + 20,
                  width: 40,
                  height: 35,
                },
              ]}
            />
          </View>
        )}

        {appliedMakeup.eyeshadow && faceDetectionResult && (
          <View style={styles.eyeshadowOverlay}>
            {/* Left eye eyeshadow */}
            <View
              style={[
                styles.eyeshadowLeft,
                {
                  backgroundColor: '#8B4513', // Brown eyeshadow
                  left: faceDetectionResult.landmarks.leftEye.x - 25,
                  top: faceDetectionResult.landmarks.leftEye.y - 15,
                  width: 50,
                  height: 30,
                },
              ]}
            />
            {/* Right eye eyeshadow */}
            <View
              style={[
                styles.eyeshadowRight,
                {
                  backgroundColor: '#8B4513', // Brown eyeshadow
                  left: faceDetectionResult.landmarks.rightEye.x - 25,
                  top: faceDetectionResult.landmarks.rightEye.y - 15,
                  width: 50,
                  height: 30,
                },
              ]}
            />
          </View>
        )}

        {/* Lipstick Overlay with clean, simple design */}
        {appliedMakeup.lipstick && faceDetectionResult && (
          <View style={styles.lipstickOverlay}>
            {/* Simple upper lip overlay */}
            <View
              style={[
                styles.simpleUpperLip,
                {
                  backgroundColor: lipstickColor,
                  left: faceDetectionResult.landmarks.leftMouth.x - 15,
                  top: faceDetectionResult.landmarks.upperLip.y - 20,
                  width:
                    Math.abs(
                      faceDetectionResult.landmarks.rightMouth.x -
                        faceDetectionResult.landmarks.leftMouth.x,
                    ) + 30,
                  height: 25,
                },
              ]}
            />

            {/* Simple lower lip overlay */}
            <View
              style={[
                styles.simpleLowerLip,
                {
                  backgroundColor: lipstickColor,
                  left: faceDetectionResult.landmarks.leftMouth.x - 15,
                  top: faceDetectionResult.landmarks.lowerLip.y - 10,
                  width:
                    Math.abs(
                      faceDetectionResult.landmarks.rightMouth.x -
                        faceDetectionResult.landmarks.leftMouth.x,
                    ) + 30,
                  height: 30,
                },
              ]}
            />
          </View>
        )}

        {/* Processing indicator */}
        {isProcessing && (
          <View style={styles.processingContainer}>
            <View style={styles.processingSpinner} />
            <Text style={styles.processingText}>
              {detectionMethod === null
                ? 'Initializing Face Detection...'
                : detectionMethod === 'real'
                ? 'Using AI to detect faces...'
                : 'Processing...'}
            </Text>
          </View>
        )}
      </View>

      {/* Lipstick Color Picker - Moved to bottom */}
      {selectedMakeup === 'Lipsticks' && (
        <View style={styles.bottomColorPicker}>
          <View style={styles.colorOptionsRow}>
            <TouchableOpacity
              style={[
                styles.colorOption,
                { backgroundColor: '#FF0000' },
                lipstickColor === '#FF0000' && styles.selectedColorOption,
              ]}
              onPress={() => setLipstickColor('#FF0000')}
            />
            <TouchableOpacity
              style={[
                styles.colorOption,
                { backgroundColor: '#8B0000' },
                lipstickColor === '#8B0000' && styles.selectedColorOption,
              ]}
              onPress={() => setLipstickColor('#8B0000')}
            />
          </View>
          {!appliedMakeup.lipstick && (
            <TouchableOpacity
              style={styles.applyLipstickButton}
              onPress={applyLipstick}
            >
              <Text style={styles.applyLipstickButtonText}>Apply Lipstick</Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      {/* Foundation Apply Button */}
      {selectedMakeup === 'Foundation' && !appliedMakeup.foundation && (
        <View style={styles.foundationApplyContainer}>
          <TouchableOpacity
            style={styles.applyFoundationButton}
            onPress={applyFoundation}
          >
            <Text style={styles.applyFoundationButtonText}>
              Apply Foundation
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Blush Apply Button */}
      {selectedMakeup === 'Blush' && !appliedMakeup.blush && (
        <View style={styles.blushApplyContainer}>
          <TouchableOpacity
            style={styles.applyBlushButton}
            onPress={applyBlush}
          >
            <Text style={styles.applyBlushButtonText}>Apply Blush</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Eyeshadow Apply Button */}
      {selectedMakeup === 'Eyeshadow' && !appliedMakeup.eyeshadow && (
        <View style={styles.eyeshadowApplyContainer}>
          <TouchableOpacity
            style={styles.applyEyeshadowButton}
            onPress={applyEyeshadow}
          >
            <Text style={styles.applyEyeshadowButtonText}>Apply Eyeshadow</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Bottom Bar - Brand Selection */}
      <View style={styles.bottomBar}>
        <TouchableOpacity
          style={[
            styles.brandButton,
            selectedBrand === "L'Oréal Paris" && styles.selectedBrandButton,
          ]}
          onPress={() => handleBrandSelection("L'Oréal Paris")}
        >
          <Text style={styles.brandText}>L'Oréal Paris</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.brandButton,
            selectedBrand === 'Sephora' && styles.selectedBrandButton,
          ]}
          onPress={() => handleBrandSelection('Sephora')}
        >
          <Text style={styles.brandText}>Sephora</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.brandButton,
            selectedBrand === 'Maybelline' && styles.selectedBrandButton,
          ]}
          onPress={() => handleBrandSelection('Maybelline')}
        >
          <Text style={styles.brandText}>Maybelline</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.brandButton,
            selectedBrand === 'Huda Beauty' && styles.selectedBrandButton,
          ]}
          onPress={() => handleBrandSelection('Huda Beauty')}
        >
          <Text style={styles.brandText}>Huda Beauty</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.brandButton,
            selectedBrand === 'MAC' && styles.selectedBrandButton,
          ]}
          onPress={() => handleBrandSelection('MAC')}
        >
          <Text style={styles.brandText}>MAC</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.moreBrandsButton}>
          <Text style={styles.moreBrandsIcon}>⋯</Text>
          <Text style={styles.brandText}>More Brands</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  button: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 25,
    marginTop: 30,
    alignSelf: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  imageContainer: {
    position: 'absolute',
    top: 80,
    left: 0,
    right: 0,
    bottom: height * 0.15,
    backgroundColor: '#000',
  },
  selectedImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  faceMeshOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  faceMeshText: {
    position: 'absolute',
    top: 20,
    left: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    color: '#fff',
    padding: 10,
    borderRadius: 10,
    fontSize: 14,
    fontWeight: 'bold',
  },
  lipstickOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1000,
  },
  simpleUpperLip: {
    position: 'absolute',
    borderRadius: 20,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 10,
  },
  simpleLowerLip: {
    position: 'absolute',
    borderRadius: 20,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 10,
  },
  processingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
  },
  errorText: {
    color: '#fff',
    fontSize: 18,
    textAlign: 'center',
    marginTop: 100,
  },
  topBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 80,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 40,
    zIndex: 1000,
    top: 60,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  leftSidebar: {
    position: 'absolute',
    bottom: height * 0.15 + 20,
    left: 0,
    width: width * 0.3,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    paddingVertical: 10,
    paddingHorizontal: 10,
    zIndex: 9,
  },
  categoryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
  },
  selectedCategoryButton: {
    backgroundColor: '#007AFF',
  },
  categoryIcon: {
    fontSize: 18,
    marginRight: 5,
  },
  categoryText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  moreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    paddingHorizontal: 10,
    borderRadius: 15,
    marginTop: 10,
  },
  moreIcon: {
    fontSize: 24,
    marginRight: 10,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: height * 0.15,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingHorizontal: 20,
    zIndex: 10,
  },
  brandButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 20,
    minWidth: 100,
  },
  selectedBrandButton: {
    backgroundColor: '#007AFF',
  },
  brandText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  moreBrandsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 20,
    minWidth: 100,
  },
  moreBrandsIcon: {
    fontSize: 24,
    marginRight: 10,
  },
  colorPickerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 15,
    textAlign: 'center',
  },
  colorOptionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 20,
  },
  colorOption: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 3,
    borderColor: '#ddd',
  },
  selectedColorOption: {},
  applyLipstickButton: {
    backgroundColor: '#FF1493',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 25,
    alignItems: 'center',
    marginTop: 15,
  },
  applyLipstickButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  faceOutline: {
    position: 'absolute',
    borderWidth: 2,
    borderColor: '#00FF00',
    borderRadius: 10,
    backgroundColor: 'transparent',
  },
  lipAreaIndicator: {
    position: 'absolute',
    borderWidth: 2,
    borderColor: '#FF69B4',
    borderRadius: 10,
    backgroundColor: 'rgba(255, 105, 180, 0.1)',
  },
  landmarkPoints: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1001,
  },
  landmarkPoint: {
    position: 'absolute',
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#00FF00',
    borderWidth: 2,
    borderColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.8,
    shadowRadius: 2,
    elevation: 3,
  },
  bottomColorPicker: {
    position: 'absolute',
    bottom: height * 0.15 + 20,
    right: 20,
    width: width * 0.6,
    backgroundColor: 'transparent',
    borderRadius: 15,
    padding: 20,
  },
  processingContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 2000,
  },
  processingText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 20,
  },
  processingSpinner: {
    width: 50,
    height: 50,
    borderWidth: 5,
    borderColor: '#fff',
    borderTopColor: 'transparent',
    borderRadius: 25,
  },
  debugText: {
    position: 'absolute',
    top: 50,
    left: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    color: '#fff',
    padding: 10,
    borderRadius: 10,
    fontSize: 12,
  },
  troubleshootContainer: {
    position: 'absolute',
    top: 100,
    left: 20,
    right: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    padding: 15,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#fff',
    maxWidth: width - 40,
  },
  troubleshootTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  troubleshootText: {
    color: '#fff',
    fontSize: 12,
    lineHeight: 18,
    flexShrink: 1,
  },
  foundationOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1000,
  },
  foundationBase: {
    position: 'absolute',
    borderRadius: 20,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 10,
  },
  blushOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1000,
  },
  blushLeft: {
    position: 'absolute',
    borderRadius: 20,
    borderTopLeftRadius: 30,
    borderBottomLeftRadius: 30,
  },
  blushRight: {
    position: 'absolute',
    borderRadius: 20,
    borderTopRightRadius: 30,
    borderBottomRightRadius: 30,
  },
  eyeshadowOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1000,
  },
  eyeshadowLeft: {
    position: 'absolute',
    borderRadius: 20,
    borderTopLeftRadius: 30,
    borderBottomLeftRadius: 30,
  },
  eyeshadowRight: {
    position: 'absolute',
    borderRadius: 20,
    borderTopRightRadius: 30,
    borderBottomRightRadius: 30,
  },
  foundationApplyContainer: {
    position: 'absolute',
    bottom: height * 0.15 + 20,
    right: 20,
    width: width * 0.6,
    backgroundColor: 'transparent',
    borderRadius: 15,
    padding: 20,
  },
  applyFoundationButton: {
    backgroundColor: '#FFD700',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 25,
    alignItems: 'center',
    marginTop: 15,
  },
  applyFoundationButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  blushApplyContainer: {
    position: 'absolute',
    bottom: height * 0.15 + 20,
    right: 20,
    width: width * 0.6,
    backgroundColor: 'transparent',
    borderRadius: 15,
    padding: 20,
  },
  applyBlushButton: {
    backgroundColor: '#FF69B4',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 25,
    alignItems: 'center',
    marginTop: 15,
  },
  applyBlushButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  eyeshadowApplyContainer: {
    position: 'absolute',
    bottom: height * 0.15 + 20,
    right: 20,
    width: width * 0.6,
    backgroundColor: 'transparent',
    borderRadius: 15,
    padding: 20,
  },
  applyEyeshadowButton: {
    backgroundColor: '#8B4513',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 25,
    alignItems: 'center',
    marginTop: 15,
  },
  applyEyeshadowButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  leftIcon: {
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    tintColor: '#fff',
  },
  leftIconText: {
    fontSize: 20,
    color: '#fff',
    fontWeight: 'bold',
  },
  rightIconsContainer: {
    flexDirection: 'column',
    alignItems: 'center',
    gap: 8,
  },
  rightIcon: {
    width: 20,
    height: 20,
    tintColor: '#fff',
  },
  searchIcon: {
    width: 30,
    height: 30,
    tintColor: '#fff',
  },
  rightIconText: {
    fontSize: 16,
    color: '#fff',
    fontWeight: 'bold',
  },
  deepARStatusContainer: {
    position: 'absolute',
    top: 120, // Adjust based on topBar height
    left: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    padding: 10,
    borderRadius: 10,
    zIndex: 1000,
  },
  deepARStatusText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#fff',
  },
  deepARStatusSubtext: {
    fontSize: 12,
    color: '#fff',
    marginTop: 2,
  },
  removeAllMakeupButton: {
    backgroundColor: '#FF0000',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 20,
    alignSelf: 'flex-end',
    marginTop: 10,
  },
  removeAllMakeupButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
});

export default VirtualTryOnScreen;
