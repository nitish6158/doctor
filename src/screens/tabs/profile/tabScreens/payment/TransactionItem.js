import React from 'react';
import { View, Text, Image } from 'react-native';
import { Images } from '../../../../../assets';
import { PaymentStyles } from './PaymentStyles';

export const TransactionItem = ({ amount, date, type }) => {
  const isCredit = type === 'credit';
  return (
    <View style={PaymentStyles.transactionItem}>
      
      {/* Left Side: Icon + Text */}
      <View style={PaymentStyles.transactionLeft}>
        <Image
          source={isCredit ? Images.arrow_green : Images.arrow_red}
          style={PaymentStyles.transactionIcon}
        />
        <View style={PaymentStyles.transactionTextContainer}>
          <Text
            style={[
              PaymentStyles.transactionAmount,
              { color: isCredit ? 'green' : 'red' },
            ]}>
            {isCredit ? `$ ${amount}` : `- $ ${amount}`}
          </Text>
          <Text style={PaymentStyles.transactionDate}>{date}</Text>
        </View>
      </View>

      {/* Right Arrow */}
      <Image
        source={Images.arrowRightGray}
        style={PaymentStyles.arrowRight}
      />
    </View>
  );
};
