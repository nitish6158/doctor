import React, {useState, useRef, useEffect, useCallback} from 'react';
import {useFocusEffect} from '@react-navigation/native';

import {
  Image,
  ImageBackground,
  Text,
  TouchableOpacity,
  View,
  ScrollView,
  FlatList,
  Animated,
  Modal,
  Alert,
} from 'react-native';
import {
  MyAppointmentInterface,
  renderItemInterface,
} from './MyAppointmentInterface';
import {Images} from '../../../assets';
import styles from './MyAppointmentStyle';

import {Colors, Fonts} from '../../../assets';
import {
  fontScale,
  horizontalScale,
  radiusScale,
  verticalScale,
} from '../../../utility/DimensionConstant';
import {format} from 'date-fns';
import CustomTextInput from '../../../components/CustomTextinput';
import AppButton from '../../../components/CustomButton';

import {
  useMediaSelectorAndUploader,
  useTranslation,
} from '../../../components/customhooks';
import {Cameragallery, Loader} from '../../../components/modal';
import moment from 'moment';
import {connect} from 'react-redux';
import {AppointmentData} from '../../../Redux/actions';
import {AppointmentStatusChange} from '../../../Redux/actions/AppointmentAction';
import {AddPrescription} from '../../../Redux/actions/AppointmentAction';

const SESSION_ID =
  '1_MX5hYjMyN2YyZS1hODZlLTRhMDQtYmZjZC0wYWM0MWM0MzFhZDJ-fjE3MjI5NDQ2Mjk4MDB-VDllWVdGOGRtUnZ2emlRcnhZMHhqcENWfn5-';
const TOKEN =
  'eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9.eyJhcHBsaWNhdGlvbl9pZCI6ImFiMzI3ZjJlLWE4NmUtNGEwNC1iZmNkLTBhYzQxYzQzMWFkMiIsImV4cCI6MTcyMzAzMTAzMiwicm9sZSI6InB1Ymxpc2hlciIsInNlc3Npb25faWQiOiIxX01YNWhZak15TjJZeVpTMWhPRFpsTFRSaE1EUXRZbVpqWkMwd1lXTTBNV00wTXpGaFpESi1makUzTWpJNU5EUTJNams0TURCLVZEbGxXVmRHT0dSdFVuWjJlbWxSY25oWk1IaHFjRU5XZm41LSIsInNjb3BlIjoic2Vzc2lvbi5jb25uZWN0IiwiaWF0IjoxNzIyOTQ0NjMyLCJqdGkiOiJmZDFmM2Y3ZC00NDZhLTQ4ZDItOGI0YS1hODI5NmU5ZjMwNjcifQ.sOmLd6htQW5s2EvBB59XQ55OB4gI2lAB4_StBu4t7SxIK2_YQ5v4dv6WQYrC0nTkxeQeS51QnCsKcoVjBF6n1gXgS9uFg3Im2vQf-MoNyAGHouf-XWC5cgwsw-M1z_S1Nnxt-PsbaYkbV2rj1DnqkSlZvWheUYJYldkvu0zJkP8j_9p7P3WQ1JwfLfmRrjyGJiTHaO3wCVWOxOIpj6WFEdIvdyN16aH6UMqozHfzjvUCsfeW-TwbmbCmsddVO6kVkaZ82R6Fb7jx7U6e-P3JBPULsnoZj17qRq-9piUnYHBpRB5gd68eKqJPk1TB-OV5psi3YWW1ra3pW8pa7vtb9g';

const MyAppointment: React.FC<MyAppointmentInterface> = props => {
  const t = useTranslation();
  const {handleImageUpload, isUploading} = useMediaSelectorAndUploader(
    (uploadedUrl: React.SetStateAction<null>) => {
      setUploadPicMRN(uploadedUrl);
    },
    () => setmediamodal(false),
  );
  //   const styles = FirstScreenStyle();
  const tabs = [
    {
      label: t('Upcoming'),
      status: 1,
    },
    {
      label: t('Completed'),
      status: 2,
    },
    {
      label: t('Expired'),
      status: 3,
    },
    {
      label: t('CancelledByMe'),
      status: 5,
    },
    {
      label: t('CancelledByPatient'),
      status: 4,
    },
  ];

  type AppointmentTabs = 'Upcoming' | 'Completed' | 'Cancelled';

  const [selectedTab, setSelectedTab] = useState<string>(tabs[0].label);
  const [selectedStatus, setSelectedStatus] = useState<number>(tabs[0].status);
  const [mediamodal, setmediamodal] = useState(false);
  const [itemid, setItemid] = useState('');
  const [data, setData] = useState({
    clinicId: 0,
    doctorId: 0,
    patientId: 0,
    appointmentId: '',
  });
  const [uploadPicMRN, setUploadPicMRN] = useState(null);
  const translateX = useRef(new Animated.Value(0)).current;
  const tabWidths = useRef([]);
  const tabPositions = useRef([]);
  const [isFilterModalVisible, setIsFilterModalVisible] = useState(false);
  const [isAboutDoctorModalVisible, setIsAboutDoctorModalVisible] =
    useState(false);
  const [reasion, setReasion] = useState('');
  const isButtonVisible = (bookingDate: any, slotStartFrom: any) => {
    const sessionDateTime = moment(
      `${bookingDate} ${slotStartFrom}`,
      'YYYY-MM-DD HH:mm:ss',
    );
    const currentTime = moment();
    const sixHoursBeforeSession = sessionDateTime.subtract(6, 'hours');
    return currentTime.isBefore(sixHoursBeforeSession);
  };
  const shouldShowButton = (bookingDate: any, bookingTime: any) => {
    // Combine booking date and time into a single string
    const bookingDateTimeString = `${bookingDate}T${bookingTime}`;

    // Create a Date object for the booking date and time
    const bookingDateTime = new Date(bookingDateTimeString);

    // Subtract 15 minutes from the booking date and time
    const timeBeforeBooking = new Date(bookingDateTime.getTime() - 15 * 60000);

    // Get the current date and time
    const now = new Date();

    // Compare the current date and time with the time 15 minutes before the booking time
    return now >= timeBeforeBooking;
  };
  const shouldDisableButton = (bookingDate: any, bookingTime: any) => {
    // Combine booking date and time into a single string
    const bookingDateTimeString = `${bookingDate}T${bookingTime}`;

    // Create a Date object for the booking date and time
    const bookingDateTime = new Date(bookingDateTimeString);

    // Subtract 15 minutes from the booking date and time
    const timeBeforeBooking = new Date(bookingDateTime.getTime() + 15 * 60000);

    // Get the current date and time
    const now = new Date();

    // Compare the current date and time with the time 15 minutes before the booking time
    return now >= timeBeforeBooking;
  };
  const renderAppointment = ({item}: renderItemInterface) => {
    const {bookingDate, slotStartFrom} = item;
    const bookingDateTime = bookingDate?.split('T')[0];
    const rescheduledButtonVisible = isButtonVisible(
      bookingDateTime,
      slotStartFrom,
    );
    const joinButtonVisible = shouldShowButton(bookingDateTime, slotStartFrom);
    const joinButtonDisable = shouldDisableButton(
      bookingDateTime,
      slotStartFrom,
    );
    const timeRange = item?.appointmentTime; // assuming "01:00-01:15"
    // const [startTime, endTime] = timeRange.split('-');
    return (
      <View style={styles.card}>
        <View style={styles.topView}>
          <View>
            <Image source={Images.doctor2} style={styles.image} />
          </View>
          <View style={styles.infoContainer}>
            <View style={[styles.flexdrctnRow, styles.nameView]}>
              <Text style={styles.doctor}>
                {item.patientResponse?.fullName}
              </Text>
            </View>

            <Text style={styles.msgTxt}>ID{item.id}</Text>
            {item.appointmentType == 'Online' && (
              <View style={styles.upcoming}>
                <Text style={styles.upcomingTxt}>{item.appointmentMode}</Text>
              </View>
            )}
            <View style={styles.flexdrctnRow}>
              <Text style={styles.time}>
                {format(Date.now(), 'yyyy-MM-dd') == item.appointmentDate
                  ? 'Today'
                  : item.appointmentDate}{' '}
              </Text>
              <Text style={styles.time}> {item.appointmentTime}</Text>
            </View>
            {item.appointmentType == 'Ofline' && (
              <View style={styles.flexdrctnRow}>
                <Image
                  source={Images.Address}
                  resizeMode="contain"
                  style={styles.adress}
                />
                <Text style={[styles.doctor, {fontSize: fontScale(14)}]}>
                  {item.doctorResponse?.address}
                </Text>
              </View>
            )}
          </View>
        </View>
        <View style={styles.midLine} />
        {selectedStatus == 1 && (
          <>
            {item.status == '1' ? (
              <View style={styles.bottomView}>
                {item.appointmentType == 'Online' ? (
                  <>
                    <TouchableOpacity
                      onPress={() => setIsFilterModalVisible(true)}
                      style={styles.cancelButton}>
                      <Text style={styles.cancelText}>{t('Cancel')}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => {
                        AppointmentStatus(item.id,2);
                      }}
                      style={styles.rescheduleButton}>
                      <Text style={styles.rescheduleText}>{t('Join')}</Text>
                    </TouchableOpacity>
                  </>
                ) : (
                  <>
                    <TouchableOpacity
                      onPress={() =>{ setIsFilterModalVisible(true),setItemid(item.id)}}
                      style={styles.cancelButton}>
                      <Text style={styles.cancelText}>{t('Cancel')}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => {
                        props.navigation.navigate('AppointmentDetail', {
                          item: item,
                        });
                      }}
                      style={styles.rescheduleButton}>
                      <Text style={styles.rescheduleText}>
                        {t('StartConsultation')}
                      </Text>
                    </TouchableOpacity>
                  </>
                )}
              </View>
            ) : (
              <View style={styles.bottomView}>
                <TouchableOpacity
                  onPress={() => setIsFilterModalVisible(true)}
                  style={styles.cancelButton}>
                  <Text style={styles.cancelText}>{t('Cancel')}</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => {
                    props.navigation.navigate('AppointmentDetail', {
                      item: item,
                    });
                  }}
                  style={styles.rescheduleButton}>
                  <Text style={styles.rescheduleText}>
                    {t('StartConsultation')}
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </>
        )}
        {selectedStatus == 2 && (
          <>
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                width: '100%',
              }}>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingHorizontal: 10,
                  borderWidth: 0.5,
                  borderColor: Colors.borderColor,
                  height: verticalScale(50),
                  borderRadius: radiusScale(10),
                }}>
                <View style={{alignItems: 'center'}}>
                  <Text
                    style={{
                      fontFamily: Fonts.Regular,
                      fontSize: fontScale(8),
                      color: Colors.black,
                    }}>
                    {t('StartTime')}
                  </Text>
                  <Text
                    style={{
                      fontFamily: Fonts.Regular,
                      fontSize: fontScale(12),
                      color: Colors.black,
                    }}>
                    {item.joiningTime}
                  </Text>
                </View>
                <Image
                  source={Images.blueArrowhorizontol}
                  resizeMode="contain"
                  style={{
                    width: horizontalScale(25),
                    height: verticalScale(25),
                    marginHorizontal: horizontalScale(10),
                  }}
                />
                <View style={{alignItems: 'center'}}>
                  <Text
                    style={{
                      fontFamily: Fonts.Regular,
                      fontSize: fontScale(8),
                      color: Colors.black,
                    }}>
                    {t('EndTime')}
                  </Text>
                  <Text
                    style={{
                      fontFamily: Fonts.Regular,
                      fontSize: fontScale(12),
                      color: Colors.black,
                    }}>
                    {item.endingTime}
                  </Text>
                </View>
              </View>
              <TouchableOpacity
                onPress={() => {
                  setmediamodal(true),
                    setData({
                      clinicId: item.clinicResponse?.id,
                      doctorId: item?.doctorResponse?.id,
                      patientId: item?.patientResponse?.id,
                      appointmentId: item.id,
                    });
                }}
                style={{
                  backgroundColor: Colors.font_blue,
                  paddingHorizontal: 10,
                  height: verticalScale(50),
                  borderRadius: radiusScale(10),
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '45%',
                }}>
                <Text
                  style={{
                    color: Colors.white,
                    fontFamily: Fonts.Medium,
                    fontSize: fontScale(12),
                  }}>
                  {t('AddPrescription')}
                </Text>
              </TouchableOpacity>
            </View>
          </>
        )}
        {selectedStatus == 5 && (
          <>
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                width: '100%',
              }}>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingHorizontal: 10,
                  borderWidth: 0.5,
                  borderColor: Colors.borderColor,
                  height: verticalScale(50),
                  borderRadius: radiusScale(10),
                }}>
                <View style={{alignItems: 'center'}}>
                  <Text
                    style={{
                      fontFamily: Fonts.Regular,
                      fontSize: fontScale(8),
                      color: Colors.black,
                    }}>
                    {t('StartTime')}
                  </Text>
                  <Text
                    style={{
                      fontFamily: Fonts.Regular,
                      fontSize: fontScale(12),
                      color: Colors.black,
                    }}>
                    {item.joiningTime}
                  </Text>
                </View>
                <Image
                  source={Images.blueArrowhorizontol}
                  resizeMode="contain"
                  style={{
                    width: horizontalScale(25),
                    height: verticalScale(25),
                    marginHorizontal: horizontalScale(10),
                  }}
                />
                <View style={{alignItems: 'center'}}>
                  <Text
                    style={{
                      fontFamily: Fonts.Regular,
                      fontSize: fontScale(8),
                      color: Colors.black,
                    }}>
                    {t('EndTime')}
                  </Text>
                  <Text
                    style={{
                      fontFamily: Fonts.Regular,
                      fontSize: fontScale(12),
                      color: Colors.black,
                    }}>
                    {item.endingTime}
                  </Text>
                </View>
              </View>
              <TouchableOpacity
                onPress={() => {
                  setmediamodal(true),
                    setData({
                      clinicId: item.clinicResponse?.id,
                      doctorId: item?.doctorResponse?.id,
                      patientId: item?.patientResponse?.id,
                      appointmentId: item.id,
                    });
                }}
                style={{
                  backgroundColor: Colors.font_blue,
                  paddingHorizontal: 10,
                  height: verticalScale(50),
                  borderRadius: radiusScale(10),
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '45%',
                }}>
                <Text
                  style={{
                    color: Colors.white,
                    fontFamily: Fonts.Medium,
                    fontSize: fontScale(12),
                  }}>
                  {t('AddPrescription')}
                </Text>
              </TouchableOpacity>
            </View>
          </>
        )}
      </View>
    );
  };
  useFocusEffect(
    useCallback(() => {
      getAllAppointment();
    }, [selectedStatus]),
  );
  useEffect(() => {
    getAllAppointment();
  }, [selectedStatus]);
  const getAllAppointment = () => {
    const data = {
      pageIndex: 0,
      pageSize: 100,
      searchText: '',
      direction: '',
      filterByFieldName: '',
      status: selectedStatus,
      doctorId: props.userId,
      patientId: 0,
      clinicId: 0,
      type: '',
    };

    props.AppointmentData(data);
  };
  const AppointmentStatus = (id: string,status:any) => {
      if (status == 5 && reasion == '') {
          Alert.alert('Please enter reason for cancellation');
          return false
        }
        setIsFilterModalVisible(false)
    const data = {
      id: id,
      status: status,
      reason: reasion? reasion : '',
    };

    props.AppointmentStatusChange(data);
    setReasion('');
  };
  
  useEffect(() => {
    getAllAppointment();
  }, [props.appointmentStatusData]);
  const handleUploadPicture = async (value: boolean | undefined) => {
    setmediamodal(true);
    handleImageUpload(value);
  };
  useEffect(() => {
    if (uploadPicMRN) {
      Prescription();
    }
  }, [uploadPicMRN]);
  const Prescription = () => {
    if (uploadPicMRN) {
      const requiredata = {
        id: 0,
        clinicId: data.clinicId,
        doctorId: data.doctorId,
        patientId: data.patientId,
        appointmentId: data.appointmentId,
        patientPrescription: '',
        doctorPrescription: uploadPicMRN,
      };
      props.AddPrescription(requiredata);
    }
  };
  return (
    <ImageBackground source={Images.backgroundImage} style={styles.bg}>
      <View style={styles.mainContainer}>
        <View
          style={[styles.header, {justifyContent: 'center', width: '100%'}]}>
          <Text style={styles.headerTxt}>{t('MyAppointments')}</Text>
        </View>
        <ScrollView
          showsVerticalScrollIndicator={false}
          style={styles.subContainer}>
          <View style={styles.tabsContainer}>
            {tabs.map((tab, index) => (
              <TouchableOpacity
                key={tab.label}
                style={
                  selectedTab === tab.label
                    ? styles.slectedTab
                    : styles.unslectedTab
                }
                onPress={() => {
                  setSelectedTab(tab.label);
                  setSelectedStatus(tab.status); // new: store status
                }}>
                <Text
                  style={[
                    styles.tabs,
                    selectedTab === tab.label && styles.activeTab,
                  ]}>
                  {tab.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <FlatList<any>
            data={props.appointmentListData || []}
            keyExtractor={item => item.id}
            renderItem={renderAppointment}
            nestedScrollEnabled={true}
            showsVerticalScrollIndicator={false}
            style={{marginBottom: verticalScale(80)}}
          />
        </ScrollView>
      </View>
      <Modal
        visible={isFilterModalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() =>{ setIsFilterModalVisible(false),setReasion('');}}>
        <View style={styles.modalContainer}>
          <TouchableOpacity onPress={() =>{ setIsFilterModalVisible(false),setReasion('');}}>
            <Image
              resizeMode="contain"
              source={Images.crossIcon}
              style={styles.cross}
            />
          </TouchableOpacity>
          <View style={styles.modalContent}>
            <Image
              resizeMode="contain"
              source={Images.cancelImage}
              style={styles.cancelImage}
            />

            <Text
              style={{
                fontSize: fontScale(29),
                color: Colors.black,
                fontFamily: Fonts.Bold,
              }}>
              {t('CancelAppointments')}
            </Text>
            <Text
              style={{
                fontSize: fontScale(16),
                color: Colors.black,
                fontFamily: Fonts.Medium,
                marginTop: verticalScale(10),
              }}>
              {t('PleaseEnterValidReasonForCancellation')}
            </Text>
            <Text
              style={{
                fontSize: fontScale(14),
                color: Colors.black,
                fontFamily: Fonts.Medium,
                alignSelf: 'flex-start',
                marginTop: verticalScale(30),
                marginBottom: verticalScale(10),
              }}>
              {t('ReasonForCancellation')}
            </Text>
            <CustomTextInput
              placeholder={t('EnterReason')}
              keyboardType="email-address"
              onChangeText={(text: React.SetStateAction<string>) =>
                setReasion(text)
              }
              eyeicon={false}
              countrycode={undefined}
              countrycodeicon={undefined}
            />
            <AppButton
              style={{marginTop: verticalScale(70)}}
              title={t('CancelAppointments')}
              onPress={() => AppointmentStatus(itemid,5)}
            />
          </View>
        </View>
      </Modal>
      <Modal
        visible={isAboutDoctorModalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setIsAboutDoctorModalVisible(false)}>
        <View style={styles.modalContainer}>
          <TouchableOpacity onPress={() => setIsAboutDoctorModalVisible(false)}>
            <Image
              resizeMode="contain"
              source={Images.crossIcon}
              style={styles.cross}
            />
          </TouchableOpacity>
          <View style={styles.modalContent}>
            <Image
              resizeMode="contain"
              source={Images.doctorrating}
              style={styles.cancelImage}
            />

            <Text
              style={{
                fontSize: fontScale(29),
                color: Colors.black,
                fontFamily: Fonts.Bold,
              }}>
              {t('CancelAppointments')}
            </Text>
            <Text
              style={{
                fontSize: fontScale(16),
                color: Colors.black,
                fontFamily: Fonts.Medium,
                marginTop: verticalScale(10),
              }}>
              {t('CancelAppointments')}
            </Text>
            {/* <Text
              style={{
                fontSize: fontScale(14),
                color: Colors.fontColor,
                fontFamily: Fonts.Medium,
                alignSelf: 'flex-start',
                marginTop: verticalScale(30),
                marginBottom: verticalScale(10),
              }}>
              {LanguageSelected.reasonForCancellation[languageKey]}
            </Text>
            <CustomTextInput
              placeholder={LanguageSelected.enterReason[languageKey]}
              keyboardType="email-address"
              onChangeText={text => setReasion(text)}
              eyeicon={false}
            /> */}
            <AppButton
              style={{marginTop: verticalScale(70)}}
              title={t('CancelAppointments')}
              onPress={() => ''}
            />
          </View>
        </View>
      </Modal>
      <Cameragallery
        mediamodal={mediamodal}
        Camerapopen={() => {
          handleUploadPicture(true);
        }}
        Galleryopen={() => {
          handleUploadPicture(false);
        }}
        Canclemedia={() => {
          setmediamodal(false);
        }}
      />
      <Loader visible={props.loading} />
      <Loader visible={isUploading} />
    </ImageBackground>
  );
};

const mapStateToProps = (state: {
  appointmentReducer: any;
  authReducer: {userId: any};
}) => {
  return {
    userId: state.authReducer?.userId,
    appointmentListData: state.appointmentReducer?.appointmentListData,
    appointmentStatusData: state.appointmentReducer?.appointmentStatusData,
    loading: state.appointmentReducer?.loading,
  };
};

const mapDispatchToProps = {
  AppointmentData,
  AppointmentStatusChange,
  AddPrescription,
};
export default connect(mapStateToProps, mapDispatchToProps)(MyAppointment);
