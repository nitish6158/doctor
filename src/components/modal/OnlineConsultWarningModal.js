import React from 'react';
import { Text, TouchableOpacity, StyleSheet, Modal, Image, View } from 'react-native';
import { Colors, Fonts, Images, WindowWidth as wp, ResponsiveFont, WindowHeight as hp, opacityOfButton } from '../../assets';
import { CustomButton } from '../button';
import { useTranslation } from '../customhooks';
export const OnlineConsultWarningModal = ({
  userData,
  isModalOpen = false,
  onClose,
  onConfirm,
  heading,
  subheading,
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
          <Image
            source={Images.expertise}
            style={styles.logoutIconstyle}
          />
          <Text style={styles.headingcontainer}>{heading}</Text>
          <Text style={styles.headingcontainer2}>{subheading}</Text>

          <View style={styles.buttonContainer}>
            {/* <CustomButton
              title={t('Cancel')}
              onPress={onClose}
              style={styles.buttonStyles}
              backgroundColor={Colors.light_blue2}
              textColor={Colors.light_blue}
              fontSize={13}
              marginVertical='3%'
            /> */}
            {(userData?.isOnlineVerified == 0 || userData?.isOnlineVerified == 3)
              ?
              <>
                <CustomButton
                  title={t('Cancel')}
                  onPress={onClose}
                  style={styles.buttonStyles}
                  backgroundColor={Colors.light_blue2}
                  textColor={Colors.light_blue}
                  fontSize={13}
                  marginVertical='3%'
                />
                < CustomButton
                  title={t('onlinemodalbutton')}
                  onPress={
                    onConfirm
                  }
                  style={styles.buttonStyles}
                  backgroundColor={Colors.red}
                  textColor={Colors.red2}
                  fontSize={13}
                  marginVertical='3%'
                />
              </>
              :
              <CustomButton
                title={t('Cancel')}
                onPress={onClose}
                style={styles.buttonStyles}
                backgroundColor={Colors.light_blue2}
                textColor={Colors.light_blue}
                fontSize={13}
                marginVertical='3%'
              />
            }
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
    width: wp * 25 / 100,
    height: (wp * 25) / 100,
    resizeMode: 'contain'
  },
  modalarea: {
    width: '95%',
    backgroundColor: Colors.white,
    borderRadius: (wp * 8) / 100,
    alignItems: 'center',
    paddingVertical: (wp * 8) / 100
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
    fontSize: ResponsiveFont(20),
    lineHeight: ResponsiveFont(25),
    color: Colors.black,
    fontFamily: Fonts.Bold,
    marginVertical: (wp * 2) / 100,
    width: '85%',
    textAlign: 'center'
  },
  headingcontainer2: {
    fontSize: ResponsiveFont(18),
    lineHeight: ResponsiveFont(21),
    color: Colors.black,
    fontFamily: Fonts.Bold,
    marginVertical: (wp * 2) / 100,
    width: '75%',
    textAlign: 'center'
  },
  iconstyles: { width: (wp * 18) / 100 },
  buttonContainer: {
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'space-around',
  },
  buttonStyles: {
    width: '40%',
    height: '90%',

  },
  logoutContainer: {
    width: "100%",
    alignItems: 'center'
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

