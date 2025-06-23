import React, { useState } from 'react';
import {
  Image,
  View,
  TouchableOpacity,
  Alert,
  StyleSheet,
  Platform,
} from 'react-native';
import { ToastMsg } from '../../components/Toast';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import HomeScreen from '../../screens/tabs/home/HomeScreen';
import MyAppointment from '../../screens/tabs/MyAppointment/MyAppointment';
import AgendaScreen from '../../screens/tabs/agenda/AgendaScreen';
import MatchingScreen from '../../screens/tabs/matching/MatchingScreen';
import ProfileScreen from '../../screens/tabs/profile/ProfileScreen';
import { useSelector } from 'react-redux';
import { BottomtabStyles } from './BottomtabStyles';
import { Colors, Images, WindowHeight as hp } from '../../assets';
import { WindowWidth as wp } from '../../assets';
import { SuccessFailModal } from '../../components/modal';
import { useTranslation } from '../../components/customhooks';
const Tab = createBottomTabNavigator();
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
  ProfileScreen: {
    active: Images.icon_profile_enable,
    inactive: Images.icon_profile_disable,
  },
};
const TabBarIcon = ({ routeName, focused }) => (
  <Image
    source={focused ? tabIcons[routeName].active : tabIcons[routeName].inactive}
    style={{ width: 42, height: 42, resizeMode: 'contain' }}
  />
);
const BottomTabNavigator = ({ navigation }) => {
  const t = useTranslation();

  const {
    isVerified,
    individual,
    selectedClinicId,
    selectedClinicName,
    userData,
  } = useSelector(state => state.authReducer);
  const allowAccess = name => {
    console.log('doctorStaffResponse', userData?.doctorStaffResponse, name);

    if (userData?.doctorStaff) {
      const accessMap = {
        MyAppointment: 'appointments',
        AgendaScreen: 'agenda',
        MatchingScreen: 'matching',
      };
      const key = accessMap[name];
      return userData?.doctorStaffResponse?.[key] !== false;
    } else {
      if (selectedClinicId == 0 && isVerified !== 1) return false;
      if (selectedClinicId !== 0 && !individual) return true;
      return true;
    }
  };
  const protectedRoutes = ['MyAppointment', 'AgendaScreen', 'MatchingScreen'];
  const [modalVisible, setModalVisible] = useState(false);
  const [modalMessage, setModalMessage] = useState('');
  const showToastModal = msg => {
    setModalMessage(msg);
    setModalVisible(true);
  };

  return (
    <>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarShowLabel: false,
          tabBarHideOnKeyboard: true,
          tabBarIcon: ({ focused }) => (
            <TabBarIcon routeName={route.name} focused={focused} />
          ),
          tabBarButton: props => {
            const isProtected = protectedRoutes.includes(route.name);
            return (
              <TouchableOpacity
                {...props}
                activeOpacity={0.8}
                onPress={() => {
                  if (isProtected && !allowAccess(route.name)) {
                    // ToastMsg(
                    //   'Access Denied, Your Profile is under review', 'bottom',
                    //   'bottom'
                    // );
                    // showToastModal(
                    //   'Access Denied, Your Profile is under review'
                    // );
                    if (userData?.doctorStaff) {
                      Alert.alert(t('tabAccessRestricted'));
                    } else {
                      Alert.alert(t('accessDeniedProfileUnderReview'));
                    }

                    return;
                  }
                  props.onPress();
                }}
                style={styles.tabButton}
              />
            );
          },
          tabBarStyle: styles.tabBar,
        })}>
        <Tab.Screen name="HomeScreen" component={HomeScreen} />
        <Tab.Screen name="MyAppointment" component={MyAppointment} />
        <Tab.Screen
          name="AgendaScreen"
          component={AgendaScreen}
          options={{ unmountOnBlur: true }}
        />
        <Tab.Screen name="MatchingScreen" component={MatchingScreen} />
        {/* <Tab.Screen name="ProfileScreen" component={ProfileScreen} /> */}
        <Tab.Screen
          name="ProfileScreen"
          component={ProfileScreen}
          options={{
            tabBarButton: (props) => (
              <TouchableOpacity
                {...props}
                activeOpacity={0.8}
                onPress={() => {
                  navigation.openDrawer(); // Open the drawer
                }}
                style={styles.tabButton}
              />
            ),
          }}
        />

      </Tab.Navigator>
      <SuccessFailModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        massage={modalMessage}
      />
    </>
  );
};
const styles = StyleSheet.create({
  tabBar: {
    // width: (wp * 90) / 100,
    // alignSelf: 'center',
    // borderWidth: 1,
    // borderColor: Colors.blue,
    // backgroundColor: '#fff',
    // borderRadius: 25,
    // bottom: 5,

    width: '100%',
    backgroundColor: Colors.white,
    height: Platform.OS == 'ios' ?  hp * 9 / 100 :  hp * 7.28 / 100,
  },
  tabButton: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
export default BottomTabNavigator;




// import React, {useState} from 'react';
// import {
//   Image,
//   View,
//   TouchableOpacity,
//   Alert,
//   StyleSheet,
//   Platform,
// } from 'react-native';
// import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
// import {useSelector} from 'react-redux';
// import { Colors,Images ,WindowWidth as wp, WindowHeight as hp } from '../../assets';
// import { SuccessFailModal } from '../../components/modal';
// import { useTranslation } from '../../components/customhooks';
// // Screens
// import HomeScreen from '../../screens/tabs/home/HomeScreen';
// import MyAppointment from '../../screens/tabs/MyAppointment/MyAppointment';
// import AgendaScreen from '../../screens/tabs/agenda/AgendaScreen';
// import MatchingScreen from '../../screens/tabs/matching/MatchingScreen';
// import ProfileScreen from '../../screens/tabs/profile/ProfileScreen';

// const Tab = createBottomTabNavigator();

// const tabIcons = {
//   HomeScreen: {
//     active: Images.icon_home_enable,
//     inactive: Images.icon_home_disable,
//   },
//   MyAppointment: {
//     active: Images.icon_appointment_enable,
//     inactive: Images.icon_appointment_disable,
//   },
//   AgendaScreen: {
//     active: Images.icon_agenda_enable,
//     inactive: Images.icon_agenda_disable,
//   },
//   MatchingScreen: {
//     active: Images.icon_matching_enable,
//     inactive: Images.icon_matching_disable,
//   },
//   ProfileScreen: {
//     active: Images.icon_profile_enable,
//     inactive: Images.icon_profile_disable,
//   },
// };

// const isProtectedTab = routeName =>
//   ['MyAppointment', 'AgendaScreen', 'MatchingScreen'].includes(routeName);

// const canAccessTab = (routeName, userData, selectedClinicId, isVerified, individual) => {
//   const accessMap = {
//     MyAppointment: 'appointments',
//     AgendaScreen: 'agenda',
//     MatchingScreen: 'matching',
//   };

//   const key = accessMap[routeName];

//   if (userData?.doctorStaff) {
//     return userData?.doctorStaffResponse?.[key] !== false;
//   }

//   if (selectedClinicId === 0 && isVerified !== 1) return false;
//   if (selectedClinicId !== 0 && !individual) return true;

//   return true;
// };

// const TabBarIcon = ({routeName, focused}) => {
//   const icon = focused ? tabIcons[routeName]?.active : tabIcons[routeName]?.inactive;
//   return (
//     <Image
//       source={icon}
//       style={{
//         width: 40,
//         height: 40,
//         resizeMode: 'contain',
//       }}
//     />
//   );
// };

// const WrappedTabButton = ({routeName, onPress, ...rest}) => {
//   const {
//     isVerified,
//     individual,
//     selectedClinicId,
//     userData,
//   } = useSelector(state => state.authReducer);
//   const t = useTranslation();

//   const handlePress = () => {
//     if (isProtectedTab(routeName) && !canAccessTab(routeName, userData, selectedClinicId, isVerified, individual)) {
//       Alert.alert(
//         userData?.doctorStaff
//           ? t('tabAccessRestricted')
//           : t('accessDeniedProfileUnderReview')
//       );
//     } else {
//       onPress?.();
//     }
//   };

//   return (
//     <TouchableOpacity
//       {...rest}
//       activeOpacity={0.8}
//       onPress={handlePress}
//       style={styles.tabButton}
//     />
//   );
// };

// const BottomTabNavigator = () => {
//   const [modalVisible, setModalVisible] = useState(false);
//   const [modalMessage, setModalMessage] = useState('');

//   const showToastModal = msg => {
//     setModalMessage(msg);
//     setModalVisible(true);
//   };

//   return (
//     <>
//       <Tab.Navigator
//         screenOptions={({route}) => ({
//           headerShown: false,
//           tabBarShowLabel: false,
//           tabBarHideOnKeyboard: true,
//           tabBarIcon: ({focused}) => (
//             <TabBarIcon routeName={route.name} focused={focused} />
//           ),
//           tabBarButton: props => (
//             <WrappedTabButton routeName={route.name} {...props} />
//           ),
//           tabBarLabelPosition:'center',
//           tabBarStyle: styles.tabBar,
//         })}
//       >
//         <Tab.Screen name="HomeScreen" component={HomeScreen} />
//         <Tab.Screen name="MyAppointment" component={MyAppointment} />
//         <Tab.Screen
//           name="AgendaScreen"
//           component={AgendaScreen}
//           options={{unmountOnBlur: true}}
//         />
//         <Tab.Screen name="MatchingScreen" component={MatchingScreen} />
//         <Tab.Screen name="ProfileScreen" component={ProfileScreen} />
//       </Tab.Navigator>

//       <SuccessFailModal
//         visible={modalVisible}
//         onClose={() => setModalVisible(false)}
//         massage={modalMessage}
//       />
//     </>
//   );
// };

// const styles = StyleSheet.create({
//   tabBar: {
//     width: '100%',
//     backgroundColor: Colors.white,
//     height: hp*6.28/100,
//   },
//   tabButton: {
//     flex: 1,
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
// });

// export default BottomTabNavigator;
