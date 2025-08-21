import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  ScrollView,
} from 'react-native';
import { RouteProp, useRoute, useNavigation } from '@react-navigation/native';
import { RootStackParamList } from '../types/navigation';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ColorMatrix, Matrix } from 'react-native-color-matrix-image-filters';

type RoutePropType = RouteProp<RootStackParamList, 'VirtualTryOn'>;

const { width, height } = Dimensions.get('window');

const VirtualTryOnScreen: React.FC = () => {
  const route = useRoute<RoutePropType>();
  const navigation = useNavigation();
  const { selectedImage } = route.params;
  const [selectedFilter, setSelectedFilter] = useState<string>('normal');

  // Filter options with color matrices
  const filters = [
    {
      id: 'normal',
      name: 'Normal',
      preview: require('../assets/images/image2.png'),
      matrix: [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0],
    },
    {
      id: 'vintage',
      name: 'Vintage',
      preview: require('../assets/images/image3.png'),
      matrix: [
        0.393, 0.769, 0.189, 0, 0, 0.349, 0.686, 0.168, 0, 0, 0.272, 0.534,
        0.131, 0, 0, 0, 0, 0, 1, 0,
      ],
    },
    {
      id: 'blackwhite',
      name: 'B&W',
      preview: require('../assets/images/image4.png'),
      matrix: [
        0.299, 0.587, 0.114, 0, 0, 0.299, 0.587, 0.114, 0, 0, 0.299, 0.587,
        0.114, 0, 0, 0, 0, 0, 1, 0,
      ],
    },
    {
      id: 'warm',
      name: 'Warm',
      preview: require('../assets/photo1.png'),
      matrix: [
        1.2, 0, 0, 0, 0.1, 0, 1.1, 0, 0, 0.1, 0, 0, 0.8, 0, 0, 0, 0, 0, 1, 0,
      ],
    },
    {
      id: 'cool',
      name: 'Cool',
      preview: require('../assets/photo2.png'),
      matrix: [
        0.8, 0, 0, 0, 0, 0, 0.8, 0, 0, 0, 0, 0, 1.2, 0, 0.1, 0, 0, 0, 1, 0,
      ],
    },
    {
      id: 'dramatic',
      name: 'Dramatic',
      preview: require('../assets/photo3.png'),
      matrix: [
        1.3, 0, 0, 0, 0.1, 0, 1.1, 0, 0, 0, 0, 0, 0.7, 0, 0, 0, 0, 0, 1, 0,
      ],
    },
  ];

  const applyFilter = (filterId: string) => {
    setSelectedFilter(filterId);
    console.log('Applied filter:', filterId);
  };

  const matrix =
    filters.find(f => f.id === selectedFilter)?.matrix || filters[0].matrix;

  return (
    <SafeAreaView style={styles.container}>
      {/* Top Bar */}
      <View style={styles.topBar}>
        {/* Left Icon - Back Arrow */}
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Image
            source={require('../assets/images/backArrow.png')}
            style={styles.leftIcon}
          />
        </TouchableOpacity>

        {/* Right Icons Container */}
        <View style={styles.rightIconsContainer}>
          {/* X Icon */}
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Image
              source={require('../assets/images/blackCross.png')}
              style={styles.rightIcon}
            />
          </TouchableOpacity>

          {/* Magnifying Glass Icon */}
          <TouchableOpacity disabled>
            <Image
              source={require('../assets/images/searchIcon.png')}
              style={styles.searchIcon}
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* Main Image Display */}
      <View style={styles.imageContainer}>
        <ColorMatrix matrix={matrix as Matrix}>
          <Image source={{ uri: selectedImage }} style={styles.mainImage} />
        </ColorMatrix>
        <Text style={styles.filterName}>
          {filters.find(f => f.id === selectedFilter)?.name}
        </Text>
      </View>

      {/* Filter Options */}
      <ScrollView
        style={styles.filtersContainer}
        horizontal
        showsHorizontalScrollIndicator={false}
      >
        {filters.map(filter => (
          <TouchableOpacity
            key={filter.id}
            style={[
              styles.filterOption,
              selectedFilter === filter.id && styles.selectedFilter,
            ]}
            onPress={() => applyFilter(filter.id)}
          >
            <Image source={filter.preview} style={styles.filterPreview} />
            <Text
              style={[
                styles.filterLabel,
                selectedFilter === filter.id && styles.selectedFilterLabel,
              ]}
            >
              {filter.name}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 80,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 40,
    zIndex: 1000,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backArrow: {
    fontSize: 24,
    color: '#fff',
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
  },
  closeButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    fontSize: 24,
    color: '#fff',
  },
  imageContainer: {
    // position: 'absolute',
    // top: 80,
    // left: 0,
    // right: 0,
    // bottom: height * 0.15,
    // bottom: 10,
    // backgroundColor: 'red',
    // alignItems: 'center',
    // justifyContent: 'center',
  },
  mainImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'contain',
  },
  filterName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 10,
    textAlign: 'center',
  },
  filtersContainer: {
    position: 'absolute',
    bottom: 10,
    left: 0,
    right: 0,
    height: 100,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: '#333',
  },
  filterOption: {
    marginRight: 15,
    alignItems: 'center',
  },
  filterPreview: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  filterLabel: {
    fontSize: 12,
    color: '#fff',
    marginTop: 5,
    textAlign: 'center',
  },
  selectedFilter: {
    borderColor: '#FFD700',
  },
  selectedFilterLabel: {
    color: '#FFD700',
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
});

export default VirtualTryOnScreen;
