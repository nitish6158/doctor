//import liraries
import React, { useRef, useCallback, useState, useEffect } from 'react';
import {
    View,
    Text,
    ImageBackground,
    TouchableOpacity,
    Image,
    FlatList,
    I18nManager,
    Modal,
    ActivityIndicator,
    Alert,
    StatusBar, Platform, SafeAreaView
} from 'react-native';
import AppWrapper from '../../../../../components/AppWrapper';
import { Images } from '../../../../../assets';
import { SubscriptionStyles } from './SubscriptionStyles';
import { AvailabilityModal, Loader, LowBalanceModal, PerchasePlanModal } from '../../../../../components/modal';
import { useTranslation } from '../../../../../components/customhooks';
import { connect } from 'react-redux';
import {
    ClearPaymentStatus,
    ClearStatusMatching,
    CreateOrderAction,
    getAllPlans,
    GetTransactionAction,
    PerchaseAction,
    CaptureOrderAction,
    UpdateUserInfo
} from '../../../../../Redux/actions';
import { WindowWidth as wp, Colors } from '../../../../../assets';
import { htmlparse } from '../../../../../utility/Validator';
import { getCurrencySymbol, htmlToPlainText } from '../../../../../utility/Helperfunction';
import { useFocusEffect } from '@react-navigation/native';
import WebView from 'react-native-webview';
import queryString from 'query-string';
import { ToastMsg } from '../../../../../components/Toast';
import { useIsFocused } from '@react-navigation/native';
import CurrentSubscription from './CurrentSubscription';
import { useStripe } from '@stripe/stripe-react-native';
import { BASE_URL } from '../../../../../Redux/config';
import { useLanguage } from '../../../../../context/LanguageContext';
const SubscriptionScreen = (props) => {
    const t = useTranslation();
    const { appLanguage } = useLanguage();

    const isFocused = useIsFocused();
    const hideCurrentSubscription = props?.route?.params?.hideCurrentSubscription;
    const [selectedPlan, setSelectedPlan] = useState(null)
    const [amount, setAmount] = useState(0);
    const [isAddBalanceModalVisible, setIsAddBalanceModalVisible] = useState(false)
    const [isPerchaseModalVisible, setIsPerchaseModalVisible] = useState(false)
    const [isPaymentSuccessModalVisible, setPaymentSuccessModalVisible] = useState(false)
    const [paypalUrl, setPaypalUrl] = useState(null);
    const [isCreatingOrder, setIsCreatingOrder] = useState(false);
    const webviewRef = useRef(null);

    const [stripeLoading, setStripeLoading] = useState(false);
    //
    const [showCurrentSubscription, setShowCurrentSubscription] = useState(!hideCurrentSubscription)
    const [showApplicationPlan, setShowApplicationPlan] = useState(true)
    const { initPaymentSheet, presentPaymentSheet } = useStripe();

    const fetchAllPlans = async () => {
        const req = {
            appLanguage: appLanguage?.toLowerCase(),
            "subscriptionType": "DOCTORAPPSUBSCRIPTION",
        }
        await props.getAllPlans(req)
    }
    const processForPayment = () => {
        if (selectedPlan?.price > props?.userData?.walletBalance) {
            const reqAmount = selectedPlan?.price - props?.userData?.walletBalance;
            setAmount(reqAmount)
            setIsAddBalanceModalVisible(true)
        } else {
            handleExecute(selectedPlan)
            setAmount(selectedPlan?.price)
        }
    }
    const handleAction = async () => {
        const reqParam = {
            "doctorId": props.userId,
            "walletAmountUsed": selectedPlan?.price,
            "payerEmail": props?.userData?.email,
            "subscriptionId": selectedPlan.id,
            "subscriptionDuration": selectedPlan.subscriptionDuration,
            "userType": "DOCTORAPPSUBSCRIPTION",
        }
        await props.PerchaseAction(reqParam)
    }
    const ClearStatus = async () => {
        await props.ClearStatusMatching();
        await props.ClearPaymentStatus();
    }
    const onPressPaypal = async () => {
        setIsAddBalanceModalVisible(false)
        if (isCreatingOrder || !amount || parseFloat(amount) <= 0) {
            setStripeLoading(false)
            return;
        }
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
            }

            await props.CreateOrderAction(req);
        } catch (error) {
            console.error('[SubscriptionScreen] CreateOrder failed:', error);
        } finally {
            setIsCreatingOrder(false);
        }
    };

    const Capture = async orderId => {
        if (!orderId) return;
        const reqParam = {
            id: props.userId,
            amount: amount,
            deductAmount: 0,
            orderId: orderId,
            payerEmail: props?.userData?.email,
            userType: "DOCTORAPPSUBSCRIPTION",
            paymentMethod: props.paymentMethod,
        };
        await props.CaptureOrderAction(reqParam);
    };

    const onPressPayment = async () => {
        setIsAddBalanceModalVisible(false);

        if (!amount || parseFloat(amount) <= 0) return;

        // 🔁 SWITCH HERE
        if (Number(props.paymentMethod) === 1) {
            // ✅ PayPal
            setStripeLoading(true)
            onPressPaypal();
        } else {
            // setIsStripeModalVisible(true);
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

                if (paymentResponse.error.code === 'Canceled') return;

                Alert.alert(
                    `Error code: ${paymentResponse.error.code}`,
                    paymentResponse.error.message
                );
                return;
            }

            console.log('step 5 started – payment success');

            // ✅ VERY IMPORTANT

            await updateUserData();
            await fetchTransactions();

            // Open plan confirmation
            handleExecute(selectedPlan);

        } catch (error) {
            console.error('[Stripe Checkout Error]', error);
            Alert.alert('Error', 'Stripe payment failed');
        } finally {
            setStripeLoading(false)
        }
    };



    const onUrlChange = async (webviewState) => {
        const url = webviewState?.url;

        if (!url || webviewState?.loading === true) return;

        if (url.includes('paypal-success') || url.includes('example.com/return')) {
            const urlValues = queryString.parseUrl(url);
            const { token, PayerID } = urlValues.query;

            if (token && PayerID) {
                setPaypalUrl(null);
                Capture(token)
            }

        }

        if (url.includes('paypal-cancel') || url.includes('example.com/cancel')) {
            setPaypalUrl(null);
            setStripeLoading(false)
        }
    };
    const updateUserData = useCallback(async () => {
        const req = {
            doctorId: props?.userId,
            doctorStaffId: props?.userData?.doctorStaff
                ? props?.userData?.adminResponsePayload?.id
                : 0,
            appLanguage: appLanguage?.toLowerCase()
        };
        await props.UpdateUserInfo(req);
    }, [props.userId, props.UpdateUserInfo]);
    const handleExecute = (plan) => {
        if (!isFocused) return;
        setIsPerchaseModalVisible(true)
    }
    const fetchTransactions = async (startDate, endDate) => {
        const reqParam = {
            "pageIndex": 0,
            "pageSize": 500,
            "searchText": "",
            "direction": "desc",
            "filterByFieldName": "id",
            "clinicId": 0,
            "doctorId": props.userId,
            "patientId": 0,
            "userType": showApplicationPlan ? [
                "DOCTORAPPSUBSCRIPTION",
            ] : [
                "DOCTORSUBSCRIPTION",
            ],
            "fromDate": "",
            "toDate": "",
            "appLanguage": appLanguage?.toLowerCase()
        }
        await props.GetTransactionAction(reqParam)
    }

    useEffect(() => {
        if (!isFocused) return;

        if (props.createOrderData?.approvalUrl) {
            setPaypalUrl(props.createOrderData.approvalUrl);
        } else if (props?.createOrderResponseCode && props?.createOrderResponseCode != 200) {
            setStripeLoading(false)
        }
    }, [props.createOrderData, isFocused]);


    useEffect(() => {
        if (props?.perchasePlanResponseCode && props.perchasePlanResponseCode === 200) {
            updateUserData();
            fetchTransactions()
            setIsPerchaseModalVisible(false);
            setAmount('');
            setPaymentSuccessModalVisible(true)
            setTimeout(() => {
                setPaymentSuccessModalVisible(false)
                setShowCurrentSubscription(true)
            }, 1500);
            ClearStatus()
        } else if (
            props?.perchasePlanResponseCode
            &&
            props.perchasePlanResponseCode !== 200
            &&
            props?.errMsg && props?.errMsg !== null
        ) {
            ToastMsg(props?.errMsg, 'bottom');
            setIsPerchaseModalVisible(false);
            ClearStatus()
        }

    }, [props.perchasePlanResponseCode])

    useEffect(() => {
        const checkForSuceesFromBackend = async () => {

            if (props?.captureOrderResponseCode && props.captureOrderResponseCode === 200) {
                await updateUserData();
                await fetchTransactions();
                setStripeLoading(false)
                handleExecute(selectedPlan);
            } else if (
                props?.captureOrderResponseCode
                &&
                props.captureOrderResponseCode !== 200
                &&
                props?.errMsg && props?.errMsg !== null
            ) {
                ToastMsg(props?.errMsg, 'bottom');
                ClearStatus()
                setStripeLoading(false)
            }
        }
        checkForSuceesFromBackend();

    }, [props.captureOrderResponseCode])

    useEffect(() => {
        fetchTransactions();
    }, [showApplicationPlan])

    useFocusEffect(
        useCallback(() => {
            const runOnFocus = async () => {
                await fetchAllPlans();
            };

            runOnFocus();

            return () => {
                props.ClearPaymentStatus();
            };
        }, [props?.userData?.isJobAdded,])
    );

    const renderPlans = ({ item }) => {
        return (
            <TouchableOpacity
                onPress={() => { setSelectedPlan(item) }}
                style={[SubscriptionStyles.subsCard, {
                    borderWidth: item?.id === selectedPlan?.id ? 1 : wp * 0.5 / 100,
                    borderColor: item?.id === selectedPlan?.id ? Colors.blue : Colors.light_blue2,
                }]}>
                <View style={SubscriptionStyles.firstPart}>
                    <Image
                        style={SubscriptionStyles.iconStyle}
                        source={
                            item?.id === selectedPlan?.id
                                ? Images.icon_checkbox_enable
                                : Images.icon_checkbox
                        }
                    />
                    <View style={SubscriptionStyles.detailCont}>
                        <Text style={SubscriptionStyles.planName}>{item?.subscriptionName}</Text>
                        <Text style={SubscriptionStyles.planDis}>{htmlToPlainText(item?.description)}</Text>
                    </View>
                </View>
                <Text
                    style={SubscriptionStyles.planPrice}
                    numberOfLines={3}
                >{getCurrencySymbol(item?.currency)}{item?.price}
                    <Text
                        style={SubscriptionStyles.planDur}
                    >/{item?.subscriptionDuration}
                    </Text>
                </Text>
            </TouchableOpacity>
        )
    }
    const renderFooter = () => (
        <TouchableOpacity
            onPress={processForPayment}
            style={SubscriptionStyles.button}
        >
            <Text style={SubscriptionStyles.buttonText}>{t('UnlockAccess')}</Text>
        </TouchableOpacity>
    );
    return (
        <AppWrapper>
            <ImageBackground
                source={Images.backgroundImage}
                style={SubscriptionStyles.background}
                resizeMode="cover">
                <View style={SubscriptionStyles.header}>
                    <View style={SubscriptionStyles.header5}>
                        <TouchableOpacity
                            style={SubscriptionStyles.backIconContainer}
                            onPress={() => {
                                props.navigation.goBack();
                            }}>
                            <Image
                                source={Images.back_Icon}
                                style={[
                                    SubscriptionStyles.backIcon,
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
                        <View style={SubscriptionStyles.centerContainer}>
                            <Text style={SubscriptionStyles.tabName}>{t('MySubscription')}</Text>
                        </View>
                    </View>
                </View>

                {showCurrentSubscription ?
                    <CurrentSubscription
                        trasactionData={props?.trasactionData}
                        // trasactionData={props?.planData?.subscriptionEntityResponseList}
                        showApplicationPlan={showApplicationPlan}
                        setShowApplicationPlan={setShowApplicationPlan}
                        // loading={props.trasactionDataLoading}
                    />
                    :
                    <View style={SubscriptionStyles.bottomView}>
                        <View style={SubscriptionStyles.floaterContainer}>
                            <View style={SubscriptionStyles.templateImg}>
                                <Image
                                    source={Images.subscription}
                                    style={SubscriptionStyles.template}
                                />
                            </View>
                            {props?.planData?.subscriptionEntityResponseList?.length > 0 ? (
                                <>
                                    <View style={SubscriptionStyles.cardContainer}>
                                        <Text style={SubscriptionStyles.slotText}>{t('SelectPlan')}</Text>
                                    </View>
                                    <FlatList
                                        data={props?.planData?.subscriptionEntityResponseList}
                                        renderItem={renderPlans}
                                        keyExtractor={item => item.id}
                                        contentContainerStyle={SubscriptionStyles.listContainer}
                                        showsVerticalScrollIndicator={false}
                                        ListFooterComponent={selectedPlan && renderFooter}
                                    />
                                </>
                            ) : (
                                <>
                                    {!props.loading && <View style={SubscriptionStyles.NoDataFoundContainer}>
                                        <Image
                                            source={Images.nodatafound}
                                            style={SubscriptionStyles.NoDataFound}
                                        />
                                    </View>
                                    }
                                </>
                            )}

                        </View>
                    </View>
                }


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
                        <TouchableOpacity onPress={() => setPaypalUrl(null)} style={{ margin: 24 }}>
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
                    editable={false}
                    heading={true}
                    walletBalance={props?.userData?.walletBalance}
                />
                <PerchasePlanModal
                    visible={isPerchaseModalVisible && props?.route?.name == 'SubscriptionScreen'}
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
                    type={"payment"}
                />

                {(props.loading || stripeLoading || props.trasactionDataLoading)  && (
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
        </AppWrapper>);
};

const mapStateToProps = state => ({

    userId: state.authReducer.userId,
    userData: state.authReducer.userData,
    responseCodePlan: state.matchingReducer.responseCodePlan,
    loading: state.matchingReducer.loading,
    planData: state.matchingReducer.planData,

    addPaymentResponseCode: state.paymentReducer.addPaymentResponseCode,
    perchasePlanResponseCode: state.paymentReducer.perchasePlanResponseCode,
    errMsg: state.paymentReducer.errMsg,
    PaymentLoading: state.paymentReducer.loading,
    addPaymentData: state.paymentReducer.addPaymentData,
    perchasePlanData: state.paymentReducer.perchasePlanData,
    createOrderData: state.paymentReducer.createOrderData,
    createOrderResponseCode: state.paymentReducer.createOrderResponseCode,
    captureOrderResponseCode: state.paymentReducer.captureOrderResponseCode,
    trasactionData: state.paymentReducer.trasactionData?.transactionMasterResponseList,
    trasactionDataLoading: state.paymentReducer.loading,

    paymentMethod: state.authReducer.userData?.paymentMethod,
    authToken: state.authReducer.authToken,
});

const mapDispatchToProps = {
    getAllPlans,
    PerchaseAction,
    ClearPaymentStatus,
    CreateOrderAction,
    UpdateUserInfo,
    ClearStatusMatching,
    GetTransactionAction,
    CaptureOrderAction,
};

export default connect(mapStateToProps, mapDispatchToProps)(SubscriptionScreen);
