//import liraries
import React, { Component, useEffect, useState } from 'react';
import { View, Text, ImageBackground, TouchableOpacity, Image, FlatList, I18nManager } from 'react-native';
import AppWrapper from '../../../../../components/AppWrapper';
import { Images } from '../../../../../assets';
import { SubscriptionStyles } from './SubscriptionStyles';
import { Loader } from '../../../../../components/modal';
import { useTranslation } from '../../../../../components/customhooks';
import { connect } from 'react-redux';
import { getAllPlans } from '../../../../../Redux/actions';
import { WindowWidth as wp, Colors } from '../../../../../assets';
import { htmlparse } from '../../../../../utility/Validator';
import { getCurrencySymbol } from '../../../../../utility/Helperfunction';
const SubscriptionScreen = (props) => {
    const t = useTranslation();
    const [selectedPlan, setSelectedPlan] = useState(null)
    const fetchAllPlans = async () => {
        const req = {
            appLanguage: props.appLanguage?.toLowerCase(),
            "subscriptionType": "DOCTORAPPSUBSCRIPTION",
        }
        await props.getAllPlans(req)
    }
    const processForPayment = () => {

    }
    useEffect(() => {
        fetchAllPlans();
    }, [])

    const renderPlans = ({ item }) => {
        return (
            <TouchableOpacity
                onPress={() => { setSelectedPlan(item) }}
                style={[SubscriptionStyles.subsCard, {
                    borderWidth: item?.id === selectedPlan?.id ? 1 : wp * 0.5 / 100,
                    borderColor: item?.id === selectedPlan?.id ? Colors.blue : Colors.light_blue2,
                }]}>
                <View style={SubscriptionStyles.firstPart}>
                    <Image
                        style={SubscriptionStyles.iconStyle}
                        source={
                            item?.id === selectedPlan?.id
                                ? Images.icon_checkbox_enable
                                : Images.icon_checkbox
                        }
                    />
                    <View style={SubscriptionStyles.detailCont}>
                        <Text style={SubscriptionStyles.planName}>{item?.subscriptionName}</Text>
                        <Text style={SubscriptionStyles.planDis}>{item?.description?.replace(htmlparse, '')}</Text>
                    </View>
                </View>
                <Text style={SubscriptionStyles.planPrice}>{getCurrencySymbol(item?.currency)}{item?.price}<Text style={SubscriptionStyles.planDur}>/{item?.subscriptionDuration}</Text></Text>
            </TouchableOpacity>
        )
    }
    const renderFooter = () => (
        <TouchableOpacity
            onPress={processForPayment}
            style={SubscriptionStyles.button}
        >
            <Text style={SubscriptionStyles.buttonText}>{t('UnlockAccess')}</Text>
        </TouchableOpacity>
    );

    return (
        <AppWrapper>
            <ImageBackground
                source={Images.backgroundImage}
                style={SubscriptionStyles.background}
                resizeMode="cover">
                <View style={SubscriptionStyles.header}>
                    <View style={SubscriptionStyles.header5}>
                        <TouchableOpacity
                            style={SubscriptionStyles.backIconContainer}
                            onPress={() => {
                                props.navigation.goBack();
                            }}>
                            <Image
                                source={Images.back_Icon}
                                style={[
                                    SubscriptionStyles.backIcon,
                                    {
                                        transform: [
                                            {
                                                scaleX: I18nManager.isRTL ? -1 : 1
                                            }
                                        ]
                                    }
                                ]}
                            />
                        </TouchableOpacity>
                        <View style={SubscriptionStyles.centerContainer}>
                            <Text style={SubscriptionStyles.tabName}>{t('MySubscription')}</Text>
                        </View>
                    </View>
                </View>
                <View style={SubscriptionStyles.bottomView}>
                    <View style={SubscriptionStyles.floaterContainer}>
                        <View style={SubscriptionStyles.templateImg}>
                            <Image
                                source={Images.subscription}
                                style={SubscriptionStyles.template}
                            />
                        </View>

                        {props?.loading ? (
                            <Loader visible={props.loading} />
                        ) : (
                            <>
                                <View style={SubscriptionStyles.cardContainer}>
                                    <Text style={SubscriptionStyles.slotText}>{t('SelectPlan')}</Text>
                                </View>
                                {props?.planData?.subscriptionEntityResponseList?.length > 0 ? (
                                    <FlatList
                                        data={props?.planData?.subscriptionEntityResponseList}
                                        renderItem={renderPlans}
                                        keyExtractor={item => item.id}
                                        contentContainerStyle={SubscriptionStyles.listContainer}
                                        showsVerticalScrollIndicator={false}
                                        ListFooterComponent={selectedPlan && renderFooter}
                                    />
                                ) : (
                                    <View style={SubscriptionStyles.NoDataFoundContainer}>
                                        <Image
                                            source={Images.nodatafound}
                                            style={SubscriptionStyles.NoDataFound}
                                        />
                                    </View>
                                )}
                            </>
                        )}
                    </View>
                </View>
            </ImageBackground>
        </AppWrapper>);
};

const mapStateToProps = state => ({

    userId: state.authReducer.userId,
    userData: state.authReducer.userData,
    responseCodePlan: state.matchingReducer.responseCodePlan,
    loading: state.matchingReducer.loading,
    planData: state.matchingReducer.planData,
    appLanguage: state.authReducer.appLanguage,
});

const mapDispatchToProps = {
    getAllPlans,
};

export default connect(mapStateToProps, mapDispatchToProps)(SubscriptionScreen);
