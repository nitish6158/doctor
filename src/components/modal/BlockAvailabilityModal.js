import React from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    Modal,
    Image,
    KeyboardAvoidingView,
    ScrollView,
    Platform,
    TouchableWithoutFeedback,
    Keyboard
} from 'react-native';

import {
    Images,
    Colors,
    WindowWidth as wp,
    Fonts,
    ResponsiveFont
} from '../../assets';

import { ToastMsg } from '../Toast';
import { CustomTimeInput, TimePicker, CustomDateInput, CustomTextInput } from '../input';
import { CustomButton } from '../button';
import { useTranslation } from '../customhooks';
import moment from 'moment';

export const BlockAvailabilityModal = ({
    visible,
    onCloseBlockAvailabilityModal,
    selectedSlot,
    reason,
    onBlockPress,
    doctorId,
    GlobalSelectedClinicId,
    handleBlockDate,
    isBlockByDate,
    setIsBlockByDate,
    formatDateDDMMYYYY,
    selectedBlockStartDate,
    setSelectedBlockStartDate,
    selectedBlockEndDate,
    setSelectedBlockEndDate,
    blockStartTime,
    setBlockStartTime,
    blockEndTime,
    setBlockEndTime,
    setReason
}) => {
    const t = useTranslation();

    return (
        <Modal
            animationType="fade"
            transparent
            visible={visible}
            onRequestClose={onCloseBlockAvailabilityModal}
            presentationStyle="overFullScreen"
            statusBarTranslucent
        >
            <KeyboardAvoidingView
                style={{ flex: 1 }}
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                keyboardVerticalOffset={Platform.OS === 'android' ? 30 : 0}
            >
                <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                    <View style={styles.overlay}>
                        <ScrollView
                            contentContainerStyle={{
                                flexGrow: 1,
                                justifyContent: 'flex-end'
                            }}
                            keyboardShouldPersistTaps="handled"
                        >
                            <TouchableOpacity style={styles.closeButton} onPress={onCloseBlockAvailabilityModal}>
                                <Image
                                    source={Images.icon_cross}
                                    style={{
                                        width: wp * 5 / 100,
                                        height: wp * 5 / 100,
                                        resizeMode: 'contain'
                                    }}
                                />
                            </TouchableOpacity>

                            <View style={styles.modal}>
                                <Text style={styles.title}>{t('BlockAvailability')}</Text>

                                {selectedSlot ? (
                                    <>
                                        <View style={styles.modeContainer3}>
                                            <View
                                                style={[styles.modeButton3, { backgroundColor: Colors.blue }]}
                                            >
                                                <Text style={[styles.modeText2, { color: Colors.white }]}>
                                                    {t('BlockByTime')}
                                                </Text>
                                            </View>
                                        </View>

                                        <CustomDateInput
                                            placeholder={formatDateDDMMYYYY}
                                            icon="calender"
                                            width="100%"
                                            marginVertical="2%"
                                            value={selectedSlot?.date}
                                            onDateChange={setSelectedBlockStartDate}
                                            paddingVertical="1.5%"
                                            minimumDate={new Date()}
                                            editable={false}
                                        />

                                        <View style={styles.startEndDateContainer}>
                                            <TimePicker
                                                value={selectedSlot?.startTime}
                                                onChange={setBlockStartTime}
                                                label={t('FromDate')}
                                                editable={false}
                                            />
                                            <TimePicker
                                                value={selectedSlot?.endTime}
                                                onChange={setBlockEndTime}
                                                label={t('ToDate')}
                                                minTime={blockStartTime}
                                                editable={false}
                                            />
                                        </View>
                                    </>
                                ) : (
                                    <>
                                        <View style={styles.modeContainer3}>
                                            <TouchableOpacity
                                                style={[styles.modeButton3, {
                                                    marginHorizontal: '0%',
                                                    backgroundColor: Colors.blue
                                                }]}
                                                onPress={() => { setIsBlockByDate(true) }}
                                            >
                                                <Text style={[styles.modeText2, { color: Colors.white }]}>
                                                    {t('BlockByDate')}
                                                </Text>
                                            </TouchableOpacity>
                                        </View>

                                        <View style={styles.startEndDateContainer}>
                                            <CustomDateInput
                                                placeholder={t('FromDate')}
                                                value={selectedBlockStartDate}
                                                onDateChange={setSelectedBlockStartDate}
                                                minimumDate={new Date()}
                                                icon="calender"
                                            />
                                            <CustomDateInput
                                                placeholder={t('ToDate')}
                                                value={selectedBlockEndDate}
                                                onDateChange={setSelectedBlockEndDate}
                                                minimumDate={new Date()}
                                                icon="calender"
                                            />
                                        </View>
                                    </>
                                )}

                                <View style={styles.addressContainer3}>
                                    <CustomTextInput
                                        heading={t('Reason')}
                                        placeholder={t('EnterReason')}
                                        value={reason}
                                        onChangeText={setReason}
                                        width="100%"
                                        autocapitalize="sentences"
                                        icon={false}
                                        required = {true}
                                    />
                                </View>

                                <View style={styles.BlockButtonContainer}>
                                    <CustomButton
                                        title={t('BlockAvailability')}
                                        width="100%"
                                        onPress={() => {
                                            if (selectedSlot) {
                                                onBlockPress({
                                                    date: selectedSlot.date,
                                                    clinicId: selectedSlot.clinicId,
                                                    doctorId,
                                                    timeSlotId: selectedSlot.timeSlotId,
                                                    reason
                                                });
                                            } else {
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

                                                handleBlockDate({
                                                    doctorId,
                                                    fromDate: selectedBlockStartDate,
                                                    toDate: selectedBlockEndDate,
                                                    reason,
                                                    clinicId: GlobalSelectedClinicId
                                                });
                                            }
                                        }}
                                    />
                                </View>
                            </View>
                        </ScrollView>
                    </View>
                </TouchableWithoutFeedback>
            </KeyboardAvoidingView>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: Colors.shadow,
    },
    BlockButtonContainer: {
        width: "100%",
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: '3%'
    },
    modal: {
        backgroundColor: Colors.white,
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        paddingHorizontal: '5%',
        paddingTop: '3%',
        alignItems: 'center'
    },
    closeButton: {
        alignSelf: 'center',
        marginBottom: '2%',
        backgroundColor: Colors.white,
        padding: '4%',
        borderRadius: 999,
    },
    addressContainer3: {
        paddingVertical: '2%',
        width: '100%',
    },
    modeButton3: {
        paddingVertical: '3%',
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
        marginVertical: '3.5%'
    },
});
