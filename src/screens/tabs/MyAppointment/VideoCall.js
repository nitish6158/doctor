import React, { useEffect, useState, useRef } from 'react';
import {
  SafeAreaView,
  StyleSheet,
  Button,
  PermissionsAndroid,
  Platform,
  View,
  TouchableOpacity,
  Text,
  Alert,
  Image,
  BackHandler,
  AppState,
  Modal,
  ImageBackground
} from 'react-native';
import { OTSession, OTPublisher, OTSubscriber } from 'opentok-react-native';
import { Colors } from '../../../assets';
import { Images } from '../../../assets';
import { verticalScale, horizontalScale } from '../../../utility/DimensionConstant';
import ChatHistory from './ChatHistory';
import FloatingChatHeader from './SwipeHeader';
import { CallCutWarning } from './callCutWarning';
import AppWrapper from '../../../components/AppWrapper';
import { FILE_BASE_URL } from '../../../Redux/config';
import { useTranslation } from '../../../components/customhooks';
var appId = '391d4ba5-97f1-4426-b14f-472a943182c7';
var sessionId =
  '1_MX4xNmRjM2Y3Ni0zMGM1LTRkOGEtYWI0ZS1mM2NhMDIyZTgzNWN-fjE3NDY1MzIxMzg2Nzh-dThQVDU0ZVBGcFFnb1pqeXgxRlgwN0Frfn5-';
var token =
  'eyJhbGciOiJSUzI1NiJ9.eyJhcHBsaWNhdGlvbl9pZCI6IjE2ZGMzZjc2LTMwYzUtNGQ4YS1hYjRlLWYzY2EwMjJlODM1YyIsImlhdCI6MTc0NjUzMjEzOSwianRpIjoiMTZkYzNmNzYtMzBjNS00ZDhhLWFiNGUtZjNjYTAyMmU4MzVjIiwic2NvcGUiOiJzZXNzaW9uLmNvbm5lY3QiLCJzZXNzaW9uX2lkIjoiMV9NWDR4Tm1Sak0yWTNOaTB6TUdNMUxUUmtPR0V0WVdJMFpTMW1NMk5oTURJeVpUZ3pOV04tZmpFM05EWTFNekl4TXpnMk56aC1kVGhRVkRVMFpWQkdjRkZuYjFwcWVYZ3hSbGd3TjBGcmZuNS0iLCJyb2xlIjoicHVibGlzaGVyIiwiaW5pdGlhbF9sYXlvdXRfY2xhc3NfbGlzdCI6IiJ9.i7C2DcGGPzoGrP0R7CDViXOWhGYU9q0zN6CyWpB0obqS4sfHOko40K2XDCWZr6dzv_JtGMuW8RN30WdSkbtz9N3wcZ8heE3IEWZJWEFKmFlB7Z50aRMjusKWvCEfN5wfnfZjhyBmgL3JRlJJRxvzBnkJUVodLhfBZC9EjsZhpNQ428xq7F9w4F5DFWrB1Qlak-_kLWCMQLYgiX9uaKQ8kA1y3exLZS5tjLUNUL4GVIceaOEy1b_hu8NMVcZ58xZFURYcORftzdVZAKTkLSYqjMeB1lmviP5IuRM55c0Z09RvrN_VMw0-ZsF7JIAAcsluwmXump5yVpNOHQ0A-Az1mw';
const VideoCall = props => {
  const t = useTranslation();
  const { session, completeAppointment, appointmentData } = props.route.params;
  const [sessionKey, setSessionKey] = useState(Date.now());
  console.log('VAISHNAVI', session, completeAppointment, appointmentData);
  const [confirmModalOn, setConfirmModalOn] = useState(false);
  const [connected, setConnected] = useState(false);
  const [publishVideo, setPublishVideo] = useState(true);
  const [muted, setMuted] = useState(false);
  const [cameraPosition, setCameraPosition] = useState('front');
  const [sessionStream, setSessionStream] = useState(false);
  const [publisherStrem, setPublisherStrem] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [timewatch, setTimewatch] = useState(false);
  const [reversetimer, setReversetimer] = useState(
    session.sessionRemainingTime == null ? 2700 : session.sessionRemainingTime,
  );

  const [Timerstart, setTimerstart] = useState(false);
  const timerRef = useRef(reversetimer);
  useEffect(() => {
    timerRef.current = reversetimer;
  }, [reversetimer]);
  console.log('reversetimer', reversetimer);
  useEffect(() => {
    requestPermissions();
  }, []);
  useEffect(() => {
    const handleBackPress = () => {
      setConfirmModalOn(true); // show warning modal instead of exiting
      return true; // prevent default back action
    };

    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      handleBackPress,
    );

    return () => backHandler.remove();
  }, []);

  const formatTime = seconds => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };
  const destroy = async () => {
    setSessionKey(Date.now());
    props.navigation.pop(2);
  };
  const sessionEventHandlers = {
    streamCreated: event => {
      console.log('Stream created!', event);
      setSessionStream(true);
    },
    streamDestroyed: event => {
      console.log('Stream destroyed!', event);
      destroy();

      setSessionStream(false);
    },
    error: error => {
      console.log('Session error:', error);
      Alert.alert('Session Error', error.message);
      setSessionStream(false);
    },
  };

  const publisherEventHandlers = {
    streamCreated: event => {
      console.log('Publisher stream created!', event);
      setPublisherStrem(true);
    },
    error: error => {
      console.log('Publisher error:', error);
      setPublisherStrem(false);
    },
  };

  const subscriberEventHandlers = {
    connected: event => {
      console.log('Subscriber connected!', event);
      setSessionStream(true);
      setTimerstart(true);
    },
    disconnected: event => {
      console.log('Subscriber disconnected!', event);
      setPublisherStrem(false);
      setSessionStream(false);
    },
    error: error => {
      console.log('Subscriber error:', error);
      Alert.alert('Subscriber Error', error.message);
      setPublisherStrem(false);
    },
  };

  const requestPermissions = async () => {
    try {
      if (Platform.OS === 'android') {
        const granted = await PermissionsAndroid.requestMultiple([
          PermissionsAndroid.PERMISSIONS.CAMERA,
          PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
        ]);

        const cameraGranted =
          granted[PermissionsAndroid.PERMISSIONS.CAMERA] ===
          PermissionsAndroid.RESULTS.GRANTED;
        const audioGranted =
          granted[PermissionsAndroid.PERMISSIONS.RECORD_AUDIO] ===
          PermissionsAndroid.RESULTS.GRANTED;

        if (!cameraGranted || !audioGranted) {
          console.log('Permissions not granted');
        }
      }
    } catch (err) {
      console.warn(err);
    }
  };


  const handleEndCall = async () => {
    setConnected(false);
    setPublishVideo(false);
    destroy();
    completeAppointment()
  };

  const checkOnConfirm = () => {
    setConfirmModalOn(true)
  }

  const handleSwitchCamera = () => {
    setCameraPosition(cameraPosition == 'front' ? 'back' : 'front');
  };

  const handleMuteUnmute = () => {
    setMuted(!muted);
  };

  const handleToggleVideo = () => {
    setPublishVideo(!publishVideo);
  };
  return (
    <AppWrapper>
      <SafeAreaView style={styles.safeArea}>
        <ImageBackground
          source={Images.login_background}
          style={styles.background}
          resizeMode="cover"
        >
          <View style={styles.container}>

            <View style={styles.callInfoContainer}>
              <Image
                source={
                  appointmentData?.patientResponse?.image
                    ? { uri: FILE_BASE_URL + appointmentData.patientResponse.image }
                    : appointmentData?.patientResponse?.gender?.toLowerCase() === 'male'
                      ? Images.patientMale
                      : Images.patientFeMale
                }
                style={styles.doctorImage}
              />

              <Text style={styles.doctorName}>
                {appointmentData?.patientResponse?.fullName || t('patient')}
              </Text>

              <Text style={styles.callStatus}>
                {sessionStream ? t('callStatusConnected') : t("waitingForPatientToJoin")}
              </Text>
            </View>

            <OTSession
              key={sessionKey}
              apiKey={appId}
              sessionId={session.sessionIdTokBox}
              token={session.tokBoxTokenPublisher}
              eventHandlers={sessionEventHandlers}>
              <View style={styles.splitContainer}>
                <OTPublisher
                  style={styles.publisher}
                  eventHandlers={publisherEventHandlers}
                  properties={{
                    publishAudio: !muted,
                    publishVideo: publishVideo,
                    cameraPosition: cameraPosition,
                  }}
                />
                <OTSubscriber
                  style={[styles.subscriber, StyleSheet.absoluteFill]}
                  eventHandlers={{
                    connected: subscriberEventHandlers.connected,
                    disconnected: subscriberEventHandlers.disconnected,
                    error: subscriberEventHandlers.error,
                  }}
                />
              </View>
            </OTSession>

            <View style={styles.buttonContainer}>
              <TouchableOpacity onPress={() => { setConfirmModalOn(true) }}>
                <Image style={styles.icon} source={Images.cut} />
              </TouchableOpacity>
              <TouchableOpacity onPress={handleSwitchCamera}>
                <Image style={styles.icon} source={Images.switchcamera} />
              </TouchableOpacity>
              <TouchableOpacity onPress={handleMuteUnmute}>
                {muted ? (
                  <Image style={styles.icon} source={Images.unmute} />
                ) : (
                  <Image style={styles.icon} source={Images.mute} />
                )}
              </TouchableOpacity>
              <TouchableOpacity onPress={handleToggleVideo}>
                {publishVideo ? (
                  <Image style={styles.icon} source={Images.onvideo} />
                ) : (
                  <Image style={styles.icon} source={Images.offvideo} />
                )}
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setShowChat(true)}>
                <Image style={styles.icon} source={Images.icon_chat2} />
              </TouchableOpacity>
            </View>

            <CallCutWarning
              isModalOpen={confirmModalOn}
              onClose={() => {
                setConfirmModalOn(false);
              }}
              endCall={() => {
                setConnected(false);
                setPublishVideo(false);
                setConfirmModalOn(false);
                destroy();
              }}
              endCallwithComplete={() => {
                setConnected(false);
                setPublishVideo(false);
                completeAppointment()
                setConfirmModalOn(false);
                destroy();
              }}
            />
            <Modal
              visible={showChat}
              animationType="slide"
              transparent={true}
              onRequestClose={() => setShowChat(false)}>
              <>
                <View style={styles.overlay}>
                  <ChatHistory
                    route={{
                      params:
                      {
                        appointmentId: appointmentData?.id,
                        currentUserId: appointmentData?.doctorResponse?.id,
                        image: appointmentData?.doctorResponse?.image,
                        currentUserName: (appointmentData?.doctorResponse?.firstName + " " + appointmentData?.doctorResponse?.lastName),
                        otherUserId: appointmentData?.patientResponse?.id,
                        otherUserName: appointmentData?.patientResponse?.fullName,
                        appointmentData: appointmentData,
                        setIsSessionCompleted: () => { },
                        completeAppointment: () => { },
                        backHandller: () => setShowChat(false),
                      },
                    }}
                    embedded={true}
                    onClose={() => setShowChat(false)}
                  />
                  <FloatingChatHeader
                    otherUserName={session.otherUserName}
                    onClose={() => setShowChat(false)}
                  />
                </View>
              </>
            </Modal>
          </View>
        </ImageBackground>
      </SafeAreaView>
    </AppWrapper>
  );
};

const styles = StyleSheet.create({
  subscriberWrapper: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  publisherWrapper: {
    position: 'absolute',
    top: 20,
    right: 20,
    width: 120,
    height: 160,
    borderRadius: 12,
    overflow: 'hidden',
  },
  doctorImage: {
    width: 140,
    height: 140,
    borderRadius: 70,
    marginBottom: 20,
    borderWidth: 3,
    borderColor: '#fff',
  },
  doctorName: {
    fontSize: 22,
    fontWeight: '600',
    color: Colors.blue,
  },
  callInfoContainer: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 0,
    pointerEvents: 'none',
  },
  callStatus: {
    fontSize: 16,
    color: Colors.black,
    marginTop: 6,
  },
  placeholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0A0F1F',
  },

  placeholderImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
    marginBottom: 12,
  },

  placeholderName: {
    fontSize: 18,
    color: '#fff',
    fontWeight: '600',
  },

  placeholderStatus: {
    fontSize: 14,
    color: '#aaa',
    marginTop: 4,
  },
  container: {
    flex: 1,
  },
  background: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  reversecontainer: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  timerText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.red,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'white',
    // justifyContent: 'flex-end',


  },
  publisher: {
    width: horizontalScale(390),

    height: verticalScale(450),


  },
  subscriber: {
    width: horizontalScale(390),
    height: verticalScale(450),
    zIndex: 2,
  },
  reversetimer: {
    position: 'absolute',
    top: Platform.OS == 'android' ? 0 : 20,
    width: '100%',
    alignItems: 'flex-end',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    position: 'absolute',
    bottom: Platform.OS == 'android' ? 40 : 40,
    width: '80%',
    alignSelf: 'center',

    zIndex: 5,        // 👈 ADD THIS
    elevation: 5,
  },
  icon: {
    width: horizontalScale(56),
    height: verticalScale(56),
    resizeMode: 'contain',
  },
  bigVideo: {
    position: 'absolute',
    width: horizontalScale(100),
    height: verticalScale(100),
    aspectRatio: 3 / 4,
  },


  splitContainer: {
    flex: 1,
    flexDirection: 'column', // 👈 vertical split
    zIndex: 2,               // 👈 ABOVE overlay
  },

  halfVideo: {
    flex: 1,
  },
});

export default VideoCall;
