import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  ImageBackground,
  TouchableOpacity,
  FlatList,
} from 'react-native';
import { I18nManager } from 'react-native';
import { PaymentStyles } from './PaymentStyles';
import { useTranslation } from '../../../../../components/customhooks';
import { Images } from '../../../../../assets';
import { FloatingBackgroundCard } from '../../../../../components/card';
import { ListingCard } from '../../../../../components/card';
import { TransactionItem } from './TransactionItem';

const PaymentScreen = props => {
  const t = useTranslation();
  const [activeTab, setActiveTab] = useState(t('My'));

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

  return (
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
                <Text style={PaymentStyles.balanceText}>$ 100.4</Text>
                <Text style={PaymentStyles.balanceLabel}>
                  {t('AvailableBalance')}
                </Text>
              </View>
            </View>
            <TouchableOpacity style={PaymentStyles.addBalanceBtn}>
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
    </ImageBackground>
  );
};

export default PaymentScreen;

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
