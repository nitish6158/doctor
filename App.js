import 'react-native-gesture-handler';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Platform, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { store, persistor } from './src/Redux/config';
import { PersistGate } from 'redux-persist/integration/react';
import { Provider } from 'react-redux';
import CustomStatusBar from './src/components/status_bar/CustomStatusBar';
if (__DEV__) {
  import('./ReactronConfig').then(() => console.log('Reactotron Configured'));
}
import SplashScreen from 'react-native-splash-screen';
import { firebapushnotification } from './src/components/firebase/FirebasePushNotification';
import { configureCalendarLocales } from './src/utility/constant';

import { StripeProvider } from '@stripe/stripe-react-native';
import RootApp from './src/RootApp';
import { AUTH } from './src/Redux/config';
import BootSplash from "react-native-bootsplash";

const App = () => {
  const [publishableKey, setPublishableKey] = useState('pk_test_51SeuG5JCsGA4CzGbreokqhWBpjEHQI2Acv4p8SAbERl9jWg5H58gako0lEtFtZrbHc7uT9EtaIQdMgX5ZCZK6qS100Ow2k869H');

  useEffect(() => {
    const init = async () => {
      configureCalendarLocales();
      firebapushnotification.requestUserPermission();
      firebapushnotification.NotificationsListener();

      if (Platform.OS === 'ios') {
        requestAnimationFrame(async () => {
          await BootSplash.hide({ fade: true });
        });
      } else {
        SplashScreen.hide();
      }
    };
    init();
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

        <GestureHandlerRootView style={{ flex: 1 }}>
          <CustomStatusBar />
          <StripeProvider publishableKey={publishableKey}>
            <RootApp />
          </StripeProvider>
        </GestureHandlerRootView>
      </PersistGate>
    </Provider>
  );
};

export default App;
