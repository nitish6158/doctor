import React from 'react';
import {View, Text, Image} from 'react-native';
import {HomeStyles} from '../HomeStyles';

export const PendingProfile = ({t, image, massage}) => (
  <View style={[HomeStyles.customStylesforFloting,{alignItems:'center',justifyContent:'center'}]}>
    <View style={HomeStyles.card}>
      <Image source={image} style={HomeStyles.cardImage} />
      <Text style={HomeStyles.text}>{t(massage)}</Text>
    </View>
    </View>
);
