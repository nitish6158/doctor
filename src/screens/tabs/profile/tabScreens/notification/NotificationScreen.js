import React, { useEffect } from 'react';
import {
    View,
    Text,
    ImageBackground,
    FlatList,
    TouchableOpacity,
    Image,
} from "react-native";
import { I18nManager } from 'react-native';
import {
    Images,
    Colors,
    Fonts,
    ResponsiveFont
} from '../../../../../assets';
import { NotificationStyles } from './NotificationStyles';
import { FloatingBackgroundCard, ListingCard } from '../../../../../components/card';
import { useTranslation } from '../../../../../components/customhooks';
import { connect } from 'react-redux';
import { NotificationHistoryAction } from '../../../../../Redux/actions';
import { formatDateDDMMYYYY } from '../../../agenda/components/calendarHelpers';
import { Loader } from '../../../../../components/modal';
const NotificationScreen = (props) => {
    const t = useTranslation();
    const today = formatDateDDMMYYYY(new Date().toISOString().split('T')[0]);

    // const groupedData = notificationData.reduce((acc, item) => {
    //     if (!acc[item.section]) acc[item.section] = [];
    //     acc[item.section].push(item);
    //     return acc;
    // }, {});

    // const flatListData = Object.keys(groupedData).flatMap((section) => [
    //     { type: 'header', title: section },
    //     ...groupedData[section].map(item => ({ ...item, type: 'item' }))
    // ]);

    const renderItem = ({ item }) => {
        if (item.type === 'header') {
            return <Text style={NotificationStyles.sectionHeader}>{item.title}</Text>;
        }

        return (
            <ListingCard customStyles={NotificationStyles.card}>
                <View style={NotificationStyles.listItem}>
                    <Image source={item.icon} style={NotificationStyles.avatar} />
                    <View style={NotificationStyles.textContainer}>
                        <Text style={NotificationStyles.userName}>{item.title}</Text>
                        <Text style={NotificationStyles.subText}>{item.subtitle}</Text>
                    </View>
                </View>
            </ListingCard>
        );
    };

    const getNotificationHistory = async (date) => {
        const reqParam = {
            "clinicId": props.selectedClinicId,
            "doctorId": props.userId,
            "date": date,
        }
        await props?.NotificationHistoryAction(reqParam);
    }

    useEffect(() => {
        getNotificationHistory(today)
    }, [])

    return (
        <ImageBackground
            source={Images.backgroundImage}
            style={NotificationStyles.background}
            resizeMode="cover"
        >
            <View style={NotificationStyles.topView}>
                <TouchableOpacity
                    style={NotificationStyles.tabNameContainer1}
                    onPress={() => props.navigation.goBack()}
                >
                    <Image source={Images.back_Icon} style={[NotificationStyles.backIcon, {
                        transform: [
                            {
                                scaleX: I18nManager.isRTL ? -1 : 1
                            }]
                    }]} />
                </TouchableOpacity>
                <View style={NotificationStyles.tabNameContainer}>
                    <Text style={NotificationStyles.tabName}>{t('Notification')}</Text>
                </View>
            </View>

            <View style={NotificationStyles.bottomView}>

                <FloatingBackgroundCard>
                    {props?.historyData?.length > 0 ?
                        <FlatList
                            data={props?.historyData}
                            renderItem={renderItem}
                            keyExtractor={(item, index) => item.id ? item.id : `header-${index}`}
                            contentContainerStyle={NotificationStyles.listContainer}
                            showsVerticalScrollIndicator={false}
                        />
                        :
                        <View style={NotificationStyles.NoDataFoundContainer}>
                            {!props.loading &&
                                <Image
                                    source={Images.nodatafound}
                                    style={NotificationStyles.NoDataFound}
                                />
                            }
                        </View>}
                </FloatingBackgroundCard>
            </View>
            <Loader
            visible={props.loading}
            />
        </ImageBackground>
    );
};

const mapStateToProps = state => {
    return {
        userId: state.authReducer.userId,
        selectedClinicId: state.authReducer.selectedClinicId,
        userData: state.authReducer?.userData,
        loading: state.notificationReducer.loading,
        errMsg: state.notificationReducer.errMsg,
        historyData: state.notificationReducer.data,
    };
};

const mapDispatchToProps = {
    NotificationHistoryAction
};
export default connect(mapStateToProps, mapDispatchToProps)(NotificationScreen);

