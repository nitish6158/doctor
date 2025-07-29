import React from 'react';
import { Modal, View, Text, Image, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import { useTranslation } from '../customhooks';
import { Images, Colors } from '../../assets';

const { width } = Dimensions.get('window');

export const CustomAlertModal = ({ visible, onClose, heading, subheading }) => {
  const t = useTranslation();

  return (
    <Modal
      animationType="fade"
      transparent
      visible={visible}
      onRequestClose={onClose}
      presentationStyle="overFullScreen"
      statusBarTranslucent={true}
    >
      <View style={styles.overlay}>
        <View style={styles.modalContainer}>
          <Image source={Images.alert} style={styles.icon} resizeMode="contain" />
          <Text style={styles.heading}>{heading}</Text>
          <Text style={styles.subheading}>{subheading}</Text>
          <TouchableOpacity style={styles.okButton} onPress={onClose}>
            <Text style={styles.okButtonText}>{t('OK')}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: Colors.shadow,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    width: width * 0.8,
    backgroundColor: Colors.white,
    borderRadius: 16,
    paddingVertical: 30,
    paddingHorizontal: 20,
    alignItems: 'center',
    elevation: 10,
  },
  icon: {
    width: 60,
    height: 60,
    marginBottom: 20,
  },
  heading: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 10,
    textAlign: 'center',
  },
  subheading: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 25,
  },
  okButton: {
    backgroundColor: Colors.blue,
    borderRadius: 8,
    paddingHorizontal: 40,
    paddingVertical: 10,
    borderRadius: 10
  },
  okButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '500',
  },
});
