import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Modal, Image, KeyboardAvoidingView, Pressable } from 'react-native';
import { Images, Colors, WindowWidth as wp, WindowHeight as hp, Fonts, ResponsiveFont } from '../../assets';
import { ToastMsg } from '../Toast';
import { AddressInput, CustomAmountInput, } from '../input';
import { CustomButton } from '../button';
import { useTranslation } from '../customhooks';
import ButtonComp from '../../screens/tabs/profile/tabScreens/payment/ButtonComp';
export const PerchasePlanModal = ({
    visible,
    onClose,
    isLoading,
    onPressConform,
    plan ,
}) => {
    const t = useTranslation()

    return (
        <Modal
            animationType="slide"
            transparent
            visible={visible}
            onRequestClose={onClose}
            presentationStyle="overFullScreen"
            statusBarTranslucent={true}
        >
            <Pressable
                onPress={onClose}
                style={styles.overlay}
            >
                <View style={styles.modal}>
                    <Text style={styles.title}>{t('Conform')}</Text>

                    <Text style={styles.paymentText}>
                        {t('WalletDeductionNotice_Part1')}{' '}
                        <Text style={styles.paymentHighlight}>${plan?.price}</Text>{' '}
                        {t('WalletDeductionNotice_Part2')}
                    </Text>

                    <View style={styles.addressContainer4}>
                        <ButtonComp
                            onPress={onPressConform}
                            btnStyle={{ backgroundColor: Colors.blue, marginVertical: 16 }}
                            text={t('PayFromWallet')}
                            isLoading={isLoading}
                            disabled={!plan?.price || isLoading}
                        />
                    </View>
                </View>
            </Pressable>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        justifyContent: 'center',
        backgroundColor: Colors.shadow,
        alignItems: 'center'
    },
    modal: {
        backgroundColor: Colors.white,
        borderRadius: '10%',
        padding: '10%',
        alignItems: 'center',
        width: '95%'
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
    paymentHighlight: {
        color: Colors.blue,
        fontFamily: Fonts.Bold,
        fontSize: ResponsiveFont(16),
        lineHeight: ResponsiveFont('125%'),
    },
    paymentText: {
        fontSize: ResponsiveFont(16),
        color: Colors.black,
        fontFamily: Fonts.Bold,
        width: wp * 90 / 100,
        lineHeight: ResponsiveFont('125%'),
        textAlign: 'center'
    },
});

