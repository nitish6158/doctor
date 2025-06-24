import 'react-native-gesture-handler';
import React, { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import AppNavigator from './src/navigation/AppNavigator';
import { View } from 'react-native';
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

const App = () => {
  useEffect(() => {
    configureCalendarLocales(); 
    firebapushnotification.requestUserPermission();
    firebapushnotification.NotificationsListener();
    SplashScreen.hide();
  }, []);

  return (
      <Provider store={store}>
        <PersistGate loading={null} persistor={persistor}>
              <GestureHandlerRootView style={{ flex: 1 }}>

          <CustomStatusBar />
          <View style={{ flex: 1 }}>
            <AppNavigator />
          </View>
              </GestureHandlerRootView>

        </PersistGate>
      </Provider>
  )
};

export default App;


