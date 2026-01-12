import React, { useEffect } from 'react';
import { View, I18nManager, ActivityIndicator, Platform, Alert } from 'react-native';

import AppNavigator from './navigation/AppNavigator';
import { useDispatch, useSelector } from 'react-redux';
import RNRestart from 'react-native-restart';
import { AUTH } from './Redux/config';

const RootApp = () => {
  const dispatch = useDispatch();
  const appLanguage = useSelector(s => s.authReducer.appLanguage);
  const isAppBooting = useSelector(s => s.authReducer.isAppBooting);


  useEffect(() => {
    const shouldBeRTL = appLanguage === 'AR';

    if (I18nManager.isRTL !== shouldBeRTL) {
      dispatch({ type: AUTH.APP_BOOT_START });

      I18nManager.allowRTL(true);
      I18nManager.forceRTL(shouldBeRTL);

      setTimeout(() => {
        dispatch({ type: AUTH.APP_BOOT_END });
        if (Platform.OS === 'ios') {
          RNRestart.restart();
        } else {
          RNRestart.restart();
        }
      }, Platform.OS === 'ios' ? 200 : 100);
    }
  }, [appLanguage]);

  if (isAppBooting) {
    return (
      <View style={{
        flex: 1,
        backgroundColor: '#fff',
        justifyContent: 'center',
        alignItems: 'center'
      }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <AppNavigator />
    </View>
  );
};

export default RootApp;
