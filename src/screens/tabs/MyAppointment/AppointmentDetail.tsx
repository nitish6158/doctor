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

import {useTranslation} from '../../../components/customhooks';
import {Loader} from '../../../components/modal';
import moment from 'moment';
import {connect} from 'react-redux';
import {AppointmentData} from '../../../Redux/actions';

const SESSION_ID =
  '1_MX5hYjMyN2YyZS1hODZlLTRhMDQtYmZjZC0wYWM0MWM0MzFhZDJ-fjE3MjI5NDQ2Mjk4MDB-VDllWVdGOGRtUnZ2emlRcnhZMHhqcENWfn5-';
const TOKEN =
  'eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9.eyJhcHBsaWNhdGlvbl9pZCI6ImFiMzI3ZjJlLWE4NmUtNGEwNC1iZmNkLTBhYzQxYzQzMWFkMiIsImV4cCI6MTcyMzAzMTAzMiwicm9sZSI6InB1Ymxpc2hlciIsInNlc3Npb25faWQiOiIxX01YNWhZak15TjJZeVpTMWhPRFpsTFRSaE1EUXRZbVpqWkMwd1lXTTBNV00wTXpGaFpESi1makUzTWpJNU5EUTJNams0TURCLVZEbGxXVmRHT0dSdFVuWjJlbWxSY25oWk1IaHFjRU5XZm41LSIsInNjb3BlIjoic2Vzc2lvbi5jb25uZWN0IiwiaWF0IjoxNzIyOTQ0NjMyLCJqdGkiOiJmZDFmM2Y3ZC00NDZhLTQ4ZDItOGI0YS1hODI5NmU5ZjMwNjcifQ.sOmLd6htQW5s2EvBB59XQ55OB4gI2lAB4_StBu4t7SxIK2_YQ5v4dv6WQYrC0nTkxeQeS51QnCsKcoVjBF6n1gXgS9uFg3Im2vQf-MoNyAGHouf-XWC5cgwsw-M1z_S1Nnxt-PsbaYkbV2rj1DnqkSlZvWheUYJYldkvu0zJkP8j_9p7P3WQ1JwfLfmRrjyGJiTHaO3wCVWOxOIpj6WFEdIvdyN16aH6UMqozHfzjvUCsfeW-TwbmbCmsddVO6kVkaZ82R6Fb7jx7U6e-P3JBPULsnoZj17qRq-9piUnYHBpRB5gd68eKqJPk1TB-OV5psi3YWW1ra3pW8pa7vtb9g';

const AppointmentDetail: React.FC<MyAppointmentInterface> = props => {
  const t = useTranslation();
  const item = props?.route?.params?.item;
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
  const [isFilterModalVisible, setIsFilterModalVisible] = useState(false);
  const [isAboutDoctorModalVisible, setIsAboutDoctorModalVisible] =
    useState(false);
  const [reasion, setReasion] = useState('');

  return (
    <ImageBackground source={Images.backgroundImage} style={styles.bg}>
      <View style={styles.mainContainer}>
        <View style={styles.header}>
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
        </View>
        <ScrollView
          showsVerticalScrollIndicator={false}
          style={styles.subContainer}>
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
                    |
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
          </View>
          {tabs.map((item, index) => (
            <View
              style={styles.questioncard}
              key={index}>
                <View style={{flexDirection:"row",alignItems:"center"}}>
                <View
                  style={styles.indexview}>
                  <Text
                    style={styles.indextext}>
                    {index + 1}
                  </Text>
                </View>
              <Text
                style={styles.questiontext}>
             
                {item.question}
              </Text>
              
              </View>
              <Text style={styles.answertext}> {item.answer}</Text>
            </View>
          ))}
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
      {props.loading && <Loader />}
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
    loading: state.appointmentReducer?.loading,
  };
};

const mapDispatchToProps = {
  AppointmentData,
};
export default connect(mapStateToProps, mapDispatchToProps)(AppointmentDetail);
