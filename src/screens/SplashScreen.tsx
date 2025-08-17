import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  StatusBar,
  ImageBackground,
} from 'react-native';

const { height } = Dimensions.get('window');

const SplashScreen = ({ onNavigate }) => {
  return (
    
      <View  style={styles.splashContainer}>
        <ImageBackground  source={require('../assets/background.jpeg')}
         style={styles.backgroundImage}
       >
          <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />

          {/* Main Content */}
          <View style={styles.splashContent}>
            <View style={styles.splashTitleContainer}>
              <Text style={styles.splashTitle}>Virtual Try-On</Text>
              <Text style={styles.splashSubtitle}>Test the glam before you grab.</Text>
            </View>

            <TouchableOpacity 
              style={styles.splashPlusButton}
              onPress={() => onNavigate('main')}
              activeOpacity={0.8}
            >
              <Text style={styles.splashPlusIcon}>+</Text>
            </TouchableOpacity>
          </View>
        </ImageBackground>
      </View>
     
  );
};

const styles = StyleSheet.create({
  splashContainer: {
    flex: 1,
    backgroundColor: '#FFE5D4',
  },
  backgroundImage:{
    flex:1,
    resizeMode:'cover',
  },
  splashContent: {
    flex: 1,
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 60,
    paddingHorizontal: 30,
  },
  splashTitleContainer: {
    marginTop: height * 0.15,
    width:"100%",
  },
  splashTitle: {
    width:244,
    height:24,
    fontSize: 24,
    fontWeight: '700',
    color: '#000',
    marginBottom: 12,
    lineHeight:24,
    letterSpacing: 0,
  },
  splashSubtitle: {
    fontSize: 16,
    color: '#000',
    fontWeight: '400',
    lineHeight:24,
    letterSpacing: 0,
  },
  splashPlusButton: {
    width: 62,
    height: 62,
    Top:719,
    Left:156,
    borderRadius: 25.5,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  splashPlusIcon: {
    fontSize: 29,
    color: '#000',
    fontWeight: '800',
    marginTop: -2,
  },
});

export default SplashScreen; 