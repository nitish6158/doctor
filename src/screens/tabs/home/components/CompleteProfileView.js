import React from 'react';
import {View, Text, Image} from 'react-native';
import {Colors, Images} from '../../../../assets';
import {HomeStyles} from '../HomeStyles';
import {CustomButton} from '../../../../components/button';

export const CompleteProfileView = ({t, onPress}) => (
  <View style={[HomeStyles.customStylesforFloting,{alignItems:'center',justifyContent:'center'}]}>
    <View style={HomeStyles.card}>
      <Image source={Images.handshake} style={HomeStyles.cardImage} />
      <Text style={HomeStyles.text}>{t('PleaseCompleteYourProfile')}</Text>
      <CustomButton
        title={t('FinishSetup')}
        height={'16%'}
        width={'45%'}
        backgroundColor={Colors.lightblue3}
        textColor={Colors.blue}
        onPress={onPress}
      />
    </View>
  </View>
);
