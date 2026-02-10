import React, {useEffect, useState} from 'react';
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

import {Images} from '../../../../../assets';
import {
  FloatingBackgroundCard,
  ListingCard,
} from '../../../../../components/card';
import {PatientChatStyles} from './PatientChatStyles';
import {useTranslation} from '../../../../../components/customhooks';
import firestore from '@react-native-firebase/firestore';
import moment from 'moment';
import {UpdateUserInfo} from '../../../../../Redux/actions';
import {connect} from 'react-redux';
import {Loader} from '../../../../../components/modal';

const PatientChatScreen = props => {
  const [chatData, setChatData] = useState([]);
  const [chatLoading, setChatLoading] = useState(true);
  const t = useTranslation();
  const [refreshingChat, setRefreshingChat] = useState(false);
  const formatTimestamp = timestamp => {
    if (!timestamp?.seconds) return '';
    const date = new Date(
      timestamp.seconds * 1000 + timestamp.nanoseconds / 1000000,
    );
    return moment(date).format('DD MMM YYYY, h:mm A');
  };
  useEffect(() => {
    if (!props?.userId) return;

    const unsubscribe = firestore()
      .collection('chats')
      .where('participants', 'array-contains', String(props?.userId))
      .orderBy('lastMessageTime', 'desc')
      .onSnapshot(
        snapshot => {
          const chatList = snapshot.docs.map(doc => {
            const data = doc.data();
            return {
              id: doc.id,
              appointmentId: data.appointmentId,
              doctorId: data.doctorId,
              patientId: data.patientId,
              doctorName: data.doctorName,
              patientName: data.patientName,
              lastMessage: data.lastMessage,
              date: formatTimestamp(data.lastMessageTime),
              image: Images.doctorImage,
            };
          });

          setChatData(chatList);
          setChatLoading(false);
        },
        error => {
          console.error('Firestore error:', error);
          setChatLoading(false);
        },
      );

    return () => unsubscribe();
  }, [props?.userId]);

  const openChat = chat => {
    const currentUserName =
      chat.patientId === props.userId ? chat.patientName : chat.doctorName;
    const otherUserName =
      chat.patientId === props.userId ? chat.doctorName : chat.patientName;
    const otherUserId =
      chat.patientId === props.userId ? chat.doctorId : chat.patientId;

    props.navigation.navigate('ChatHistory', {
      appointmentId: chat.appointmentId,
      currentUserId: props?.userId,
      image: chat.image,
      currentUserName,
      otherUserId,
      otherUserName,
    });
  };

  const renderChatItem = ({item}) => (
    <ListingCard>
      <Pressable onPress={() => openChat(item)}>
        <View style={PatientChatStyles.listItem}>
          <Image
            source={item.image}
            style={PatientChatStyles.profileImage}
            resizeMode="contain"
          />
          <View style={PatientChatStyles.textContainer}>
            <Text style={PatientChatStyles.nameText}>{item.patientName}</Text>
            <Text numberOfLines={1} style={PatientChatStyles.subText}>
              {item.lastMessage}
            </Text>
            <Text style={PatientChatStyles.subText}>{item.date}</Text>
          </View>
          <TouchableOpacity
            style={PatientChatStyles.iconWrapper}
            onPress={() => openChat(item)}>
            <Image source={Images.icon_chat2} style={PatientChatStyles.icon} />
          </TouchableOpacity>
        </View>
      </Pressable>
    </ListingCard>
  );

  const refreshChatHistory = () => {
    setRefreshingChat(true);

    firestore()
      .collection('chats')
      .where('participants', 'array-contains', String(props?.userId))
      .orderBy('lastMessageTime', 'desc')
      .get()
      .then(snapshot => {
        const chatList = snapshot.docs.map(doc => {
          const data = doc.data();
          return {
            id: doc.id,
            appointmentId: data.appointmentId,
            doctorId: data.doctorId,
            patientId: data.patientId,
            doctorName: data.doctorName,
            patientName: data.patientName,
            lastMessage: data.lastMessage,
            date: formatTimestamp(data.lastMessageTime),
            image: Images.doctorImage,
          };
        });
        setChatData(chatList);
      })
      .catch(error => {
        console.error('Refresh chat error:', error);
      })
      .finally(() => {
        setRefreshingChat(false);
      });
  };

  return (
    <ImageBackground
      source={Images.backgroundImage}
      style={PatientChatStyles.background}
      resizeMode="cover">
      <View style={PatientChatStyles.topView}>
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
      </View>

      <View style={PatientChatStyles.bottomView}>
        <FloatingBackgroundCard>
          {chatData?.length > 0 && (
            <FlatList
              data={chatData}
              renderItem={renderChatItem}
              keyExtractor={(item, index) =>
                item.id?.toString() ?? `key-${index}`
              }
              contentContainerStyle={{alignItems: 'center'}}
              showsVerticalScrollIndicator={false}
              refreshing={refreshingChat}
              onRefresh={refreshChatHistory}
            />
          )}

          {!chatLoading && chatData?.length === 0 && (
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
      <Loader visible={chatLoading} />
    </ImageBackground>
  );
};

const mapStateToProps = state => {
  return {
    userData: state.authReducer.userData,
    GlobalSelectedClinicId: state.authReducer.selectedClinicId,
    GlobalSelectedClinicName: state.authReducer.selectedClinicName,
    userId: state.authReducer.userId,
  };
};

const mapDispatchToProps = {
  UpdateUserInfo,
};

export default connect(mapStateToProps, mapDispatchToProps)(PatientChatScreen);