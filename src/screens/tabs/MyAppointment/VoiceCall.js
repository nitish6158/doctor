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
  ImageBackground,
  Modal,
} from 'react-native';
import { OTSession, OTPublisher, OTSubscriber } from 'opentok-react-native';
import { Colors, WindowWidth as wp, WindowHeight as hp } from '../../../assets';
import { Images } from '../../../assets';

import { horizontalScale, verticalScale } from '../../utils/DimensionConstant';
import FloatingChatHeader from './SwipeHeader';
import { CallCutWarning } from './callCutWarning';
import AppWrapper from '../../../components/AppWrapper';
import { FILE_BASE_URL } from '../../../Redux/config';
import { useTranslation } from '../../../components/customhooks';
import ChatHistory from './ChatHistory';
var appId = '391d4ba5-97f1-4426-b14f-472a943182c7';
var sessionId =
  '1_MX4xNmRjM2Y3Ni0zMGM1LTRkOGEtYWI0ZS1mM2NhMDIyZTgzNWN-fjE3NDY1MzIxMzg2Nzh-dThQVDU0ZVBGcFFnb1pqeXgxRlgwN0Frfn5-';
var token =
  'eyJhbGciOiJSUzI1NiJ9.eyJhcHBsaWNhdGlvbl9pZCI6IjE2ZGMzZjc2LTMwYzUtNGQ4YS1hYjRlLWYzY2EwMjJlODM1YyIsImlhdCI6MTc0NjUzMjEzOSwianRpIjoiMTZkYzNmNzYtMzBjNS00ZDhhLWFiNGUtZjNjYTAyMmU4MzVjIiwic2NvcGUiOiJzZXNzaW9uLmNvbm5lY3QiLCJzZXNzaW9uX2lkIjoiMV9NWDR4Tm1Sak0yWTNOaTB6TUdNMUxUUmtPR0V0WVdJMFpTMW1NMk5oTURJeVpUZ3pOV04tZmpFM05EWTFNekl4TXpnMk56aC1kVGhRVkRVMFpWQkdjRkZuYjFwcWVYZ3hSbGd3TjBGcmZuNS0iLCJyb2xlIjoicHVibGlzaGVyIiwiaW5pdGlhbF9sYXlvdXRfY2xhc3NfbGlzdCI6IiJ9.i7C2DcGGPzoGrP0R7CDViXOWhGYU9q0zN6CyWpB0obqS4sfHOko40K2XDCWZr6dzv_JtGMuW8RN30WdSkbtz9N3wcZ8heE3IEWZJWEFKmFlB7Z50aRMjusKWvCEfN5wfnfZjhyBmgL3JRlJJRxvzBnkJUVodLhfBZC9EjsZhpNQ428xq7F9w4F5DFWrB1Qlak-_kLWCMQLYgiX9uaKQ8kA1y3exLZS5tjLUNUL4GVIceaOEy1b_hu8NMVcZ58xZFURYcORftzdVZAKTkLSYqjMeB1lmviP5IuRM55c0Z09RvrN_VMw0-ZsF7JIAAcsluwmXump5yVpNOHQ0A-Az1mw';
const VoiceCall = props => {
  const t = useTranslation();
  const { session, completeAppointment, appointmentData } = props.route.params;
  const [sessionKey, setSessionKey] = useState(Date.now());
  const [confirmModalOn, setConfirmModalOn] = useState(false);
  console.log('VAISHANVI', appointmentData, session, completeAppointment);
  const [connected, setConnected] = useState(false);
  const [publishVideo, setPublishVideo] = useState(true);
  const [muted, setMuted] = useState(false);
  const [cameraPosition, setCameraPosition] = useState('front');
  const [sessionStream, setSessionStream] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [publisherStrem, setPublisherStrem] = useState(false);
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
      setConfirmModalOn(true);
      return true;
    };

    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      handleBackPress,
    );
    return () => backHandler.remove();
  }, []);
  // useEffect(() => {
  //   const handleAppStateChange = async (nextAppState) => {
  //     if (nextAppState === 'background' || nextAppState === 'inactive') {
  //       await destroy(); // Perform cleanup or save state
  //     }
  //   };

  //   const subscription = AppState.addEventListener('change', handleAppStateChange);

  //   return () => {
  //     subscription.remove();
  //   };
  // }, []);

  // useEffect(() => {
  //   const initializeBackgroundFetch = async () => {
  //     // Configure Background Fetch
  //     await BackgroundFetch.configure(
  //       {
  //         minimumFetchInterval: 15, // Minimum interval in minutes to fetch data (15 min for example)
  //         stopOnTerminate: false, // Continue running in the background when app is terminated
  //         startOnBoot: true, // Start fetch when the device reboots
  //         enableHeadless: true, // Enable background fetch on device restart
  //       },
  //       async () => {
  //         // Background Fetch event handler (this will run when background fetch triggers)
  //         if (Timerstart && reversetimer > 0) {
  //           setReversetimer(prev => prev - 1); // Decrement timer by 1 second
  //           console.log('Background Fetch Timer: ', reversetimer);
  //         } else if (reversetimer === 0) {
  //           handleEndCall(); // End call if timer reaches 0
  //         }
  //       },
  //       error => {
  //         console.error('Background fetch failed to start:', error);
  //       },
  //     );

  //     // Register background task in Android and iOS
  //     if (Platform.OS === 'ios') {
  //       await BackgroundFetch.start();
  //     }
  //   };

  //   // Initialize Background Fetch when the component mounts
  //   initializeBackgroundFetch();

  //   return () => {
  //     // Stop background fetch on cleanup
  //     BackgroundFetch.stop();
  //   };
  // }, [reversetimer, Timerstart]);
  const formatTime = seconds => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };
  const destroy = async () => {
    // const data = {
    //   time: timerRef.current,
    // };
    // await props.RemainigTime(data);
    setSessionKey(Date.now());
    props.navigation.pop(2);
  };
  const sessionEventHandlers = {
    streamCreated: event => {
      console.log('Stream created!', event);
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
      // setTimerstart(true);
      // setPublisherStrem(true);
      setSessionStream(true);
    },
    disconnected: event => {
      console.log('Subscriber disconnected!', event);
      // setPublisherStrem(false);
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
    completeAppointment();
    destroy();
  };

  const handleSwitchCamera = () => {
    setCameraPosition(cameraPosition == 'front' ? 'back' : 'front');
  };

  const handleMuteUnmute = () => {
    setMuted(!muted);
  };

  const handleToggleVideo = () => {
    setPublishVideo(!publishVideo);
  };

  // Implementing screen sharing is complex and usually requires additional packages and native code integration.
  // Placeholder function for screen sharing.

  return (
    <AppWrapper>
      <SafeAreaView style={styles.safeArea}>
        <ImageBackground
          source={Images.login_background}
          style={styles.background}
          resizeMode="cover"
        >
          <View style={styles.container}>
            {/* <OTSession apiKey={apiKey} sessionId={sessionId} token={token}>
        <OTPublisher style={styles.publisher} />
        <OTSubscriber style={styles.subscriber} />
      </OTSession> */}
            <View style={StyleSheet.absoluteFill}>

              <OTSession
                key={sessionKey}
                apiKey={appId}
                sessionId={session.sessionIdTokBox}
                token={session.tokBoxTokenPublisher}
                eventHandlers={sessionEventHandlers}>
                <OTSubscriber
                  style={{ width: 0, height: 0 }}
                  subscribeToVideo={false}
                  subscribeToAudio={true}
                  eventHandlers={{
                    connected: subscriberEventHandlers.connected,
                    disconnected: subscriberEventHandlers.disconnected,
                    error: subscriberEventHandlers.error,
                  }}
                />
                <OTPublisher
                  style={{ width: 0, height: 0 }}
                  properties={{
                    publishAudio: !muted,
                    publishVideo: false,
                  }}
                  eventHandlers={publisherEventHandlers}
                />
              </OTSession>
            </View>
            {/* <OTSession
        apiKey={API_KEY}
        sessionId={session.sessionIdTokBox}
        token={session.tokBoxTokenPublisher}
        eventHandlers={sessionEventHandlers}>
        <OTPublisher
          style={styles.smallVideo}
          eventHandlers={publisherEventHandlers}
          properties={{
            publishAudio: !muted,
            publishVideo: publishVideo,
            cameraPosition: cameraPosition,
          }}
        />

        <OTSubscriber
          style={styles.bigVideo}
          eventHandlers={subscriberEventHandlers}
          properties={{
            publishAudio: !muted,
            publishVideo: publishVideo,
            cameraPosition: cameraPosition,
          }}
        />
      </OTSession> */}
            <View style={styles.callInfoContainer}>

              <Image
                source={
                  appointmentData?.patientResponse?.image
                    ? { uri: FILE_BASE_URL + appointmentData?.patientResponse?.image }
                    : appointmentData?.patientResponse?.gender?.toLowerCase() === 'male'
                      ? Images.patientMale
                      : Images.patientFeMale
                }
                style={styles.doctorImage}
                resizeMode='stretch'
              />

              <Text style={styles.doctorName}>
                {appointmentData?.patientResponse?.fullName ? appointmentData?.patientResponse?.fullName : t("patient")}
              </Text>

              <Text style={styles.callStatus}>
                {sessionStream
                  ? t("callStatusConnected")
                  : t("waitingForPatientToJoin")}
              </Text>

            </View>

            <View style={styles.buttonContainer}>
              <TouchableOpacity onPress={() => {
                setConfirmModalOn(true)
              }}>
                <Image style={styles.icon} source={Images.cut} />
              </TouchableOpacity>

              <TouchableOpacity onPress={handleMuteUnmute}>
                {muted ? (
                  <Image style={styles.icon} source={Images.unmute} />
                ) : (
                  <Image style={styles.icon} source={Images.mute} />
                )}
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setShowChat(true)}>
                <Image style={styles.icon} source={Images.icon_chat2} />
              </TouchableOpacity>
            </View>
            <Modal
              visible={showChat}
              animationType="slide"
              transparent={true}
              onRequestClose={() => setShowChat(false)}>
              <>
                <View style={styles.overlay}>
                  {/* Header */}

                  {/* Chat UI */}
                  <ChatHistory
                    route={{
                      params: {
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
          </View>
        </ImageBackground>
      </SafeAreaView>
    </AppWrapper>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#0A0F1F',
  },
  callInfoContainer: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    justifyContent: 'center',
    alignItems: 'center',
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

  callStatus: {
    fontSize: 16,
    color: Colors.black,
    marginTop: 6,
  },
  background: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  container: {
    flex: 1,
  },
  reversecontainer: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: 'red',
  },
  overlay: {
    flex: 1,
    backgroundColor: 'white',
    justifyContent: 'flex-end',
  },
  timerText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.red,
  },
  publisher: {
    width: (wp * 100) / 100,

    height: (wp * 90) / 100,

    // position: 'absolute',
    // bottom: 100,

    // width: (WindowWidth * 100) / 100,
    // height: (WindowHeight * 90) / 100,
  },
  subscriber: {
    width: (wp * 100) / 100,
    height: (wp * 100) / 100,
    backgroundColor: 'red',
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
    width: '60%',
    alignSelf: 'center'
  },
  icon: {
    width: (wp * 12) / 100,
    height: (wp * 12) / 100,
    resizeMode: 'contain',
  },
  bigVideo: {
    position: 'absolute',
    width: (wp * 40) / 100,
    height: (wp * 40) / 100,
    aspectRatio: 3 / 4,
  },

  smallVideo: {
    position: 'absolute',
    width: 100,
    height: (wp * 40) / 100,
    aspectRatio: 3 / 4,
    right: 10,
    top: 10,
    zIndex: 2,
  },
});

export default VoiceCall;
