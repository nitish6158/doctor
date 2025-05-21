import React, {useState} from 'react';
import {
  TextInput,
  View,
  TextInputProps,
  StyleSheet,
  TextStyle,
  Image,
  ImageSourcePropType,
  TouchableOpacity,
  Text,
} from 'react-native';
import { Colors,Fonts } from '../assets';
import {
  fontScale,
  horizontalMarginScale,
  horizontalScale,
  radiusScale,
  verticalMarginScale,
  verticalScale,
} from '../utility/DimensionConstant';
import { Images } from '../assets';
interface CustomTextInputProps extends TextInputProps {
  icon?: ImageSourcePropType[]; // Accepts an image for the icon
  Righticon?: ImageSourcePropType[]; // Accepts an image for the icon
  inputStyle?: TextStyle;
  containerStyle?: any; // Custom styling for the TextInput
  onRightIconPress?: () => void;
  eyeicon: any;
  countrycode: any;
  countrycodeicon: any;
}

const CustomTextInput: React.FC<CustomTextInputProps> = ({
  icon,
  inputStyle,
  containerStyle,
  Righticon,
  onRightIconPress,
  eyeicon,
  ...props
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const [icon1, setIcon1] = useState(icon ? icon[1] : undefined);
  const [icon0, setIcon0] = useState(icon ? icon[0] : undefined);
  const [show, setShow] = useState(eyeicon ? true : false);
  const FILE_BASE_URL = 'http://72.167.33.207:3030';
  return (
    <View
      style={[
        styles.container,
        containerStyle,
        {borderBottomColor: isFocused ? Colors.font_blue : Colors.borderColor2},
        {borderRightColor: isFocused ? Colors.font_blue : Colors.borderColor2},
        {borderLeftColor: isFocused ? Colors.font_blue : Colors.borderColor2},
        {borderTopColor: isFocused ? Colors.font_blue : Colors.borderColor2},
        {borderBottomWidth: isFocused ? 1 : 1.5},
        {borderTopWidth: isFocused ? 1 : 0.1},
      ]}>
      {props.countrycode && (
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            marginRight: verticalScale(10),
          }}>
          <Image
            source={{uri: FILE_BASE_URL + props.countrycodeicon}}
            style={styles.iconcountry}
          />
          <Text style={styles.countrytext}>{props.countrycode}</Text>
          <View style={styles.sepretorLine} />
        </View>
      )}
      {icon && (
        <Image source={isFocused ? icon[0] : icon[1]} style={styles.icon} />
      )}
      <TextInput
        style={[styles.input, inputStyle]}
        placeholderTextColor={Colors.light_gray}
        secureTextEntry={show}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        {...props}
      />
      {Righticon && (
        <TouchableOpacity onPress={onRightIconPress}>
          <Image
            source={isFocused ? Righticon[0] : Righticon[1]}
            style={styles.icon}
          />
        </TouchableOpacity>
        //  <Image source={isFocused ? Righticon[0] : Righticon[1]} style={styles.icon} />
      )}
      {eyeicon && (
        <TouchableOpacity onPress={() => setShow(!show)}>
          <Image
            source={show ? Images.icon_eye_open : Images.icon_eye_close}
            style={styles.icon}
          />
        </TouchableOpacity>
        //  <Image source={isFocused ? Righticon[0] : Righticon[1]} style={styles.icon} />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRightWidth: 1,
    borderLeftWidth: 1,
    borderRadius: radiusScale(15),
    paddingHorizontal: verticalScale(12),
    paddingVertical: verticalScale(10),
    borderBottomColor: Colors.red,
    backgroundColor: Colors.white,
    // marginVertical: verticalMarginScale(5),
  },
  icon: {
    width: verticalScale(20),
    height: verticalScale(20),
    marginRight: 8,
    resizeMode: 'contain',
  },
  iconcountry: {
    width: 30,
    height: 30,
    marginRight: 8,

    borderRadius: 15,
  },
  icon1: {
    width: verticalScale(35),
    height: verticalScale(35),
    marginRight: 8,
    resizeMode: 'contain',
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: '#000',
    paddingVertical: verticalScale(10),
  },
  countrytext: {
    fontSize: fontScale(14),
    fontFamily: Fonts.Medium,
    color: Colors.black,
  },
  sepretorLine: {
    width: horizontalScale(2),
    backgroundColor: '#949494',
    height: verticalScale(40),
    marginHorizontal: horizontalMarginScale(10),
  },
});

export default CustomTextInput;
