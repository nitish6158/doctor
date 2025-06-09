import React from 'react';
import { Text, TouchableOpacity, Pressable, StyleSheet, Modal, Image, View } from 'react-native';
import { Colors, Fonts, Images, WindowWidth as wp, ResponsiveFont, WindowHeight as hp, opacityOfButton } from '../../assets';
import { useTranslation } from '../customhooks';

export const MakePaymentModal = ({
    heading = 'make payment',
    count = 0,
    isModalOpen = false,
    onClose,
    handleOnpress,
}) => {
    const t = useTranslation()
    return (
        <Modal
            visible={isModalOpen}
            transparent={true}
            animationType='fade'
            onRequestClose={
                onClose
            }
            presentationStyle="overFullScreen"
            statusBarTranslucent={true}
        >
            <View style={
                styles.modalmainView}>
                <Pressable
                    style={styles.presableView}
                    onPress={onClose}
                >
                    <Image
                        source={
                            Images.makepayment
                        }
                        style={styles.image}
                        resizeMode='contain'
                    />
                    <Text style={styles.heading}>
                        {t('JobPreferenceMatchesFull_Part1')}{' '}
                        <Text style={styles.blueText}>{count} Matchings</Text>{' '}
                        {t('JobPreferenceMatchesFull_Part2')}
                    </Text>
                    <TouchableOpacity
                        onPress={handleOnpress}
                        style={styles.topView}>
                        <Text style={styles.heading1}>{t('MakePayment')}</Text>
                    </TouchableOpacity>
                </Pressable>
            </View>

        </Modal>
    );
};

const styles = StyleSheet.create({
    modalmainView: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: Colors.hideBlue
    },
    presableView: {
        width: '95%',
        backgroundColor: Colors.white,
        borderRadius: (wp * 8) / 100,
        alignItems: 'center',
        // flex:6
        paddingVertical: wp * 4 / 100,
        // paddingVertical: (wp * 15) / 100
    },
    topView: {
        backgroundColor: Colors.lightblue3,
        width: wp * 45 / 100,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 25,
        paddingVertical: wp * 2 / 100,
        marginTop: wp * 3 / 100,
    },
    blueText: {
        color: Colors.blue,
        fontFamily: Fonts.Bold,
    },

    image: {
        width: (wp * 75) / 100,
        height: (wp * 55) / 100,
        resizeMode: 'contain'
    },
    heading: {
        fontSize: ResponsiveFont(16),
        color: Colors.black,
        fontFamily: Fonts.Bold,
        textAlign: 'center',
        // backgroundColor:'red',
        width: wp * 90 / 100,
        lineHeight: ResponsiveFont('125%')
    },
    heading2: {
        fontSize: ResponsiveFont(16),
        color: Colors.black,
        fontFamily: Fonts.Bold,
        textAlign: 'center',
        // backgroundColor:'red',
        width: wp * 90 / 100,
        lineHeight: ResponsiveFont('125%')
    },
    heading1: {
        fontSize: ResponsiveFont(18),
        color: Colors.blue,
        fontFamily: Fonts.SemiBold,
        textAlign: 'center',
    }
});

