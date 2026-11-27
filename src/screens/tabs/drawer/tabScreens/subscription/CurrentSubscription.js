import React from 'react';
import { View, Text, FlatList, Image, Modal } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { htmlparse } from '../../../../../utility/Validator';
import { getCurrencySymbol } from '../../../../../utility/Helperfunction';
import { Images, WindowWidth as wp, Colors } from '../../../../../assets';
import { useTranslation } from '../../../../../components/customhooks';
import { ToggleButton } from '../../../../../components/button';
import { SubscriptionStyles } from './SubscriptionStyles';
import { Loader } from '../../../../../components/modal';
import moment from 'moment';

const CurrentSubscription = ({
  showApplicationPlan,
  setShowApplicationPlan,
  trasactionData = [],
  loading = false,
}) => {
  const t = useTranslation();
  const trimDate = (dateTime) => {
    if (!dateTime) return "";
    return dateTime.split(" ")[0];
  };

  const isCurrentlySubscribed = (fromDate, toDate) => {
    if (!fromDate || !toDate) return false;

    const format = "DD-MM-YYYY HH:mm:ss";

    const nowUTC = moment.utc().startOf('day');

    const startUTC = moment.utc(fromDate, format).startOf('day');

    const endUTC = moment.utc(toDate, format).endOf('day');

    return nowUTC.isBetween(startUTC, endUTC, null, '[]');
  };

  const filteredData =
    trasactionData
      ?.filter(item => item?.subscriptionEntityResponse)
      ?.map(item => ({
        ...item,
        suscribed: isCurrentlySubscribed(
          item.subscriptionFromDate,
          item.subscriptionToDate
        )
      })) || [];

  const renderCurrentPlans = ({ item }) => {
    return (
      <View
        style={[
          SubscriptionStyles.subsCard1,
          {
            borderWidth: !item?.suscribed ? 1 : (wp * 0.5) / 100,
            borderColor: !item?.suscribed ? Colors.red3 : Colors.light_blue2,
          },
        ]}>
        <View style={SubscriptionStyles.firstPart1}>
          <Image
            style={[SubscriptionStyles.iconStyle, { marginRight: "2%" }]}
            source={
              item.suscribed
                ? Images.icon_checkbox_enable : Images.icon_checkbox
            }
          />
          <Text style={[SubscriptionStyles.planPrice, { color: item.suscribed ? Colors.blue : Colors.red3 }]}>
            {getCurrencySymbol(item?.subscriptionEntityResponse?.currency)}
            {item?.subscriptionEntityResponse?.price}
            <Text style={SubscriptionStyles.planDur}>
              /{item?.subscriptionEntityResponse?.subscriptionDuration}
            </Text>
          </Text>

        </View>

        {/* <Text style={SubscriptionStyles.planName}>
          {item.suscribed ? "TRUE" : "FALSE" }
        </Text> */}
        <View style={SubscriptionStyles.detailCont4}>
          <Text style={SubscriptionStyles.planName}>
            {item?.subscriptionEntityResponse?.subscriptionName}
          </Text>
          <Text style={SubscriptionStyles.planDis}>
            {item?.subscriptionEntityResponse?.description?.replace(
              htmlparse,
              '',
            )}
          </Text>
        </View>

        {item?.subscriptionToDate &&
          <View style={[
            SubscriptionStyles.detailCont2,
            {
              borderColor: item.suscribed ? Colors.light_blue2 : Colors.red3,
              borderLeftWidth: !item?.suscribed ? 1 : (wp * 0.5) / 100,
              borderTopWidth: !item?.suscribed ? 1 : (wp * 0.5) / 100,
            }]}>
            <Text style={[SubscriptionStyles.expireName, { color: item.suscribed ? Colors.blue : Colors.red3 }]}>
              {item.suscribed ? t('expiresOn') + " " + trimDate(item?.subscriptionToDate) : t('expiredOn') + " " + trimDate(item?.subscriptionToDate)}
            </Text>
          </View>
        }
      </View>
    );
  };

  return (
    <View style={SubscriptionStyles.bottomView}>
      <View
        style={[SubscriptionStyles.floaterContainer, { paddingVertical: '3%' }]}>
        <ToggleButton
          isActive={showApplicationPlan}
          onToggle={setShowApplicationPlan}
          leftText={t('Application')}
          rightText={t('Matching')}
          width="95%"
        />
        <>
          {loading ? (
            <Loader visible={loading} />
          ) : (
            <>
              {filteredData?.length > 0 ? (
                <>
                  <FlatList
                    data={filteredData}
                    renderItem={renderCurrentPlans}
                    keyExtractor={item => item.id}
                    contentContainerStyle={SubscriptionStyles.listContainer}
                    showsVerticalScrollIndicator={false}
                  />
                </>
              ) : (
                <View style={SubscriptionStyles.NoDataFoundContainer}>
                  <Image
                    source={Images.nodatafound}
                    style={SubscriptionStyles.NoDataFound}
                  />
                </View>
              )}
            </>
          )}
        </>
      </View>
    </View>
  );
};

export default CurrentSubscription;
