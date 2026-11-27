import { useState, useEffect, useRef } from 'react';
import { I18nManager } from 'react-native';
import { useNavigationContainerRef } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Colors } from '../assets';
import { createStackNavigator } from '@react-navigation/stack';
import { NavigationContainer } from '@react-navigation/native';

//auth
import AuthStack from './AuthStack';
//onboarding
import OnboardingScreen from '../screens/onboarding/OnboardingScreen';
import OnboardingLanguageScreen from '../screens/onboarding/OnboardingLanguageScreen';
import DrawerNavigator from './navigators/DrawerNavigator';
// container flow screens
import ChatCallHistoryScreen from '../screens/tabs/MyAppointment/ChatCallHistoryScreen';
// drawer tab flow screen
import LocationScreen from '../screens/tabs/drawer/tabScreens/location/LocationScreen';
import ContractScreen from '../screens/tabs/drawer/tabScreens/contract/ContractScreen';
import BankFormScreen from '../screens/tabs/drawer/tabScreens/bankDetailsForm/BankFormScreen';
import AccountScreen from '../screens/tabs/drawer/tabScreens/account/AccountScreen';
import RatingScreen from '../screens/tabs/drawer/tabScreens/rating/RatingScreen';
import NotificationScreen from '../screens/tabs/drawer/tabScreens/notification/NotificationScreen';
import ChangePasswordScreen from '../screens/tabs/drawer/tabScreens/changepassword/ChangePasswordScreen';
import LanguageScreen from '../screens/tabs/drawer/tabScreens/language/LanguageScreen';
import AboutScreen from '../screens/tabs/drawer/tabScreens/about/AboutScreen';
import PolicyScreen from '../screens/tabs/drawer/tabScreens/policy/PolicyScreen';
import PaymentScreen from '../screens/tabs/drawer/tabScreens/payment/PaymentScreen';
import MyquestionsScreen from '../screens/tabs/drawer/tabScreens/questions/MyquestionsScreen';
import AccessScreen from '../screens/tabs/drawer/tabScreens/access/AccessScreen';
import AppointmentDetail from '../screens/tabs/MyAppointment/AppointmentDetail';
import EditAccountScreen from '../screens/tabs/drawer/tabScreens/account/EditAccountScreen';
import VideoCall from '../screens/tabs/MyAppointment/VideoCall';
import ChatScreen from '../screens/tabs/MyAppointment/ChatScreen';
import VoiceCall from '../screens/tabs/MyAppointment/VoiceCall';
import FloatingChatHeader from '../screens/tabs/MyAppointment/SwipeHeader';
import ChatHistory from '../screens/tabs/MyAppointment/ChatHistory';
import ExpertiseScreen from '../screens/tabs/drawer/tabScreens/expertise/ExpertiseScreen';
import SubscriptionScreen from '../screens/tabs/drawer/tabScreens/subscription/SubscriptionScreen';
import PatientChatScreen from '../screens/tabs/drawer/tabScreens/patientchat/PatientChatScreen';
import PatientChatHistoryScreen from '../screens/tabs/drawer/tabScreens/patientchat/PatientChatHistoryScreen';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import OnlineAccess from '../screens/onlineAccess/OnlineAccess';
const Stack = createStackNavigator();
const AppNavigator = () => {
  const insets = useSafeAreaInsets();
  const loginStatus = useSelector(state => state.authReducer.loginStatus);
  const userStatus = useSelector(state => state.authReducer.status);
  const [initialRoute, setInitialRoute] = useState(null);
  const navigationRef = useNavigationContainerRef();
  const isNavigationReady = useRef(false);

  useEffect(() => {
    const checkOnboardingStatus = async () => {
      try {
        const onboardingCompleted = await AsyncStorage.getItem('onboardingCompleted');
        if (loginStatus) {
          setInitialRoute('DrawerNavigator');
        } else if (onboardingCompleted === 'true') {
          setInitialRoute('OnboardingScreen');
        } else {
          setInitialRoute('OnboardingLanguageScreen');
        }
      } catch (error) {
        console.log('Error retrieving onboarding status:', error);
        setInitialRoute('OnboardingLanguageScreen');
      }
    };

    checkOnboardingStatus();
  }, [loginStatus]);

  useEffect(() => {
    if ((isNavigationReady.current && loginStatus === false) || userStatus === 0) {
      navigationRef.reset({
        index: 0,
        routes: [{ name: 'OnboardingScreen' }],
      });
    }
  }, [loginStatus, userStatus]);


  if (!initialRoute) return null;

  return (
    <NavigationContainer
      key={I18nManager.isRTL ? 'rtl-nav' : 'ltr-nav'}
      ref={navigationRef}
      onReady={() => {
        isNavigationReady.current = true;
      }}
    >
      <Stack.Navigator screenOptions={{
        headerShown: false,
        cardStyle: {
          backgroundColor: Colors.white,
          paddingBottom: insets.bottom,
        },
      }}
        initialRouteName={initialRoute}
      >
        <Stack.Screen
          name="OnboardingLanguageScreen"
          component={OnboardingLanguageScreen}
          options={{
            gestureEnabled: false
          }}
        />
        <Stack.Screen
          name="OnboardingScreen"
          component={OnboardingScreen}
          options={({ route }) => ({
            gestureEnabled: route?.params?.fromLanguageScreen === true
          })}
        />
        <Stack.Screen
          name="AuthStack"
          component={AuthStack}
        />
        <Stack.Screen
          key={I18nManager.isRTL ? 'rtl-nav' : 'ltr-nav'}

          name="DrawerNavigator"
          component={DrawerNavigator}
        />

        <Stack.Screen
          name="OnlineAccess"
          component={OnlineAccess}
        />

        {/* // container flow screens */}
        <Stack.Screen
          name="BankFormScreen"
          component={BankFormScreen}
          options={{
            gestureEnabled: false
          }}
        />
        <Stack.Screen
          name="ContractScreen"
          component={ContractScreen}
        />
        <Stack.Screen
          name="ChatCallHistoryScreen"
          component={ChatCallHistoryScreen}
        />

        {/* // drawer tab flow screen */}
        <Stack.Screen
          name="AccountScreen"
          component={AccountScreen}
        />
        <Stack.Screen
          name="EditAccountScreen"
          component={EditAccountScreen}
        />
        <Stack.Screen
          name="LocationScreen"
          component={LocationScreen}
        />
        <Stack.Screen
          name="RatingScreen"
          component={RatingScreen}
        />
        <Stack.Screen
          name="NotificationScreen"
          component={NotificationScreen}
        />
        <Stack.Screen
          name="ChangePasswordScreen"
          component={ChangePasswordScreen}
        />
        <Stack.Screen
          name="LanguageScreen"
          component={LanguageScreen}
        />
        <Stack.Screen
          name="AboutScreen"
          component={AboutScreen}
        />
        <Stack.Screen
          name="PolicyScreen"
          component={PolicyScreen}
        />
        <Stack.Screen
          name="PaymentScreen"
          component={PaymentScreen}
        />
        <Stack.Screen
          name="MyquestionsScreen"
          component={MyquestionsScreen}
        />
        <Stack.Screen
          name="AccessScreen"
          component={AccessScreen}
        />
        <Stack.Screen
          name="AppointmentDetail"
          component={AppointmentDetail}
        />
        <Stack.Screen
          name="VideoCall"
          component={VideoCall}
        />
        <Stack.Screen
          name="ChatScreen"
          component={ChatScreen}
        />
        <Stack.Screen
          name="VoiceCall"
          component={VoiceCall}
        />
        <Stack.Screen
          name="FloatingChatHeader"
          component={FloatingChatHeader}
        />

        <Stack.Screen
          name="ChatHistory"
          component={ChatHistory}
          options={{ headerShown: false }}

        />
        <Stack.Screen
          name="ExpertiseScreen"
          component={ExpertiseScreen}
        />
        <Stack.Screen
          name="PatientChatScreen"
          component={PatientChatScreen}
        />
        <Stack.Screen
          name="PatientChatHistoryScreen"
          component={PatientChatHistoryScreen}
        />

        <Stack.Screen
          name="SubscriptionScreen"
          component={SubscriptionScreen}
          options={{ headerShown: false }}

        />



      </Stack.Navigator>
    </NavigationContainer>
  );
};
export default AppNavigator;