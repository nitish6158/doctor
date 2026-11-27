import React, { useEffect, useState } from 'react';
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
import { BlockUserModal, CustomAlertModal, Loader } from '../../../../../components/modal';
import AppWrapper from '../../../../../components/AppWrapper';
import { formatNotificationDate } from '../../../../../utility/Helperfunction';
import { ClearNotificationReducer, DeleteNotification } from '../../../../../Redux/actions/NotificationAction';
const NotificationScreen = (props) => {
    const t = useTranslation();
    const today = formatDateDDMMYYYY(new Date().toISOString().split('T')[0]);
    const [selectedNotification, setSelectedNotification] = useState(null);
    const [isConfurmModalOpen, setIsConformModalOpen] = useState(false);
    const [alertModalVisible, setAlertModalVisible] = useState(false);

    const getNotificationHistory = async (date) => {
        const reqParam2 = {
            "userId": props.userId,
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

    const removeNotification = async (notification) => {
        await props.DeleteNotification(notification?.id)
    }

    const handleClearReducer = async () => {
        await props.ClearNotificationReducer()
    }

    useEffect(() => {
        if (props.responseCodeDelete && props.responseCodeDelete === 200) {
            handleClearReducer();
            getNotificationHistory();
        }
    }, [props.responseCodeDelete])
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
                        {props?.historyData?.notificationHistoryResponseList && props?.historyData?.notificationHistoryResponseList?.length > 0 ?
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
                                                    <View style={NotificationStyles.details}>
                                                        <Image source={Images.icon_notification3} style={NotificationStyles.avatar} />
                                                        <View style={NotificationStyles.textContainer}>
                                                            <Text style={NotificationStyles.userName}>{item.notificationMsg}</Text>
                                                            <Text style={NotificationStyles.userName}>
                                                                {formatNotificationDate(item.notificationDate)}
                                                            </Text>
                                                        </View>
                                                    </View>
                                                    <TouchableOpacity
                                                        onPress={() => {

                                                            if (props?.userData?.doctorStaff) {
                                                                if (
                                                                    props.permissions?.['mynotifications']?.delete ===
                                                                    true
                                                                ) {
                                                                    setSelectedNotification(item);
                                                                    setIsConformModalOpen(true)
                                                                } else {
                                                                    setAlertModalVisible(true);
                                                                    return false;
                                                                }
                                                            } else {

                                                                setSelectedNotification(item);
                                                                setIsConformModalOpen(true)
                                                            }
                                                        }}
                                                    >
                                                        <Image
                                                            source={Images.deleteCover}
                                                            style={NotificationStyles.deleteIcon}
                                                        />
                                                    </TouchableOpacity>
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
                <BlockUserModal
                    isModalOpen={isConfurmModalOpen}
                    onClose={() => {
                        setIsConformModalOpen(false);
                        setSelectedNotification(null);
                    }}
                    onConfirmBlock={(notification) => {
                        removeNotification(notification);
                        setIsConformModalOpen(false);
                    }}
                    selectedUser={selectedNotification}
                    heading="DeleteThisNotification"
                    image={Images.deleteCover}
                />
                <CustomAlertModal
                    visible={alertModalVisible}
                    onClose={() => setAlertModalVisible(false)}
                    heading={t('AccessDenied')}
                    subheading={t('NoPermissionForThisAction')}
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
        responseCodeDelete: state.notificationReducer.responseCodeDelete,
        permissions: state.authReducer.permissions,

    };
};

const mapDispatchToProps = {
    NotificationHistoryAction,
    DeleteNotification,
    ClearNotificationReducer,
};
export default connect(mapStateToProps, mapDispatchToProps)(NotificationScreen);

