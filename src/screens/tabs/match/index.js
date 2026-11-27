import React, { useEffect, useState, useCallback, useRef } from 'react';
import {
    View,
    Text,
    ImageBackground,
    FlatList,
    Image,
    TouchableOpacity,
    ScrollView,
    RefreshControl,
    ActivityIndicator,
    Modal,
    Alert,
    SafeAreaView, StatusBar, Platform
} from 'react-native';
import { I18nManager } from 'react-native';
import { MatchingStyles } from './MatchingStyles';
import { FloatingBackgroundCard, ListingCard } from '../../../components/card';
import {
    Images,
    opacityOfButton,
    WindowWidth as wp,
    Colors,
} from '../../../assets';
import { CustomButton, ToggleButton } from '../../../components/button';
import { useTranslation } from '../../../components/customhooks';
import {
    CustomDropdown,
    MultiSelectDropdown,
} from '../../../components/dropdown';
import {
    AddressInput,
    CustomDateInput,
    CustomTextInput,
} from '../../../components/input';
import { getRequest } from '../../../Redux/config';
import { useFocusEffect } from '@react-navigation/native';
import WebView from 'react-native-webview';
import queryString from 'query-string';
import { useIsFocused } from '@react-navigation/native';

import {
    addMatchingAction,
    ClearPaymentStatus,
    ClearStatusMatching,
    CreateOrderAction,
    getAllPlans,
    getMyJobData,
    getMyMatchingAction,
    PerchaseAction,
    UpdateIsJobAddedAction,
    UpdateUserInfo,
} from '../../../Redux/actions';
import { connect } from 'react-redux';
import { ToastMsg } from '../../../components/Toast';
import {
    AddBalanceModal,
    AvailabilityModal,
    CustomAlertModal,
    Loader,
    LowBalanceModal,
    MatchingDetailModal,
    PerchasePlanModal,
} from '../../../components/modal';
import {
    END_POINT,
    BASE_URL,
    API_METHODS,
    ApiHandler,
} from '../../../Redux/config';
import { Plans } from './Plans';
import AppWrapper from '../../../components/AppWrapper';
import KeyboardAwareWrapper from '../drawer/tabScreens/account/KeyboardAwareWrapper';
import { Languages } from '../../../utility/constant';
import moment from 'moment';
import { GetCitiesByCountry } from '../../../Redux/actions/auth/SignupActions';
import { Calendar } from 'react-native-calendars';
import {
    toArabicNumerals,
    updateMarkedDates,
} from '../agenda/components/calendarHelpers';
import { useStripe } from '@stripe/stripe-react-native';
import { useLanguage } from '../../../context/LanguageContext';
import Effects from './Effects';
import Onboarding from './Onboarding';
import Form from './Form';
import UnlockWall from './UnlockWall';
import MyData from './MyData';
import MatchItems from './MatchItems';
import Header from './Header';

const Match = props => {
    const today = new Date().toISOString().split('T')[0];
    const { appLanguage } = useLanguage();

    const isFocused = useIsFocused();
    const localizedJobTypes = Languages?.JobTypesArray?.map(
        item => item[appLanguage],
    );
    const localizedAvailableType = Languages?.DayTypesArray?.map(
        item => item[appLanguage],
    );
    const localizedContractTypes = Languages?.ContractTypesArray?.map(
        item => item[appLanguage],
    );

    const paymentDetails = props?.userData?.paymentDetails;
    const lang = appLanguage?.toLowerCase();
    const t = useTranslation();
    const [countryArr, setCountryArr] = useState(null);
    const [countryId, setCountryId] = useState('');
    const [specializationArr, setSpecializationArr] = useState(null);
    const [addMatchingInProgess, setIsAddMatchingprogress] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [modalText, setModalText] = useState('');
    const [isMakePaymentModalVisible, setIsMakePaymentModalVisible] =
        useState(false);
    const [isMatchingModalVisible, setIsMatchingModalVisible] = useState(false);
    const [specialization, setSpecialization] = useState(
        props?.userData?.specialization,
    );
    const [address, setAddress] = useState(props?.userData?.address);
    const [country, setCountry] = useState(props?.userData?.country);
    const [experience, setExperience] = useState(props?.userData?.experience);
    const [stripeLoading, setStripeLoading] = useState(false);

    const [cities, setCities] = useState(props?.getJobData?.city || []);
    const [startDate, setStartDate] = useState(
        props?.getJobData?.availabilityType === 'RANGE'
            ? props?.getJobData?.availabilityPeriod?.[0] || ''
            : '',
    );
    const [endDate, setEndDate] = useState(
        props?.getJobData?.availabilityType === 'RANGE'
            ? props?.getJobData?.availabilityPeriod?.[1] || ''
            : '',
    );
    const [jobType, setJobType] = useState(props?.getJobData?.lookingFor || '');
    const [availabilityTypeFullDay, setavailabilityTypeFullDay] = useState(
        props?.getJobData?.slotType || '',
    );
    const [contractType, setContractType] = useState(
        props?.getJobData?.contractType || '',
    );

    const [consultationType, setConsultationType] = useState('online');
    const [profileArr, setProfileArr] = useState(null);
    const [profile, setProfile] = useState(props?.userData?.profile);
    const [otherProfile, setOtherProfile] = useState('');
    const [mobileNumber, setMobileNumber] = useState('');
    const [email, setEmail] = useState('');
    const [refreshing, setRefreshing] = useState(false);
    const [isPlansShowing, setIsPlansShowing] = useState(false);
    const handleViewDetail = (mobile, email) => {
        setMobileNumber(mobile);
        setEmail(email);
        setIsMatchingModalVisible(true);
    };
    const [isAddBalanceModalVisible, setIsAddBalanceModalVisible] =
        useState(false);
    const [isPerchaseModalVisible, setIsPerchaseModalVisible] = useState(false);
    const [selectedPlan, setSelectedPlan] = useState(null);
    const [amount, setAmount] = useState(0);
    const [isLoading, setLoading] = useState(false);
    const [isPaymentSuccessModalVisible, setPaymentSuccessModalVisible] =
        useState(false);
    const [alertModalVisible, setAlertModalVisible] = useState(false);

    const [paypalUrl, setPaypalUrl] = useState(null);
    const [isCreatingOrder, setIsCreatingOrder] = useState(false);
    const webviewRef = useRef(null);
    const [slotType, setSlotType] = useState('');
    const [availabilityType, setAvailabilityType] = useState('');
    const [addByRange, setAddByRange] = useState(
        props?.getJobData?.availabilityType === 'RANGE' ? true : false,
    );

    const { initPaymentSheet, presentPaymentSheet } = useStripe();

    const [calendarKey, setCalendarKey] = useState(0);
    const [addAvailabilitySelectedDate, setAddAvailabilitySelectedDate] =
        useState(today);

    const [markedDates, setMarkedDates] = useState(
        props?.getJobData?.availabilityType === 'RANGE'
            ? {
                [today]: { selected: true, selectedColor: Colors.blue },
            }
            : updateMarkedDates(props?.getJobData?.availabilityPeriod),
    );

    const [isPrevMonthDisabled, setIsPrevMonthDisabled] = useState(false);
    const [isRepeat, setIsRepeat] = useState(1);

    const [selectedDates, setSelectedDates] = useState(
        props?.getJobData?.availabilityType === 'RANGE'
            ? props?.getJobData?.availabilityPeriod || []
            : [today],
    );


    const locale =
        appLanguage === 'AR'
            ? 'ar-EG'
            : appLanguage === 'FN'
                ? 'fr-FR'
                : 'en-US';

    const renderHeader = date => {
        const options = { month: 'long', year: 'numeric' };
        return (
            <Text style={MatchingStyles.monthName}>
                {new Date(date).toLocaleDateString(locale, options)}
            </Text>
        );
    };

    const renderArrow = direction => {
        const isRTL = appLanguage === 'AR';
        const symbol = direction === 'left' ? '<<' : '>>';
        const visual = isRTL ? (direction === 'left' ? '>>' : '<<') : symbol;
        const alignStyle = {
            transform: [{ scaleX: isRTL ? -1 : 1 }],
            fontSize: 20,
            paddingHorizontal: 10,
        };
        return <Text style={[MatchingStyles.arrow, alignStyle]}>{visual}</Text>;
    };

    const handleMonthChange = month => {
        const today = new Date();
        const selectedMonth = new Date(month.year, month.month - 1);

        const isBeforeCurrentMonth =
            selectedMonth.getFullYear() < today.getFullYear() ||
            (selectedMonth.getFullYear() === today.getFullYear() &&
                selectedMonth.getMonth() < today.getMonth());

        setIsPrevMonthDisabled(isBeforeCurrentMonth);
    };

    const handleAddAvailabilityDaySelect = day => {
        const dateStr = day.dateString;
        const today = new Date().toISOString().split('T')[0];

        if (dateStr < today) return;



        setSelectedDates(prev => {
            const prevArray = Array.isArray(prev) ? prev : [prev];
            const updated = prevArray.includes(dateStr)
                ? prevArray.filter(d => d !== dateStr)
                : [...prevArray, dateStr];

            setMarkedDates(updateMarkedDates(updated));
            return updated;
        });


    };

    useEffect(() => {
        // if (!isFocused) return;

        // if (props.createOrderData?.approvalUrl) {
        //   setPaypalUrl(props.createOrderData.approvalUrl);
        // }
    }, [props.createOrderData, isFocused]);



    const onUrlChange = async (webviewState) => {
        const url = webviewState?.url;

        if (!url || webviewState?.loading === true)
            return;

        if (url.includes('paypal-success') || url.includes('example.com/return')) {
            const urlValues = queryString.parseUrl(url);
            const { token, PayerID } = urlValues.query;

            if (token && PayerID) {
                setPaypalUrl(null);

                // Just refresh
                await updateUserData();

                handleExecute(selectedPlan);
            }

        }

        if (url.includes('paypal-cancel') || url.includes('example.com/cancel')) {
            setPaypalUrl(null);
        }
    };


    const renderItem = ({ item }) => (
        <ListingCard customStyles={MatchingStyles.listingCard}>
            <View style={MatchingStyles.detailContainer}>
                <View style={MatchingStyles.imageContainer}>
                    <Image
                        source={Images.icon_home_enable}
                        style={MatchingStyles.cardImage}
                    />
                </View>
                <View style={MatchingStyles.textContainer}>
                    <Text style={MatchingStyles.title}>
                        {item.title} / {item.specialty}
                    </Text>
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={MatchingStyles.subTitle}>{item.clinicName}</Text>
                        <Text style={MatchingStyles.subTitle}>
                            {' '}
                            | {item.experience} {t('Years')}
                        </Text>
                    </View>
                </View>
            </View>

            <View style={MatchingStyles.descriptionContainer}>
                <Text style={MatchingStyles.description}>{item.description}</Text>
            </View>

            <View style={MatchingStyles.addressContainer}>
                <Image source={Images.icon_map} style={MatchingStyles.mapStyle} />
                <Text style={MatchingStyles.locationStyle}>{item.location}</Text>
            </View>

            <TouchableOpacity
                style={MatchingStyles.buttonStyles}
                onPress={() => {
                    handleViewDetail(item?.mobileNo, item?.email);
                }}
                activeOpacity={opacityOfButton}>
                <Text style={MatchingStyles.buttonTextStyle}>{t('ViewDetail')}</Text>
            </TouchableOpacity>
        </ListingCard>
    );

    useEffect(() => {
        // if (addMatchingInProgess || isEditing) {
        //   fetchDoctorSpecialization();
        //   fetchDoctorCountry();
        //   fetchDoctorProfile();
        // }
    }, [addMatchingInProgess, isEditing]);

    const fetchCities = async () => {
        await props.GetCitiesByCountry({
            type: appLanguage?.toLowerCase(),
            countryId: countryId,
        });
    };

    useEffect(() => {
        // if (countryId) {
        //   fetchCities(countryId);
        // } else if (countryArr) {
        //   const selected = countryArr?.find(item => item.name === country);
        //   if (selected?.id) {
        //     setCountryId(selected?.id);
        //   }
        // }
    }, [countryId, countryArr]);

    const updateUserData = useCallback(async () => {
        const req = {
            doctorId: props?.userId,
            doctorStaffId: props?.userData?.doctorStaff
                ? props?.userData?.adminResponsePayload?.id
                : 0,
            appLanguage: appLanguage?.toLowerCase(),
        };
        await props.UpdateUserInfo(req);
    }, [props.userId, props.UpdateUserInfo]);

    useEffect(() => {
        // if (props.responseCode2 === 200) {
        //   if (props.isJobAdded !== 1) {
        //     updatejobStatus(1);
        //     updateUserData();
        //   }
        //   fetchJobData();
        //   setIsModalVisible(true);
        //   setTimeout(() => {
        //     setIsModalVisible(false);
        //     setIsAddMatchingprogress(false);
        //     setIsEditing(false);
        //   }, 1500);
        //   ClearStatus();
        // }
    }, [props.responseCode2]);

    const updatejobStatus = async data => {
        await props.UpdateIsJobAddedAction(data);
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
    const fetchDoctorProfile = async () => {
        try {
            const data = await getRequest(END_POINT.getDoctorProfile(lang));
            setProfileArr(data?.data);
        } catch (err) {
            console.warn('Error fetching Profile :', err);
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

    const handleAddmatching = async () => {
        if (startDate == '' && addByRange) {
            ToastMsg(t('PleaseSelectStartDate'), 'bottom');
            return false;
        }
        if (endDate == '' && addByRange) {
            ToastMsg(t('PleaseSelectEndDate'), 'bottom');
            return false;
        }
        if (country == '') {
            ToastMsg(t('PleaseSelectCountry'), 'bottom');
            return false;
        }
        if (address == '') {
            ToastMsg(t('PleaseSelectCountry'), 'bottom');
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

        if (experience == '') {
            ToastMsg(t('EnterWorkExperience'), 'bottom');
            return false;
        }

        if (cities?.length == 0) {
            ToastMsg(t('ChoosePreferredCities'), 'bottom');
            return false;
        }
        if (jobType == '') {
            ToastMsg(t('SelectJobType'), 'bottom');
            return false;
        }
        if (availabilityTypeFullDay == '') {
            ToastMsg(t('SelectAvailabilityType'), 'bottom');
            return false;
        }
        if (contractType == '') {
            ToastMsg(t('SelectContractType'), 'bottom');
            return false;
        }



        let editId = props?.getJobData?.id ? props?.getJobData?.id : 0;

        const selectedProfile =
            (profile === 'Other' || profile === 'أخرى' || profile === 'Autre') &&
                otherProfile
                ? otherProfile
                : profile;

        let tempArry = [];
        let tempType = addByRange ? 'RANGE' : 'DATES';
        if (addByRange) {
            tempArry.push(startDate);
            tempArry.push(endDate);
        } else {
            console.log('KALPANAAAAAAAAAAAAAAAAAA', markedDates);

            tempArry = normalizeMarkedDates(markedDates);
        }



        const reqParams = {
            id: editId,
            country: country,
            address: address,
            specialization: specialization,
            experience: experience,
            doctorId: props.userId,
            profile: selectedProfile,
            languageType: appLanguage?.toLowerCase(),
            contractType: contractType,
            lookingFor: jobType,
            city: cities,
            type: consultationType || 'online',
            availabilityPeriod: tempArry,
            slotType: availabilityTypeFullDay,
            availabilityType: tempType,
        };

        const req = {
            doctorId: props?.userId,
            doctorStaffId: props?.userData?.doctorStaff
                ? props?.userData?.adminResponsePayload?.id
                : 0,
            appLanguage: appLanguage?.toLowerCase(),
        };
        setModalText(editId ? t('MatchingUpdated') : t('MatchingAdded'));
        console.log(
            reqParams,
            'addMatchingggggggggggggggggggggggggggggggggggggggg',
        );

        await props.addMatchingAction(reqParams);
        await props.UpdateUserInfo(req);
    };


    const fetchJobData = async () => {
        const req = {
            id: props.userId,
            appLanguage: appLanguage?.toLowerCase(),
        };
        await props.getMyJobData(req);
    };
    const fetchAllPlans = async () => {
        const req = {
            appLanguage: appLanguage?.toLowerCase(),
            subscriptionType: 'CLINICSUBSCRIPTION',
        };
        await props.getAllPlans(req);
    };
    const normalizeMarkedDates = markedDates => {
        if (!markedDates) return [];

        if (Array.isArray(markedDates) && typeof markedDates[0] === 'string') {
            return markedDates.filter(date => /^\d{4}-\d{2}-\d{2}$/.test(date));
        }

        if (typeof markedDates === 'object') {
            return Object.keys(markedDates).filter(key =>
                /^\d{4}-\d{2}-\d{2}$/.test(key),
            );
        }

        return [];
    };

    const fetchMatchingList = async () => {
        const reqParam = {
            pageIndex: 0,
            pageSize: 500,
            searchText: '',
            direction: '',
            filterByFieldName: '',
            country:
                props?.getJobData?.country && props?.getJobData?.country != ''
                    ? props?.getJobData?.country
                    : country,
            address:
                props?.getJobData?.address && props?.getJobData?.address != ''
                    ? props?.getJobData?.address
                    : address,
            profile:
                props?.getJobData?.profile && props?.getJobData?.profile != ''
                    ? props?.getJobData?.profile
                    : profile,
            specialization:
                props?.getJobData?.specialization &&
                    props?.getJobData?.specialization != ''
                    ? props?.getJobData?.specialization
                    : specialization,
            experience:
                props?.getJobData?.experience && props?.getJobData?.experience != ''
                    ? props?.getJobData?.experience
                    : experience,
            type: props?.getJobData?.type ? props?.getJobData?.type : '',
            languageType: appLanguage?.toLowerCase(),
            doctorId: props.userId,
            city:
                props?.getJobData?.city && props?.getJobData?.city != ''
                    ? props?.getJobData?.city
                    : cities,
            contractType:
                props?.getJobData?.contractType && props?.getJobData?.contractType != ''
                    ? props?.getJobData?.contractType
                    : contractType,
            lookingFor:
                props?.getJobData?.lookingFor && props?.getJobData?.lookingFor != ''
                    ? props?.getJobData?.lookingFor
                    : jobType,
            availableFromDate:
                props?.getJobData?.availableFromDate &&
                    props?.getJobData?.availableFromDate != ''
                    ? props?.getJobData?.availableFromDate
                    : startDate,
            availableToDate:
                props?.getJobData?.availableToDate &&
                    props?.getJobData?.availableToDate != ''
                    ? props?.getJobData?.availableToDate
                    : endDate,

            availabilityPeriod: props?.getJobData?.availabilityPeriod || [],
            slotType: props?.getJobData?.slotType || slotType,
            availabilityType: props?.getJobData?.availabilityType || availabilityType,
        };

        console.log(reqParam, 'getMyMatchingggggggggggggggggggggggggggggggggg');
        await props.getMyMatchingAction(reqParam);
    };
    const ClearStatus = async () => {
        await props.ClearStatusMatching();
        await props.ClearPaymentStatus();
    };
    const handleEdit = () => {
        console.log(
            'yajmaannnnnnnnnnnnnnnnnnnnnnnnnnnnn',
            props?.getJobData?.availabilityType,
        );
        setStartDate(
            props?.getJobData?.availabilityType === 'RANGE'
                ? props?.getJobData?.availabilityPeriod?.[0] || ''
                : '',
        );
        setEndDate(
            props?.getJobData?.availabilityType === 'RANGE'
                ? props?.getJobData?.availabilityPeriod?.[1] || ''
                : '',
        );
        setMarkedDates(
            props?.getJobData?.availabilityType === 'RANGE'
                ? {
                    [today]: { selected: true, selectedColor: Colors.blue },
                }
                : updateMarkedDates(props?.getJobData?.availabilityPeriod),
        );
        setCalendarKey(prev => prev + 1);

        setAddByRange(
            props?.getJobData?.availabilityType === 'RANGE' ? true : false,
        );

        setSpecialization(
            props?.getJobData?.specialization
                ? props?.getJobData?.specialization
                : props?.userData?.specialization,
        );
        setAddress(
            props?.getJobData?.address
                ? props?.getJobData?.address
                : props?.userData?.address,
        );
        setCities(
            props?.getJobData?.city ? props?.getJobData?.city : props?.userData?.city,
        );

        setProfile(
            props?.getJobData?.profile
                ? props?.getJobData?.profile
                : props?.userData?.profile,
        );
        setCountry(
            props?.getJobData?.country
                ? props?.getJobData?.country
                : props?.userData?.country,
        );
        setExperience(
            props?.getJobData?.experience
                ? props?.getJobData?.experience
                : props?.userData?.experience,
        );

        setJobType(props?.getJobData?.lookingFor || '');
        setavailabilityTypeFullDay(props?.getJobData?.slotType || '');
        setContractType(props?.getJobData?.contractType || '');
        setAvailabilityType(props?.getJobData?.availabilityType || '');

    };
    const showPlans = () => {
        setIsPlansShowing(true);
    };


    const onPressPayment = async () => {
        setIsAddBalanceModalVisible(false);

        if (!amount || parseFloat(amount) <= 0) return;

        if (Number(props.paymentMethod) === 1) {
            // ✅ PayPal
            onPressPaypal();
        } else {
            setStripeLoading(true)
            onCheckout();
        }
    };

    const onCheckout = async () => {
        try {
            console.log('step 1 started');

            const res = await fetch(`${BASE_URL}/doctor/create-intent`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${props.authToken}`,
                },
                body: JSON.stringify({
                    amount: Number(amount) * 100,
                    currency: 'usd',
                    id: props?.userId,
                    userType: "DOCTOR",
                    deductAmount: 0,
                    orderId: "",
                    payerEmail: props?.userData?.email,
                    paymentMethod: props?.paymentMethod,
                }),
            });

            if (!res.ok) {
                setStripeLoading(false)
                console.error('Stripe intent API failed', res.status);
                Alert.alert('Payment failed', 'Unable to start payment');
                return;
            }

            const data = await res.json();
            console.log('step 2 started', data);

            if (!data?.clientSecret || !data?.paymentIntentId) {
                setStripeLoading(false)
                Alert.alert('Error', 'Invalid payment intent response');
                return;
            }


            console.log('step 3 started');

            const initResponse = await initPaymentSheet({
                merchantDisplayName: 'DOCTOR APP',
                paymentIntentClientSecret: data.clientSecret,
                returnURL: 'doctor://stripe-redirect',
                defaultBillingDetails: {
                    email: props.userData?.email,
                },
            });

            if (initResponse.error) {
                setStripeLoading(false)
                Alert.alert('Stripe init failed', initResponse.error.message);
                return;
            }

            console.log('step 4 started');

            const paymentResponse = await presentPaymentSheet();

            if (paymentResponse.error) {
                setStripeLoading(false)
                if (paymentResponse.error.code === 'Canceled') {
                    return;
                }

                Alert.alert(
                    `Error code: ${paymentResponse.error.code}`,
                    paymentResponse.error.message
                );
                return;
            }

            console.log('step 5 started – payment success');


            await updateUserData();
            handleExecute(selectedPlan);
        } catch (error) {
            console.error('[Stripe Checkout Error]', error);
            Alert.alert('Error', 'Stripe payment failed');
        } finally {
            setStripeLoading(false)
        }
    };

    const onPressPaypal = async () => {
        setIsAddBalanceModalVisible(false);
        if (isCreatingOrder || !amount || parseFloat(amount) <= 0) return;
        setIsCreatingOrder(true);
        await props.ClearPaymentStatus();
        try {
            const req = {

                "id": props?.userId,
                "amount": amount,
                "userType": "DOCTOR",
                "deductAmount": 0,
                "orderId": "",
                "payerEmail": props?.userData?.email,
                "paymentMethod": props?.paymentMethod,
                "currency": "usd"

            };
            await props.CreateOrderAction(req);
        } catch (error) {
            console.error('[MatchingScreen] CreateOrder failed:', error);
        } finally {
            setIsCreatingOrder(false);
        }
    };

    useFocusEffect(
        useCallback(() => {
            const runOnFocus = async () => {
                setIsAddMatchingprogress(false);
                setIsEditing(false);
                setIsMatchingModalVisible(false);
                setIsMakePaymentModalVisible(false);
                setIsModalVisible(false);
                setIsPlansShowing(false);

                await fetchMatchingList();

                await fetchJobData();
                await fetchDoctorSpecialization();
                await fetchDoctorCountry();
                await fetchDoctorProfile();

                if (props?.userData?.isJobAdded === 1) {
                    await fetchAllPlans();
                }
            };

            runOnFocus();

            return () => {
                props.ClearPaymentStatus();
            };
        }, [props?.userData?.isJobAdded]),
    );

    const onRefresh = async () => {
        setRefreshing(true);
        await fetchMatchingList();
        setRefreshing(false);
    };

    useEffect(() => {
        // if (props?.isJobAdded === 1 && paymentDetails === 1) {
        //   setIsMakePaymentModalVisible(true);
        // }
    }, [props?.isJobAdded, paymentDetails]);

    const handleExecute = plan => {
        if (!isFocused) return;

        setIsPerchaseModalVisible(true);
    };

    const handlePurchase = plan => {
        setSelectedPlan(plan);
        if (plan?.price > props?.userData?.walletBalance) {
            const reqAmount = plan?.price - props?.userData?.walletBalance;
            setAmount(reqAmount);
            setIsAddBalanceModalVisible(true);
        } else {
            handleExecute(plan);
            setAmount(plan?.price);
        }
    };

    const handleAction = async () => {
        const reqParam = {
            doctorId: props.userId,
            walletAmountUsed: selectedPlan?.price,
            payerEmail: props?.userData?.email,
            subscriptionId: selectedPlan.id,
            subscriptionDuration: selectedPlan.subscriptionDuration,
            userType: 'DOCTORSUBSCRIPTION',
        };
        // console.log("buy", reqParam)
        await props.PerchaseAction(reqParam);
    };

    useEffect(() => {
        // if (
        //   props?.perchasePlanResponseCode &&
        //   props.perchasePlanResponseCode === 200
        // ) {
        //   setIsPerchaseModalVisible(false);
        //   setAmount('');
        //   setPaymentSuccessModalVisible(true);
        //   setTimeout(() => {
        //     setPaymentSuccessModalVisible(false);
        //   }, 1500);
        //   updateUserData();
        // } else if (
        //   props?.perchasePlanResponseCode &&
        //   props.perchasePlanResponseCode !== 200 &&
        //   props?.errMsg2 &&
        //   props?.errMsg2 !== null
        // ) {
        //   ToastMsg(props?.errMsg2, 'bottom');
        //   setIsPerchaseModalVisible(false);
        // }
        // ClearStatus();
    }, [props.perchasePlanResponseCode]);

    useEffect(() => {
        // if (props.responseCode3 && props.responseCode3 === 200) {
        //   handleEdit();
        // }
    }, [props.responseCode3]);


    return (
        <AppWrapper>
            <ImageBackground
                source={Images.backgroundImage}
                style={MatchingStyles.background}
                resizeMode="cover">
                {/* 🔁 SIDE EFFECTS */}
                {false &&
                    <Effects
                        userId={props.userId}
                        appLanguage={props.appLanguage}
                        isJobAdded={props.isJobAdded}
                        userData={props.userData}
                        getMyJobData={props.getMyJobData}
                        getMyMatchingAction={props.getMyMatchingAction}
                        getAllPlans={props.getAllPlans}
                        ClearPaymentStatus={props.ClearPaymentStatus}
                        ClearStatusMatching={props.ClearStatusMatching}
                    />
                }
                <Header props={props} />

                {/* {!addMatchingInProgess &&
                    <Onboarding
                        props={props}
                        setIsAddMatchingprogress={setIsAddMatchingprogress}
                        setAlertModalVisible={setAlertModalVisible}
                        setIsEditing={setIsEditing}
                    />
                } */}

                {true &&
                    <Form
                        mode={'ADD'}
                        getJobData={props.getJobData}
                        userId={props.userId}
                        appLanguage={props.appLanguage}
                        addMatchingAction={props.addMatchingAction}
                        UpdateIsJobAddedAction={props.UpdateIsJobAddedAction}
                        getCitiesByCountryData={props.getCitiesByCountryData}
                        onCancel={() => setMode('VIEW')}
                    />
                }



                {false &&
                    <UnlockWall
                        totalMatches={
                            props.getMyMatchingData?.jobPostingResponseList
                                ?.length || 0
                        }
                        onEditProfile={() => setMode('EDIT')}
                        onViewPlans={() => setMode('PLANS')}
                    />
                }



                {false &&
                    <Plans
                        t={t}
                        plans={props.planData}
                        loading={props.loading}
                        onBackPress={() => setMode('VIEW')}
                        onPurchase={handlePurchase}
                    />

                }

                {false &&
                    <>
                        <MyData
                            getJobData={props.getJobData}
                            onEditProfile={() => setMode('EDIT')}
                        />

                        <MatchItems
                            data={
                                props.getMyMatchingData
                                    ?.jobPostingResponseList || []
                            }
                            loading={props.totalMatchingloading}
                        />
                    </>
                }

                <LowBalanceModal
                    visible={isAddBalanceModalVisible}
                    amount={amount}
                    setAmount={setAmount}
                    onClose={() => {
                        console.log('[PaymentScreen] AddBalanceModal closed by user');
                        setIsAddBalanceModalVisible(false);
                        setAmount('');
                    }}
                    onPressPaypal={onPressPayment}
                    isLoading={isLoading}
                    editable={false}
                    heading={true}
                    walletBalance={props?.userData?.walletBalance}
                />
                <PerchasePlanModal
                    visible={
                        isPerchaseModalVisible && props?.route?.name == 'MatchingScreen'
                    }
                    // visible={false}
                    plan={selectedPlan}
                    onClose={() => {
                        setIsPerchaseModalVisible(false);
                        setAmount('');
                    }}
                    onPressConform={handleAction}
                    isLoading={props?.PaymentLoading}
                />

                <AvailabilityModal
                    heading={t('PaymentSuccess')}
                    isModalOpen={isPaymentSuccessModalVisible}
                    onClose={() => setIsPerchaseModalVisible(false)}
                    type={'payment'}
                />

                <CustomAlertModal
                    visible={alertModalVisible}
                    onClose={() => setAlertModalVisible(false)}
                    heading={t('AccessDenied')}
                    subheading={t('NoPermissionForThisAction')}
                />

                <Modal
                    visible={!!paypalUrl}
                    onRequestClose={() => setPaypalUrl(null)}
                    animationType="slide"
                    presentationStyle="fullScreen"
                >
                    <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }}>
                        <StatusBar
                            barStyle="dark-content"
                            backgroundColor="#fff"
                        />

                        <TouchableOpacity
                            onPress={() => setPaypalUrl(null)}
                            style={{ margin: 24 }}>
                            <Text>{t('Close')}</Text>
                        </TouchableOpacity>
                        <WebView
                            ref={webviewRef}
                            source={{ uri: paypalUrl }}
                            onNavigationStateChange={onUrlChange}
                            style={{ flex: 1 }}

                        />
                    </SafeAreaView>
                </Modal>
            </ImageBackground>
        </AppWrapper>
    );
};

const mapStateToProps = state => {
    return {
        userId: state.authReducer.userId,
        userData: state.authReducer.userData,
        loading: state.matchingReducer.loading,
        isJobAdded: state.authReducer.isJobAdded,
        addMatchingData: state.matchingReducer.addMatchingData,
        getJobData: state.matchingReducer.getJobData,
        getMyMatchingData: state.matchingReducer.myMatchingData,
        responseCode3: state.matchingReducer.responseCode3,
        responseCode2: state.matchingReducer.responseCode2,
        responseCode: state.matchingReducer.responseCode,
        planData: state.matchingReducer.planData?.subscriptionEntityResponseList,
        errMsg: state.matchingReducer.errMsg,
        errMsg2: state.paymentReducer.errMsg,
        addPaymentResponseCode: state.paymentReducer.addPaymentResponseCode,
        perchasePlanResponseCode: state.paymentReducer.perchasePlanResponseCode,
        PaymentLoading: state.paymentReducer.loading,
        addPaymentData: state.paymentReducer.addPaymentData,
        perchasePlanData: state.paymentReducer.perchasePlanData,
        createOrderData: state.paymentReducer.createOrderData,
        totalMatchingloading: state.matchingReducer.totalMatchingloading,
        getCitiesByCountryData: state.authReducer.getCitiesByCountryData,
        permissions: state.authReducer.permissions,

        paymentMethod: state.authReducer.userData?.paymentMethod,
        authToken: state.authReducer.authToken,
    };
};

const mapDispatchToProps = {
    addMatchingAction,
    getMyJobData,
    getMyMatchingAction,
    ClearStatusMatching,
    UpdateIsJobAddedAction,
    UpdateUserInfo,
    getAllPlans,
    PerchaseAction,
    ClearPaymentStatus,
    CreateOrderAction,
    GetCitiesByCountry,
};
export default connect(mapStateToProps, mapDispatchToProps)(Match);
