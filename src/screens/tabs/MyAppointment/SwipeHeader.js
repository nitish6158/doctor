// FloatingChatHeader.tsx
import React, { useRef } from 'react';
import {
  Animated,
  PanResponder,
  TouchableOpacity,
  Text,
  StyleSheet,
  View,
  Dimensions,
  Image,
} from 'react-native';
import { Colors } from '../../../assets';
import { Images } from '../../../assets';
import { WindowWidth as wp } from '../../../assets';

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');
const SIZE = 45;           // circle size
const SAFE_MARGIN = 12;    // margin from screen edges
const INITIAL_X = (SCREEN_W - SIZE) / 2;
const INITIAL_Y = 40;



const FloatingChatHeader = ({ otherUserName, onClose }) => {
  // Animated ValueXY stores absolute left/top
  const pan = useRef(new Animated.ValueXY({ x: INITIAL_X, y: INITIAL_Y })).current;
  const lastPos = useRef({ x: INITIAL_X, y: INITIAL_Y });

  const panResponder = useRef(
    PanResponder.create({
      // Don't capture simple taps — let TouchableOpacity handle them
      onStartShouldSetPanResponder: () => false,
      // Only start pan when movement is meaningful (avoids interfering with taps)
      onMoveShouldSetPanResponder: (_evt, gestureState) =>
        Math.abs(gestureState.dx) > 5 || Math.abs(gestureState.dy) > 5,

      onPanResponderGrant: () => {
        // Set current value as offset, and zero the active value so movement is relative
        pan.setOffset({ x: pan.x.__getValue(), y: pan.y.__getValue() });
        pan.setValue({ x: 0, y: 0 });
      },

      onPanResponderMove: Animated.event(
        [
          null,
          {
            dx: pan.x,
            dy: pan.y,
          },
        ],
        { useNativeDriver: false }
      ),

      onPanResponderRelease: () => {
        // Merge offset and value into the value
        pan.flattenOffset();

        // Read current position
        const currX = pan.x.__getValue();
        const currY = pan.y.__getValue();

        // Clamp to screen bounds
        const minX = SAFE_MARGIN;
        const maxX = SCREEN_W - SIZE - SAFE_MARGIN;
        const minY = SAFE_MARGIN;
        // leave some bottom safe area (adjust if you have bottom nav)
        const maxY = SCREEN_H - SIZE - SAFE_MARGIN - 40;

        const clampedX = Math.min(Math.max(currX, minX), maxX);
        const clampedY = Math.min(Math.max(currY, minY), maxY);

        if (clampedX !== currX || clampedY !== currY) {
          // animate to valid spot then store it
          Animated.spring(pan, {
            toValue: { x: clampedX, y: clampedY },
            useNativeDriver: false,
            friction: 7,
          }).start(() => {
            lastPos.current = { x: clampedX, y: clampedY };
          });
        } else {
          // keep current pos
          lastPos.current = { x: currX, y: currY };
        }
      },
    })
  ).current;

  return (
    <Animated.View
      {...panResponder.panHandlers}
      style={[
        styles.wrapper,
        {
          left: pan.x,
          top: pan.y,
        },
      ]}
      pointerEvents="box-none"
    >
      {/* TouchableOpacity inside ensures taps are handled when there's no drag */}
      <TouchableOpacity activeOpacity={0.85} onPress={onClose} style={styles.touchable}>
        <View style={styles.circle}>
          <Text style={styles.initial}>
            {otherUserName?.charAt(0)?.toUpperCase() ?? '?'}
          </Text>
        </View>
        <Image
          source={Images.blueTelephoneIcon}
          resizeMode='contain'
          style={{ width: 25, height: 25, marginTop: 6 }}
        />
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    zIndex: 9999,
    // left/top are controlled by animated pan
  },
  touchable: {
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 30,
    width:wp*40/100,
    borderRadius: 30,
    elevation: 6,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
  },
  circle: {
    width: SIZE,
    height: SIZE,
    borderRadius: SIZE / 2,
    backgroundColor: Colors.lightblue || '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 6,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
  },
  initial: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 20,
  },
  label: {
    marginTop: 6,
    color: '#444',
    fontSize: 12,
  },
});

export default FloatingChatHeader;
