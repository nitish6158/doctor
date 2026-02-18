import React from 'react';
import { View, Text, Image, TouchableOpacity } from 'react-native';
import { HomeStyles } from '../HomeStyles';
import { Colors } from '../../../../assets';

export const SubscriptionCase = ({ t, image, massage, buttonText, onpress, onpress2}) => (
    <View style={[HomeStyles.customStylesforFloting, { alignItems: 'center', justifyContent: 'center' }]}>
        <View style={HomeStyles.card}>
            <Image source={image} style={HomeStyles.subsImage} />
            <Text style={HomeStyles.substext}>{t(massage)}</Text>
            <TouchableOpacity
                style={HomeStyles.buttonSubs}
                onPress={onpress}
            >
                <Text style={HomeStyles.buttonTextSubs}>{t(buttonText)}</Text>
            </TouchableOpacity>
            <Text style={HomeStyles.substext}>{t('orLookingForJob')}</Text>
            <TouchableOpacity
                style={[HomeStyles.buttonSubs]}
                onPress={onpress2}
            >
                <Text style={[HomeStyles.buttonTextSubs]}>{t('AddMatching')}</Text>
            </TouchableOpacity>
        </View>
    </View>
);
