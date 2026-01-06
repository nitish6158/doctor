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
    Alert
} from 'react-native';
import AppWrapper from '../../../../../components/AppWrapper';
import { Images } from '../../../../../assets';
import { SubscriptionStyles } from './SubscriptionStyles';
import { AvailabilityModal, Loader, LowBalanceModal, PerchasePlanModal } from '../../../../../components/modal';
import { useTranslation } from '../../../../../components/customhooks';
import { connect } from 'react-redux';
import {
    CaptureOrderAction,
    ClearPaymentStatus,
    ClearStatusMatching,
    CreateOrderAction,
    getAllPlans,
    GetTransactionAction,
    PerchaseAction,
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
const SubscriptionScreen = (props) => {
    const t = useTranslation();
    const isFocused = useIsFocused();
    const hideCurrentSubscription = props?.route?.params?.hideCurrentSubscription;
    const [selectedPlan, setSelectedPlan] = useState(null)
    const [amount, setAmount] = useState(0);
    const [isAddBalanceModalVisible, setIsAddBalanceModalVisible] = useState(false)
    const [isPerchaseModalVisible, setIsPerchaseModalVisible] = useState(false)
    const [isPaymentSuccessModalVisible, setPaymentSuccessModalVisible] = useState(false)
    const [paypalUrl, setPaypalUrl] = useState(null);
    const [isCreatingOrder, setIsCreatingOrder] = useState(false);
    const captureOnceRef = useRef(false);
    const webviewRef = useRef(null);
    const stripeCaptureOnceRef = useRef(false);

    const [stripeLoading, setStripeLoading] = useState(false);
    //
    const [showCurrentSubscription, setShowCurrentSubscription] = useState(!hideCurrentSubscription)
    const [showApplicationPlan, setShowApplicationPlan] = useState(true)
    const { initPaymentSheet, presentPaymentSheet } = useStripe();

    const fetchAllPlans = async () => {
        const req = {
            appLanguage: props.appLanguage?.toLowerCase(),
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
        if (isCreatingOrder || !amount || parseFloat(amount) <= 0) return;
        setIsCreatingOrder(true);
        captureOnceRef.current = false;
        await props.ClearPaymentStatus();
        try {
            const req = { amount: amount, currency: "USD" };
            await props.CreateOrderAction(req);
        } catch (error) {
            console.error('[SubscriptionScreen] CreateOrder failed:', error);
        } finally {
            setIsCreatingOrder(false);
        }
    };

    const onPressPayment = async () => {
        setIsAddBalanceModalVisible(false);

        if (!amount || parseFloat(amount) <= 0) return;

        // 🔁 SWITCH HERE
        if (Number(props.paymentMethod) === 1) {
            // ✅ PayPal
            onPressPaypal();
        } else {
            // setIsStripeModalVisible(true);
            onCheckout();
        }
    };

    const onCheckout = async () => {
        try {
            console.log('step 1 started');

            setStripeLoading(true)


            const res = await fetch(`${BASE_URL}/doctor/create-intent`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${props.authToken}`,
                },
                body: JSON.stringify({
                    amount: Number(amount) * 100,
                    currency: 'usd',
                }),
            });

            setStripeLoading(false)

            if (!res.ok) {
                console.error('Stripe intent API failed', res.status);
                Alert.alert('Payment failed', 'Unable to start payment');
                return;
            }

            const data = await res.json();
            console.log('step 2 started', data);

            if (!data?.clientSecret || !data?.paymentIntentId) {
                Alert.alert('Error', 'Invalid payment intent response');
                return;
            }


            console.log('step 3 started');

            const initResponse = await initPaymentSheet({
                merchantDisplayName: 'DOCTOR APP',
                paymentIntentClientSecret: data.clientSecret,
            });

            if (initResponse.error) {
                Alert.alert('Stripe init failed', initResponse.error.message);
                return;
            }

            console.log('step 4 started');

            const paymentResponse = await presentPaymentSheet();

            if (paymentResponse.error) {
                if (paymentResponse.error.code === 'Canceled') {
                    stripeCaptureOnceRef.current = false;
                    return;
                }

                Alert.alert(
                    `Error code: ${paymentResponse.error.code}`,
                    paymentResponse.error.message
                );
                return;
            }

            console.log('step 5 started – payment success');

            // ✅ VERY IMPORTANT
            await onStripeSuccess(data.paymentIntentId);

        } catch (error) {
            console.error('[Stripe Checkout Error]', error);
            Alert.alert('Error', 'Stripe payment failed');
        } finally {
            setStripeLoading(false)
        }
    };
    const onStripeSuccess = async (paymentIntentId) => {
        if (!paymentIntentId || stripeCaptureOnceRef.current) return;

        stripeCaptureOnceRef.current = true;
        const req = {
            id: props.userId,
            amount: amount,
            deductAmount: 0,
            orderId: paymentIntentId,
            payerEmail: props?.userData?.email,
            paymentMethod: 'stripe',
        };

        await props.CaptureOrderAction(req);
    };


    const paymentSuccess = async (orderId) => {
        if (!orderId || captureOnceRef.current) return;

        captureOnceRef.current = true;

        const req = {
            id: props.userId,
            amount: amount,
            deductAmount: 0,
            orderId: orderId,
            payerEmail: props?.userData?.email,
        };

        try {
            await props.CaptureOrderAction(req);
        } catch (err) {
            console.error('[SubscriptionScreen] CaptureOrder failed:', err);
        }
    };
    const onUrlChange = (webviewState) => {
        const url = webviewState?.url;

        if (!url || webviewState?.loading === true || captureOnceRef.current) return;

        if (url.includes('paypal-success') || url.includes('example.com/return')) {
            const urlValues = queryString.parseUrl(url);
            const { token, PayerID } = urlValues.query;

            if (token && PayerID) {
                paymentSuccess(token);
            }
        }

        if (url.includes('paypal-cancel') || url.includes('example.com/cancel')) {
            setPaypalUrl(null);
        }
    };
    const updateUserData = useCallback(async () => {
        const req = {
            doctorId: props?.userId,
            doctorStaffId: props?.userData?.doctorStaff
                ? props?.userData?.adminResponsePayload?.id
                : 0,
            appLanguage: props.appLanguage?.toLowerCase()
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
            "appLanguage": props.appLanguage?.toLowerCase()
        }
        await props.GetTransactionAction(reqParam)
    }
    useEffect(() => {
        if (!isFocused) return;

        if (props.createOrderData?.approvalUrl) {
            setPaypalUrl(props.createOrderData.approvalUrl);
        }
    }, [props.createOrderData, isFocused]);
    useEffect(() => {
        if (isFocused && props.captureOrderResponseCode === 200) {
            setIsAddBalanceModalVisible(false);
            setPaypalUrl(null);
            handleExecute(selectedPlan); // Open plan confirmation modal
            updateUserData();
        }
    }, [props.captureOrderResponseCode, isFocused]);
    useEffect(() => {
        if (
            props.captureOrderResponseCode &&
            props.captureOrderResponseCode !== 200 &&
            props.errMsg
        ) {
            stripeCaptureOnceRef.current = false;
            ToastMsg(props.errMsg || 'Payment capture failed', 'bottom');
            setPaypalUrl(null);
        }
    }, [props.captureOrderResponseCode]);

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
        } else if (
            props?.perchasePlanResponseCode
            &&
            props.perchasePlanResponseCode !== 200
            &&
            props?.errMsg && props?.errMsg !== null
        ) {
            ToastMsg(props?.errMsg, 'bottom')
        }
        ClearStatus()
    }, [props.perchasePlanResponseCode])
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
                        loading={props.trasactionDataLoading}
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
                            {
                                (props?.loading || stripeLoading) &&
                                <Loader visible={props.loading || stripeLoading} />
                            }
                        </View>
                    </View>
                }


                <Modal visible={!!paypalUrl} onRequestClose={() => setPaypalUrl(null)}>
                    <TouchableOpacity onPress={() => setPaypalUrl(null)} style={{ margin: 24 }}>
                        <Text>{t('Close')}</Text>
                    </TouchableOpacity>
                    <WebView
                        ref={webviewRef}
                        source={{ uri: paypalUrl }}
                        onNavigationStateChange={onUrlChange}
                    />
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

            </ImageBackground>
        </AppWrapper>);
};

const mapStateToProps = state => ({

    userId: state.authReducer.userId,
    userData: state.authReducer.userData,
    responseCodePlan: state.matchingReducer.responseCodePlan,
    loading: state.matchingReducer.loading,
    planData: state.matchingReducer.planData,
    appLanguage: state.authReducer.appLanguage,

    addPaymentResponseCode: state.paymentReducer.addPaymentResponseCode,
    perchasePlanResponseCode: state.paymentReducer.perchasePlanResponseCode,
    PaymentLoading: state.paymentReducer.loading,
    addPaymentData: state.paymentReducer.addPaymentData,
    perchasePlanData: state.paymentReducer.perchasePlanData,
    createOrderData: state.paymentReducer.createOrderData,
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
    CaptureOrderAction,
    UpdateUserInfo,
    ClearStatusMatching,
    GetTransactionAction,
};

export default connect(mapStateToProps, mapDispatchToProps)(SubscriptionScreen);
