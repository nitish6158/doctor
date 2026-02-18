import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  Image,
  ImageBackground,
  TouchableOpacity,
  FlatList,
  SafeAreaView,
  StyleSheet,
  Modal,
  ActivityIndicator,
  Pressable,
  StatusBar, Platform
} from 'react-native';
import { I18nManager } from 'react-native';
import { PaymentStyles } from './PaymentStyles';
import { useTranslation } from '../../../../../components/customhooks';
import { Colors, Images } from '../../../../../assets';
import { FloatingBackgroundCard } from '../../../../../components/card';
import { ListingCard } from '../../../../../components/card';
import { TransactionItem } from './TransactionItem';
import WebView from 'react-native-webview';
import queryString from 'query-string';
import {
  AddBalanceModal,
  CustomAlertModal,
  Loader,
  TransactionFilterModal,
} from '../../../../../components/modal';
import {
  formatDateYYYYMMDD,
  formatDateDDMMYYYY,
} from '../../../agenda/components/calendarHelpers';
import { connect } from 'react-redux';
import {
  CaptureOrderAction,
  ClearPaymentStatus,
  CreateOrderAction,
  GetTransactionAction,
} from '../../../../../Redux/actions';
import { UpdateUserInfo } from '../../../../../Redux/actions';
import { CustomDropdown } from '../../../../../components/dropdown';
import moment from 'moment';
import AppWrapper from '../../../../../components/AppWrapper';
import { WindowHeight as wp } from '../../../../../assets';
import { useLanguage } from '../../../../../context/LanguageContext';
const SuccessModal = ({ visible, onClose }) => (
  <Modal transparent visible={visible} animationType="fade">
    <View style={PaymentStyles.modalOverlay}>
      <View style={PaymentStyles.modalContent}>
        <Text style={PaymentStyles.modalTitle}>Payment Successful!</Text>
        <TouchableOpacity onPress={onClose} style={PaymentStyles.modalBtn}>
          <Text style={PaymentStyles.modalBtnText}>OK</Text>
        </TouchableOpacity>
      </View>
    </View>
  </Modal>
);

const FailureModal = ({ visible, onClose }) => (
  <Modal transparent visible={visible} animationType="fade">
    <View style={PaymentStyles.modalOverlay}>
      <View style={PaymentStyles.modalContent}>
        <Text style={PaymentStyles.modalTitle}>Payment Failed!</Text>
        <TouchableOpacity onPress={onClose} style={PaymentStyles.modalBtn}>
          <Text style={PaymentStyles.modalBtnText}>Retry</Text>
        </TouchableOpacity>
      </View>
    </View>
  </Modal>
);

const PaymentScreen = props => {
  const t = useTranslation();
  const { appLanguage } = useLanguage();

  const captureOnceRef = useRef(false);
  const [paypalUrl, setPaypalUrl] = useState(null);
  useEffect(() => {
    setPaypalUrl(null);
    clearReducer();
  }, []);
  const today = formatDateDDMMYYYY(new Date());

  // const today = formatDateYYYYMMDD(new Date().toISOString().split('T')[0]);
  const [activeTab, setActiveTab] = useState(t('My'));
  const [customAmount, setCustomAmount] = useState('');
  const [amount, setAmount] = useState('');
  const [isAddBalanceModalVisible, setIsAddBalanceModalVisible] =
    useState(false);
  const [successModalVisible, setSuccessModalVisible] = useState(false);
  const [failureModalVisible, setFailureModalVisible] = useState(false);
  const [isFilterModalVisible, setIsFilterModalVisible] = useState(false);
  const [hasCaptured, setHasCaptured] = useState(false);
  const [isCaptureHandled, setIsCaptureHandled] = useState(false);
  const [paypalOrderId, setPaypalOrderId] = useState('');
  const [isCreatingOrder, setIsCreatingOrder] = useState(false);
  const [expandedItems, setExpandedItems] = useState({});
  const [expandedItemId, setExpandedItemId] = useState(null);
  const [clinicForTeam, setClinicForTeam] = useState({
    id:
      props.userData?.clinicResponseList?.length > 0
        ? props.userData?.clinicResponseList[0]?.id
        : 0,
    clinicName:
      props.userData?.clinicResponseList?.length > 0
        ? props.userData?.clinicResponseList[0]?.clinicName
        : t('Self'),
  });
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [alertModalVisible, setAlertModalVisible] = useState(false);

  const renderTransaction = ({ item }) => (
    <ListingCard customStyles={PaymentStyles.ListingCard}>
      <TransactionItem
        item={item}
        showFullDetail={showFullDetail}
        shouldShowDetail={expandedItemId === item.id}
      />
    </ListingCard>
  );

  const showFullDetail = item => {
    setExpandedItemId(prevId => (prevId === item.id ? null : item.id));
  };

  const onPressPaypal = async () => {
    if (isCreatingOrder) return;

    if (!amount || parseFloat(amount) <= 0) {
      alert('Please enter a valid amount.');
      return;
    }
    setIsCreatingOrder(true);
    setHasCaptured(false);
    setIsCaptureHandled(false);
    clearReducer();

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
      console.error('[PaymentScreen] CreateOrder failed:', error);
      alert('Failed to create PayPal order.');
    } finally {
      setIsCreatingOrder(false);
    }
  };

  const onUrlChange = webviewState => {
    const url = webviewState?.url;
    const isPageLoaded = webviewState?.loading === false;

    console.log('[WebView] URL Changed:', url);

    if (!url || !isPageLoaded || captureOnceRef.current) return;

    if (url.includes('example.com/return') || url.includes('paypal-success')) {
      const urlValues = queryString.parseUrl(url);
      const { token, PayerID } = urlValues.query;

      if (token && PayerID) {
        console.log('[JUGAAD] Detected success from PayPal. Token:', token);
        paymentSuccess(token);
      }
    }

    if (url.includes('example.com/cancel') || url.includes('paypal-cancel')) {
      console.log('[WebView] Payment cancelled');
      clearPaypalState();
      setFailureModalVisible(true);
    }
  };

  const onClosePaypalModal = () => {
    captureOnceRef.current = false;
    clearPaypalState();
    clearReducer();
    setFailureModalVisible(true);
    setHasCaptured(false);
  };

  const paymentSuccess = async orderId => {
    if (!orderId || captureOnceRef.current) return;

    captureOnceRef.current = true;
    setPaypalOrderId(orderId);
    setHasCaptured(true);
    setIsCaptureHandled(true);

    const reqParam = {
      id: props.userId,
      amount: amount,
      deductAmount: 0,
      orderId: orderId,
      payerEmail: props?.userData?.email,
      paymentMethod: props.paymentMethod,
    };

    try {
      await props.CaptureOrderAction(reqParam);
    } catch (err) {
      console.error('[PaymentScreen] CaptureOrderAction failed:', err);
    } finally {
      clearPaypalState();
    }
  };

  const clearReducer = async () => {
    await props.ClearPaymentStatus();
  };

  const clearPaypalState = () => {
    console.log('[PaymentScreen] Clearing PayPal payment state...');
    setPaypalUrl(null);
  };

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

  const fetchBalance = async () => {
    try {
      await updateUserData();
    } catch (err) {
      console.error('[PaymentScreen] Error fetching balance:', err);
    }
  };

  const fetchTransactions = async (startDate, endDate) => {
    let cId = 0;
    let userType = ['DOCTOR', 'DOCTORSUBSCRIPTION', 'DOCTORAPPSUBSCRIPTION'];
    let sDate = startDate;
    let eDate = endDate;
    if (activeTab != t('My') && clinicForTeam?.id) {
      cId = clinicForTeam?.id;
      userType = ['DOCTOR', 'DOCTORSUBSCRIPTION', 'DOCTORAPPSUBSCRIPTION', 'CLINIC'];
    }
    if (sDate && eDate) {
      sDate = formatDateYYYYMMDD(moment(startDate, 'DD-MM-YYYY').toDate());
      eDate = formatDateYYYYMMDD(moment(endDate, 'DD-MM-YYYY').toDate());
    }
    const reqParam = {
      pageIndex: 0,
      pageSize: 500,
      searchText: '',
      direction: 'desc',
      filterByFieldName: '',
      clinicId: cId,
      doctorId: props.userId,
      patientId: 0,
      userType: userType,
      fromDate: sDate,
      toDate: eDate,
      appLanguage: appLanguage?.toLowerCase(),
    };
    await props.GetTransactionAction(reqParam);
  };

  const refresh = () => {
    fetchTransactions(startDate, endDate);
  };

  const userDataUpdate = () => {
    fetchBalance();
  };

  useEffect(() => {
    refresh();
  }, [clinicForTeam, activeTab]);

  useEffect(() => {
    if (props.createOrderData?.approvalUrl && props.createOrderData) {
      setPaypalUrl(props.createOrderData.approvalUrl);
    }
  }, [props.createOrderData]);

  useEffect(() => {
    if (props.captureOrderResponseCode === 200 && !successModalVisible) {
      console.log('[useEffect] Capture successful, showing success modal');

      clearPaypalState();
      setSuccessModalVisible(true);
      refresh();
      userDataUpdate();
      setTimeout(() => {
        captureOnceRef.current = false;
        setIsAddBalanceModalVisible(false);
        setAmount('');
        setSuccessModalVisible(false);
        setHasCaptured(false);
        setIsCaptureHandled(false);
        clearReducer();
      }, 2000);
    }
    if (
      props.captureOrderResponseCode &&
      props.captureOrderResponseCode !== 200 &&
      !failureModalVisible
    ) {
      console.log('[useEffect] Capture failed, showing failure modal');

      setFailureModalVisible(true);
      clearPaypalState();

      setTimeout(() => {
        captureOnceRef.current = false;
        setHasCaptured(false);
        setIsCaptureHandled(false);
        clearReducer();
      }, 2000);
    }
  }, [props.captureOrderResponseCode]);

  const renderClinics = ({ item }) => (
    <View style={PaymentStyles.clinicCard}>
      <View style={PaymentStyles.cardContent}>
        <Text style={PaymentStyles.clinicValue}>{item.clinicName}</Text>
        <Text style={PaymentStyles.contentValue}>
          {item.address} {item.country}
        </Text>
      </View>
      <View style={PaymentStyles.feesArea}>
        <View style={PaymentStyles.feesHolder}>
          <Text style={PaymentStyles.feesValue}>{item.doctorFees}</Text>
        </View>
      </View>
    </View>
  );

  return (
    <AppWrapper>
      <SafeAreaView style={PaymentStyles.container}>
        <ImageBackground
          source={Images.backgroundImage}
          style={PaymentStyles.background}
          resizeMode="cover">
          {/* Top Header */}
          {/* <View style={PaymentStyles.topView}>
            <TouchableOpacity
              style={PaymentStyles.tabNameContainer1}
              onPress={() => props.navigation.goBack()}>
              <Image source={Images.back_Icon} style={[PaymentStyles.backIcon, {
                transform: [
                  {
                    scaleX: I18nManager.isRTL ? -1 : 1
                  }]
              }]}
              />
            </TouchableOpacity>
            <View style={PaymentStyles.tabNameContainer}>
              <Text style={PaymentStyles.tabName}>{t('MyPayment')}</Text>
            </View>
          </View> */}

          <View style={PaymentStyles.header}>
            <View style={PaymentStyles.header5}>
              <TouchableOpacity
                style={PaymentStyles.backIconContainer}
                onPress={() => {
                  props.navigation.goBack();
                }}>
                <Image
                  source={Images.back_Icon}
                  style={[
                    PaymentStyles.backIcon,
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
              <View style={PaymentStyles.centerContainer}>
                <Text style={PaymentStyles.tabName}>{t('MyPayment')}</Text>
              </View>
            </View>
          </View>

          <Modal
            visible={!!paypalUrl}
            onRequestClose={onClosePaypalModal}
            animationType="slide"
            presentationStyle="fullScreen"
          >
            <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }}>
              <StatusBar
                barStyle="dark-content"
                backgroundColor="#fff"
              />
              <TouchableOpacity onPress={onClosePaypalModal} style={{ margin: 24 }}>
                <Text>{t('Close')}</Text>
              </TouchableOpacity>

              <WebView
                source={{ uri: paypalUrl }}
                onNavigationStateChange={onUrlChange}
                style={{ flex: 1 }}
              />
            </SafeAreaView>

          </Modal>

          <View style={PaymentStyles.bottomView}>
            <FloatingBackgroundCard>
              {props?.userData?.clinicResponseList?.length > 0 && (
                <View style={PaymentStyles.tabSwitchContainer}>
                  <TouchableOpacity
                    style={[
                      PaymentStyles.tabBtn,
                      activeTab === t('My') && PaymentStyles.activeTab,
                    ]}
                    onPress={() => {
                      setActiveTab(t('My'));
                      setStartDate('');
                      setEndDate('');
                    }}>
                    <Text
                      style={[
                        PaymentStyles.tabText,
                        activeTab === t('My') && PaymentStyles.activeTabText,
                      ]}>
                      {t('My')}
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      PaymentStyles.tabBtn,
                      activeTab === t('Clinic') && PaymentStyles.activeTab,
                    ]}
                    onPress={() => {
                      setActiveTab(t('Clinic'));
                      setStartDate('');
                      setEndDate('');
                    }}>
                    <Text
                      style={[
                        PaymentStyles.tabText,
                        activeTab === t('Clinic') &&
                        PaymentStyles.activeTabText,
                      ]}>
                      {t('Clinic')}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[
                      PaymentStyles.tabBtn,
                      activeTab === t('Fees') && PaymentStyles.activeTab,
                    ]}
                    onPress={() => {
                      setActiveTab(t('Fees'));
                      setStartDate('');
                      setEndDate('');
                    }}>
                    <Text
                      style={[
                        PaymentStyles.tabText,
                        activeTab === t('Fees') && PaymentStyles.activeTabText,
                      ]}>
                      {t('Fees')}
                    </Text>
                  </TouchableOpacity>
                </View>
              )}

              {activeTab === t('Clinic') &&
                props?.userData?.clinicResponseList?.length > 0 && (
                  <CustomDropdown
                    heading={t('SelectClinic')}
                    placeholder={t('Select')}
                    selectedValue={clinicForTeam}
                    onValueChange={setClinicForTeam}
                    options={props.userData?.clinicResponseList}
                    width="90%"
                    type="clinic"
                    key={clinicForTeam?.id || 0}
                    // height={'23%'}
                    borderRadius={10}
                    containerstyle={{
                      marginTop: '2%',
                    }}
                  />
                )}

              {/* {activeTab === t('My') && (
                <View style={PaymentStyles.balanceCard}>
                  <View style={PaymentStyles.balanceLeft}>
                    <Image
                      source={Images.walletIcon}
                      style={PaymentStyles.walletIcon}
                    />
                    <View>
                      <Text style={PaymentStyles.balanceText}>
                        $ {props?.userData?.walletBalance}
                      </Text>
                      <Text style={PaymentStyles.balanceLabel}>
                        {t('AvailableBalance')}
                      </Text>
                    </View>
                  </View>
                  <TouchableOpacity
                    onPress={() => {
                      if (props?.userData?.doctorStaff) {
                        if (props.permissions?.['mypayment']?.add === true) {
                          setIsAddBalanceModalVisible(true);
                          setStartDate('');
                          setEndDate('');
                        } else {
                          setAlertModalVisible(true);
                        }
                      } else {
                        setIsAddBalanceModalVisible(true);
                        setStartDate('');
                        setEndDate('');
                      }
                    }}
                    style={PaymentStyles.addBalanceBtn}>
                    <Text style={PaymentStyles.addBalanceText}>
                      {t('AddBalance')}
                    </Text>
                  </TouchableOpacity>
                </View>
              )} */}
              {(activeTab === t('My') || activeTab === t('Clinic')) && (
                <View style={PaymentStyles.transactionList}>
                  <View style={PaymentStyles.transactionContainer}>
                    <Text style={PaymentStyles.transactionHeader}>
                      {activeTab == t('My')
                        ? t('MyTransaction')
                        : t('ClinicTransactions')}
                    </Text>
                    <Pressable onPress={() => setIsFilterModalVisible(true)}>
                      <Image
                        source={Images.filterIcon}
                        style={PaymentStyles.filterIcon}
                      />
                    </Pressable>
                  </View>
                  {props.trasactionData?.length > 0 ? (
                    <FlatList
                      data={props.trasactionData || []}
                      renderItem={renderTransaction}
                      keyExtractor={item => item.id?.toString()}
                      showsVerticalScrollIndicator={false}
                    />
                  ) : (
                    <View style={PaymentStyles.NoDataFoundContainer}>
                      <Image
                        source={Images.nodatafound}
                        style={PaymentStyles.NoDataFound}
                      />
                    </View>
                  )}
                </View>
              )}

              {activeTab === t('Fees') &&
                props.userData?.clinicResponseList?.length > 0 && (
                  <View style={PaymentStyles.transactionList}>
                    <FlatList
                      data={props.userData?.clinicResponseList}
                      // data={json}
                      keyExtractor={item => item?.id?.toString()}
                      showsVerticalScrollIndicator={false}
                      renderItem={renderClinics}
                      contentContainerStyle={{
                        paddingBottom: (wp * 30) / 100,
                      }}
                    />
                  </View>
                )}
            </FloatingBackgroundCard>
          </View>

          <AddBalanceModal
            visible={isAddBalanceModalVisible}
            amount={amount}
            setAmount={setAmount}
            onClose={() => {
              console.log('[PaymentScreen] AddBalanceModal closed by user');
              setIsAddBalanceModalVisible(false);
              setAmount('');
              setStartDate('');
              setEndDate('');
            }}
            onPressPaypal={onPressPaypal}
            isLoading={props.loading}
            editable={!props.loading}
            isCreatingOrder={isCreatingOrder}
          />
          <SuccessModal
            visible={successModalVisible}
            onClose={() => setSuccessModalVisible(false)}
          />
          <FailureModal
            visible={failureModalVisible}
            onClose={() => setFailureModalVisible(false)}
          />
          <TransactionFilterModal
            today={today}
            visible={isFilterModalVisible}
            onPressSuccess={(tempStartDate, tempEndDate) => {
              setIsFilterModalVisible(false);
              fetchTransactions(tempStartDate, tempEndDate);
            }}
            onClose={() => {
              setStartDate('');
              setEndDate('');
              setIsFilterModalVisible(false);
            }}
            onClose2={() => setIsFilterModalVisible(false)}
            startDate={startDate}
            endDate={endDate}
            setStartDate={setStartDate}
            setEndDate={setEndDate}
          />
          <CustomAlertModal
            visible={alertModalVisible}
            onClose={() => setAlertModalVisible(false)}
            heading={t('AccessDenied')}
            subheading={t('NoPermissionForThisAction')}
          />
          {(props.updateLoading || props.loading) && (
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
      </SafeAreaView>
    </AppWrapper>
  );
};

const mapStateToProps = state => {
  return {
    userId: state.authReducer.userId,
    userData: state.authReducer.userData,
    updateLoading: state.authReducer.updateLoading,

    GlobalSelectedClinicId: state.authReducer.selectedClinicId,
    GlobalSelectedClinicName: state.authReducer.selectedClinicName,

    loading: state.paymentReducer.loading,
    errMsg: state.paymentReducer.errMsg,

    transactionResponseCode: state.paymentReducer.transactionResponseCode,
    trasactionData:
      state.paymentReducer.trasactionData?.transactionMasterResponseList,

    createOrderResponseCode: state.paymentReducer.createOrderResponseCode,
    createOrderData: state.paymentReducer.createOrderData,

    captureOrderResponseCode: state.paymentReducer.captureOrderResponseCode,
    captureOrderData: state.paymentReducer.captureOrderData,

    permissions: state.authReducer.permissions,
    paymentMethod: state.authReducer.userData?.paymentMethod,

  };
};

const mapDispatchToProps = {
  UpdateUserInfo,
  GetTransactionAction,
  CreateOrderAction,
  CaptureOrderAction,
  ClearPaymentStatus,
};
export default connect(mapStateToProps, mapDispatchToProps)(PaymentScreen);
