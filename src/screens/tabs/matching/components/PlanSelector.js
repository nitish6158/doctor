// components/matching/PlanSelector.js

import React from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    Image,
    FlatList,
    ActivityIndicator,
    I18nManager,
} from 'react-native';
import { MatchingStyles } from '../MatchingStyles';
import { Images, Colors } from '../../../../assets';
import { FloatingBackgroundCard } from '../../../../components/card';
import { Loader } from '../../../../components/modal';
import { Plans } from './Plans';
const PlanSelector = ({ t, plans, loading, onBackPress, onPurchase }) => {
    return (
        <View style={MatchingStyles.planContainer}>
            <View style={MatchingStyles.header}>
                <View style={MatchingStyles.header5}>
                    <TouchableOpacity
                        style={MatchingStyles.backIconContainer}
                        onPress={onBackPress}
                    >
                        <Image
                            source={Images.back_Icon}
                            style={[
                                MatchingStyles.backIcon,
                                {
                                    transform: [
                                        {
                                            scaleX: I18nManager.isRTL ? -1 : 1,
                                        },
                                    ],
                                },
                            ]}
                        />
                    </TouchableOpacity>
                    <View style={MatchingStyles.centerContainer}>
                        <Text style={MatchingStyles.tabName}>{t('SubscriptionPlans')}</Text>
                    </View>
                </View>
            </View>

            <FloatingBackgroundCard customStyles={MatchingStyles.bottomView}>
                {loading ? (
                    <Loader visible={true} />
                ) : (
                    <FlatList
                        data={plans}
                        renderItem={({ item }) => (
                            <Plans item={item} handlePurchase={onPurchase} />
                        )}
                        showsVerticalScrollIndicator={false}
                        keyExtractor={(item) => item?.id?.toString()}
                        contentContainerStyle={{
                            alignItems: 'center',
                            width: '100%',
                        }}
                    />
                )}
            </FloatingBackgroundCard>
        </View>
    );
};

export default PlanSelector;
