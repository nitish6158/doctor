import React, { useState, useEffect, useCallback } from 'react';
import { GiftedChat, Actions, Message } from 'react-native-gifted-chat';
import firestore from '@react-native-firebase/firestore';
import {
  I18nManager,
  Alert,
  Platform,
  TouchableOpacity,
  Text,
  Image,
  StyleSheet,
  View,
  BackHandler,
  Linking,
  Modal,
} from 'react-native';
import { Loader } from '../../../components/modal';
import AppWrapper from '../../../components/AppWrapper';
import { Colors, Fonts, Images, ResponsiveFont } from '../../../assets'; // <-- import your image icons
import { capitalize } from '../../../utility/Helperfunction';
import { WindowWidth as wp, WindowHeight as hp } from '../../../assets';
import ImageViewing from 'react-native-image-viewing';

import DocumentPicker from '@react-native-documents/picker';
import { launchImageLibrary } from 'react-native-image-picker';
import RNFS from 'react-native-fs';
import { Image as ImageCompressor } from 'react-native-compressor';
import FileViewer from 'react-native-file-viewer';
import { useTranslation } from '../../../components/customhooks';

const ChatHistory = ({ route, navigation }) => {
  const {
    appointmentId,
    currentUserId,
    currentUserName,
    otherUserName,
    otherUserId,
    image,
    backHandller,
    appointmentData
  } = route.params;
  console.log('VAISHANVI', route.params)
  const [selectedImage, setSelectedImage] = useState(null);

  const generateChatId = (id1, id2) => {
    const sortedIds = [String(id1), String(id2)].sort();
    return `${sortedIds[0]}_${sortedIds[1]}`;
  };

  const doctorName = appointmentData?.doctorResponse?.firstName + " " + appointmentData?.doctorResponse?.lastName;
  const doctorId = String(appointmentData?.doctorResponse?.id);
  const patientName =  appointmentData?.patientResponse?.fullName;
  const patientId = String(appointmentData?.patientResponse?.id);

  const chatId = generateChatId(doctorId, patientId); const [messages, setMessages] = useState([]);
  const t = useTranslation()
    useEffect(() => {
    const backAction = () => {
      if (backHandller) backHandller();
      else if (navigation?.canGoBack()) navigation.goBack();
      return true;
    };
    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      backAction,
    );
    return () => backHandler.remove();
  }, [backHandller, navigation]);

  const handleBackPress = () => {
    if (backHandller) backHandller();
    else if (navigation?.canGoBack()) navigation.goBack();
  };
  useEffect(() => {
    console.log('=================================');
    console.log('💬 CHAT SCREEN OPENED');
    console.log('Generated Chat ID:', chatId);
    console.log('Current User:', doctorId);
    console.log('Other User:', patientId);
    console.log('=================================');
  }, []);
  useEffect(() => {
    const unsubscribe = firestore()
      .collection('chats')
      .doc(chatId)
      .collection('messages')
      .orderBy('createdAt', 'desc')
      .onSnapshot(snapshot => {
        console.log('📡 Listening on chatId:', chatId);
        console.log('📡 Total messages fetched:', snapshot.docs.length);
        const msgs = snapshot.docs.map(doc => {
          console.log('📩 Incoming Message ID:', doc.id);
          const data = doc.data();
          return {
            _id: doc.id,
            text: data.text,
            image: data.image || '',
            file: data.file || null,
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
  const renderActions = props => (
    <Actions
      {...props}
      options={{
        'Send Image': handlePickImage,
        Cancel: () => { },
      }}
    />
  );
  const onSend = useCallback(
    (messages = []) => {
      const msg = messages[0];
      console.log('======================');
      console.log('📤 SENDING MESSAGE');
      console.log('Chat ID:', chatId);
      console.log('From User:', doctorId, doctorName);
      console.log('To User:', patientId, patientName);
      console.log('Raw Message Object:', msg);
      console.log('======================');
      const messageData = {
        _id: msg._id,
        text: msg.text || '', // text may be empty
        image: msg.image || '', // image may be empty
        file: msg.file || null, // file may exist
        createdAt: firestore.FieldValue.serverTimestamp(),
        user: {
          _id: String(doctorId),
          name: doctorName,
        },
      };
      console.log('📦 Final Message Payload:', messageData);
      // Save chat summary
      firestore()
        .collection('chats')
        .doc(chatId)
        .set(
          {
            appointmentId: chatId,
            participants: {
              [doctorId]: true,
              [patientId]: true,
            },
            lastMessage:
              messageData.text ||
              (messageData.image
                ? '📷 Image'
                : messageData.file
                  ? '📄 File'
                  : ''),
            lastMessageTime: messageData.createdAt,
            doctorId: doctorId,
            doctorName: doctorName,
            patientId: patientId,
            patientName: patientName,
          },
          { merge: true },
        );

      // Save message to Firestore
      firestore()
        .collection('chats')
        .doc(chatId)
        .collection('messages')
        .add(messageData);

      // Immediately update UI
      setMessages(previous => GiftedChat.append(previous, [messageData]));
    },
    [chatId, doctorName, doctorName, patientId, patientName],
  );

  const handlePickImage = async () => {
    try {
      console.log('Selecting image...');
      const result = await launchImageLibrary({ mediaType: 'photo' });
      const asset = result.assets?.[0];
      console.log('Selected asset:', asset);
      if (!asset) return;

      // Compress image
      const compressedUri = await ImageCompressor.compress(asset.uri, {
        compressionMethod: 'auto',
        quality: 0.5,
      });
      console.log('Compressed URI:', compressedUri);
      // Convert to base64
      const base64Data = await RNFS.readFile(
        compressedUri.replace('file://', ''),
        'base64',
      );
      console.log('Base64 data length:', base64Data.length);
      const base64String = `data:${asset.type || 'image/jpeg'
        };base64,${base64Data}`;

      // Check size limit
      const fileSizeMB = base64String.length / (1024 * 1024);
      if (fileSizeMB > 1) {
        Alert.alert(
          'Error',
          'Image is too large. Please choose a smaller one.',
        );
        return;
      }

      // Send as base64 image
      const imageMsg = {
        _id: `${Date.now()}`,
        createdAt: new Date(),
        user: { _id: doctorId, name: doctorName },
        image: base64String,
      };
      onSend([imageMsg]);
    } catch (error) {
      console.log('Image Upload Error:', error);
      Alert.alert('Image Upload Failed', error.message);
    }
  };

  const handlePickFile = async () => {
    try {
      const result = await DocumentPicker.pickSingle({
        type: [DocumentPicker.types.allFiles],
      });

      if (!result) return;

      const base64Data = await RNFS.readFile(
        result.uri.replace('file://', ''),
        'base64',
      );
      const base64String = `data:${result.type};base64,${base64Data}`;

      const fileSizeMB = base64String.length / (1024 * 1024);
      if (fileSizeMB > 2) {
        Alert.alert('Error', 'File is too large (max 2 MB)');
        return;
      }

      const fileMsg = {
        _id: `${Date.now()}`,
        createdAt: new Date(),
        user: { _id: doctorId, name: doctorName },
        file: {
          name: result.name,
          uri: base64String,
          type: result.type,
        },
      };

      onSend([fileMsg]);
    } catch (err) {
      if (DocumentPicker.isCancel(err)) {
        console.log('File picking cancelled');
      } else {
        console.log('File picking error:', err);
        Alert.alert('File Error', err.message);
      }
    }
  };

  return (
    <AppWrapper>
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backIconContainer}
            onPress={() => handleBackPress()}>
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
            <Text style={styles.profileImage}>{patientName?.trim()?.charAt(0)?.toUpperCase()}</Text>
          </View>
          <Text style={styles.headerTitle}>{capitalize(patientName)}</Text>
        </View>

        <GiftedChat
          messages={messages}
          user={{
            _id: doctorId,
            name: doctorName,
          }}
          placeholder={t('TypeMessagePlaceholder')}
          isRTL={I18nManager.isRTL}
          textInputProps={{
            textAlign: I18nManager.isRTL ? 'right' : 'left',
            writingDirection: I18nManager.isRTL ? 'rtl' : 'ltr',
          }}
          onSend={messages => onSend(messages)}
          renderMessageImage={props => {
            const uri = props.currentMessage.image;
            return (
              <TouchableOpacity
                activeOpacity={0.9}
                onPress={() => {
                  if (uri && uri.startsWith('data:image')) {
                    setSelectedImage(uri);
                  } else {
                    Alert.alert('Error', 'Invalid image format or URI.');
                  }
                }}>
                <Image
                  source={{ uri }}
                  style={{ width: 200, height: 200, borderRadius: 10 }}
                  resizeMode="cover"
                />
              </TouchableOpacity>
            );
          }}
          renderMessage={props => {
            const { currentMessage } = props;

            if (currentMessage.file) {
              const { name, uri, type } = currentMessage.file;
              const isPdf = type && type.includes('pdf');

              return (
                <TouchableOpacity
                  onPress={async () => {
                    try {
                      if (uri && uri.startsWith('data:')) {
                        const base64Data = uri.split(',')[1];
                        const ext = name.split('.').pop() || 'pdf';
                        const localPath = `${RNFS.CachesDirectoryPath
                          }/${Date.now()}.${ext}`;

                        await RNFS.writeFile(localPath, base64Data, 'base64');
                        const finalPath =
                          Platform.OS === 'ios'
                            ? localPath
                            : `file://${localPath}`;

                        await FileViewer.open(finalPath, {
                          showOpenWithDialog: true,
                        });
                      } else {
                        Alert.alert('Invalid file path');
                      }
                    } catch (error) {
                      console.log('Error opening file:', error);
                      Alert.alert(
                        'Error',
                        'Unable to open this file. Please check if an app is installed.',
                      );
                    }
                  }}
                  style={{
                    padding: 12,
                    borderWidth: 1,
                    borderColor: '#ccc',
                    borderRadius: 6,
                    backgroundColor: '#F3F3F3',
                    maxWidth: '80%',
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 8,
                  }}>
                  <Image
                    source={isPdf ? Images.pdfIcon : Images.fileIcon}
                    style={{ width: 24, height: 24 }}
                  />
                  <View>
                    <Text style={{ fontWeight: '600' }}>{name}</Text>
                    <Text style={{ fontSize: 12, color: '#666' }}>
                      Tap to open
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            }

            return <Message {...props} />;
          }}
        />

        {selectedImage && (
          <ImageViewing
            images={[{ uri: selectedImage }]}
            imageIndex={0}
            visible={true}
            onRequestClose={() => setSelectedImage(null)}
            presentationStyle="overFullScreen" // <-- helps Android
          />
        )}

        {messages.length === 0 && <Loader />}
      </View>
    </AppWrapper>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingBottom: (hp * 3) / 100,
  },
  circle: {
    marginLeft: 5,
    width: 40,
    height: 40,
    borderRadius: 30,
    borderWidth: 1,
    borderColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center'
  },
  profileImage: {
    color: Colors.white,
    fontFamily: Fonts.Bold,
    fontSize: ResponsiveFont(22)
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
