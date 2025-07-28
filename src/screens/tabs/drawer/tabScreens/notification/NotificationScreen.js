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
import AppWrapper from '../../../../../components/AppWrapper';
import { formatNotificationDate } from '../../../../../utility/Helperfunction';
const NotificationScreen = (props) => {
    const t = useTranslation();
    const today = formatDateDDMMYYYY(new Date().toISOString().split('T')[0]);
    const getNotificationHistory = async (date) => {
        const reqParam = {
            "clinicId": props.selectedClinicId,
            "doctorId": props.userId,
            "date": date,
        }
        const reqParam2 = {
            "clinicId": 0,
            "userId": props.userId,
            "date": "10-06-2025"
        }
        await props?.NotificationHistoryAction(reqParam2);
    }
    const getCombinedList = () => {
        let finalList = [];
        if (props?.historyData?.appointmentComingResponseList?.length > 0) {
            finalList.push({ type: 'header', title: t('Past Appointments') });
            finalList = finalList.concat(props.historyData.appointmentComingResponseList);
        }

        if (props?.historyData?.upcomingBookingResponseList?.length > 0) {
            finalList.push({ type: 'header', title: t('Upcoming Bookings') });
            finalList = finalList.concat(props.historyData.upcomingBookingResponseList);
        }

        return finalList;
    };
    useEffect(() => {
        getNotificationHistory(today)
    }, [])
    return (
        <AppWrapper>
            <ImageBackground
                source={Images.backgroundImage}
                style={NotificationStyles.background}
                resizeMode="cover"
            >
                {/* <View style={NotificationStyles.topView}>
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
                </View> */}

                <View style={NotificationStyles.header}>
                    <View style={NotificationStyles.header5}>
                        <TouchableOpacity
                            style={NotificationStyles.backIconContainer}
                            onPress={() => {
                                props.navigation.goBack();
                            }}>
                            <Image
                                source={Images.back_Icon}
                                style={[
                                    NotificationStyles.backIcon,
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
                        <View style={NotificationStyles.centerContainer}>
                            <Text style={NotificationStyles.tabName}>{t('Notification')}</Text>
                        </View>
                    </View>
                </View>

                <View style={NotificationStyles.bottomView}>

                    <FloatingBackgroundCard>
                        {props?.historyData?.notificationHistoryResponseList && props?.historyData?.notificationHistoryResponseList?.length>0 ?
                            <>
                                <FlatList
                                    // data={getCombinedList()}
                                    data={props.historyData?.notificationHistoryResponseList}
                                    renderItem={({ item }) => {
                                        if (item.title) {
                                            return <Text style={NotificationStyles.sectionHeader}>{item.title}</Text>;
                                        }
                                        return (
                                            <ListingCard customStyles={NotificationStyles.card}>
                                                <View style={NotificationStyles.listItem}>
                                                    <Image source={Images.icon_notification3} style={NotificationStyles.avatar} />
                                                    <View style={NotificationStyles.textContainer}>
                                                        {/* Use item fields conditionally */}
                                                        {/* {item.appointmentType && <Text style={NotificationStyles.userName}>{item.appointmentType}</Text>} */}
                                                        {/* {item.fromTime && <Text style={NotificationStyles.subText}>{item.fromTime}</Text>} */}
                                                        {/* {item.toTime && <Text style={NotificationStyles.subText}>{item.toTime}</Text>} */}
                                                        {/* {item.isBooked && <Text style={NotificationStyles.subText}>{item.isBooked}</Text>} */}
                                                        {/* {item.reason && <Text style={NotificationStyles.subText}>{item.reason}</Text>} */}
                                                        {/* Add other fields as needed */}
                                                        <Text style={NotificationStyles.userName}>{item.notificationMsg}</Text>
                                                        <Text style={NotificationStyles.userName}>
                                                            {formatNotificationDate(item.notificationDate)}
                                                        </Text>
                                                    </View>
                                                </View>
                                            </ListingCard>
                                        );
                                    }}
                                    keyExtractor={(item, index) => item.id ? item.id.toString() : `header-${index}`}
                                    contentContainerStyle={NotificationStyles.listContainer}
                                    showsVerticalScrollIndicator={false}
                                />

                            </>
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
        </AppWrapper>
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

