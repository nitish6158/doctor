import React, { useEffect, useState, useCallback } from 'react';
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
import { Colors, Images, ResponsiveFont } from '../../assets';
import { CustomButton, DownloadButton, UploadFileButton } from '../../components/button';
import { SuccessModal, Loader } from '../../components/modal';
import { useTranslation, usePdfDownloader, useFileUpload } from '../../components/customhooks';
import { END_POINT, FILE_BASE_URL } from '../../Redux/config';
import { LoginStyles } from '../auth/login/LoginStyles';
import { FloatingBackgroundCard } from '../../components/card';
import { connect } from 'react-redux';
import { SignupStyles } from '../auth/signup/SignupStyles';
import { BankFormStyles } from '../tabs/drawer/tabScreens/bankDetailsForm/BankFormStyles';
import AppWrapper from '../../components/AppWrapper';
import { UploadDocumentForOnlineAccess, UpdateUserInfo, ClearHomeReducer } from '../../Redux/actions';
import { ToastMsg } from '../../components/Toast';
import { useLanguage } from '../../context/LanguageContext';
const NexttextStyle = {
    fontSize: ResponsiveFont(18),
};
const OnlineAccess = (props) => {
    const t = useTranslation();
      const { appLanguage } = useLanguage();
    
    const [uploadedFile, setUploadedFile] = useState('');
    const { uploadFile, loading, fileUrl, error } = useFileUpload(
        END_POINT.fileUpload,
    );
    const [isModal, setIsmodal] = useState(false);
    const handleFileUpload = async () => {
        const response = await uploadFile();
        if (response?.success) {
            setUploadedFile(response?.fileUrl);
        }
    };
    const handleFinishSetup = () => {
        if (uploadedFile == '') {
            ToastMsg(t('uploadDocumentsForVerification'), 'bottom');
            return false;
        }
        let reqParam = {
            userId: props?.userData?.id,
            url: uploadedFile,
        }
        props?.UploadDocumentForOnlineAccess(reqParam)
    }
    const updateUserData = async () => {
        const req = {
            doctorId: props?.userData?.id,
            doctorStaffId: props?.userData?.doctorStaff
                ? props?.userData?.adminResponsePayload?.id
                : 0,
            appLanguage: appLanguage?.toLowerCase(),
        };
        await props.UpdateUserInfo(req);
    }
    const clear = async () => {
        await props?.ClearHomeReducer()
    }
    useEffect(() => {
        if (
            props?.responseCode
            && props?.responseCode == 200
            && props?.errMsg) {
            ToastMsg(t(props?.errMsg), 'bottom');
            clear();
            updateUserData();
            props.navigation.goBack();
        } else if (
            props?.responseCode
            && props?.responseCode !== 200
            && props?.errMsg) {
            ToastMsg(t(props?.errMsg), 'bottom');
            clear();
        }
    }, [props?.responseCode])
    return (
        <AppWrapper>
            <ImageBackground
                source={Images.backgroundImage}
                style={LoginStyles.background}
                resizeMode="cover"
            >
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
                            <Text style={BankFormStyles.tabName}>{t('onlineConsultationApproval')}</Text>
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
                                <UploadFileButton
                                    heading={t('uploadDocumentsForVerification')}
                                    title={t('upload')}
                                    onPress={() => {
                                        handleFileUpload();
                                    }}
                                    width="100%"
                                    fileurl={uploadedFile}
                                    // disabled={pdfUrl == null}
                                    required={true}
                                    onclear={() => {
                                        setUploadedFile(null);
                                    }}
                                />

                                <CustomButton
                                    title={t('submitNow')}
                                    onPress={handleFinishSetup}
                                    backgroundColor={Colors.blue}
                                    textColor={Colors.white}
                                    textStyle={NexttextStyle}
                                    width="100%"
                                />

                            </View>
                        </ScrollView>
                    </KeyboardAvoidingView>
                </FloatingBackgroundCard>

                <Loader visible={props?.loading || loading} />
            </ImageBackground>
        </AppWrapper>
    );
};

const mapStateToProps = (state) => ({
    userData: state.authReducer.userData,
    loading: state.HomeReducer.loading,
    responseCode: state.HomeReducer.responseCodeStatus,
    errMsg: state.HomeReducer.errMsg,
});

const mapDispatchToProps = {
    UploadDocumentForOnlineAccess,
    UpdateUserInfo,
    ClearHomeReducer,
};

export default connect(mapStateToProps, mapDispatchToProps)(OnlineAccess);
