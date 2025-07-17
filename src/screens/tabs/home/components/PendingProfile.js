import React from 'react';
import {View, Text, Image} from 'react-native';
import {HomeStyles} from '../HomeStyles';
import {FloatingBackgroundCard} from '../../../../components/card';

export const PendingProfile = ({t, image, massage}) => (
  <FloatingBackgroundCard customStyles={HomeStyles.customStyles}>
    <View style={HomeStyles.card}>
      <Image source={image} style={HomeStyles.cardImage} />
      <Text style={HomeStyles.text}>{t(massage)}</Text>
    </View>
  </FloatingBackgroundCard>
);
