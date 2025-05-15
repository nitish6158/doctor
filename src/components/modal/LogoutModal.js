import React from 'react';
import { Text, TouchableOpacity, StyleSheet, Modal, Image, View } from 'react-native';
import { Colors, Fonts, Images, WindowWidth as wp, ResponsiveFont, WindowHeight as hp, opacityOfButton } from '../../assets';
import { CustomButton } from '../button';
import { useTranslation } from '../customhooks';
export const LogoutModal = ({
  isModalOpen = false,
  onClose,
  onLogout
}) => {
  const t = useTranslation();
  return (
    <Modal
      visible={isModalOpen}
      transparent={true}
      animationType='fade'
      onRequestClose={
        onClose
      }
      presentationStyle="overFullScreen"
      statusBarTranslucent={true}
    >
      <View style={styles.container}>
        <View style={styles.modalarea}
          onPress={onClose}
        >
          {/* <View style={styles.logoutContainer}> */}
            <Image
              source={Images.icon_logout2}
              style={styles.logoutIconstyle}
            />
          {/* </View> */}
          {/* <View style={styles.logoutContainer2}> */}
            <Text style={styles.headingcontainer}>{t('LogoutConfirmation')}</Text>
          {/* </View> */}

          <View style={styles.buttonContainer}>
            <CustomButton
              title={t('Cancel')}
              onPress={onClose}
              style={styles.buttonStyles}
              backgroundColor={Colors.light_blue2}
              textColor={Colors.light_blue}
              fontSize={13}
              marginVertical='2%'
            />
            <CustomButton
              title={t('Logout')}
              onPress={onLogout}
              style={styles.buttonStyles}
              backgroundColor={Colors.red}
              textColor={Colors.red2}
              fontSize={13}
              marginVertical='2%'
            />
          </View>
        </View>
      </View>

    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.shadow
  },
  logoutIconstyle: {
    width: wp * 15 / 100,
    height: (wp * 15) / 100,
    resizeMode: 'contain',
    alignSelf:'center',
    // marginTop:wp*2/100,
  },
  modalarea: {
    width: '95%',
    backgroundColor: Colors.white,
    borderRadius: (wp * 8) / 100,
    // alignItems: 'center',
    paddingVertical: (wp * 5) / 100
  },
  imagecontainer: {
    backgroundColor: Colors.shadowBlue,
    width: wp * 25 / 100,
    height: (wp * 25) / 100,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: (wp * 14) / 100
  },
  headingcontainer: {
    fontSize: ResponsiveFont(28),
    lineHeight: ResponsiveFont(34),
    color: Colors.black,
    fontFamily: Fonts.Bold,
    marginVertical: (wp * 2) / 100,
    textAlign:'center'
  },
  iconstyles: { width: (wp * 18) / 100 },
  buttonContainer: {
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'space-around',
    marginVertical:wp*3/100,
  },
  buttonStyles: {
    width: '40%',
    height: '90%',

  },
  logoutContainer: {
    width: "100%",
    alignItems: 'center',
  },
  logoutContainer2: {
    width: "100%",
    alignItems: 'center',
    // backgroundColor: "green",
    marginVertical:wp*3/100,
  },
  logoutButton: {
    // flexDirection: 'row',
    borderRadius: wp * 4 / 100,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.red3,
    width: '35%',
    paddingVertical: '3%'
  },
  logoutText: {
    color: Colors.white,
    fontFamily: Fonts.Bold,
    fontSize: ResponsiveFont(24),
    lineHeight: ResponsiveFont(30),
    // marginHorizontal: '5%',
  },
});

