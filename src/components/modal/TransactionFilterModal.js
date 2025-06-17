import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Modal, Image, KeyboardAvoidingView } from 'react-native';
import { Images, Colors, WindowWidth as wp, WindowHeight as hp, Fonts, ResponsiveFont } from '../../assets';
import { useTranslation } from '../customhooks';
import ButtonComp from '../../screens/tabs/profile/tabScreens/payment/ButtonComp';
import { CustomDateInput } from '../input';
import moment from 'moment';
import { formatDateDDMMYYYY, formatDateYYYYMMDD } from '../../screens/tabs/agenda/components/calendarHelpers';
export const TransactionFilterModal = ({
    today,
    visible,
    onClose,
    onPressSuccess,
    startDate,
    setStartDate,
    endDate,
    setEndDate,
    onClose2,
}) => {
    const t = useTranslation()
    const [tempStartDate, setTempStartDate] = useState(today);
    const [tempEndDate, setTempEndDate] = useState(today);

    // useEffect(() => {
    //     setTempStartDate(startDate); 
    //     setTempEndDate(endDate);  
    // }, [startDate, endDate]);

    useEffect(() => {
        setTempStartDate(startDate || today);
        setTempEndDate(endDate || today);
    }, [startDate, endDate, today]);


    const handleSelect = () => {
        const start = moment(tempStartDate, "DD-MM-YYYY");
        const end = moment(tempEndDate, "DD-MM-YYYY");

        if (end.isBefore(start)) {
            alert("End date should be greater than or equal to start date.");
            return;
        }
        console.log(tempStartDate, tempEndDate)
        setStartDate(tempStartDate);
        setEndDate(tempEndDate);
        onPressSuccess(tempStartDate,tempEndDate);
    };


    return (
        <Modal
            animationType="slide"
            transparent
            visible={visible}
            onRequestClose={onClose2}
            presentationStyle="overFullScreen"
            statusBarTranslucent={true}
        >
            <KeyboardAvoidingView
                style={{ flex: 1 }}
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            >
                <View style={styles.overlay}>

                    <TouchableOpacity style={styles.closeButton} onPress={onClose}>
                        <Image source={Images.icon_cross} style={styles.iconClose} />
                    </TouchableOpacity>

                    <View style={styles.modal}>
                        <Text style={styles.title}>{t('Filter')}</Text>
                        <View style={styles.addressContainer4}>
                            <CustomDateInput
                                placeholder={formatDateDDMMYYYY}
                                icon="calender"
                                width="100%"
                                marginVertical="2%"
                                value={tempStartDate}
                                onDateChange={setTempStartDate}
                                paddingVertical='1.5%'
                                maximumDate={new Date()}
                            />
                            <CustomDateInput
                                placeholder={formatDateDDMMYYYY}
                                icon="calender"
                                width="100%"
                                marginVertical="2%"
                                value={tempEndDate}
                                onDateChange={setTempEndDate}
                                paddingVertical='1.5%'
                                maximumDate={new Date()}
                            />
                            <ButtonComp
                                onPress={handleSelect}
                                btnStyle={{ backgroundColor: Colors.blue, marginVertical: 16 }}
                                text={t('Select')}
                            />
                        </View>
                    </View>
                </View>
            </KeyboardAvoidingView>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        justifyContent: 'flex-end',
        backgroundColor: Colors.shadow
    },
    modal: {
        backgroundColor: Colors.white,
        borderTopLeftRadius: '8%',
        borderTopRightRadius: '8%',
        padding: '8%',
        alignItems: 'center'

    },
    closeButton: {
        alignSelf: 'center',
        marginBottom: '2%',
        backgroundColor: Colors.white,
        padding: '4%',
        borderRadius: '50%',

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

    addressContainer4: {
        // flexDirection: 'row',
        // backgroundColor:'red'
        marginVertical: '3%',
        width: '100%'
    },
});

