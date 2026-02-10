import React, { useState, useEffect, useCallback } from 'react';
import { GiftedChat } from 'react-native-gifted-chat';
import firestore from '@react-native-firebase/firestore';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  Image,
  I18nManager,
} from 'react-native';
import { Loader } from '../../../../../components/modal';
import AppWrapper from '../../../../../components/AppWrapper';
import { Colors, Images } from '../../../../../assets';
import { capitalize } from '../../../../../utility/Helperfunction';
import { WindowWidth as wp, WindowHeight as hp } from '../../../../../assets';
import { useTranslation } from '../../../../../components/customhooks';

const PatientChatHistoryScreen = ({ route, navigation }) => {
  const t = useTranslation();
  const { appointmentId, currentUserId, currentUserName, otherUserName, image } =
    route.params;

  const chatId = String(appointmentId);
  const [messages, setMessages] = useState([]);

  // 🔹 Load messages in real-time
  useEffect(() => {
    const unsubscribe = firestore()
      .collection('chats')
      .doc(chatId)
      .collection('messages')
      .orderBy('createdAt', 'desc')
      .onSnapshot(snapshot => {
        const msgs = snapshot.docs.map(doc => {
          const data = doc.data();
          return {
            _id: doc.id,
            text: data.text,
            createdAt: data.createdAt?.toDate?.() || new Date(),
            user: {
              _id: String(data.user._id),
              name: data.user.name,
            },
          };
        });
        setMessages(msgs);
      });

    return () => unsubscribe();
  }, [chatId]);

  // 🔹 Send message
  const onSend = useCallback(async (newMessages = []) => {
    const msg = newMessages[0];

    const messageData = {
      text: msg.text,
      createdAt: new Date(),
      user: {
        _id: String(currentUserId),
        name: currentUserName,
      },
    };

    // Add to subcollection
    await firestore()
      .collection('chats')
      .doc(chatId)
      .collection('messages')
      .add(messageData);

    // Update chat doc with last message (for list screen)
    await firestore()
      .collection('chats')
      .doc(chatId)
      .set(
        {
          lastMessage: msg.text,
          lastMessageTime: new Date(),
        },
        { merge: true },
      );
  }, [chatId, currentUserId, currentUserName]);

  return (
    <AppWrapper>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backIconContainer}
            onPress={() => navigation.goBack()}>
            <Image
              source={Images.back_Icon}
              style={[
                styles.backIcon,
                { transform: [{ scaleX: I18nManager.isRTL ? -1 : 1 }] },
              ]}
            />
          </TouchableOpacity>

          <View style={styles.circle}>
            <Image
              source={image ? image : Images.doctor3}
              style={styles.profileImage}
              resizeMode="contain"
            />
          </View>

          <Text style={styles.headerTitle}>{capitalize(otherUserName)}</Text>
        </View>

        {/* 🔻 Chat View */}
        <GiftedChat
          messages={messages}
          onSend={msgs => onSend(msgs)}
          user={{
            _id: String(currentUserId),
            name: currentUserName,
          }}
          placeholder={t('TypeMessagePlaceholder')}
          isRTL={I18nManager.isRTL}
          textInputProps={{
            textAlign: I18nManager.isRTL ? 'right' : 'left',
            writingDirection: I18nManager.isRTL ? 'rtl' : 'ltr',
          }}
        />

        {messages.length === 0 && <Loader />}
      </View>
    </AppWrapper>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.white,
    paddingBottom: (hp * 3) / 100,
  },
  circle: {
    marginLeft: 5,
    padding: 5,
    borderWidth: 1,
    borderColor: Colors.white,
    borderRadius: (wp * 50) / 100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileImage: {
    width: (wp * 8) / 100,
    height: (wp * 8) / 100,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    backgroundColor: Colors.blue,
    borderBottomWidth: 1,
    borderColor: Colors.lightblue7,
  },
  backIconContainer: {
    padding: 5,
  },
  backIcon: {
    width: 24,
    height: 24,
    resizeMode: 'contain',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 10,
    color: Colors.white,
  },
});

export default PatientChatHistoryScreen;
