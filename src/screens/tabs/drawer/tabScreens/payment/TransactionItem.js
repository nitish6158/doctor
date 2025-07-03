import React from 'react';
import { View, Text, Image, Pressable } from 'react-native';
import { Images } from '../../../../../assets';
import { PaymentStyles } from './PaymentStyles';

export const TransactionItem = ({ item, showFullDetail, shouldShowDetail }) => {
  return (
    <View style={{ width: '100%' }}>
      <View style={PaymentStyles.transactionItem}>
        <View style={PaymentStyles.transactionLeft}>
          <Image
            source={item?.credit ? Images.arrow_green : Images.arrow_red}
            style={PaymentStyles.transactionIcon}
          />
          <View style={PaymentStyles.transactionTextContainer}>
            <Text
              style={[
                PaymentStyles.transactionAmount,
                { color: item?.credit ? 'green' : 'red' },
              ]}>
              {item?.credit ? `$ ${item?.walletAmountAdd}` : `- $ ${item?.walletAmountUsed}`}
            </Text>
            <Text style={PaymentStyles.transactionDate}>
              {item?.transactionDate?.slice(0, 16)}
            </Text>
          </View>
        </View>
        <Pressable
          onPress={() => showFullDetail(item)}
        >
          <Image
            source={Images.icon_dropdown}
            style={[PaymentStyles.arrowRight, {
              transform: [
                {
                  scaleY: shouldShowDetail ? -1 : 1
                }
              ]
            }]}
          />
        </Pressable>
      </View>
      {shouldShowDetail &&
        <View style={PaymentStyles.transactionItem3}>
          <View style={PaymentStyles.transactionTextContainer}>
            <Text style={PaymentStyles.transactionDate}>Order ID</Text>
            <Text style={PaymentStyles.transactionDate}>{item?.orderId}</Text>
          </View>
        </View>
      }
    </View>
  );
};
