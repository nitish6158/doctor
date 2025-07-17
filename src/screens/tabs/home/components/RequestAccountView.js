import React from 'react';
import {TouchableOpacity, View, Text, Image} from 'react-native';
import {Images} from '../../../../assets';
import {HomeStyles} from '../HomeStyles';
import {FloatingBackgroundCard} from '../../../../components/card';

export const RequestAccountView = ({t, handleRequstSend, showSent}) => (
  <FloatingBackgroundCard customStyles={HomeStyles.customStyles}>
    <View style={HomeStyles.card}>
      <Image source={Images.handshake} style={HomeStyles.cardImage} />
      <Text style={HomeStyles.text3}>{t('YouDontHaveIndividualAccount')}</Text>
      <TouchableOpacity style={HomeStyles.reqButton} onPress={handleRequstSend}>
        <Text style={HomeStyles.text6}>
          {showSent ? 'Request Sent' : t('SendRequestForIndividualAccount')}
        </Text>
      </TouchableOpacity>
    </View>
  </FloatingBackgroundCard>
);
