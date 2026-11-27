import React from 'react';
import { View, Text, Image, Pressable } from 'react-native';
import { Images } from '../../../../../assets';
import { PaymentStyles } from './PaymentStyles';
import { useTranslation } from '../../../../../components/customhooks';

export const TransactionItem = ({ item, showFullDetail, shouldShowDetail }) => {
  const t = useTranslation();
  return (
    <Pressable style={{ width: '100%' }}
      onPress={() => {
        if (item?.transactionId) {
          showFullDetail(item)
        }
      }}
    >
      <View style={PaymentStyles.transactionItem}>
        <View style={PaymentStyles.transactionLeft}>
          <Image
            source={item?.credit ? Images.arrow_green : Images.arrow_red}
            style={[PaymentStyles.transactionIcon, {
              transform: [{ rotate: item?.credit ? '180deg' : '0deg' }],
            }]}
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
        {item?.transactionId && <Pressable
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
        }
      </View>
      {shouldShowDetail &&
        <View style={PaymentStyles.transactionItem3}>
          <View style={PaymentStyles.transactionTextContainer}>
            <Text style={PaymentStyles.transactionDate}>{t('OrderID')}</Text>
            <Text style={PaymentStyles.transactionDate}>{item?.orderId}</Text>
          </View>
        </View>
      }
    </Pressable>
  );
};
