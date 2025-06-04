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
import paypalApi from './paypalApi';
import { AddBalanceModal, Loader } from '../../../../../components/modal';
import ButtonComp from './ButtonComp';
import { connect } from 'react-redux';
import { AddPaymentAction, GetPaymentAction } from '../../../../../Redux/actions/PaymentActions';
import { UpdateUserInfo } from '../../../../../Redux/actions';
const SuccessModal = ({ visible, onClose }) => (
  <Modal transparent visible={visible} animationType="fade">
    <View style={styles.modalOverlay}>
      <View style={styles.modalContent}>
        <Text style={styles.modalTitle}>Payment Successful!</Text>
        <TouchableOpacity onPress={onClose} style={styles.modalBtn}>
          <Text style={styles.modalBtnText}>OK</Text>
        </TouchableOpacity>
      </View>
    </View>
  </Modal>
);

const FailureModal = ({ visible, onClose }) => (
  <Modal transparent visible={visible} animationType="fade">
    <View style={styles.modalOverlay}>
      <View style={styles.modalContent}>
        <Text style={styles.modalTitle}>Payment Failed!</Text>
        <TouchableOpacity onPress={onClose} style={styles.modalBtn}>
          <Text style={styles.modalBtnText}>Retry</Text>
        </TouchableOpacity>
      </View>
    </View>
  </Modal>
);

const PaymentScreen = props => {
  const t = useTranslation();
  const [activeTab, setActiveTab] = useState(t('My'));
  const [customAmount, setCustomAmount] = useState('');
  const [amount, setAmount] = useState('');
  const [isAddBalanceModalVisible, setIsAddBalanceModalVisible] = useState(false)
  // Dummy data
  const transactionData = [
    { id: '1', amount: '100.4', date: 'July 22, 2025', type: 'debit' },
    { id: '2', amount: '100.4', date: 'July 22, 2025', type: 'credit' },
    { id: '3', amount: '100.4', date: 'July 22, 2025', type: 'credit' },
  ];

  const renderTransaction = ({ item }) => (
    <ListingCard customStyles={PaymentStyles.ListingCard}>
      <TransactionItem amount={item.amount} date={item.date} type={item.type} />
    </ListingCard>
  );

  const [paypalUrl, setPaypalUrl] = useState(null);
  const [accessToken, setAccessToken] = useState(null);
  const [isLoading, setLoading] = useState(false);
  const [successModalVisible, setSuccessModalVisible] = useState(false);
  const [failureModalVisible, setFailureModalVisible] = useState(false);
  const [balance, setBalance] = useState(0);
  const [transactions, setTransactions] = useState([]);
  const [autoCloseTimeout, setAutoCloseTimeout] = useState(null);


  const onPressPaypal = async () => {
    if (!amount || parseFloat(amount) <= 0) {
      alert("Please enter a valid amount.");
      return;
    }

    setLoading(true);
    try {
      const token = await paypalApi.generateToken();

      // Create dynamic orderDetail
      const customOrder = {
        intent: "CAPTURE",
        purchase_units: [{
          items: [{
            name: "Wallet Top-up",
            description: `Wallet top-up of $${amount}`,
            quantity: "1",
            unit_amount: {
              currency_code: "USD",
              value: amount
            }
          }],
          amount: {
            currency_code: "USD",
            value: amount,
            breakdown: {
              item_total: {
                currency_code: "USD",
                value: amount
              }
            }
          }
        }],
        application_context: {
          return_url: "https://example.com/return",
          cancel_url: "https://example.com/cancel"
        }
      };

      const res = await paypalApi.createOrder(token, customOrder);
      setAccessToken(token);
      setLoading(false);

      const approveLink = res?.links?.find(data => data?.rel === "approve");
      if (approveLink) setPaypalUrl(approveLink.href);
    } catch (error) {
      let errorMessage = '[PaymentScreen] PayPal error occurred';

      if (error?.response?.data) {
        console.log(errorMessage, error.response.data);
      } else if (error?.message) {
        console.log(errorMessage, error.message);
      } else {
        console.log(errorMessage, error);
      }

      alert("Something went wrong while initiating PayPal payment. Please try again.");

      setLoading(false);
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
    console.log('[PaymentScreen] User tapped Close button on PayPal modal');
    clearPaypalState();
    setFailureModalVisible(true); // Or you can choose to not show failure modal here
  };
  const dispatchAddPaymentAction = async (data) => {
    try {
      console.log('[PaymentScreen] Dispatching AddPaymentAction with data:', data);
      // call your redux action or API here
      // await dispatch(AddPaymentAction(data));
    } catch (err) {
      console.error('[PaymentScreen] AddPaymentAction failed:', err);
    }
  };


  const paymentSuccess = async (id) => {
    console.log('[PaymentScreen] Capturing payment with ID:', id);
    try {
      const res = await paypalApi.capturePayment(id, accessToken);
      console.log('[PaymentScreen] Payment capture response:', res);

      // Hit AddPaymentAction here with payment info
      console.log('[PaymentScreen] Hitting AddPaymentAction with:', {
        id,
        amount,
        userType: 'user', // replace with real userType if needed
      });

      // Simulate API call or dispatch action here
      await props.AddPaymentAction({
        id: props.userId,
        amount: amount,
        userType: 'DOCTOR',
      });

      setSuccessModalVisible(true);

      // Refresh balance and transactions after success
      await fetchBalance();
      await fetchTransactions();

      // Auto close AddBalanceModal after 2 seconds
      const timeout = setTimeout(() => {
        setIsAddBalanceModalVisible(false);
        setAmount('');
        setSuccessModalVisible(false);
        console.log('[PaymentScreen] Auto-closed AddBalanceModal after payment success');
      }, 2000);

      setAutoCloseTimeout(timeout);
    } catch (error) {
      console.error('[PaymentScreen] Payment capture error:', error);
      setFailureModalVisible(true);
    }
    clearPaypalState();
  };

  const clearPaypalState = () => {
    console.log('[PaymentScreen] Clearing PayPal payment state...');
    setPaypalUrl(null);
    setAccessToken(null);
  };
  const updateUserData = useCallback(async () => {
    const req = {
      doctorId: props?.userId,
      doctorStaffId: props?.userData?.doctorStaff ? props?.userData?.doctorStaffResponse?.id : 0
    }
    await props.UpdateUserInfo(req);
  }, [props.userId, props.UpdateUserInfo]);

  const fetchBalance = async () => {
    console.log('[PaymentScreen] Fetching current balance...');
    // Replace with your API call
    try {
      await updateUserData();
    } catch (err) {
      console.error('[PaymentScreen] Error fetching balance:', err);
    }
  };



  const fetchTransactions = async () => {
    console.log('[PaymentScreen] Fetching transactions...');
    try {
      // const res = await api.getTransactions();
      // setTransactions(res.data);
      setTransactions([
        { id: '1', amount: '100.4', date: 'July 22, 2025', type: 'debit' },
        { id: '2', amount: '100.4', date: 'July 22, 2025', type: 'credit' },
        { id: '3', amount: '100.4', date: 'July 22, 2025', type: 'credit' },
      ]);
    } catch (err) {
      console.error('[PaymentScreen] Error fetching transactions:', err);
    }
  };
  useEffect(() => {
    fetchBalance();
    fetchTransactions();
    return () => {
      if (autoCloseTimeout) clearTimeout(autoCloseTimeout);
    };
  }, []);
  const LoadingOverlay = () => (
    <View style={styles.loadingOverlay}>
      <ActivityIndicator size="large" color={Colors.blue} />
    </View>
  );


  return (
    <SafeAreaView style={styles.container}>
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
          <TouchableOpacity onPress={clearPaypalState} style={{ margin: 24 }}>
            <Text>Close</Text>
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


            {/* Transaction List */}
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

              <FlatList
                data={transactionData}
                renderItem={renderTransaction}
                keyExtractor={item => item.id}
                showsVerticalScrollIndicator={false}
              />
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
          isLoading={isLoading}
        />
        <SuccessModal
          visible={successModalVisible}
          onClose={() => setSuccessModalVisible(false)}
        />
        <FailureModal
          visible={failureModalVisible}
          onClose={() => setFailureModalVisible(false)}
        />
        {isLoading && <LoadingOverlay />}
        <Loader
          visible={props.updateLoading}
        />

      </ImageBackground>
    </SafeAreaView>

  );
};

const styles = StyleSheet.create({
  // existing container style
  container: { flex: 1 },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '80%',
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 20,
  },
  modalBtn: {
    backgroundColor: '#0f4fa3',
    paddingHorizontal: 30,
    paddingVertical: 10,
    borderRadius: 8,
  },
  modalBtnText: {
    color: 'white',
    fontWeight: 'bold',
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 999,
  },

});


const mapStateToProps = state => {
  return {
    userId: state.authReducer.userId,
    userData: state.authReducer.userData,
    updateLoading: state.authReducer.updateLoading,
    addPaymentResponseCode: state.paymentReducer.addPaymentResponseCode,
    getPaymentResponseCode: state.paymentReducer.getPaymentResponseCode,
    getPaymentData: state.paymentReducer.getPaymentData,

  };
};

const mapDispatchToProps = {
  AddPaymentAction,
  GetPaymentAction,
  UpdateUserInfo,
};
export default connect(mapStateToProps, mapDispatchToProps)(PaymentScreen);




// import { useState } from 'react';
// import { SafeAreaView, StyleSheet, View, Modal, TouchableOpacity, Text } from 'react-native';
// import WebView from 'react-native-webview';
// import queryString from 'query-string';
// import paypalApi from './paypalApi';
// import ButtonComp from './ButtonComp';

// const PaymentScreen = () => {
//     const [paypalUrl, setPaypalUrl] = useState(null);
//     const [accessToken, setAccessToken] = useState(null);
//     const [isLoading, setLoading] = useState(false);

//     const onPressPaypal = async () => {
//         setLoading(true);
//         try {
//             const token = await paypalApi.generateToken();
//             const res = await paypalApi.createOrder(token);
//             setAccessToken(token);
//             setLoading(false);

//             const approveLink = res?.links?.find(data => data?.rel === "approve");
//             if (approveLink) setPaypalUrl(approveLink.href);
//         } catch (error) {
//             console.log("PayPal error:", error);
//             setLoading(false);
//         }
//     };

//     const onUrlChange = (webviewState) => {
//         if (webviewState.url.includes('https://example.com/cancel')) {
//             clearPaypalState();
//             return;
//         }

//         if (webviewState.url.includes('https://example.com/return')) {
//             const urlValues = queryString.parseUrl(webviewState.url);
//             const { token } = urlValues.query;
//             if (token) paymentSuccess(token);
//         }
//     };

//     const paymentSuccess = async (id) => {
//         try {
//             const res = await paypalApi.capturePayment(id, accessToken);
//             console.log("Payment captured:", res);
//             alert("Payment successful!");
//         } catch (error) {
//             console.log("Payment capture error:", error);
//         }
//         clearPaypalState();
//     };

//     const clearPaypalState = () => {
//         setPaypalUrl(null);
//         setAccessToken(null);
//     };

//     return (
//         <SafeAreaView style={styles.container}>
//             <View style={{ padding: 16 }}>
//                 <ButtonComp
//                     onPress={onPressPaypal}
//                     btnStyle={{ backgroundColor: '#0f4fa3', marginVertical: 16 }}
//                     text="Pay with PayPal"
//                     isLoading={isLoading}
//                 />

//                 <Modal visible={!!paypalUrl}>
//                     <TouchableOpacity onPress={clearPaypalState} style={{ margin: 24 }}>
//                         <Text>Close</Text>
//                     </TouchableOpacity>
//                     <WebView
//                         source={{ uri: paypalUrl }}
//                         onNavigationStateChange={onUrlChange}
//                     />
//                 </Modal>
//             </View>
//         </SafeAreaView>
//     );
// };

// const styles = StyleSheet.create({
//     container: {
//         flex: 1,
//     },
// });

// export default PaymentScreen;
