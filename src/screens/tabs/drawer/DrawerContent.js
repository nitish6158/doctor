import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  FlatList,
  ImageBackground,
  Alert,
  Platform
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DrawerContentStyles } from './DrawerContentStyles';
import { Images } from '../../../assets';
import { CustomAlertModal, Loader, LogoutModal, SuccessFailModal } from '../../../components/modal';
import { useTranslation } from '../../../components/customhooks';
import { connect } from 'react-redux';
import {
  ClearMatchingReducer,
  ImageAction,
  LogoutAction,
} from '../../../Redux/actions';
import { ToastMsg } from '../../../components/Toast';
import { FILE_BASE_URL } from '../../../Redux/config';
import { useMediaSelectorAndUploader } from '../../../components/customhooks';
import { Cameragallery } from '../../../components/modal';

const DrawerContent = (props) => {
  const insets = useSafeAreaInsets();
  const statusBarHeight = Platform.OS === 'android' ? insets.top : 0;
  const t = useTranslation();
  const menuItems = [
    {
      icon: Images.user_icon_active,
      label: t('MyAccount'),
      // screenName: 'EditAccountScreen',
      // screenName: 'AccountScreen',
      screenName: props.userData?.doctorClinicProfileCompleted ? 'EditAccountScreen' : 'AccountScreen',
      isProtected: true,
    },
    {
      icon: Images.icon_select_contry_active,
      label: t('MyBankDetails'),
      screenName: 'BankFormScreen',
      isProtected: true,
    },
    {
      icon: Images.icon_location,
      label: t('MyLocation'),
      screenName: 'LocationScreen',
      isProtected: true,
    },
    {
      icon: Images.icon_star,
      label: t('MyRating'),
      screenName: 'RatingScreen',
      isProtected: true,
    },
    {
      icon: Images.icon_contract,
      label: t('MyContract'),
      screenName: 'ContractScreen',
      isProtected: true,
    },
    {
      icon: Images.icon_payment,
      label: t('Payments'),
      screenName: 'PaymentScreen',
      isProtected: true,
    },
    // {
    //   icon: Images.icon_notification2,
    //   label: t('Notification'),
    //   screenName: 'NotificationScreen',
    //   isProtected: true,
    // },
    {
      icon: Images.icon_language,
      label: t('Language'),
      screenName: 'LanguageScreen',
      isProtected: false,
    },
    {
      icon: Images.icon_question,
      label: t('myQuestions'),
      screenName: 'MyquestionsScreen',
      isProtected: true,
    },
    {
      icon: Images.icon_question,
      label: t('MySubscription'),
      screenName: 'SubscriptionScreen',
      isProtected: true,
    },
    {
      icon: Images.icon_question,
      label: t('MyExpertise'),
      screenName: 'ExpertiseScreen',
      isProtected: true,
    },
    {
      icon: Images.icon_rolemanagement,
      label: t('setAccess'),
      screenName: 'AccessScreen',
      isProtected: true,
    },
    {
      icon: Images.icon_lock,
      label: t('Security'),
      screenName: 'ChangePasswordScreen',
      isProtected: false,
    },
    {
      icon: Images.aboutIcon,
      label: t('About'),
      screenName: 'AboutScreen',
      isProtected: false,
    },
    {
      icon: Images.icon_about,
      label: t('Policy'),
      screenName: 'PolicyScreen',
      isProtected: false,
    },
    {
      icon: Images.icon_logout,
      label: t('Logout'),
      isLogout: true,
      screenName: '',
      isProtected: false,
    },
  ];
  const [isLogoutModalVisible, setLogoutModalVisible] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalMessage, setModalMessage] = useState('');
  const [alertModalVisible, setAlertModalVisible] = useState(false);
  const [subHeading, setSubHeading] = useState(t('ProfileUnderReview'));

  const handleLogoutPress = () => {
    setLogoutModalVisible(!isLogoutModalVisible);
  };
  const setProfileImageInReducer = async data => {
    await props.ImageAction(data);
  };

  const handleCancelLogout = () => {
    setLogoutModalVisible(false);
  };

  const handleConfirmLogout = async () => {
    await props.LogoutAction();
    await props.ClearMatchingReducer();
    setLogoutModalVisible(false);
    // props.navigation.navigate('OnboardingScreen', {fromLanguageScreen: false});
  };
  const [profileImage, setProfileImage] = useState(props?.profileImageUrl);

  const { handleImageUpload, isUploading } = useMediaSelectorAndUploader(
    uploadedUrl => {
      setProfileImage(uploadedUrl);
      // setProfileImageInReducer(uploadedUrl);
    },
    () => setmediamodal(false),
  );
  const [mediamodal, setmediamodal] = useState(false);

  const handleUploadPicture = async () => {
    // setmediamodal(true);
    handleImageUpload(false);
  };
  const allowAccess = name => {
    if (props?.userData?.doctorStaff) {
      const screenAccessMap = {
        EditAccountScreen: 'account',
        BankFormScreen: 'bank',
        LocationScreen: 'location',
        RatingScreen: 'rating',
        ContractScreen: 'contract',
        PaymentScreen: 'payments',
        NotificationScreen: 'notifications',
        MyquestionsScreen: 'questions',
        AccessScreen: 'access',
        ChangePasswordScreen: 'security',
        AboutScreen: 'matching',
      };
      const accessKey = screenAccessMap[name];
      if (accessKey !== undefined) {
        return !!props?.userData.doctorStaffResponse?.[accessKey];
      }
      return true;
    } else {
      if (!props.userData?.doctorClinicProfileCompleted)
        return false
      if (props.GlobalSelectedClinicId && props.GlobalSelectedClinicId !== 0)
        return true;
      if (props.GlobalSelectedClinicId == 0 && props.isVerified !== 1)
        return false;
      if (props.GlobalSelectedClinicId == 0 && props.isVerified == 1)
        return true;
      return false;
    }
  };

  const showToastModal = msg => {
    setModalMessage(msg);
    setModalVisible(true);
  };
  const renderItem = ({ item }) =>
    item?.isLogout ? (
      <View style={DrawerContentStyles.buttonContainer}>
        <TouchableOpacity
          style={DrawerContentStyles.logoutButton}
          onPress={handleLogoutPress}>
          <Text style={DrawerContentStyles.logoutText}>{t('Logout')}</Text>
          <Image source={item.icon} style={DrawerContentStyles.logoutIconstyle} />
        </TouchableOpacity>
      </View>
    ) : !props?.userData?.contractDoctor &&
      item?.screenName == 'ContractScreen' ? null :

      props?.GlobalSelectedClinicId !== 0 &&
        item?.screenName == 'LocationScreen' ? null :
        (
          <View style={DrawerContentStyles.menuItemcontainer}>
            <TouchableOpacity
              onPress={() => {
                if (
                  item?.isProtected &&
                  !allowAccess(item?.screenName)
                ) {
                  // ToastMsg(t('AccessDeniedFeature'), 'bottom')
                  // showToastModal(t('AccessDeniedFeature'));
                  if (props?.userData?.doctorStaff) {
                    // Alert.alert(t('tabAccessRestricted'));
                    setSubHeading(t('NoPermissionForThisTab'))
                    setAlertModalVisible(true)
                  } else {
                    // Alert.alert(t('AccessDeniedFeature'));
                    setSubHeading(t('AccessDeniedFeature'))
                    setAlertModalVisible(true)
                  }
                } else if (item.screenName != '') {
                  props.navigation.navigate(item.screenName);
                }
              }}
              style={DrawerContentStyles.menuItem}>
              <View style={DrawerContentStyles.iconContainer}>
                <Image
                  source={item.icon}
                  style={DrawerContentStyles.iconstyle}
                  resizeMode="contain"
                />
              </View>
              <Text style={DrawerContentStyles.menuText}>{item.label}</Text>
            </TouchableOpacity>
          </View>
        );
  return (
    <ImageBackground
      source={Images.login_background}
      style={DrawerContentStyles.background}
      resizeMode="cover">
      <View style={{ marginTop: statusBarHeight }} />
      <View style={DrawerContentStyles.container}>
        <View style={DrawerContentStyles.topView}>
          <ImageBackground
            source={Images.icon_profileBackground}
            style={DrawerContentStyles.profileCover}
            resizeMode="contain">
            <View style={{ position: 'relative' }}>
              <Image
                source={
                  props?.userData?.image && props?.userData?.image != ''
                    ? {
                      uri: FILE_BASE_URL + profileImage,
                    }
                    : Images.Thumbnail
                }
                style={DrawerContentStyles.profilePic}
              />
            </View>
          </ImageBackground>
          <View style={DrawerContentStyles.textContainer}>
            <Text style={DrawerContentStyles.profileName}>{t('DoctorTitle')}</Text>
            <Text style={DrawerContentStyles.profileName}> {props.firstName}</Text>
            <Text style={DrawerContentStyles.profileName}> {props.lastName}</Text>
          </View>
        </View>

        <View style={DrawerContentStyles.bottomView}>
          <FlatList
            data={menuItems}
            keyExtractor={item => item.label}
            renderItem={renderItem}
            contentContainerStyle={DrawerContentStyles.listContainer}
            showsVerticalScrollIndicator={false}
          />
        </View>

        <Cameragallery
          mediamodal={mediamodal}
          Camerapopen={() => {
            handleImageUpload(true);
          }}
          Galleryopen={() => {
            handleImageUpload(false);
          }}
          Canclemedia={() => {
            setmediamodal(false);
          }}
        />

        <LogoutModal
          isModalOpen={isLogoutModalVisible}
          onLogout={handleConfirmLogout}
          onClose={handleCancelLogout}
        />
        <Loader visible={isUploading} />
        <SuccessFailModal
          visible={modalVisible}
          onClose={() => setModalVisible(false)}
          massage={modalMessage}
        />
      </View>
      <CustomAlertModal
        visible={alertModalVisible}
        onClose={() => setAlertModalVisible(false)}
        heading={t('AccessDenied')}
        subheading={subHeading}
      />
    </ImageBackground>
  );
};


const mapStateToProps = state => {
  return {
    userName: state.authReducer.userName,
    firstName: state.authReducer.firstName,
    lastName: state.authReducer.lastName,
    isVerified: state.authReducer.isVerified,
    userData: state.authReducer?.userData,
    profileImageUrl: state.authReducer.profileImageUrl,
    GlobalSelectedClinicId: state.authReducer.selectedClinicId,
    GlobalSelectedClinicName: state.authReducer.selectedClinicName,
    individual: state.authReducer.individual,
  };
};

const mapDispatchToProps = {
  LogoutAction,
  ClearMatchingReducer,
  ImageAction,
};
export default connect(mapStateToProps, mapDispatchToProps)(DrawerContent);
