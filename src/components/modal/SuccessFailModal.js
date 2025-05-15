import React, { useEffect } from 'react';
import { View, Text, Modal, Image, StyleSheet, Pressable } from 'react-native';
import { Images, Colors, WindowWidth as wp, Fonts, ResponsiveFont } from '../../assets';

export const SuccessFailModal = ({
  visible,
  onClose,
  image,
  massage,
}) => {

  useEffect(() => {
    if (visible) {
      const timer = setTimeout(() => {
        onClose();
      }, 2000);

      return () => clearTimeout(timer);
    }
  }, [visible]);

  return (
    <Modal
      animationType="slide"
      transparent
      visible={visible}
      onRequestClose={onClose}
      presentationStyle="overFullScreen"
      statusBarTranslucent={true}
    >
      <Pressable
        style={styles.overlay}
        onPress={() => { onClose() }}
      >
        <Pressable
          style={styles.modal}
          onPress={() => { onClose() }}
        >
          {/* {image && <Image source={image} style={styles.image} />} */}
          {massage && <Text style={styles.title}>{massage}</Text>}
        </Pressable>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.shadow,
  },
  modal: {
    backgroundColor: Colors.white,
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
    width: '95%',
  },
  image: {
    width: wp * 10 / 100,
    height: wp * 10 / 100,
    resizeMode: 'contain',
    marginBottom: 10,
  },
  title: {
    fontSize: ResponsiveFont(16),
    fontFamily: Fonts.SemiBold,
    color: '#333',
    textAlign: 'center',
  },
});
