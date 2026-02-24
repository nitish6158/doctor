/**
 * @format
 */

import { AppRegistry } from 'react-native';
import App from './App';
import { name as appName } from './app.json'

import messaging from '@react-native-firebase/messaging';
import notifee, { AndroidImportance } from '@notifee/react-native';
if (__DEV__) {
  import('./ReactronConfig').then(() => console.log('Reactotron Configured'));
}
// ✅ Create channel during background (required if app is killed)
const createNotificationChannel = async () => {
  await notifee.createChannel({
    id: 'default',
    name: 'Default Channel',
    importance: AndroidImportance.HIGH,
    sound: 'default',
  });
};

// ✅ Background & Quit message handler
messaging().setBackgroundMessageHandler(async remoteMessage => {
  console.log('📥 Background/Quit Message:', remoteMessage);

  await createNotificationChannel();

  // const title = remoteMessage.notification?.title || remoteMessage.data?.title || 'Notification';
  // const body = remoteMessage.notification?.body || remoteMessage.data?.body || 'You have a new message';
  const notification = remoteMessage?.notification || {};
  const data = remoteMessage?.data || {};
  const title = notification.title ?? data.title ?? 'Notification';
  const body = notification.body ?? data.body ?? 'You have a new message';

  await notifee.displayNotification({
    title,
    body,
    android: {
      channelId: 'default',
      importance: AndroidImportance.HIGH,
      smallIcon: 'ic_launcher', // Must exist in res
    },
  });
});

// ✅ Required for background interaction handling
notifee.onBackgroundEvent(async ({ type, detail }) => {
  console.log('📲 Notification event (background):', type, detail.notification);
  // Navigation or other logic can go here
});

AppRegistry.registerComponent(appName, () => App);
