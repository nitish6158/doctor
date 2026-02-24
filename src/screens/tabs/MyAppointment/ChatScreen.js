import React, { useState, useEffect, useCallback } from 'react';
import { GiftedChat, Actions, Message } from 'react-native-gifted-chat';
import firestore from '@react-native-firebase/firestore';
import storage from '@react-native-firebase/storage';
import {
  Alert,
  Platform,
  TouchableOpacity,
  Text,
  Image,
  StyleSheet,
  View,
  I18nManager,
  BackHandler
} from 'react-native';
import { DocumentPicker } from '@react-native-documents/picker';
import { launchImageLibrary } from 'react-native-image-picker';
import RNFS from 'react-native-fs';
import FileViewer from 'react-native-file-viewer';
import { Colors, WindowWidth as wp, Images } from '../../../assets';
import { capitalize } from '../../../utility/Helperfunction';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from '../../../components/customhooks';

const ChatScreen = props => {
  const {
    appointmentId,
    currentUserId,
    currentUserName,
    otherUserId,
    otherUserName,
    image,
  } = props?.route.params;
  const chatId = String(appointmentId);
  const [messages, setMessages] = useState([]);
  const navigation = useNavigation();
  const t = useTranslation();
  // useEffect(() => {
  //   const unsubscribe = firestore()
  //     .collection('chats')
  //     .doc(chatId)
  //     .collection('messages')
  //     .orderBy('createdAt', 'desc')
  //     .onSnapshot(snapshot => {
  //       const msgs = snapshot.docs.map(doc => ({
  //         _id: doc.id,
  //         ...doc.data(),
  //         createdAt: doc.data().createdAt?.toDate?.() || new Date(),
  //       }));
  //       setMessages(msgs);
  //     });

  //   return () => unsubscribe();
  // }, [chatId]);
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
          { merge: true },
        );

      firestore()
        .collection('chats')
        .doc(chatId)
        .collection('messages')
        .add(messageData);
    },
    [chatId],
  );

  const handlePickImage = async () => {
    try {
      const result = await launchImageLibrary({ mediaType: 'photo' });
      const asset = result.assets?.[0];
      if (!asset) return;
      const fileUri =
        Platform.OS === 'ios' ? asset.uri.replace('file://', '') : asset.uri;

      const filename = fileUri.substring(fileUri.lastIndexOf('/') + 1);

      const ref = storage().ref(`chat_images/${filename}`);
      console.log('filename', ref);
      await ref.putFile(fileUri);
      const downloadURL = await ref.getDownloadURL();

      const imageMsg = {
        _id: `${Date.now()}`,
        createdAt: new Date(),
        user: { _id: currentUserId, name: currentUserName },
        image: downloadURL,
      };
      onSend([imageMsg]);
    } catch (err) {
      Alert.alert('Image Upload Failed', err.message);
    }
  };

  const handlePickFile = async () => {
    try {
      const res = await DocumentPicker.pickSingle();
      const fileSizeInMB = res.size / (1024 * 1024);
      if (fileSizeInMB > 5) {
        Alert.alert('File too large', 'Maximum size is 5 MB.');
        return;
      }

      const ref = storage().ref(`chat_files/${res.name}`);
      await ref.putFile(res.uri);
      const url = await ref.getDownloadURL();

      const fileMsg = {
        _id: `${Date.now()}`,
        createdAt: new Date(),
        user: { _id: currentUserId, name: currentUserName },
        file: {
          name: res.name,
          url,
          type: res.type,
        },
        text: `📎 ${res.name}`,
      };
      onSend([fileMsg]);
    } catch (err) {
      if (!DocumentPicker.isCancel(err)) {
        Alert.alert('File Upload Failed', err.message);
      }
    }
  };

  const renderActions = props => (
    <Actions
      {...props}
      options={{
        'Send Image': handlePickImage,
        'Send File': handlePickFile,
        Cancel: () => { },
      }}
    />
  );
  const renderMessage = props => {
    const { currentMessage } = props;

    if (currentMessage.image) {
      return (
        <TouchableOpacity onPress={() => { }}>
          <Image
            source={{ uri: currentMessage.image }}
            style={{ width: 200, height: 200, borderRadius: 10 }}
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
          <Text style={{ fontWeight: '600' }}>{currentMessage.file.name}</Text>
          <Text style={{ fontSize: 12, color: '#666' }}>Tap to open</Text>
        </TouchableOpacity>
      );
    }

    // ✅ Render default text message bubble if no image/file
    return <Message {...props} />;
  };

  useEffect(() => {
    const handleBack = () => {
      if (props?.embedded && props?.onClose) {
        props.onClose();
        return true; 
      }
      return false;
    };

    const subscription = BackHandler.addEventListener(
      'hardwareBackPress',
      handleBack
    );

    return () => subscription.remove();
  }, []);

  return (
    <View style={styles.container}>
      {/* <GiftedChat
      messages={messages}
      onSend={messages => onSend(messages)}
      user={{_id: String(currentUserId), name: currentUserName}}
      renderActions={renderActions}
      renderMessage={renderMessage}
    /> */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backIconContainer}
          // onPress={() => props?.navigation.goBack()}
          onPress={() => {
            if (props?.embedded && props?.onClose) {
              props.onClose();
            } else {
              navigation.goBack();
            }
          }}
        >
          <Image
            source={Images.back_Icon}
            style={[
              styles.backIcon,
              {
                transform: [{ scaleX: I18nManager.isRTL ? -1 : 1 }],
              },
            ]}
          />
        </TouchableOpacity>
        <View style={styles.circle}>
          <Image
            source={image ? image : Images.patientMale}
            style={styles.profileImage}
            resizeMode="contain"
          />
        </View>

        <Text style={styles.headerTitle}>{capitalize(otherUserName)}</Text>
      </View>
      <GiftedChat
        messages={messages}
        user={{
          _id: String(currentUserId), // 🔥 Must be same type
          name: currentUserName,
        }}
        onSend={messages => onSend(messages)}
        renderActions={renderActions}
        renderMessage={renderMessage}
        placeholder={t('TypeMessagePlaceholder')}
        isRTL={I18nManager.isRTL}
        textInputProps={{
          textAlign: I18nManager.isRTL ? 'right' : 'left',
          writingDirection: I18nManager.isRTL ? 'rtl' : 'ltr',
        }}
      />
    </View>
  );
};
const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.white,
    flex: 1,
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
    padding: 25,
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
export default ChatScreen;
