import React from 'react';
import {View, Text, Image} from 'react-native';
import {HomeStyles} from '../HomeStyles';
import {FloatingBackgroundCard} from '../../../../components/card';

export const UnderReviewView = ({t, image, msg}) => (
  <FloatingBackgroundCard customStyles={HomeStyles.customStyles}>
    <View style={HomeStyles.card}>
      <Image source={image} style={HomeStyles.cardImage} />
      <Text style={HomeStyles.text}>{t(msg)}</Text>
    </View>
  </FloatingBackgroundCard>
);
