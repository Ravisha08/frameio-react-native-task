/**
 * Frame.io-style React Native App
 * Video playback with comments and drawing functionality
 *
 * @format
 */

import React from 'react';
import { StatusBar, StyleSheet, useColorScheme } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { VideoTestScreen } from './src/screens/VideoTestScreen';

function App() {
  const isDarkMode = useColorScheme() === 'dark';

  return (
    <SafeAreaProvider>
      <StatusBar
        barStyle={isDarkMode ? 'light-content' : 'dark-content'}
        backgroundColor="#fff"
      />
      <VideoTestScreen />
    </SafeAreaProvider>
  );
}

export default App;
