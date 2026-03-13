import React, { useEffect, useState, useCallback } from 'react';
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
import { HomeStyles } from './HomeStyles';
import { CustomButton } from '../../../components/button';
import { FloatingBackgroundCard } from '../../../components/card';
import { connect, useSelector } from 'react-redux';
import { useTranslation } from '../../../components/customhooks';
import { useFocusEffect } from '@react-navigation/native';
import { BankModal, CustomAlertModal, Loader } from '../../../components/modal';
import {
  UpdateUserInfo,
  UpdateClinicIdAction,
  SendIndividualRequest,
  GetCountsAction,
  ClearStatusOfRequestIndividual,
  GetExpertiseAction,
  GetPatientAction,
} from '../../../Redux/actions';
import { FILE_BASE_URL } from '../../../Redux/config';
import ClinicDropdownItem from './components/ClinicDropdownItem';
import { CompleteProfileView } from './components/CompleteProfileView';
import { DashboardSection } from './components/DashboardSection';
import { RequestAccountView } from './components/RequestAccountView';
import { UnderReviewView } from './components/UnderReviewView';
import AppWrapper from '../../../components/AppWrapper';
import { PendingProfile } from './components/PendingProfile';
import { RejectedProfile } from './components/RejectedProfile';
import moment from 'moment';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  askNotificationPermissionOnce,
  capitalize,
} from '../../../utility/Helperfunction';
import { SubscriptionCase } from './components/SubscriptionCase';
import { SubscriptionClinicCase } from './components/SubscriptionClinicCase';
import firestore from '@react-native-firebase/firestore';
import { useLanguage } from '../../../context/LanguageContext';
const HomeScreen = props => {
  const t = useTranslation();
  const { appLanguage } = useLanguage();

  const [buttonHeaderHeight, setButtonHeaderHeight] = useState(0);
  const insets = useSafeAreaInsets();
  const [chatData, setChatData] = useState([]);
  const [chatLoading, setChatLoading] = useState(true);
  const statusBarHeight = Platform.OS === 'android' ? insets.top : 0;
  const [refreshing, setRefreshing] = useState(false);
  const [imageInProgress, setImageInProgress] = useState(true);
  const [imageError, setImageError] = useState(false);
  const userProfilePicture = FILE_BASE_URL + props?.profileImageUrl;
  const imageSource =
    !imageError && props?.userData?.image
      ? { uri: userProfilePicture }
      : Images.Thumbnail;
  const [menuVisible, setMenuVisible] = useState(false);
  // const selectedClinicId = props.GlobalSelectedClinicId;
  const selectedClinicId = useSelector(state => state.authReducer.selectedClinicId);
  const selectedClinicName = props.GlobalSelectedClinicName || t('Self');
  const [modalVisible, setModalVisible] = useState(false);
  const [subHeading, setSubHeading] = useState(t('ProfileUnderReview'));
  const [allClinics, setAllClinics] = useState([
    ...(props.userData?.clinicResponseList?.filter(
      item => item?.id !== selectedClinicId,
    ) || []),
    { id: 0, clinicName: t('Self') },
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

  const renderClinicName = ({ item }) => (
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
      appLanguage: appLanguage?.toLowerCase(),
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
  const fetchPatient = async () => {
    const reqParam = {
      "pageIndex": 0,
      "pageSize": 500,
      "searchText": "",
      "direction": "desc",
      "filterByFieldName": "",
      "doctorId": props.userData?.id,
      "patientId": 0,
      "languageType": appLanguage || 'en',
    }
    await props.GetPatientAction(reqParam)
  }

  const onRefresh = async () => {
    setRefreshing(true);
    await updateUserData();
    await getConsultationCounts(props.GlobalSelectedClinicId);
    await fetchPatient()
    setRefreshing(false);
  };

  useEffect(() => {
    // if (props?.userData?.clinicResponseList?.length > 0) {
    getConsultationCounts(props.GlobalSelectedClinicId);
    fetchPatient()
    // }
    props.GetExpertiseAction({
      id: props.userData?.id,
      appLanguage: appLanguage || 'en',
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
  const isSubscriptionCaseVisible =
    selectedClinicId === 0 &&
    props.isVerified === 1 &&
    !props?.userData?.suscribed;

  const renderBottomContent = () => {
    if (
      (props.userData?.clinicResponseList?.length > 0 && selectedClinicId &&
        selectedClinicId !== 0) ||
      (selectedClinicId === 0 && props.isVerified === 1)
    ) {
      return (
        <>
          {
            (props.userData?.clinicResponseList?.length > 0 && selectedClinicId &&
              selectedClinicId !== 0)
              ?
              <>
                {props?.GlobalClinic?.suscribed ?
                  <DashboardSection
                    countObject={props.countObject}
                    navigation={props.navigation}
                    t={t}
                    doctorStaff={props?.userData?.doctorStaff}
                    doctorStaffResponse={props?.userData?.doctorStaffResponse}
                    setModalVisible={setModalVisible}
                    setSubHeading={setSubHeading}
                    permissions={props.permissions}
                    chatDataLength={props?.patientsData?.patientResponseList?.length || 0}
                  />
                  :
                  <SubscriptionClinicCase
                    t={t}
                    image={Images.subscription}
                  />}
              </>
              :
              props?.userData?.suscribed ?
                <DashboardSection
                  countObject={props.countObject}
                  navigation={props.navigation}
                  t={t}
                  doctorStaff={props?.userData?.doctorStaff}
                  doctorStaffResponse={props?.userData?.doctorStaffResponse}
                  setModalVisible={setModalVisible}
                  setSubHeading={setSubHeading}
                  permissions={props.permissions}
                  chatDataLength={chatData?.length || 0}
                />
                :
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
                  onpress2={() => {
                    props?.navigation?.navigate('MatchingScreen', {
                      hideCurrentSubscription: true,
                    });
                  }}
                />
          }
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
  // useEffect(() => {
  // if (!props?.userId) return;

  // const unsubscribe = firestore()
  //   .collection('chats')
  //   .where('participants', 'array-contains', String(props?.userId))
  //   .orderBy('lastMessageTime', 'desc')
  //   .onSnapshot(
  //     snapshot => {
  //       const chatList = snapshot.docs.map(doc => {
  //         const data = doc.data();
  //         return {
  //           id: doc.id,
  //           appointmentId: data.appointmentId,
  //           doctorId: data.doctorId,
  //           patientId: data.patientId,
  //           doctorName: data.doctorName,
  //           patientName: data.patientName,
  //           lastMessage: data.lastMessage,
  //           date: formatTimestamp(data.lastMessageTime),
  //           image: Images.doctorImage,
  //         };
  //       });

  //       setChatData(chatList);
  //       setChatLoading(false);
  //     },
  //     error => {
  //       console.error('Firestore error:', error);
  //       setChatLoading(false);
  //     },
  //   );

  // return () => unsubscribe();
  // }, [props?.userId]);

  const formatTimestamp = timestamp => {
    if (!timestamp?.seconds) return '';
    const date = new Date(
      timestamp.seconds * 1000 + timestamp.nanoseconds / 1000000,
    );
    return moment(date).format('DD MMM YYYY, h:mm A');
  };
  return (
    <AppWrapper>
      <ImageBackground
        source={Images.backgroundImage}
        style={HomeStyles.background}
        resizeMode="cover">
        <View style={{ flex: 1 }}>
          <View
            style={HomeStyles.buttonHeader}
            onLayout={event => {
              const { height } = event.nativeEvent.layout;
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
                <View style={{ flexDirection: 'row' }}>
                  {/* <TouchableOpacity
                    onPress={() => {
                      if (!props?.userData?.suscribed)
                        return (setSubHeading(t('UnlockWithSubscription')), setModalVisible(true));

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
                  </TouchableOpacity> */}
                  <TouchableOpacity
                    style={HomeStyles.notificationButtonContainer}
                    onPress={() => {
                      // if (!props?.userData?.suscribed)
                      //   return (setSubHeading(t('UnlockWithSubscription')), setModalVisible(true));

                      if (props?.userData?.doctorStaff) {
                        if (
                          props.permissions?.['mynotifications']?.view === true
                        ) {
                          props.navigation.navigate('NotificationScreen');
                        } else {
                          setSubHeading(t('NoPermissionForThisTab'));
                          setModalVisible(true);
                        }
                      }

                      else if (props?.userData?.clinicResponseList?.length > 0
                        && selectedClinicId
                        && selectedClinicId !== 0
                        && props?.GlobalClinic?.suscribed) {
                        props.navigation.navigate('NotificationScreen');
                      }

                      else if (props?.userData?.clinicResponseList?.length > 0
                        && selectedClinicId
                        && selectedClinicId !== 0
                        && !props.GlobalClinic.suscribed) {
                        setSubHeading(t('UnlockWithSubscription'));
                        setModalVisible(true);
                      }

                      else if (selectedClinicId === 0
                        && props.isVerified === 1
                        && !props.userData.suscribed) {
                        setSubHeading(t('UnlockWithSubscription'));
                        setModalVisible(true);
                      }

                      else if (selectedClinicId === 0
                        && props.isVerified === 1
                        && props?.userData?.suscribed) {
                        props.navigation.navigate('NotificationScreen');
                      }


                      else {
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
            <View style={[HomeStyles.textHeader, { paddingVertical: isSubscriptionCaseVisible ? '1%' : '5%' }]}>
              <Text style={[HomeStyles.textHeaderContent, { fontSize: isSubscriptionCaseVisible ? ResponsiveFont(26) : ResponsiveFont(35) },]}>
                {t('HiGreeting')}{' '}
                {props.userData?.doctorStaff
                  ? capitalize(props?.userData?.adminResponsePayload?.userName)
                  : capitalize(props?.userData?.firstName)}
                {'!'}
                {'\n'}
                {t('HaveANiceDay')}
              </Text>
            </View>

            <View style={[HomeStyles.details, { paddingVertical: isSubscriptionCaseVisible ? '4%' : '10%' }]}>
              <View style={HomeStyles.imageArea}>
                <View style={HomeStyles.curverHolder}>
                  <Image
                    source={imageSource}
                    style={[HomeStyles.doctorImageNew, isSubscriptionCaseVisible && HomeStyles.doctorImageNewforSub]}
                    onLoadEnd={() => {
                      setImageInProgress(false);
                    }}
                    onError={() => {
                      setImageError(true);
                    }}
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
                    style={[HomeStyles.doctorName, { flexWrap: 'wrap', textAlign: 'left' }, { fontSize: isSubscriptionCaseVisible ? ResponsiveFont(22) : ResponsiveFont(25) }]}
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

            <View style={[{ flex: 1 }, HomeStyles.startFrmoBottom]}>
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
                  { id: 0, clinicName: t('Self') },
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

          <CustomAlertModal
            visible={modalVisible}
            onClose={() => setModalVisible(false)}
            heading={t('AccessDenied')}
            subheading={subHeading}
          />
        </View>
        {/* <Loader
          visible={
            props.individualRequestLoading ||
            props.updateLoading ||
            props.countLoading
          }
        /> */}
        {(props.individualRequestLoading ||
          props.updateLoading ||
          props.countLoading) && (
            <View style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: Colors.shadow,
              justifyContent: 'center',
              alignItems: 'center',
              zIndex: 999,
            }}>
              <ActivityIndicator size="large" color={Colors.white} />
            </View>
          )}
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
    individualRequestLoading: state.authReducer.individualRequestLoading,
    individualRequestStatus: state.authReducer.individualRequestStatus,
    countObject: state.HomeReducer.data,
    countLoading: state.HomeReducer.loading,
    permissions: state.authReducer.permissions,
    GlobalClinic: state.authReducer.globalClinic,
    patientsData: state.HomeReducer.patientsData,
    loading: state.HomeReducer.loading,
  };
};

const mapDispatchToProps = {
  UpdateUserInfo,
  UpdateClinicIdAction,
  SendIndividualRequest,
  GetCountsAction,
  ClearStatusOfRequestIndividual,
  GetExpertiseAction,
  GetPatientAction,
};
export default connect(mapStateToProps, mapDispatchToProps)(HomeScreen);
