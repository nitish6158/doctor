import React from 'react';
import { Text, TouchableOpacity, Pressable, StyleSheet, Modal, Image, View, Alert } from 'react-native';
import { Colors, Fonts, Images, WindowWidth as wp, ResponsiveFont, WindowHeight as hp, opacityOfButton } from '../../assets';

export const AvailabilityModal = ({
  icon = 'success',
  heading = 'Availability Added',
  isModalOpen = false,
  onClose,
  // blockImage=false,
  type = ''
}) => {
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
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.shadow }}>
        <Pressable style={{
          width: '75%',
          backgroundColor: Colors.white,
          borderRadius: (wp * 8) / 100,
          alignItems: 'center',
          paddingVertical: (wp * 15) / 100
        }}
          onPress={onClose}
        >
          <View style={{
            backgroundColor: Colors.shadowBlue,
            width: wp * 25 / 100,
            height: (wp * 25) / 100,
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: (wp * 14) / 100
          }}>
            <Image
              source={

                type == "matching" ?
                  Images.MatchingAdd
                  :
                  type == "questionerAdded" ?
                    Images.sucessQuestion
                    :
                    type == "questionerUpdated"
                      ? Images.sucessQuestion
                      :
                      type == "questionerDelete" ?
                        Images.icon_delete
                        :
                        type == "accessAdded" ?
                          Images.access_Icon
                          :
                          type == "blockImage" ?
                            Images.AvailabilityBlocked
                            :
                            type == "locationAdd" ?
                              Images.location_Added
                              :
                              type == "locationUpdate" ?
                                Images.location_Updated
                                :
                                type == "payment" ?
                                  Images.sucessQuestion
                                  :
                                  type == "expertise" ?
                                    Images.sucessQuestion
                                    :
                                    Images.icon_availability

              } style={{
                width: (wp * 22) / 100,
                height: (wp * 22) / 100,
                resizeMode: 'contain'
              }} />

          </View>
          <Text style={{
            fontSize: ResponsiveFont(20),
            lineHeight: ResponsiveFont(25),
            color: Colors.black,
            fontFamily: Fonts.Bold,
            marginVertical: (wp * 2) / 100
          }}>
            {heading}
          </Text>

        </Pressable>
      </View>

    </Modal>
  );
};

const styles = StyleSheet.create({

});

