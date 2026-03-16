import 'react-native-gesture-handler';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Platform, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { store, persistor } from './src/Redux/config';
import { PersistGate } from 'redux-persist/integration/react';
import { Provider } from 'react-redux';
import CustomStatusBar from './src/components/status_bar/CustomStatusBar';

import { firebapushnotification } from './src/components/firebase/FirebasePushNotification';
import { configureCalendarLocales } from './src/utility/constant';

import { StripeProvider } from '@stripe/stripe-react-native';
import RootApp from './src/RootApp';
import { AUTH } from './src/Redux/config';
import BootSplash from "react-native-bootsplash";
import { LanguageProvider } from './src/context/LanguageContext';
import { FirebaseService } from "./src/services/FirebaseNotificationService";
const App = () => {

  useEffect(() => {
    const init = async () => {
      if (Platform.OS === 'ios') {
        requestAnimationFrame(async () => {
          await BootSplash.hide({ fade: true });
        });
      } else {
        await BootSplash.hide({ fade: true });
      }
    };
    init();
  }, []);

  useEffect(() => {
    const initFirebase = async () => {
      await FirebaseService.requestUserPermission();
      await FirebaseService.createNotificationChannel();
      FirebaseService.notificationListener();
    };
    initFirebase();
  }, []);

  return (
    <Provider store={store}>
      <PersistGate
        loading={null}
        persistor={persistor}
        onBeforeLift={() => {
          store.dispatch({ type: AUTH.APP_BOOT_END });
        }}
      >
        <LanguageProvider>
          <RootApp />
        </LanguageProvider>
      </PersistGate>
    </Provider>
  );
};

export default App;
