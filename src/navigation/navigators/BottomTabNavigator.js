import React, { useState } from 'react';
import {
  Image,
  View,
  TouchableOpacity,
  I18nManager,
  Alert,
  StyleSheet,
  Platform,
} from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import HomeScreen from '../../screens/tabs/home/HomeScreen';
import MyAppointment from '../../screens/tabs/MyAppointment/MyAppointment';
import AgendaScreen from '../../screens/tabs/agenda/AgendaScreen';
import MatchingScreen from '../../screens/tabs/matching/MatchingScreen';
import Match from '../../screens/tabs/match';
import { useSelector } from 'react-redux';
import {
  Colors,
  Images,
  WindowHeight as hp,
  WindowWidth as wp,
} from '../../assets';
import { useTranslation } from '../../components/customhooks';
import { useDrawerStatus } from '@react-navigation/drawer';
import { CustomAlertModal } from '../../components/modal';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
const Tab = createBottomTabNavigator();
const BASE_TAB_HEIGHT = 55;
const tabIcons = {
  HomeScreen: {
    active: Images.icon_home_enable,
    inactive: Images.icon_home_disable,
  },
  MyAppointment: {
    active: Images.icon_appointment_enable,
    inactive: Images.icon_appointment_disable,
  },
  AgendaScreen: {
    active: Images.icon_agenda_enable,
    inactive: Images.icon_agenda_disable,
  },
  MatchingScreen: {
    active: Images.icon_matching_enable,
    inactive: Images.icon_matching_disable,
  },
  Match: {
    active: Images.icon_matching_enable,
    inactive: Images.icon_matching_disable,
  },
  DrawerScreen: {
    active: Images.icon_profile_enable,
    inactive: Images.icon_profile_disable,
  },
};

const TabBarIcon = ({ routeName, focused, disabled }) => (
  <Image
    source={focused ? tabIcons[routeName].active : tabIcons[routeName].inactive}
    style={{
      width: 34,
      height: 34,
      resizeMode: 'contain',
      opacity: disabled ? 0.3 : 1,
    }}
  />
);

const BottomTabNavigator = ({ navigation }) => {
  const t = useTranslation();
  const insets = useSafeAreaInsets();
  const bottomInset = Math.min(insets.bottom, 0);
  const isDrawerOpen = useDrawerStatus() === 'open';
  const [modalVisible, setModalVisible] = useState(false);
  const [subHeading, setSubHeading] = useState(t('ProfileUnderReview'));

  const {
    isVerified,
    individual,
    selectedClinicId,
    selectedClinicName,
    userData,
    permissions,
    globalClinic,
  } = useSelector(state => state.authReducer);

  const allowAccess = name => {
    if (userData?.doctorStaff) {
      // Map route name -> permissions key
      const accessMap = {
        MyAppointment: 'appointment',
        AgendaScreen: 'agenda',
        MatchingScreen: 'matching',
      };
      const key = accessMap[name];

      // ✅ Check if permission exists and is true
      return permissions?.[key]?.view === true;
    } else {
      // ✅ Non-staff access rules
      if (selectedClinicId == 0 && isVerified !== 1) return false;
      if (selectedClinicId !== 0 && !individual) return true;
      return true;
    }
  };

  const protectedRoutes = ['MyAppointment', 'AgendaScreen', 'MatchingScreen'];

  return (
    <>
      <Tab.Navigator
        key={I18nManager.isRTL ? 'rtl-nav' : 'ltr-nav'}

        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarShowLabel: false,
          tabBarHideOnKeyboard: true,

          tabBarIcon: ({ focused }) => (
            <View style={styles.iconContainer}>
              <TabBarIcon
                routeName={route.name}
                focused={route.name === 'DrawerScreen' ? isDrawerOpen : focused}
                disabled={isDrawerOpen && route.name !== 'DrawerScreen'}
              />
            </View>
          ),

          tabBarButton: props => {
            const isProtected = protectedRoutes.includes(route.name);
            const isDrawerTab = route.name === 'DrawerScreen';
            const isDisabled = !isDrawerTab && isDrawerOpen;

            return (
              <TouchableOpacity
                {...props}
                activeOpacity={0.8}
                onPress={() => {
                  if (isDisabled) return;
                  if (props.accessibilityState?.selected) {
                    return;
                  }
                  if (userData?.doctorClinicProfileCompleted) {
                    if (isProtected && !allowAccess(route.name)) {
                      if (!userData?.doctorStaff) {
                        setSubHeading(t('ProfileUnderReview'));
                        setModalVisible(true);
                      } else {
                        setSubHeading(t('NoPermissionForThisTab'));
                        setModalVisible(true);
                      }
                      return;
                    }
                  } else {
                    setSubHeading(t('ProfileUnderReview'));
                    setModalVisible(true);
                    return;
                  }
                  if (route.name == 'MatchingScreen' || route.name == 'HomeScreen') {
                    props.onPress();
                  } else if (
                    userData?.clinicResponseList?.length > 0
                    && selectedClinicId
                    && selectedClinicId !== 0
                    && globalClinic?.suscribed) {
                    props.onPress();
                  } else if (selectedClinicId === 0 && userData.isVerified === 1 && userData?.suscribed) {
                    props.onPress();
                  } else {
                    setSubHeading(t('UnlockWithSubscription'));
                    setModalVisible(true);
                  }
                }}
                style={[
                  styles.tabButton,
                  isDisabled && styles.disabledTabButton,
                ]}
                disabled={isDisabled}
              />
            );
          },
          tabBarStyle: [
            styles.tabBar,
            {
              height: BASE_TAB_HEIGHT + bottomInset,
              paddingBottom: bottomInset,
              // paddingTop: 6,
            },
          ],
        })}>
        <Tab.Screen name="HomeScreen" component={HomeScreen} />
        <Tab.Screen name="MyAppointment" component={MyAppointment} />
        <Tab.Screen
          name="AgendaScreen"
          component={AgendaScreen}
          options={{ unmountOnBlur: true }}
        />
        <Tab.Screen name="MatchingScreen" component={MatchingScreen} />
        {/* <Tab.Screen name="Match" component={Match} /> */}
        <Tab.Screen
          name="DrawerScreen"
          options={{
            tabBarButton: props => (
              <TouchableOpacity
                {...props}
                activeOpacity={0.8}
                onPress={() => {
                  navigation.openDrawer();
                }}
                style={styles.tabButton}
              />
            ),
          }}>
          {() => <View />}
        </Tab.Screen>
      </Tab.Navigator>
      <CustomAlertModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        heading={t('AccessDenied')}
        subheading={subHeading}
      />
    </>
  );
};
const styles = StyleSheet.create({
  tabBar: {
    width: '100%',
    backgroundColor: Colors.white,
    borderTopWidth: (wp * 0.5) / 100,
    borderColor: Colors.light_blue2,
    elevation: 0,
    shadowOpacity: 0,
  },
  iconContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tabButton: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  disabledTabButton: {
    opacity: 0.3,
  },
});
export default BottomTabNavigator;
