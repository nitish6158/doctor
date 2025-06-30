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
import { connect } from 'react-redux';
import { useTranslation } from '../../../components/customhooks';
import { useFocusEffect } from '@react-navigation/native';
import { BankModal, Loader } from '../../../components/modal';
import {
  UpdateUserInfo,
  UpdateClinicIdAction,
  SendIndividualRequest,
  GetCountsAction,
  ClearStatusOfRequestIndividual,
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

import { useSafeAreaInsets } from 'react-native-safe-area-context';

const HomeScreen = props => {
  const t = useTranslation();
  const insets = useSafeAreaInsets();
  const statusBarHeight = Platform.OS === 'android' ? insets.top : 0;
  const [refreshing, setRefreshing] = useState(false);
  const [imageInProgress, setImageInProgress] = useState(false);

  const userProfilePicture = FILE_BASE_URL + props?.profileImageUrl;
  const [menuVisible, setMenuVisible] = useState(false);
  const selectedClinicId = props.GlobalSelectedClinicId;
  const selectedClinicName = props.GlobalSelectedClinicName || t('Self');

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
  const handleBankDetails = () => {
    setIsBankModalOpen(false);
    props.navigation.navigate('BankFormScreen');
  };
  const handleContractDetails = () => {
    //props.navigation.navigate('ContractScreen');
    props.navigation.navigate('AccountScreen');
  };

  const handleRequstSend = async () => {
    await props.SendIndividualRequest(props.userId);
  };

  const [isBankModalOpen, setIsBankModalOpen] = useState(false);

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


  const handleCloseBankModal = () => {
    setIsBankModalOpen(false);
  };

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
        ? props?.userData?.doctorStaffResponse?.id
        : 0,
    };
    await props.UpdateUserInfo(req);
  }, [props.userId, props.UpdateUserInfo, props.individualRequestStatus]);

  const getConsultationCounts = async (clinicId = props.GlobalSelectedClinicId) => {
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
      // setGlobalClinicId(props?.userData?.clinicResponseList?.[0]);
      // updateUserData();
      getConsultationCounts(props.GlobalSelectedClinicId);
    }
  }, []);
  const clearStatus = async () => {
    await props.ClearStatusOfRequestIndividual();
    // await updateUserData();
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
      (props.userData?.clinicResponseList?.length > 0 && selectedClinicId !== 0) ||
      (selectedClinicId === 0 && props.isVerified === 1)
    ) {
      return <DashboardSection countObject={props.countObject} navigation={props.navigation} t={t} />;
    }

    if (props.isVerified === 5 && selectedClinicId === 0) {
      return (
        props.userData?.clinicResponseList?.length > 0 ?
          <UnderReviewView t={t} image={Images.documents} msg={'IndividualProfileUnderReview'} />
          :
          <UnderReviewView t={t} image={Images.documents} msg={'ProfileUnderReview'} />
      );
    }

    if (selectedClinicId === 0 && props.isVerified !== 1 && !props.individual && !props.userData?.clinic) {
      return (
        <RequestAccountView
          t={t}
          handleRequstSend={handleRequstSend}
          showSent={!!props.userData?.clinic}
        />
      );
    }

    if (props.isVerified === 3 && selectedClinicId === 0) {
      return (
        <RejectedProfile
          t={t}
          userData={props.userData}
        />
      );
    }



    if (props.isVerified === 4 && props.userData?.isContractSend === 1 && selectedClinicId === 0) {
      return (
        <CompleteProfileView t={t} onPress={handleContractDetails} />
      );
    }

    if (props.isVerified === 4 && props.userData?.isContractSend === 0 && selectedClinicId === 0) {
      return (
        props?.userData?.isContractSend === 0 ?
          <PendingProfile t={t} image={Images.documents} massage={'WaitForContractUpload'} />
          :
          <CompleteProfileView t={t} onPress={handleContractDetails} />
      );
    }

    if (props.isVerified === 2 && props.userData?.isContractSend === 0 && selectedClinicId === 0) {
      return (
        <PendingProfile t={t} image={Images.documents} massage={'YourAccountHasYetToBeVerified'} />
      );
    }

    return <PendingProfile
      t={t}
      image={Images.documents}
      massage={'YourAccountHasYetToBeVerified'}
    />;

  };


  return (
    <AppWrapper>
      <ImageBackground
        source={Images.backgroundImage}
        style={HomeStyles.background}
        resizeMode="cover">
        <ScrollView
          contentContainerStyle={{ flex: 1 }}
          nestedScrollEnabled={true}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }>
          <Pressable
            onPress={() => {
              if (menuVisible) setMenuVisible(false);
              // Keyboard.dismiss();
            }}
            style={{ flex: 1, height: '100%', width: '100%' }}>
            <View style={HomeStyles.topView}>
              <View style={HomeStyles.header}>
                <View style={HomeStyles.buttonHeader}>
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
                        <TouchableOpacity
                          onPress={() => {
                            props.navigation.navigate('ChatCallHistoryScreen');
                          }}
                          style={HomeStyles.chatButtonContainer}>
                          <Image
                            source={Images.icon_chat}
                            style={HomeStyles.iconStyle}
                          />
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={HomeStyles.notificationButtonContainer}
                          onPress={() =>
                            props.navigation.navigate('NotificationScreen')
                          }>
                          <Image
                            source={Images.icon_notification}
                            style={HomeStyles.iconStyle}
                          />
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>
                </View>
                <View style={HomeStyles.textHeader}>
                  <Text style={HomeStyles.textHeaderContent}>
                    {t('HopeYoureFeelingWellToday')}
                  </Text>
                </View>
              </View>
              <View style={HomeStyles.details}>
                <View style={HomeStyles.imageArea}>
                  <View style={HomeStyles.curverHolder}>
                    <View style={HomeStyles.imageCurve}>
                      <Image
                        source={
                          props?.userData?.image && props?.userData?.image != ''
                            ?
                            { uri: userProfilePicture }
                            :
                            Images.Thumbnail
                        }
                        style={HomeStyles.doctorImageNew}
                        onLoadStart={() => setImageInProgress(true)}
                        onLoadEnd={() => setImageInProgress(false)}
                      />
                      { imageInProgress &&  <ActivityIndicator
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
                      />}
                    </View>
                  </View>

                </View>
                <View style={HomeStyles.textContainer}>
                  {props?.userData &&
                    <Text style={HomeStyles.doctorName}>
                      {
                        `${t('DoctorTitle') + " " + props?.userData?.firstName?.charAt(0).toUpperCase() +
                        props?.userData?.firstName?.slice(1).toLowerCase()
                        } ${props?.userData?.lastName?.charAt(0).toUpperCase() +
                        props?.userData?.lastName?.slice(1).toLowerCase()
                        }`
                      }
                    </Text>
                  }
                  <View style={HomeStyles.specialityContainer}>
                    <Text style={HomeStyles.speciality}>
                      {props?.userData?.specialization}
                    </Text>
                  </View>
                </View>
              </View>
            </View>

            <View style={HomeStyles.bottomView}>
              <FloatingBackgroundCard customStyles={HomeStyles.customStyles}>
                {renderBottomContent()}
              </FloatingBackgroundCard>
              <Loader
                visible={
                  props.individualRequestLoading ||
                  props.updateLoading ||
                  props.countLoading
                }
              />
              <BankModal
                isModalOpen={isBankModalOpen}
                onClose={handleCloseBankModal}
                buttonOnpress={handleBankDetails}
              />
            </View>
            {props.userData?.clinicResponseList?.length > 0 && menuVisible && (
              <View style={[HomeStyles.cardView, { top: statusBarHeight }]}>
                <FlatList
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
                  nestedScrollEnabled={true}
                />
              </View>
            )}
          </Pressable>
        </ScrollView>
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
    // isVerified: 5, //  2-4-5-3/1  6 for bank
    updateLoading: state.bankReducer.updateLoading,
    userId: state.authReducer.userId,
    individual: state.authReducer.individual,
    allClinics: state.getAllClinicReducer.data,
    profileImageUrl: state.authReducer.profileImageUrl,

    individualRequestLoading: state.authReducer.individualRequestLoading,
    individualRequestStatus: state.authReducer.individualRequestStatus,
    countObject: state.HomeReducer.data,
    countLoading: state.HomeReducer.loading,
  };
};

const mapDispatchToProps = {
  UpdateUserInfo,
  UpdateClinicIdAction,
  SendIndividualRequest,
  GetCountsAction,
  ClearStatusOfRequestIndividual,
};
export default connect(mapStateToProps, mapDispatchToProps)(HomeScreen);


// {props?.userData?.image && props?.userData?.image != '' ? (
//                   <Image
//                     source={{ uri: userProfilePicture }}
//                     style={HomeStyles.doctorImage}
//                   />
//                 ) : (
//                   <Image
//                     source={Images.Thumbnail}
//                     style={HomeStyles.doctorImage}
//                   />
//                 )}