import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ImageBackground,
  KeyboardAvoidingView,
  Image,
  ScrollView,
  Alert,
  Platform,
  Keyboard,
  Linking,
  Pressable,
  ActivityIndicator,
} from 'react-native';
import { SignupStyles } from './SignupStyles';
import {
  AddressInput,
  CustomTextInput,
  MobileNumberInput,
} from '../../../components/input';
import { LoginStyles } from '../login/LoginStyles';
import { ResponsiveFont, Colors, Images } from '../../../assets';
import { CustomButton, UploadFileButton } from '../../../components/button';
import { ProgressBar } from 'react-native-paper';
import { CustomDropdown } from '../../../components/dropdown';
import { SuccessModal, Loader, Cameragallery } from '../../../components/modal';
import { connect } from 'react-redux';
import { useTranslation } from '../../../components/customhooks';
import { ToastMsg } from '../../../components/Toast';
import { END_POINT } from '../../../Redux/config';
import { getRequest } from '../../../Redux/config';
import {
  validateFirstName,
  validateLastName,
  validateEmail,
  validatePhoneNumber,
  validatePassword,
} from '../../../utility/Validator';
import { useFileUpload } from '../../../components/customhooks';
import {
  PRIVACY_POLICY,
  TERM_CONDITIONS,
  SERVER_URL,
} from '../../../Redux/config';
import { useMediaSelectorAndUploader } from '../../../components/customhooks';
// import { SignupAction, ClearStatusSignup } from '../../../Redux/actions/auth';
import { SignupAction, ClearStatusSignup } from '../../../Redux/actions';
import { firebapushnotification } from '../../../components/firebase/FirebasePushNotification';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { GetCitiesByCountry } from '../../../Redux/actions/auth/SignupActions';
import { useLanguage } from '../../../context/LanguageContext';
const NexttextStyle = {
  fontSize: ResponsiveFont(18),
  lineHeight: ResponsiveFont(49),
};
const ProfileOptions = [
  'profile 1 ',
  'profile 2',
  'profile 3',
  'profile 4',
  'profile 5',
];
const SpecializationOptions = [
  'Ophthalmologist',
  'Dermatologisttt',
  'Rheumatology',
  'Cardiologist',
  'GYNOLOGIST0',
];
const ContryOptions = ['India', 'Saudi Arabia', 'France', 'United States'];

const formatUri = uri => {
  if (Platform.OS === 'android' && uri.startsWith('content://')) {
    return uri.replace('content://', 'file://');
  }
  return uri;
};
const SignupScreen = props => {
  const t = useTranslation();
  const { appLanguage } = useLanguage();

  const autoDismissTimer = useRef(null);
  const lang = appLanguage?.toLowerCase();
  const [specializationArr, setSpecializationArr] = useState(null);
  const [profileArr, setProfileArr] = useState(null);
  const [responseData, setResponseData] = useState(null);
  const [countryArr, setCountryArr] = useState([]);
  const [step, setStep] = useState(1);
  const [password, setPassword] = useState('');
  const [userName, setUserName] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  // const [uploadPicMRN, setUploadPicMRN] = useState
  // (null);
  const [deviceToken, setDeviceToken] = useState('');

  const [otherProfile, setOtherProfile] = useState('');
  const [otherSpeciality, setOtherSpeciality] = useState('');
  const [mediamodal, setmediamodal] = useState(false);
  // const { handleImageUpload, isUploading } = useMediaSelectorAndUploader(
  //   uploadedUrl => {
  //     setUploadPicMRN(uploadedUrl);
  //   },
  //   () => setmediamodal(false),
  // );
  // const [selectedCode, setSelectedCode] = useState(countryArr?.[0] || {
  //     "name": "SAUDI ARABIA",
  //     "code": "+966"
  // }
  // );
  const [selectedCode, setSelectedCode] = useState(null);
  // default to first from API
  const { uploadFile, loading, fileUrl, error } = useFileUpload(
    END_POINT.fileUpload,
  );
  const [uploadedFile, setUploadedFile] = useState(null);
  const [uploadMedicalDocument, setUploadMedicalDocument] = useState(null);
  const [profile, setProfile] = useState('');
  const [specialization, setSpecialization] = useState('');
  const [country, setCountry] = useState('');
  const [countryId, setCountryId] = useState('');
  const [selectedCity, setSelectCity] = useState('');
  const [address, setAddress] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [isModal, setIsmodal] = useState(false);
  const [selectedGender, setSelectedGender] = useState('');
  const [selectedSector, setSelectedSector] = useState('');

  const genderOptions = [
    { label: t('Male'), icon: Images.male },
    { label: t('Female'), icon: Images.female },
    // { label: t('Other'), icon: Images.other },
  ];
  const sectorOptions = [
    { label: t('private'), icon: Images.Online_Icon },
    { label: t('public'), icon: Images.Online_Icon },
    { label: t('both'), icon: Images.Online_Icon },
  ];
  const handleGoBack = () => {
    props.navigation.goBack();
  };
  const handleNavigation = target => {
    props.navigation.navigate(target);
  };

  useEffect(() => {
    const initializeFCM = async () => {
      try {
        await firebapushnotification.requestUserPermission();
        await firebapushnotification.getFcmToken();
        const token = await AsyncStorage.getItem('playerID');
        if (token) {
          setDeviceToken(token);
        } else {
          console.warn('Device token is null after fetching.');
        }
      } catch (error) {
        console.error('Error initializing FCM:', error);
      }
    };
    initializeFCM();
  }, []);

  const handleSubmit = async () => {
    Keyboard.dismiss();
    if (!uploadedFile) {
      ToastMsg(t('PleaseUploadCV'), 'bottom');
      return false;
    }
    if (!uploadMedicalDocument) {
      ToastMsg(t('UploadMedicalLicensePrompt'), 'bottom');
      return false;
    }
    // if (!uploadPicMRN) {
    //   ToastMsg(t('PleaseUploadMRNDocument'), 'bottom');
    //   return false;
    // }
    if (profile == '') {
      ToastMsg(t('PleaseSelectProfile'), 'bottom');
      return false;
    }
    if (
      (profile === 'Other' || profile === 'أخرى' || profile === 'Autre') &&
      otherProfile?.trim() == ''
    ) {
      ToastMsg(t('EnterProfileName'), 'bottom');
      return false;
    }

    if (specialization == '') {
      ToastMsg(t('SelectSpecialization'), 'bottom');
      return false;
    }
    if (
      (specialization === 'Other' ||
        specialization === 'أخرى' ||
        specialization === 'Autre') &&
      otherSpeciality?.trim() == ''
    ) {
      ToastMsg(t('EnterSpecialization'), 'bottom');
      return false;
    }

    if (selectedSector == '') {
      ToastMsg(t('SelectSector'), 'bottom');
      return false;
    }

    if (address?.trim() == '' || !address?.trim()) {
      ToastMsg(t('EnterAddress'), 'bottom');
      return false;
    }

    if (!termsAccepted) {
      ToastMsg(t('AcceptTerms'), 'bottom');
      return false;
    }
    const cleanedPhone = phone.replace(/^0+/, ''); // remove leading zeros
    const selectedProfile =
      (profile === 'Other' || profile === 'أخرى' || profile === 'Autre') &&
        otherProfile
        ? otherProfile?.trim()
        : profile;
    const selectedSpeciality =
      (specialization === 'Other' ||
        specialization === 'أخرى' ||
        specialization === 'Autre') &&
        otherSpeciality?.trim()
        ? otherSpeciality?.trim()
        : specialization;
    const reqParams = {
      userName: userName?.trim(),
      password: password?.trim(),
      firstName: firstName?.toLowerCase()?.trim(),
      lastName: lastName?.toLowerCase()?.trim(),
      email: email?.toLowerCase()?.trim(),
      mobileNo: cleanedPhone?.trim(),
      profile: selectedProfile,
      cv: uploadedFile,
      specialization: selectedSpeciality,
      country: country,
      city: selectedCity,
      address: address?.trim(),
      language: appLanguage?.toLowerCase(),
      gender: selectedGender,
      fees: '',
      code: selectedCode?.code,
      mrnDoc: uploadMedicalDocument,
      // mrnImage: uploadPicMRN,
      mrnImage: '',
      sector: selectedSector,
      appLanguage: appLanguage?.toLowerCase(),
      deviceToken,
      deviceType: Platform.OS,
    };
    await props.SignupAction(reqParams);
    // console.log(reqParams)
  };

  const handleNext = () => {
    Keyboard.dismiss();

    if (!firstName?.trim()) {
      ToastMsg(t('PleaseFirstName'), 'bottom');
      return false;
    }
    if (!validateFirstName(firstName?.trim())) {
      ToastMsg(t('ValidFirstName'), 'bottom');
      return false;
    }

    if (!lastName?.trim()) {
      ToastMsg(t('PleaseLastName'), 'bottom');
      return false;
    }
    if (!validateLastName(lastName?.trim())) {
      ToastMsg(t('ValidLastName'), 'bottom');
      return false;
    }

    if (!email?.trim()) {
      ToastMsg(t('PleaseEmailId'), 'bottom');
      return false;
    }
    if (!validateEmail(email?.trim())) {
      ToastMsg(t('ValidEmailId'), 'bottom');
      return false;
    }

    if (country == '') {
      ToastMsg(t('PleaseSelectCountry'), 'bottom');
      return false;
    }

    if (selectedCity == '') {
      ToastMsg(t('PleaseSelectYourCity'), 'bottom');
      return false;
    }

    if (!phone?.trim()) {
      ToastMsg(t('PleaseMobileNumber'), 'bottom');
      return false;
    }
    const cleanedPhone = phone.replace(/^0+/, '');

    if (!password?.trim()) {
      ToastMsg(t('PleasePassword'), 'bottom');
      return false;
    }
    if (!validatePassword(password?.trim())) {
      ToastMsg(t('PasswordCriteria'), 'bottom');
      return false;
    }
    if (!selectedGender) {
      ToastMsg(t('PleaseSelectGender'), 'bottom');
      return false;
    }

    if (step < 2) setStep(step + 1);
  };

  // const handleSignup = () => {
  //   setIsmodal(true);
  //   setTimeout(() => {
  //     setIsmodal(false);
  //     props.navigation.reset({
  //       index: 0,
  //       routes: [{ name: 'DrawerNavigator' }],
  //     });
  //   }, 2500);
  // };

  const handleSignup = () => {
    setIsmodal(true);
    // Auto-close the modal after 2.5 seconds
    autoDismissTimer.current = setTimeout(() => {
      // handleSuccessModalClose();
    }, 3500);
  };

  const handleSuccessModalClose = () => {
    setIsmodal(false);
    clearTimeout(autoDismissTimer.current); // Clear if user closed manually
    props.navigation.reset({
      index: 0,
      routes: [{ name: 'LoginScreen' }],
    });
  };

  const ClearReducer = async () => {
    await props.ClearStatusSignup();
  };

  useEffect(() => {
    if (props.responseCode == 200) {
      handleSignup();
    } else {
      if (props.errMsg !== null) {
        ToastMsg(props.errMsg, 'bottom');
      }
    }
    if (props.errMsg !== null) {
      ClearReducer();
    }
  }, [props.responseCode]);

  const totalFields = 11;
  const filledFields = useMemo(() => {
    let count = 0;
    if (firstName?.trim()) count++;
    if (lastName?.trim()) count++;
    if (email?.trim()) count++;
    if (phone?.trim()) count++;
    if (password?.trim()) count++;
    if (uploadedFile) count++;
    if (profile) count++;
    if (specialization) count++;
    if (country) count++;
    if (address?.trim()) count++;
    if (termsAccepted) count++;
    return count;
  }, [
    firstName?.trim(),
    lastName?.trim(),
    email?.trim(),
    phone?.trim(),
    password?.trim(),
    uploadedFile,
    profile,
    specialization,
    country,
    address?.trim(),
    termsAccepted,
  ]);
  const progress = filledFields / totalFields;

  useEffect(() => {
    fetchDoctorProfile();
    fetchDoctorSpecialization();
    fetchDoctorCountry();
  }, []);

  useEffect(() => {
    if (countryId) {
      fetchCities();
    }
  }, [country]);

  const fetchDoctorProfile = async () => {
    try {
      const data = await getRequest(END_POINT.getDoctorProfile(lang)); // No params needed
      setProfileArr(data?.data);
    } catch (err) {
      console.warn('Error fetching Profile :', err);
    }
  };
  const fetchCities = async () => {
    await props.GetCitiesByCountry({
      type: appLanguage?.toLowerCase(),
      countryId: countryId,
    });
  };
  const fetchDoctorSpecialization = async () => {
    try {
      const data = await getRequest(END_POINT.specilization(lang));
      if (data && data?.data) {
        setSpecializationArr(data.data);
      }
    } catch (err) {
      console.warn('Error fetching specializations:', err);
    }
  };
  const fetchDoctorCountry = async () => {
    try {
      const data = await getRequest(
        END_POINT.getCountry(appLanguage?.toLowerCase()),
      );
      if (data && data?.data) {
        setCountryArr(data?.data);
      }
    } catch (err) {
      console.warn('Error fetching specializations:', err);
    }
  };

  const handleFileUpload = async () => {
    const response = await uploadFile();
    if (response?.success) {
      setUploadedFile(response?.fileUrl); // Store uploaded file URL
    }
  };
  const handleDocumentUpload = async () => {
    const response = await uploadFile();
    if (response?.success) {
      setUploadMedicalDocument(response?.fileUrl); // Store uploaded file URL
    }
  };

  const handleUploadPicture = async value => {
    setmediamodal(true);
    // handleImageUpload(value);
  };

  return (
    <ImageBackground
      source={Images.login_background_scroll}
      style={LoginStyles.background}
      resizeMode="cover">
      <KeyboardAvoidingView
        style={LoginStyles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={LoginStyles.scrollContainer}
          nestedScrollEnabled={true}
          showsVerticalScrollIndicator={false}>
          <View style={LoginStyles.topView}>
            <View style={LoginStyles.arrowContainer}></View>

            <View style={LoginStyles.textContainer}>
              <Text style={LoginStyles.boldText}>{t('sign')} </Text>
              <Text style={LoginStyles.heading}>{t('up')}</Text>
            </View>

            <View style={LoginStyles.textContainer}>
              <Text style={LoginStyles.subHeading}>
                {t('alreadyHaveAnAccount')}{' '}
              </Text>
              <TouchableOpacity
                onPress={() => {
                  handleNavigation('LoginScreen');
                }}>
                <Text style={LoginStyles.subBoldText}>{t('login')}</Text>
              </TouchableOpacity>
            </View>

            <View style={SignupStyles.pageContainer}>
              <TouchableOpacity
                onPress={() => setStep(1)}
                style={SignupStyles.headingName}>
                <Text style={{ ...SignupStyles.pageName, color: Colors.blue }}>
                  {t('personnel')}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => handleNext()}>
                <Text
                  style={{
                    ...SignupStyles.pageName,
                    color: step === 2 || step === 3 ? Colors.blue : Colors.gray,
                  }}>
                  {t('professional')}
                </Text>
              </TouchableOpacity>
            </View>

            <View style={SignupStyles.progressBarContainer}>
              <ProgressBar
                progress={progress}
                color={Colors.blue}
                style={SignupStyles.progressBar}
              />
            </View>
          </View>
          <View style={SignupStyles.bottomView}>
            {step === 1 && (
              <>
                <CustomTextInput
                  heading={t('firstName')}
                  placeholder={t('EnterFirstName')}
                  value={firstName}
                  onChangeText={setFirstName}
                  type="text"
                  width="100%"
                  required={true}
                />
                <CustomTextInput
                  heading={t('lastName')}
                  placeholder={t('EnterlastName')}
                  value={lastName}
                  onChangeText={setLastName}
                  type="text"
                  width="100%"
                  required={true}
                />
                <CustomTextInput
                  heading={t('Email')}
                  placeholder={t('enterEmail')}
                  value={email}
                  onChangeText={setEmail}
                  type="email"
                  width="100%"
                  required={true}
                />
                <CustomDropdown
                  heading={t('SelectCountry')}
                  placeholder={t('Select')}
                  selectedValue={country}
                  // onValueChange={setCountry}
                  onValueChange={value => {
                    setCountry(value);
                    setSelectCity('');
                    const selected = countryArr.find(
                      item => item.name === value,
                    );
                    if (selected?.code) {
                      setSelectedCode(selected);
                      setCountryId(selected?.id);
                    }
                  }}
                  options={countryArr}
                  width="100%"
                  type="country"
                  required={true}
                />
                <CustomDropdown
                  heading={t('SelectCity')}
                  placeholder={t('Select')}
                  selectedValue={selectedCity}
                  // onValueChange={setCountry}
                  onValueChange={value => {
                    setSelectCity(value);
                  }}
                  options={props.getCitiesByCountryData}
                  width="100%"
                  type="city"
                  required={true}
                  containerstyle={{
                    marginTop: '2%',
                  }}
                  isRestric={country == ''}
                  onPressForRestric={() => {
                    ToastMsg(t('SelectCountryFirst'), 'bottom');
                  }}
                />
                <MobileNumberInput
                  heading={t('mobileNo')}
                  value={phone}
                  onChangePhone={setPhone}
                  selectedCode={selectedCode}
                  onChangeCode={setSelectedCode}
                  countries={countryArr}
                  required={true}
                  codeDisable={true}
                  dropdownHeading={t('Code')}
                  inboxPlaceHolder={t('enterNumber')}
                />
                <CustomTextInput
                  heading={t('password')}
                  placeholder={t('enterPassword')}
                  value={password}
                  onChangeText={setPassword}
                  type="password"
                  width="100%"
                  required={true}
                />
                <View style={{ marginVertical: '1%' }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Text style={SignupStyles.label}>{t('SelectGender')}</Text>
                    <Text style={SignupStyles.label3}>*</Text>
                  </View>

                  <View style={SignupStyles.genderContainer}>
                    {genderOptions.map((option, index) => (
                      <TouchableOpacity
                        key={index}
                        style={[
                          SignupStyles.selectGender,
                          selectedGender === option.label &&
                          SignupStyles.selectedGender,
                        ]}
                        onPress={() => setSelectedGender(option.label)}>
                        <Image source={option.icon} style={SignupStyles.icon} />
                        <Text style={SignupStyles.genderText}>
                          {option.label}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              </>
            )}

            {step === 2 && (
              <>
                <UploadFileButton
                  heading={t('CV')}
                  title={t('CVMustIncludePhoto')}
                  onPress={handleFileUpload}
                  width="100%"
                  fileurl={uploadedFile}
                  required={true}
                  onclear={() => {
                    setUploadedFile(null);
                  }}
                />
                <UploadFileButton
                  heading={t('MedicalLicenceDocument')}
                  title={t('UploadMedicalLicenceDocument')}
                  onPress={handleDocumentUpload}
                  width="100%"
                  fileurl={uploadMedicalDocument}
                  required={true}
                  onclear={() => {
                    setUploadMedicalDocument(null);
                  }}
                />
                {/* <UploadFileButton
                  heading={t('uploadPicture')}
                  title={t('uploadPictureForMRN')}
                  onPress={() => setmediamodal(true)}
                  width="100%"
                  fileurl={uploadPicMRN}
                  required={true}
                  onclear={() => {
                    setUploadPicMRN(null)
                  }}
                /> */}
                <CustomDropdown
                  heading={t('SelectProfile')}
                  placeholder={t('Select')}
                  selectedValue={profile}
                  onValueChange={setProfile}
                  // options={profileArr}
                  width="100%"
                  type="profile"
                  required={true}
                  options={[...(profileArr || []), t('other')]}
                  containerstyle={{
                    marginTop: '3%',
                    // backgroundColor: 'red'
                  }}
                />
                {(profile === 'Other' ||
                  profile === 'أخرى' ||
                  profile === 'Autre') && (
                    <CustomTextInput
                      heading={t('ProfileName')}
                      placeholder={t('EnterProfileName')}
                      value={otherProfile}
                      onChangeText={setOtherProfile}
                      type="text"
                      width="100%"
                      required={true}
                      marginVertical={'0%'}
                      customstyles={{
                        // backgroundColor: 'green',
                        marginTop: '3%',
                      }}
                    />
                  )}
                <CustomDropdown
                  heading={t('SelectSpecialization')}
                  placeholder={t('Select')}
                  selectedValue={specialization}
                  onValueChange={setSpecialization}
                  options={[
                    ...(specializationArr || []),
                    {
                      specializationName: t('other'),
                      image: '',
                      specializationContent: '',
                    },
                  ]}
                  width="100%"
                  type="specialization"
                  required={true}
                  containerstyle={{
                    marginTop: '4%',
                    // backgroundColor: 'red'
                  }}
                />
                {(specialization === 'Other' ||
                  specialization === 'أخرى' ||
                  specialization === 'Autre') && (
                    <CustomTextInput
                      heading={t('specialization')}
                      placeholder={t('EnterSpecialization')}
                      value={otherSpeciality}
                      onChangeText={setOtherSpeciality}
                      type="text"
                      width="100%"
                      required={true}
                      marginVertical={'0%'}
                      customstyles={{
                        // backgroundColor: 'green',
                        marginTop: '3%',
                      }}
                    />
                  )}
                <View style={{ marginVertical: '1%' }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Text style={SignupStyles.label}>{t('SelectSector1')}</Text>
                    <Text style={SignupStyles.label3}>*</Text>
                  </View>

                  <View style={SignupStyles.genderContainer}>
                    {sectorOptions.map((option, index) => (
                      <TouchableOpacity
                        key={index}
                        style={[
                          SignupStyles.selectGender,
                          selectedSector === option.label &&
                          SignupStyles.selectedGender,
                        ]}
                        onPress={() => setSelectedSector(option.label)}>
                        <Image source={option.icon} style={SignupStyles.icon} />
                        <Text style={SignupStyles.genderText}>
                          {option.label}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                <CustomTextInput
                  heading={t('Address')}
                  placeholder={t('EnterAddress')}
                  value={address}
                  onChangeText={setAddress}
                  width="100%"
                  required={true}
                  icon={false}
                  marginVertical={'0%'}
                />

                {/* <TouchableOpacity
                                    onPress={() => setTermsAccepted(!termsAccepted)}
                                    style={SignupStyles.iconContainer}
                                >
                                    <Image
                                        style={SignupStyles.iconStyle}
                                        source={termsAccepted ?
                                            Images.icon_checkbox_enable :
                                            Images.icon_checkbox
                                        }
                                    />
                                    <Text style={SignupStyles.termText}>{t('termscondition')}</Text>
                                </TouchableOpacity> */}

                <TouchableOpacity
                  onPress={() => setTermsAccepted(!termsAccepted)}
                  style={SignupStyles.iconContainer}>
                  <Image
                    style={SignupStyles.iconStyle}
                    source={
                      termsAccepted
                        ? Images.icon_checkbox_enable
                        : Images.icon_checkbox
                    }
                  />
                  <Text style={SignupStyles.termText}>
                    {t('IAccept')}&nbsp;
                    <Text
                      style={{
                        color: Colors.blue,
                        textDecorationLine: 'underline',
                        textAlign: 'left'
                      }}
                      onPress={() =>
                        Linking.openURL(`${SERVER_URL}${TERM_CONDITIONS}`)
                      }>
                      {t('TermsAndConditions')}
                    </Text>
                    &nbsp;{t('And')}&nbsp;
                    <Text
                      style={{
                        color: Colors.blue,
                        textDecorationLine: 'underline',
                        textAlign: 'left'
                      }}
                      onPress={() =>
                        Linking.openURL(`${SERVER_URL}${PRIVACY_POLICY}`)
                      }>
                      {t('PrivacyPolicy')}
                    </Text>
                  </Text>
                </TouchableOpacity>
              </>
            )}

            <CustomButton
              // title={step < 2 ? "Next" : "Sign Up"}
              title={step < 2 ? t('Next') : t('signup')}
              onPress={() => {
                if (step < 2) {
                  handleNext();
                } else {
                  handleSubmit();
                }
              }}
              backgroundColor={Colors.blue}
              textColor={Colors.white}
              textStyle={NexttextStyle}
              width="100%"
              paddingVertical="0%"
            />
            {/* <SuccessModal
              heading={t('SignUpSuccessful')}
              subHeading={t('welcomeToMedicineApp')}
              isModalOpen={isModal}
              onClose={() => {
                setIsmodal(false);
              }}
            /> */}

            <SuccessModal
              heading={t('SignUpSuccessful')}
              subHeading={t('EmailVerificationSent')}
              isModalOpen={isModal}
              onClose={handleSuccessModalClose} // Manual close support
            />

            <Cameragallery
              mediamodal={mediamodal}
              Camerapopen={() => {
                handleUploadPicture(true);
              }}
              Galleryopen={() => {
                handleUploadPicture(false);
              }}
              Canclemedia={() => {
                setmediamodal(false);
              }}
            />

            {responseData && (
              <View
                style={{
                  marginTop: 20,
                  padding: 10,
                  backgroundColor: '#f0f0f0',
                  borderRadius: 8,
                }}>
                <Text style={{ fontWeight: 'bold' }}>Response Data:</Text>
                <Text>{JSON.stringify(responseData, null, 2)}</Text>
              </View>
            )}
          </View>
          {/* <Loader visible={props.loading || loading} /> */}

        </ScrollView>
      </KeyboardAvoidingView>
      {(props?.loading || loading) && (
        <View style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: Colors.shadow,
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 999,
        }}>
          <ActivityIndicator size="large" color={Colors.white} />
        </View>
      )}
    </ImageBackground >
  );
};

const mapStateToProps = state => {
  return {
    loading: state.authReducer.loading,
    // loading: false,
    errMsg: state.authReducer.errMsg,
    responseCode: state.authReducer.responseCode,
    data: state.authReducer.data,
    getCitiesByCountryData: state.authReducer.getCitiesByCountryData,
  };
};

const mapDispatchToProps = {
  SignupAction,
  ClearStatusSignup,
  GetCitiesByCountry,
};
export default connect(mapStateToProps, mapDispatchToProps)(SignupScreen);
