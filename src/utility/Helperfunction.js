import { Alert, Platform, findNodeHandle, UIManager ,PermissionsAndroid, Linking } from 'react-native';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import { request, PERMISSIONS } from 'react-native-permissions';
import moment from 'moment';
import AsyncStorage from '@react-native-async-storage/async-storage';
// Request camera permission (for Android/iOS)
const requestCameraPermission = async () => {
  if (Platform.OS === 'ios') {
    const permission = await request(PERMISSIONS.IOS.CAMERA);
    return permission === 'granted';
  } else {
    const result = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.CAMERA
    );

    if (result === PermissionsAndroid.RESULTS.GRANTED) {
      return true; // Permission granted
    } else if (result === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN) {
      Alert.alert(
        'Permission Required',
        'Camera permission is required to take pictures. Please enable it from Settings.',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Open Settings',
            onPress: () => Linking.openSettings(),
          },
        ]
      );
      return false;
    }

    return false;
  }
};

// Request storage permission for Android
const requestStoragePermission = async () => {
  if (Platform.OS === 'android') {
    let permission;
    if (Platform.Version >= 33) {
      permission = await request(PERMISSIONS.ANDROID.READ_MEDIA_IMAGES);
    } else if (Platform.Version >= 30) {
      permission = await request(PERMISSIONS.ANDROID.MANAGE_EXTERNAL_STORAGE);
    } else {
      permission = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE
      );
    }

    if (permission === 'granted' || permission === PermissionsAndroid.RESULTS.GRANTED) {
      return true;
    } else if (permission === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN) {
      Alert.alert(
        'Permission Required',
        'Storage permission is required to select images. Please enable it from Settings.',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Open Settings',
            onPress: () => Linking.openSettings(),
          },
        ]
      );
      return false;
    }
    return false;
  }
  return true; // iOS does not need storage permission
};

export const handleMediaSelection = async (fromCamera, type) => {
  let permissionGranted = true;

  // Request appropriate permissions based on type
  if (fromCamera) {
    permissionGranted = await requestCameraPermission();
  } else {
    permissionGranted = await requestStoragePermission();
  }

  if (!permissionGranted) {
    Alert.alert('Permission Denied', 'Required permissions not granted.');
    return null;
  }

  // Set media type based on the provided type
  let mediaType;
  if (type === 'photo') {
    mediaType = 'photo'; // Only allow photos
  } else if (type === 'video') {
    mediaType = 'video'; // Only allow videos
  } else if (type === 'gallary') {
    mediaType = 'mixed'; // Allow both when selecting from gallery (optional)
  } else {
    Alert.alert('Invalid Type', 'The media type is not supported.');
    return null;
  }

  const options = {
    mediaType, // Use the mediaType determined above
    includeBase64: false,
    quality: 1, // High quality
  };

  const result = fromCamera
    ? await launchCamera(options)
    : await launchImageLibrary(options);

  // Check the result and handle different cases
  if (result.didCancel) {
    return null; // User cancelled, return null
  } else if (result.errorCode) {
    Alert.alert('Error', 'An error occurred while selecting media.');
    return null; // Return null on error
  } else if (result.assets && result.assets.length > 0) {
    const pickedMedia = result.assets[0];
    return pickedMedia; // Return the selected media
  }

  // If nothing is returned
  return null;
};

export const scrollToInput = (ref) => {
  setTimeout(() => {
    const nodeHandle = findNodeHandle(ref.current);
    if (nodeHandle) {
      UIManager.measure(nodeHandle, (x, y, width, height, pageX, pageY) => {
        scrollRef.current?.scrollTo({ y: pageY - 100, animated: true });
      });
    }
  }, 100);
};


export const formatNotificationDate = (dateString) => {
  const now = moment();

  // Try parsing both possible formats
  let notificationTime = moment(dateString, [
    moment.ISO_8601,           // Handles "2025-07-24T09:55:30"
    'YYYY-MM-DD HH:mm',        // Handles "2025-07-23 09:45"
  ], true); // strict parsing

  if (!notificationTime.isValid()) return '';

  if (now.isSame(notificationTime, 'day')) {
    return notificationTime.fromNow();
  }

  if (now.clone().subtract(1, 'days').isSame(notificationTime, 'day')) {
    return 'Yesterday';
  }

  return notificationTime.format('DD-MM-YYYY hh:mm A');
};

// utils/timeFormatter.js

// utils/timeFormatter.js

export const convertTo12HourFormat = (time24) => {
  if (!time24) return '';

  // Normalize time string (accepts "HH:mm" or "HH:mm:ss")
  const [hourStr, minute] = time24.split(':');
  if (!hourStr || !minute) return ''; // Invalid format

  let hour = parseInt(hourStr, 10);
  const ampm = hour >= 12 ? 'PM' : 'AM';

  hour = hour % 12 || 12; // Converts 0 to 12 for 12-hour format
  const formattedHour = hour < 10 ? `0${hour}` : hour;

  return `${formattedHour}:${minute} ${ampm}`;
};

 export const capitalize = str =>
    str
      ?.split(' ')
      .map(word =>
        word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
      )
      .join(' ');


export const askNotificationPermissionOnce = async () => {
  const alreadyAsked = await AsyncStorage.getItem('notifPermissionAsked');
  if (alreadyAsked) return;

  if (Platform.OS === 'ios') {
    const authStatus = await messaging().requestPermission();
    const enabled =
      authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
      authStatus === messaging.AuthorizationStatus.PROVISIONAL;

    console.log(enabled ? '✅ iOS permission granted' : '🚫 iOS permission denied');
  } else if (Platform.OS === 'android' && Platform.Version >= 33) {
    const result = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
    );
    if (result === PermissionsAndroid.RESULTS.GRANTED) {
      console.log('✅ Android permission granted');
    } else {
      console.log('🚫 Android permission denied');
    }
  } else {
    console.log('✅ No need to ask permission (Android < 13)');
  }

  await AsyncStorage.setItem('notifPermissionAsked', 'true'); // Mark as asked
};

export const getCurrencySymbol = (currencyCode) => {
    const currencyMap = {
        USD: '$',
        SAR: '﷼',
        EUR: '€',
        AED: 'د.إ'
    };
    // Fallback to USD if empty or unknown
    return currencyMap[currencyCode?.toUpperCase()] || currencyMap['USD'];
};

// utils/htmlToText.js

export const htmlToPlainText = (html) => {
  if (!html) return '';

  // Replace &nbsp; with space
  let text = html.replace(/&nbsp;/g, ' ');

  // Convert list items to bullets
  text = text.replace(/<li>\s*(.*?)\s*<\/li>/gi, '• $1');

  // Add line breaks before <ul> and <li> items
  text = text.replace(/<\/ul>/gi, '\n');
  text = text.replace(/<ul>/gi, '');
  
  // Replace <br> and <p> with newlines
  text = text.replace(/<br\s*\/?>/gi, '\n');
  text = text.replace(/<\/p>/gi, '\n');
  text = text.replace(/<p>/gi, '');

  // Strip any remaining HTML tags
  text = text.replace(/<[^>]*>/g, '');

  // Remove excessive blank lines
  text = text.replace(/\n{3,}/g, '\n\n');

  // Trim leading/trailing whitespace
  return text.trim();
};
