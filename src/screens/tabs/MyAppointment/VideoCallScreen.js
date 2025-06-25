import React, {useEffect, useState} from 'react';
import {View, PermissionsAndroid, Platform} from 'react-native';
import {
  createAgoraRtcEngine,
  RtcSurfaceView,
  ChannelProfileType,
  ClientRoleType,
} from 'react-native-agora';

const APP_ID = '3a3ccad39f694541bac8237fb981531d';
const CHANNEL_NAME = 'appointment_channel';

export default function VideoCallScreen() {
  const [engine, setEngine] = useState(null);
  const [joined, setJoined] = useState(false);
  const [remoteUids, setRemoteUids] = useState([]);
  const userId = 0; // Example UID

  useEffect(() => {
    const start = async () => {
      if (Platform.OS === 'android') {
        await PermissionsAndroid.requestMultiple([
          PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
          PermissionsAndroid.PERMISSIONS.CAMERA,
        ]);
      }

      const rtcToken =
        '007eJxTYEiO7s/Ld/HbvVP5SchWJq6UwmkHrn6P7hC17L4erml0zkSBwTjRODk5McXYMs3M0sTUxDApMdnCyNg8LcnSwtDU2DClcl90RkMgI0PCPClmRgYIBPGFGRILCvIz80pyU/NK4pMzEvPyUnMYGADz+SRE';

      const rtcEngine = createAgoraRtcEngine();
      rtcEngine.initialize({appId: APP_ID});
      rtcEngine.setChannelProfile(ChannelProfileType.Communication);
      rtcEngine.setClientRole(ClientRoleType.Broadcaster);
      rtcEngine.enableVideo();

      rtcEngine.registerEventHandler({
        onJoinChannelSuccess: () => {
          setJoined(true);
        },
        onUserJoined: uid => {
          setRemoteUids(prev => [...prev, uid]);
        },
        onUserOffline: uid => {
          setRemoteUids(prev => prev.filter(id => id !== uid));
        },
      });

      rtcEngine.joinChannel(rtcToken, CHANNEL_NAME, userId);
      setEngine(rtcEngine);
    };

    start();

    return () => {
      engine?.leaveChannel();
      engine?.release();
    };
  }, []);
  console.log('joined', joined);
  return (
    <View style={{flex: 1}}>
      {joined && (
        <RtcSurfaceView
          canvas={{uid: 0}}
          style={{flex: 1}}
          zOrderMediaOverlay={true}
        />
      )}
      {remoteUids.map(uid => (
        <RtcSurfaceView
          key={uid}
          canvas={{uid: uid}}
          style={{flex: 1}}
          zOrderMediaOverlay={true}
        />
      ))}
    </View>
  );
}
