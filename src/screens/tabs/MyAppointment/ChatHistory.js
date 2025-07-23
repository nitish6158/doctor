import React, { useState, useEffect } from 'react';
import { GiftedChat } from 'react-native-gifted-chat';
import firestore from '@react-native-firebase/firestore';
import { StyleSheet, View } from 'react-native';
import { Loader } from '../../../components/modal';
import AppWrapper from '../../../components/AppWrapper';

const ChatHistory = ({ route, navigation }) => {
  const {
    appointmentId,
    currentUserId,
    currentUserName,
    otherUserName,
  } = route.params;

  const chatId = String(appointmentId);
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    navigation.setOptions({
      title: currentUserName,
    });
  }, [navigation, otherUserName]);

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

  return (
      <View style={styles.container}>
        <GiftedChat
          messages={messages}
          user={{
            _id: String(currentUserId),
            name: currentUserName,
          }}
          renderInputToolbar={() => null}
          textInputProps={{ editable: false }}
        />
        {messages.length === 0 && <Loader />}
      </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
});

export default ChatHistory;
