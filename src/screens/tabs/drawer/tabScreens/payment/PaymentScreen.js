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
import { AddBalanceModal, Loader, TransactionFilterModal } from '../../../../../components/modal';
import { formatDateYYYYMMDD, formatDateDDMMYYYY } from '../../../agenda/components/calendarHelpers';
import { connect } from 'react-redux';
import { CaptureOrderAction, ClearPaymentStatus, CreateOrderAction, GetTransactionAction, } from '../../../../../Redux/actions';
import { UpdateUserInfo } from '../../../../../Redux/actions';
import { CustomDropdown } from '../../../../../components/dropdown';
import moment from 'moment';
import AppWrapper from '../../../../../components/AppWrapper';
import { WindowHeight as wp } from '../../../../../assets';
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
  const [isAddBalanceModalVisible, setIsAddBalanceModalVisible] = useState(false)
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
    id: props.GlobalSelectedClinicId || 0,
    clinicName: props.GlobalSelectedClinicName || '',
  });
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const renderTransaction = ({ item }) => (
    <ListingCard customStyles={PaymentStyles.ListingCard}>
      <TransactionItem
        item={item}
        showFullDetail={showFullDetail}
        shouldShowDetail={expandedItemId === item.id}
      />
    </ListingCard>
  );

  const showFullDetail = (item) => {
    setExpandedItemId(prevId => (prevId === item.id ? null : item.id));
  };

  const onPressPaypal = async () => {
    if (isCreatingOrder) return;

    if (!amount || parseFloat(amount) <= 0) {
      alert("Please enter a valid amount.");
      return;
    }
    setIsCreatingOrder(true);
    setHasCaptured(false);
    setIsCaptureHandled(false);
    clearReducer();

    try {
      const req = {
        amount: amount,
        currency: "USD",
      };
      await props.CreateOrderAction(req);

    } catch (error) {
      console.error('[PaymentScreen] CreateOrder failed:', error);
      alert("Failed to create PayPal order.");
    } finally {
      setIsCreatingOrder(false);
    }
  };

  const onUrlChange = (webviewState) => {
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

  const paymentSuccess = async (orderId) => {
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
    await props.ClearPaymentStatus()
  }

  const clearPaypalState = () => {
    console.log('[PaymentScreen] Clearing PayPal payment state...');
    setPaypalUrl(null);
  };

  const updateUserData = useCallback(async () => {
    const req = {
      doctorId: props?.userId,
      doctorStaffId: props?.userData?.doctorStaff ? props?.userData?.doctorStaffResponse?.id : 0,
      appLanguage: props.appLanguage?.toLowerCase()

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

  const fetchTransactions = async (startDate, endDate) => {
    let cId = 0;
    let sDate = startDate;
    let eDate = endDate;
    if (activeTab != t('My') && clinicForTeam?.id) {
      cId = clinicForTeam?.id;
    }
    if (sDate && eDate) {
      sDate = formatDateYYYYMMDD(moment(startDate, "DD-MM-YYYY").toDate());
      eDate = formatDateYYYYMMDD(moment(endDate, "DD-MM-YYYY").toDate());
    }
    const reqParam = {
      "pageIndex": 0,
      "pageSize": 500,
      "searchText": "",
      "direction": "desc",
      "filterByFieldName": "",
      "clinicId": cId,
      "doctorId": props.userId,
      "patientId": 0,
      "userType": "DOCTOR",
      "fromDate": sDate,
      "toDate": eDate,
      "appLanguage": props.appLanguage?.toLowerCase()
    }
    await props.GetTransactionAction(reqParam)
  }

  const refresh = () => {
    fetchTransactions(startDate, endDate);
  }

  const userDataUpdate = () => {
    fetchBalance();
  }

  useEffect(() => {
    refresh()
  }, [clinicForTeam, activeTab]);

  useEffect(() => {
    if (props.createOrderData?.approvalUrl) {
      setPaypalUrl(props.createOrderData.approvalUrl);
    }
  }, [props.createOrderData]);

  useEffect(() => {
    if (props.captureOrderResponseCode === 200 && !successModalVisible) {
      console.log('[useEffect] Capture successful, showing success modal');

      clearPaypalState();
      setSuccessModalVisible(true);
      refresh();
      userDataUpdate()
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
        <Text style={PaymentStyles.contentValue}>{item.address} {item.country}</Text>
      </View>
      <View style={PaymentStyles.feesArea}>
        <View style={PaymentStyles.feesHolder}>
          <Text style={PaymentStyles.feesValue}>{item.doctorFees}</Text>
        </View>
      </View>
    </View>
  )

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
                          scaleX: I18nManager.isRTL ? -1 : 1
                        }
                      ]
                    }
                  ]}
                />
              </TouchableOpacity>
              <View style={PaymentStyles.centerContainer}>
                <Text style={PaymentStyles.tabName}>{t('MyPayment')}</Text>
              </View>
            </View>
          </View>


          <Modal visible={!!paypalUrl} onRequestClose={onClosePaypalModal}>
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
              {
                props?.userData?.clinicResponseList?.length > 0 &&
                <View style={PaymentStyles.tabSwitchContainer}>
                  <TouchableOpacity
                    style={[
                      PaymentStyles.tabBtn,
                      activeTab === t('My') && PaymentStyles.activeTab,
                    ]}
                    onPress={() => {
                      setActiveTab(t('My'))
                      setStartDate("")
                      setEndDate("")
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
                      setActiveTab(t('Clinic'))
                      setStartDate("")
                      setEndDate("")
                    }}>
                    <Text
                      style={[
                        PaymentStyles.tabText,
                        activeTab === t('Clinic') && PaymentStyles.activeTabText,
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
                      setActiveTab(t('Fees'))
                      setStartDate("")
                      setEndDate("")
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
              }

              {activeTab === t('Clinic')
                &&
                props?.userData?.clinicResponseList?.length > 0
                &&
                (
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
                      marginTop: '2%'
                    }}
                  />
                )}

              {
                activeTab === t('My') &&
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
                    onPress={() => {
                      setIsAddBalanceModalVisible(true)
                      setStartDate("")
                      setEndDate("")
                    }}
                    style={PaymentStyles.addBalanceBtn}>
                    <Text style={PaymentStyles.addBalanceText}>{t('AddBalance')}</Text>
                  </TouchableOpacity>
                </View>
              }
              {
                (activeTab === t('My') || activeTab === t('Clinic')) &&
                <View style={PaymentStyles.transactionList}>
                  <View style={PaymentStyles.transactionContainer}>
                    <Text style={PaymentStyles.transactionHeader}>
                      {activeTab == t('My') ? t('MyTransaction') : t('ClinicTransactions')}
                    </Text>
                    <Pressable
                      onPress={() => setIsFilterModalVisible(true)}
                    >
                      <Image
                        source={Images.filterIcon}
                        style={PaymentStyles.filterIcon}
                      />
                    </Pressable>
                  </View>
                  {props.trasactionData?.length > 0 ?
                    <FlatList
                      data={props.trasactionData || []}
                      renderItem={renderTransaction}
                      keyExtractor={item => item.id?.toString()}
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
              }

              {
                (activeTab === t('Fees') && props.userData?.clinicResponseList?.length > 0) &&
                <View style={PaymentStyles.transactionList}>
                  <FlatList
                    data={props.userData?.clinicResponseList}
                    // data={json}
                    keyExtractor={(item) => { item?.id?.toString() }}
                    showsVerticalScrollIndicator={false}
                    renderItem={renderClinics}
                    contentContainerStyle={{
                      paddingBottom:wp*30/100,
                    }}
                  />
                </View>
              }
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
              setStartDate("")
              setEndDate("")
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
          <Loader
            visible={props.updateLoading || props.loading}
          />
          <TransactionFilterModal
            today={today}
            visible={isFilterModalVisible}
            onPressSuccess={(tempStartDate, tempEndDate) => {
              setIsFilterModalVisible(false)
              fetchTransactions(tempStartDate, tempEndDate)
            }}
            onClose={() => {
              setStartDate("")
              setEndDate("")
              setIsFilterModalVisible(false)
            }}
            onClose2={() =>
              setIsFilterModalVisible(false)
            }
            startDate={startDate}
            endDate={endDate}
            setStartDate={setStartDate}
            setEndDate={setEndDate}
          />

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
    trasactionData: state.paymentReducer.trasactionData?.transactionMasterResponseList,

    createOrderResponseCode: state.paymentReducer.createOrderResponseCode,
    createOrderData: state.paymentReducer.createOrderData,

    captureOrderResponseCode: state.paymentReducer.captureOrderResponseCode,
    captureOrderData: state.paymentReducer.captureOrderData,

    appLanguage: state.authReducer.appLanguage,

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



const json = 

[
  {
    "id": 1,
    "clinicName": "Clinic 1",
    "email": "clinic1@mailinator.com",
    "mobileNo": 646474789,
    "profile": "",
    "document": "/doctorandpatient/doc1.pdf",
    "isVerified": 1,
    "status": 1,
    "remark": null,
    "country": "France",
    "address": "Address 1, Indore",
    "userType": "CLINIC",
    "contract": "/doctorandpatient/contract1.pdf",
    "contractAdmin": "/doctorandpatient/admincontract1.pdf",
    "languageType": "en",
    "createdDate": "2025-07-01 01:01:02",
    "updatedDate": "2025-07-01 01:01:02",
    "termAccepted": true,
    "sendContract": 2,
    "experience": 1,
    "location": "",
    "doctorFees": 1250,
    "code": "+33",
    "loginClinicType": true
  },
  {
    "id": 2,
    "clinicName": "Clinic 2",
    "email": "clinic2@mailinator.com",
    "mobileNo": 646474790,
    "profile": "",
    "document": "/doctorandpatient/doc2.pdf",
    "isVerified": 1,
    "status": 1,
    "remark": null,
    "country": "France",
    "address": "Address 2, Indore",
    "userType": "CLINIC",
    "contract": "/doctorandpatient/contract2.pdf",
    "contractAdmin": "/doctorandpatient/admincontract2.pdf",
    "languageType": "en",
    "createdDate": "2025-07-01 01:02:02",
    "updatedDate": "2025-07-01 01:02:02",
    "termAccepted": true,
    "sendContract": 2,
    "experience": 2,
    "location": "",
    "doctorFees": 1300,
    "code": "+33",
    "loginClinicType": true
  },
  {
    "id": 3,
    "clinicName": "Clinic 3",
    "email": "clinic3@mailinator.com",
    "mobileNo": 646474791,
    "profile": "",
    "document": "/doctorandpatient/doc3.pdf",
    "isVerified": 1,
    "status": 1,
    "remark": null,
    "country": "France",
    "address": "Address 3, Indore",
    "userType": "CLINIC",
    "contract": "/doctorandpatient/contract3.pdf",
    "contractAdmin": "/doctorandpatient/admincontract3.pdf",
    "languageType": "en",
    "createdDate": "2025-07-01 01:03:02",
    "updatedDate": "2025-07-01 01:03:02",
    "termAccepted": true,
    "sendContract": 2,
    "experience": 3,
    "location": "",
    "doctorFees": 1350,
    "code": "+33",
    "loginClinicType": true
  },
  {
    "id": 4,
    "clinicName": "Clinic 4",
    "email": "clinic4@mailinator.com",
    "mobileNo": 646474792,
    "profile": "",
    "document": "/doctorandpatient/doc4.pdf",
    "isVerified": 1,
    "status": 1,
    "remark": null,
    "country": "France",
    "address": "Address 4, Indore",
    "userType": "CLINIC",
    "contract": "/doctorandpatient/contract4.pdf",
    "contractAdmin": "/doctorandpatient/admincontract4.pdf",
    "languageType": "en",
    "createdDate": "2025-07-01 01:04:02",
    "updatedDate": "2025-07-01 01:04:02",
    "termAccepted": true,
    "sendContract": 2,
    "experience": 4,
    "location": "",
    "doctorFees": 1400,
    "code": "+33",
    "loginClinicType": true
  },
  {
    "id": 5,
    "clinicName": "Clinic 5",
    "email": "clinic5@mailinator.com",
    "mobileNo": 646474793,
    "profile": "",
    "document": "/doctorandpatient/doc5.pdf",
    "isVerified": 1,
    "status": 1,
    "remark": null,
    "country": "France",
    "address": "Address 5, Indore",
    "userType": "CLINIC",
    "contract": "/doctorandpatient/contract5.pdf",
    "contractAdmin": "/doctorandpatient/admincontract5.pdf",
    "languageType": "en",
    "createdDate": "2025-07-01 01:05:02",
    "updatedDate": "2025-07-01 01:05:02",
    "termAccepted": true,
    "sendContract": 2,
    "experience": 0,
    "location": "",
    "doctorFees": 1200,
    "code": "+33",
    "loginClinicType": true
  },
  {
    "id": 6,
    "clinicName": "Clinic 6",
    "email": "clinic6@mailinator.com",
    "mobileNo": 646474794,
    "profile": "",
    "document": "/doctorandpatient/doc6.pdf",
    "isVerified": 1,
    "status": 1,
    "remark": null,
    "country": "France",
    "address": "Address 6, Indore",
    "userType": "CLINIC",
    "contract": "/doctorandpatient/contract6.pdf",
    "contractAdmin": "/doctorandpatient/admincontract6.pdf",
    "languageType": "en",
    "createdDate": "2025-07-01 01:06:02",
    "updatedDate": "2025-07-01 01:06:02",
    "termAccepted": true,
    "sendContract": 2,
    "experience": 1,
    "location": "",
    "doctorFees": 1250,
    "code": "+33",
    "loginClinicType": true
  },
  {
    "id": 7,
    "clinicName": "Clinic 7",
    "email": "clinic7@mailinator.com",
    "mobileNo": 646474795,
    "profile": "",
    "document": "/doctorandpatient/doc7.pdf",
    "isVerified": 1,
    "status": 1,
    "remark": null,
    "country": "France",
    "address": "Address 7, Indore",
    "userType": "CLINIC",
    "contract": "/doctorandpatient/contract7.pdf",
    "contractAdmin": "/doctorandpatient/admincontract7.pdf",
    "languageType": "en",
    "createdDate": "2025-07-01 01:07:02",
    "updatedDate": "2025-07-01 01:07:02",
    "termAccepted": true,
    "sendContract": 2,
    "experience": 2,
    "location": "",
    "doctorFees": 1300,
    "code": "+33",
    "loginClinicType": true
  },
  {
    "id": 8,
    "clinicName": "Clinic 8",
    "email": "clinic8@mailinator.com",
    "mobileNo": 646474796,
    "profile": "",
    "document": "/doctorandpatient/doc8.pdf",
    "isVerified": 1,
    "status": 1,
    "remark": null,
    "country": "France",
    "address": "Address 8, Indore",
    "userType": "CLINIC",
    "contract": "/doctorandpatient/contract8.pdf",
    "contractAdmin": "/doctorandpatient/admincontract8.pdf",
    "languageType": "en",
    "createdDate": "2025-07-01 01:08:02",
    "updatedDate": "2025-07-01 01:08:02",
    "termAccepted": true,
    "sendContract": 2,
    "experience": 3,
    "location": "",
    "doctorFees": 1350,
    "code": "+33",
    "loginClinicType": true
  },
  {
    "id": 9,
    "clinicName": "Clinic 9",
    "email": "clinic9@mailinator.com",
    "mobileNo": 646474797,
    "profile": "",
    "document": "/doctorandpatient/doc9.pdf",
    "isVerified": 1,
    "status": 1,
    "remark": null,
    "country": "France",
    "address": "Address 9, Indore",
    "userType": "CLINIC",
    "contract": "/doctorandpatient/contract9.pdf",
    "contractAdmin": "/doctorandpatient/admincontract9.pdf",
    "languageType": "en",
    "createdDate": "2025-07-01 01:09:02",
    "updatedDate": "2025-07-01 01:09:02",
    "termAccepted": true,
    "sendContract": 2,
    "experience": 4,
    "location": "",
    "doctorFees": 1400,
    "code": "+33",
    "loginClinicType": true
  },
  {
    "id": 10,
    "clinicName": "Clinic 10",
    "email": "clinic10@mailinator.com",
    "mobileNo": 646474798,
    "profile": "",
    "document": "/doctorandpatient/doc10.pdf",
    "isVerified": 1,
    "status": 1,
    "remark": null,
    "country": "France",
    "address": "Address 10, Indore",
    "userType": "CLINIC",
    "contract": "/doctorandpatient/contract10.pdf",
    "contractAdmin": "/doctorandpatient/admincontract10.pdf",
    "languageType": "en",
    "createdDate": "2025-07-01 01:10:02",
    "updatedDate": "2025-07-01 01:10:02",
    "termAccepted": true,
    "sendContract": 2,
    "experience": 0,
    "location": "",
    "doctorFees": 1200,
    "code": "+33",
    "loginClinicType": true
  },
  {
    "id": 11,
    "clinicName": "Clinic 11",
    "email": "clinic11@mailinator.com",
    "mobileNo": 646474799,
    "profile": "",
    "document": "/doctorandpatient/doc11.pdf",
    "isVerified": 1,
    "status": 1,
    "remark": null,
    "country": "France",
    "address": "Address 11, Indore",
    "userType": "CLINIC",
    "contract": "/doctorandpatient/contract11.pdf",
    "contractAdmin": "/doctorandpatient/admincontract11.pdf",
    "languageType": "en",
    "createdDate": "2025-07-01 01:11:02",
    "updatedDate": "2025-07-01 01:11:02",
    "termAccepted": true,
    "sendContract": 2,
    "experience": 1,
    "location": "",
    "doctorFees": 1250,
    "code": "+33",
    "loginClinicType": true
  },
  {
    "id": 12,
    "clinicName": "Clinic 12",
    "email": "clinic12@mailinator.com",
    "mobileNo": 646474800,
    "profile": "",
    "document": "/doctorandpatient/doc12.pdf",
    "isVerified": 1,
    "status": 1,
    "remark": null,
    "country": "France",
    "address": "Address 12, Indore",
    "userType": "CLINIC",
    "contract": "/doctorandpatient/contract12.pdf",
    "contractAdmin": "/doctorandpatient/admincontract12.pdf",
    "languageType": "en",
    "createdDate": "2025-07-01 01:12:02",
    "updatedDate": "2025-07-01 01:12:02",
    "termAccepted": true,
    "sendContract": 2,
    "experience": 2,
    "location": "",
    "doctorFees": 1300,
    "code": "+33",
    "loginClinicType": true
  },
  {
    "id": 13,
    "clinicName": "Clinic 13",
    "email": "clinic13@mailinator.com",
    "mobileNo": 646474801,
    "profile": "",
    "document": "/doctorandpatient/doc13.pdf",
    "isVerified": 1,
    "status": 1,
    "remark": null,
    "country": "France",
    "address": "Address 13, Indore",
    "userType": "CLINIC",
    "contract": "/doctorandpatient/contract13.pdf",
    "contractAdmin": "/doctorandpatient/admincontract13.pdf",
    "languageType": "en",
    "createdDate": "2025-07-01 01:13:02",
    "updatedDate": "2025-07-01 01:13:02",
    "termAccepted": true,
    "sendContract": 2,
    "experience": 3,
    "location": "",
    "doctorFees": 1350,
    "code": "+33",
    "loginClinicType": true
  },
  {
    "id": 14,
    "clinicName": "Clinic 14",
    "email": "clinic14@mailinator.com",
    "mobileNo": 646474802,
    "profile": "",
    "document": "/doctorandpatient/doc14.pdf",
    "isVerified": 1,
    "status": 1,
    "remark": null,
    "country": "France",
    "address": "Address 14, Indore",
    "userType": "CLINIC",
    "contract": "/doctorandpatient/contract14.pdf",
    "contractAdmin": "/doctorandpatient/admincontract14.pdf",
    "languageType": "en",
    "createdDate": "2025-07-01 01:14:02",
    "updatedDate": "2025-07-01 01:14:02",
    "termAccepted": true,
    "sendContract": 2,
    "experience": 4,
    "location": "",
    "doctorFees": 1400,
    "code": "+33",
    "loginClinicType": true
  },
  {
    "id": 15,
    "clinicName": "Clinic 15",
    "email": "clinic15@mailinator.com",
    "mobileNo": 646474803,
    "profile": "",
    "document": "/doctorandpatient/doc15.pdf",
    "isVerified": 1,
    "status": 1,
    "remark": null,
    "country": "France",
    "address": "Address 15, Indore",
    "userType": "CLINIC",
    "contract": "/doctorandpatient/contract15.pdf",
    "contractAdmin": "/doctorandpatient/admincontract15.pdf",
    "languageType": "en",
    "createdDate": "2025-07-01 01:15:02",
    "updatedDate": "2025-07-01 01:15:02",
    "termAccepted": true,
    "sendContract": 2,
    "experience": 0,
    "location": "",
    "doctorFees": 1200,
    "code": "+33",
    "loginClinicType": true
  },
  {
    "id": 16,
    "clinicName": "Clinic 16",
    "email": "clinic16@mailinator.com",
    "mobileNo": 646474804,
    "profile": "",
    "document": "/doctorandpatient/doc16.pdf",
    "isVerified": 1,
    "status": 1,
    "remark": null,
    "country": "France",
    "address": "Address 16, Indore",
    "userType": "CLINIC",
    "contract": "/doctorandpatient/contract16.pdf",
    "contractAdmin": "/doctorandpatient/admincontract16.pdf",
    "languageType": "en",
    "createdDate": "2025-07-01 01:16:02",
    "updatedDate": "2025-07-01 01:16:02",
    "termAccepted": true,
    "sendContract": 2,
    "experience": 1,
    "location": "",
    "doctorFees": 1250,
    "code": "+33",
    "loginClinicType": true
  },
  {
    "id": 17,
    "clinicName": "Clinic 17",
    "email": "clinic17@mailinator.com",
    "mobileNo": 646474805,
    "profile": "",
    "document": "/doctorandpatient/doc17.pdf",
    "isVerified": 1,
    "status": 1,
    "remark": null,
    "country": "France",
    "address": "Address 17, Indore",
    "userType": "CLINIC",
    "contract": "/doctorandpatient/contract17.pdf",
    "contractAdmin": "/doctorandpatient/admincontract17.pdf",
    "languageType": "en",
    "createdDate": "2025-07-01 01:17:02",
    "updatedDate": "2025-07-01 01:17:02",
    "termAccepted": true,
    "sendContract": 2,
    "experience": 2,
    "location": "",
    "doctorFees": 1300,
    "code": "+33",
    "loginClinicType": true
  },
  {
    "id": 18,
    "clinicName": "Clinic 18",
    "email": "clinic18@mailinator.com",
    "mobileNo": 646474806,
    "profile": "",
    "document": "/doctorandpatient/doc18.pdf",
    "isVerified": 1,
    "status": 1,
    "remark": null,
    "country": "France",
    "address": "Address 18, Indore",
    "userType": "CLINIC",
    "contract": "/doctorandpatient/contract18.pdf",
    "contractAdmin": "/doctorandpatient/admincontract18.pdf",
    "languageType": "en",
    "createdDate": "2025-07-01 01:18:02",
    "updatedDate": "2025-07-01 01:18:02",
    "termAccepted": true,
    "sendContract": 2,
    "experience": 3,
    "location": "",
    "doctorFees": 1350,
    "code": "+33",
    "loginClinicType": true
  },
  {
    "id": 19,
    "clinicName": "Clinic 19",
    "email": "clinic19@mailinator.com",
    "mobileNo": 646474807,
    "profile": "",
    "document": "/doctorandpatient/doc19.pdf",
    "isVerified": 1,
    "status": 1,
    "remark": null,
    "country": "France",
    "address": "Address 19, Indore",
    "userType": "CLINIC",
    "contract": "/doctorandpatient/contract19.pdf",
    "contractAdmin": "/doctorandpatient/admincontract19.pdf",
    "languageType": "en",
    "createdDate": "2025-07-01 01:19:02",
    "updatedDate": "2025-07-01 01:19:02",
    "termAccepted": true,
    "sendContract": 2,
    "experience": 4,
    "location": "",
    "doctorFees": 1400,
    "code": "+33",
    "loginClinicType": true
  },
  {
    "id": 20,
    "clinicName": "Clinic 20",
    "email": "clinic20@mailinator.com",
    "mobileNo": 646474808,
    "profile": "",
    "document": "/doctorandpatient/doc20.pdf",
    "isVerified": 1,
    "status": 1,
    "remark": null,
    "country": "France",
    "address": "Address 20, Indore",
    "userType": "CLINIC",
    "contract": "/doctorandpatient/contract20.pdf",
    "contractAdmin": "/doctorandpatient/admincontract20.pdf",
    "languageType": "en",
    "createdDate": "2025-07-01 01:20:02",
    "updatedDate": "2025-07-01 01:20:02",
    "termAccepted": true,
    "sendContract": 2,
    "experience": 0,
    "location": "",
    "doctorFees": 1200,
    "code": "+33",
    "loginClinicType": true
  }
]
