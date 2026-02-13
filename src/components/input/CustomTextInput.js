import React, { useState, useRef } from 'react';
import {
  View,
  TextInput,
  StyleSheet,
  Image,
  Text,
  TouchableOpacity,
  UIManager,
  findNodeHandle,
  Platform,
} from 'react-native';
import {
  Colors,
  Fonts,
  ResponsiveFont,
  WindowHeight as hp,
  WindowWidth as wp,
} from '../../assets';
import { Images } from '../../assets/Images';
import { I18nManager } from 'react-native';
import { useTranslation } from '../customhooks';
export const CustomTextInput = ({
  placeholder,
  value,
  onChangeText,
  type = 'text', // 'email', 'password', 'phone', 'text','userName'
  width = '95%',
  height = hp * 0.07,
  borderRadius = 16,
  borderColor = Colors.borderColor2,
  textStyles = {},
  heading,
  required = false,
  isForgotPasswordVisible = false,
  isPaypal = false,
  onPressForgotpassword = () => { },
  onPressSelectExpertise = () => { },
  onPressCreateAccount = () => { },
  ForgotText = 'Forgot Password',
  paypaltext = 'Create Paypal',
  isInvalidCredentails = false,
  editIcon = false,
  editable = true,
  onPressEditIcon,
  icon = true,
  marginVertical = '2%',
  customstyles = {},
  calledFromExpertise,
  textValue,
  expertiseColor,
  scrollRef,
  deleteIconEnable = false,
  onPressDelete = () => { },
  calledFrom = '',
  ...rest
}) => {
  const t = useTranslation();
  const inputWrapperRef = useRef(null);
  const [isFocused, setIsFocused] = useState(false);
  const [secureText, setSecureText] = useState(
    type === 'password' ? true : false,
  );

  const getIcons = () => {
    switch (type) {
      case 'userName':
        return isFocused ? Images.user_icon_active : Images.user_icon_deactive;
      case 'email':
        return isFocused
          ? Images.icon_email_active
          : Images.icon_email_deactive;
      case 'password':
        return isFocused ? Images.icon_lock_active : Images.icon_lock_deactive;
      case 'phone':
        return isFocused
          ? Images.icon_mobile_active
          : Images.icon_mobile_deactive;
      case 'fees':
        return isFocused
          ? Images.icon_user_doctor_active
          : Images.icon_user_doctor_deactive;
      case 'text':
        return isFocused ? Images.user_icon_active : Images.user_icon_deactive;
      case 'experience':
        return isFocused
          ? Images.experience_active
          : Images.experience_deactive;
      default:
        return isFocused ? Images.user_icon_active : Images.user_icon_deactive;
    }
  };
  const handleFocus = () => {
    setIsFocused(true);
    if (calledFrom !== 'account')
      if (inputWrapperRef.current && scrollRef?.current?.scrollToPosition) {
        const handle = findNodeHandle(inputWrapperRef.current);
        if (handle) {
          UIManager.measureInWindow(handle, (x, y, width, height) => {
            scrollRef.current.scrollToPosition(0, y - 100, true);
          });
        }
      }
  };

  return (
    <View ref={inputWrapperRef} style={[{ marginVertical }, customstyles]}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          {heading && (
            <Text style={[styles.heading, { textStyles }]}>{heading}</Text>
          )}
          {required && <Text style={styles.heading2}>*</Text>}
        </View>
        {editIcon && (
          <Image
            source={Images.editBlack}
            style={styles.editIcon}
            resizeMode="contain"
          />
        )}
      </View>
      <View
        style={[
          styles.container,
          {
            borderColor: isInvalidCredentails
              ? Colors.red2
              : isFocused
                ? Colors.blue
                : calledFromExpertise
                  ? expertiseColor // ✅ give priority when from Expertise
                  : borderColor,
            borderTopWidth: isFocused ? 1 : 1,
            width,
            height,
            borderRadius,
          },
        ]}>
        {icon && <Image source={getIcons()} style={styles.icon} />}
        <TextInput
          style={[
            styles.input,
            {
              textAlign: I18nManager.isRTL ? 'right' : 'left',
              writingDirection: I18nManager.isRTL ? 'rtl' : 'ltr',
            },
          ]}
          placeholder={placeholder ?placeholder : t('Enter') }
          value={value}
          secureTextEntry={secureText}
          onChangeText={onChangeText}
          editable={editable}
          // keyboardType={
          //   type === 'phone' || type === 'experience' || type === 'fees'
          //     ?
          //     'phone-pad'
          //     :
          //     type === 'email'
          //       ?
          //       'email-address'
          //       :
          //       'default'
          // }
          keyboardType={
            type === 'phone' || type === 'experience'
              ? 'phone-pad'
              : type === 'fees'
                ? 'numeric'
                : type === 'email'
                  ? 'email-address'
                  : 'default'
          }
          onFocus={handleFocus}
          onBlur={() => setIsFocused(false)}
          placeholderTextColor={Colors.placeholder_color}
          autoCapitalize={
            type === 'email' || type === 'userName' ? 'none' : 'sentences'
          }
          {...rest}
        />
        {type === 'password' && (
          <TouchableOpacity onPress={() => setSecureText(!secureText)}>
            <Image
              source={secureText ? Images.icon_eye_close : Images.icon_eye_open}
              style={styles.eyeIcon}
            />
          </TouchableOpacity>
        )}
        {deleteIconEnable && (
          <TouchableOpacity onPress={onPressDelete}>
            <Image source={Images.icon_delete} style={styles.eyeIcon} />
          </TouchableOpacity>
        )}
      </View>
      {isForgotPasswordVisible && (
        <View style={styles.forgotText}>
          <TouchableOpacity onPress={onPressForgotpassword}>
            <Text style={styles.subBoldText}>{ForgotText}</Text>
          </TouchableOpacity>
        </View>
      )}
      {isForgotPasswordVisible && (
        <View style={styles.forgotText}>
          <TouchableOpacity onPress={onPressForgotpassword}>
            <Text style={styles.subBoldText}>{ForgotText}</Text>
          </TouchableOpacity>
        </View>
      )}
      {/* {calledFromExpertise &&
        <View style={styles.forgotText}>
          <TouchableOpacity onPress={onPressSelectExpertise}>
            <Text style={[styles.subBoldText,{color:expertiseColor}]}>{textValue}</Text>
          </TouchableOpacity>
        </View>
      } */}
      {isPaypal && (
        <View style={styles.forgotText}>
          <TouchableOpacity onPress={onPressCreateAccount}>
            <Text style={styles.subBoldTextPaypal}>{paypaltext}</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderBottomWidth: 1,
    paddingHorizontal: (wp * 2.5) / 100,
    marginVertical: (hp * 0.5) / 100,
  },
  icon: {
    width: (wp * 4) / 100,
    height: (wp * 4) / 100,
    marginRight: (wp * 2.5) / 100,
    resizeMode: 'contain',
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
    lineHeight: ResponsiveFont(17.5),
    color: Colors.black,
  },
  heading2: {
    fontFamily: Fonts.Bold,
    fontSize: ResponsiveFont(20),
    lineHeight: ResponsiveFont(17.5),
    color: Colors.red2,
  },
  eyeIcon: {
    width: (wp * 4.6) / 100,
    height: (wp * 4.6) / 100,
    resizeMode: 'contain',
  },
  subBoldText: {
    fontFamily: Fonts.Bold,
    fontSize: ResponsiveFont(14),
    color: Colors.font_blue,
  },
  subBoldTextPaypal: {
    fontFamily: Fonts.Regular,
    fontSize: ResponsiveFont(12),
    color: Colors.font_blue,
  },
  forgotText: {
    alignItems: 'flex-end',
  },
  editIcon: {
    width: (wp * 5) / 100,
    height: (wp * 5) / 100,
    // marginRight: wp * 5 / 100,
  },
});
