import messaging from '@react-native-firebase/messaging';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ToastMsg } from '../Toast';
import notifee, { AndroidImportance } from '@notifee/react-native';

class FirebasePushNotification {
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
      const fcmToken = await messaging().getToken();
      if (fcmToken) {
        console.log('FCM Token:', fcmToken);
        await AsyncStorage.setItem('playerID', fcmToken);
      } else {
        console.warn('No FCM token received');
      }
      messaging().onTokenRefresh(async newToken => {
        console.log('FCM Token refreshed:', newToken);
        await AsyncStorage.setItem('playerID', newToken);
      });
    } catch (error) {
      console.error('Error retrieving FCM token:', error);
    }
  };

  displayNotification = async (remoteMessage) => {
    const { title, body } = remoteMessage.notification || {};
    await notifee.displayNotification({
      title: title || 'New Notification',
      body: body || '',
      android: {
        channelId: 'default',
        importance: AndroidImportance.HIGH,
        smallIcon: 'ic_launcher',
        pressAction: {
          id: 'default',
        },
      },
    });
  };

  handleRemoteMessage = async (remoteMessage) => {
    const { notification, data } = remoteMessage;
    const title = notification?.title ?? data?.title ?? 'Notification';
    const body = notification?.body ?? data?.body ?? '';


    console.log('📩 Foreground message:', title, body);

    // Show toast and system notification
    // ToastMsg(`${title}: ${body}`, 'top');

    await notifee.displayNotification({
      title,
      body,
      android: {
        channelId: 'default',
        importance: AndroidImportance.HIGH,
        smallIcon: 'ic_launcher',
      },
    });
  };

  NotificationsListener = () => {
    // Foreground messages
    messaging().onMessage(async remoteMessage => {
      await this.handleRemoteMessage(remoteMessage);
    });

    // App opened from background
    messaging().onNotificationOpenedApp(remoteMessage => {
      if (remoteMessage) {
        this.handleRemoteMessage(remoteMessage);
      }
    });

    // App opened from quit state
    messaging().getInitialNotification().then(remoteMessage => {
      if (remoteMessage) {
        this.handleRemoteMessage(remoteMessage);
      }
    });
  };
}

export const firebapushnotification = new FirebasePushNotification();
