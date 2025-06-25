import React, { useEffect, useState } from 'react';
import { View, PermissionsAndroid, Platform } from 'react-native';
import {
  createAgoraRtcEngine,
  RtcLocalView,
  RtcRemoteView,
  ChannelProfileType,
  VideoRenderMode
} from 'react-native-agora';
import axios from 'axios';

const APP_ID = '4a3ccad39f694541bac8237fb981531d';
const CHANNEL_NAME = 'video';

export default function VideoCallScreen(props) {
  const [engine, setEngine] = useState(null);
  const [joined, setJoined] = useState(false);
  const [remoteUids, setRemoteUids] = useState([]);
const userId=props.route.params?.userId || 'defaultUserId'; // Replace with actual user ID or logic to get it
console.log('User ID:', userId);
useEffect(() => {
    const start = async () => {
      if (Platform.OS === 'android') {
        await PermissionsAndroid.requestMultiple([
          PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
          PermissionsAndroid.PERMISSIONS.CAMERA,
        ]);
      }

      // const res = await axios.get(`https://YOUR_BACKEND/rtc-token?uid=${userId}&channel=${CHANNEL_NAME}`);
      const rtcToken ="007eJxTYCj6JMaoe26C0aaZDDNf/+fTq54VPdmCYyOHlv/ZpC3THj5VYDBONE5OTkwxtkwzszQxNTFMSky2MDI2T0uytDA0NTZMeTM1OqMhkJEhryGRlZEBAkF8VoayzJTUfAYGADU5H1U=";
      // const rtcToken = res.data.rtcToken;

      const rtcEngine = createAgoraRtcEngine();
      rtcEngine.initialize({ appId: APP_ID });
      rtcEngine.setChannelProfile(ChannelProfileType.Communication);
      rtcEngine.enableVideo();

      rtcEngine.registerEventHandler({
        onJoinChannelSuccess: () => setJoined(true),
        onUserJoined: uid => setRemoteUids(prev => [...prev, uid]),
        onUserOffline: uid => setRemoteUids(prev => prev.filter(id => id !== uid)),
      });

      rtcEngine.joinChannel(rtcToken, CHANNEL_NAME, userId);
      setEngine(rtcEngine);
    };

    start();

    return () => {
      engine?.leaveChannel();
      engine?.destroy();
    };
  }, []);

  return (
    <View style={{ flex: 1 }}>
      {joined && <RtcLocalView.SurfaceView channelId={CHANNEL_NAME} style={{ flex: 1 }} renderMode={VideoRenderMode.Hidden} />}
      {remoteUids.map(uid => (
        <RtcRemoteView.SurfaceView
          key={uid}
          uid={uid}
          channelId={CHANNEL_NAME}
          style={{ flex: 1 }}
          renderMode={VideoRenderMode.Hidden}
        />
      ))}
    </View>
  );
}
