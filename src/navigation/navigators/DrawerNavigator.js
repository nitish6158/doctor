// navigation/DrawerNavigator.js
import React from 'react';
import { I18nManager } from 'react-native';
import { createDrawerNavigator } from '@react-navigation/drawer';
import BottomTabNavigator from './BottomTabNavigator';
import DrawerContent from '../../screens/tabs/drawer/DrawerContent';
import { Colors, WindowWidth as wp } from '../../assets';
const Drawer = createDrawerNavigator();

const DrawerNavigator = () => {
  const isRTL = I18nManager.isRTL;
  return (
    <Drawer.Navigator
      // detachInactiveScreens={false}
      key={I18nManager.isRTL ? 'rtl-nav' : 'ltr-nav'}

      screenOptions={{
        headerShown: false,
        drawerType: 'front',
        swipeEnabled: false,
        drawerStyle: {
          width: wp * 65 / 100,
        },
        overlayColor: Colors.shadow
      }}
      drawerContent={(props) => <DrawerContent {...props} />}
    >
      <Drawer.Screen name="MainTabs" component={BottomTabNavigator} />
    </Drawer.Navigator>
  );
};

export default DrawerNavigator;
