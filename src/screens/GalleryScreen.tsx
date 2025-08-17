import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  StatusBar,
  ScrollView,
  Image,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NavigationProp } from '@react-navigation/native';

type RootStackParamList = {
  Home: undefined;
  Gallery: undefined;
  Camera: undefined;
};

type NavigationPropType = NavigationProp<RootStackParamList>;

const { width } = Dimensions.get('window');

const GalleryScreen = () => {
  const navigate = useNavigation<NavigationPropType>();

  const galleryImages = [
    require('../assets/photo1.png'),
    require('../assets/photo2.png'),
    require('../assets/photo3.png'),
    require('../assets/photo4.png'),
    require('../assets/photo5.png'),
    require('../assets/photo6.png'),
    require('../assets/photo7.png'),
    require('../assets/photo8.png'),
    require('../assets/photo9.png'),
  ];

  return (
    <View style={styles.galleryContainer}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor="transparent"
        translucent
      />

      <View style={styles.galleryHeader}>
        <TouchableOpacity onPress={() => navigate.goBack()}>
          <Text style={styles.galleryBackArrow}>く</Text>
        </TouchableOpacity>
        <Text style={styles.galleryTitle}>Gallery</Text>
        <TouchableOpacity>
          <Text style={styles.galleryCloseIcon}>✕</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.galleryGrid}>
        {galleryImages.length > 0 ? (
          galleryImages.map((image, index) => (
            <TouchableOpacity
              key={index}
              style={styles.galleryItem}
              onPress={() => {
                // onSelectImage(image); // Pass selected image
                // onNavigate('virtualTryOn');
              }}
            >
              <Image
                source={image} // Local asset require
                style={styles.galleryImage}
                resizeMode="cover"
              />
            </TouchableOpacity>
          ))
        ) : (
          <View style={styles.galleryEmpty}>
            <Text style={styles.galleryEmptyText}>No images found</Text>
            <TouchableOpacity
              style={styles.galleryPickButton}
              onPress={() => {}}
            >
              <Text style={styles.galleryPickButtonText}>Pick Image</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  galleryContainer: {
    flex: 1,
    backgroundColor: '#fff',
  },
  galleryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: StatusBar.currentHeight ? StatusBar.currentHeight + 10 : 54,
    paddingBottom: 20,
  },
  galleryBackArrow: {
    width: 12,
    height: 24,
    fontSize: 18,
    fontWeight: '900',
    color: '#000',
  },
  galleryTitle: {
    fontSize: 24,
    fontWeight: '700',
    lineHeight: 24,
    color: '#000',
  },
  galleryCloseIcon: {
    fontSize: 17,
    color: '#000',
  },
  galleryGrid: {
    flex: 1,
    justifyContent: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 15,
  },
  galleryItem: {
    width: '30.586%',
    height: '20%',
    backgroundColor: '#D9D9D9',
    margin: 4,
    marginBottom: 6,
    borderRadius: 10,
    overflow: 'hidden',
  },
  galleryImage: {
    width: '100%',
    height: '100%',
    borderRadius: 10,
  },
  galleryEmpty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 50,
  },
  galleryEmptyText: {
    fontSize: 18,
    color: '#666',
    marginBottom: 20,
  },
  galleryPickButton: {
    backgroundColor: '#000',
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 25,
    alignItems: 'center',
  },
  galleryPickButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default GalleryScreen;
