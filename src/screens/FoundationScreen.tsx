import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Image,
  ImageBackground,
  SafeAreaView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NavigationProp } from '@react-navigation/native';

type RootStackParamList = {
  Home: undefined;
  Gallery: undefined;
  Camera: undefined;
};

type NavigationPropType = NavigationProp<RootStackParamList>;

const FoundationScreen = () => {
  const navigate = useNavigation<NavigationPropType>();
  return (
    <SafeAreaView style={styles.foundationContainer}>
      <ImageBackground
        source={require('../assets/images/handimage.png')}
        style={styles.HandImage}
      >
        <StatusBar
          barStyle="dark-content"
          backgroundColor="transparent"
          translucent
        />

        {/* Header */}
        <View style={styles.foundationHeader}>
          <TouchableOpacity onPress={() => navigate.goBack()}>
            <Text style={styles.foundationBackArrow}>
              <Image
                source={require('../assets/images/backArrow.png')}
                style={{ width: 18, height: 18 }}
              />
            </Text>
          </TouchableOpacity>
          <View style={styles.foundationRightIcons}>
            <Text style={styles.foundationCloseIcon}>
              <Image
                source={require('../assets/images/blackCross.png')}
                style={{ width: 18, height: 18 }}
              />
            </Text>
            <Text style={styles.foundationSearchIcon}>
              <Image
                source={require('../assets/images/blackSearch.png')}
                style={{ width: 18, height: 18 }}
              />
            </Text>
          </View>
        </View>
      </ImageBackground>
      {/* Bottom Menu */}
      <View style={styles.foundationBottomMenu}>
        <TouchableOpacity onPress={() => navigate.navigate('Gallery')}>
          <Text style={styles.galleryIcon}>
            <Image
              source={require('../assets/images/gallery.png')}
              style={{ width: 31, height: 31 }}
            />
          </Text>
        </TouchableOpacity>
        <View style={styles.captureButton}>
          <Text style={styles.captureButtonText}>
            <Image
              source={require('../assets/images/cameraImage.png')}
              style={{ width: 30, height: 30 }}
            />
          </Text>
        </View>
        <TouchableOpacity>
          <Text style={styles.shareIcon}>
            <Image
              source={require('../assets/images/arrow.png')}
              style={{ width: 31, height: 31 }}
            />
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  HandImage: {
    flex: 1,
  },
  foundationContainer: {
    flex: 1,
    backgroundColor: '#fff',
  },
  foundationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingTop: StatusBar.currentHeight ? StatusBar.currentHeight + 0 : 54,
    paddingBottom: 20,
  },
  foundationBackArrow: {
    color: '#000',
    transform: [{ rotate: '90deg' }],
    fontWeight: '600',
    paddingVertical: 0,
  },
  foundationRightIcons: {
    flexDirection: 'column',
    gap: 15,
  },
  foundationCloseIcon: {
    color: '#000',
    fontWeight: 'bold',
  },
  foundationSearchIcon: {
    fontSize: 20,
    color: '#000',
  },
  foundationHand: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  foundationSwatches: {
    width: 200,
    height: 150,
    justifyContent: 'space-between',
  },
  foundationBottomMenu: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingVertical: 20,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  galleryIcon: {
    fontSize: 24,
    color: '#000',
  },
  captureButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  captureButtonText: {
    fontSize: 24,
    color: '#fff',
  },
  shareIcon: {
    fontSize: 24,
    color: '#000',
  },
});

export default FoundationScreen;
