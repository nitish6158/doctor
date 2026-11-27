import { AppRegistry } from "react-native";
import App from "./App";
import { name as appName } from "./app.json";
import messaging from "@react-native-firebase/messaging";
import notifee, { AndroidImportance } from "@notifee/react-native";
if (__DEV__) {
  import('./ReactronConfig').then(() => console.log('Reactotron Configured'));
}
async function createChannel() {

  await notifee.createChannel({
    id: "default",
    name: "Default Channel",
    importance: AndroidImportance.HIGH
  });

}

// Handle background notification
messaging().setBackgroundMessageHandler(async remoteMessage => {

  console.log("BACKGROUND MESSAGE:", remoteMessage);

  await createChannel();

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
      smallIcon: "ic_launcher"
    }
  });

});

AppRegistry.registerComponent(appName, () => App);