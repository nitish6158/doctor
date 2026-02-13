import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Image,
  FlatList,
  Pressable,
  Keyboard,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import {
  Colors,
  Fonts,
  ResponsiveFont,
  WindowWidth as wp,
  WindowHeight as hp,
  opacityOfButton,
  Images,
} from '../../assets';
import { FILE_BASE_URL } from '../../Redux/config';

export const CustomDropdown = ({
  heading = 'Select',
  placeholder = 'Select',
  options = [],
  selectedValue,
  onValueChange,
  width = '95%',
  height = hp * 0.07,
  borderRadius = 16,
  backgroundColor = Colors.white,
  borderColor = Colors.borderColor2,
  textColor = Colors.black,
  style = {},
  textStyle = {},
  type = 'profile',
  containerstyle = {},
  required = false,
  editable = true,
  headingLine = true,
  borderWidth = 1,
  extraStyle,
  iconInable = true,
  isRestric = false,
  onPressForRestric = () => { },
}) => {
  const [modalVisible, setModalVisible] = useState(false);
  const getIcons = () => {
    switch (type) {
      case 'profile':
        return Images.user_icon_deactive;
      case 'Staff':
        return Images.user_icon_deactive;
      case 'country':
        return Images.icon_select_contry_deactive;
      case 'phone':
        return Images.icon_select_contry_deactive;
      case 'clinic':
        return Images.icon_select_contry_deactive;
      case 'location':
        return Images.icon_select_contry_deactive;
      case 'specialization':
        return Images.icon_user_doctor_deactive;
      case 'accountType':
        return Images.icon_accountType;
      case 'expertise':
        return Images.expertise_icon;
      default:
        return Images.user_icon_deactive;
    }
  };

  const renderOptions = (item, index) => (
    <Pressable
      style={styles.optionContainer}
      onPress={() => {
        onValueChange(
          type === 'profile'
            ? item
            : type === 'specialization'
              ? item?.specializationName
              : type === 'country'
                ? item?.name
                : type === 'clinic'
                  ? item
                  : type === 'expertise'
                    ? item // ✅ send whole expertise object (with name + color)
                    : item,
        );
        setModalVisible(false);
      }}>
      <Text style={styles.optionStyle}>
        {type === 'location'
          ? item?.locationName
          : type === 'profile'
            ? item
            : type === 'Staff'
              ? item?.roleName
              : type === 'specialization'
                ? item?.specializationName
                : type === 'country'
                  ? item?.name
                  : type === 'city'
                    ? item?.cityName
                    : type === 'phone'
                      ? `${item?.code} ${item?.name}`
                      : type === 'clinic'
                        ? item?.clinicName
                        : item?.expertiseName
                          ? item?.expertiseName
                          : item}
      </Text>

      {(options?.length === 1 || options?.length - 1 !== index) && (
        <View style={styles.saprator} />
      )}
    </Pressable>
  );

  return (
    <View style={containerstyle}>
      {headingLine && (
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Text style={styles.heading}>{heading}</Text>
          {required && <Text style={styles.heading3}>*</Text>}
        </View>
      )}
      <TouchableOpacity
        style={[
          styles.dropdownButton,
          {
            backgroundColor,
            borderRadius,
            width,
            height,
            borderColor,
            borderWidth,
          },
          style,
        ]}
        onPress={() => {
          if (editable) {
            Keyboard.dismiss();
            if (isRestric) {
              onPressForRestric();
            } else {
              setModalVisible(true);
            }
          }
        }}
        activeOpacity={1}>
        <View style={[styles.dropsownTextContainer, extraStyle]}>
          {type == 'phone' ? (
            selectedValue?.sortName ?
              <Text
                style={styles.dropdownText}
                numberOfLines={1}
                ellipsizeMode="tail"
              >{selectedCode?.sortName || '0'}</Text>
              :
              <Image
                source={Images.icon_select_contry_deactive}
                style={{
                  width: (wp * 5) / 100,
                  height: (wp * 5) / 100,
                }}
              />

          ) : (
            <Image source={getIcons()} style={styles.icon} />
          )}
          {type == 'phone' ? (
            <Text style={[styles.dropdownText, { color: textColor }, textStyle]}>
              {selectedValue?.code || placeholder}
            </Text>
          ) : (
            <Text
              numberOfLines={1}
              ellipsizeMode="tail"
              style={[styles.dropdownText, { color: textColor }, textStyle]}>
              {type === 'clinic'
                ? selectedValue?.clinicName || placeholder
                : type === 'city'
                  ? selectedValue?.cityName || placeholder
                  : type === 'Staff'
                    ? selectedValue?.roleName || placeholder
                    : selectedValue?.expertiseName
                      ? selectedValue?.expertiseName
                      : selectedValue || placeholder
              }
            </Text>
          )}
        </View>
        {iconInable && (
          <>
            {!(type == 'phone') && (
              <Image source={Images.icon_dropdown} style={styles.icon5} />
            )}
          </>
        )}
      </TouchableOpacity>
      <Modal
        visible={modalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
        presentationStyle="overFullScreen"
        statusBarTranslucent={true}>
        <Pressable
          style={styles.modalContainer}
          onPress={() => setModalVisible(false)}>
          <View
            style={{
              alignSelf: 'center',
              marginBottom: '2%',
              backgroundColor: Colors.white,
              padding: '4%',
              borderRadius: '50%',
            }}>
            <Image
              source={Images.icon_cross}
              style={{
                width: (wp * 5) / 100,
                height: (wp * 5) / 100,
                resizeMode: 'contain',
              }}
            />
          </View>
          <View style={styles.pickerContainer}>
            <FlatList
              data={options}
              renderItem={({ item, index }) => renderOptions(item, index)}
              scrollEnabled={true}
              nestedScrollEnabled={true}
              showsVerticalScrollIndicator={false}
              keyExtractor={(item, index) => index.toString()}
            />
          </View>
        </Pressable>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  dropdownButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    // borderLeftWidth: 1,
    // borderRightWidth: 1,
    // borderBottomWidth: 1,

    // borderWidth: 1,
    paddingHorizontal: (wp * 2.5) / 100,
    marginVertical: (hp * 0.5) / 100,
  },
  dropsownTextContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '60%',
  },
  dropdownText: {
    fontFamily: Fonts.Regular,
    fontSize: ResponsiveFont(14),
    lineHeight: ResponsiveFont(18),
    marginLeft: '7%',
    // backgroundColor:'red',
    width: (wp * 70) / 100,
    textAlign: 'left',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'center',
    backgroundColor: Colors.shadow,
  },
  pickerContainer: {
    width: '100%',
    backgroundColor: Colors.white,
    borderTopRightRadius: (wp * 7) / 100,
    borderTopLeftRadius: (wp * 7) / 100,
    paddingHorizontal: (wp * 5) / 100,
    paddingTop: (wp * 5) / 100,
    maxHeight: '50%',
    paddingBottom: (hp * 5) / 100,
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
    color: Colors.black,
  },
  heading3: {
    fontFamily: Fonts.Bold,
    fontSize: ResponsiveFont(20),
    lineHeight: ResponsiveFont(17.5),
    color: Colors.red2,
  },
  optionContainer: {
    width: '100%',
    backgroundColor: Colors.white,
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  optionStyle: {
    fontFamily: Fonts.SemiBold,
    fontSize: ResponsiveFont(16),
    lineHeight: ResponsiveFont(20),
    color: Colors.black,
    textAlign: 'left'
  },
  saprator: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: Colors.line,
    marginTop: 8,
  },
  optionsList: {
    maxHeight: '50%', // Limit dropdown height
  },
  icon: {
    width: (wp * 4) / 100,
    height: (wp * 4) / 100,
    resizeMode: 'contain',
  },
  icon2: {
    width: (wp * 4) / 100,
    height: (wp * 4) / 100,
    resizeMode: 'contain',
  },
  icon5: {
    width: (wp * 3) / 100,
    height: (wp * 3) / 100,
    resizeMode: 'contain',
  },
  flag: {
    width: (wp * 8) / 100,
    height: (wp * 8) / 100,
    borderRadius: (wp * 30) / 100,
  },
});
