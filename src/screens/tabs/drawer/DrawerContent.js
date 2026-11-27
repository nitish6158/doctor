import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  FlatList,
  ImageBackground,
  Alert,
  Platform,
  I18nManager,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DrawerContentStyles } from './DrawerContentStyles';
import { Images } from '../../../assets';
import {
  CustomAlertModal,
  Loader,
  LogoutModal,
  SuccessFailModal,
} from '../../../components/modal';
import { useTranslation } from '../../../components/customhooks';
import { connect, useSelector } from 'react-redux';
import {
  ClearMatchingReducer,
  ImageAction,
  LogoutAction,
} from '../../../Redux/actions';
import { ToastMsg } from '../../../components/Toast';
import { FILE_BASE_URL } from '../../../Redux/config';
import { useMediaSelectorAndUploader } from '../../../components/customhooks';
import { Cameragallery } from '../../../components/modal';
import { capitalize } from '../../../utility/Helperfunction';

const DrawerContent = props => {
  const selectedClinicId = useSelector(state => state.authReducer.selectedClinicId);
  const insets = useSafeAreaInsets();
  const statusBarHeight = Platform.OS === 'android' ? insets.top : 0;
  const t = useTranslation();
  const menuItems = [
    {
      icon: Images.user_icon_active,
      label: t('MyAccount'),
      screenName: 'EditAccountScreen',
      // screenName: 'AccountScreen',
      // screenName: props.userData?.doctorClinicProfileCompleted
      //   ? 'EditAccountScreen'
      //   : 'AccountScreen',
      isProtected: true,
    },
    {
      icon: Images.expertise_icon,
      label: t('MyExpertise'),
      screenName: 'ExpertiseScreen',
      isProtected: true,
    },
    {
      icon: Images.icon_location,
      label: t('MyLocation'),
      screenName: 'LocationScreen',
      isProtected: true,
    },
    {
      icon: Images.icon_location,
      label: t('MyPatient'),
      screenName: 'PatientChatScreen',
      isProtected: true,
    },
    {
      icon: Images.icon_question,
      label: t('myQuestions'),
      screenName: 'MyquestionsScreen',
      isProtected: true,
    },
    {
      icon: Images.subscription_icon,
      label: t('MySubscription'),
      screenName: 'SubscriptionScreen',
      isProtected: true,
    },
    {
      icon: Images.icon_payment,
      label: t('MyPayment'),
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
      icon: Images.icon_rolemanagement,
      label: t('setAccess'),
      screenName: 'AccessScreen',
      isProtected: true,
    },
    {
      icon: Images.icon_star,
      label: t('MyRating'),
      screenName: 'RatingScreen',
      isProtected: true,
    },
    {
      icon: Images.icon_lock,
      label: t('Security'),
      screenName: 'ChangePasswordScreen',
      isProtected: false,
    },
    // {
    //   icon: Images.icon_select_contry_active,
    //   label: t('MyBankDetails'),
    //   screenName: 'BankFormScreen',
    //   isProtected: true,
    // },
    {
      icon: Images.icon_contract,
      label: t('MyContract'),
      screenName: 'ContractScreen',
      isProtected: true,
    },
    {
      icon: Images.icon_language,
      label: t('Language'),
      screenName: 'LanguageScreen',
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
  const [imageError, setImageError] = useState(false);
  const userProfilePicture = FILE_BASE_URL + props?.profileImageUrl;
  const imageSource =
    !imageError && props?.userData?.image
      ? { uri: userProfilePicture }
      : Images.Thumbnail;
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
        EditAccountScreen: 'myaccount',
        ExpertiseScreen: 'myexpertise',
        LocationScreen: 'mylocation',
        MyquestionsScreen: 'myquestions',
        SubscriptionScreen: 'mysubscription',
        PaymentScreen: 'mypayment',
        AccessScreen: 'setaccess',
        RatingScreen: 'myrating',
        ChangePasswordScreen: 'security',
        BankFormScreen: 'mybankdetails',
        ContractScreen: 'mycontract',
      };

      const accessKey = screenAccessMap[name];

      // return accessKey
      //   ? !!props?.userData.doctorStaffResponse?.[accessKey]
      //   : true;
      return props.permissions?.[accessKey]?.view === true;
    } else {
      if (name === 'ChangePasswordScreen') return true;

      if (!props.userData?.doctorClinicProfileCompleted) return false;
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
          <Image
            source={item.icon}
            style={[DrawerContentStyles.logoutIconstyle,
            {
              transform: [
                {
                  scaleX: I18nManager.isRTL ? -1 : 1
                }
              ]
            }]}
          />
        </TouchableOpacity>
      </View>
    ) : !props?.userData?.contractDoctor &&
      item?.screenName ==
      'ContractScreen' ? null : props?.GlobalSelectedClinicId !== 0 &&
        item?.screenName == 'LocationScreen' ? null : (
      <View style={DrawerContentStyles.menuItemcontainer}>
        <TouchableOpacity
          onPress={() => {
            if (
              ['PolicyScreen', 'AboutScreen', 'LanguageScreen'].includes(
                item.screenName,
              )
            ) {
              props.navigation.navigate(item.screenName);
              return;
            }
            console.log(item?.isProtected);
            if (item?.isProtected && !allowAccess(item?.screenName)) {
              if (props?.userData?.doctorStaff) {
                setSubHeading(t('NoPermissionForThisTab'));
                setAlertModalVisible(true);
              } else {
                setSubHeading(t('AccessDeniedFeature'));
                setAlertModalVisible(true);
              }
            } else if (item.screenName != '') {
              if (props?.userData?.clinicResponseList?.length > 0
                && selectedClinicId
                && props?.selectedClinicId !== 0
                && props?.GlobalClinic?.suscribed) {
                props.navigation.navigate(item.screenName);
              } else if (selectedClinicId === 0
                && props?.userData.isVerified === 1
                && props?.userData?.suscribed) {
                props.navigation.navigate(item.screenName);
              } else {
                setSubHeading(t('UnlockWithSubscription'));
                setAlertModalVisible(true);
              }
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
                // source={
                //   props?.userData?.image && props?.userData?.image != ''
                //     ? {
                //       uri: FILE_BASE_URL + profileImage,
                //     }
                //     : Images.Thumbnail
                // }
                style={DrawerContentStyles.profilePic}

                source={imageSource}
                onError={() => {
                  setImageError(true);
                }}
              />

            </View>
          </ImageBackground>
          <View style={DrawerContentStyles.textContainer}>

            <Text style={DrawerContentStyles.profileName}>
              {`${t('DoctorTitle')} ${capitalize(
                props?.userData?.firstName,
              )} ${capitalize(props?.userData?.lastName)}`}
            </Text>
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
    permissions: state.authReducer.permissions,
    profileImageUrl: state.authReducer.profileImageUrl,
    GlobalSelectedClinicId: state.authReducer.selectedClinicId,
    GlobalSelectedClinicName: state.authReducer.selectedClinicName,
    individual: state.authReducer.individual,
    GlobalClinic: state.authReducer.globalClinic,

  };
};

const mapDispatchToProps = {
  LogoutAction,
  ClearMatchingReducer,
  ImageAction,
};
export default connect(mapStateToProps, mapDispatchToProps)(DrawerContent);
