import React, { useState,useEffect } from 'react';
import { View, TextInput, StyleSheet, Image, Text, TouchableOpacity } from 'react-native';
import { Colors, Fonts, ResponsiveFont, WindowHeight as hp, WindowWidth as wp } from '../../assets';
import { Images } from '../../assets/Images';
import { I18nManager } from 'react-native';

export const CustomAmountInput = ({
  placeholder = 'Enter Amount',
  value ,
  onChangeText,
  width = '95%',
  height = hp * 0.07,
  borderRadius = 16,
  borderColor = Colors.borderColor2,
  heading,
  required = false,
  isInvalidAmount = false,
  icon = true,
  marginVertical = '2%',
  editable=true
}) => {
  useEffect(()=>{
      console.log(value)
  },[value])
  const [isFocused, setIsFocused] = useState(false);

  const handleAmountChange = (text) => {
    // Allow only numbers and optional decimal point
    const formattedText = text.replace(/[^0-9.]/g, '');
    onChangeText(formattedText);
  };

  return (
    <View style={{ marginVertical }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View style={{ flexDirection: "row", alignItems: 'center' }}>
          {heading && <Text style={[styles.heading]}>{heading}</Text>}
          {required && <Text style={styles.heading2}>*</Text>}
        </View>
      </View>

      <View style={[
        styles.container,
        {
          borderColor: isInvalidAmount ? Colors.red2 : isFocused ? Colors.blue : borderColor,
          width,
          height,
          borderRadius
        }
      ]}>
        {icon && (
          <Image
            source={isFocused ? Images.rupee_icon_active : Images.rupee_icon_deactive}
            style={styles.icon}
            resizeMode='contain'
          />
        )}
        <TextInput
          style={[
            styles.input,
            {
              textAlign: I18nManager.isRTL ? 'right' : 'left',
              writingDirection: I18nManager.isRTL ? 'rtl' : 'ltr',
            }
          ]}
          placeholder={placeholder}
          value={value ? String(value) : ''}
          keyboardType="decimal-pad"
          onChangeText={handleAmountChange}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholderTextColor={Colors.placeholder_color}
          editable={editable}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    // borderLeftWidth: 1,
    // borderRightWidth: 1,
    // borderBottomWidth: 1,
    borderWidth:1,
    paddingHorizontal: wp * 2.5 / 100,
    marginVertical: hp * 0.5 / 100,
  },
  icon: {
    width: (wp * 4.6) / 100,
    height: (wp * 4.6) / 100,
    marginRight: wp * 2.5 / 100,
  },
  input: {
    flex: 1,
    fontSize: ResponsiveFont(14),
    fontFamily: Fonts.Regular,
    color: Colors.black,
  },
  heading: {
    fontFamily: Fonts.Bold,
    fontSize: ResponsiveFont(13),
    color: Colors.black
  },
  heading2: {
    fontFamily: Fonts.Bold,
    fontSize: ResponsiveFont(20),
    color: Colors.red2
  },
});
