import React, {
    useState,
    useMemo,
    useEffect,
} from 'react';
import {
    View,
    Text,
    ImageBackground,
    KeyboardAvoidingView,
    ScrollView,
    Platform,
    BackHandler,
    Image,
    TouchableOpacity
} from 'react-native';
import { I18nManager } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import {
    CustomTextInput,
    AddressInput,
    MobileNumberInput
} from '../../../../../components/input';
import {
    ResponsiveFont,
    Colors,
    Images,
} from '../../../../../assets';
import {
    CustomButton,
} from '../../../../../components/button';
import {
    SuccessModal,
    Loader,
    CustomAlertModal
} from '../../../../../components/modal';
import {
    BankFormAction,
    UpdateUserInfo,
    ClearBankStatus
} from '../../../../../Redux/actions';
import {
    useTranslation,
} from '../../../../../components/customhooks';
import {
    validateEmail,
    validatePhoneNumber,
} from '../../../../../utility/Validator';
import { ToastMsg } from '../../../../../components/Toast';
import { SignupStyles } from '../../../../auth/signup/SignupStyles';
import { LoginStyles } from '../../../../auth/login/LoginStyles';
import { BankFormStyles } from './BankFormStyles';
import { FloatingBackgroundCard } from '../../../../../components/card';
import { connect } from 'react-redux';
import { END_POINT } from '../../../../../Redux/config';
import { getRequest } from '../../../../../Redux/config';
import { CustomDropdown } from '../../../../../components/dropdown';
import AppWrapper from '../../../../../components/AppWrapper';
import { Languages } from '../../../../../utility/constant';
import { WindowWidth as wp } from '../../../../../assets';
import { useLanguage } from '../../../../../context/LanguageContext';
const NexttextStyle = {
    fontSize: ResponsiveFont(18),
    lineHeight: ResponsiveFont(49),
}
const BankFormScreen = (props) => {
    const t = useTranslation();
    const { appLanguage } = useLanguage();
    const [isModal, setIsmodal] = useState(false);
    const [alertModalVisible, setAlertModalVisible] = useState(false);
    const [fullName, setFullName] = useState(props?.bankDetailsResponse?.doctorName);
    const [bankAccountNumber, setBankAccountNumber] = useState(props?.bankDetailsResponse?.accountNumber);
    const [paypalEmail, setPaypalEmail] = useState(props?.userData?.bankDetailsResponse?.email);
    const localizedAccountTypes = Languages?.BankAccountTypes?.map(item => item[appLanguage]);

    const [bankName, setBankName] = useState(props?.bankDetailsResponse?.bankName);
    const [bankAccountType, setBankAccountType] = useState(props?.bankDetailsResponse?.accountType);
    const [bankAccountTypeOther, setBankAccountTypeOther] = useState(props?.userData?.bankDetailsResponse?.accountType);
    const [nationalId, setNationalId] = useState(props?.bankDetailsResponse?.nationalId);
    const [address, setAddress] = useState(props?.bankDetailsResponse?.bankAddress);
    const [email, setEmail] = useState(props?.bankDetailsResponse?.email);
    const [selectedCode, setSelectedCode] = useState({
        "code": props?.userData?.code,
        "name": 'Select',
    } || {});
    const [phone, setPhone] = useState(props?.bankDetailsResponse?.mobileNumber);
    const [country, setCountry] = useState(props?.bankDetailsResponse?.countryName)
    const [bankCode, setBankCode] = useState(props?.bankDetailsResponse?.bankCode);
    const [branchName, setBranchName] = useState(props?.bankDetailsResponse?.branchName);
    const [iban, setIban] = useState(props?.bankDetailsResponse?.iban);
    const [swiftBicCode, setSwiftBicCode] = useState(props?.bankDetailsResponse?.swiftBicCode);
    const [sirenNo, setSirenNo] = useState(props?.bankDetailsResponse?.sirenNo);
    const [countryArr, setCountryArr] = useState([])

    const getVisibleFields = (countryName = '') => {
        const upperCountry = countryName?.trim().toUpperCase();
        return {
            showIban: ['FRANCE', 'GERMANY'].includes(upperCountry),
            showSirenNo: upperCountry === 'FRANCE',
            showNationalId: ['SAUDI ARABIA', 'UNITED ARAB EMIRATES'].includes(upperCountry),
            showBankCode: ['FRANCE', 'GERMANY'].includes(upperCountry), // optional for Gulf
        };
    };
    const fetchDoctorCountry = async () => {
        try {
            const data = await getRequest(END_POINT.getCountry(appLanguage?.toLowerCase()));
            if (data && data?.data) {
                setCountryArr(data?.data)
            }
        } catch (err) {
            console.warn("Error fetching specializations:", err);
        }
    };

    const { showIban, showSirenNo, showNationalId, showBankCode } = getVisibleFields(country);


    const isFormValid = () => {
        const cleanedPhone = phone.replace(/^0+/, '');

        return (
            fullName?.trim() &&
            bankAccountNumber?.trim() &&
            bankName?.trim() &&
            bankAccountType?.trim() &&
            (!showNationalId || nationalId?.trim()) &&
            // nationalId.trim() &&
            address?.trim() &&
            email?.trim() &&
            validateEmail(email) &&
            phone?.trim() &&
            validatePhoneNumber(selectedCode?.code, cleanedPhone) &&
            country?.trim() &&
            branchName?.trim() &&
            bankCode?.trim() &&
            (!showBankCode || bankCode?.trim())
        );
    };

    // useEffect(() => {
    //     if (countryArr.length > 0 && !selectedCode?.code) {
    //         setSelectedCode(countryArr[0]);
    //     }
    // }, [countryArr]);

    useEffect(() => {
        fetchDoctorCountry();
    }, []);

    const handleVerifyDetails = async () => {

        if (props?.userData?.doctorStaff) {
            if (
                props.permissions?.['mybankdetails']?.update ===
                true
            ) {
            } else {
                setAlertModalVisible(true);
                return false;
            }
        }


        if (fullName == '' || !fullName) {
            ToastMsg(t('EnterAccountHolderName'), 'bottom');
            return false;
        }
        if (bankAccountNumber == '' || !bankAccountNumber) {
            ToastMsg(t('EnterBankAccountNumber'), 'bottom');
            return false;
        }
        if (paypalEmail == '' || !paypalEmail) {
            ToastMsg(t('EnterPayPalEmail'), 'bottom');
            return false;
        }
        if (!validateEmail(paypalEmail)) {
            ToastMsg(t('ValidEmailId'), 'bottom');
            return false;
        }
        if (bankName == '' || !bankName) {
            ToastMsg(t('EnterBankName'), 'bottom');
            return false;
        }
        if (bankAccountType == '' || !bankAccountType) {
            ToastMsg(t('EnterBankAccountType'), 'bottom');
            return false;
        }
        if ((bankAccountType === 'Other' || bankAccountType === 'أخرى' || bankAccountType === 'Autre') && bankAccountTypeOther == '') {
            ToastMsg(t('EnterBankAccountType'), 'bottom');
            return false;
        }
        if (address == '' || !address) {
            ToastMsg(t('EnterAddress'), 'bottom');
            return false;
        }
        if (branchName == '' || !branchName) {
            ToastMsg(t('EnterBranchName'), 'bottom');
            return false;
        }
        const cleanedPhone = phone.replace(/^0+/, '');
        const bankId =
            props.userData?.bankDetailsResponse?.id !== null &&
                props.userData?.bankDetailsResponse?.id !== undefined &&
                props.userData?.bankDetailsResponse?.id !== 0
                ? props.userData.bankDetailsResponse.id
                : 0;

        const selectedBankTypeOther = (
            bankAccountType === 'Other'
            ||
            bankAccountType === 'أخرى'
            ||
            bankAccountType === 'Autre'
        ) && bankAccountTypeOther ? bankAccountTypeOther : bankAccountType;

        let reqParam = {
            "doctorName": fullName,
            "accountNumber": bankAccountNumber,
            "bankName": bankName,
            "accountType": selectedBankTypeOther,
            "nationalId": nationalId,
            "bankAddress": address,
            "email": paypalEmail,
            "mobileNumber": cleanedPhone,
            "countryName": country,
            "branchName": branchName,
            "bankCode": bankCode,
            "doctorId": props.userId,
            "iban": iban,
            "swiftBicCode": swiftBicCode,
            "sirenNo": sirenNo,
            "id": bankId,
            "appLanguage": appLanguage?.toLowerCase(),

        }
        // console.log(reqParam)
        await props.BankFormAction(reqParam);

    }


    const handleSuccessCase = async () => {

        const req = {
            doctorId: props?.userId,
            doctorStaffId: props?.userData?.doctorStaff ? props?.userData?.adminResponsePayload?.id : 0,
            appLanguage: appLanguage?.toLowerCase()

        }
        await props.UpdateUserInfo(req);

        props.navigation.navigate('DrawerNavigator');
    }

    const clearStatusReducer = async () => {
        await props.ClearBankStatus();
    }

    useEffect(() => {
        if (props?.responseCode === 200) {
            handleSuccessCase()
        }
        else if (props?.errMsg && props.errMsg !== null) {
            ToastMsg(props?.errMsg, 'bottom')
        }
        clearStatusReducer()
    }, [props.responseCode])

    // useFocusEffect(
    //     React.useCallback(() => {
    //         const backAction = () => {
    //             BackHandler.exitApp();
    //             return true;
    //         };
    //         const backHandler = BackHandler.addEventListener(
    //             'hardwareBackPress',
    //             backAction,
    //         );
    //         return () => backHandler.remove();
    //     }, []),
    // );


    return (
        <AppWrapper>
            <ImageBackground
                source={Images.backgroundImage}
                style={LoginStyles.background}
                resizeMode="cover"
            >
                {/* <View style={BankFormStyles.topView}>
                <Text style={BankFormStyles.tabName}>{t('AddBankDetails')}</Text>
            </View> */}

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
                        <Text style={BankFormStyles.tabName}>{t('AddBankDetails')}</Text>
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
                            <Text style={BankFormStyles.tabName}>{t('AddBankDetails')}</Text>
                        </View>
                    </View>
                </View>

                <FloatingBackgroundCard customStyles={BankFormStyles.bottomView} >
                    <KeyboardAvoidingView
                        style={[LoginStyles.container, {
                            width: '100%'
                        }]}
                        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                    >
                        <ScrollView
                            keyboardShouldPersistTaps="handled"
                            contentContainerStyle={LoginStyles.scrollContainer}
                            showsVerticalScrollIndicator={false}
                        >
                            <View style={SignupStyles.bottomView}>
                                <CustomTextInput
                                    heading={t('FullName')}
                                    placeholder={t('EnterFullName')}
                                    value={fullName}
                                    onChangeText={setFullName}
                                    type="text"
                                    width='100%'
                                    borderColor={Colors.borderColor2}
                                    required={true}
                                    editable={
                                        props?.userData?.doctorStaff
                                            ? props?.permissions?.['mybankdetails']?.update === true
                                            : true
                                    }
                                // editable={false}
                                />
                                <CustomTextInput
                                    heading={t('AccountNumber')}
                                    placeholder={t('EnterAccountNumber')}
                                    value={bankAccountNumber}
                                    onChangeText={setBankAccountNumber}
                                    type="phone"
                                    width='100%'
                                    required={true}
                                    editable={
                                        props?.userData?.doctorStaff
                                            ? props?.permissions?.['mybankdetails']?.update === true
                                            : true
                                    }
                                // editable={false}
                                />
                                <CustomTextInput
                                    heading={Number(props.paymentMethod) === 1 ? t('PayPalEmailAddress') : t('StripeEmailAddress')}
                                    placeholder={t('EnterPayPalEmail')}
                                    value={paypalEmail}
                                    onChangeText={setPaypalEmail}
                                    type="email"
                                    width="100%"
                                    required={true}
                                    editable={
                                        props?.userData?.doctorStaff
                                            ? props?.permissions?.['mybankdetails']?.update === true
                                            : true
                                    }
                                />
                                <CustomTextInput
                                    heading={t('BankName')}
                                    placeholder={t('EnterBankName')}
                                    value={bankName}
                                    onChangeText={setBankName}
                                    type="text"
                                    required={true}

                                    width='100%'
                                    editable={
                                        props?.userData?.doctorStaff
                                            ? props?.permissions?.['mybankdetails']?.update === true
                                            : true
                                    }
                                // editable={false}
                                />

                                <CustomDropdown
                                    heading={t('AccountType')}
                                    placeholder={t('Select')}
                                    selectedValue={bankAccountType}
                                    onValueChange={setBankAccountType}
                                    options={localizedAccountTypes}
                                    width='100%'
                                    type="profile"
                                    // containerstyle={{
                                    //     marginTop: wp * 2 / 100
                                    // }}
                                    required={true}
                                    editable={
                                        props?.userData?.doctorStaff
                                            ? props?.permissions?.['mybankdetails']?.update === true
                                            : true
                                    }
                                />
                                {(
                                    bankAccountType === 'Other'
                                    ||
                                    bankAccountType === 'أخرى'
                                    ||
                                    bankAccountType === 'Autre'
                                ) && (
                                        <CustomTextInput
                                            heading={t('YourAccountType')}
                                            placeholder={t('EnterAccountType')}
                                            value={bankAccountTypeOther}
                                            onChangeText={setBankAccountTypeOther}
                                            type="text"
                                            width='100%'
                                            required={true}
                                            editable={
                                                props?.userData?.doctorStaff
                                                    ? props?.permissions?.['mybankdetails']?.update === true
                                                    : true
                                            }
                                        />
                                    )}

                                {showNationalId && nationalId != null && nationalId &&
                                    <CustomTextInput
                                        heading={t('NationalID')}
                                        placeholder={t('EnterNationalIDNumber')}
                                        value={nationalId}
                                        onChangeText={setNationalId}
                                        type="phone"
                                        required={true}

                                        width='100%'
                                        editable={
                                            props?.userData?.doctorStaff
                                                ? props?.permissions?.['mybankdetails']?.update === true
                                                : true
                                        }
                                    // editable={false}
                                    />}
                                <CustomTextInput
                                    heading={t('Address')}
                                    placeholder={t('EnterAddress')}
                                    value={address}
                                    onChangeText={setAddress}
                                    width='100%'
                                    required={true}
                                    icon={false}
                                    // editable={false}
                                    editIcon={false}
                                    editable={
                                        props?.userData?.doctorStaff
                                            ? props?.permissions?.['mybankdetails']?.update === true
                                            : true
                                    }
                                />

                                {/* <CustomTextInput
                                    heading={t('email')}
                                    placeholder={t('enterEmail')}
                                    value={email}
                                    onChangeText={setEmail}
                                    type="email"
                                    width='100%'
                                    required={true}

                                // editable={false}
                                /> */}
                                <CustomDropdown
                                    heading={t('SelectCountry')}
                                    placeholder={t('Select')}
                                    selectedValue={country}
                                    onValueChange={setCountry}
                                    options={countryArr}
                                    width='100%'
                                    required={true}

                                    type="country"
                                    editable={
                                        props?.userData?.doctorStaff
                                            ? props?.permissions?.['mybankdetails']?.update === true
                                            : true
                                    }
                                />
                                <MobileNumberInput
                                    heading={t('mobileNo')}
                                    value={phone}
                                    onChangePhone={setPhone}
                                    selectedCode={selectedCode}
                                    onChangeCode={setSelectedCode}
                                    countries={countryArr}
                                    // editable={false}
                                    codeDisable={false}
                                    dropdown={true}
                                    required={true}
                                    editable={
                                        props?.userData?.doctorStaff
                                            ? props?.permissions?.['mybankdetails']?.update === true
                                            : true
                                    }

                                />
                                <CustomTextInput
                                    heading={t('BranchName')}
                                    placeholder={t('EnterBranchName')}
                                    value={branchName}
                                    onChangeText={setBranchName}
                                    type="text"
                                    width='100%'
                                    required={true}
                                    editable={
                                        props?.userData?.doctorStaff
                                            ? props?.permissions?.['mybankdetails']?.update === true
                                            : true
                                    }

                                // editable={false}
                                />
                                {showBankCode && bankCode != null && bankCode &&
                                    <CustomTextInput
                                        heading={t('BankCode')}
                                        placeholder={t('EnterBankCode')}
                                        value={bankCode}
                                        onChangeText={setBankCode}
                                        type="phone"
                                        width='100%'
                                        required={true}
                                        editable={
                                            props?.userData?.doctorStaff
                                                ? props?.permissions?.['mybankdetails']?.update === true
                                                : true
                                        }
                                    // editable={false}
                                    />}
                                {showIban && iban != null && iban && (
                                    <CustomTextInput
                                        heading={t('IBAN')}
                                        placeholder={t('EnterIBAN')}
                                        value={iban}
                                        onChangeText={setIban}
                                        type="text"
                                        required={true}

                                        width='100%'
                                        editable={
                                            props?.userData?.doctorStaff
                                                ? props?.permissions?.['mybankdetails']?.update === true
                                                : true
                                        }
                                    // editable={false}
                                    />
                                )}

                                {showSirenNo && sirenNo != null && sirenNo && (
                                    <CustomTextInput
                                        heading={t('SirenNo')}
                                        placeholder={t('EnterSirenNo')}
                                        value={sirenNo}
                                        onChangeText={setSirenNo}
                                        type="text"
                                        width='100%'
                                        required={true}
                                        editable={
                                            props?.userData?.doctorStaff
                                                ? props?.permissions?.['mybankdetails']?.update === true
                                                : true
                                        }
                                    // editable={false}
                                    />
                                )}
                                <CustomButton
                                    title={t('FinishSetup')}
                                    onPress={handleVerifyDetails}
                                    backgroundColor={Colors.blue}
                                    textColor={Colors.white}
                                    textStyle={NexttextStyle}
                                    width='100%'
                                />
                                {/* <CustomButton
                                title={t('FinishSetup')}
                                onPress={handleVerifyDetails}
                                backgroundColor={Colors.blue}
                                textColor={Colors.white}
                                textStyle={NexttextStyle}
                                width='100%'
                            // disabled={!isFormValid()} // cleaner and easier to read

                            /> */}

                                <SuccessModal
                                    heading={t('SignUpSuccessful')}
                                    subHeading={t('welcomeToMedicineApp')}
                                    isModalOpen={isModal}
                                    onClose={() => {
                                        setIsmodal(false)
                                    }}
                                />
                            </View>
                        </ScrollView>
                    </KeyboardAvoidingView>
                </FloatingBackgroundCard>

                <Loader
                    visible={
                        props.loading ||
                        props.updateLoading
                    }
                />

                <CustomAlertModal
                    visible={alertModalVisible}
                    onClose={() => setAlertModalVisible(false)}
                    heading={t('AccessDenied')}
                    subheading={t('NoPermissionForThisAction')}
                />
            </ImageBackground>
        </AppWrapper>
    )
};


const mapStateToProps = state => {
    return {
        loading: state.bankReducer.loading,
        updateLoading: state.bankReducer.updateLoading,
        responseCode: state.bankReducer.responseCode,
        userId: state.authReducer.userId,
        authToken: state.authReducer.authToken,
        userName: state.authReducer.userName,
        errMsg: state.bankReducer.errMsg,
        bankDetailsResponse: state.authReducer.userData?.bankDetailsResponse,
        userData: state.authReducer?.userData,
        permissions: state.authReducer.permissions,
        paymentMethod: state.authReducer.userData?.paymentMethod,

    };
};

const mapDispatchToProps = {
    BankFormAction,
    UpdateUserInfo,
    ClearBankStatus
};
export default connect(mapStateToProps, mapDispatchToProps)(BankFormScreen);

