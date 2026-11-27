import React from 'react';
import { View, StatusBar, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '../assets';

const AppWrapper = ({ children }) => {
  const insets = useSafeAreaInsets();
  const statusBarHeight = Platform.OS === 'android' ? insets.top : 0;

  return (
    <View style={{ flex: 1 }}>
      <View
        style={{
          height: statusBarHeight,
          backgroundColor: Colors.blue, 
        }}
      />
      <StatusBar
        translucent
        backgroundColor={Colors.blue}
        barStyle="light-content"
      />
      {children}
    </View>
  );
};

export default AppWrapper;
