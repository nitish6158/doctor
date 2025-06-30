import React, { useState } from 'react';
import {
    View,
    Text,
    ImageBackground,
    KeyboardAvoidingView,
    ScrollView,
    Platform,
    TouchableOpacity,
    Image,
} from 'react-native';
import { I18nManager } from 'react-native';
import {
    ResponsiveFont,
    Images
} from '../../../../../assets';
import { DownloadButton } from '../../../../../components/button';
import { SuccessModal, Loader } from '../../../../../components/modal';
import { useTranslation, usePdfDownloader } from '../../../../../components/customhooks';
import { FILE_BASE_URL } from '../../../../../Redux/config';
import { LoginStyles } from '../../../../auth/login/LoginStyles';
import { FloatingBackgroundCard } from '../../../../../components/card';
import { connect } from 'react-redux';
import { SignupStyles } from '../../../../auth/signup/SignupStyles';
import { BankFormStyles } from '../bankDetailsForm/BankFormStyles';
import AppWrapper from '../../../../../components/AppWrapper';
const ContractScreen = (props) => {
    const t = useTranslation();
    const { downloadFile, loading: downloadLoading } = usePdfDownloader();
    const [isModal, setIsmodal] = useState(false);
    return (
        <AppWrapper>
            <ImageBackground
                source={Images.backgroundImage}
                style={LoginStyles.background}
                resizeMode="cover"
            >
                {/* <View style={BankFormStyles.topView}>
                    <TouchableOpacity
                        style={BankFormStyles.tabNameContainer1}
                        onPress={() => props.navigation.goBack()}
                    >
                        <Image
                            source={Images.back_Icon}
                            style={[BankFormStyles.backIcon, {
                                transform: [
                                    {
                                        scaleX: I18nManager.isRTL ? -1 : 1
                                    }]
                            }]}
                        />
                    </TouchableOpacity>
                    <View style={BankFormStyles.tabNameContainer}>
                        <Text
                            style={[
                                BankFormStyles.tabName,
                                { textAlign: I18nManager.isRTL ? 'right' : 'left' },
                            ]}
                        >
                            {t('contract')}
                        </Text>
                    </View>
                </View> */}

                <View style={BankFormStyles.header}>
                    <View style={BankFormStyles.header5}>
                        <TouchableOpacity
                            style={BankFormStyles.backIconContainer}
                            onPress={() => {
                                props.navigation.goBack();
                            }}>
                            <Image
                                source={Images.back_Icon}
                                style={[
                                    BankFormStyles.backIcon,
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
                        <View style={BankFormStyles.centerContainer}>
                            <Text style={BankFormStyles.tabName}>{t('contract')}</Text>
                        </View>
                    </View>
                </View>


                <FloatingBackgroundCard customStyles={BankFormStyles.bottomView}>
                    <KeyboardAvoidingView
                        style={[LoginStyles.container, { width: '100%' }]}
                        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                    >
                        <ScrollView
                            keyboardShouldPersistTaps="handled"
                            contentContainerStyle={LoginStyles.scrollContainer}
                        >
                            <View style={SignupStyles.bottomView}>
                                <DownloadButton
                                    heading={t('DownloadContractInfo')}
                                    title={t('DownloadUploadedContract')}
                                    onPress={() => downloadFile(FILE_BASE_URL + props?.userData?.contractDoctor)}
                                    width='100%'
                                    textStyle={BankFormStyles.textStyle}
                                />
                                <SuccessModal
                                    heading={t('SignUpSuccessful')}
                                    subHeading={t('welcomeToMedicineApp')}
                                    isModalOpen={isModal}
                                    onClose={() => setIsmodal(false)}
                                />
                            </View>
                        </ScrollView>
                    </KeyboardAvoidingView>
                </FloatingBackgroundCard>

                <Loader visible={downloadLoading} />
            </ImageBackground>
        </AppWrapper>
    );
};

const mapStateToProps = (state) => ({
    userData: state.authReducer.userData,
    appLanguage: state.authReducer.appLanguage,
});

export default connect(mapStateToProps)(ContractScreen);
