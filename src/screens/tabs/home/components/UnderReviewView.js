import React from 'react';
import { View, Text, Image } from 'react-native';
import { HomeStyles } from '../HomeStyles';

export const UnderReviewView = ({ t, image, msg }) => (
  <View style={[HomeStyles.customStylesforFloting,{alignItems:'center',justifyContent:'center'}]}>
    <View style={HomeStyles.card}>
      <Image source={image} style={HomeStyles.cardImage} />
      <Text style={HomeStyles.text}>{t(msg)}</Text>
    </View>
  </View>
);
