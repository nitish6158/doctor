import messaging from "@react-native-firebase/messaging";
import notifee, { AndroidImportance } from "@notifee/react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";

class FirebaseNotificationService {

  // Request Notification Permission
  async requestUserPermission() {
    const authStatus = await messaging().requestPermission();

    const enabled =
      authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
      authStatus === messaging.AuthorizationStatus.PROVISIONAL;

    if (enabled) {
      console.log("Notification permission enabled");
      await this.getFcmToken();
    }
  }

  // Get FCM Token
  async getFcmToken() {
    try {
      const token = await messaging().getToken();

      if (token) {
        console.log("FCM TOKEN:", token);

        await AsyncStorage.setItem("fcmToken", token);
      }

      messaging().onTokenRefresh(async token => {
        console.log("NEW FCM TOKEN:", token);

        await AsyncStorage.setItem("fcmToken", token);
      });

    } catch (error) {
      console.log("FCM TOKEN ERROR", error);
    }
  }

  // Create Notification Channel
  async createNotificationChannel() {
    await notifee.createChannel({
      id: "default",
      name: "Default Channel",
      importance: AndroidImportance.HIGH
    });
  }

  // Display Notification
  async displayNotification(remoteMessage) {

    const title =
      remoteMessage?.notification?.title ||
      remoteMessage?.data?.title ||
      "Notification";

    const body =
      remoteMessage?.notification?.body ||
      remoteMessage?.data?.body ||
      "";

    await notifee.displayNotification({
      title,
      body,
      android: {
        channelId: "default",
        smallIcon: "ic_launcher",
        pressAction: {
          id: "default"
        }
      }
    });
  }

  // Foreground Listener
  notificationListener() {

    messaging().onMessage(async remoteMessage => {

      console.log("Foreground Notification:", remoteMessage);

      await this.displayNotification(remoteMessage);

    });

    messaging().onNotificationOpenedApp(remoteMessage => {

      console.log("Notification opened from background");

      this.handleNavigation(remoteMessage);

    });

    messaging()
      .getInitialNotification()
      .then(remoteMessage => {

        if (remoteMessage) {

          console.log("Notification opened from killed state");

          this.handleNavigation(remoteMessage);

        }

      });
  }

  handleNavigation(remoteMessage) {

    const data = remoteMessage?.data;

    console.log("Navigate using payload:", data);

    // Example
    // NavigationService.navigate("ChatScreen", { id: data.chatId });

  }

}

export const FirebaseService = new FirebaseNotificationService();