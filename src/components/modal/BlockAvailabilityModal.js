import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Modal, Image, KeyboardAvoidingView } from 'react-native';
import { Images, Colors, WindowWidth as wp, WindowHeight as hp, Fonts, ResponsiveFont } from '../../assets';
import { ToastMsg } from '../Toast';
import { ListingCard } from '../card';
import { CustomTimeInput, AddressInput, TimePicker, CustomDateInput } from '../input';
import { CustomButton } from '../button';
import { useTranslation } from '../customhooks';
import moment from 'moment';
import KeyboardAwareWrapper from '../../screens/tabs/drawer/tabScreens/account/KeyboardAwareWrapper';
export const BlockAvailabilityModal = ({
    visible,
    onCloseBlockAvailabilityModal,
    selectedSlot,
    reason,
    onBlockPress,
    doctorId,
    GlobalSelectedClinicId,
    handleBlockDate,
    selectedDate,
    isBlockByDate,
    setIsBlockByDate,
    formatDateDDMMYYYY,
    selectedBlockStartDate,
    setSelectedBlockStartDate,
    selectedBlockEndDate,
    setSelectedBlockEndDate,
    blockStartTime,
    setBlockStartTime,
    setBlockEndTime,
    blockEndTime,
    setReason,

}) => {

    const t = useTranslation();

    return (
        <Modal
            animationType="slide"
            transparent
            visible={visible}
            onRequestClose={onCloseBlockAvailabilityModal}
            presentationStyle="overFullScreen"
            statusBarTranslucent={true}
        >
            <KeyboardAwareWrapper
                paddingHorizontal={0}
            >
                <View style={styles.overlay}>

                    <TouchableOpacity style={styles.closeButton} onPress={onCloseBlockAvailabilityModal} >
                        <Image source={Images.icon_cross} style={{
                            width: wp * 5 / 100,
                            height: wp * 5 / 100,
                            resizeMode: 'contain'
                        }} />
                    </TouchableOpacity>
                    {/* 
                <View style={styles.modal}>
                    <Text style={styles.title}>{t('BlockAvailability')}</Text>

                    <View style={styles.modeContainer3}>
                        <TouchableOpacity
                            style={[styles.modeButton3, {
                                marginHorizontal: '0%',
                                backgroundColor: isBlockByDate ? Colors.blue : Colors.white
                            }]}
                            onPress={() => { setIsBlockByDate(true) }}

                        >
                            <Text
                                style={[styles.modeText2,
                                { color: isBlockByDate ? Colors.white : Colors.blue }]}
                            >{t('BlockByDate')}</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.modeButton3, {
                                backgroundColor: isBlockByDate ? Colors.white : Colors.blue
                            }]}
                            onPress={() => { setIsBlockByDate(false) }}
                        >
                            <Text
                                style={[styles.modeText2, {
                                    color: isBlockByDate ?
                                        Colors.blue :
                                        Colors.white
                                }]}
                            >{t('BlockByTime')}</Text>
                        </TouchableOpacity>
                    </View>
                    {isBlockByDate ?
                        <View style={styles.startEndDateContainer}>
                            <CustomDateInput
                                placeholder={t('FromDate')}
                                value={selectedBlockStartDate}
                                onDateChange={setSelectedBlockStartDate}
                                minimumDate={new Date()} // optional
                                icon="calender"
                            />

                            <CustomDateInput
                                placeholder={t('ToDate')}
                                value={selectedBlockEndDate}
                                onDateChange={setSelectedBlockEndDate}
                                minimumDate={new Date()} // optional
                                icon="calender"
                            />

                        </View>
                        :
                        <>
                            <CustomDateInput
                                placeholder={formatDateDDMMYYYY}
                                icon="calender"
                                width="95%"
                                marginVertical="2%"
                                value={selectedBlockStartDate}
                                onDateChange={setSelectedBlockStartDate}
                                paddingVertical='1.5%'
                                minimumDate={new Date()}
                            />
                            <View style={styles.startEndDateContainer}>
                                <TimePicker
                                    value={blockStartTime}
                                    onChange={(time) => {
                                        setBlockStartTime(time)
                                    }}
                                    label={t('FromDate')}
                                />
                                <TimePicker
                                    value={blockEndTime}
                                    onChange={(time) => {
                                        setBlockEndTime(time)
                                    }}
                                    label={t('ToDate')}
                                    minTime={blockStartTime}
                                />
                            </View>
                        </>
                    }
                    <View style={styles.addressContainer3}>
                        <AddressInput
                            heading={t('Reason')}
                            placeholder={t('EnterReason')}
                            value={reason}
                            onChangeText={setReason}
                            width='100%'
                            autocapitalize={"sentences"}
                        />
                    </View>
                    <View
                        style={styles.BlockButtonContainer}
                    >
                        <CustomButton
                            title={t('BlockAvailability')}
                            width='94%'
                            onPress={() => {
                                if (isBlockByDate) {
                                    handleBlockDate()
                                } else {
                                    onBlockPress()
                                }

                            }}
                        />
                    </View>

                </View> */}

                    {selectedSlot ?
                        <View style={styles.modal}>
                            <Text style={styles.title}>{t('BlockAvailability')}</Text>

                            <View style={styles.modeContainer3}>
                                <View
                                    style={[styles.modeButton3, {
                                        backgroundColor: Colors.blue
                                    }]}
                                    onPress={() => { setIsBlockByDate(false) }}
                                >
                                    <Text
                                        style={[styles.modeText2, {
                                            color:
                                                Colors.white
                                        }]}
                                    >{t('BlockByTime')}</Text>
                                </View>
                            </View>

                            <CustomDateInput
                                placeholder={formatDateDDMMYYYY}
                                icon="calender"
                                width="100%"
                                marginVertical="2%"
                                value={selectedSlot?.date}
                                onDateChange={setSelectedBlockStartDate}
                                paddingVertical='1.5%'
                                minimumDate={new Date()}
                                editable={false}
                            />
                            <View style={styles.startEndDateContainer}>
                                <TimePicker
                                    value={selectedSlot?.startTime}
                                    onChange={(time) => {
                                        setBlockStartTime(time)
                                    }}
                                    label={t('FromDate')}
                                    editable={false}
                                />
                                <TimePicker
                                    value={selectedSlot?.endTime}
                                    onChange={(time) => {
                                        setBlockEndTime(time)
                                    }}
                                    label={t('ToDate')}
                                    minTime={blockStartTime}
                                    editable={false}
                                />
                            </View>


                            <View style={styles.addressContainer3}>
                                <AddressInput
                                    heading={t('Reason')}
                                    placeholder={t('EnterReason')}
                                    value={reason}
                                    onChangeText={setReason}
                                    width='100%'
                                    autocapitalize={"sentences"}
                                />
                            </View>
                            <View
                                style={styles.BlockButtonContainer}
                            >
                                <CustomButton
                                    title={t('BlockAvailability')}
                                    width='100%'
                                    onPress={() => {
                                        onBlockPress({
                                            "date": selectedSlot.date,
                                            "clinicId": selectedSlot.clinicId,
                                            "doctorId": doctorId,
                                            "timeSlotId": selectedSlot.timeSlotId,
                                            "reason": reason
                                        })
                                    }}
                                />
                            </View>

                        </View>
                        :
                        <View style={styles.modal}>
                            <Text style={styles.title}>{t('BlockAvailability')}</Text>

                            <View style={styles.modeContainer3}>
                                <TouchableOpacity
                                    style={[styles.modeButton3, {
                                        marginHorizontal: '0%',
                                        backgroundColor: Colors.blue
                                    }]}
                                    onPress={() => { setIsBlockByDate(true) }}
                                >
                                    <Text
                                        style={[styles.modeText2,
                                        { color: Colors.white }]}
                                    >{t('BlockByDate')}</Text>
                                </TouchableOpacity>
                            </View>
                            <View style={styles.startEndDateContainer}>
                                <CustomDateInput
                                    placeholder={t('FromDate')}
                                    value={selectedBlockStartDate}
                                    onDateChange={setSelectedBlockStartDate}
                                    minimumDate={new Date()} // optional
                                    icon="calender"
                                />
                                <CustomDateInput
                                    placeholder={t('ToDate')}
                                    value={selectedBlockEndDate}
                                    onDateChange={setSelectedBlockEndDate}
                                    minimumDate={new Date()} // optional
                                    icon="calender"
                                />
                            </View>
                            <View style={styles.addressContainer3}>
                                <AddressInput
                                    heading={t('Reason')}
                                    placeholder={t('EnterReason')}
                                    value={reason}
                                    onChangeText={setReason}
                                    width='100%'
                                    autocapitalize={"sentences"}
                                />
                            </View>
                            <View
                                style={styles.BlockButtonContainer}
                            >
                                <CustomButton
                                    title={t('BlockAvailability')}
                                    width='100%'
                                    onPress={() => {
                                        // if (!reason) {
                                        //     ToastMsg(t('EnterBlockReason'), 'bottom')
                                        //     return;
                                        // }
                                        // handleBlockDate({
                                        //     "doctorId": doctorId,
                                        //     "fromDate": selectedBlockStartDate,
                                        //     "toDate": selectedBlockEndDate,
                                        //     "reason": reason,
                                        //     "clinicId": GlobalSelectedClinicId,
                                        // })


                                        if (!selectedBlockStartDate) {
                                            ToastMsg(t('PleaseSelectStartDate'), 'bottom');
                                            return;
                                        }

                                        if (!selectedBlockEndDate) {
                                            ToastMsg(t('PleaseSelectEndDate'), 'bottom');
                                            return;
                                        }

                                        const from = moment(selectedBlockStartDate, "DD-MM-YYYY");
                                        const to = moment(selectedBlockEndDate, "DD-MM-YYYY");

                                        if (to.isBefore(from)) {
                                            ToastMsg(t('EndDateShouldBeAfterStartDate'), 'bottom');
                                            return;
                                        }

                                        if (!reason) {
                                            ToastMsg(t('EnterBlockReason'), 'bottom');
                                            return;
                                        }
                                        console.log(
                                            doctorId,
                                            selectedBlockStartDate,
                                            selectedBlockEndDate,
                                            reason,
                                        )
                                        handleBlockDate({
                                            doctorId,
                                            fromDate: selectedBlockStartDate,
                                            toDate: selectedBlockEndDate,
                                            reason,
                                            clinicId: GlobalSelectedClinicId,
                                        });

                                    }}
                                />
                            </View>

                        </View>
                    }
                </View>
            </KeyboardAwareWrapper>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        justifyContent: 'flex-end',
        backgroundColor: Colors.shadow
    },
    BlockButtonContainer: {
        width: "100%",
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: '3%'
    },
    modal: {
        backgroundColor: Colors.white,
        borderTopLeftRadius: '8%',
        borderTopRightRadius: '8%',
        paddingHorizontal: '5%',
        paddingVertical: '3%',
        alignItems: 'center'
    },
    closeButton: {
        alignSelf: 'center',
        marginBottom: '2%',
        backgroundColor: Colors.white,
        padding: '4%',
        borderRadius: '50%',
    },
    addressContainer3: {
        paddingVertical: '2%',
        width: '100%',

    },
    modeButton3: {
        paddingVertical: '3%',
        // marginHorizontal: '2%',
        borderRadius: (wp * 2) / 100,
        borderColor: Colors.blue,
        borderWidth: 1,
        backgroundColor: Colors.white,
        width: '35%',
        alignItems: 'center',
        justifyContent: 'center',
    },
    modeText2: {
        fontFamily: Fonts.SemiBold,
        fontSize: ResponsiveFont(12),
        lineHeight: ResponsiveFont(15),
        color: Colors.blue,
    },
    startEndDateContainer: {
        flexDirection: "row",
        justifyContent: 'space-between',
        width: '100%',
        // paddingHorizontal: '3%'
    },
    BlockedContainer: {
        width: '90%',
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: '5%'
    },
    BlockAvailabiltyIcon: {
        width: wp * 16 / 100,
        height: wp * 16 / 100,
        resizeMode: 'contain'
    },
    iconClose: {
        width: wp * 5 / 100,
        height: wp * 5 / 100,
        resizeMode: 'contain'
    },
    title: {
        fontSize: 18,
        fontWeight: '600',
        textAlign: 'center',
        marginBottom: 15,
    },
    modeContainer3: {
        width: '100%',
        flexDirection: 'row',
        justifyContent: 'flex-start',
        // padding: '3%'
        // backgroundColor:'green',
        marginVertical: '3.5%'
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderWidth: 1,
        borderColor: '#e0e0e0',
        borderRadius: 12,
        paddingHorizontal: 10,
        paddingVertical: 12,
        marginBottom: 10,
    },
    icon: {
        width: 24,
        height: 24,
        resizeMode: 'contain',
    },
    infoText: {
        flex: 1,
        marginLeft: 10,
        fontSize: 16,
        color: '#333',
    },
    listingCard: {
        width: wp * 90 / 100,
        alignSelf: 'center',
        paddingHorizontal: '4%'
    },
    modeContainer: {
        width: '100%',
        flexDirection: 'row',
        justifyContent: 'flex-start',
        paddingVertical: '3%',
    },
    modeButton: {
        paddingVertical: '1%',
        marginHorizontal: '2%',
        borderRadius: (wp * 2) / 100,
        borderColor: Colors.blue,
        borderWidth: 1,
        backgroundColor: Colors.white,
        width: '25%',
        alignItems: 'center',
        justifyContent: 'center',
    },
    modeText: {
        fontFamily: Fonts.SemiBold,
        fontSize: ResponsiveFont(14),
        lineHeight: ResponsiveFont(17),
        color: Colors.blue,
    },
    slotContainer: {
        width: '100%',
        flexDirection: 'row',
        paddingVertical: '1%',
        justifyContent: 'space-between',
    },
    addressContainer4: {
        // flexDirection: 'row',
        // backgroundColor:'red'
        marginVertical: '3%',
        width: '100%'
    },

});

