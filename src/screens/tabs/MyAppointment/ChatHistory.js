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
import { Colors, Images } from '../../../assets'; // <-- import your image icons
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
  } = route.params;
  const [selectedImage, setSelectedImage] = useState(null);

  const chatId = String(appointmentId);
  const [messages, setMessages] = useState([]);
  const t = useTranslation()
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
        // 'Send File': handlePickFile,
        Cancel: () => { },
      }}
    />
  );
  const onSend = useCallback(
    (messages = []) => {
      const msg = messages[0];
      const messageData = {
        _id: msg._id,
        text: msg.text || '', // text may be empty
        image: msg.image || '', // image may be empty
        file: msg.file || null, // file may exist
        createdAt: new Date(),
        user: {
          _id: String(currentUserId),
          name: currentUserName,
        },
      };

      // Save chat summary
      firestore()
        .collection('chats')
        .doc(chatId)
        .set(
          {
            appointmentId: chatId,
            participants: [String(currentUserId), String(otherUserId)],
            lastMessage:
              messageData.text ||
              (messageData.image
                ? '📷 Image'
                : messageData.file
                  ? '📄 File'
                  : ''),
            lastMessageTime: messageData.createdAt,
            doctorId: String(otherUserId),
            doctorName: otherUserName,
            patientId: String(currentUserId),
            patientName: currentUserName,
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
    [chatId],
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
        user: { _id: currentUserId, name: currentUserName },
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
        user: { _id: currentUserId, name: currentUserName },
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
            onPress={() => navigation.goBack()}>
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
              // source={image ? image : Images.doctor3}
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
            _id: String(currentUserId),
            name: currentUserName,
          }}
          placeholder={t('TypeMessagePlaceholder')}
          isRTL={I18nManager.isRTL}
          textInputProps={{
            textAlign: I18nManager.isRTL ? 'right' : 'left',
            writingDirection: I18nManager.isRTL ? 'rtl' : 'ltr',
          }}
          onSend={messages => onSend(messages)}
          renderActions={renderActions}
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
        {/* Full-screen Image Modal */}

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
