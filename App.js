import 'react-native-gesture-handler';
import React, { useEffect } from 'react';
import { Platform } from 'react-native';
import { store, persistor } from './src/Redux/config';
import { PersistGate } from 'redux-persist/integration/react';
import { Provider } from 'react-redux';
import RootApp from './src/RootApp';
import { AUTH } from './src/Redux/config';
import BootSplash from "react-native-bootsplash";
import { LanguageProvider } from './src/context/LanguageContext';
import { FirebaseService } from "./src/services/FirebaseNotificationService";
import { SafeAreaProvider } from 'react-native-safe-area-context';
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
    <SafeAreaProvider>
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
    </SafeAreaProvider>
  );
};

export default App;
