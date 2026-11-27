import React, { useEffect, useRef, useState } from 'react';
import {
    View,
    Text,
    Image,
    ImageBackground,
    TouchableOpacity,
    StyleSheet,
    Keyboard,
    KeyboardAvoidingView,
    Platform,
    Dimensions,
    Alert,
    TouchableWithoutFeedback,
} from 'react-native';

import {
    CodeField,
    Cursor,
    useBlurOnFulfill,
    useClearByFocusCell,
} from 'react-native-confirmation-code-field';

import { Images, Colors, Fonts, ResponsiveFont, WindowWidth as wp } from '../../../assets';
import { connect } from 'react-redux';
import { Loader } from '../../../components/modal';
import { useTranslation } from '../../../components/customhooks';
import { VerifyOtpAction, ResendOtpAction } from '../../../Redux/actions';
const CELL_COUNT = 6;
const { width } = Dimensions.get('window');

const OtpVerificationScreen = (props) => {
    const t = useTranslation();

    const [value, setValue] = useState('');
    const [timeLeft, setTimeLeft] = useState(60);
    const [isResendVisible, setIsResendVisible] = useState(false);

    const timerRef = useRef(null);

    const phoneNumber = props.route?.params?.phoneNumber || '';
    const email = props.route?.params?.email || '';

    const ref = useBlurOnFulfill({ value, cellCount: CELL_COUNT });
    const [codeProps, getCellOnLayoutHandler] = useClearByFocusCell({
        value,
        setValue,
    });

    useEffect(() => {
        startTimer();
        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
        };
    }, []);

    const startTimer = () => {
        setIsResendVisible(false);
        setTimeLeft(60);

        if (timerRef.current) clearInterval(timerRef.current);

        timerRef.current = setInterval(() => {
            setTimeLeft(prev => {
                if (prev <= 1) {
                    clearInterval(timerRef.current);
                    setIsResendVisible(true);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
    };

    const handleVerify = () => {
        Keyboard.dismiss();

        if (value.length < 6) {
            Alert.alert(t('enterValidOtp'));
            return;
        }

        const reqParams = {
            otp: value,
            phoneNumber,
        };

        props.VerifyOtpAction(reqParams);
    };

    const handleResend = async () => {
        const reqParams = {
            email,
            phoneNumber,
        };

        const response = await props.ResendOtpAction(reqParams);

        if (response?.status === 200) {
            Alert.alert(response?.message || t('otpSent'));
            startTimer();
        } else {
            Alert.alert(t('somethingWentWrong'));
        }
    };

    return (
        <ImageBackground
            source={Images.login_background}
            style={styles.background}
            resizeMode="cover"
        >
            <KeyboardAvoidingView
                style={{ flex: 1 }}
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            >
                <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                    <View style={styles.container}>
                        <TouchableOpacity onPress={() => { props.navigation.goBack() }}>
                            <View style={styles.closeButton}>
                                <Text style={styles.closeText}>×</Text>
                            </View>
                        </TouchableOpacity>
                        <View style={styles.modalContainer}>

                            <Text style={styles.modalTitle}>
                                {t('OtpVerification')}
                            </Text>

                            <Text style={styles.modalSubtitle}>
                                {t('WeHaveSentOtp')}
                            </Text>

                            <Text style={styles.phoneText}>
                                {phoneNumber}
                            </Text>

                            <Text style={styles.heading}>
                                {t('EnterOtp')}
                            </Text>

                            <CodeField
                                ref={ref}
                                {...codeProps}
                                value={value}
                                onChangeText={setValue}
                                cellCount={CELL_COUNT}
                                rootStyle={styles.otpContainer}
                                keyboardType="number-pad"
                                textContentType="oneTimeCode"
                                renderCell={({ index, symbol, isFocused }) => (
                                    <View
                                        key={index}
                                        style={[
                                            styles.cell,
                                            isFocused && styles.focusCell,
                                        ]}
                                        onLayout={getCellOnLayoutHandler(index)}
                                    >
                                        <Text style={styles.cellText}>
                                            {symbol || (isFocused ? <Cursor /> : null)}
                                        </Text>
                                    </View>
                                )}
                            />

                            {!isResendVisible ? (
                                <Text style={styles.timerText}>
                                    {timeLeft} {t('SecondsShort')}
                                </Text>
                            ) : (
                                <TouchableOpacity
                                    onPress={handleResend}
                                    style={styles.resendButton}
                                >
                                    <Text style={styles.resendText}>
                                        {t('Resend')}
                                    </Text>
                                </TouchableOpacity>
                            )}

                            <TouchableOpacity
                                style={styles.verifyButton}
                                onPress={handleVerify}
                            >
                                <Text style={styles.verifyText}>
                                    {t('Verify')}
                                </Text>
                            </TouchableOpacity>

                        </View>
                    </View>
                </TouchableWithoutFeedback>
            </KeyboardAvoidingView>

            <Loader visible={props.loading} />
        </ImageBackground>
    );
};

const mapStateToProps = state => ({
    loading: state.authReducer.loading,
});

const mapDispatchToProps = {
    VerifyOtpAction,
    ResendOtpAction,
};

export default connect(mapStateToProps, mapDispatchToProps)(OtpVerificationScreen);

const styles = StyleSheet.create({
    background: { flex: 1 },

    container: {
        flex: 1,
        justifyContent: 'flex-end',
        alignItems: 'center',
        backgroundColor: Colors.shadow,
    },

    closeButton: {
        width: wp * 12 / 100,
        height: wp * 12 / 100,
        backgroundColor: Colors.white,
        borderRadius: wp * 6 / 100,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: wp * 3 / 100,
    },

    closeText: {
        fontSize: ResponsiveFont(28),
        color: Colors.red,
        fontFamily: Fonts.Bold,
    },

    modalContainer: {
        width,
        backgroundColor: Colors.white,
        borderTopLeftRadius: wp * 5 / 100,
        borderTopRightRadius: wp * 5 / 100,
        alignItems: 'center',
        paddingBottom: wp * 5 / 100,
    },

    modalImage: {
        width: wp * 45 / 100,
        height: wp * 45 / 100,
        marginVertical: wp * 4 / 100,
    },

    modalTitle: {
        fontSize: ResponsiveFont(20),
        fontFamily: Fonts.Bold,
        color: Colors.black,
        marginBottom: wp * 2 / 100,
        marginTop: wp * 5 / 100,
    },

    modalSubtitle: {
        fontSize: ResponsiveFont(13),
        fontFamily: Fonts.Medium,
        color: Colors.gray,
        marginBottom: wp * 3 / 100,
    },

    phoneText: {
        fontSize: ResponsiveFont(14),
        fontFamily: Fonts.Bold,
        marginBottom: wp * 5 / 100,
    },

    heading: {
        width: '90%',
        fontSize: ResponsiveFont(14),
        fontFamily: Fonts.Medium,
        marginBottom: wp * 2 / 100,
    },

    otpContainer: {
        marginBottom: wp * 4 / 100,
    },

    cell: {
        width: wp * 12 / 100,
        height: wp * 14 / 100,
        borderWidth: 1,
        borderRadius: 2,
        borderColor: Colors.gray,
        justifyContent: 'center',
        alignItems: 'center',
        marginHorizontal: wp * 1.5 / 100,
    },

    focusCell: {
        borderColor: Colors.blue,
    },

    cellText: {
        fontSize: ResponsiveFont(18),
        fontFamily: Fonts.Bold,
    },

    timerText: {
        fontSize: ResponsiveFont(18),
        color: Colors.blue,
        marginBottom: wp * 4 / 100,
    },

    resendButton: {
        backgroundColor: Colors.blue,
        padding: wp * 3 / 100,
        borderRadius: 8,
        marginBottom: wp * 4 / 100,
    },

    resendText: {
        color: Colors.white,
        fontSize: ResponsiveFont(16),
        fontFamily: Fonts.Bold,
    },

    verifyButton: {
        width: '90%',
        height: wp * 14 / 100,
        backgroundColor: Colors.blue,
        borderRadius: wp * 4 / 100,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: wp * 6 / 100,
    },

    verifyText: {
        color: Colors.white,
        fontFamily: Fonts.Bold,
        fontSize: ResponsiveFont(16),
    },
});
