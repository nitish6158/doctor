import React from 'react';
import { View, Text, Image, ImageBackground, BackHandler, TouchableOpacity } from 'react-native';
import { OnboardingStyles } from './OnboardingStyles';
import { Images, Colors } from '../../assets';
import { CustomButton } from '../../components/button';
import { FloatingBackgroundCard } from '../../components/card';
import { useTranslation } from '../../components/customhooks';
import { useFocusEffect } from '@react-navigation/native';
import { WindowWidth as wp } from '../../assets';
const OnboardingScreen = (props) => {
    const t = useTranslation();
    const handleNavigation = (target) => {
        props.navigation.navigate('AuthStack', { screen: target })

    }

    useFocusEffect(
        React.useCallback(() => {
            const fromLanguageScreen = props.route?.params?.fromLanguageScreen;
            const backAction = () => {
                if (!fromLanguageScreen) {
                    BackHandler.exitApp();
                    return true;
                }
                return false;
            };
            const backHandler = BackHandler.addEventListener(
                'hardwareBackPress',
                backAction,
            );
            return () => backHandler.remove();
        }, [props.route?.params]),
    );

    return (
        <ImageBackground
            source={Images.backgroundImage}
            style={OnboardingStyles.background}
            resizeMode="cover"
        >
            <View style={OnboardingStyles.container}>

                <View style={OnboardingStyles.topSection}>
                    <Image source={Images.doctorImage} style={OnboardingStyles.doctorImage} />
                </View>

                <View style={OnboardingStyles.bottomSection}>

                    <FloatingBackgroundCard >
                        <View style={OnboardingStyles.LangArea}>
                            <TouchableOpacity onPress={() => props.navigation.navigate('OnboardingLanguageScreen')}>
                                <Image
                                    source={Images.language_convert}
                                    style={{
                                        height: wp * 10 / 100,
                                        width: wp * 10 / 100,
                                        resizeMode: 'contain',
                                        margin: wp * 2.5 / 100,
                                        tintColor: Colors.blue
                                    }}
                                />
                            </TouchableOpacity>
                        </View>
                        <View style={{ flex: 9.3, width: '100%' }}>
                            <View style={OnboardingStyles.textArea}>
                                <View style={OnboardingStyles.textContainer1}>
                                    <Text style={OnboardingStyles.title}>{t('Medicine')}</Text>

                                </View>
                                <View style={OnboardingStyles.textContainer2}>
                                    <Text style={OnboardingStyles.subtitle}>{t('BecomeADoctorFor')}</Text>
                                </View>

                            </View>
                            <View style={OnboardingStyles.buttonArea}>
                                <CustomButton
                                    title={t('loginToYourAccount')}
                                    onPress={() => { handleNavigation('LoginScreen') }}
                                    backgroundColor={Colors.blue}
                                    textColor={Colors.white}
                                    marginVertical='1%'

                                />
                                <CustomButton
                                    title={t('register')}
                                    onPress={() => { handleNavigation('SignupScreen') }}
                                    backgroundColor={Colors.white}
                                    textColor={Colors.font_blue}
                                    isborder={true}
                                    marginVertical='1%'
                                />
                            </View>
                        </View>
                    </FloatingBackgroundCard>

                </View>
            </View>
        </ImageBackground>
    );
};

export default OnboardingScreen;
