import React, {useEffect, useState, useCallback} from 'react';
import {
  View,
  ScrollView,
  Text,
  ImageBackground,
  TouchableOpacity,
  Image,
  BackHandler,
  RefreshControl,
  FlatList,
  Pressable,
  Platform,
  ActivityIndicator,
} from 'react-native';
import {
  Colors,
  Fonts,
  ResponsiveFont,
  WindowWidth as wp,
  Images,
} from '../../../assets';
import {HomeStyles} from './HomeStyles';
import {CustomButton} from '../../../components/button';
import {FloatingBackgroundCard} from '../../../components/card';
import {connect} from 'react-redux';
import {useTranslation} from '../../../components/customhooks';
import {useFocusEffect} from '@react-navigation/native';
import {BankModal, CustomAlertModal, Loader} from '../../../components/modal';
import {
  UpdateUserInfo,
  UpdateClinicIdAction,
  SendIndividualRequest,
  GetCountsAction,
  ClearStatusOfRequestIndividual,
  GetExpertiseAction,
} from '../../../Redux/actions';
import {FILE_BASE_URL} from '../../../Redux/config';
import ClinicDropdownItem from './components/ClinicDropdownItem';
import {CompleteProfileView} from './components/CompleteProfileView';
import {DashboardSection} from './components/DashboardSection';
import {RequestAccountView} from './components/RequestAccountView';
import {UnderReviewView} from './components/UnderReviewView';
import AppWrapper from '../../../components/AppWrapper';
import {PendingProfile} from './components/PendingProfile';
import {RejectedProfile} from './components/RejectedProfile';

import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {
  askNotificationPermissionOnce,
  capitalize,
} from '../../../utility/Helperfunction';
import {SubscriptionCase} from './components/SubscriptionCase';
const HomeScreen = props => {
  const t = useTranslation();
  const [buttonHeaderHeight, setButtonHeaderHeight] = useState(0);
  const insets = useSafeAreaInsets();
  const statusBarHeight = Platform.OS === 'android' ? insets.top : 0;
  const [refreshing, setRefreshing] = useState(false);
  const [imageInProgress, setImageInProgress] = useState(false);

  const userProfilePicture = FILE_BASE_URL + props?.profileImageUrl;
  const [menuVisible, setMenuVisible] = useState(false);
  const selectedClinicId = props.GlobalSelectedClinicId;
  const selectedClinicName = props.GlobalSelectedClinicName || t('Self');
  const [modalVisible, setModalVisible] = useState(false);
  const [subHeading, setSubHeading] = useState(t('ProfileUnderReview'));
  const [allClinics, setAllClinics] = useState([
    ...(props.userData?.clinicResponseList?.filter(
      item => item?.id !== selectedClinicId,
    ) || []),
    {id: 0, clinicName: t('Self')},
  ]);
  const openMenu = () => {
    setMenuVisible(true);
  };
  const closeMenu = () => setMenuVisible(false);
  const handleContractDetails = () => {
    props.navigation.navigate('AccountScreen');
  };

  const handleRequstSend = async () => {
    await props.SendIndividualRequest(props.userId);
  };
  useEffect(() => {
    askNotificationPermissionOnce();
  }, []);

  useFocusEffect(
    React.useCallback(() => {
      const backAction = () => {
        BackHandler.exitApp();
        return true;
      };
      const backHandler = BackHandler.addEventListener(
        'hardwareBackPress',
        backAction,
      );
      return () => backHandler.remove();
    }, []),
  );

  const renderClinicName = ({item}) => (
    <ClinicDropdownItem
      item={item}
      selectedClinicId={selectedClinicId}
      onSelectClinic={handleClinicSelect}
      setMenuVisible={setMenuVisible}
    />
  );

  const updateUserData = useCallback(async () => {
    const req = {
      doctorId: props?.userId,
      doctorStaffId: props?.userData?.doctorStaff
        ? props?.userData?.adminResponsePayload?.id
        : 0,
      appLanguage: props.appLanguage?.toLowerCase(),
    };
    await props.UpdateUserInfo(req);
  }, [props.userId, props.UpdateUserInfo, props.individualRequestStatus]);

  const getConsultationCounts = async (
    clinicId = props.GlobalSelectedClinicId,
  ) => {
    await props.GetCountsAction({
      clinicId: clinicId,
      userId: props.userId,
    });
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await updateUserData();
    await getConsultationCounts(props.GlobalSelectedClinicId);
    setRefreshing(false);
  };

  useEffect(() => {
    if (props?.userData?.clinicResponseList?.length > 0) {
      getConsultationCounts(props.GlobalSelectedClinicId);
    }
    props.GetExpertiseAction({
      id: props.userData?.id,
      appLanguage: props.appLanguage || 'en',
    });
  }, []);
  const clearStatus = async () => {
    await props.ClearStatusOfRequestIndividual();
  };
  useEffect(() => {
    if (props.individualRequestStatus == 200) {
      updateUserData();
      clearStatus();
    }
  }, [props.individualRequestStatus]);

  const handleClinicSelect = async clinic => {
    await props.UpdateClinicIdAction(clinic);
    await getConsultationCounts(clinic.id);
    setMenuVisible(false);
  };

  const renderBottomContent = () => {
    if (
      (props.userData?.clinicResponseList?.length > 0 &&
        selectedClinicId !== 0) ||
      (selectedClinicId === 0 && props.isVerified === 1)
    ) {
      return (
        <>
          {props?.userData?.suscribed ? (
            <DashboardSection
              countObject={props.countObject}
              navigation={props.navigation}
              t={t}
              doctorStaff={props?.userData?.doctorStaff}
              doctorStaffResponse={props?.userData?.doctorStaffResponse}
              setModalVisible={setModalVisible}
              setSubHeading={setSubHeading}
              permissions={props.permissions}
            />
          ) : (
            <SubscriptionCase
              t={t}
              image={Images.subscription}
              massage={
                props?.userData?.appSubscriptionToDate
                  ? 'SubscriptionExpiredCombined'
                  : 'SubscriptionPrompt'
              }
              buttonText={
                props?.userData?.appSubscriptionToDate
                  ? 'RenewNow'
                  : 'SubscribeNow'
              }
              onpress={() => {
                props?.navigation?.navigate('SubscriptionScreen', {
                  hideCurrentSubscription: true,
                });
              }}
            />
          )}
        </>
      );
    }
    if (props.isVerified === 5 && selectedClinicId === 0) {
      return props.userData?.clinicResponseList?.length > 0 ? (
        <UnderReviewView
          t={t}
          image={Images.documents}
          msg={'IndividualProfileUnderReview'}
        />
      ) : (
        <UnderReviewView
          t={t}
          image={Images.documents}
          msg={'ProfileUnderReview'}
        />
      );
    }
    if (
      selectedClinicId === 0 &&
      props.isVerified !== 1 &&
      !props.individual &&
      !props.userData?.clinic
    ) {
      return (
        <RequestAccountView
          t={t}
          handleRequstSend={handleRequstSend}
          showSent={!!props.userData?.clinic}
        />
      );
    }
    if (props.isVerified === 3 && selectedClinicId === 0) {
      return <RejectedProfile t={t} userData={props.userData} />;
    }
    if (
      props.isVerified === 4 &&
      props.userData?.isContractSend === 1 &&
      selectedClinicId === 0
    ) {
      return <CompleteProfileView t={t} onPress={handleContractDetails} />;
    }
    if (
      props.isVerified === 4 &&
      props.userData?.isContractSend === 0 &&
      selectedClinicId === 0
    ) {
      return props?.userData?.isContractSend === 0 ? (
        <PendingProfile
          t={t}
          image={Images.documents}
          massage={'WaitForContractUpload'}
        />
      ) : (
        <CompleteProfileView t={t} onPress={handleContractDetails} />
      );
    }
    if (
      props.isVerified === 2 &&
      props.userData?.isContractSend === 0 &&
      selectedClinicId === 0
    ) {
      return (
        <PendingProfile
          t={t}
          image={Images.documents}
          massage={'YourAccountHasYetToBeVerified'}
        />
      );
    }
    return (
      <PendingProfile
        t={t}
        image={Images.documents}
        massage={'YourAccountHasYetToBeVerified'}
      />
    );
  };

  return (
    <AppWrapper>
      <ImageBackground
        source={Images.backgroundImage}
        style={HomeStyles.background}
        resizeMode="cover">
        <View style={{flex: 1}}>
          <View
            style={HomeStyles.buttonHeader}
            onLayout={event => {
              const {height} = event.nativeEvent.layout;
              setButtonHeaderHeight(height);
            }}>
            <View
              style={[
                HomeStyles.buttonContainer,
                {
                  justifyContent:
                    props.userData?.clinicResponseList?.length > 0
                      ? 'space-between'
                      : 'flex-end',
                },
              ]}>
              <View style={HomeStyles.buttonSubContainer}>
                <View style={HomeStyles.dropdownWrapper}>
                  {props.userData?.clinicResponseList?.length > 0 && (
                    <TouchableOpacity
                      onPress={() => openMenu()}
                      style={HomeStyles.dropdownContainer}>
                      <View style={HomeStyles.dropdownIMGText}>
                        <Image
                          source={Images.icon_hospital}
                          style={HomeStyles.iconStyle2}
                        />
                        <Text style={HomeStyles.speciality5}>
                          {selectedClinicName}
                        </Text>
                      </View>
                      <Image
                        source={Images.icon_dropdown3}
                        style={HomeStyles.iconStyle2}
                      />
                    </TouchableOpacity>
                  )}
                </View>
                <View style={{flexDirection: 'row'}}>
                  <TouchableOpacity
                    onPress={() => {
                      if (props?.userData?.doctorStaff) {
                        if (
                          props.permissions?.['mychatcallhistory']?.view ===
                          true
                        ) {
                          props.navigation.navigate('ChatCallHistoryScreen');
                        } else {
                          setSubHeading(t('NoPermissionForThisTab'));
                          setModalVisible(true);
                        }
                      } else if (
                        (props.userData?.clinicResponseList?.length > 0 &&
                          selectedClinicId !== 0) ||
                        (selectedClinicId === 0 && props.isVerified === 1)
                      ) {
                        props.navigation.navigate('ChatCallHistoryScreen');
                      } else {
                        setSubHeading(t('ProfileUnderReview'));
                        setModalVisible(true);
                      }
                    }}
                    style={HomeStyles.chatButtonContainer}>
                    <Image
                      source={Images.icon_chat}
                      style={HomeStyles.iconStyle}
                    />
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={HomeStyles.notificationButtonContainer}
                    onPress={() => {
                      if (props?.userData?.doctorStaff) {
                        if (
                          props.permissions?.['mynotifications']?.view === true
                        ) {
                          props.navigation.navigate('NotificationScreen');
                        } else {
                          setSubHeading(t('NoPermissionForThisTab'));
                          setModalVisible(true);
                        }
                      } else if (
                        (props.userData?.clinicResponseList?.length > 0 &&
                          selectedClinicId !== 0) ||
                        (selectedClinicId === 0 && props.isVerified === 1)
                      ) {
                        props.navigation.navigate('NotificationScreen');
                      } else {
                        setSubHeading(t('ProfileUnderReview'));
                        setModalVisible(true);
                      }
                    }}>
                    <Image
                      source={Images.icon_notification}
                      style={HomeStyles.iconStyle}
                    />
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </View>
          {/* <Pressable
            onPress={() => menuVisible && setMenuVisible(false)}
            style={{flex: 1}} // important for layout
          > */}
          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{
              flexGrow: 1,
            }}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }>
            <View style={HomeStyles.textHeader}>
              <Text style={HomeStyles.textHeaderContent}>
                {t('HiGreeting')}{' '}
                {props.userData?.doctorStaff
                  ? capitalize(props?.userData?.adminResponsePayload?.userName)
                  : capitalize(props?.userData?.firstName)}
                {'!'}
                {'\n'}
                {t('HaveANiceDay')}
              </Text>
            </View>
            <View style={HomeStyles.details}>
              <View style={HomeStyles.imageArea}>
                <View style={HomeStyles.curverHolder}>
                  {/* <View style={HomeStyles.imageCurve}> */}
                  <Image
                    source={
                      props?.userData?.image && props?.userData?.image != ''
                        ? {uri: userProfilePicture}
                        : Images.Thumbnail
                    }
                    style={HomeStyles.doctorImageNew}
                    onLoadStart={() => setImageInProgress(true)}
                    onLoadEnd={() => setImageInProgress(false)}
                    resizeMode="cover"
                  />
                  {imageInProgress && (
                    <ActivityIndicator
                      size="large"
                      color={Colors.white}
                      style={[
                        HomeStyles.doctorImageNew,
                        {
                          position: 'absolute',
                          top: 0,
                          left: 0,
                          right: 0,
                          bottom: 0,
                          justifyContent: 'center',
                          alignItems: 'center',
                        },
                      ]}
                    />
                  )}
                  {/* </View> */}
                </View>
              </View>

              <View style={HomeStyles.textContainer}>
                {props?.userData && (
                  <Text
                    style={[HomeStyles.doctorName, {flexWrap: 'wrap'}]}
                    numberOfLines={2}>
                    {`${t('DoctorTitle')} ${capitalize(
                      props?.userData?.firstName,
                    )} ${capitalize(props?.userData?.lastName)}`}
                  </Text>
                )}
                <View style={HomeStyles.specialityContainer}>
                  <Text style={HomeStyles.speciality}>
                    {props?.userData?.specialization}
                  </Text>
                </View>
              </View>
            </View>

            <View style={[{flex: 1}, HomeStyles.startFrmoBottom]}>
              {!props.userData?.doctorClinicProfileCompleted &&
              props.GlobalSelectedClinicId !== 0 ? (
                <CompleteProfileView t={t} onPress={handleContractDetails} />
              ) : (
                renderBottomContent()
              )}
            </View>

            {menuVisible && (
              <Pressable
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  zIndex: 1, // Make sure it stays above ScrollView
                }}
                onPress={() => setMenuVisible(false)}
              />
            )}
          </ScrollView>
          {/* </Pressable> */}
          {props.userData?.clinicResponseList?.length > 0 && menuVisible && (
            <View
              style={[
                HomeStyles.cardView,
                {
                  zIndex: 2,
                  position: 'absolute',
                  top: buttonHeaderHeight,
                },
              ]}>
              <FlatList
                // data={[
                //   { id: 0, clinicName: t('Self') },
                //   ...(json?.filter(
                //     item => item?.id !== selectedClinicId,
                //   ) || []),
                // ]}
                data={[
                  {id: 0, clinicName: t('Self')},
                  ...(props.userData?.clinicResponseList?.filter(
                    item => item?.id !== selectedClinicId,
                  ) || []),
                ]}
                keyExtractor={item => item?.id.toString()}
                renderItem={renderClinicName}
                showsVerticalScrollIndicator={false}
                scrollEnabled={false}
                nestedScrollEnabled={false}
              />
            </View>
          )}
          <Loader
            visible={
              props.individualRequestLoading ||
              props.updateLoading ||
              props.countLoading
            }
          />
          <CustomAlertModal
            visible={modalVisible}
            onClose={() => setModalVisible(false)}
            heading={t('AccessDenied')}
            subheading={subHeading}
          />
        </View>
      </ImageBackground>
    </AppWrapper>
  );
};

const mapStateToProps = state => {
  return {
    isVerified: state.authReducer.isVerified,
    userData: state.authReducer.userData,
    GlobalSelectedClinicId: state.authReducer.selectedClinicId,
    GlobalSelectedClinicName: state.authReducer.selectedClinicName,
    // isVerified: 6, //  2-4-5-3/1  6 for bank
    updateLoading: state.bankReducer.updateLoading,
    userId: state.authReducer.userId,
    individual: state.authReducer.individual,
    allClinics: state.getAllClinicReducer.data,
    profileImageUrl: state.authReducer.profileImageUrl,
    appLanguage: state.authReducer.appLanguage,
    individualRequestLoading: state.authReducer.individualRequestLoading,
    individualRequestStatus: state.authReducer.individualRequestStatus,
    countObject: state.HomeReducer.data,
    countLoading: state.HomeReducer.loading,
    permissions: state.authReducer.permissions,
  };
};

const mapDispatchToProps = {
  UpdateUserInfo,
  UpdateClinicIdAction,
  SendIndividualRequest,
  GetCountsAction,
  ClearStatusOfRequestIndividual,
  GetExpertiseAction,
};
export default connect(mapStateToProps, mapDispatchToProps)(HomeScreen);

const json = [
  {
    id: 1,
    clinicName: 'Clinic 1',
    email: 'clinic1@mailinator.com',
    mobileNo: 646474789,
    profile: '',
    document: '/doctorandpatient/doc1.pdf',
    isVerified: 1,
    status: 1,
    remark: null,
    country: 'France',
    address: 'Address 1, Indore',
    userType: 'CLINIC',
    contract: '/doctorandpatient/contract1.pdf',
    contractAdmin: '/doctorandpatient/admincontract1.pdf',
    languageType: 'en',
    createdDate: '2025-07-01 01:01:02',
    updatedDate: '2025-07-01 01:01:02',
    termAccepted: true,
    sendContract: 2,
    experience: 1,
    location: '',
    doctorFees: 1250,
    code: '+33',
    loginClinicType: true,
  },
  {
    id: 2,
    clinicName: 'Clinic 2',
    email: 'clinic2@mailinator.com',
    mobileNo: 646474790,
    profile: '',
    document: '/doctorandpatient/doc2.pdf',
    isVerified: 1,
    status: 1,
    remark: null,
    country: 'France',
    address: 'Address 2, Indore',
    userType: 'CLINIC',
    contract: '/doctorandpatient/contract2.pdf',
    contractAdmin: '/doctorandpatient/admincontract2.pdf',
    languageType: 'en',
    createdDate: '2025-07-01 01:02:02',
    updatedDate: '2025-07-01 01:02:02',
    termAccepted: true,
    sendContract: 2,
    experience: 2,
    location: '',
    doctorFees: 1300,
    code: '+33',
    loginClinicType: true,
  },
  {
    id: 3,
    clinicName: 'Clinic 3',
    email: 'clinic3@mailinator.com',
    mobileNo: 646474791,
    profile: '',
    document: '/doctorandpatient/doc3.pdf',
    isVerified: 1,
    status: 1,
    remark: null,
    country: 'France',
    address: 'Address 3, Indore',
    userType: 'CLINIC',
    contract: '/doctorandpatient/contract3.pdf',
    contractAdmin: '/doctorandpatient/admincontract3.pdf',
    languageType: 'en',
    createdDate: '2025-07-01 01:03:02',
    updatedDate: '2025-07-01 01:03:02',
    termAccepted: true,
    sendContract: 2,
    experience: 3,
    location: '',
    doctorFees: 1350,
    code: '+33',
    loginClinicType: true,
  },
  {
    id: 4,
    clinicName: 'Clinic 4',
    email: 'clinic4@mailinator.com',
    mobileNo: 646474792,
    profile: '',
    document: '/doctorandpatient/doc4.pdf',
    isVerified: 1,
    status: 1,
    remark: null,
    country: 'France',
    address: 'Address 4, Indore',
    userType: 'CLINIC',
    contract: '/doctorandpatient/contract4.pdf',
    contractAdmin: '/doctorandpatient/admincontract4.pdf',
    languageType: 'en',
    createdDate: '2025-07-01 01:04:02',
    updatedDate: '2025-07-01 01:04:02',
    termAccepted: true,
    sendContract: 2,
    experience: 4,
    location: '',
    doctorFees: 1400,
    code: '+33',
    loginClinicType: true,
  },
  {
    id: 5,
    clinicName: 'Clinic 5',
    email: 'clinic5@mailinator.com',
    mobileNo: 646474793,
    profile: '',
    document: '/doctorandpatient/doc5.pdf',
    isVerified: 1,
    status: 1,
    remark: null,
    country: 'France',
    address: 'Address 5, Indore',
    userType: 'CLINIC',
    contract: '/doctorandpatient/contract5.pdf',
    contractAdmin: '/doctorandpatient/admincontract5.pdf',
    languageType: 'en',
    createdDate: '2025-07-01 01:05:02',
    updatedDate: '2025-07-01 01:05:02',
    termAccepted: true,
    sendContract: 2,
    experience: 0,
    location: '',
    doctorFees: 1200,
    code: '+33',
    loginClinicType: true,
  },
  {
    id: 6,
    clinicName: 'Clinic 6',
    email: 'clinic6@mailinator.com',
    mobileNo: 646474794,
    profile: '',
    document: '/doctorandpatient/doc6.pdf',
    isVerified: 1,
    status: 1,
    remark: null,
    country: 'France',
    address: 'Address 6, Indore',
    userType: 'CLINIC',
    contract: '/doctorandpatient/contract6.pdf',
    contractAdmin: '/doctorandpatient/admincontract6.pdf',
    languageType: 'en',
    createdDate: '2025-07-01 01:06:02',
    updatedDate: '2025-07-01 01:06:02',
    termAccepted: true,
    sendContract: 2,
    experience: 1,
    location: '',
    doctorFees: 1250,
    code: '+33',
    loginClinicType: true,
  },
  {
    id: 7,
    clinicName: 'Clinic 7',
    email: 'clinic7@mailinator.com',
    mobileNo: 646474795,
    profile: '',
    document: '/doctorandpatient/doc7.pdf',
    isVerified: 1,
    status: 1,
    remark: null,
    country: 'France',
    address: 'Address 7, Indore',
    userType: 'CLINIC',
    contract: '/doctorandpatient/contract7.pdf',
    contractAdmin: '/doctorandpatient/admincontract7.pdf',
    languageType: 'en',
    createdDate: '2025-07-01 01:07:02',
    updatedDate: '2025-07-01 01:07:02',
    termAccepted: true,
    sendContract: 2,
    experience: 2,
    location: '',
    doctorFees: 1300,
    code: '+33',
    loginClinicType: true,
  },
  {
    id: 8,
    clinicName: 'Clinic 8',
    email: 'clinic8@mailinator.com',
    mobileNo: 646474796,
    profile: '',
    document: '/doctorandpatient/doc8.pdf',
    isVerified: 1,
    status: 1,
    remark: null,
    country: 'France',
    address: 'Address 8, Indore',
    userType: 'CLINIC',
    contract: '/doctorandpatient/contract8.pdf',
    contractAdmin: '/doctorandpatient/admincontract8.pdf',
    languageType: 'en',
    createdDate: '2025-07-01 01:08:02',
    updatedDate: '2025-07-01 01:08:02',
    termAccepted: true,
    sendContract: 2,
    experience: 3,
    location: '',
    doctorFees: 1350,
    code: '+33',
    loginClinicType: true,
  },
  {
    id: 9,
    clinicName: 'Clinic 9',
    email: 'clinic9@mailinator.com',
    mobileNo: 646474797,
    profile: '',
    document: '/doctorandpatient/doc9.pdf',
    isVerified: 1,
    status: 1,
    remark: null,
    country: 'France',
    address: 'Address 9, Indore',
    userType: 'CLINIC',
    contract: '/doctorandpatient/contract9.pdf',
    contractAdmin: '/doctorandpatient/admincontract9.pdf',
    languageType: 'en',
    createdDate: '2025-07-01 01:09:02',
    updatedDate: '2025-07-01 01:09:02',
    termAccepted: true,
    sendContract: 2,
    experience: 4,
    location: '',
    doctorFees: 1400,
    code: '+33',
    loginClinicType: true,
  },
  {
    id: 10,
    clinicName: 'Clinic 10',
    email: 'clinic10@mailinator.com',
    mobileNo: 646474798,
    profile: '',
    document: '/doctorandpatient/doc10.pdf',
    isVerified: 1,
    status: 1,
    remark: null,
    country: 'France',
    address: 'Address 10, Indore',
    userType: 'CLINIC',
    contract: '/doctorandpatient/contract10.pdf',
    contractAdmin: '/doctorandpatient/admincontract10.pdf',
    languageType: 'en',
    createdDate: '2025-07-01 01:10:02',
    updatedDate: '2025-07-01 01:10:02',
    termAccepted: true,
    sendContract: 2,
    experience: 0,
    location: '',
    doctorFees: 1200,
    code: '+33',
    loginClinicType: true,
  },
];

const temp = [
  {
    id: 11,
    clinicName: 'Clinic 11',
    email: 'clinic11@mailinator.com',
    mobileNo: 646474799,
    profile: '',
    document: '/doctorandpatient/doc11.pdf',
    isVerified: 1,
    status: 1,
    remark: null,
    country: 'France',
    address: 'Address 11, Indore',
    userType: 'CLINIC',
    contract: '/doctorandpatient/contract11.pdf',
    contractAdmin: '/doctorandpatient/admincontract11.pdf',
    languageType: 'en',
    createdDate: '2025-07-01 01:11:02',
    updatedDate: '2025-07-01 01:11:02',
    termAccepted: true,
    sendContract: 2,
    experience: 1,
    location: '',
    doctorFees: 1250,
    code: '+33',
    loginClinicType: true,
  },
  {
    id: 12,
    clinicName: 'Clinic 12',
    email: 'clinic12@mailinator.com',
    mobileNo: 646474800,
    profile: '',
    document: '/doctorandpatient/doc12.pdf',
    isVerified: 1,
    status: 1,
    remark: null,
    country: 'France',
    address: 'Address 12, Indore',
    userType: 'CLINIC',
    contract: '/doctorandpatient/contract12.pdf',
    contractAdmin: '/doctorandpatient/admincontract12.pdf',
    languageType: 'en',
    createdDate: '2025-07-01 01:12:02',
    updatedDate: '2025-07-01 01:12:02',
    termAccepted: true,
    sendContract: 2,
    experience: 2,
    location: '',
    doctorFees: 1300,
    code: '+33',
    loginClinicType: true,
  },
  {
    id: 13,
    clinicName: 'Clinic 13',
    email: 'clinic13@mailinator.com',
    mobileNo: 646474801,
    profile: '',
    document: '/doctorandpatient/doc13.pdf',
    isVerified: 1,
    status: 1,
    remark: null,
    country: 'France',
    address: 'Address 13, Indore',
    userType: 'CLINIC',
    contract: '/doctorandpatient/contract13.pdf',
    contractAdmin: '/doctorandpatient/admincontract13.pdf',
    languageType: 'en',
    createdDate: '2025-07-01 01:13:02',
    updatedDate: '2025-07-01 01:13:02',
    termAccepted: true,
    sendContract: 2,
    experience: 3,
    location: '',
    doctorFees: 1350,
    code: '+33',
    loginClinicType: true,
  },
  {
    id: 14,
    clinicName: 'Clinic 14',
    email: 'clinic14@mailinator.com',
    mobileNo: 646474802,
    profile: '',
    document: '/doctorandpatient/doc14.pdf',
    isVerified: 1,
    status: 1,
    remark: null,
    country: 'France',
    address: 'Address 14, Indore',
    userType: 'CLINIC',
    contract: '/doctorandpatient/contract14.pdf',
    contractAdmin: '/doctorandpatient/admincontract14.pdf',
    languageType: 'en',
    createdDate: '2025-07-01 01:14:02',
    updatedDate: '2025-07-01 01:14:02',
    termAccepted: true,
    sendContract: 2,
    experience: 4,
    location: '',
    doctorFees: 1400,
    code: '+33',
    loginClinicType: true,
  },
  {
    id: 15,
    clinicName: 'Clinic 15',
    email: 'clinic15@mailinator.com',
    mobileNo: 646474803,
    profile: '',
    document: '/doctorandpatient/doc15.pdf',
    isVerified: 1,
    status: 1,
    remark: null,
    country: 'France',
    address: 'Address 15, Indore',
    userType: 'CLINIC',
    contract: '/doctorandpatient/contract15.pdf',
    contractAdmin: '/doctorandpatient/admincontract15.pdf',
    languageType: 'en',
    createdDate: '2025-07-01 01:15:02',
    updatedDate: '2025-07-01 01:15:02',
    termAccepted: true,
    sendContract: 2,
    experience: 0,
    location: '',
    doctorFees: 1200,
    code: '+33',
    loginClinicType: true,
  },
  {
    id: 16,
    clinicName: 'Clinic 16',
    email: 'clinic16@mailinator.com',
    mobileNo: 646474804,
    profile: '',
    document: '/doctorandpatient/doc16.pdf',
    isVerified: 1,
    status: 1,
    remark: null,
    country: 'France',
    address: 'Address 16, Indore',
    userType: 'CLINIC',
    contract: '/doctorandpatient/contract16.pdf',
    contractAdmin: '/doctorandpatient/admincontract16.pdf',
    languageType: 'en',
    createdDate: '2025-07-01 01:16:02',
    updatedDate: '2025-07-01 01:16:02',
    termAccepted: true,
    sendContract: 2,
    experience: 1,
    location: '',
    doctorFees: 1250,
    code: '+33',
    loginClinicType: true,
  },
  {
    id: 17,
    clinicName: 'Clinic 17',
    email: 'clinic17@mailinator.com',
    mobileNo: 646474805,
    profile: '',
    document: '/doctorandpatient/doc17.pdf',
    isVerified: 1,
    status: 1,
    remark: null,
    country: 'France',
    address: 'Address 17, Indore',
    userType: 'CLINIC',
    contract: '/doctorandpatient/contract17.pdf',
    contractAdmin: '/doctorandpatient/admincontract17.pdf',
    languageType: 'en',
    createdDate: '2025-07-01 01:17:02',
    updatedDate: '2025-07-01 01:17:02',
    termAccepted: true,
    sendContract: 2,
    experience: 2,
    location: '',
    doctorFees: 1300,
    code: '+33',
    loginClinicType: true,
  },
  {
    id: 18,
    clinicName: 'Clinic 18',
    email: 'clinic18@mailinator.com',
    mobileNo: 646474806,
    profile: '',
    document: '/doctorandpatient/doc18.pdf',
    isVerified: 1,
    status: 1,
    remark: null,
    country: 'France',
    address: 'Address 18, Indore',
    userType: 'CLINIC',
    contract: '/doctorandpatient/contract18.pdf',
    contractAdmin: '/doctorandpatient/admincontract18.pdf',
    languageType: 'en',
    createdDate: '2025-07-01 01:18:02',
    updatedDate: '2025-07-01 01:18:02',
    termAccepted: true,
    sendContract: 2,
    experience: 3,
    location: '',
    doctorFees: 1350,
    code: '+33',
    loginClinicType: true,
  },
  {
    id: 19,
    clinicName: 'Clinic 19',
    email: 'clinic19@mailinator.com',
    mobileNo: 646474807,
    profile: '',
    document: '/doctorandpatient/doc19.pdf',
    isVerified: 1,
    status: 1,
    remark: null,
    country: 'France',
    address: 'Address 19, Indore',
    userType: 'CLINIC',
    contract: '/doctorandpatient/contract19.pdf',
    contractAdmin: '/doctorandpatient/admincontract19.pdf',
    languageType: 'en',
    createdDate: '2025-07-01 01:19:02',
    updatedDate: '2025-07-01 01:19:02',
    termAccepted: true,
    sendContract: 2,
    experience: 4,
    location: '',
    doctorFees: 1400,
    code: '+33',
    loginClinicType: true,
  },
  {
    id: 20,
    clinicName: 'Clinic 20',
    email: 'clinic20@mailinator.com',
    mobileNo: 646474808,
    profile: '',
    document: '/doctorandpatient/doc20.pdf',
    isVerified: 1,
    status: 1,
    remark: null,
    country: 'France',
    address: 'Address 20, Indore',
    userType: 'CLINIC',
    contract: '/doctorandpatient/contract20.pdf',
    contractAdmin: '/doctorandpatient/admincontract20.pdf',
    languageType: 'en',
    createdDate: '2025-07-01 01:20:02',
    updatedDate: '2025-07-01 01:20:02',
    termAccepted: true,
    sendContract: 2,
    experience: 0,
    location: '',
    doctorFees: 1200,
    code: '+33',
    loginClinicType: true,
  },
];
