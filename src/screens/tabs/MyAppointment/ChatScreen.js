import React, {useState, useEffect, useCallback} from 'react';
import {GiftedChat} from 'react-native-gifted-chat';
import firestore from '@react-native-firebase/firestore';

const ChatScreen = ({route}) => {
  const {
    appointmentId, // this can be a number (e.g., 1, 2, 3)
    currentUserId,
    currentUserName,
  } = route.params;

  const chatId = String(appointmentId); // ✅ make sure it's a string

  const [messages, setMessages] = useState([]);

  useEffect(() => {
    const unsubscribe = firestore()
      .collection('chats')
      .doc(chatId)
      .collection('messages')
      .orderBy('createdAt', 'desc')
      .onSnapshot(snapshot => {
        const msgs = snapshot.docs.map(doc => ({
          _id: doc.id,
          ...doc.data(),
          createdAt: doc.data().createdAt.toDate(),
        }));

        setMessages(msgs);
      });

    return () => unsubscribe();
  }, [chatId]);

  const onSend = useCallback(
    (messages = []) => {
      const msg = messages[0];

      const messageData = {
        _id: msg._id,
        text: msg.text,
        createdAt: new Date(),
        user: {
          _id: currentUserId,
          name: currentUserName,
        },
      };

      // ✅ Store chat metadata to parent doc (for listing)
      firestore()
        .collection('chats')
        .doc(chatId)
        .set(
          {
            appointmentId: chatId,
            participants: [
              String(currentUserId),
              String(route.params.otherUserId),
            ],
            lastMessage: messageData.text,
            lastMessageTime: messageData.createdAt,
            doctorId: String(route.params.otherUserId),
            doctorName: route.params.otherUserName,
            patientId: String(currentUserId),
            patientName: currentUserName,
          },
          {merge: true},
        );

      // ✅ Add message to subcollection
      firestore()
        .collection('chats')
        .doc(chatId)
        .collection('messages')
        .add(messageData);
    },
    [chatId],
  );

  return (
    <GiftedChat
      messages={messages}
      onSend={messages => onSend(messages)}
      user={{
        _id: currentUserId,
        name: currentUserName,
      }}
    />
  );
};

export default ChatScreen;
