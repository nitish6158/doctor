import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  ImageBackground,
  TouchableOpacity,
  KeyboardAvoidingView,
  Image,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { I18nManager } from 'react-native';
import { Images } from '../../../../../assets';
import { CustomAlertModal, Loader, SuccessModal } from '../../../../../components/modal';
import { AccountStyle } from './AccountStyles';
import { FloatingBackgroundCard } from '../../../../../components/card';
import { Cameragallery } from '../../../../../components/modal';
import {
  CustomButton,
  MultiStepToggle,
  DownloadButton,
} from '../../../../../components/button';
import {
  CustomTextInput,
  MobileNumberInput,
  AddressInput,
  DateOfBirth,
  DateOfBirthPicker,
} from '../../../../../components/input';
import { WindowHeight as hp, WindowWidth as wp } from '../../../../../assets';
import {
  CustomDropdown,
  MultiSelectDropdown,
} from '../../../../../components/dropdown';
import { useTranslation } from '../../../../../components/customhooks';
import { END_POINT } from '../../../../../Redux/config';
import { SignupStyles } from '../../../../auth/signup/SignupStyles';
import { Colors, ResponsiveFont } from '../../../../../assets';
import { usePdfDownloader } from '../../../../../components/customhooks';
import { FILE_BASE_URL } from '../../../../../Redux/config';
import {
  ClearContractStatus,
  ClearUpdateUerStatus,
  ImageAction,
  UpdateIsVerifiedAction,
  UpdateUserInfo,
  UpdateUserProfileAction,
} from '../../../../../Redux/actions';
import { connect } from 'react-redux';
import { getRequest } from '../../../../../Redux/config';
import { useMediaSelectorAndUploader } from '../../../../../components/customhooks';
import { ToastMsg } from '../../../../../components/Toast';
import {
  validateFirstName,
  validateLastName,
  validateEmail,
} from '../../../../../utility/Validator';
import { useFileUpload } from '../../../../../components/customhooks';
import AppWrapper from '../../../../../components/AppWrapper';
import KeyboardAwareWrapper from './KeyboardAwareWrapper';
import { GetCitiesByCountry } from '../../../../../Redux/actions/auth/SignupActions';
import { useLanguage } from '../../../../../context/LanguageContext';
const NexttextStyle = {
  fontSize: ResponsiveFont(18),
  // lineHeight: ResponsiveFont(49),
};
const EditAccountScreen = props => {
  const t = useTranslation();
  const { appLanguage } = useLanguage();

  const scrollRef = useRef(null);
  const [imageInProgress, setImageInProgress] = useState(true);

  const [successModalVisible, setSuccessModalVisible] = useState(false);
  const [alertModalVisible, setAlertModalVisible] = useState(false);

  const genderOptions = [
    { label: t('Male'), icon: Images.male },
    { label: t('Female'), icon: Images.female },
    // { label: t('Other'), icon: Images.other },
  ];
  const sectorOptions = [
    { label: 'Private', icon: Images.Online_Icon },
    { label: 'Public', icon: Images.Online_Icon },
    { label: 'Both', icon: Images.Online_Icon },
  ];
  const [apiStatus, setApiStatus] = useState({
    user: null,
  });
  const [selectedStep, setSelectedStep] = useState(t('AccountTypePersonal'));

  const lang = appLanguage?.toLowerCase();
  const [specializationArr, setSpecializationArr] = useState(null);
  const [profileArr, setProfileArr] = useState(null);
  const [languageArr, setLanguageArr] = useState(null);
  const [countryArr, setCountryArr] = useState([]);
  const [firstName, setFirstName] = useState(props?.userData?.firstName);
  const [lastName, setLastName] = useState(props?.userData?.lastName);
  const [email, setEmail] = useState(props?.userData?.email);
  const [country, setCountry] = useState(props?.userData?.country);
  const [selectedCity, setSelectCity] = useState(
    props?.userData?.city
      ? { cityName: props.userData.city }
      : null
  );
  const [countryId, setCountryId] = useState('');

  const [phone, setPhone] = useState(props?.userData?.mobileNo);
  const [dob, setDob] = useState(props.userData?.dateOfBirth);
  const [selectedCode, setSelectedCode] = useState(
    {
      code: props?.userData?.code,
      name: 'something',
    } || {},
  );
  const { uploadFile, loading, fileUrl, error } = useFileUpload(
    END_POINT.fileUpload,
  );
  const [profile, setProfile] = useState(props?.userData?.profile);
  const [otherProfile, setOtherProfile] = useState('');
  const [specialization, setSpecialization] = useState(
    props?.userData?.specialization,
  );
  const [otherSpeciality, setOtherSpeciality] = useState('');

  const [fees, setFees] = useState(props?.userData?.fees);
  const [experience, setExperience] = useState(props?.userData?.experience);
  const [language, setLanguage] = useState(props?.userData?.knowLanguages);
  const [description, setDescription] = useState(props?.userData?.description);
  const [selectedGender, setSelectedGender] = useState(props?.userData?.gender);
  const [profileImage, setProfileImage] = useState(props?.profileImageUrl);
  const [imageError, setImageError] = useState(false);
  const userProfilePicture = FILE_BASE_URL + props?.profileImageUrl;
  const imageSource =
    !imageError && props?.userData?.image
      ? { uri: userProfilePicture }
      : Images.Thumbnail;
  const [selectedSector, setSelectedSector] = useState(props?.userData?.sector);
  const [address, setAddress] = useState(props?.userData?.address);
  const [mediamodal, setmediamodal] = useState(false);

  const { handleImageUpload, isUploading } = useMediaSelectorAndUploader(
    uploadedUrl => {
      setProfileImage(uploadedUrl);
      setmediamodal(false);
      // setProfileImageInReducer(uploadedUrl);
    },
    () => { },
  );
  const {
    downloadFile,
    loading: downloadLoading,
    error: downloadError,
    success,
  } = usePdfDownloader();
  const setProfileImageInReducer = async data => {
    await props.ImageAction(data);
  };
  const handleUploadPicture = async () => {
    setmediamodal(true);
    // handleImageUpload(false)
  };
  const fetchDoctorProfile = async () => {
    try {
      const data = await getRequest(END_POINT.getDoctorProfile(lang));
      setProfileArr(data?.data);
    } catch (err) {
      console.warn('Error fetching Profile :', err);
    }
  };
  const fetchLangueges = async () => {
    try {
      const data = await getRequest(END_POINT.getLanguages);
      if (data && data?.data) {
        setLanguageArr(data.data);
      }
    } catch (err) {
      console.warn('Error fetching Languegaes :', err);
    }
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
  const ClearAllStatus = async () => {
    await props.ClearUpdateUerStatus();
  };
  const handleFinishSetup = async () => {
    if (props?.userData?.doctorStaff) {
      if (
        props.permissions?.['myaccount']?.update ===
        true
      ) {
      } else {
        setAlertModalVisible(true);
        return false;
      }
    }

    if (!firstName) {
      ToastMsg(t('PleaseFirstName'), 'bottom');
      return false;
    }
    // if (!validateFirstName(firstName)) {
    //   ToastMsg(t('ValidFirstName'), 'bottom');
    //   return false;
    // }
    if (!lastName) {
      ToastMsg(t('PleaseLastName'), 'bottom');
      return false;
    }
    // if (!validateLastName(lastName)) {
    //   ToastMsg(t('ValidLastName'), 'bottom');
    //   return false;
    // }
    if (!email) {
      ToastMsg(t('PleaseEmailId'), 'bottom');
      return false;
    }
    if (!validateEmail(email)) {
      ToastMsg(t('ValidEmailId'), 'bottom');
      return false;
    }
    if (selectedCity == '') {
      ToastMsg(t('PleaseSelectYourCity'), 'bottom');
      return false;
    }

    if (!phone) {
      ToastMsg(t('PleaseMobileNumber'), 'bottom');
      return false;
    }
    if (!dob) {
      ToastMsg(t('SelectDateOfBirth'), 'bottom');
      return false;
    }
    if (!selectedGender) {
      ToastMsg(t('PleaseSelectGender'), 'bottom');
      return false;
    }
    if (address == '' || !address) {
      ToastMsg(t('EnterAddress'), 'bottom');
      return false;
    }
    if (profileImage == '' || !profileImage) {
      ToastMsg(t('UploadYourPicture'), 'bottom');
      return false;
    }

    if (
      (profile === 'Other' || profile === 'أخرى' || profile === 'Autre') &&
      otherProfile == ''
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
      otherSpeciality == ''
    ) {
      ToastMsg(t('EnterSpecialization'), 'bottom');
      return false;
    }

    if (
      !(
        props.userData?.clinicResponseList?.length > 0 ||
        props.userData?.locationResponseList?.length > 0
      ) &&
      (fees == '' || !fees)
    ) {
      ToastMsg(t('EnterYourFees'), 'bottom');
      return false;
    }

    if (experience == '' || !experience) {
      ToastMsg(t('EnterExperience'), 'bottom');
      return false;
    }
    if (language == '' || !language) {
      ToastMsg(t('SelectKnownLanguages'), 'bottom');
      return false;
    }
    if (description == '' || !description) {
      ToastMsg(t('EnterDescription'), 'bottom');
      return false;
    }
    if (selectedSector == '' || !selectedSector) {
      ToastMsg(t('ChooseYourSector'), 'bottom');
      return false;
    }
    handleActions();
  };
  const handleActions = async () => {
    setApiStatus({ user: null, bank: null, contract: null });
    handleUserDetail();
  };
  const handleUserDetail = async () => {
    const selectedProfile =
      (profile === 'Other' || profile === 'أخرى' || profile === 'Autre') &&
        otherProfile
        ? otherProfile
        : profile;
    const selectedSpeciality =
      (specialization === 'Other' ||
        specialization === 'أخرى' ||
        specialization === 'Autre') &&
        otherSpeciality
        ? otherSpeciality
        : specialization;
    const reqParams = {
      firstName: firstName,
      lastName: lastName,
      dateOfBirth: dob,
      profile: selectedProfile,
      specialization: selectedSpeciality,
      country: country,
      city: selectedCity?.cityName ? selectedCity?.cityName : selectedCity,
      address: address,
      gender: selectedGender,
      code: selectedCode?.code,
      experience: experience,
      description: description,
      image: profileImage,
      fees: fees,
      email: email,
      mobileNo: phone,
      knowLanguages: language,
      sector: selectedSector,
      clinicFees: '',
      clinicId: 0,
      mrnDoc: props?.userData?.mrnDoc,
      mrnImage: props?.userData?.mrnImage,
      cv: props?.userData?.cv,
      language: appLanguage?.toLowerCase(),
      id: props.userId,
      appLanguage: appLanguage?.toLowerCase(),

    };
    // console.log(reqParams)
    await props.UpdateUserProfileAction(reqParams);
  };
  const handleSuccess = () => {
    setSuccessModalVisible(true);
    setTimeout(() => {
      setSuccessModalVisible(false);
      props.navigation.navigate('DrawerNavigator');
      if (!props.loading) {
        ClearAllStatus();
      }
    }, 1500);
  };
  const handleFailer = () => {
    if (
      props?.updateUseResponseCode != 200 &&
      props?.errMsg &&
      props?.errMsg != null &&
      !props.loading
    ) {
      ToastMsg(props?.errMsg, 'bottom');
    }
    if (!props.loading) {
      ClearAllStatus();
    }
  };
  const updateUserData = async () => {
    const req = {
      doctorId: props?.userId,
      doctorStaffId: props?.userData?.doctorStaff
        ? props?.userData?.adminResponsePayload?.id
        : 0,
      appLanguage: appLanguage?.toLowerCase(),
    };
    await props.UpdateUserInfo(req);
  };
  const handleNextPage = () => {
    if (selectedStep == t('AccountTypePersonal')) {
      if (!firstName) {
        ToastMsg(t('PleaseFirstName'), 'bottom');
        return false;
      }
      if (!validateFirstName(firstName)) {
        ToastMsg(t('ValidFirstName'), 'bottom');
        return false;
      }
      if (!lastName) {
        ToastMsg(t('PleaseLastName'), 'bottom');
        return false;
      }
      if (!validateLastName(lastName)) {
        ToastMsg(t('ValidLastName'), 'bottom');
        return false;
      }
      if (!email) {
        ToastMsg(t('PleaseEmailId'), 'bottom');
        return false;
      }
      if (!validateEmail(email)) {
        ToastMsg(t('ValidEmailId'), 'bottom');
        return false;
      }
      if (selectedCity == '') {
        ToastMsg(t('PleaseSelectYourCity'), 'bottom');
        return false;
      }
      if (!phone) {
        ToastMsg(t('PleaseMobileNumber'), 'bottom');
        return false;
      }
      if (!dob) {
        ToastMsg(t('SelectDateOfBirth'), 'bottom');
        return false;
      }
      if (!selectedGender) {
        ToastMsg(t('PleaseSelectGender'), 'bottom');
        return false;
      }
      if (address == '' || !address) {
        ToastMsg(t('EnterAddress'), 'bottom');
        return false;
      }
      setSelectedStep(t('AccountTypeProfessional'));
      scrollRef.current.scrollTo({ y: 0, animated: false });
    }
  };

  useEffect(() => {
    const { user } = apiStatus;
    const allLoaded = [user].every(status => status !== null);
    const allSuccessful = user === 200;

    if (allLoaded) {
      if (allSuccessful) {
        handleSuccess();
      } else {
        handleFailer();
      }
    }
  }, [apiStatus]);

  useEffect(() => {
    setApiStatus({
      user: props.updateUseResponseCode,
    });
  }, [props.updateUseResponseCode]);

  useEffect(() => {
    fetchDoctorProfile();
    fetchLangueges();
    fetchDoctorSpecialization();
    fetchDoctorCountry();
  }, []);

  useEffect(() => {
    if (countryId) {
      fetchCities(countryId);
    } else {
      const selected = countryArr.find(item => item.name === country);
      if (selected?.id) {
        setCountryId(selected?.id);
      }
    }
  }, [countryId, countryArr]);

  const fetchCities = async () => {
    await props.GetCitiesByCountry({
      type: appLanguage?.toLowerCase(),
      countryId: countryId,
    });
  };

  useEffect(() => {
    updateUserData();
  }, [props.updateUseResponseCode]);

  // useEffect(() => {
  //   if (scrollRef.current) {
  //     scrollRef.current.scrollTo({ y: 0, animated: false });
  //   }
  // }, [selectedStep]);

  const handleDateSelected = dob => {
    console.log('Selected DOB:', dob);
    setDob(dob);
  };

  return (
    <AppWrapper>
      <ImageBackground
        source={Images.backgroundImage}
        style={AccountStyle.background}
        resizeMode="cover">
        <View style={AccountStyle.header}>
          <View style={AccountStyle.header5}>
            <TouchableOpacity
              style={AccountStyle.backIconContainer}
              onPress={() => {
                props.navigation.goBack();
              }}>
              <Image
                source={Images.back_Icon}
                style={[
                  AccountStyle.backIcon,
                  {
                    transform: [
                      {
                        scaleX: I18nManager.isRTL ? -1 : 1,
                      },
                    ],
                  },
                ]}
              />
            </TouchableOpacity>
            <View style={AccountStyle.centerContainer}>
              <Text style={AccountStyle.tabName}>{t('MyProfile')}</Text>
            </View>
          </View>
        </View>
        <FloatingBackgroundCard customStyles={AccountStyle.floatingCard}>
          <View style={{ flex: 1, width: '100%', alignItems: 'center' }}>
            <View style={AccountStyle.blankSpace}></View>

            <View style={AccountStyle.workingSpace}>
              <MultiStepToggle
                currentStep={selectedStep}
                onToggle={index => {
                  setSelectedStep(index)
                  scrollRef.current.scrollTo({ y: 0, animated: false });
                }}
                steps={[t('AccountTypePersonal'), t('AccountTypeProfessional')]}
                width="91%"
              />
              <ScrollView
                nestedScrollEnabled={true}
                ref={scrollRef}
                enableOnAndroid
                extraScrollHeight={10}
                keyboardOpeningTime={0}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
                style={[{ flex: 1 }]}
                contentContainerStyle={{ flexGrow: 1, paddingBottom: 20, alignItems: 'center' }}
              >
                {selectedStep == t('AccountTypePersonal') && (
                  <>
                    <CustomTextInput
                      heading={t('firstName')}
                      placeholder={t('EnterFirstName')}
                      value={firstName}
                      onChangeText={setFirstName}
                      type="text"
                      width="95%"
                      required={true}
                      editable={
                        props?.userData?.doctorStaff
                          ? props?.permissions?.['myaccount']?.update === true
                          : true
                      }
                      calledFrom='account'
                    />
                    <CustomTextInput
                      heading={t('lastName')}
                      placeholder={t('EnterlastName')}
                      value={lastName}
                      onChangeText={setLastName}
                      type="text"
                      width="95%"
                      required={true}
                      editable={
                        props?.userData?.doctorStaff
                          ? props?.permissions?.['myaccount']?.update === true
                          : true
                      }
                      calledFrom='account'
                    />
                    <CustomTextInput
                      heading={t('Email')}
                      placeholder={t('enterEmail')}
                      value={email}
                      onChangeText={setEmail}
                      type="email"
                      width="95%"
                      editable={false}
                      required={true}
                      calledFrom='account'
                    />
                    <CustomDropdown
                      heading={t('SelectCountry')}
                      placeholder={t('Select')}
                      selectedValue={country}
                      // onValueChange={setCountry}
                      options={countryArr}
                      width="95%"
                      type="country"
                      required={true}
                      onValueChange={value => {
                        setCountry(value);
                        setSelectCity('');
                        const selected = countryArr.find(
                          item => item.name === value,
                        );
                        if (selected?.code) {
                          setCountryId(selected?.id);
                        }
                      }}
                      containerstyle={{
                        marginVertical: '2%',
                      }}
                      editable={
                        props?.userData?.doctorStaff
                          ? props?.permissions?.['myaccount']?.update === true
                          : true
                      }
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
                      width="95%"
                      type="city"
                      required={true}
                      containerstyle={{
                        marginVertical: '2%',
                      }}
                      editable={
                        props?.userData?.doctorStaff
                          ? props?.permissions?.['myaccount']?.update === true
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
                      width="95%"
                      editableForStaff={
                        props?.userData?.doctorStaff
                          ? props?.permissions?.['myaccount']?.update === true
                          : true
                      }
                    />
                    <DateOfBirthPicker
                      value={dob}
                      onDateSelected={handleDateSelected}
                      required={true}
                      width="95%"
                      editable={
                        props?.userData?.doctorStaff
                          ? props?.permissions?.['myaccount']?.update === true
                          : true
                      }
                    />
                    <View style={{ marginVertical: '1%' }}>
                      <View
                        style={{
                          flexDirection: 'row',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                        }}>
                        <Text style={SignupStyles.label}>
                          {t('SelectGender')}
                          <Text style={SignupStyles.heading2}>*</Text>
                        </Text>
                        {/* <Image
                          source={Images.editBlack}
                          style={AccountStyle.editIcon}
                          resizeMode='contain'
                        /> */}
                      </View>

                      <View style={AccountStyle.genderContainer}>
                        {genderOptions.map((option, index) => (
                          <TouchableOpacity
                            key={index}
                            style={[
                              SignupStyles.selectGender3,
                              selectedGender === option.label &&
                              SignupStyles.selectedGender,
                            ]}
                            onPress={() => {
                              props?.userData?.doctorStaff
                                ? props?.permissions?.['myaccount']?.update === true ? setSelectedGender(option.label)
                                  : console.log("test")
                                : setSelectedGender(option.label)
                            }}>
                            <Image
                              source={option.icon}
                              style={SignupStyles.icon}
                            />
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
                      width="95%"
                      required={true}
                      icon={false}
                      editable={
                        props?.userData?.doctorStaff
                          ? props?.permissions?.['myaccount']?.update === true
                          : true
                      }
                      calledFrom='account'
                    />
                  </>
                )}
                {selectedStep == t('AccountTypeProfessional') && (
                  <>
                    <CustomDropdown
                      heading={t('SelectProfile')}
                      placeholder={t('Select')}
                      selectedValue={profile}
                      onValueChange={setProfile}
                      // options={profileArr}
                      options={[...(profileArr || []), t('other')]}
                      width="95%"
                      type="profile"
                      containerstyle={{
                        marginTop: (wp * 2) / 100,
                      }}
                      required={true}
                      editable={
                        props?.userData?.doctorStaff
                          ? props?.permissions?.['myaccount']?.update === true
                          : true
                      }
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
                          width="95%"
                          required={true}
                          editable={
                            props?.userData?.doctorStaff
                              ? props?.permissions?.['myaccount']?.update === true
                              : true
                          }
                          calledFrom='account'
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
                      width="95%"
                      type="specialization"
                      required={true}
                      containerstyle={{
                        marginTop: '4%',
                        // backgroundColor: 'red'
                      }}
                      editable={
                        props?.userData?.doctorStaff
                          ? props?.permissions?.['myaccount']?.update === true
                          : true
                      }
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
                          width="95%"
                          required={true}
                          marginVertical={'0%'}
                          customstyles={{
                            // backgroundColor: 'green',
                            marginTop: '3%',
                          }}
                          editable={
                            props?.userData?.doctorStaff
                              ? props?.permissions?.['myaccount']?.update === true
                              : true
                          }
                          calledFrom='account'
                        />
                      )}
                    {!(
                      props.userData?.clinicResponseList?.length > 0 ||
                      props.userData?.locationResponseList?.length > 0
                    ) && (
                        <CustomTextInput
                          heading={t('Fees')}
                          placeholder={t('EnterFees')}
                          value={fees}
                          onChangeText={setFees}
                          type="fees"
                          width="95%"
                          isEditable={false}
                          required={true}
                          editable={
                            props?.userData?.doctorStaff
                              ? props?.permissions?.['myaccount']?.update === true
                              : true
                          }
                          calledFrom='account'
                        />
                      )}
                    <CustomTextInput
                      heading={t('YearsOfExperience')}
                      placeholder={t('EnterExperience')}
                      value={experience}
                      onChangeText={setExperience}
                      type="experience"
                      width="95%"
                      isEditable={false}
                      maxLength={5}
                      required={true}
                      editable={
                        props?.userData?.doctorStaff
                          ? props?.permissions?.['myaccount']?.update === true
                          : true
                      }
                      calledFrom='account'
                    />
                    <MultiSelectDropdown
                      heading={t('Languages')}
                      placeholder={t('ChooseLanguages')}
                      options={languageArr}
                      selectedItems={language}
                      onSelectionChange={selectedArray => {
                        setLanguage(selectedArray);
                      }}
                      required={true}
                      width="95%"
                      editable={
                        props?.userData?.doctorStaff
                          ? props?.permissions?.['myaccount']?.update === true
                          : true
                      }
                    />
                    <CustomTextInput
                      heading={t('ProfileDescription')}
                      placeholder={t('EnterDescription')}
                      value={description}
                      onChangeText={setDescription}
                      width="95%"
                      autocapitalize="sentence"
                      required={true}
                      icon={false}
                      editable={
                        props?.userData?.doctorStaff
                          ? props?.permissions?.['myaccount']?.update === true
                          : true
                      }
                      calledFrom='account'
                    />
                    <View style={AccountStyle.genderContainer}>
                      {sectorOptions.map((option, index) => (
                        <TouchableOpacity
                          key={index}
                          style={[
                            SignupStyles.selectGender,
                            selectedSector === option.label &&
                            SignupStyles.selectedGender,
                          ]}
                          // onPress={() => setSelectedSector(option.label)}>
                          onPress={() => {
                            props?.userData?.doctorStaff
                              ? props?.permissions?.['myaccount']?.update === true ? setSelectedSector(option.label)
                                : console.log("test")
                              : setSelectedSector(option.label)
                          }}>
                          <Image
                            source={option.icon}
                            style={SignupStyles.icon}
                          />
                          <Text style={SignupStyles.genderText}>
                            {option.label}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                    <DownloadButton
                      heading={t('CV')}
                      title={t('CVPDF')}
                      onPress={() =>
                        downloadFile(FILE_BASE_URL + '' + props?.userData?.cv)
                      }
                      width="95%"
                      textStyle={AccountStyle.textStyle}
                      disabled={downloadLoading}
                      paddingVertical="0%"
                    />
                  </>
                )}
              </ScrollView>
              <View style={AccountStyle.buttonContainer}>
                {selectedStep == t('AccountTypePersonal') ? (
                  <CustomButton
                    title={t('Next')}
                    onPress={() => handleNextPage()}
                    backgroundColor={Colors.blue}
                    textColor={Colors.white}
                    textStyle={NexttextStyle}
                    width="90%"
                    paddingVertical="0%"
                  />
                ) : (
                  <CustomButton
                    title={t('FinishSetup')}
                    onPress={handleFinishSetup}
                    backgroundColor={Colors.blue}
                    textColor={Colors.white}
                    textStyle={NexttextStyle}
                    width="90%"
                  />
                )}
              </View>
            </View>

            <View style={AccountStyle.header1}>
              <View style={{ position: 'relative' }}>
                <Image
                  // source={
                  //   profileImage && profileImage != ''
                  //     ? {
                  //       uri: FILE_BASE_URL + profileImage,
                  //     }
                  //     : Images.Thumbnail
                  // }
                  source={imageSource}

                  style={AccountStyle.profilePic}



                  onLoadEnd={() => {
                    setImageInProgress(false);
                  }}
                  onError={() => {
                    setImageError(true);
                  }}

                />
                {imageInProgress && (
                  <ActivityIndicator
                    size="large"
                    color={Colors.blue}
                    style={[
                      AccountStyle.profilePic,
                      {
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        justifyContent: 'center',
                        alignItems: 'center',
                      },
                    ]}
                  />
                )}
                <TouchableOpacity
                  onPress={() => {
                    handleUploadPicture(true);
                  }}
                  style={AccountStyle.editImageIcon}>
                  <Image
                    source={Images.editProfile}
                    style={AccountStyle.inputIcon}
                  />
                </TouchableOpacity>
              </View>
              <Text style={AccountStyle.profileName}>
                {`${props?.userData?.firstName?.charAt(0).toUpperCase() +
                  props?.userData?.firstName?.slice(1).toLowerCase()
                  } ${props?.userData?.lastName?.charAt(0).toUpperCase() +
                  props?.userData?.lastName?.slice(1).toLowerCase()
                  }`}
              </Text>
            </View>
          </View>
        </FloatingBackgroundCard>


        <SuccessModal
          heading={t('Success')}
          subHeading={t('ProfileUpdatedSuccessfully')}
          isModalOpen={successModalVisible}
          onClose={() => {
            setSuccessModalVisible(false);
          }}
        />
        <CustomAlertModal
          visible={alertModalVisible}
          onClose={() => setAlertModalVisible(false)}
          heading={t('AccessDenied')}
          subheading={t('NoPermissionForThisAction')}
        />
        <Cameragallery
          mediamodal={mediamodal}
          Camerapopen={() => {
            handleImageUpload(true);
          }}
          Galleryopen={() => {
            handleImageUpload(false);
          }}
          Canclemedia={() => {
            setmediamodal(false);
          }}
        />
        {/* <Loader
          visible={
            isUploading ||
            loading ||
            downloadLoading ||
            props.loading ||
            props.userProfileUpdateLoading
          }
        /> */}
        {(isUploading ||
          loading ||
          downloadLoading ||
          props.loading ||
          props.userProfileUpdateLoading)
          && (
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
      </ImageBackground>
    </AppWrapper>
  );
};

const mapStateToProps = state => {
  return {
    loading: state.authReducer.loading,
    errMsg: state.authReducer.errMsg,
    responseCode: state.authReducer.responseCode,
    userData: state.authReducer.userData,
    userId: state.authReducer.userId,
    updateUseResponseCode: state.authReducer.updateUseResponseCode,
    profileImageUrl: state.authReducer.profileImageUrl,
    getCitiesByCountryData: state.authReducer.getCitiesByCountryData,
    permissions: state.authReducer.permissions,

  };
};
const mapDispatchToProps = {
  UpdateUserProfileAction,
  ImageAction,
  UpdateUserInfo,
  ClearContractStatus,
  ClearUpdateUerStatus,
  GetCitiesByCountry,
};

export default connect(mapStateToProps, mapDispatchToProps)(EditAccountScreen);
