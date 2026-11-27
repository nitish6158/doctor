import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ImageBackground,
  FlatList,
  TouchableOpacity,
  Image,
  Pressable,
  I18nManager
} from 'react-native';

import { Images } from '../../../../../assets';
import {
  FloatingBackgroundCard,
  ListingCard,
} from '../../../../../components/card';
import { PatientChatStyles } from './PatientChatStyles';
import { useTranslation } from '../../../../../components/customhooks';
import firestore from '@react-native-firebase/firestore';
import moment from 'moment';
import { UpdateUserInfo, GetPatientAction } from '../../../../../Redux/actions';
import { connect } from 'react-redux';
import { Loader } from '../../../../../components/modal';
import { useLanguage } from '../../../../../context/LanguageContext';
import { FILE_BASE_URL } from '../../../../../Redux/config';
import AppWrapper from '../../../../../components/AppWrapper';
const PatientChatScreen = props => {
  const { appLanguage } = useLanguage();
  const [chatData, setChatData] = useState([]);
  const [chatLoading, setChatLoading] = useState(false);
  const t = useTranslation();
  const [refreshingChat, setRefreshingChat] = useState(false);
  const formatTimestamp = timestamp => {
    if (!timestamp?.seconds) return '';
    const date = new Date(
      timestamp.seconds * 1000 + timestamp.nanoseconds / 1000000,
    );
    return moment(date).format('DD MMM YYYY, h:mm A');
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
  useEffect(() => {
    fetchPatient()
  }, [props?.userId]);

  const openChat = data => {
    let tempId = String(Date.now)
    let appointmentData = {
      "id": tempId,
      "doctorResponse": props?.userData,
      "patientResponse": data
    }
    props.navigation.navigate('ChatHistory', {
      appointmentId: tempId,
      currentUserId: props?.userData?.id,
      image: data?.image,
      currentUserName: (props?.userData?.firstName + " " + props?.userData?.lastName),
      otherUserId: data?.id,
      otherUserName: data?.fullName,
      appointmentData: appointmentData,
      setIsSessionCompleted: () => { },
      completeAppointment: () => { },
    });
  };

  const renderChatItem = ({ item }) => (
    <ListingCard>
      <Pressable onPress={() => openChat(item)}>
        <View style={PatientChatStyles.listItem}>
          <Image
            source={
              item?.image
                ? { uri: FILE_BASE_URL + item.image }
                : item?.gender?.toLowerCase() === 'male'
                  ? Images.patientMale
                  : Images.patientFeMale
            }
            style={PatientChatStyles.profileImage}
            resizeMode="contain"
          />
          <View style={PatientChatStyles.textContainer}>
            <Text style={PatientChatStyles.nameText}>{item.fullName}</Text>
            <Text numberOfLines={1} style={PatientChatStyles.subText}>
              {item.email}
            </Text>
            <Text numberOfLines={1} style={PatientChatStyles.subText}>
              {t('dateOfBirth')} {" : "}{item.dateOfBirth}
            </Text>
            <Text style={PatientChatStyles.subText}>{item.date}</Text>
          </View>
          <View
            style={PatientChatStyles.iconWrapper}
            onPress={() => openChat(item)}>
            <Image source={Images.icon_chat2} style={PatientChatStyles.icon} />
          </View>
        </View>
      </Pressable>
    </ListingCard>
  );

  const refreshChatHistory = () => {
    setRefreshingChat(true);
    setRefreshingChat(false);
  };
  useEffect(() => { console.log(props?.patientsData?.patientResponseList) }, [props?.patientsData?.patientResponseList])
  return (
    <AppWrapper>
    <ImageBackground
      source={Images.backgroundImage}
      style={PatientChatStyles.background}
      resizeMode="cover">

      {/* <View style={PatientChatStyles.topView}>
        <TouchableOpacity
          style={PatientChatStyles.tabNameContainer1}
          onPress={() => props.navigation.goBack()}>
          <Image source={Images.back_Icon} style={[PatientChatStyles.backIcon,
          {
            transform: [
              {
                scaleX: I18nManager.isRTL ? -1 : 1,
              },
            ],
          },
          ]} />
        </TouchableOpacity>
        <View style={PatientChatStyles.tabNameContainer}>
          <Text style={PatientChatStyles.tabName}>{t('MyPatient')}</Text>
        </View>
      </View> */}
      <View style={PatientChatStyles.header123}>
        <View style={PatientChatStyles.header5123}>
          <TouchableOpacity
            style={PatientChatStyles.backIconContainer123}
            onPress={() => {
              props.navigation.goBack();
            }}>
            <Image
              source={Images.back_Icon}
              style={[
                PatientChatStyles.backIcon123,
                {
                  transform: [
                    {
                      scaleX: I18nManager.isRTL ? -1 : 1
                    }
                  ]
                }
              ]}
            />
          </TouchableOpacity>
          <View style={PatientChatStyles.centerContainer123}>
            <Text style={PatientChatStyles.tabName123}>{t('MyPatient')}</Text>
          </View>
        </View>
      </View>

      <View style={PatientChatStyles.bottomView}>
        <FloatingBackgroundCard>
          {props?.patientsData?.patientResponseList?.length > 0 && (
            <FlatList
              data={props?.patientsData?.patientResponseList}
              renderItem={renderChatItem}
              keyExtractor={(item, index) =>
                item.id?.toString() ?? `key-${index}`
              }
              contentContainerStyle={{ alignItems: 'center' }}
              showsVerticalScrollIndicator={false}
              refreshing={refreshingChat}
              onRefresh={refreshChatHistory}
            />
          )}

          {!props?.loading && (!props.patientsData || props?.patientsData?.patientResponseList?.length === 0) && (
            <View style={PatientChatStyles.NoDataFoundContainer}>
              <Image
                source={Images.nodatafound}
                style={PatientChatStyles.NoDataFound}
                resizeMode="contain"
              />
            </View>
          )}
        </FloatingBackgroundCard>
      </View>
      <Loader visible={props?.loading} />
    </ImageBackground>
    </AppWrapper>
  );
};

const mapStateToProps = state => {
  return {
    userData: state.authReducer.userData,
    GlobalSelectedClinicId: state.authReducer.selectedClinicId,
    GlobalSelectedClinicName: state.authReducer.selectedClinicName,
    userId: state.authReducer.userId,
    patientsData: state.HomeReducer.patientsData,
    loading: state.HomeReducer.loading,
  };
};

const mapDispatchToProps = {
  UpdateUserInfo,
  GetPatientAction,
};

export default connect(mapStateToProps, mapDispatchToProps)(PatientChatScreen);