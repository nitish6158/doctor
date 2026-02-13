import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  ImageBackground,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Linking,
} from 'react-native';
import { I18nManager } from 'react-native';
import { Images } from '../../../../../assets';
import {
  Cameragallery,
  Loader,
  SuccessModal,
} from '../../../../../components/modal';
import { AccountStyle } from './AccountStyles';
import { FloatingBackgroundCard } from '../../../../../components/card';
import * as IBAN from 'iban';
import {
  CustomButton,
  UploadFileButton,
  MultiStepToggle,
  DownloadButton,
} from '../../../../../components/button';
import {
  CustomTextInput,
  MobileNumberInput,
  AddressInput,
  CustomDateOfBirth,
  DateOfBirth,
  DateOfBirthPicker,
} from '../../../../../components/input';
import { WindowWidth as wp } from '../../../../../assets';
import {
  CustomDropdown,
  MultiSelectDropdown,
} from '../../../../../components/dropdown';
import { useTranslation } from '../../../../../components/customhooks';
import { useFileUpload } from '../../../../../components/customhooks';
import {
  API_METHODS,
  ApiHandler,
  BASE_URL,
  END_POINT,
  PAYPAL_URL,
  STRIPE_URL,
} from '../../../../../Redux/config';
import { SignupStyles } from '../../../../auth/signup/SignupStyles';
import { Colors, ResponsiveFont, Fonts } from '../../../../../assets';
import { usePdfDownloader, useApi } from '../../../../../components/customhooks';
import { FILE_BASE_URL } from '../../../../../Redux/config';
import { BankFormStyles } from '../bankDetailsForm/BankFormStyles';
import {
  AddExpertiseAction,
  AddLocationAction,
  BankFormAction,
  ClearBankStatus,
  ClearContractStatus,
  ClearExpertieseReducerAction,
  ClearUpdateUerStatus,
  ImageAction,
  SendContract,
  UpdateIsVerifiedAction,
  UpdateUserInfo,
  UpdateUserProfileAction,
} from '../../../../../Redux/actions';
import { connect } from 'react-redux';
import { getRequest } from '../../../../../Redux/config';
import {
  handleMediaSelection,
  scrollToInput,
} from '../../../../../utility/Helperfunction';
import { useMediaSelectorAndUploader } from '../../../../../components/customhooks';
import { ToastMsg } from '../../../../../components/Toast';
import { validatePhoneNumber } from '../../../../../utility/Validator';
import {
  validateFirstName,
  validateLastName,
  validateEmail,
} from '../../../../../utility/Validator';
import AppWrapper from '../../../../../components/AppWrapper';
import { validateSiren } from '../../../../../utility/Validator';
import { validateNationalIDOrIqama } from '../../../../../utility/Validator';
import KeyboardAwareWrapper from './KeyboardAwareWrapper';
import { ClearLocationStatus } from '../../../../../Redux/actions/LocationAction';
import { Languages } from '../../../../../utility/constant';
import { useLanguage } from '../../../../../context/LanguageContext';
const NexttextStyle = {
  fontSize: ResponsiveFont(18),
};
const AccountScreen = props => {
  const successModalTimer = useRef(null);
  const ibanRef = useRef(null);
  const [successModalVisible, setSuccessModalVisible] = useState(false);
  const t = useTranslation();
  const scrollRef = useRef(null);
  const [imageInProgress, setImageInProgress] = useState(true);

  const genderOptions = [
    { label: t('Male'), icon: Images.male },
    { label: t('Female'), icon: Images.female },
    { label: t('Other'), icon: Images.other },
  ];

  const sectorOptions = [
    { label: t('Private'), icon: Images.Online_Icon },
    { label: t('Public'), icon: Images.Online_Icon },
    { label: t('Both'), icon: Images.Online_Icon },
  ];

  const {
    downloadFile,
    loading: downloadLoading,
    error: downloadError,
    success,
  } = usePdfDownloader();
  const [apiStatus, setApiStatus] = useState({
    user: null,
    bank: null,
    contract: null,
  });
  const { appLanguage } = useLanguage();

  const [selectedStep, setSelectedStep] = useState(t('Personnal'));
  const lang = appLanguage?.toLowerCase();
  const [specializationArr, setSpecializationArr] = useState(null);
  const [profileArr, setProfileArr] = useState(null);
  const [languageArr, setLanguageArr] = useState(null);
  const [countryArr, setCountryArr] = useState([]);
  const [firstName, setFirstName] = useState(props?.userData?.firstName);
  const [lastName, setLastName] = useState(props?.userData?.lastName);
  const [email, setEmail] = useState(props?.userData?.email);
  const [phone, setPhone] = useState(props?.userData?.mobileNo);
  const [showDate, setShowDate] = useState('');
  const [dob, setDob] = useState(props.userData?.dateOfBirth);
  const [selectedCode, setSelectedCode] = useState(
    {
      code: props?.userData?.code,
      name: 'something',
      sortName: null,
    } || {},
  );
  const { uploadFile, loading, fileUrl, error } = useFileUpload(
    END_POINT.fileUpload,
  );
  const [uploadedFile, setUploadedFile] = useState('');
  const [profile, setProfile] = useState(props?.userData?.profile);
  const [otherProfile, setOtherProfile] = useState('');
  const [specialization, setSpecialization] = useState(
    props?.userData?.specialization,
  );
  const [otherSpeciality, setOtherSpeciality] = useState('');

  const [country, setCountry] = useState(props?.userData?.country);
  const [fees, setFees] = useState(props?.userData?.fees);
  const [experience, setExperience] = useState(props?.userData?.experience);
  const [language, setLanguage] = useState(props?.userData?.knowLanguages);
  const [description, setDescription] = useState(props?.userData?.description);
  const [selectedGender, setSelectedGender] = useState(props?.userData?.gender);
  const [profileImage, setProfileImage] = useState(props?.profileImageUrl);
  const [cv, setCv] = useState(props?.userData?.cv);
  const [pdfUrl, setPdfUrl] = useState(null);
  const [selectedSector, setSelectedSector] = useState(props?.userData?.sector);
  const localizedAccountTypes = Languages?.BankAccountTypes?.map(
    item => item[appLanguage],
  );

  const [expertise1, setExpetise1] = useState('');
  const [expertise2, setExpetise2] = useState('');

  //
  const [fullName, setFullName] = useState(
    props?.userData?.bankDetailsResponse?.doctorName,
  );
  const [bankAccountNumber, setBankAccountNumber] = useState(
    props?.userData?.bankDetailsResponse?.accountNumber,
  );
  const [paypalEmail, setPaypalEmail] = useState(
    props?.userData?.bankDetailsResponse?.email,
  );

  const [bankName, setBankName] = useState(
    props?.userData?.bankDetailsResponse?.bankName,
  );
  const [bankAccountType, setBankAccountType] = useState(
    props?.userData?.bankDetailsResponse?.accountType,
  );
  const [bankAccountTypeOther, setBankAccountTypeOther] = useState(
    props?.userData?.bankDetailsResponse?.accountType,
  );
  const [nationalId, setNationalId] = useState(
    props?.userData?.bankDetailsResponse?.nationalId,
  );
  const [locationName, setLocationName] = useState('');
  const [permanenetAddress, setPermanentAddress] = useState(
    props?.userData?.address || '',
  );
  const [address, setAddress] = useState(
    props?.userData?.bankDetailsResponse?.bankAddress,
  );
  const [bankCode, setBankCode] = useState(
    props?.userData?.bankDetailsResponse?.bankCode,
  );
  const [branchName, setBranchName] = useState(
    props?.userData?.bankDetailsResponse?.branchName,
  );
  const [iban, setIban] = useState(props?.userData?.bankDetailsResponse?.iban);
  const [swiftBicCode, setSwiftBicCode] = useState(
    props?.userData?.bankDetailsResponse?.swiftBicCode,
  );
  const [selectedCity, setSelectCity] = useState(props?.userData?.city);

  const [sirenNo, setSirenNo] = useState(
    props?.userData?.bankDetailsResponse?.sirenNo,
  );
  const [mrnDoc, setMrnDoc] = useState(props?.userData?.mrnDoc);
  // const [mrnImage, setMrnImage] = useState(props?.userData?.mrnImage);
  const [mediamodal, setmediamodal] = useState(false);
  const [openModalForProfile, setOpenModalForProfile] = useState(false);
  const setProfileImageInReducer = async data => {
    await props.ImageAction(data);
  };
  const { handleImageUpload, isUploading } = useMediaSelectorAndUploader(
    uploadedUrl => {
      if (mediamodal) {
        if (openModalForProfile) {
          setProfileImage(uploadedUrl);
          setOpenModalForProfile(false);
        } else {
          // setMrnImage(uploadedUrl)
        }
      } else {
        setProfileImage(uploadedUrl);
        // setProfileImageInReducer(uploadedUrl);
      }
    },
    () => setmediamodal(false),
  );

  const handleUploadPicture = async value => {
    if (value) {
      setmediamodal(true);
    } else {
      handleImageUpload(false);
    }
  };

  const getVisibleFields = (countryName = '') => {
    const upperCountry = countryName.trim().toUpperCase();

    return {
      showIban: ['FRANCE', 'GERMANY'].includes(upperCountry),
      showSirenNo: upperCountry === 'FRANCE',
      showNationalId: ['SAUDI ARABIA', 'UNITED ARAB EMIRATES'].includes(
        upperCountry,
      ),
      showBankCode: ['FRANCE', 'GERMANY'].includes(upperCountry), // optional for Gulf
    };
  };
  const { showIban, showSirenNo, showNationalId, showBankCode } =
    getVisibleFields(country);

  useEffect(() => {
    fetchDoctorProfile();
    fetchLangueges();
    fetchDoctorSpecialization();
    fetchDoctorCountry();
    if (!pdfUrl) {
      fetchPdfUrl();
    }
  }, []);
  const fetchDoctorProfile = async () => {
    try {
      const data = await getRequest(END_POINT.getDoctorProfile(lang));
      console.log('Doctor profile Data:', data);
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
  const fetchPdfUrl = async () => {
    try {
      const data = await getRequest(END_POINT.getContractUrl(props.userId));
      if (data && data?.data) {
        setPdfUrl(data.data);
      }
    } catch (err) {
      console.warn('Error fetching specializations:', err);
    }
  };
  const SetIsVerified = async () => {
    await props.UpdateIsVerifiedAction(5);
  };
  const ClearAllStatus = async () => {
    await props.ClearContractStatus();
    await props.ClearBankStatus();
    await props.ClearUpdateUerStatus();
  };
  const handleFileUpload = async () => {
    const response = await uploadFile();
    if (response?.success) {
      setUploadedFile(response?.fileUrl);
    }
  };
  const handleUploadCV = async () => {
    const response = await uploadFile();
    if (response?.success) {
      setCv(response?.fileUrl);
    }
  };
  const handleMRNUpload = async () => {
    const response = await uploadFile();
    if (response?.success) {
      setMrnDoc(response?.fileUrl);
    }
  };

  const handleFinishSetup = async () => {
    if (!firstName) {
      ToastMsg(t('PleaseFirstName'), 'bottom');
      return false;
    }

    if (!lastName) {
      ToastMsg(t('PleaseLastName'), 'bottom');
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

    if (!phone) {
      ToastMsg(t('PleaseMobileNumber'), 'bottom');
      return false;
    }

    if (!dob) {
      ToastMsg(t('SelectDateOfBirth'), 'bottom');
      return false;
    }
    if (permanenetAddress == '' || !permanenetAddress) {
      ToastMsg(t('EnterAddress'), 'bottom');
      return false;
    }

    if (
      (locationName == '' || !locationName) &&
      !(props.userData?.locationResponseList?.length > 0) &&
      props.GlobalSelectedClinicId == 0
    ) {
      ToastMsg(t('EnterAddressLabel'), 'bottom');
      return false;
    }

    if (!selectedGender) {
      ToastMsg(t('PleaseSelectGender'), 'bottom');
      return false;
    }

    if (profileImage == '' || !profileImage) {
      ToastMsg(t('UploadYourPicture'), 'bottom');
      return false;
    }

    if (profile == '') {
      ToastMsg(t('PleaseSelectProfile'), 'bottom');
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
      !(props.userData?.locationResponseList?.length > 0) &&
      props.GlobalSelectedClinicId == 0 &&
      (fees == '' || !fees)
    ) {
      ToastMsg(t('EnterYourFees'), 'bottom');
      return false;
    }

    if (experience == '' || !experience) {
      ToastMsg(t('EnterExperience'), 'bottom');
      return false;
    }
    console.log(language)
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

    if (!!!cv) {
      ToastMsg(t('PleaseUploadCV'), 'bottom');
      return false;
    }

    if (!!!mrnDoc) {
      ToastMsg(t('SelectMRNDocument'), 'bottom');
      return false;
    }

    // if (!!!mrnImage) {
    //   ToastMsg(t('PleaseUploadMRNDocument'), 'bottom');
    //   return false;
    // }

    if (selectedSector == '') {
      ToastMsg(t('SelectSector'), 'bottom');
      return false;
    }

    if (
      !uploadedFile &&
      props.userData?.doctorClinicProfileCompleted &&
      props.userData?.isContractSend == 1
    ) {
      ToastMsg(t('UploadSignedContract'), 'bottom');
      return false;
    }

    // if ((profile === 'Other' || profile === 'أخرى' || profile === 'Autre') && otherProfile == '') {
    //   ToastMsg(t('EnterProfileName'), 'bottom');
    //   return false;
    // }

    if (fullName == '' || !fullName) {
      ToastMsg(t('EnterAccountHolderName'), 'bottom');
      return false;
    }

    if (bankAccountNumber == '' || !bankAccountNumber) {
      ToastMsg(t('EnterBankAccountNumber'), 'bottom');
      return false;
    }

    if (paypalEmail == '' || !paypalEmail) {
      if (Number(props.paymentMethod) === 1) {
        ToastMsg(t('EnterPayPalEmail'), 'bottom');
      } else {
        ToastMsg(t('EnterStripeEmail'), 'bottom');
      }
      return false;
    }
    if (!validateEmail(paypalEmail)) {
      if (Number(props.paymentMethod) === 1) {
        ToastMsg(t('ValidPayPalEmail'), 'bottom');
      } else {
        ToastMsg(t('ValidStripeEmail'), 'bottom');
      }
      return false;
    }

    if (bankName == '' || !bankName) {
      ToastMsg(t('EnterBankName'), 'bottom');
      return false;
    }

    if (bankAccountType == '' || !bankAccountType) {
      ToastMsg(t('SelectYourBankAccountType'), 'bottom');
      return false;
    }

    if (
      (bankAccountType === 'Other' ||
        bankAccountType === 'أخرى' ||
        bankAccountType === 'Autre') &&
      bankAccountTypeOther == ''
    ) {
      ToastMsg(t('EnterBankAccountType'), 'bottom');
      return false;
    }

    if (address == '' || !address) {
      ToastMsg(t('EnterBankAddress'), 'bottom');
      return false;
    }

    if (branchName == '' || !branchName) {
      ToastMsg(t('EnterBranchName'), 'bottom');
      return false;
    }

    if (showBankCode && !bankCode) {
      ToastMsg(t('EnterBankCode'), 'bottom');
      return false;
    }

    if (showNationalId && !nationalId) {
      ToastMsg(t('EnterNationalIDNumber'), 'bottom');
      return false;
    }
    // if (showNationalId && !validateNationalIDOrIqama(nationalId)) {
    //   ToastMsg(t('InvalidNationalID'), 'bottom');
    //   return false;
    // }

    if (showIban && !iban) {
      ToastMsg(t('EnterIBAN'), 'bottom');
      return false;
    }

    // if (showIban && !IBAN.isValid(iban)) {
    //   ToastMsg(t('InvalidIBAN'), 'bottom');
    //   return false;
    // }

    if (showSirenNo && !sirenNo) {
      ToastMsg(t('EnterSirenNo'), 'bottom');
      return false;
    }

    // if (showSirenNo && !validateSiren(sirenNo)) {
    //   ToastMsg(t('InvalidSirenNo'), 'bottom');
    //   return false;
    // }
    handleActions();
  };

  const handleActions = async () => {
    setApiStatus({ user: null, bank: null, contract: null });
    // handleBankDetails();
    handleUserDetail();
  };

  useEffect(() => {
    const userOk = props.updateUseResponseCode === 200;
    const bankOk = props.BankResponseCode === 200;
    const contractRequired =
      props.userData?.doctorClinicProfileCompleted &&
      props.userData?.isContractSend == 1;
    if (userOk && bankOk) {
      if (contractRequired) {
        if (uploadedFile) {
          sendContractAction();
        }
        // If contract is required but file isn't uploaded yet,
        // do nothing here; the existing validations already ask for it
      } else {
        // No contract needed → we’re done
        setApiStatus({ user: 200, bank: 200, contract: 200 });
      }
    }
  }, [
    props.updateUseResponseCode,
    props.BankResponseCode,
    uploadedFile,
    props.userData?.doctorClinicProfileCompleted,
    props.userData?.isContractSend,
  ]);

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
      id: props.userId,
      firstName: firstName,
      lastName: lastName,
      dateOfBirth: dob,
      profile: selectedProfile,
      cv: cv,
      specialization: selectedSpeciality,
      country: country,
      city: props?.userData?.city,
      address: permanenetAddress,
      language: appLanguage?.toLowerCase(),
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
      clinicId: 0,
      clinicFees: '',
      mrnDoc: mrnDoc,
      // "mrnImage": mrnImage,
      mrnImage: '',
      appLanguage: appLanguage?.toLowerCase(),
      city: selectedCity,
    };
    // console.log(reqParams)
    await props.UpdateUserProfileAction(reqParams);
  };

  const handleBankDetails = async () => {
    const cleanedPhone = phone.replace(/^0+/, '');
    const bankId =
      props.userData?.bankDetailsResponse?.id !== null &&
        props.userData?.bankDetailsResponse?.id !== undefined &&
        props.userData?.bankDetailsResponse?.id !== 0
        ? props.userData.bankDetailsResponse.id
        : 0;

    const selectedBankTypeOther =
      (bankAccountType === 'Other' ||
        bankAccountType === 'أخرى' ||
        bankAccountType === 'Autre') &&
        bankAccountTypeOther
        ? bankAccountTypeOther
        : bankAccountType;

    let reqParam = {
      doctorName: fullName,
      accountNumber: bankAccountNumber,
      bankName: bankName,
      accountType: selectedBankTypeOther,
      nationalId: nationalId,
      bankAddress: address,
      email: paypalEmail,
      mobileNumber: cleanedPhone,
      countryName: country,
      branchName: branchName,
      bankCode: bankCode,
      doctorId: props.userId,
      iban: iban,
      swiftBicCode: swiftBicCode,
      sirenNo: sirenNo,
      id: bankId,
      appLanguage: appLanguage?.toLowerCase(),
    };
    // console.log(reqParam)
    await props.BankFormAction(reqParam);
  };

  const sendContractAction = async () => {
    const req = {
      doctorId: props.userId,
      contractURL: uploadedFile,
      type: 'DOCTOR',
    };
    // console.log(contractData)
    props.SendContract(req);
  };

  const handleSuccess = () => {
    setSuccessModalVisible(true);
    if (
      props.userData?.doctorClinicProfileCompleted &&
      props.userData?.isContractSend == 1
    ) {
      SetIsVerified();
    }

    const clinicCompleted =
      props?.userData?.doctorClinicProfileCompleted === true &&
      props.userData?.isContractSend == 1 &&
      props.GlobalSelectedClinicId == 0;
    const noLocation =
      !props?.userData?.locationResponseList ||
      props?.userData?.locationResponseList.length < 1;

    if (clinicCompleted && noLocation) {
      AutoAddNewExpertise();
      AutoAddNewLocation();
      ClearStatusLocation();
      props.ClearExpertieseReducerAction();
    }

    successModalTimer.current = setTimeout(() => {
      handleModalClose();
    }, 8000);
  };

  const ClearStatusLocation = async () => {
    await props.ClearLocationStatus();
  };

  const handleModalClose = () => {
    setSuccessModalVisible(false);
    clearTimeout(successModalTimer.current);

    props.navigation.reset({
      index: 1,
      routes: [{ name: 'DrawerNavigator' }],
    });

    if (!props.contractLoading && !props.loading && !props.Bankloading) {
      ClearAllStatus();
    }
  };

  const handleFailer = () => {
    if (
      props?.BankResponseCode != 200 &&
      props?.BankErrMsg &&
      props?.BankErrMsg != null &&
      !props.Bankloading
    ) {
      ToastMsg(props?.BankErrMsg, 'bottom');
    } else if (
      props?.updateUseResponseCode != 200 &&
      props?.errMsg &&
      props?.errMsg != null &&
      !props.loading
    ) {
      ToastMsg(props?.errMsg, 'bottom');
    } else if (
      props?.contractStatus != 200 &&
      props?.ContractErrMsg &&
      props?.ContractErrMsg != null &&
      !props.contractLoading
    ) {
      ToastMsg(props?.ContractErrMsg, 'bottom');
    }
    if (!props.contractLoading && !props.loading && !props.Bankloading) {
      ClearAllStatus();
    }
  };

  useEffect(() => {
    const { user, bank, contract } = apiStatus;
    const allLoaded =
      props.userData?.doctorClinicProfileCompleted &&
        props.userData?.isContractSend == 1
        ? [user, bank, contract].every(status => status !== null)
        : [user, bank].every(status => status !== null);
    const allSuccessful =
      props.userData?.doctorClinicProfileCompleted &&
        props.userData?.isContractSend == 1
        ? user === 200 && bank === 200 && contract === 200
        : user === 200 && bank === 200;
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
      bank: props.BankResponseCode,
      contract: props.contractStatus,
    });
  }, [
    props.updateUseResponseCode,
    props.BankResponseCode,
    props.contractStatus,
  ]);

  useEffect(() => {
    console.log('contract', props.contractStatus, props.ContractErrMsg);
  }, [props.contractStatus]);

  useEffect(() => {
    console.log('bank', props.BankResponseCode, props.BankErrMsg);
  }, [props.BankResponseCode]);

  useEffect(() => {
    console.log('update', props.updateUseResponseCode, props.errMsg);
    if (props.updateUseResponseCode === 200) {
      handleBankDetails();
    }
  }, [props.updateUseResponseCode]);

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

  // useEffect(() => {
  //   updateUserData()
  // }, [props.updateUseResponseCode])

  const handleNextPage = () => {
    if (selectedStep == t('Personnal')) {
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
      if (!phone) {
        ToastMsg(t('PleaseMobileNumber'), 'bottom');
        return false;
      }
      if (!dob) {
        ToastMsg(t('SelectDateOfBirth'), 'bottom');
        return false;
      }
      if (permanenetAddress == '' || !permanenetAddress) {
        ToastMsg(t('EnterAddress'), 'bottom');
        return false;
      }
      if (
        (locationName == '' || !locationName) &&
        !(props.userData?.locationResponseList?.length > 0) &&
        props.GlobalSelectedClinicId == 0
      ) {
        ToastMsg(t('EnterAddressLabel'), 'bottom');
        return false;
      }
      if (!selectedGender) {
        ToastMsg(t('PleaseSelectGender'), 'bottom');
        return false;
      }
      setSelectedStep(t('Professional'));
    } else if (selectedStep == t('Professional')) {
      if (profileImage == '' || !profileImage) {
        ToastMsg(t('UploadYourPicture'), 'bottom');
        return false;
      }
      if (
        !(props.userData?.locationResponseList?.length > 0) &&
        props.GlobalSelectedClinicId == 0 &&
        (fees == '' || !fees)
      ) {
        ToastMsg(t('EnterYourFees'), 'bottom');
        return false;
      }
      if (experience == '' || !experience) {
        ToastMsg(t('EnterExperience'), 'bottom');
        return false;
      }
      console.log("language array", language)
      if (!language || language.length === 0) {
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
      if (expertise1 == '' || !expertise1 || expertise2 == '' || !expertise2) {
        ToastMsg(t('EnterTwoExpertise'), 'bottom');
        return false;
      }

      if (!!!cv) {
        ToastMsg(t('PleaseUploadCV'), 'bottom');
        return false;
      }
      if (!!!mrnDoc) {
        ToastMsg(t('SelectMRNDocument'), 'bottom');
        return false;
      }
      // if (!!!mrnImage) {
      //   ToastMsg(t('PleaseUploadMRNDocument'), 'bottom');
      //   return false;
      // }
      if (selectedSector == '') {
        ToastMsg(t('SelectSector'), 'bottom');
        return false;
      }
      if (
        props.userData?.doctorClinicProfileCompleted &&
        props.userData?.isContractSend == 1
      ) {
        setSelectedStep(t('Contract'));
      } else {
        setSelectedStep(t('Bank'));
      }
    } else if (selectedStep == t('Contract')) {
      if (
        !uploadedFile &&
        props.userData?.doctorClinicProfileCompleted &&
        props.userData?.isContractSend == 1
      ) {
        ToastMsg(t('UploadSignedContract'), 'bottom');
        return false;
      }
      setSelectedStep(t('Bank'));
    }
  };

  // const AutoAddNewLocation = async () => {
  //   let reqParam = {
  //     id: 0,
  //     doctorId: props.userId,
  //     locationName: locationName,
  //     buildingName: '',
  //     address: permanenetAddress,
  //     fees: fees,
  //     appLanguage: appLanguage?.toLowerCase(),
  //   };
  //   await props.AddLocationAction(reqParam);
  // };

  const AutoAddNewLocation = async () => {
    const reqParam = {
      id: 0,
      doctorId: props.userId,
      locationName: locationName || 'Default Clinic',
      buildingName: '',
      address: permanenetAddress,
      fees: fees,
      appLanguage: appLanguage?.toLowerCase(),
      expertiseName: [
        { expertiseName: expertise1?.trim(), color: '#000000' },
        { expertiseName: expertise2?.trim(), color: '#000000' },
      ],
    };
    await props.AddLocationAction(reqParam);
  };

  // const AutoAddNewExpertise = async () => {
  //   const payload = {
  //     id: props?.userData?.id,
  //     doctorId: props?.userData?.id,
  //     languageType: appLanguage || 'en',
  //     expertiseName: [expertise1, expertise2],
  //   };
  //   props.AddExpertiseAction(payload);
  // };

  const AutoAddNewExpertise = async () => {
    const payload = {
      id: props?.userData?.id,
      doctorId: props?.userData?.id,
      languageType: appLanguage || 'en',
      expertiseName: [
        { expertiseName: expertise1?.trim(), color: Colors.blue }, // default blue
        { expertiseName: expertise2?.trim(), color: Colors.red2 },
      ],
    };
    props.AddExpertiseAction(payload);
  };

  const handleDateSelected = dob => {
    console.log('Selected DOB:', dob);
    setDob(dob);
  };

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ y: 0, animated: false });
    }
  }, [selectedStep]);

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
                onToggle={index => setSelectedStep(index)}
                steps={
                  props.userData?.doctorClinicProfileCompleted &&
                    props.userData?.isContractSend == 1
                    ? [t('Personnal'), t('Professional'), t('Contract'), t('Bank')]
                    : [t('Personnal'), t('Professional'), t('Bank')]
                }
                width="91%"
              />
              <KeyboardAwareWrapper scrollRef={scrollRef}>
                {selectedStep == t('Personnal') && (
                  <>
                    <CustomTextInput
                      heading={t('firstName')}
                      placeholder={t('EnterFirstName')}
                      value={firstName}
                      onChangeText={setFirstName}
                      type="text"
                      width="95%"
                      required={true}
                      scrollRef={scrollRef}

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
                      scrollRef={scrollRef}
                      marginVertical="0%"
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
                      scrollRef={scrollRef}
                      calledFrom='account'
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
                      scrollRef={scrollRef}
                      customStyles={{
                        marginVertical: '1%',
                      }}
                    />
                    <DateOfBirthPicker
                      value={dob}
                      onDateSelected={handleDateSelected}
                      required={true}
                      width="95%"
                      customStyles={{
                        marginVertical: '2%',
                        // backgroundColor:'red'
                      }}
                    />
                    <CustomTextInput
                      heading={t('Address')}
                      placeholder={t('EnterAddress')}
                      value={permanenetAddress}
                      onChangeText={setPermanentAddress}
                      width="95%"
                      autocapitalize="sentence"
                      required={true}
                      scrollRef={scrollRef}
                      containerstyle={{
                        marginVertical: '2%',
                      }}
                      icon={false}
                      calledFrom='account'
                    />
                    {!(props.userData?.locationResponseList?.length > 0) &&
                      props.GlobalSelectedClinicId == 0 && (
                        <CustomTextInput
                          heading={t('NameThisLocation')}
                          placeholder={t('DefaultLocationName')}
                          value={locationName}
                          onChangeText={setLocationName}
                          width="95%"
                          autocapitalize="sentence"
                          required={true}
                          scrollRef={scrollRef}
                          icon={false}
                          marginVertical="0%"
                          calledFrom='account'
                        />
                      )}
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
                              SignupStyles.selectGender,
                              selectedGender === option.label &&
                              SignupStyles.selectedGender,
                            ]}
                            onPress={() => setSelectedGender(option.label)}>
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
                  </>
                )}
                {selectedStep == t('Professional') && (
                  <>
                    <CustomDropdown
                      heading={t('SelectProfile')}
                      placeholder={t('Select')}
                      selectedValue={profile}
                      onValueChange={setProfile}
                      options={[...(profileArr || []), t('other')]}
                      width="95%"
                      type="profile"
                      containerstyle={{
                        marginTop: (wp * 2) / 100,
                      }}
                      required={true}
                      scrollRef={scrollRef}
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
                          scrollRef={scrollRef}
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
                          calledFrom='account'
                        />
                      )}
                    {!(props.userData?.locationResponseList?.length > 0) &&
                      props.GlobalSelectedClinicId == 0 && (
                        <CustomTextInput
                          heading={t('Fees')}
                          placeholder={t('EnterFees')}
                          value={fees}
                          // onChangeText={setFees}
                          onChangeText={text =>
                            setFees(text.replace(/[^0-9]/g, ''))
                          }
                          type="fees"
                          width="95%"
                          isEditable={false}
                          required={true}
                          scrollRef={scrollRef}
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
                      scrollRef={scrollRef}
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
                      type = 'languages'
                    />
                    <CustomTextInput
                      heading={t('ProfileDescription')}
                      placeholder={t('EnterDescription')}
                      value={description}
                      onChangeText={setDescription}
                      width="95%"
                      autocapitalize="sentence"
                      required={true}
                      scrollRef={scrollRef}
                      icon={false}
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
                          onPress={() => setSelectedSector(option.label)}>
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

                    <View style={AccountStyle.cardContainer}>
                      <Text style={AccountStyle.slotText}>
                        {t('EnterYourTwoExpertise')}
                      </Text>
                    </View>

                    <CustomTextInput
                      heading={t('Expertise1')}
                      placeholder={t('Enter')}
                      value={expertise1}
                      onChangeText={setExpetise1}
                      width="95%"
                      autocapitalize="sentence"
                      required={true}
                      scrollRef={scrollRef}
                      icon={false}
                      calledFrom='account'
                    />
                    <CustomTextInput
                      heading={t('Expertise2')}
                      placeholder={t('Enter')}
                      value={expertise2}
                      onChangeText={setExpetise2}
                      width="95%"
                      autocapitalize="sentence"
                      required={true}
                      scrollRef={scrollRef}
                      icon={false}
                      calledFrom='account'
                    />

                    {!props.userData?.doctorClinicProfileCompleted && (
                      <>
                        <UploadFileButton
                          heading={t('CVMustIncludePhoto')}
                          title={t('UploadCV')}
                          onPress={handleUploadCV}
                          width="95%"
                          fileurl={cv}
                          required={true}
                          onclear={() => {
                            setCv(null);
                          }}
                        />
                        <UploadFileButton
                          heading={t('MedicalLicenceDocument')}
                          title={t('UploadMedicalLicenceDocument')}
                          onPress={handleMRNUpload}
                          width="95%"
                          fileurl={mrnDoc}
                          required={true}
                          onclear={() => {
                            setMrnDoc(null);
                          }}
                        />
                        {/* <UploadFileButton
                          heading={t('uploadPicture')}
                          title={t('uploadPictureForMRN')}
                          onPress={() => handleUploadPicture(true)}
                          width='95%'
                          fileurl={mrnImage}
                          required={true}
                          onclear={() => {
                            setMrnImage(null)
                          }}
                        /> */}
                      </>
                    )}
                  </>
                )}

                {selectedStep == t('Contract') && (
                  <>
                    <DownloadButton
                      heading={t('SignDownloadContract')}
                      title={t('DownloadContract')}
                      onPress={() => downloadFile(FILE_BASE_URL + '' + pdfUrl)}
                      width="95%"
                      textStyle={BankFormStyles.textStyle}
                      disabled={downloadLoading || pdfUrl == null}
                    />
                    <UploadFileButton
                      heading={t('UploadSignedContract')}
                      title={t('UploadContract')}
                      onPress={() => {
                        handleFileUpload();
                      }}
                      width="95%"
                      fileurl={uploadedFile}
                      disabled={pdfUrl == null}
                      required={true}
                      onclear={() => {
                        setUploadedFile(null);
                      }}
                    />
                  </>
                )}

                {selectedStep == t('Bank') && (
                  <>
                    <CustomTextInput
                      heading={Number(props.paymentMethod) === 1 ? t('PayPalEmailAddress') : t('StripeEmailAddress')}
                      placeholder={Number(props.paymentMethod) === 1 ? t('EnterPayPalEmail') : t('EnterStripeEmail')}
                      value={paypalEmail}
                      onChangeText={setPaypalEmail}
                      type="email"
                      width="95%"
                      required={true}
                      paypaltext={Number(props.paymentMethod) === 1 ? t('NeedPayPalAccount') : t('NeedStripeAccount')}
                      isPaypal={Number(props.paymentMethod) === 1 ? true : false}
                      onPressCreateAccount={() => {
                        if (Number(props.paymentMethod) === 1) {
                          Linking.openURL(PAYPAL_URL)
                        } else {
                          Linking.openURL(STRIPE_URL)
                        }
                      }}
                      calledFrom='account'
                    />

                    <View style={[AccountStyle.saprator, { marginTop: props.paymentMethod === 1 ? 8 : 2 }]} />

                    <View style={AccountStyle.cardContainer}>
                      <Text style={AccountStyle.slotText}>
                        {t('BankInformation')}
                      </Text>
                    </View>

                    <CustomDropdown
                      heading={t('SelectBankCountry')}
                      placeholder={t('Select')}
                      selectedValue={country}
                      onValueChange={setCountry}
                      options={countryArr}
                      width="95%"
                      type="country"
                      required={true}
                      containerstyle={{ marginTop: '2%' }}
                    />
                    <CustomTextInput
                      heading={t('AccountHolderName')}
                      placeholder={t('EnterAccountHolderName')}
                      value={fullName}
                      onChangeText={setFullName}
                      type="text"
                      width="95%"
                      borderColor={Colors.borderColor2}
                      required={true}
                      scrollRef={scrollRef}
                      calledFrom='account'
                    />

                    <CustomTextInput
                      heading={t('AccountNumber')}
                      placeholder={t('EnterAccountNumber')}
                      value={bankAccountNumber}
                      onChangeText={setBankAccountNumber}
                      type="phone"
                      width="95%"
                      required={true}
                      scrollRef={scrollRef}
                      calledFrom='account'
                    />

                    <CustomTextInput
                      heading={t('BankName')}
                      placeholder={t('EnterBankName')}
                      value={bankName}
                      onChangeText={setBankName}
                      type="text"
                      width="95%"
                      required={true}
                      scrollRef={scrollRef}
                      calledFrom='account'
                    />
                    <CustomDropdown
                      heading={t('AccountType')}
                      placeholder={t('Select')}
                      selectedValue={bankAccountType}
                      onValueChange={setBankAccountType}
                      options={localizedAccountTypes}
                      width="95%"
                      type="profile"
                      containerstyle={{
                        marginTop: (wp * 2) / 100,
                      }}
                      required={true}
                      scrollRef={scrollRef}
                    />
                    {(bankAccountType === 'Other' ||
                      bankAccountType === 'أخرى' ||
                      bankAccountType === 'Autre') && (
                        <CustomTextInput
                          heading={t('YourAccountType')}
                          placeholder={t('EnterAccountType')}
                          value={bankAccountTypeOther}
                          onChangeText={setBankAccountTypeOther}
                          type="text"
                          width="95%"
                          required={true}
                          scrollRef={scrollRef}
                          calledFrom='account'
                        />
                      )}

                    <CustomTextInput
                      heading={t('BankAddress')}
                      placeholder={t('EnterBankAddress')}
                      value={address}
                      onChangeText={setAddress}
                      width="95%"
                      required={true}
                      scrollRef={scrollRef}
                      icon={false}
                      calledFrom='account'
                    />
                    <CustomTextInput
                      heading={t('BranchName')}
                      placeholder={t('EnterBranchName')}
                      value={branchName}
                      onChangeText={setBranchName}
                      type="text"
                      width="95%"
                      required={true}
                      scrollRef={scrollRef}
                      calledFrom='account'
                    />
                    <>
                      {showBankCode && (
                        <CustomTextInput
                          heading={t('BankCode')}
                          placeholder={t('EnterBankCode')}
                          value={bankCode}
                          onChangeText={setBankCode}
                          type="text"
                          width="95%"
                          required={true}
                          scrollRef={scrollRef}
                          calledFrom='account'
                        />
                      )}
                      {showNationalId && (
                        <CustomTextInput
                          heading={t('NationalID')}
                          placeholder={t('EnterNationalIDNumber')}
                          value={nationalId}
                          onChangeText={setNationalId}
                          type="phone"
                          width="95%"
                          required={true}
                          scrollRef={scrollRef}
                          calledFrom='account'
                        />
                      )}
                      {showIban && (
                        <CustomTextInput
                          heading={t('IBAN')}
                          placeholder={t('EnterIBAN')}
                          value={iban}
                          onChangeText={setIban}
                          type="text"
                          width="95%"
                          maxLength={34}
                          keyboardType="default"
                          autoCapitalize="characters"
                          autoCorrect={false}
                          required={true}
                          scrollRef={scrollRef}
                          calledFrom='account'
                        />
                      )}
                      {showSirenNo && (
                        <CustomTextInput
                          heading={t('SirenNo')}
                          placeholder={t('EnterSirenNo')}
                          value={sirenNo}
                          onChangeText={setSirenNo}
                          type="text"
                          width="95%"
                          keyboardType="number-pad"
                          maxLength={9}
                          autoCorrect={false}
                          autoCapitalize="none"
                          required={true}
                          scrollRef={scrollRef}
                          calledFrom='account'
                        />
                      )}
                    </>
                  </>
                )}
              </KeyboardAwareWrapper>

              <View style={AccountStyle.buttonContainer}>
                {selectedStep == t('Personnal') ||
                  selectedStep == t('Professional') ||
                  selectedStep == t('Contract') ? (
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
                  selectedStep === t('Bank') && (
                    <CustomButton
                      title={t('FinishSetup')}
                      onPress={handleFinishSetup}
                      backgroundColor={Colors.blue}
                      textColor={Colors.white}
                      textStyle={NexttextStyle}
                      width="90%"
                    />
                  )
                )}
              </View>
            </View>
            <View style={AccountStyle.header1}>
              <View style={{ position: 'relative' }}>
                <Image
                  source={
                    profileImage && profileImage != ''
                      ? {
                        uri: FILE_BASE_URL + profileImage,
                      }
                      : Images.Thumbnail
                  }
                  onLoadEnd={() => {
                    setImageInProgress(false);
                  }}
                  style={AccountStyle.profilePic}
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
                    setOpenModalForProfile(true);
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
        <Loader
          visible={
            isUploading ||
            loading ||
            props.loading ||
            props.Bankloading ||
            props.userProfileUpdateLoading ||
            props.contractLoading ||
            downloadLoading
          }
        />
        <SuccessModal
          heading={t('Success')}
          subHeading={Number(props.paymentMethod) === 2 ? t('StripeEmailVerification') : t('ProfileUpdatedSuccessfully')}
          isModalOpen={successModalVisible}
          onClose={handleModalClose}
        />
      </ImageBackground>
    </AppWrapper>
  );
};
const mapStateToProps = state => {
  return {
    loading: state.authReducer.loading,
    errMsg: state.authReducer.errMsg,
    GlobalSelectedClinicId: state.authReducer.selectedClinicId,

    responseCode: state.authReducer.responseCode,
    userData: state.authReducer.userData,
    isVerified: state.authReducer.isVerified,
    userId: state.authReducer.userId,
    authToken: state.authReducer.authToken,
    userName: state.authReducer.userName,
    userProfileUpdateLoading: state.authReducer.updateLoading,
    updateUseResponseCode: state.authReducer.updateUseResponseCode,

    Bankloading: state.bankReducer.loading,
    updateLoading: state.bankReducer.updateLoading,
    BankResponseCode: state.bankReducer.responseCode,
    BankErrMsg: state.bankReducer.errMsg,

    contractLoading: state.ContractReducer.loading,
    contractStatus: state.ContractReducer.responseCode,
    ContractErrMsg: state.ContractReducer.errMsg,

    LocationLoading: state.locationReducer.loading,
    addLocationResponseCode: state.locationReducer.addLocationResponseCode,
    addLocationData: state.locationReducer.addLocationData,

    profileImageUrl: state.authReducer.profileImageUrl,
    paymentMethod: state.authReducer.userData?.paymentMethod,

  };
};
const mapDispatchToProps = {
  BankFormAction,
  ClearBankStatus,
  SendContract,
  ClearContractStatus,
  UpdateUserProfileAction,
  ClearUpdateUerStatus,
  UpdateIsVerifiedAction,
  ImageAction,
  UpdateUserInfo,
  AddLocationAction,
  ClearLocationStatus,
  AddExpertiseAction,
  ClearExpertieseReducerAction,
};

export default connect(mapStateToProps, mapDispatchToProps)(AccountScreen);

const dummyImage = '/doctorandpatient/21366e84-ccbf-4aab-88b9-144eb6731bf2.png';
