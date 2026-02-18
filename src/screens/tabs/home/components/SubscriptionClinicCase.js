import React from 'react';
import { View, Text, Image, TouchableOpacity } from 'react-native';
import { HomeStyles } from '../HomeStyles';
import { Colors } from '../../../../assets';

export const SubscriptionClinicCase = ({ t, image, massage, buttonText, onpress, onpress2}) => (
    <View style={[HomeStyles.customStylesforFloting, { alignItems: 'center', justifyContent: 'center' }]}>
        <View style={HomeStyles.card}>
            <Image source={image} style={HomeStyles.subsImage} />
            <Text style={HomeStyles.substext}>{t('clinicSubscriptionExpiredMessage')}</Text>
        </View>
    </View>
);
