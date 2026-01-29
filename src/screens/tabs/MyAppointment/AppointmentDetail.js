import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { AnimatedCircularProgress } from 'react-native-circular-progress';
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
  Linking,
  TextInput,
  NativeSyntheticEvent,
  TextInputKeyPressEventData,
  Alert,
  I18nManager,
} from 'react-native';
import {
  MyAppointmentInterface,
  renderItemInterface,
} from './MyAppointmentInterface';
import { Images } from '../../../assets';
import styles from './MyAppointmentStyle';

import { Colors, Fonts } from '../../../assets';
import {
  fontScale,
  horizontalScale,
  radiusScale,
  verticalScale,
} from '../../../utility/DimensionConstant';
import { format } from 'date-fns';
import CustomTextInput from '../../../components/CustomTextinput';
import AppButton from '../../../components/CustomButton';

import { useTranslation } from '../../../components/customhooks';
import { Loader } from '../../../components/modal';
import moment from 'moment';
import { connect, useDispatch } from 'react-redux';
import { AppointmentData } from '../../../Redux/actions';
import { APPOINTMENT, FILE_BASE_URL } from '../../../Redux/config';
import {
  AppointmentStatusChange,
  CancelAppointmentFromDoctor,
  ClearAppointmentReducer,
  GetPreAppointmentQuestions,
  JoinSubmit,
  VerifyingOtpDoctor,
} from '../../../Redux/actions/AppointmentAction';
import { Dispatch } from 'react';
import AppWrapper from '../../../components/AppWrapper';
import { convertTo12HourFormat } from '../../../utility/Helperfunction';
import { ToastMsg } from '../../../components/Toast';
import { useLanguage } from '../../../context/LanguageContext';
const SESSION_ID =
  '1_MX5hYjMyN2YyZS1hODZlLTRhMDQtYmZjZC0wYWM0MWM0MzFhZDJ-fjE3MjI5NDQ2Mjk4MDB-VDllWVdGOGRtUnZ2emlRcnhZMHhqcENWfn5-';
const TOKEN =
  'eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9.eyJhcHBsaWNhdGlvbl9pZCI6ImFiMzI3ZjJlLWE4NmUtNGEwNC1iZmNkLTBhYzQxYzQzMWFkMiIsImV4cCI6MTcyMzAzMTAzMiwicm9sZSI6InB1Ymxpc2hlciIsInNlc3Npb25faWQiOiIxX01YNWhZak15TjJZeVpTMWhPRFpsTFRSaE1EUXRZbVpqWkMwd1lXTTBNV00wTXpGaFpESi1makUzTWpJNU5EUTJNams0TURCLVZEbGxXVmRHT0dSdFVuWjJlbWxSY25oWk1IaHFjRU5XZm41LSIsInNjb3BlIjoic2Vzc2lvbi5jb25uZWN0IiwiaWF0IjoxNzIyOTQ0NjMyLCJqdGkiOiJmZDFmM2Y3ZC00NDZhLTQ4ZDItOGI0YS1hODI5NmU5ZjMwNjcifQ.sOmLd6htQW5s2EvBB59XQ55OB4gI2lAB4_StBu4t7SxIK2_YQ5v4dv6WQYrC0nTkxeQeS51QnCsKcoVjBF6n1gXgS9uFg3Im2vQf-MoNyAGHouf-XWC5cgwsw-M1z_S1Nnxt-PsbaYkbV2rj1DnqkSlZvWheUYJYldkvu0zJkP8j_9p7P3WQ1JwfLfmRrjyGJiTHaO3wCVWOxOIpj6WFEdIvdyN16aH6UMqozHfzjvUCsfeW-TwbmbCmsddVO6kVkaZ82R6Fb7jx7U6e-P3JBPULsnoZj17qRq-9piUnYHBpRB5gd68eKqJPk1TB-OV5psi3YWW1ra3pW8pa7vtb9g';

const AppointmentDetail = props => {
  const dispatch = useDispatch();
  const t = useTranslation();
  const { appLanguage } = useLanguage();

  const item = props?.route?.params?.item;
  const [isSessionCompleted, setIsSessionCompleted] = useState(false);

  console.log(item);
  //   const styles = FirstScreenStyle();
  const tabs = [
    {
      question: 'what is your status',
      answer: 'high',
    },
    {
      question: 'what is your goal',
      answer: 'project completion',
    },
    {
      question: 'what is your language',
      answer: 'java',
    },
    {
      question: 'what is your age',
      answer: 18,
    },
    {
      question: 'what is your goal',
      answer: 'react',
    },
  ];

  const translateX = useRef(new Animated.Value(0)).current;
  const tabWidths = useRef([]);
  const tabPositions = useRef([]);
  // const duration = 10; // total duration in seconds
  const intervalRef = useRef(null);
  const [secondsPassed, setSecondsPassed] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [timerShow, setTimerShow] = useState(false);
  const [isFilterModalVisible, setIsFilterModalVisible] = useState(false);
  const [questionModalVisible, setQuestionModalVisible] = useState(false);
  const [resumeModalVisible, setResumeModalVisible] = useState(false);
  const [otp, setOtp] = useState(['', '', '', '']);
  const [prescriptionModalVisible, setPrescriptionModalVisible] =
    useState(false);
  const [isAboutDoctorModalVisible, setIsAboutDoctorModalVisible] =
    useState(false);
  const [reasion, setReasion] = useState('');
  const openInBrowser = async fileUrl => {
    const supported = await Linking.canOpenURL(FILE_BASE_URL + fileUrl);

    // if (supported) {
    await Linking.openURL(FILE_BASE_URL + fileUrl);
    // } else {
    //   Alert.alert("Error", "Can't open this file in browser");
    // }
  };
  const inputs = useRef([]);
  const handleChange = (text, index) => {
    const newOtp = [...otp];
    newOtp[index] = text;
    setOtp(newOtp);

    // Move to next input if text is entered
    if (text && index < 5) {
      inputs.current[index + 1]?.focus();
    }
  };
  const handleKeyPress = (e, index) => {
    if (e.nativeEvent.key === 'Backspace' && otp[index] === '') {
      if (index > 0) {
        inputs.current[index - 1]?.focus();
      }
    }
  };
  const appointmentStartingTime = item.appointmentStartingTime;
  const appointmentEndingTime = item.appointmentEndingTime;

  const start = moment(appointmentStartingTime, 'HH:mm:ss');
  const end = moment(appointmentEndingTime, 'HH:mm:ss');

  const diffInSeconds = end.diff(start, 'seconds');
  const fill = (secondsPassed / diffInSeconds) * 100;

  const startTimer = () => {
    JoinPatient('offline');
    if (intervalRef.current) return; // already running

    intervalRef.current = setInterval(() => {
      setSecondsPassed(prev => {
        if (prev < diffInSeconds) {
          return prev + 1;
        } else {
          if (intervalRef.current) {
            clearInterval(intervalRef.current);
          }
          intervalRef.current = null;
          setIsRunning(false);
          setTimerShow(false);
          setIsSessionCompleted(true);
          completeAppointment();
          return diffInSeconds;
        }
      });
    }, 1000);
    setIsRunning(true);
  };

  const pauseTimer = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
      // setIsRunning(false);
    }
  };

  useEffect(() => {
    return () => {
      // Cleanup on unmount
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const fetchQuestion = async () => {
    await props.GetPreAppointmentQuestions({
      userId: props.userId,
      patientId: item?.patientResponse?.id,
      appLanguage: appLanguage?.toLowerCase(),
    });
  };

  useEffect(() => {
    fetchQuestion();
  }, []);

  useEffect(() => {
    if (
      props.cancelAppointmentResponse &&
      props?.cancelAppointmentResponse === 200
    ) {
      setIsFilterModalVisible(false);
      props?.ClearAppointmentReducer();
      props?.navigation.goBack();
    } else if (
      props?.errMsg &&
      props?.errMsg !== null &&
      props.cancelAppointmentResponse !== null
    ) {
      ToastMsg(props?.errMsg, 'bottom');
    }
    props?.ClearAppointmentReducer();
  }, [props.cancelAppointmentResponse]);

  const AppointmentDone = () => {
    console.log('appointmentStatusData', props.appointmentStatusData);
    if (props.appointmentStatusData?.status == 200) {
      setPrescriptionModalVisible(false);
      setTimerShow(false);
      setTimeout(() => {
        Alert.alert('Success', props.appointmentStatusData?.message);
        props.navigation.goBack();
        dispatch({
          type: APPOINTMENT.STATUS_CLEAR,
        });
      }, 10);
    }
    if (props.appointmentStatusData == 'Cancelled by Doctor') {
      setIsAboutDoctorModalVisible(false);
      setTimeout(() => {
        Alert.alert('Success', props.appointmentStatusData);
        props.navigation.goBack();
        dispatch({
          type: APPOINTMENT.STATUS_CLEAR,
        });
      }, 10);
    }
  };
  const CancelAndRefundToPatient = async reqParam => {
    await props?.CancelAppointmentFromDoctor(reqParam);
  };
  const AppointmentStatus = (id, status, type = 'statusChange') => {
    if (status == 5 && reasion == '') {
      Alert.alert('Please enter reason for cancellation');
      return false;
    }
    const share = item?.fees ? item.fees / 2 : 0;
    const data = {
      bookingId: id,
      status: status,
      reason: status == 5 ? reasion : '',

      doctorId: item?.doctorResponse?.id,
      // doctorId: item?.clinicResponse == null ? item?.doctorResponse?.id : 0,
      clinicId: props.GlobalSelectedClinicId,
      doctorShare: item?.clinicResponse == null ? share : 0,
      clinicShare: item?.clinicResponse != null ? share : 0,
      adminShare: share,
    };

    if (type === 'cancel') {
      const reqParam = {
        id: item?.id,
        doctorId: item?.doctorResponse?.id,
        clinicId:
          item?.clinicResponse?.id != null ? item?.clinicResponse?.id : 0,
        patientId: item?.patientResponse?.id,
        reason: reasion ? reasion : '',
        status: 5,
        languageType: appLanguage?.toLowerCase(),
      };
      CancelAndRefundToPatient(reqParam);
    } else {
      props.AppointmentStatusChange(data);
    }
    setIsFilterModalVisible(false);
  };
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
  const handleStop = () => {
    pauseTimer();
    setIsRunning(false);
    setTimerShow(false);
    setIsSessionCompleted(true);
    completeAppointment();
  };

  useEffect(() => {
    AppointmentDone();
  }, [props.appointmentStatusData]);
  const VerifyingOtp = () => {
    setIsAboutDoctorModalVisible(false);
    const data = {
      appointmentId: item.id,
      otp: otp.join(''),
    };
    setTimeout(() => {
      props.VerifyingOtpDoctor(data);
    }, 10);
  };
  useEffect(() => {
    if (props.OtpVerify?.status == 200) {
      setTimerShow(true);
    }
  }, [props.OtpVerify]);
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
  const joinFunction = () => {
    const joinButtonVisible = item
      ? shouldShowButton(item?.appointmentDate, item?.appointmentStartingTime)
      : false;
    if (joinButtonVisible) {
      JoinPatient();
    } else {
      Alert.alert(t('AbleToJoinBefore15Min'));
    }
  };
  const JoinPatient = (mode = 'online') => {
    const data = {
      appointmentId: item?.id,
      fromTime: item?.appointmentStartingTime,
      toTime: item?.appointmentEndingTime,
      type: 'doctor',
    };

    props.JoinSubmit(data, item, props.navigation, mode, completeAppointment, setIsSessionCompleted);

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
  //       sessionIdTokBox: item?.sessionId,
  //       tokBoxTokenPublisher: item?.token,
  //       sessionRemainingTime: null,
  //     };
  //     props.navigation.navigate('VideoCall', session);
  //   }
  // }, [props.joinSubmitData]);
  return (
    <AppWrapper>
      <ImageBackground source={Images.backgroundImage} style={styles.bg}>
        <View style={styles.mainContainer}>
          {/* <View style={[styles.header,{backgroundColor:'red',width:'100%'}]}>
          <TouchableOpacity onPress={() => props.navigation.goBack()}>
            <Image
              source={Images.back_Icon}
              style={{
                height: verticalScale(20),
                width: horizontalScale(20),
                marginLeft: horizontalScale(20),
              }}
              resizeMode="contain"
            />
          </TouchableOpacity>
          <Text style={styles.headerTxt}>{t('MyAppointments')}</Text>
        </View> */}

          <View style={styles.headertemp}>
            <View style={styles.header5}>
              <TouchableOpacity
                style={styles.backIconContainer}
                onPress={() => {
                  props.navigation.goBack();
                }}>
                <Image
                  source={Images.back_Icon}
                  style={[
                    styles.backIcon,
                    {
                      transform: [
                        {
                          scaleX: I18nManager.isRTL ? -1 : 1,
                        },
                      ],
                    },
                  ]}
                />
              </TouchableOpacity>
              <View style={styles.centerContainer}>
                <Text style={styles.tabName}>{t('MyAppointments')}</Text>
              </View>
            </View>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            style={styles.subContainer}>
            <View style={styles.card}>
              <View style={styles.topView}>
                <View>
                  {/* <Image 
                source={
                  Images.doctor2
                } 
                style={styles.image} 
                /> */}
                  {/* <Image
                    // source={
                    //   item?.patientResponse?.image &&
                    //     item?.patientResponse?.image != ''
                    //     ? { uri: FILE_BASE_URL + item?.patientResponse?.image }
                    //     : Images.patientIcon
                    // }
                    // style={styles.image}
                    source={
                      item?.patientResponse?.image
                        ? {
                            uri: item?.patientResponse?.image.includes('http')
                              ? item.patientResponse.image
                              : FILE_BASE_URL + item.patientResponse.image,
                          }
                        : Images.patientIcon
                    }

                    resizeMode='contain'
                  /> */}
                  {/* <Image
                    source={
                      item?.patientResponse?.image
                        ? {
                            uri: item.patientResponse.image.includes('http')
                              ? item.patientResponse.image
                              : `${FILE_BASE_URL}/${item.patientResponse.image}`,
                          }
                        : Images.patientIcon
                    }
                    style={styles.image}
                    resizeMode="cover"
                  /> */}
                  <Image
                    // source={
                    //   item?.patientResponse?.image
                    //     ? {
                    //       uri: item.patientResponse.image.startsWith('http')
                    //         ? item.patientResponse.image
                    //         : `${FILE_BASE_URL}${item.patientResponse.image.startsWith('/')
                    //           ? ''
                    //           : '/'
                    //         }${item.patientResponse.image}`,
                    //     }
                    //     : Images.patientIcon
                    // }
                    // style={{
                    //   width: 100,
                    //   height: 100,
                    //   borderRadius: 5,
                    //   marginRight: '2%',
                    // }}
                    resizeMode="cover"

                    source={
                      item?.patientResponse?.image
                        ? { uri: FILE_BASE_URL + item?.patientResponse?.image }
                        : item?.patientResponse?.gender === 'male'
                          ? Images.patientMale
                          : Images.patientFeMale
                    }
                    style={styles.patientImage}
                  />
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
                      <Text style={styles.upcomingTxt}>
                        {item.appointmentType}
                      </Text>
                    </View>
                  )}
                  <View style={styles.flexdrctnRow}>
                    <Text style={styles.time}>
                      {format(Date.now(), 'yyyy-MM-dd') == item.appointmentDate
                        ? 'Today'
                        : item.appointmentDate}{' '}
                      |{' '}
                    </Text>
                    <Text style={styles.time}>
                      {convertTo12HourFormat(item.appointmentStartingTime)}
                    </Text>
                  </View>
                  {/* {item.appointmentType == 'Ofline' && (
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
                  )} */}
                  {item.appointmentType?.toLowerCase() === 'offline' && (
                    <View style={styles.flexdrctnRow}>
                      <Image
                        source={Images.Address}
                        resizeMode="contain"
                        style={styles.adress}
                      />
                      <Text
                        style={[styles.doctor, { fontSize: fontScale(14) }]}
                        numberOfLines={2}
                        ellipsizeMode="tail">
                        {item.doctorResponse?.address}
                      </Text>
                    </View>
                  )}
                </View>
              </View>
            </View>
            {props?.questionOptionResponseList && (
              <View style={styles.qustionopenclose}>
                <TouchableOpacity
                  onPress={() =>
                    setQuestionModalVisible(!questionModalVisible)
                  }>
                  <Text style={styles.questiontext}>{t('Questions')}</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() =>
                    setQuestionModalVisible(!questionModalVisible)
                  }>
                  <Image
                    source={Images.icon_dropdown}
                    resizeMode="contain"
                    style={[
                      styles.dropDownIcon,
                      {
                        transform: questionModalVisible
                          ? [{ rotate: '180deg' }]
                          : '',
                      },
                    ]}
                  />
                </TouchableOpacity>
              </View>
            )}
            {questionModalVisible &&
              props.questionOptionResponseList?.length > 0 && (
                <>
                  {props.questionOptionResponseList[0]?.questionOptionResponseList?.map(
                    (item, index) => (
                      <View style={styles.questioncard} key={index}>
                        <View
                          style={{ flexDirection: 'row', alignItems: 'center' }}>
                          <View style={styles.indexview}>
                            <Text style={styles.indextext}>{index + 1}</Text>
                          </View>
                          <Text style={styles.questiontext}>
                            {item.question}
                          </Text>
                        </View>
                        <Text style={styles.answertext}>{item.option}</Text>
                      </View>
                    ),
                  )}
                </>
              )}

            {item?.patientPrescription !== 'prescription' && (
              <View style={styles.qustionopenclose}>
                <Text style={styles.questiontext}>{t('Prescription')}</Text>
                <TouchableOpacity
                  onPress={() =>
                    setPrescriptionModalVisible(!prescriptionModalVisible)
                  }>
                  <Image
                    source={Images.icon_dropdown}
                    resizeMode="contain"
                    style={[
                      styles.dropDownIcon,
                      {
                        transform: prescriptionModalVisible
                          ? [{ rotate: '180deg' }]
                          : '',
                      },
                    ]}
                  />
                </TouchableOpacity>
              </View>
            )}
            {prescriptionModalVisible && (
              <>
                <View style={styles.prescriptioncard}>
                  <View>
                    <Image source={Images.pdfIcon} style={styles.pdfIcon} />
                  </View>
                  <View style={styles.rightContainer}>
                    <View>
                      <Text style={styles.pdfName}>{t('Prescription')}</Text>
                    </View>
                    <TouchableOpacity
                      onPress={() => openInBrowser(item.patientPrescription)}>
                      <View style={styles.downloadContainer}>
                        <Image
                          source={Images.icon_download}
                          style={styles.downloadIcon}
                        />
                      </View>
                    </TouchableOpacity>
                  </View>
                </View>
              </>
            )}
            <View
              style={[
                styles.bottomView,
                {
                  marginBottom: verticalScale(100),
                  marginTop: verticalScale(30),
                },
              ]}>
              {timerShow === false ? (
                <>
                  {item?.appointmentType == 'Offline' ? (
                    <>
                      <TouchableOpacity
                        onPress={() => setIsFilterModalVisible(true)}
                        style={[styles.cancelButton, styles.cancelButton1]}>
                        <Text style={styles.cancelText}>{t('Cancel')}</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        onPress={() => {
                          setIsAboutDoctorModalVisible(true);
                        }}
                        style={[
                          styles.rescheduleButton,
                          styles.rescheduleButton1,
                        ]}>
                        <Text style={styles.rescheduleText}>
                          {t('StartConsultation')}
                        </Text>
                      </TouchableOpacity>
                    </>
                  ) : (
                    <>
                      {item.doctorJoin === false ? (
                        <TouchableOpacity
                          onPress={() => {
                            joinFunction();
                          }}
                          style={[
                            styles.rescheduleButton,
                            styles.rescheduleButton1,
                            {
                              width: '100%',
                              height: verticalScale(40),
                              borderRadius: radiusScale(15),
                            },
                          ]}>
                          <Text style={styles.rescheduleText}>{t('join')}</Text>
                        </TouchableOpacity>
                      ) : (
                        <TouchableOpacity
                          onPress={() => {
                            const session = {
                              sessionIdTokBox: item?.sessionId,
                              tokBoxTokenPublisher: item?.token,
                              sessionRemainingTime: null,
                            };
                            props.navigation.navigate('VideoCall', {
                              session,
                              completeAppointment,
                            });
                          }}
                          style={[
                            styles.rescheduleButton,
                            styles.rescheduleButton1,
                            { width: '100%' },
                          ]}>
                          <Text style={styles.rescheduleText}>
                            {t('rejoin')}
                          </Text>
                        </TouchableOpacity>
                      )}
                    </>
                  )}
                </>
              ) : (
                <View style={styles.timerContainer}>
                  <AnimatedCircularProgress
                    size={200}
                    width={15}
                    fill={fill}
                    tintColor={Colors.font_blue}
                    backgroundColor={Colors.light_gray}>
                    {() => (
                      <Text style={{ fontSize: 24 }}>
                        {diffInSeconds - secondsPassed}s
                      </Text>
                    )}
                  </AnimatedCircularProgress>

                  <View style={{ marginTop: 30 }}>
                    {isRunning ? (
                      <View
                        style={{
                          justifyContent: 'center',
                          alignItems: 'center',
                        }}>
                        <TouchableOpacity
                          onPress={() => {
                            setResumeModalVisible(true), pauseTimer();
                          }}>
                          <Image
                            source={Images.endTimer}
                            style={{
                              width: horizontalScale(50),
                              height: verticalScale(50),
                            }}
                            resizeMode="contain"
                          />
                        </TouchableOpacity>
                        <Text style={styles.timerText}>{t('Stop')}</Text>
                      </View>
                    ) : (
                      <>
                        {!isSessionCompleted && timerShow && !isRunning && (
                          <View
                            style={{
                              justifyContent: 'center',
                              alignItems: 'center',
                            }}>
                            <TouchableOpacity onPress={() => startTimer()}>
                              <Image
                                source={Images.startTimer}
                                style={{
                                  width: horizontalScale(50),
                                  height: verticalScale(50),
                                }}
                                resizeMode="contain"
                              />
                            </TouchableOpacity>
                            <Text style={styles.timerText}>{t('Start')}</Text>
                          </View>
                        )}
                      </>
                    )}
                  </View>
                </View>
              )}
            </View>
          </ScrollView>
        </View>
        <Modal
          visible={isFilterModalVisible}
          transparent={true}
          animationType="slide"
          onRequestClose={() => setIsFilterModalVisible(false)}>
          <View style={styles.modalContainer}>
            <TouchableOpacity onPress={() => setIsFilterModalVisible(false)}>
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
                onChangeText={text => setReasion(text)}
                eyeicon={false}
                countrycode={undefined}
                countrycodeicon={undefined}
                required={true}
              />
              <AppButton
                style={{ marginTop: verticalScale(70) }}
                title={t('CancelAppointments')}
                onPress={() => AppointmentStatus(item.id, 5, 'cancel')}
              />
            </View>
          </View>
        </Modal>
        <Modal
          visible={resumeModalVisible}
          transparent={true}
          animationType="slide"
          onRequestClose={() => setResumeModalVisible(false)}>
          <View style={styles.modalContainer}>
            <TouchableOpacity onPress={() => setResumeModalVisible(false)}>
              <Image
                resizeMode="contain"
                source={Images.crossIcon}
                style={styles.cross}
              />
            </TouchableOpacity>
            <View style={styles.modalContent}>
              <Image
                resizeMode="contain"
                source={Images.ResumeTimer}
                style={styles.cancelImage}
              />

              <Text
                style={{
                  fontSize: fontScale(29),
                  color: Colors.black,
                  fontFamily: Fonts.Bold,
                  textAlign: 'center',
                }}>
                {t('EndConsultationPrompt')}
              </Text>

              <View style={styles.resumeModalContainer}>
                <TouchableOpacity
                  onPress={() => AppointmentStatus(item.id, 2)}
                  style={[styles.cancelButton, styles.cancelButton1]}>
                  <Text style={styles.cancelText}>{t('EndConsultation')}</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => {
                    setResumeModalVisible(false), startTimer();
                  }}
                  style={[styles.rescheduleButton, styles.rescheduleButton1]}>
                  <Text style={styles.rescheduleText}>
                    {t('ResumeConsultation')}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
        <Modal
          visible={isAboutDoctorModalVisible}
          transparent={true}
          animationType="slide"
          onRequestClose={() => setIsAboutDoctorModalVisible(false)}>
          <View style={styles.modalContainer}>
            <TouchableOpacity
              onPress={() => setIsAboutDoctorModalVisible(false)}>
              <Image
                resizeMode="contain"
                source={Images.crossIcon}
                style={styles.cross}
              />
            </TouchableOpacity>
            <View style={styles.modalContent}>
              <Image
                resizeMode="contain"
                source={Images.otpVerification}
                style={styles.cancelImage}
              />

              <Text
                style={{
                  fontSize: fontScale(29),
                  color: Colors.black,
                  fontFamily: Fonts.Bold,
                }}>
                {t('OTPVerification')}
              </Text>
              <Text
                style={{
                  fontSize: fontScale(16),
                  color: Colors.black,
                  fontFamily: Fonts.Medium,
                  marginTop: verticalScale(10),
                  alignSelf: 'center',
                  textAlign: 'center',
                }}>
                {t('Enter4DigitCode')}
              </Text>
              <View style={styles.otpContainer}>
                {otp.map((digit, index) => (
                  <TextInput
                    key={index}
                    ref={ref => (inputs.current[index] = ref)}
                    style={styles.otpInput}
                    keyboardType="number-pad"
                    maxLength={1}
                    value={digit}
                    onChangeText={text => handleChange(text, index)}
                    onKeyPress={e => handleKeyPress(e, index)}
                  />
                ))}
              </View>
              <AppButton
                style={{ marginTop: verticalScale(30) }}
                title={t('StartConsultation')}
                onPress={() => {
                  VerifyingOtp();
                }}
              // onPress={() => {
              //   setTimerShow(true), setIsAboutDoctorModalVisible(false);
              // }}
              />
            </View>
          </View>
        </Modal>
        {props.loading && <Loader />}
      </ImageBackground>
    </AppWrapper>
  );
};

const mapStateToProps = state => {
  return {
    userId: state.authReducer?.userId,
    appointmentListData: state.appointmentReducer?.appointmentListData,
    questionOptionResponseList:
      state.appointmentReducer?.preAppointmentQuestionData,
    appointmentStatusData: state.appointmentReducer?.appointmentStatusData,
    cancelAppointmentResponse:
      state.appointmentReducer?.cancelAppointmentResponse,
    errMsg: state.appointmentReducer?.errMsg,
    joinSubmitData: state.appointmentReducer?.joinSubmitData,
    OtpVerify: state.appointmentReducer?.OtpVerify,
    loading: state.appointmentReducer?.loading,
    GlobalSelectedClinicId: state.authReducer.selectedClinicId,
  };
};

const mapDispatchToProps = {
  AppointmentData,
  AppointmentStatusChange,
  VerifyingOtpDoctor,
  JoinSubmit,
  GetPreAppointmentQuestions,
  CancelAppointmentFromDoctor,
  ClearAppointmentReducer,
};
export default connect(mapStateToProps, mapDispatchToProps)(AppointmentDetail);
