import React, { useState } from 'react';
import { View, TextInput, StyleSheet, Text, TouchableOpacity, Image } from 'react-native';
import { Colors, Fonts, ResponsiveFont, WindowHeight as hp, WindowWidth as wp, Images } from '../../assets';
import { I18nManager } from 'react-native';
export const AddressInput = ({
  placeholder,
  value,
  onChangeText,
  width = '100%',
  minHeight = hp * 0.09,
  borderRadius = 16,
  borderColor = Colors.borderColor2,
  textStyles = {},
  heading,
  autocapitalize = "words",
  containerstyle = {},
  editIcon = false,
  editable = true,
  required = false

}) => {
  const [height, setHeight] = useState(minHeight);
  const [isFocused, setIsFocused] = useState(false);

  return (
    <View style={[containerstyle, { width}]}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text style={[styles.heading, textStyles]}>{heading}{required && <Text style={styles.heading2}>*</Text>}</Text>
        {editIcon &&
          <TouchableOpacity>
            <Image
              source={Images.editBlack}
              style={styles.editIcon}
              resizeMode='contain'
            />
          </TouchableOpacity>
        }
      </View>
      <View
        style={[
          styles.container,
          {
            // borderColor: borderColor,
            borderColor: isFocused ? Colors.blue : borderColor,
            borderTopWidth: isFocused ? 1 : 1,
            width:'100%',
            borderRadius,
            minHeight: height
          }]}>

        <TextInput
          placeholder={placeholder}
          value={value}
          onChangeText={onChangeText}
          onContentSizeChange={(e) =>
            setHeight(e.nativeEvent.contentSize.height)
          }
          style={[
            styles.input,
            {
              textAlign: I18nManager.isRTL ? 'right' : 'left',
              writingDirection: I18nManager.isRTL ? 'rtl' : 'ltr',
            },
            { height }
          ]}
          placeholderTextColor={Colors.placeholder_color}
          multiline
          autoCapitalize={autocapitalize}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          editable={editable}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: wp * 2.5 / 100,
    marginVertical: hp * 0.5 / 100,
    paddingVertical: wp * 3.4 / 100,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderBottomWidth: 1,
  },
  input: {
    fontSize: ResponsiveFont(14),
    fontFamily: Fonts.Regular,
    color: Colors.black,
    padding: 8
  },
  heading: {
    fontFamily: Fonts.Bold,
    fontSize: ResponsiveFont(13),
    lineHeight: ResponsiveFont(17.5),
    color: Colors.black,
  },
  heading2: {
    fontFamily: Fonts.Bold,
    fontSize: ResponsiveFont(20),
    lineHeight: ResponsiveFont(17.5),
    color: Colors.red2
  },
  editIcon: {
    width: wp * 5 / 100,
    height: wp * 5 / 100
  },
});
