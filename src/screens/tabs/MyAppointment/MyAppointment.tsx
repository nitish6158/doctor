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
} from 'react-native';
import {
  MyAppointmentInterface,
  renderItemInterface,
} from './MyAppointmentInterface';
'rimport { Images } from '../../../assets';
import styles from './MyAppointmentStyle';
import LanguageSelected from '../../utils/LanguageSelected';
import AuthStore from '../../zustand/store/AuthStore';
import {backarrowStyle, Colors, Fonts} from '../../utils/Constants';
import {
  fontScale,
  horizontalScale,
  radiusScale,
  verticalScale,
} from '../../utils/DimensionConstant';
import {format} from 'date-fns';
import CustomTextInput from '../../Component/CustomTextinput';
import AppButton from '../../Component/CustomButton';
import AppointmentStore from '../../zustand/store/Appointment';
import HomeStore from '../../zustand/store/HomeStore';
import Loader from '../../Component/Loader';
import moment from 'moment';
const appointmentsData = {
  Upcoming: [
    {
      id: '1',
      doctor: 'Dr. Sara Williams',
      bookindid: 'ID112122',
      time: '16:00 PM',
      date: '10-04-2025',
      message: 'Your appointment is confirmed.',
      image: IMAGES.doctorImg,
      Mode: 'Video',
      status: '1',
      adress: '123 Main St, City, Country',
      otp: '',
    },
    {
      id: '2',
      doctor: 'Dr. John Doe',
      bookindid: 'ID1121576',
      time: '10:00 AM',
      date: '16-04-2025',
      message: 'Your appointment is confirmed.',
      image: IMAGES.doctorImg,
      Mode: 'Voice',
      status: '2',
      adress: '123 old St, City, Country',
      otp: '',
    },
    {
      id: '3',
      doctor: 'Dr. Elisha boss',
      bookindid: 'ID1121578',
      time: '11:00 AM',
      date: '17-04-2025',
      message: 'Your appointment is confirmed.',
      image: IMAGES.doctorImg,
      Mode: 'Ofline',
      status: '1',
      adress: '125 new St, City, Country',
      otp: '6765',
    },
  ],
  Completed: [],
  Cancelled: [],
};
const SESSION_ID =
  '1_MX5hYjMyN2YyZS1hODZlLTRhMDQtYmZjZC0wYWM0MWM0MzFhZDJ-fjE3MjI5NDQ2Mjk4MDB-VDllWVdGOGRtUnZ2emlRcnhZMHhqcENWfn5-';
const TOKEN =
  'eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9.eyJhcHBsaWNhdGlvbl9pZCI6ImFiMzI3ZjJlLWE4NmUtNGEwNC1iZmNkLTBhYzQxYzQzMWFkMiIsImV4cCI6MTcyMzAzMTAzMiwicm9sZSI6InB1Ymxpc2hlciIsInNlc3Npb25faWQiOiIxX01YNWhZak15TjJZeVpTMWhPRFpsTFRSaE1EUXRZbVpqWkMwd1lXTTBNV00wTXpGaFpESi1makUzTWpJNU5EUTJNams0TURCLVZEbGxXVmRHT0dSdFVuWjJlbWxSY25oWk1IaHFjRU5XZm41LSIsInNjb3BlIjoic2Vzc2lvbi5jb25uZWN0IiwiaWF0IjoxNzIyOTQ0NjMyLCJqdGkiOiJmZDFmM2Y3ZC00NDZhLTQ4ZDItOGI0YS1hODI5NmU5ZjMwNjcifQ.sOmLd6htQW5s2EvBB59XQ55OB4gI2lAB4_StBu4t7SxIK2_YQ5v4dv6WQYrC0nTkxeQeS51QnCsKcoVjBF6n1gXgS9uFg3Im2vQf-MoNyAGHouf-XWC5cgwsw-M1z_S1Nnxt-PsbaYkbV2rj1DnqkSlZvWheUYJYldkvu0zJkP8j_9p7P3WQ1JwfLfmRrjyGJiTHaO3wCVWOxOIpj6WFEdIvdyN16aH6UMqozHfzjvUCsfeW-TwbmbCmsddVO6kVkaZ82R6Fb7jx7U6e-P3JBPULsnoZj17qRq-9piUnYHBpRB5gd68eKqJPk1TB-OV5psi3YWW1ra3pW8pa7vtb9g';

const MyAppointment: React.FC<MyAppointmentInterface> = props => {
  const {language, LoginPetientData} = AuthStore();
  const {apointmentList, apointmentListData, loading} = HomeStore();

  const languageKey = language as keyof typeof LanguageSelected.Medicine;

  //   const styles = FirstScreenStyle();
  const tabs = [
    {
      label: LanguageSelected.upcoming[languageKey],
      status: 1,
    },
    {
      label: LanguageSelected.completed[languageKey],
      status: 2,
    },
    {
      label: LanguageSelected.cancelled[languageKey],
      status: 3,
    },
    {
      label: LanguageSelected.cancelledByMe[languageKey],
      status: 4,
    },
    {
      label: LanguageSelected.cancelledByDoctor[languageKey],
      status: 5,
    },
  ];

  type AppointmentTabs = 'Upcoming' | 'Completed' | 'Cancelled';

  const [selectedTab, setSelectedTab] = useState<string>(tabs[0].label);
  const [selectedStatus, setSelectedStatus] = useState<number>(tabs[0].status);
  const translateX = useRef(new Animated.Value(0)).current;
  const tabWidths = useRef([]);
  const tabPositions = useRef([]);
  const [isFilterModalVisible, setIsFilterModalVisible] = useState(false);
  const [isAboutDoctorModalVisible, setIsAboutDoctorModalVisible] = useState(false);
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
    return (
      <View style={styles.card}>
        <View style={styles.topView}>
          <View>
            <Image source={IMAGES.doctorImg} style={styles.image} />
          </View>
          <View style={styles.infoContainer}>
            <View style={[styles.flexdrctnRow, styles.nameView]}>
              <Text style={styles.doctor}>
                {item.doctorResponse?.firstName}
              </Text>
              {/* {item.appointmentType == 'offline' && (
              <View style={styles.otpContainer}>
                {item.otp.split('').map((otp: any, index: any) => (
                  <React.Fragment key={index}>
                    <Text style={styles.digit}>{otp}</Text>

                    {index < item.otp.length - 1 && (
                      <View style={styles.separator} />
                    )}
                  </React.Fragment>
                ))}
              </View>
            )} */}
            </View>

            <Text style={styles.msgTxt}>{item.bookindid}</Text>
            {item.appointmentType == 'offline' && (
              <View style={styles.upcoming}>
                <Text style={styles.upcomingTxt}>{item.appointmentType}</Text>
              </View>
            )}
            <View style={styles.flexdrctnRow}>
              <Text style={styles.time}>
                {format(Date.now(), 'yyyy-MM-dd') == item.appointmentDate
                  ? 'Today'
                  : item.appointmentDate}{' '}
                |
              </Text>
              <Text style={styles.time}> {item.appointmentTime}</Text>
            </View>
            {item.appointmentType == 'offline' && (
              <View style={styles.flexdrctnRow}>
                <Image
                  source={IMAGES.Address}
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
                <TouchableOpacity
                  onPress={() => setIsFilterModalVisible(true)}
                  style={styles.cancelButton}>
                  <Text style={styles.cancelText}>
                    {LanguageSelected.cancel[languageKey]}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.rescheduleButton}>
                  <Text style={styles.rescheduleText}>
                    {LanguageSelected.reschedule[languageKey]}
                  </Text>
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity
                onPress={() => {
                  const session = {
                    sessionIdTokBox: SESSION_ID,
                    tokBoxTokenPublisher: TOKEN,
                    sessionRemainingTime: null,
                  };
                  props.navigation.navigate('VideoCall', session);
                }}
                style={styles.join}>
                <Text style={styles.rescheduleText}>
                  {LanguageSelected.join[languageKey]}
                </Text>
              </TouchableOpacity>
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
                      color: Colors.fontColor,
                    }}>
                    {LanguageSelected.startTime[languageKey]}
                  </Text>
                  <Text
                    style={{
                      fontFamily: Fonts.Regular,
                      fontSize: fontScale(12),
                      color: Colors.fontColor,
                    }}>
                    12:30 PM
                  </Text>
                </View>
                <Image
                  source={IMAGES.blueArrowhorizontol}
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
                      color: Colors.fontColor,
                    }}>
                    {LanguageSelected.endTime[languageKey]}
                  </Text>
                  <Text
                    style={{
                      fontFamily: Fonts.Regular,
                      fontSize: fontScale(12),
                      color: Colors.fontColor,
                    }}>
                    12:30 PM
                  </Text>
                </View>
              </View>
              <TouchableOpacity
                style={{
                  backgroundColor: Colors.lightblue,
                  paddingHorizontal: 10,
                  height: verticalScale(50),
                  borderRadius: radiusScale(10),
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '50%',
                }}>
                <Text
                  style={{
                    color: Colors.white,
                    fontFamily: Fonts.Medium,
                    fontSize: fontScale(12),
                  }}>
                  {LanguageSelected.viewPrescription[languageKey]}
                </Text>
              </TouchableOpacity>
            </View>
            <TouchableOpacity
            onPress={()=>setIsAboutDoctorModalVisible(true)
            }
              style={{
                backgroundColor: Colors.backGround,
                width: '100%',
                height: verticalScale(40),
                marginVertical: verticalScale(10),
                justifyContent: 'center',
                alignItems: 'center',
                borderRadius: radiusScale(10),
              }}>
              <Text
                style={{
                  fontFamily: Fonts.Medium,
                  color: Colors.lightblue,
                  fontSize: fontScale(10),
                }}>
                {LanguageSelected.knowUsMoreAboutDoctor[languageKey]}
              </Text>
            </TouchableOpacity>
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
  const getAllAppointment = () => {
    const data = {
      pageIndex: 0,
      pageSize: 100,
      status: selectedStatus,
      doctorId: 0,
      patientId: LoginPetientData?.id,
      clinicId: 0,
      type: '',
    };

    apointmentList(data);
  };
  return (
    <ImageBackground source={IMAGES.bg} style={styles.bg}>
      <View style={styles.mainContainer}>
        <View style={styles.header}>
          <Text style={styles.headerTxt}>
            {LanguageSelected.myAppointment[languageKey]}
          </Text>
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

          <FlatList
            data={apointmentListData}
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
        onRequestClose={() => setIsFilterModalVisible(false)}>
        <View style={styles.modalContainer}>
          <TouchableOpacity onPress={() => setIsFilterModalVisible(false)}>
            <Image
              resizeMode="contain"
              source={IMAGES.crossIcon}
              style={styles.cross}
            />
          </TouchableOpacity>
          <View style={styles.modalContent}>
            <Image
              resizeMode="contain"
              source={IMAGES.cancelImage}
              style={styles.cancelImage}
            />

            <Text
              style={{
                fontSize: fontScale(29),
                color: Colors.fontColor,
                fontFamily: Fonts.Bold,
              }}>
              {LanguageSelected.cancelAppointments[languageKey]}
            </Text>
            <Text
              style={{
                fontSize: fontScale(16),
                color: Colors.fontColor,
                fontFamily: Fonts.Medium,
                marginTop: verticalScale(10),
              }}>
              {LanguageSelected.validReasonForCancellation[languageKey]}
            </Text>
            <Text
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
              eyeicon={false} countrycode={undefined} countrycodeicon={undefined}            />
            <AppButton
              style={{marginTop: verticalScale(70)}}
              title={LanguageSelected.cancelAppointments[languageKey]}
              onPress={() => ''}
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
              source={IMAGES.crossIcon}
              style={styles.cross}
            />
          </TouchableOpacity>
          <View style={styles.modalContent}>
            <Image
              resizeMode="contain"
              source={IMAGES.doctorrating}
              style={styles.cancelImage}
            />

            <Text
              style={{
                fontSize: fontScale(29),
                color: Colors.fontColor,
                fontFamily: Fonts.Bold,
              }}>
              {LanguageSelected.knowUsMoreAboutDoctor[languageKey]}
            </Text>
            <Text
              style={{
                fontSize: fontScale(16),
                color: Colors.fontColor,
                fontFamily: Fonts.Medium,
                marginTop: verticalScale(10),
              }}>
              {LanguageSelected.giveStarRatingToDoctor[languageKey]}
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
              title={LanguageSelected.submit[languageKey]}
              onPress={() => ''}
            />
          </View>
        </View>
      </Modal>
      {loading && <Loader />}
    </ImageBackground>
  );
};

export default MyAppointment;
