import React, {useState, useEffect} from 'react';
import {GiftedChat} from 'react-native-gifted-chat';
import firestore from '@react-native-firebase/firestore';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  Image,
  I18nManager,
} from 'react-native';
import {Loader} from '../../../components/modal';
import AppWrapper from '../../../components/AppWrapper';
import {Colors, Images} from '../../../assets'; // <-- import your image icons
import {capitalize} from '../../../utility/Helperfunction';
import {WindowWidth as wp, WindowHeight as hp} from '../../../assets';
const ChatHistory = ({route, navigation}) => {
  const {appointmentId, currentUserId, currentUserName, otherUserName, image} =
    route.params;

  const chatId = String(appointmentId);
  const [messages, setMessages] = useState([]);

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

  const onSend = useCallback(
    (messages = []) => {
      const msg = messages[0];
      const messageData = {
        _id: msg._id,
        text: msg.text || '',
        image: msg.image || '',
        file: msg.file || null,
        createdAt: new Date(),
        user: {
          _id: currentUserId,
          name: currentUserName,
        },
      };
      firestore()
        .collection('chats')
        .doc(chatId)
        .set(
          {
            appointmentId: chatId,
            participants: [String(currentUserId), String(otherUserId)],
            lastMessage:
              messageData.text || (messageData.image ? '📷 Image' : '📄 File'),
            lastMessageTime: messageData.createdAt,
            doctorId: String(currentUserId), // doctor is "other" user
            doctorName: currentUserName,
            patientId: String(otherUserId),
            patientName: otherUserName,
          },
          {merge: true},
        );

      firestore()
        .collection('chats')
        .doc(chatId)
        .collection('messages')
        .add(messageData);
    },
    [chatId],
  );

  const renderActions = props => (
    <Actions
      {...props}
      options={{
        'Send Image': handlePickImage,
        'Send File': handlePickFile,
        Cancel: () => {},
      }}
    />
  );

  const renderMessage = props => {
    const {currentMessage} = props;

    if (currentMessage.image) {
      return (
        <TouchableOpacity onPress={() => {}}>
          <Image
            source={{uri: currentMessage.image}}
            style={{width: 200, height: 200, borderRadius: 10}}
            resizeMode="cover"
          />
        </TouchableOpacity>
      );
    }

    if (currentMessage.file) {
      return (
        <TouchableOpacity
          onPress={async () => {
            try {
              const localPath = `${RNFS.DocumentDirectoryPath}/${currentMessage.file.name}`;
              const exists = await RNFS.exists(localPath);
              if (!exists) {
                await RNFS.downloadFile({
                  fromUrl: currentMessage.file.url,
                  toFile: localPath,
                }).promise;
              }
              await FileViewer.open(localPath);
            } catch (err) {
              Alert.alert('File Error', 'Unable to open file.');
            }
          }}
          style={{
            padding: 12,
            borderWidth: 1,
            borderColor: '#ccc',
            borderRadius: 6,
            backgroundColor: '#F3F3F3',
            maxWidth: '80%',
          }}>
          <Text style={{fontWeight: '600'}}>{currentMessage.file.name}</Text>
          <Text style={{fontSize: 12, color: '#666'}}>Tap to open</Text>
        </TouchableOpacity>
      );
    }

    // ✅ Render default text message bubble if no image/file
    return <Message {...props} />;
  };

  return (
    <AppWrapper>
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backIconContainer}
            onPress={() => navigation.goBack()}>
            <Image
              source={Images.back_Icon}
              style={[
                styles.backIcon,
                {
                  transform: [{scaleX: I18nManager.isRTL ? -1 : 1}],
                },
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
          user={{
            _id: String(currentUserId),
            name: currentUserName,
          }}
          // renderInputToolbar={() => null}
          // textInputProps={{editable: false}}
          onSend={messages => onSend(messages)}
          renderActions={renderActions}
          renderMessage={renderMessage}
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

export default ChatHistory;
