import React from 'react';
import {View, Text, Image, ScrollView} from 'react-native';
import {Images} from '../../../../assets';
import {HomeStyles} from '../HomeStyles';
import {FloatingBackgroundCard} from '../../../../components/card';

export const RejectedProfile = ({t, userData}) => {
  return (
    <FloatingBackgroundCard customStyles={HomeStyles.customStyles}>
      <View style={{flex: 1}}>
        <Image source={Images.filenotfound} style={HomeStyles.cardImage3} />
        <Text style={HomeStyles.text2}>{t('ApplicationRejected')}</Text>
        <Text style={HomeStyles.resion}>{t('ApplicationRejectionReason')}</Text>
        <View style={HomeStyles.resiontextContainer}>
          <Text
            style={HomeStyles.resiontext}
            numberOfLines={null}
            ellipsizeMode="tail">After a thorough review of the submitted profile, we regret to inform you that we are unable to proceed with the approval. The decision is based on several factors, including incomplete documentation, unverified or inconsistent credentials, and a lack of alignment with the required clinical experience for the role. Additionally, concerns were noted regarding professional conduct and communication skills, which are critical for maintaining the standards of medical care. As such, the profile does not meet the criteria necessary for acceptance at this time.After a thorough review of the submitted profile, we regret to inform you that we are unable to proceed with the approval. The decision is based on several factors, including incomplete documentation, unverified or inconsistent credentials, and a lack of alignment with the required clinical experience for the role. Additionally, concerns were noted regarding professional conduct and communication skills, which are critical for maintaining the standards of medical care. As such, the profile does not meet the criteria necessary for acceptance at this time.After a thorough review of the submitted profile, we regret to inform you that we are unable to proceed with the approval. The decision is based on several factors, including incomplete documentation, unverified or inconsistent credentials, and a lack of alignment with the required clinical experience for the role. Additionally, concerns were noted regarding professional conduct and communication skills, which are critical for maintaining the standards of medical care. As such, the profile does not meet the criteria necessary for acceptance at this time.</Text>
          {/* <Text
            style={HomeStyles.resiontext}
            numberOfLines={null}
            ellipsizeMode="tail">
            {userData.remark}
          </Text> */}
        </View>
        <View style={HomeStyles.resiontextContainer3}>
          <Text
            style={HomeStyles.resiontext}
            numberOfLines={null}
            ellipsizeMode="tail">
            {t('ApplicationRejectedNote')}
          </Text>
        </View>
      </View>
    </FloatingBackgroundCard>
  );
};
