import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  FlatList,
  Pressable,
  Image,
  Keyboard,
} from 'react-native';
import {
  Colors,
  Fonts,
  ResponsiveFont,
  WindowWidth as wp,
  WindowHeight as hp,
  Images,
} from '../../assets';
import { useTranslation } from '../customhooks';

export const MultiSelectDropdown = ({
  heading = 'Select Options',
  placeholder = 'Select',
  options = [],
  selectedItems = [],
  onSelectionChange,
  width = '95%',
  height = hp * 0.07,
  borderRadius = 16,
  backgroundColor = Colors.white,
  borderColor = Colors.borderColor2,
  textColor = Colors.black,
  style = {},
  textStyle = {},
  containerStyle = {},
  required = false,
  editable = true,
  headingLine = true,
  borderWidth = 1,
  extraStyle,
  type = 'language',
}) => {
  const t = useTranslation()
  const [modalVisible, setModalVisible] = useState(false);
  const [localSelection, setLocalSelection] = useState(selectedItems || []);

  useEffect(() => {
    setLocalSelection(selectedItems || []);
  }, [selectedItems]);

  const toggleSelection = item => {
    const itemName =
      item?.fullName || item?.cityName || item?.expertiseName || item;

    if (type === 'expertise') {
      // handle expertise as object (preserve color)
      const exists = localSelection.find(sel => sel.expertiseName === itemName);
      if (exists) {
        setLocalSelection(
          localSelection.filter(sel => sel.expertiseName !== itemName),
        );
      } else {
        setLocalSelection([
          ...localSelection,
          {
            expertiseName: itemName,
            color: item?.color || Colors.black, // preserve color
          },
        ]);
      }
    } else if (type === 'languages') {
      if (localSelection.includes(itemName)) {
        setLocalSelection(localSelection.filter(name => name !== itemName));
      } else {
        const updated = [...localSelection, itemName];
        setLocalSelection(updated);
        onSelectionChange(updated);
      }
    }
    else {
      // existing behavior for other dropdowns
      if (localSelection.includes(itemName)) {
        setLocalSelection(localSelection.filter(name => name !== itemName));
      } else {
        setLocalSelection([...localSelection, itemName]);
      }
    }
  };

  const renderOptions = ({ item, index }) => {
    const itemName =
      item?.fullName || item?.cityName || item?.expertiseName || item;

    let isSelected;
    if (type === 'expertise') {
      isSelected = localSelection.some(sel => sel.expertiseName === itemName);
    } else {
      isSelected = localSelection.includes(itemName);
    }

    return (
      <Pressable
        style={styles.optionContainer}
        onPress={() => toggleSelection(item)}>
        <View style={styles.optionRow}>
          <Image
            source={
              isSelected ? Images.icon_checkbox_enable : Images.icon_checkbox
            }
            style={styles.icon}
          />
          <Text
            style={[styles.optionStyle, { color: item?.color || Colors.black }]}>
            {itemName}
          </Text>
        </View>
        {options.length - 1 !== index && <View style={styles.saprator} />}
      </Pressable>
    );
  };

  return (
    <View style={containerStyle}>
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
            setModalVisible(true);
            console.log(options);
          }
        }}
        activeOpacity={1}>
        <View style={[styles.dropsownTextContainer, extraStyle]}>
          <Image
            source={
              type == 'city'
                ? Images.icon_select_contry_deactive
                : Images.user_icon_deactive
            }
            style={styles.icon}
          />
          <Text
            numberOfLines={1}
            ellipsizeMode="tail"
            style={[styles.dropdownText, { color: textColor }, textStyle]}>
            {localSelection?.length > 0
              ? type === 'expertise'
                ? localSelection.map(sel => sel.expertiseName).join(', ')
                : localSelection.join(', ')
              : placeholder}
          </Text>
        </View>
        <Image source={Images.icon_dropdown} style={styles.icon2} />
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
          <View style={styles.closeIconContainer}>
            <Image source={Images.icon_cross} style={styles.closeIcon} />
          </View>
          <View style={styles.pickerContainer}>
            <FlatList
              data={options}
              renderItem={renderOptions}
              scrollEnabled
              nestedScrollEnabled
              showsVerticalScrollIndicator={false}
              keyExtractor={(item, index) => index.toString()}
            />
            <TouchableOpacity
              style={styles.confirmButton}
              onPress={() => {
                onSelectionChange(localSelection);
                setModalVisible(false);
              }}>
              <Text style={styles.confirmText}>{t('Confirm')}</Text>
            </TouchableOpacity>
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
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  optionStyle: {
    fontFamily: Fonts.SemiBold,
    fontSize: ResponsiveFont(16),
    lineHeight: ResponsiveFont(20),
    color: Colors.black,
    marginLeft: 10,
  },
  icon: {
    width: (wp * 4) / 100,
    height: (wp * 4) / 100,
    resizeMode: 'contain',
  },
  icon2: {
    width: (wp * 3) / 100,
    height: (wp * 3) / 100,
    resizeMode: 'contain',
  },
  saprator: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: Colors.line,
    marginTop: 8,
  },
  confirmButton: {
    marginTop: 10,
    backgroundColor: Colors.blue,
    padding: 10,
    borderRadius: 10,
    alignItems: 'center',
    width: '95%',
    alignSelf: 'center',
  },
  confirmText: {
    fontFamily: Fonts.Bold,
    fontSize: ResponsiveFont(16),
    color: Colors.white,
  },
  closeIconContainer: {
    alignSelf: 'center',
    marginBottom: '2%',
    backgroundColor: Colors.white,
    padding: '4%',
    borderRadius: (wp * 10) / 100,
  },
  closeIcon: {
    width: (wp * 5) / 100,
    height: (wp * 5) / 100,
    resizeMode: 'contain',
  },
});
