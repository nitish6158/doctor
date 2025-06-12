import React, { useState, useEffect, useCallback } from 'react';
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
import { AddBalanceModal, Loader } from '../../../../../components/modal';
import ButtonComp from './ButtonComp';
import { formatDateDDMMYYYY } from '../../../agenda/components/calendarHelpers';
import { connect } from 'react-redux';
import { CaptureOrderAction, ClearPaymentStatus, CreateOrderAction, GetTransactionAction, } from '../../../../../Redux/actions';
import { UpdateUserInfo } from '../../../../../Redux/actions';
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
  const today = formatDateDDMMYYYY(new Date().toISOString().split('T')[0]);

  const [activeTab, setActiveTab] = useState(t('My'));
  const [customAmount, setCustomAmount] = useState('');
  const [amount, setAmount] = useState('');
  const [isAddBalanceModalVisible, setIsAddBalanceModalVisible] = useState(false)

  const renderTransaction = ({ item }) => (
    <ListingCard customStyles={PaymentStyles.ListingCard}>
      <TransactionItem amount={item.amount} date={item.date} type={item.type} />
    </ListingCard>
  );

  const [paypalUrl, setPaypalUrl] = useState(null);
  const [successModalVisible, setSuccessModalVisible] = useState(false);
  const [failureModalVisible, setFailureModalVisible] = useState(false);
  const [hasCaptured, setHasCaptured] = useState(false);
  const [isCaptureHandled, setIsCaptureHandled] = useState(false);
  const [paypalOrderId, setPaypalOrderId] = useState('');

  const onPressPaypal = async () => {
    if (!amount || parseFloat(amount) <= 0) {
      alert("Please enter a valid amount.");
      return;
    }
    // Reset states
    setHasCaptured(false);
    setIsCaptureHandled(false);
    props.ClearPaymentStatus();

    try {
      const req = {
        amount: amount,
        currency: "USD",
      };
      await props.CreateOrderAction(req);

    } catch (error) {
      console.error('[PaymentScreen] CreateOrder failed:', error);
      alert("Failed to create PayPal order.");
    }
  };



  const onUrlChange = (webviewState) => {
    console.log('[PaymentScreen] WebView URL changed:', webviewState.url);

    if (webviewState.url.includes('https://example.com/cancel')) {
      console.log('[PaymentScreen] User cancelled the PayPal payment');
      clearPaypalState();
      setFailureModalVisible(true);
      return;
    }

    if (webviewState.url.includes('https://example.com/return')) {
      const urlValues = queryString.parseUrl(webviewState.url);
      const { token } = urlValues.query;
      if (token) {
        console.log('[PaymentScreen] Payment token found:', token);
        paymentSuccess(token);
      }
    }
  };

  const onClosePaypalModal = () => {
    clearPaypalState();
    props.ClearPaymentStatus();
    setFailureModalVisible(true);
    setHasCaptured(false);
  };

  const paymentSuccess = async (orderId) => {
    setPaypalOrderId(orderId);
    if (hasCaptured) return; // prevent double capture

    setHasCaptured(true); // mark as captured

    const reqParam = {
      id: props.userId,
      amount: amount,
      deductAmount: 0,
      orderId: orderId,
      payerEmail: props?.userData?.email,
    };
    await props.CaptureOrderAction(reqParam);
  };


  const clearReducer = async () => {
    await props.ClearPaymentStatus()
  }

  const clearPaypalState = () => {
    console.log('[PaymentScreen] Clearing PayPal payment state...');
    setPaypalUrl(null);
  };
  const updateUserData = useCallback(async () => {
    const req = {
      doctorId: props?.userId,
      doctorStaffId: props?.userData?.doctorStaff ? props?.userData?.doctorStaffResponse?.id : 0
    }
    await props.UpdateUserInfo(req);
  }, [props.userId, props.UpdateUserInfo]);

  const fetchBalance = async () => {
    try {
      await updateUserData();
    } catch (err) {
      console.error('[PaymentScreen] Error fetching balance:', err);
    }
  };

  const fetchTransactions = async () => {
    const reqParam = {
      "pageIndex": 0,
      "pageSize": 500,
      "searchText": "",
      "direction": "",
      "filterByFieldName": "",
      "clinicId": 0,
      "doctorId": props.userId,
      "patientId": 0,
      "userType": "DOCTOR",
      "fromDate": today,
      "toDate": today,
    }
    await props.GetTransactionAction(reqParam)
  }

  const refresh = () => {
    fetchBalance();
    fetchTransactions();
  }

  useEffect(() => {
    refresh()
  }, []);

  useEffect(() => {
    if (props.createOrderData?.approvalUrl) {
      setPaypalUrl(props.createOrderData.approvalUrl);
    }
  }, [props.createOrderData]);


  useEffect(() => {
    if (!isCaptureHandled && props.captureOrderResponseCode === 200) {
      setIsCaptureHandled(true);

      setSuccessModalVisible(true);
      refresh();
      setTimeout(() => {
        setIsAddBalanceModalVisible(false);
        setAmount('');
        setSuccessModalVisible(false);
        setHasCaptured(false); // allow future captures
        setIsCaptureHandled(false); // reset
        props.ClearPaymentStatus(); // clear redux
      }, 2000);

      clearPaypalState();
    } else if (!isCaptureHandled && props.captureOrderResponseCode && props.errMsg) {
      setIsCaptureHandled(true);

      setFailureModalVisible(true);
      clearPaypalState();
      setTimeout(() => {
        setHasCaptured(false);
        setIsCaptureHandled(false);
        props.ClearPaymentStatus(); // clear redux
      }, 2000);
    }
  }, [props.captureOrderResponseCode, props.errMsg]);

  const LoadingOverlay = () => (
    <View style={PaymentStyles.loadingOverlay}>
      <ActivityIndicator size="large" color={Colors.blue} />
    </View>
  );


  return (
    <SafeAreaView style={PaymentStyles.container}>
      <ImageBackground
        source={Images.backgroundImage}
        style={PaymentStyles.background}
        resizeMode="cover">
        {/* Top Header */}
        <View style={PaymentStyles.topView}>
          <TouchableOpacity
            style={PaymentStyles.tabNameContainer1}
            onPress={() => props.navigation.goBack()}>
            <Image source={Images.back_Icon} style={[PaymentStyles.backIcon, {
              transform: [
                {
                  scaleX: I18nManager.isRTL ? -1 : 1
                }]
            }]} />
          </TouchableOpacity>
          <View style={PaymentStyles.tabNameContainer}>
            <Text style={PaymentStyles.tabName}>{t('MyPayment')}</Text>
          </View>
        </View>
        <Modal visible={!!paypalUrl}>
          <TouchableOpacity onPress={onClosePaypalModal} style={{ margin: 24 }}>
            <Text>{t('Close')}</Text>
          </TouchableOpacity>

          <WebView
            source={{ uri: paypalUrl }}
            onNavigationStateChange={onUrlChange}
          />
        </Modal>

        <View style={PaymentStyles.bottomView}>
          <FloatingBackgroundCard>
            {/* Tabs */}
            <View style={PaymentStyles.tabSwitchContainer}>
              <TouchableOpacity
                style={[
                  PaymentStyles.tabBtn,
                  activeTab === t('My') && PaymentStyles.activeTab,
                ]}
                onPress={() => setActiveTab(t('My'))}>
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
                onPress={() => setActiveTab(t('Clinic'))}>
                <Text
                  style={[
                    PaymentStyles.tabText,
                    activeTab === t('Clinic') && PaymentStyles.activeTabText,
                  ]}>
                  {t('Clinic')}
                </Text>
              </TouchableOpacity>
            </View>

            {/* Clinic Dropdown */}
            {activeTab === t('Clinic') && (
              <View style={PaymentStyles.dropdownContainer}>
                <Text style={PaymentStyles.dropdownLabel}>{t('SelectClinic')}</Text>
                <View style={PaymentStyles.dropdown}>
                  <Text style={PaymentStyles.dropdownText}>{t('Select')}</Text>
                  <Image
                    source={Images.icon_dropdown}
                    style={PaymentStyles.icon_dropdown}
                  />
                </View>
              </View>
            )}

            {/* Balance Card */}
            <View style={PaymentStyles.balanceCard}>
              <View style={PaymentStyles.balanceLeft}>
                <Image
                  source={Images.walletIcon}
                  style={PaymentStyles.walletIcon}
                />
                <View>
                  <Text style={PaymentStyles.balanceText}>$ {props?.userData?.walletBalance}</Text>
                  <Text style={PaymentStyles.balanceLabel}>
                    {t('AvailableBalance')}
                  </Text>
                </View>
              </View>
              <TouchableOpacity
                onPress={() => setIsAddBalanceModalVisible(true)}
                style={PaymentStyles.addBalanceBtn}>
                <Text style={PaymentStyles.addBalanceText}>{t('AddBalance')}</Text>
              </TouchableOpacity>
            </View>


            <View style={PaymentStyles.transactionList}>
              <View style={PaymentStyles.transactionContainer}>
                <Text style={PaymentStyles.transactionHeader}>
                  {t('MyTransaction')}
                </Text>
                <Image
                  source={Images.filterIcon}
                  style={PaymentStyles.filterIcon}
                />
              </View>
              {props.trasactionData?.length > 0 ?
                <FlatList
                  data={props.trasactionData || []}
                  renderItem={renderTransaction}
                  keyExtractor={item => item.id}
                  showsVerticalScrollIndicator={false}
                />
                :
                <View style={PaymentStyles.NoDataFoundContainer}>
                  <Image
                    source={Images.nodatafound}
                    style={PaymentStyles.NoDataFound}
                  />
                </View>
              }

            </View>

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
          }}
          onPressPaypal={onPressPaypal}
          isLoading={props.loading}
          editable={!props.loading}
        />
        <SuccessModal
          visible={successModalVisible}
          onClose={() => setSuccessModalVisible(false)}
        />
        <FailureModal
          visible={failureModalVisible}
          onClose={() => setFailureModalVisible(false)}
        />
        {props.loading && <LoadingOverlay />}
        <Loader
          visible={props.updateLoading}
        />

      </ImageBackground>
    </SafeAreaView>

  );
};


const mapStateToProps = state => {
  return {
    userId: state.authReducer.userId,
    userData: state.authReducer.userData,
    updateLoading: state.authReducer.updateLoading,

    loading: state.paymentReducer.loading,
    errMsg: state.paymentReducer.errMsg,

    transactionResponseCode: state.paymentReducer.transactionResponseCode,
    trasactionData: state.paymentReducer.trasactionData,

    createOrderResponseCode: state.paymentReducer.createOrderResponseCode,
    createOrderData: state.paymentReducer.createOrderData,

    captureOrderResponseCode: state.paymentReducer.captureOrderResponseCode,
    captureOrderData: state.paymentReducer.captureOrderData,

  };
};

const mapDispatchToProps = {
  UpdateUserInfo,
  GetTransactionAction,
  CreateOrderAction,
  CaptureOrderAction,
  ClearPaymentStatus
};
export default connect(mapStateToProps, mapDispatchToProps)(PaymentScreen);
