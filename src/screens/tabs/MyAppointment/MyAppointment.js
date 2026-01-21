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
  RefreshControl,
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
import { useLanguage } from '../../../context/LanguageContext';
import {
  useMediaSelectorAndUploader,
  useTranslation,
} from '../../../components/customhooks';
import {Cameragallery, Loader} from '../../../components/modal';
import moment from 'moment';
import {connect, useSelector, useDispatch} from 'react-redux';
import {AppointmentData} from '../../../Redux/actions';
import {
  AppointmentStatusChange,
  CancelAppointmentFromDoctor,
  ClearAppointmentReducer,
  JoinSubmit,
  PatientStatusChangeAction,
} from '../../../Redux/actions/AppointmentAction';
import {AddPrescription} from '../../../Redux/actions/AppointmentAction';
import {APPOINTMENT, FILE_BASE_URL} from '../../../Redux/config';
import HorizontalCalendar from '../../../components/input/HorizontalCalendar';
import {WindowWidth as wp} from '../../../assets';
import {RenderListAppointment} from './RenderListAppointment';

const SESSION_ID =
  '1_MX5hYjMyN2YyZS1hODZlLTRhMDQtYmZjZC0wYWM0MWM0MzFhZDJ-fjE3MjI5NDQ2Mjk4MDB-VDllWVdGOGRtUnZ2emlRcnhZMHhqcENWfn5-';
const TOKEN =
  'eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9.eyJhcHBsaWNhdGlvbl9pZCI6ImFiMzI3ZjJlLWE4NmUtNGEwNC1iZmNkLTBhYzQxYzQzMWFkMiIsImV4cCI6MTcyMzAzMTAzMiwicm9sZSI6InB1Ymxpc2hlciIsInNlc3Npb25faWQiOiIxX01YNWhZak15TjJZeVpTMWhPRFpsTFRSaE1EUXRZbVpqWkMwd1lXTTBNV00wTXpGaFpESi1makUzTWpJNU5EUTJNams0TURCLVZEbGxXVmRHT0dSdFVuWjJlbWxSY25oWk1IaHFjRU5XZm41LSIsInNjb3BlIjoic2Vzc2lvbi5jb25uZWN0IiwiaWF0IjoxNzIyOTQ0NjMyLCJqdGkiOiJmZDFmM2Y3ZC00NDZhLTQ4ZDItOGI0YS1hODI5NmU5ZjMwNjcifQ.sOmLd6htQW5s2EvBB59XQ55OB4gI2lAB4_StBu4t7SxIK2_YQ5v4dv6WQYrC0nTkxeQeS51QnCsKcoVjBF6n1gXgS9uFg3Im2vQf-MoNyAGHouf-XWC5cgwsw-M1z_S1Nnxt-PsbaYkbV2rj1DnqkSlZvWheUYJYldkvu0zJkP8j_9p7P3WQ1JwfLfmRrjyGJiTHaO3wCVWOxOIpj6WFEdIvdyN16aH6UMqozHfzjvUCsfeW-TwbmbCmsddVO6kVkaZ82R6Fb7jx7U6e-P3JBPULsnoZj17qRq-9piUnYHBpRB5gd68eKqJPk1TB-OV5psi3YWW1ra3pW8pa7vtb9g';

const MyAppointment = props => {
  const dispatch = useDispatch();
    const { appLanguage } = useLanguage();

  const selectedClinicId = useSelector(state => state.authReducer.glocalClinic);
  var appId = '391d4ba5-97f1-4426-b14f-472a943182c7';
  const t = useTranslation();
  const {handleImageUpload, isUploading} = useMediaSelectorAndUploader(
    uploadedUrl => {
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

  // type AppointmentTabs = 'Upcoming' | 'Completed' | 'Cancelled';

  const [selectedTab, setSelectedTab] = useState(tabs[0].label);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState(tabs[0].status);
  const [mediamodal, setmediamodal] = useState(false);
  const [appointmentdata, setAppointmentdata] = useState(null);

  const [itemid, setItemid] = useState(null);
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
  const [imageError, setImageError] = useState(false);
  const [isAboutDoctorModalVisible, setIsAboutDoctorModalVisible] =
    useState(false);
  const [reasion, setReasion] = useState('');
  const [selectedDate, setSelectedDate] = useState(
    moment().format('YYYY-MM-DD'),
  );

  const isButtonVisible = (bookingDate, slotStartFrom) => {
    const sessionDateTime = moment(
      `${bookingDate} ${slotStartFrom}`,
      'YYYY-MM-DD HH:mm:ss',
    );
    const sixHoursBeforeSession = moment(sessionDateTime).subtract(6, 'hours');
    const currentTime = moment();

    return currentTime.isBefore(sixHoursBeforeSession);
  };

  const handlePatientStatusChange = (item, status) => {
    const data = {
      bookingId: item?.id,
      status: status,
    };
    props.PatientStatusChangeAction(data);
  };

  const shouldShowButton = (bookingDate, bookingTime) => {
    // Combine booking date and time into a single moment object
    const bookingDateTime = moment(
      `${bookingDate} ${bookingTime}`,
      'YYYY-MM-DD HH:mm:ss',
    );

    // Subtract 15 minutes from the booking datetime
    const timeBeforeBooking = moment(bookingDateTime).subtract(15, 'minutes');

    // Get the current moment
    const now = moment();

    // Return true if current time is after or equal to 15 minutes before booking time
    return now.isSameOrAfter(timeBeforeBooking);
  };
  const shouldDisableButton = (bookingDate, bookingTime) => {
    // Combine booking date and time into a single Date object
    const bookingDateTime = new Date(`${bookingDate}T${bookingTime}`);

    // Add 15 minutes to the appointment time
    const fifteenMinutesAfterBooking = new Date(
      bookingDateTime.getTime() + 15 * 60000,
    );

    // Get the current time
    const now = new Date();

    // Disable button if current time is AFTER 15 minutes past booking time
    return now > fifteenMinutesAfterBooking;
  };
  const handleJoinPress = (appointmentDate, appointmentTime) => {
    // Combine date and time into one moment object
    const bookingDateTime = moment(
      `${appointmentDate} ${appointmentTime}`,
      'YYYY-MM-DD HH:mm:ss',
    );
    const now = moment();

    // Check if current time is after or equal to appointment start time
    if (now.isSameOrAfter(bookingDateTime)) {
      // Time is valid → call your function or navigate
      const session = {
        sessionIdTokBox: SESSION_ID,
        tokBoxTokenPublisher: TOKEN,
        sessionRemainingTime: null,
      };
      props.navigation.navigate('VideoCall', {session, completeAppointment});
    } else {
      // Too early → show alert
      Alert.alert(
        'Too Early',
        `Session will start at ${bookingDateTime.format('hh:mm A')}`,
      );
    }
  };
  const renderAppointment = ({item}) => {
    const {bookingDate, slotStartFrom} = item;
    const bookingDateTime = bookingDate?.split('T')[0];
    const hasAppointmentData =
      item?.appointmentDate && item?.appointmentStartingTime;

    const rescheduledButtonVisible = hasAppointmentData
      ? isButtonVisible(item.appointmentDate, item.appointmentStartingTime)
      : false;

    const joinButtonVisible = hasAppointmentData
      ? shouldShowButton(item.appointmentDate, item.appointmentStartingTime)
      : false;

    const joinButtonDisable = hasAppointmentData
      ? shouldDisableButton(item.appointmentDate, item.appointmentStartingTime)
      : false;
    const timeRange = item?.appointmentTime; // assuming "01:00-01:15"
    // const [StartTime, endTime] = timeRange.split('-');

    const completeAppointment = () => {
      const share = item?.fees ? item.fees / 2 : 0;
      const data = {
        bookingId: item.id,
        status: 2,
        reason: '',
        doctorId: item?.doctorResponse?.id,
        clinicId: props.GlobalSelectedClinicId,
        doctorShare: item?.clinicResponse == null ? share : 0,
        clinicShare: item?.clinicResponse != null ? share : 0,
        adminShare: share,
      };
      props.AppointmentStatusChange(data);
    };

    return (
      <View style={styles.card}>
        <TouchableOpacity
          onPress={() => {
            selectedStatus == 1 && joinButtonDisable !== true
              ? props.navigation.navigate('AppointmentDetail', {
                  item: item,
                })
              : '';
          }}
          activeOpacity={selectedStatus === 1 ? 0.5 : 1}
          style={[styles.topView]}>
          <Image
            source={
              item?.patientResponse?.image && item?.patientResponse?.image != ''
                ? {uri: FILE_BASE_URL + item?.patientResponse?.image}
                : item?.patientResponse?.gender?.toLowerCase() === 'male'
                ? Images.patientMale
                : Images.patientFeMale
            }
            onError={() => setImageError(true)}
            style={styles.image}
          />
          <View style={styles.infoContainer}>
            <Text style={styles.doctor}>{item.patientResponse?.fullName}</Text>
            <Text style={styles.msgTxt}>ID{item.id}</Text>

            <View style={styles.upcoming}>
              <Text style={styles.upcomingTxt}>{item.appointmentMode}</Text>
            </View>

            <Text style={styles.time}>
              {format(Date.now(), 'yyyy-MM-dd') === item.appointmentDate
                ? 'Today'
                : item.appointmentDate}{' '}
              {' | '}{' '}
              {moment(item?.appointmentStartingTime, 'HH:mm:ss').format(
                'h:mm A',
              )}{' '}
              {item.appointmentTime}
            </Text>

            {item.appointmentType == 'Offline' && (
              <View style={styles.flexdrctnRow}>
                <Image
                  source={Images.Address}
                  resizeMode="contain"
                  style={styles.adress}
                />
                <Text style={styles.locationName}>
                  {item.doctorResponse?.address}
                </Text>
              </View>
            )}
          </View>
        </TouchableOpacity>
        {/* <View style={styles.midLine} /> */}

        {selectedStatus == 1 && (
          <>
            <View
              style={{
                flexDirection: 'row',
                flexWrap: 'wrap',
                width: '100%',
                justifyContent: 'space-between',
              }}>
              {[
                {label: 'Arrived', status: 1},
                {label: 'Waiting', status: 4},
                {label: 'In Consultation', status: 3},
                {label: 'Left', status: 2},
              ].map(btn => (
                <TouchableOpacity
                  key={btn.status}
                  style={{
                    backgroundColor:
                      item?.patientStatus === btn.status
                        ? Colors.font_blue
                        : Colors.light_gray,
                    // paddingVertical: 8,
                    // paddingHorizontal: 7.1,
                    borderRadius: 8,
                    flex: 1,
                    // marginHorizontal: 5,
                    // marginRight:5
                    marginVertical: 5,
                  }}
                  onPress={() => handlePatientStatusChange(item, btn.status)}>
                  <Text
                    style={{
                      color:
                        item?.patientStatus === btn.status
                          ? Colors.white
                          : Colors.light_black2,
                    }}>
                    {btn.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {joinButtonVisible ? (
              <>
                {item.doctorJoin === false ? (
                  <>
                    {joinButtonDisable ? (
                      <View style={styles.join}>
                        <Text style={styles.rescheduleText}>
                          {t('timeOut')}
                        </Text>
                      </View>
                    ) : (
                      <>
                        {item.appointmentType == 'Offline' ? (
                          <TouchableOpacity
                            onPress={() => {
                              //  handleJoinPress(item.appointmentDate, item.appointmentStartingTime)
                              props.navigation.navigate('AppointmentDetail', {
                                item: item,
                              });
                            }}
                            style={styles.join}>
                            <Text style={styles.rescheduleText}>
                              {t('StartConsultation')}
                            </Text>
                          </TouchableOpacity>
                        ) : (
                          <TouchableOpacity
                            onPress={() => {
                              //  handleJoinPress(item.appointmentDate, item.appointmentStartingTime)
                              // AppointmentStatus(item.id, 2);
                              JoinPatient(item);
                            }}
                            style={styles.join}>
                            <Text style={styles.rescheduleText}>
                              {t('join')}
                            </Text>
                          </TouchableOpacity>
                        )}
                      </>
                    )}
                  </>
                ) : (
                  <>
                    {joinButtonDisable ? (
                      <TouchableOpacity
                        onPress={() => {
                          AppointmentStatus(item, 2);
                        }}
                        style={styles.join}>
                        <Text style={styles.rescheduleText}>
                          {t('Complete')}
                        </Text>
                      </TouchableOpacity>
                    ) : (
                      <TouchableOpacity
                        onPress={() => {
                          const session = {
                            sessionIdTokBox: item?.sessionId,
                            tokBoxTokenPublisher: item?.doctorToken,
                            sessionRemainingTime: null,
                            apiKey: appId,
                          };
                          if (item?.appointmentMode == 'Chat') {
                            props.navigation.navigate('ChatHistory', {
                              appointmentId: item?.id,
                              currentUserId: item?.doctorResponse?.id,
                              image: item?.doctorResponse?.image,
                              currentUserName: item?.doctorResponse?.firstName,
                              otherUserId: item?.patientResponse?.id,
                              otherUserName: item?.patientResponse?.fullName,
                            });
                            // props.navigation.navigate('ChatHistory', {
                            //   appointmentId: chat.appointmentId,
                            //   currentUserId: props?.userId,
                            //   image: chat.image,
                            //   currentUserName: chat.doctorName,
                            //   otherUserId: chat.patientId,
                            //   otherUserName: chat.patientName,
                            // });
                            return;
                          } else if (item?.appointmentMode == 'Video') {
                            props.navigation.navigate('VideoCall', {
                              session,
                              completeAppointment,
                            });
                          } else {
                            props.navigation.navigate('VoiceCall', {
                              session,
                              completeAppointment,
                            });
                          }
                        }}
                        style={styles.join}>
                        <Text style={styles.rescheduleText}>{t('rejoin')}</Text>
                      </TouchableOpacity>
                    )}
                  </>
                )}
              </>
            ) : (
              <>
                <View style={styles.bottomView}>
                  <TouchableOpacity
                    onPress={() => {
                      setIsFilterModalVisible(true), setItemid(item);
                    }}
                    style={[
                      styles.cancelButton,
                      {
                        width: '47%',
                      },
                    ]}>
                    <Text style={styles.cancelText}>{t('Cancel')}</Text>
                  </TouchableOpacity>
                  {/* {rescheduledButtonVisible && (
                    <TouchableOpacity style={styles.rescheduleButton}>
                      <Text style={styles.rescheduleText}>
                        {t('reschedule')}
                      </Text>
                    </TouchableOpacity>
                  )} */}
                  <TouchableOpacity
                    onPress={() => {
                      Alert.alert(t('AbleToJoinBefore15Min'));
                    }}
                    style={[
                      styles.cancelButton,
                      {
                        width: '47%',
                        backgroundColor: Colors.light_gray4,
                      },
                    ]}>
                    <Text style={[styles.cancelText, {color: Colors.white}]}>
                      {t('Join')}
                    </Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </>
        )}
        {selectedStatus == 2 && (
          <>
            {item?.doctorJoin === true &&
            item?.patientJoin === false &&
            item.appointmentMode !== 'Offline' ? (
              <>
                <Text style={styles.reasion}>{item?.reason}</Text>
              </>
            ) : (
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
                        {moment(item?.joiningTime, 'HH:mm').format('h:mm A')}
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
                        {moment(item?.endingTime, 'HH:mm').format('h:mm A')}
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
                      backgroundColor:
                        item?.doctorPrescription &&
                        item?.doctorPrescription != '' &&
                        item?.doctorPrescription?.toLowerCase() != 'string'
                          ? Colors.light_blue2
                          : Colors.font_blue,
                      paddingHorizontal: 10,
                      height: verticalScale(50),
                      borderRadius: radiusScale(10),
                      alignItems: 'center',
                      justifyContent: 'center',
                      // width: '45%',
                    }}
                    disabled={
                      item?.doctorPrescription &&
                      item?.doctorPrescription != '' &&
                      item?.doctorPrescription?.toLowerCase() != 'string'
                    }>
                    <Text
                      style={{
                        color:
                          item?.doctorPrescription &&
                          item?.doctorPrescription != '' &&
                          item?.doctorPrescription?.toLowerCase() != 'string'
                            ? Colors.black
                            : Colors.white,
                        fontFamily: Fonts.Medium,
                        fontSize: fontScale(12),
                      }}>
                      {item?.doctorPrescription &&
                      item?.doctorPrescription != '' &&
                      item?.doctorPrescription?.toLowerCase() != 'string'
                        ? t('PrescriptionUploaded')
                        : t('AddPrescription')}
                    </Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </>
        )}
        {selectedStatus === 3 && (
          <>
            {item?.doctorJoin === false && item?.patientJoin === true ? (
              <>
                <Text style={styles.reasion}>{item?.reason}</Text>
              </>
            ) : (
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
                      color: '#292D32',
                    }}>
                    {t('StartTime')}
                  </Text>
                  <Text
                    style={{
                      fontFamily: Fonts.Regular,
                      fontSize: fontScale(12),
                      color: '#292D32',
                    }}>
                    {moment(item?.appointmentStartingTime, 'HH:mm:ss').format(
                      'h:mm A',
                    )}
                  </Text>
                </View>
                {/* <Image
                  source={IMAGES.blueArrowhorizontol}
                  resizeMode="contain"
                  style={{
                    width: horizontalScale(25),
                    height: verticalScale(25),
                    marginHorizontal: horizontalScale(10),
                  }}
                /> */}
                <View
                  style={{
                    height: verticalScale(3),
                    backgroundColor: '#E74424',
                    width: '65%',
                  }}
                />
                <View style={{alignItems: 'center'}}>
                  <Text
                    style={{
                      fontFamily: Fonts.Regular,
                      fontSize: fontScale(8),
                      color: '#E74424',
                    }}>
                    {t('ExpirationTime')}
                  </Text>
                  <Text
                    style={{
                      fontFamily: Fonts.Regular,
                      fontSize: fontScale(12),
                      color: '#E74424',
                    }}>
                    {moment(item?.appointmentStartingTime, 'HH:mm:ss').format(
                      'h:mm A',
                    )}
                  </Text>
                </View>
              </View>
            )}
          </>
        )}
        {(selectedStatus === 4 || selectedStatus === 5) && (
          <>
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
                    color: '#292D32',
                  }}>
                  {t('StartTime')}
                </Text>
                <Text
                  style={{
                    fontFamily: Fonts.Regular,
                    fontSize: fontScale(12),
                    color: '#292D32',
                  }}>
                  {moment(item?.appointmentStartingTime, 'HH:mm:ss').format(
                    'h:mm A',
                  )}
                </Text>
              </View>
              {/* <Image
                  source={IMAGES.blueArrowhorizontol}
                  resizeMode="contain"
                  style={{
                    width: horizontalScale(25),
                    height: verticalScale(25),
                    marginHorizontal: horizontalScale(10),
                  }}
                /> */}
              <View
                style={{
                  height: verticalScale(3),
                  backgroundColor: '#E74424',
                  width: '65%',
                }}
              />
              <View style={{alignItems: 'center'}}>
                <Text
                  style={{
                    fontFamily: Fonts.Regular,
                    fontSize: fontScale(8),
                    color: '#E74424',
                  }}>
                  {t('cancelledDate')}
                </Text>
                <Text
                  style={{
                    fontFamily: Fonts.Regular,
                    fontSize: fontScale(12),
                    color: '#E74424',
                  }}>
                  {moment(item?.updatedDate).format('DD-MM-YYYY')}
                </Text>
              </View>
            </View>

            <View>
              <Text
                style={{
                  fontFamily: Fonts.Medium,
                  fontSize: fontScale(12),
                  color: '#555B6C',
                  marginTop: verticalScale(10),
                }}>
                {t('CancellationReason')}
              </Text>
              <View style={styles.cancellationContainer}>
                <Text style={styles.cancellationText} numberOfLines={3}>
                  {item?.reason}
                </Text>
              </View>
            </View>
          </>
        )}
      </View>
    );
  };
  useFocusEffect(
    useCallback(() => {
      getAllAppointment(selectedClinicId);
    }, [
      selectedClinicId,
      selectedStatus,
      props.appointmentStatusData,
      props.responseCodeForPrescription,
      props.cancelAppointmentResponse,
      props?.patientStatusChangeResponseCode,
    ]),
  );
  // useEffect(() => {
  //     getAllAppointment();
  // }, [
  //   props.GlobalSelectedClinicId,
  //   selectedStatus,
  //   props.appointmentStatusData,
  //   props.responseCodeForPrescription,
  //   props.cancelAppointmentResponse,
  //   props?.patientStatusChangeResponseCode,
  // ]);

  const getAllAppointment = (clinicId = 0) => {
    const data = {
      pageIndex: 0,
      pageSize: 100,
      searchText: '',
      direction: 'desc',
      filterByFieldName: 'id',
      status: selectedStatus,
      doctorId: props.userId,
      patientId: 0,
      clinicId: clinicId,
      type: '',
      languageType: appLanguage?.toLowerCase(),
    };

    props.AppointmentData(data);

    // ✅ Auto update statuses
    if (props.appointmentListData?.length > 0) {
      props.appointmentListData.forEach(item => {
        const now = moment();

        // if doctor + patient joined and end time is over → mark completed
        if (
          item.doctorJoin &&
          item.patientJoin &&
          now.isAfter(item.appointmentEndingTime)
        ) {
          AppointmentStatus(item, 2);
        }

        // if both didn't join and end time is over → mark expired
        if (
          !item.doctorJoin &&
          !item.patientJoin &&
          now.isAfter(item.appointmentEndingTime)
        ) {
          AppointmentStatus(item, 3);
        }
      });
    }

    setRefreshing(false);
  };

  // const getAllAppointment = (clinicId = 0) => {
  //   const data = {
  //     pageIndex: 0,
  //     pageSize: 100,
  //     searchText: '',
  //     direction: 'desc',
  //     filterByFieldName: 'id',
  //     status: selectedStatus,
  //     doctorId: props.userId,
  //     patientId: 0,
  //     clinicId: clinicId,
  //     type: '',
  //     languageType: appLanguage?.toLowerCase(),
  //   };

  //   props.AppointmentData(data);
  //   setRefreshing(false);
  // };
  const RefreshControldetail = (status, clinicId = 0) => {
    const data = {
      pageIndex: 0,
      pageSize: 100,
      searchText: '',
      direction: 'desc',
      filterByFieldName: 'id',
      status: status,
      doctorId: props.userId,
      patientId: 0,
      clinicId: clinicId,
      type: '',
      languageType: appLanguage?.toLowerCase(),
    };

    props.AppointmentData(data);
    setRefreshing(false);
  };
  const CancelAndRefundToPatient = async reqParam => {
    await props?.CancelAppointmentFromDoctor(reqParam);
  };

  const AppointmentStatus = (item, status, type = 'statusChange') => {
    if (status == 5 && reasion == '') {
      Alert.alert('Please enter reason for cancellation');
      return false;
    }
    console.log('item', item);

    setIsFilterModalVisible(false);
    // const data = {
    //   id: item?.id,
    //   status: status,
    //   reason: reasion ? reasion : '',
    // };
    const share = item?.fees ? item.fees / 2 : 0;
    const data = {
      bookingId: item?.id,
      status: status,
      reason: reasion ? reasion : '',
      doctorId: item?.doctorResponse?.id,
      // doctorId: item?.clinicResponse == null ? item?.doctorResponse?.id : 0,
      clinicId: item?.clinicResponse?.id != null ? item?.clinicResponse?.id : 0,
      doctorShare: item?.clinicResponse?.id == null ? share : 0,
      clinicShare: item?.clinicResponse?.id != null ? share : 0,
      adminShare: share,
    };
    if (type === 'cancel') {
      const reqParam = {
        id: item?.id ?? 0,
        doctorId: item?.doctorResponse?.id ?? 0,
        clinicId: item?.clinicResponse?.id ?? 0,
        patientId: item?.patientResponse?.id ?? 0,
        reason: reasion || '',
        status: 5,
        languageType: appLanguage?.toLowerCase() || 'en',
      };
      console.log(
        'Cancelllllllllllllllllllllllllllllllllllllll reqParam:',
        reqParam,
      );

      // const reqParam = {
      //   id: item?.id,
      //   doctorId: item?.doctorResponse?.id,
      //   clinicId:
      //     item?.clinicResponse?.id != null ? item?.clinicResponse?.id : 0,
      //   patientId: item?.patientResponse?.id,
      //   reason: reasion ? reasion : '',
      //   status: 5,
      //   languageType: appLanguage?.toLowerCase(),
      // };
      CancelAndRefundToPatient(reqParam);
    } else {
      props.AppointmentStatusChange(data);
    }
    setReasion('');
  };

  const handleUploadPicture = async value => {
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
  const onRefresh = useCallback(status => {
    setRefreshing(true);
    RefreshControldetail(status, selectedClinicId);
  }, []);
  const JoinPatient = userdata => {
    const completeAppointment = () => {
      const share = userdata?.fees ? userdata.fees / 2 : 0;
      const data = {
        bookingId: userdata.id,
        status: 2,
        reason: '',
        doctorId: userdata?.doctorResponse?.id,
        clinicId: props.GlobalSelectedClinicId,
        doctorShare: userdata?.clinicResponse == null ? share : 0,
        clinicShare: userdata?.clinicResponse != null ? share : 0,
        adminShare: share,
      };
      props.AppointmentStatusChange(data);
    };

    const data = {
      appointmentId: userdata.id,
      fromTime: userdata.appointmentStartingTime,
      toTime: userdata.appointmentEndingTime,
      type: 'doctor',
    };

    props.JoinSubmit(
      data,
      userdata,
      props.navigation,
      userdata.mode,
      completeAppointment,
    );

    setAppointmentdata(userdata);
    // const session = {
    //   sessionIdTokBox: userdata?.sessionId,
    //   tokBoxTokenPublisher: userdata?.token,
    //   sessionRemainingTime: null,
    // };
    // props.navigation.navigate('VideoCall', session);
  };
  // useEffect(() => {
  //   if (props.joinSubmitData?.status == 200) {
  //     const session = {
  //       sessionIdTokBox: appointmentdata?.sessionId,
  //       tokBoxTokenPublisher: appointmentdata?.token,
  //       sessionRemainingTime: null,
  //     };
  //     props.navigation.navigate('VideoCall', session);
  //     setAppointmentdata(null);
  //   }
  // }, [props.joinSubmitData]);
  const AppointmentDone = () => {
    if (props.appointmentStatusData?.data?.status == 200) {
      setTimeout(() => {
        Alert.alert('Success', props.appointmentStatusData?.data?.message);
        dispatch({
          type: APPOINTMENT.STATUS_CLEAR,
        });
      }, 10);
    }
  };
  useEffect(() => {
    AppointmentDone();
  }, [props.appointmentStatusData]);
  return (
    <ImageBackground source={Images.backgroundImage} style={styles.bg}>
      <View style={styles.mainContainer}>
        {/* <View
          style={[styles.header, { justifyContent: 'center', width: '100%' }]}>
          <Text style={styles.headerTxt}>{t('MyAppointments')}</Text>
        </View> */}
        <View
          style={[
            styles.header,
            {
              flexDirection: 'row',
              alignItems: 'center',
              width: '100%',
              justifyContent: 'flex-start',
              position: 'relative',
            },
          ]}>
          <TouchableOpacity
            style={{padding: 10}}
            onPress={() => props.navigation.goBack()}>
            <Image
              source={Images.back_Icon}
              style={{width: 17, height: 17, resizeMode: 'contain'}}
            />
          </TouchableOpacity>

          <Text style={[styles.headerTxt]}>{t('MyAppointments')}</Text>
        </View>

        <View
          // showsVerticalScrollIndicator={false}

          style={styles.subContainer}>
          <View style={styles.tabsContainer}>
            <View style={{marginTop: '1%'}}>
              <HorizontalCalendar
                onDateSelect={date => {
                  const formattedDate = moment(date).format('YYYY-MM-DD');
                  setSelectedDate(formattedDate);
                  console.log('Selected Date:', date);
                  // call your API or filter appointments
                  // appointmentdetail(date);
                }}
              />
            </View>
            <View style={[styles.midLine1, {width: '100%'}]} />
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

          <FlatList
            // data={props.appointmentListData || []}
            // keyExtractor={item => item.id.toString()}
            // // renderItem={renderAppointment}
            // // renderItem={RenderListAppointment}
            // renderItem={({item}) => (
            //   <RenderListAppointment
            //     // item={item}
            //     // expertiseList={props.getExpertiseData} // expertise colors from Redux
            //     //       onChangePatientStatus={status => handlePatientStatusChange(item, status)}

            //     item={item}
            //     expertiseList={props.getExpertiseData}
            //     onChangePatientStatus={status =>
            //       handlePatientStatusChange(item, status)
            //     }
            //     onStartConsultation={() => {
            //       if (item.appointmentType === 'Offline') {
            //         props.navigation.navigate('AppointmentDetail', {item});
            //       } else {
            //         JoinPatient(item);
            //       }
            //     }}
            //     // onCancelAppointment={() => AppointmentStatus(item, 5, 'cancel')}
            //     onCancelAppointment={() => {
            //       setIsFilterModalVisible(true);
            //     }}

            data={(props.appointmentListData || []).filter(item => {
              const apptDate = moment(item.appointmentDate).format(
                'YYYY-MM-DD',
              );
              const today = moment().format('YYYY-MM-DD');

              // show only if appointment date >= today
              return apptDate >= today && apptDate === selectedDate;
            })}
            keyExtractor={item => item.id.toString()}
            renderItem={({item}) => (
              <RenderListAppointment
                item={item}
                expertiseList={props.getExpertiseData}
                onChangePatientStatus={status =>
                  handlePatientStatusChange(item, status)
                }
                onStartConsultation={() => {
                  if (item.appointmentType === 'Offline') {
                    props.navigation.navigate('AppointmentDetail', {item});
                  } else {
                    JoinPatient(item);
                  }
                }}
                onCancelAppointment={() => {
                  setIsFilterModalVisible(true);
                  setItemid(item);
                }}
                selectedStatus={selectedStatus}
                setData={setData}
                setmediamodal={setmediamodal}
              />
            )}
            nestedScrollEnabled={true}
            showsVerticalScrollIndicator={false}
            style={{marginBottom: verticalScale(50)}}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={() => onRefresh(selectedStatus)}
              />
            }
            ListEmptyComponent={
              <>
                {!props.loading && (
                  <View style={styles.emptyContainer}>
                    <Image
                      source={Images.appointmentNotFound}
                      style={styles.appointmentNotFoundImage}
                      resizeMode="contain"
                    />

                    <Text style={styles.emptyText}>
                      {selectedStatus == 1
                        ? t('noUpcomingAppointments')
                        : selectedStatus == 2
                        ? t('noCompletedAppointments')
                        : selectedStatus == 3
                        ? t('noExpiredAppointments')
                        : t('noCancelledAppointments')}
                    </Text>
                  </View>
                )}
              </>
            }
          />
        </View>
      </View>
      <Modal
        visible={isFilterModalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => {
          setIsFilterModalVisible(false), setReasion('');
        }}>
        <View style={styles.modalContainer}>
          <TouchableOpacity
            onPress={() => {
              setIsFilterModalVisible(false), setReasion('');
            }}>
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
                fontSize: fontScale(20),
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
              onChangeText={text => setReasion(text)}
              eyeicon={false}
              countrycode={undefined}
              countrycodeicon={undefined}
              required={true}
            />
            <AppButton
              style={{marginTop: verticalScale(25)}}
              title={t('CancelAppointments')}
              onPress={() => AppointmentStatus(itemid, 5, 'cancel')}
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
      <Loader visible={props.loading || isUploading} />
      <Loader visible={isUploading} />
    </ImageBackground>
  );
};

const mapStateToProps = state => {
  return {
    userId: state.authReducer?.userId,
    appointmentListData: state.appointmentReducer?.appointmentListData,
    appointmentStatusData: state.appointmentReducer?.appointmentStatusData,
    responseCodeForPrescription:
      state.appointmentReducer?.responseCodeForPrescription,
    cancelAppointmentResponse:
      state.appointmentReducer?.cancelAppointmentResponse,
    joinSubmitData: state.appointmentReducer?.joinSubmitData,
    loading: state.appointmentReducer?.loading,
    GlobalSelectedClinicId: state.authReducer.selectedClinicId,
    appointmentListData: state.appointmentReducer?.appointmentListData,
    getDatapatientStatusChange:
      state.appointmentReducer?.getDatapatientStatusChange,
    patientStatusChangeResponseCode:
      state.appointmentReducer?.patientStatusChangeResponseCode,
  };
};

const mapDispatchToProps = {
  AppointmentData,
  AppointmentStatusChange,
  AddPrescription,
  JoinSubmit,
  CancelAppointmentFromDoctor,
  ClearAppointmentReducer,
  PatientStatusChangeAction,
};
export default connect(mapStateToProps, mapDispatchToProps)(MyAppointment);