import React from 'react';
import { View, Text, Image, ScrollView } from 'react-native';
import { Images } from '../../../../assets';
import { HomeStyles } from '../HomeStyles';

export const RejectedProfile = ({ t, userData }) => {
  return (
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={{ paddingBottom: 30 }}
      nestedScrollEnabled={true}
      showsVerticalScrollIndicator={false}
    >
      <Image
        source={Images.filenotfound}
        style={HomeStyles.cardImage3}
      />
      <Text style={HomeStyles.text2}>
        {t('ApplicationRejected')}
      </Text>
      <Text style={HomeStyles.resion}>
        {t('ApplicationRejectionReason')}
      </Text>
      <View style={HomeStyles.resiontextContainer}>
        <Text
          style={HomeStyles.resiontext}
          numberOfLines={null}
          ellipsizeMode="tail">{userData.remark}</Text>
      </View>
      <View style={HomeStyles.resiontextContainer3}>
        <Text
          style={HomeStyles.resiontext}
          numberOfLines={null}
          ellipsizeMode="tail">{t('ApplicationRejectedNote')}</Text>
      </View>
    </ScrollView>
  );
};
