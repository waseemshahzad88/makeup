import 'react-native-gesture-handler';
import { StatusBar, useColorScheme } from 'react-native';
import HomeScreen from './src/screens/HomeScreen';
import VirtualTryOnScreen from './src/screens/VirtualTryOnScreen';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { View, Text } from 'react-native';
import PhotoInstructionsScreen from './src/screens/PhotoInstructionsScreen';

// Placeholder screens
const GalleryScreen = () => (
  <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
    <Text>Gallery Screen</Text>
  </View>
);

const CameraScreen = () => (
  <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
    <Text>Camera Screen</Text>
  </View>
);

function App() {
  const isDarkMode = useColorScheme() === 'dark';
  const Stack = createStackNavigator();
  return (
    <NavigationContainer>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      <Stack.Navigator>
        <Stack.Screen
          name="Home"
          component={HomeScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="Gallery"
          component={GalleryScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="Camera"
          component={CameraScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="VirtualTryOn"
          component={VirtualTryOnScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="PhotoInstructions"
          component={PhotoInstructionsScreen}
          options={{ headerShown: false }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default App;
