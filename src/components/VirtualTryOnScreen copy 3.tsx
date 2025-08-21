import React, { useState, useCallback, useEffect, useRef } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Alert,
  ScrollView,
} from 'react-native';
import { RouteProp, useRoute } from '@react-navigation/native';
import { RootStackParamList } from '../types/navigation';
import { SafeAreaView } from 'react-native-safe-area-context';
import SimpleMakeupService, {
  MakeupOptions,
  FaceData,
} from '../services/SimpleMakeupService';

type RoutePropType = RouteProp<RootStackParamList, 'VirtualTryOn'>;

const { width, height } = Dimensions.get('window');

const VirtualTryOnScreen: React.FC = () => {
  const route = useRoute<RoutePropType>();
  const { selectedImage } = route.params;

  // State for makeup application
  const [isMakeupReady, setIsMakeupReady] = useState(false);
  const [currentMakeup, setCurrentMakeup] = useState<string | null>(null);
  const [lipstickColor, setLipstickColor] = useState('#FF1493');
  const [isProcessing, setIsProcessing] = useState(false);
  const [appliedMakeup, setAppliedMakeup] = useState<{ [key: string]: any }>(
    {},
  );
  const [faceData, setFaceData] = useState<FaceData | null>(null);
  const [selectedStyle, setSelectedStyle] = useState<string>('natural');
  const [availableStyles, setAvailableStyles] = useState<any[]>([]);

  // Simple color options for lipstick
  const lipstickColors = ['#FF1493', '#FF0000', '#FF69B4', '#FF6B35'];

  // Makeup styles
  const makeupStyles = [
    {
      key: 'natural',
      name: 'Natural',
      icon: '🌿',
      description: 'Everyday natural look',
    },
    {
      key: 'glam',
      name: 'Glam',
      icon: '✨',
      description: 'Bold and glamorous',
    },
    {
      key: 'vintage',
      name: 'Vintage',
      icon: '🎭',
      description: 'Classic 50s style',
    },
    {
      key: 'gothic',
      name: 'Gothic',
      icon: '🖤',
      description: 'Dark and mysterious',
    },
    { key: 'kawaii', name: 'Kawaii', icon: '🌸', description: 'Cute and soft' },
    {
      key: 'professional',
      name: 'Professional',
      icon: '💼',
      description: 'Office ready',
    },
    { key: 'party', name: 'Party', icon: '🎉', description: 'Night out glam' },
    {
      key: 'bridal',
      name: 'Bridal',
      icon: '👰',
      description: 'Wedding day beauty',
    },
  ];

  // Initialize makeup service when component mounts
  useEffect(() => {
    initializeMakeupService();
  }, []);

  const initializeMakeupService = async () => {
    try {
      if (SimpleMakeupService.isReady()) {
        setIsMakeupReady(true);
        console.log('Makeup service ready');

        // Generate simulated face data for demo
        generateSimulatedFaceData();
      } else {
        console.log('Makeup service not available');
        setIsMakeupReady(false);
      }
    } catch (error) {
      console.error('Makeup service initialization error:', error);
      setIsMakeupReady(false);
    }
  };

  // Generate simulated face data for demo purposes
  const generateSimulatedFaceData = () => {
    const simulatedFaceData: FaceData = {
      landmarks: {
        leftEye: { x: width * 0.25, y: height * 0.3, confidence: 0.9 },
        rightEye: { x: width * 0.75, y: height * 0.3, confidence: 0.9 },
        nose: { x: width * 0.5, y: height * 0.5, confidence: 0.9 },
        leftMouth: { x: width * 0.2, y: height * 0.7, confidence: 0.9 },
        rightMouth: { x: width * 0.8, y: height * 0.7, confidence: 0.9 },
        upperLip: { x: width * 0.5, y: height * 0.65, confidence: 0.9 },
        lowerLip: { x: width * 0.5, y: height * 0.75, confidence: 0.9 },
      },
      bounds: {
        x: width * 0.1,
        y: height * 0.1,
        width: width * 0.8,
        height: height * 0.8,
      },
    };
    setFaceData(simulatedFaceData);
  };

  // Apply makeup using the service
  const applyMakeup = async (type: string) => {
    if (!isMakeupReady || !faceData) {
      Alert.alert(
        'Not Ready',
        'Please wait for the makeup service to initialize.',
        [{ text: 'OK' }],
      );
      return;
    }

    setIsProcessing(true);
    try {
      console.log(`Applying ${type} with ${selectedStyle} style...`);

      // Get available styles for this makeup type
      const styles = SimpleMakeupService.getAvailableStyles(type);
      setAvailableStyles(styles);

      // Apply makeup using the service with selected style
      const result = await SimpleMakeupService.applyMakeup(faceData, {
        type: type.toLowerCase() as any,
        style: selectedStyle as any,
        color: type === 'Lipstick' ? lipstickColor : undefined,
        intensity: 0.8,
        finish: 'matte',
      });

      if (result.success) {
        setCurrentMakeup(type);
        setAppliedMakeup(prev => ({
          ...prev,
          [type.toLowerCase()]: result.positioning,
        }));

        // Removed the success alert - no more popup when makeup is applied
        console.log(
          `${type} applied with ${result.style?.name || selectedStyle} style`,
        );
      } else {
        Alert.alert('Error', result.message, [{ text: 'OK' }]);
      }
    } catch (error) {
      console.error(`Failed to apply ${type}:`, error);
      Alert.alert('Error', `Failed to apply ${type}. Please try again.`, [
        { text: 'OK' },
      ]);
    } finally {
      setIsProcessing(false);
    }
  };

  // Remove makeup using the service
  const removeMakeup = async () => {
    try {
      if (currentMakeup) {
        await SimpleMakeupService.removeMakeup(currentMakeup.toLowerCase());
      }
      setCurrentMakeup(null);
      setAppliedMakeup({});
      Alert.alert('Makeup Removed', 'All makeup has been removed!', [
        { text: 'OK' },
      ]);
    } catch (error) {
      console.error('Failed to remove makeup:', error);
      Alert.alert('Error', 'Failed to remove makeup. Please try again.', [
        { text: 'OK' },
      ]);
    }
  };

  // Handle makeup selection
  const handleMakeupSelection = (type: string) => {
    if (currentMakeup === type) {
      removeMakeup();
    } else {
      applyMakeup(type);
    }
  };

  // Handle brand selection
  const handleBrandSelection = (brand: string) => {
    Alert.alert('Brand Selected', `${brand} selected!`, [{ text: 'OK' }]);
  };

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

      {/* DeepAR Status Indicator */}
      <View style={styles.deepARStatusContainer}>
        <Text style={styles.deepARStatusText}>
          {SimpleMakeupService.isReady()
            ? '�� Makeup Ready'
            : '⏳ Initializing Makeup...'}
        </Text>
        <Text style={styles.deepARStatusSubtext}>
          {SimpleMakeupService.isReady()
            ? 'Professional AR makeup available'
            : 'Please wait while makeup initializes'}
        </Text>

        {/* Remove All Makeup Button */}
        {currentMakeup && (
          <TouchableOpacity
            style={styles.removeAllMakeupButton}
            onPress={removeMakeup}
          >
            <Text style={styles.removeAllMakeupButtonText}>
              Remove All Makeup
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Main Image Container */}
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: selectedImage }}
          style={styles.selectedImage}
          resizeMode="cover"
        />

        {/* Makeup Overlays */}
        {appliedMakeup.lipstick && (
          <View style={styles.lipstickOverlay}>
            <View
              style={[
                styles.upperLip,
                {
                  left: appliedMakeup.lipstick.upperLip.left,
                  top: appliedMakeup.lipstick.upperLip.top,
                  width: appliedMakeup.lipstick.upperLip.width,
                  height: appliedMakeup.lipstick.upperLip.height,
                  borderRadius: appliedMakeup.lipstick.upperLip.borderRadius,
                  borderTopLeftRadius:
                    appliedMakeup.lipstick.upperLip.borderTopLeftRadius,
                  borderTopRightRadius:
                    appliedMakeup.lipstick.upperLip.borderTopRightRadius,
                  backgroundColor: lipstickColor,
                },
              ]}
            />
            <View
              style={[
                styles.lowerLip,
                {
                  left: appliedMakeup.lipstick.lowerLip.left,
                  top: appliedMakeup.lipstick.lowerLip.top,
                  width: appliedMakeup.lipstick.lowerLip.width,
                  height: appliedMakeup.lipstick.lowerLip.height,
                  borderRadius: appliedMakeup.lipstick.lowerLip.borderRadius,
                  borderBottomLeftRadius:
                    appliedMakeup.lipstick.lowerLip.borderBottomLeftRadius,
                  borderBottomRightRadius:
                    appliedMakeup.lipstick.lowerLip.borderBottomRightRadius,
                  backgroundColor: lipstickColor,
                },
              ]}
            />
          </View>
        )}

        {appliedMakeup.foundation && (
          <View style={styles.foundationOverlay}>
            <View
              style={[
                styles.foundationBase,
                {
                  left: appliedMakeup.foundation.base.left,
                  top: appliedMakeup.foundation.base.top,
                  width: appliedMakeup.foundation.base.width,
                  height: appliedMakeup.foundation.base.height,
                  borderRadius: appliedMakeup.foundation.base.borderRadius,
                  backgroundColor: '#F5E6D3',
                },
              ]}
            />
          </View>
        )}

        {appliedMakeup.blush && (
          <View style={styles.blushOverlay}>
            <View
              style={[
                styles.blushLeft,
                {
                  left: appliedMakeup.blush.left.left,
                  top: appliedMakeup.blush.left.top,
                  width: appliedMakeup.blush.left.width,
                  height: appliedMakeup.blush.left.height,
                  borderRadius: appliedMakeup.blush.left.borderRadius,
                  backgroundColor: '#FFB3BA',
                },
              ]}
            />
            <View
              style={[
                styles.blushRight,
                {
                  left: appliedMakeup.blush.right.left,
                  top: appliedMakeup.blush.right.top,
                  width: appliedMakeup.blush.right.width,
                  height: appliedMakeup.blush.right.height,
                  borderRadius: appliedMakeup.blush.right.borderRadius,
                  backgroundColor: '#FFB3BA',
                },
              ]}
            />
          </View>
        )}

        {appliedMakeup.eyeshadow && (
          <View style={styles.eyeshadowOverlay}>
            <View
              style={[
                styles.eyeshadowLeft,
                {
                  left: appliedMakeup.eyeshadow.left.left,
                  top: appliedMakeup.eyeshadow.left.top,
                  width: appliedMakeup.eyeshadow.left.width,
                  height: appliedMakeup.eyeshadow.left.height,
                  borderRadius: appliedMakeup.eyeshadow.left.borderRadius,
                  borderTopLeftRadius:
                    appliedMakeup.eyeshadow.left.borderTopLeftRadius,
                  borderBottomLeftRadius:
                    appliedMakeup.eyeshadow.left.borderBottomLeftRadius,
                  backgroundColor: '#8B4513',
                },
              ]}
            />
            <View
              style={[
                styles.eyeshadowRight,
                {
                  left: appliedMakeup.eyeshadow.right.left,
                  top: appliedMakeup.eyeshadow.right.top,
                  width: appliedMakeup.eyeshadow.right.width,
                  height: appliedMakeup.eyeshadow.right.height,
                  borderRadius: appliedMakeup.eyeshadow.right.borderRadius,
                  borderTopRightRadius:
                    appliedMakeup.eyeshadow.right.borderTopRightRadius,
                  borderBottomRightRadius:
                    appliedMakeup.eyeshadow.right.borderBottomRightRadius,
                  backgroundColor: '#8B4513',
                },
              ]}
            />
          </View>
        )}

        {appliedMakeup.eyeliner && (
          <View style={styles.eyelinerOverlay}>
            <View
              style={[
                styles.eyelinerLeft,
                {
                  left: appliedMakeup.eyeliner.left.left,
                  top: appliedMakeup.eyeliner.left.top,
                  width: appliedMakeup.eyeliner.left.width,
                  height: appliedMakeup.eyeliner.left.height,
                  borderRadius: appliedMakeup.eyeliner.left.borderRadius,
                  backgroundColor: '#000000',
                },
              ]}
            />
            <View
              style={[
                styles.eyelinerRight,
                {
                  left: appliedMakeup.eyeliner.right.left,
                  top: appliedMakeup.eyeliner.right.top,
                  width: appliedMakeup.eyeliner.right.width,
                  height: appliedMakeup.eyeliner.right.height,
                  borderRadius: appliedMakeup.eyeliner.right.borderRadius,
                  backgroundColor: '#000000',
                },
              ]}
            />
          </View>
        )}

        {appliedMakeup.mascara && (
          <View style={styles.mascaraOverlay}>
            <View
              style={[
                styles.mascaraLeft,
                {
                  left: appliedMakeup.mascara.left.left,
                  top: appliedMakeup.mascara.left.top,
                  width: appliedMakeup.mascara.left.width,
                  height: appliedMakeup.mascara.left.height,
                  borderRadius: appliedMakeup.mascara.left.borderRadius,
                  backgroundColor: '#000000',
                },
              ]}
            />
            <View
              style={[
                styles.mascaraRight,
                {
                  left: appliedMakeup.mascara.right.left,
                  top: appliedMakeup.mascara.right.top,
                  width: appliedMakeup.mascara.right.width,
                  height: appliedMakeup.mascara.right.height,
                  borderRadius: appliedMakeup.mascara.right.borderRadius,
                  backgroundColor: '#000000',
                },
              ]}
            />
          </View>
        )}

        {appliedMakeup.contour && (
          <View style={styles.contourOverlay}>
            <View
              style={[
                styles.contourLeft,
                {
                  left: appliedMakeup.contour.left.left,
                  top: appliedMakeup.contour.left.top,
                  width: appliedMakeup.contour.left.width,
                  height: appliedMakeup.contour.left.height,
                  borderRadius: appliedMakeup.contour.left.borderRadius,
                  backgroundColor: '#8B4513',
                },
              ]}
            />
            <View
              style={[
                styles.contourRight,
                {
                  left: appliedMakeup.contour.right.left,
                  top: appliedMakeup.contour.right.top,
                  width: appliedMakeup.contour.right.width,
                  height: appliedMakeup.contour.right.height,
                  borderRadius: appliedMakeup.contour.right.borderRadius,
                  backgroundColor: '#8B4513',
                },
              ]}
            />
          </View>
        )}

        {appliedMakeup.highlight && (
          <View style={styles.highlightOverlay}>
            <View
              style={[
                styles.highlightCenter,
                {
                  left: appliedMakeup.highlight.center.left,
                  top: appliedMakeup.highlight.center.top,
                  width: appliedMakeup.highlight.center.width,
                  height: appliedMakeup.highlight.center.height,
                  borderRadius: appliedMakeup.highlight.center.borderRadius,
                  backgroundColor: '#FFD700',
                },
              ]}
            />
          </View>
        )}

        {/* Processing Overlay */}
        {isProcessing && (
          <View style={styles.processingOverlay}>
            <Text style={styles.processingText}>Applying Makeup...</Text>
          </View>
        )}
      </View>

      {/* Style Selector */}
      {/* <View style={styles.styleSelectorContainer}>
        <Text style={styles.styleSelectorTitle}>Choose Your Style</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.styleScrollView}
        >
          {makeupStyles.map(style => (
            <TouchableOpacity
              key={style.key}
              style={[
                styles.styleButton,
                selectedStyle === style.key && styles.selectedStyleButton,
              ]}
              onPress={() => setSelectedStyle(style.key)}
            >
              <Text style={styles.styleIcon}>{style.icon}</Text>
              <Text style={styles.styleName}>{style.name}</Text>
              <Text style={styles.styleDescription}>{style.description}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View> */}

      {/* Left Sidebar - Makeup Categories */}
      <View style={styles.leftSidebar}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.sidebarScrollContent}
        >
          <Text style={styles.sidebarTitle}>Makeup</Text>

          <TouchableOpacity
            style={[
              styles.categoryButton,
              currentMakeup === 'Lipstick' && styles.selectedCategoryButton,
            ]}
            onPress={() => handleMakeupSelection('Lipstick')}
          >
            <Text style={styles.categoryButtonText}>Lipstick</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.categoryButton,
              currentMakeup === 'Foundation' && styles.selectedCategoryButton,
            ]}
            onPress={() => handleMakeupSelection('Foundation')}
          >
            <Text style={styles.categoryButtonText}>Foundation</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.categoryButton,
              currentMakeup === 'Blush' && styles.selectedCategoryButton,
            ]}
            onPress={() => handleMakeupSelection('Blush')}
          >
            <Text style={styles.categoryButtonText}>Blush</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.categoryButton,
              currentMakeup === 'Eyeshadow' && styles.selectedCategoryButton,
            ]}
            onPress={() => handleMakeupSelection('Eyeshadow')}
          >
            <Text style={styles.categoryButtonText}>Eyeshadow</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.categoryButton,
              currentMakeup === 'Eyeliner' && styles.selectedCategoryButton,
            ]}
            onPress={() => handleMakeupSelection('Eyeliner')}
          >
            <Text style={styles.categoryButtonText}>Eyeliner</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.categoryButton,
              currentMakeup === 'Mascara' && styles.selectedCategoryButton,
            ]}
            onPress={() => handleMakeupSelection('Mascara')}
          >
            <Text style={styles.categoryButtonText}>Mascara</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.categoryButton,
              currentMakeup === 'Contour' && styles.selectedCategoryButton,
            ]}
            onPress={() => handleMakeupSelection('Contour')}
          >
            <Text style={styles.categoryButtonText}>Contour</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.categoryButton,
              currentMakeup === 'Highlight' && styles.selectedCategoryButton,
            ]}
            onPress={() => handleMakeupSelection('Highlight')}
          >
            <Text style={styles.categoryButtonText}>Highlight</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.categoryButton}>
            <Text style={styles.categoryButtonText}>Lenses</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.categoryButton}>
            <Text style={styles.categoryButtonText}>More</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>

      {/* Bottom Bar - Brand Selection */}
      <View style={styles.bottomBar}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <TouchableOpacity
            style={styles.brandButton}
            onPress={() => handleBrandSelection('MAC')}
          >
            <Text style={styles.brandButtonText}>MAC</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.brandButton}
            onPress={() => handleBrandSelection('Sephora')}
          >
            <Text style={styles.brandButtonText}>Sephora</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.brandButton}
            onPress={() => handleBrandSelection("L'Oreal")}
          >
            <Text style={styles.brandButtonText}>L'Oreal</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.brandButton}
            onPress={() => handleBrandSelection('Maybelline')}
          >
            <Text style={styles.brandButtonText}>Maybelline</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.brandButton}
            onPress={() => handleBrandSelection('More Brands')}
          >
            <Text style={styles.brandButtonText}>More Brands</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>

      {/* Color Picker for Lipstick */}
      {currentMakeup === 'Lipstick' && (
        <View style={styles.colorPickerContainer}>
          <Text style={styles.colorPickerTitle}>Choose Lipstick Color:</Text>
          <View style={styles.colorOptionsRow}>
            {lipstickColors.map((color, index) => (
              <TouchableOpacity
                key={index}
                style={[
                  styles.colorOption,
                  { backgroundColor: color },
                  lipstickColor === color && styles.selectedColorOption,
                ]}
                onPress={() => setLipstickColor(color)}
              />
            ))}
          </View>
        </View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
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
    color: '#fff',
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
    top: 120,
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
  processingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  processingText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  styleSelectorContainer: {
    position: 'absolute',
    top: 120,
    left: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    padding: 10,
    borderRadius: 10,
    zIndex: 1000,
  },
  styleSelectorTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 5,
    textAlign: 'center',
  },
  styleScrollView: {
    // Add any specific styles for the ScrollView if needed
  },
  styleButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 15,
    marginRight: 10,
    alignItems: 'center',
  },
  selectedStyleButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderWidth: 2,
    borderColor: '#ddd',
  },
  styleIcon: {
    fontSize: 24,
    marginBottom: 5,
  },
  styleName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 2,
  },
  styleDescription: {
    fontSize: 12,
    color: '#ccc',
  },
  leftSidebar: {
    position: 'absolute',
    bottom: height * 0.15 + 20,
    left: 0,
    width: width * 0.3,
    maxHeight: 300, // Fixed 300px max height from bottom
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderTopRightRadius: 20,
    borderBottomRightRadius: 20,
  },
  sidebarTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    textAlign: 'center',
  },
  categoryButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingVertical: 5,
    paddingHorizontal: 15,
    borderRadius: 5,
    marginBottom: 5,
    alignItems: 'center',
  },
  selectedCategoryButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderWidth: 2,
    borderColor: '#ddd',
  },
  categoryButtonText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#fff',
    // marginBottom: 15,
    textAlign: 'center',
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    // height: height * 0.15,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  brandButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 20,
    marginRight: 10,
    minWidth: 80,
    alignItems: 'center',
  },
  brandButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  colorPickerContainer: {
    position: 'absolute',
    bottom: height * 0.15 + 20,
    right: 20,
    width: width * 0.6,
    backgroundColor: 'transparent',
    borderRadius: 15,
    padding: 20,
  },
  colorPickerTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 15,
    textAlign: 'center',
  },
  colorOptionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  colorOption: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#fff',
  },
  selectedColorOption: {
    borderWidth: 4,
    borderColor: '#FFD700',
  },
  lipstickOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 10,
  },
  upperLip: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 10,
    backgroundColor: 'transparent',
  },
  lowerLip: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 10,
    backgroundColor: 'transparent',
  },
  foundationOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 10,
  },
  foundationBase: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 10,
    backgroundColor: 'transparent',
  },
  blushOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 10,
  },
  blushLeft: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 10,
    backgroundColor: 'transparent',
  },
  blushRight: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 10,
    backgroundColor: 'transparent',
  },
  eyeshadowOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 10,
  },
  eyeshadowLeft: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 10,
    backgroundColor: 'transparent',
  },
  eyeshadowRight: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 10,
    backgroundColor: 'transparent',
  },
  eyelinerOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 10,
  },
  eyelinerLeft: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 10,
    backgroundColor: 'transparent',
  },
  eyelinerRight: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 10,
    backgroundColor: 'transparent',
  },
  mascaraOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 10,
  },
  mascaraLeft: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 10,
    backgroundColor: 'transparent',
  },
  mascaraRight: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 10,
    backgroundColor: 'transparent',
  },
  contourOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 10,
  },
  contourLeft: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 10,
    backgroundColor: 'transparent',
  },
  contourRight: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 10,
    backgroundColor: 'transparent',
  },
  highlightOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 10,
  },
  highlightCenter: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 10,
    backgroundColor: 'transparent',
  },
  sidebarScrollContent: {
    paddingBottom: 20, // Add some padding at the bottom for the last item
    alignItems: 'center', // Center all items horizontally
  },
});

export default VirtualTryOnScreen;
