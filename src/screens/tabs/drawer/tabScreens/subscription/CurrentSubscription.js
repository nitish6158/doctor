import React from 'react';
import {View, Text, FlatList, Image, Modal} from 'react-native';
import {useIsFocused} from '@react-navigation/native';
import {htmlparse} from '../../../../../utility/Validator';
import {getCurrencySymbol} from '../../../../../utility/Helperfunction';
import {Images, WindowWidth as wp, Colors} from '../../../../../assets';
import {useTranslation} from '../../../../../components/customhooks';
import {ToggleButton} from '../../../../../components/button';
import {SubscriptionStyles} from './SubscriptionStyles';
import {Loader} from '../../../../../components/modal';
const CurrentSubscription = ({
  showApplicationPlan,
  setShowApplicationPlan,
  trasactionData = [],
  loading = false,
}) => {
  const t = useTranslation();
  const filteredData =
    trasactionData?.filter(item => item?.subscriptionEntityResponse) || [];
  const renderCurrentPlans = ({item}) => {
    return (
      <View
        style={[
          SubscriptionStyles.subsCard,
          {
            // borderWidth: wp * 0.5 / 100,
            // borderColor: Colors.light_blue2,
            borderWidth: !item?.suscribed ? 1 : (wp * 0.5) / 100,
            borderColor: !item?.suscribed ? Colors.blue : Colors.light_blue2,
          },
        ]}>
        <View style={SubscriptionStyles.firstPart}>
          <Image
            style={SubscriptionStyles.iconStyle}
            source={
              !item?.suscribed
                ? Images.icon_checkbox_enable
                : Images.icon_checkbox
            }
          />
          <View style={SubscriptionStyles.detailCont}>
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
        </View>
        <Text style={SubscriptionStyles.planPrice}>
          {getCurrencySymbol(item?.subscriptionEntityResponse?.currency)}
          {item?.subscriptionEntityResponse?.price}
          <Text style={SubscriptionStyles.planDur}>
            /{item?.subscriptionEntityResponse?.subscriptionDuration}
          </Text>
        </Text>
      </View>
    );
  };

  return (
    <View style={SubscriptionStyles.bottomView}>
      <View
        style={[SubscriptionStyles.floaterContainer, {paddingVertical: '3%'}]}>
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
