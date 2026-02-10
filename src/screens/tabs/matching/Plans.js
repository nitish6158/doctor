//import liraries
import React, { Component } from 'react';
import { View, Text, Image, TouchableOpacity } from 'react-native';
import { MatchingStyles } from './MatchingStyles';
import { htmlparse } from '../../../utility/Validator';
import { useTranslation } from '../../../components/customhooks';
export const Plans = ({ item, handlePurchase }) => {
    const t = useTranslation();
    return (
        <View style={MatchingStyles.planCard}>
            <View style={MatchingStyles.cardTopView}>
                <View style={MatchingStyles.cardTextcontainer}>
                    <Text style={MatchingStyles.headingTextValue2}>{item?.subscriptionName}</Text>
                </View>
            </View>
            <View style={MatchingStyles.cardBottomView}>
                <View style={MatchingStyles.cardUpperView}>
                    <View style={MatchingStyles.part3}>
                        <Text style={MatchingStyles.headingText}>{item?.description.replace(htmlparse, '')}</Text>
                    </View>
                </View>
                <View style={MatchingStyles.cardLowerView}>
                    <View style={MatchingStyles.part3}>
                        <Text style={MatchingStyles.headingTextValue}>${item?.price}</Text>
                    </View>
                </View>
            </View>
            <TouchableOpacity
                onPress={() => handlePurchase(item)}
                style={MatchingStyles.modeButton3}>
                <Text style={MatchingStyles.modeText1}>{t('BuyNow')}</Text>
            </TouchableOpacity>
        </View>
    );
};
