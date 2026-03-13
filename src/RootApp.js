import React, { useEffect } from 'react';
import { View, I18nManager, ActivityIndicator, Platform, Alert } from 'react-native';

import AppNavigator from './navigation/AppNavigator';
import { useDispatch, useSelector } from 'react-redux';
import RNRestart from 'react-native-restart';
import { AUTH } from './Redux/config';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import CustomStatusBar from './components/status_bar/CustomStatusBar';
import { StripeProvider } from '@stripe/stripe-react-native';
import { useLanguage } from './context/LanguageContext';
const RootApp = () => {
  // const publishableKey = 'pk_test_51SeuG5JCsGA4CzGbreokqhWBpjEHQI2Acv4p8SAbERl9jWg5H58gako0lEtFtZrbHc7uT9EtaIQdMgX5ZCZK6qS100Ow2k869H';
  const publishableKey = 'pk_test_51Scf8uJayIDGTJXLsuKbTQqAImDVnCR20ofxem1zTH23sbhdknyaZA0xlHE8xQ13ICeoZcw7jkGnQbJT3OEkI6ox003C3FV2hn';

  const { isReady } = useLanguage();

  if (!isReady) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator />
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <CustomStatusBar />
      <StripeProvider publishableKey={publishableKey}>
        <View style={{ flex: 1 }}>
          <AppNavigator key={I18nManager.isRTL ? 'rtl' : 'ltr'}/>
        </View>
      </StripeProvider>
    </GestureHandlerRootView>
  );
};



export default RootApp;
