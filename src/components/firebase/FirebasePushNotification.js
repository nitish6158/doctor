import messaging from '@react-native-firebase/messaging';
import { Alert, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ToastMsg } from '../Toast';
// import { incrementNotificationCount } from '../utility';

class FirbasePushnotification {
  requestUserPermission = async () => {
    const authStatus = await messaging().requestPermission();
    const enabled =
      authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
      authStatus === messaging.AuthorizationStatus.PROVISIONAL;

    if (enabled) {
      this.getFcmToken();
    }
  };
getFcmToken = async () => {
  try {
    let fcmToken = await messaging().getToken();
    if (fcmToken) {
      await AsyncStorage.setItem('playerID', fcmToken);
    } else {
      console.warn('Failed to fetch FCM Token.');
    }
  } catch (error) {
    console.error('Error fetching FCM token:', error);
  }
};

  
  // getFcmToken = async () => {
  //   let fcmToken;
  //   if (Platform.OS === 'android') {
  //     fcmToken = await messaging().getToken();
  //     console.log('android FCM Token:', fcmToken);
  //   } else if (Platform.OS === 'ios') {
  //     fcmToken = await messaging().getAPNSToken();
  //     console.log('ios FCM Token:', fcmToken);
  //   }

  //   if (fcmToken) {
  //     await AsyncStorage.setItem('playerID', fcmToken);
  //   }
  // };

  handleRemoteMessage = async (remoteMessage) => {
    // Extract notification details
    const { notification } = remoteMessage;
    if (notification) {
      const { title, body } = notification;
      const message = `${title || 'Notification'}: ${body || 'A new FCM message arrived!'}`;
      // await incrementNotificationCount(); // Increment the notification count
      ToastMsg(message, 'top'); // Use your ToastMsg function with two parameters
    } else {
      const message = `A new FCM message arrived: ${JSON.stringify(remoteMessage)}`;
      // await incrementNotificationCount(); // Increment the notification count
      ToastMsg(message, 'top'); // Use your ToastMsg function with two parameters
    }
  };

  NotificationsListener = async () => {
    // Handle foreground messages
    messaging().onMessage(async remoteMessage => {
      this.handleRemoteMessage(remoteMessage);
    });

    // Handle messages when the app is opened from a quit state
    messaging().onNotificationOpenedApp(remoteMessage => {
      if (remoteMessage) {
        this.handleRemoteMessage(remoteMessage);
      }
    });

    // Check if a message caused the app to open from a quit state
    messaging().getInitialNotification().then(remoteMessage => {
      if (remoteMessage) {
        this.handleRemoteMessage(remoteMessage);
      }
    });

    // Set background message handler
    messaging().setBackgroundMessageHandler(async remoteMessage => {
      this.handleRemoteMessage(remoteMessage);
    });
  };
}

export const firebapushnotification = new FirbasePushnotification();

