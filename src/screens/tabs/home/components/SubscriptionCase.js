import React from 'react';
import { View, Text, Image, TouchableOpacity } from 'react-native';
import { HomeStyles } from '../HomeStyles';

export const SubscriptionCase = ({ t, image, massage, buttonText, onpress }) => (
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
        </View>
    </View>
);
