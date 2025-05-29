import React, { useState, useEffect } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, Modal, FlatList, Pressable, Image
} from 'react-native';
import {
  Colors, Fonts, ResponsiveFont, WindowWidth as wp, WindowHeight as hp, Images
} from '../../assets';

export const MultiSelectDropdown = ({
  heading = "Select Options",
  placeholder = "Select",
  options = [],
  selectedItems = [],
  onSelectionChange,
  width = '100%',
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
}) => {
  const [modalVisible, setModalVisible] = useState(false);
  const [localSelection, setLocalSelection] = useState(selectedItems || []);

  // Sync when props.selectedItems change
  useEffect(() => {
    setLocalSelection(selectedItems || []);
  }, [selectedItems]);

  const toggleSelection = (itemName) => {
    if (localSelection.includes(itemName)) {
      setLocalSelection(localSelection.filter(name => name !== itemName));
    } else {
      setLocalSelection([...localSelection, itemName]);
    }
  };

  const renderOptions = ({ item }) => {
    const itemName = item?.fullName || item;
    const isSelected = localSelection.includes(itemName);

    return (
      <TouchableOpacity
        style={styles.optionContainer}
        onPress={() => toggleSelection(itemName)}
      >
        <View style={styles.optionRow}>
          <Image
            source={isSelected ? Images.icon_checkbox_enable : Images.icon_checkbox}
            style={styles.icon}
          />
          <Text style={styles.optionStyle}>{itemName}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={containerStyle}>
      {headingLine && (
        <View style={{ flexDirection: "row", alignItems: 'center' }}>
          <Text style={styles.heading}>{heading}</Text>
          {required && <Text style={styles.heading3}>*</Text>}
        </View>
      )}

      <TouchableOpacity
        style={[
          styles.dropdownButton,
          { backgroundColor, borderRadius, width, height, borderColor, borderWidth },
          style,
        ]}
        onPress={() => editable && setModalVisible(true)}
        activeOpacity={1}
      >
        <View style={[styles.dropsownTextContainer, extraStyle]}>
          <Text style={[styles.dropdownText, { color: textColor }, textStyle]}>
            {localSelection.length > 0 ? localSelection.join(', ') : placeholder}
          </Text>
        </View>
        <Image source={Images.icon_dropdown} style={styles.icon2} />
      </TouchableOpacity>

      <Modal
        visible={modalVisible}
        transparent={true}
        animationType='fade'
        onRequestClose={() => setModalVisible(false)}
        presentationStyle="overFullScreen"
        statusBarTranslucent={true}
      >
        <Pressable style={styles.modalContainer} onPress={() => setModalVisible(false)}>
          <Pressable style={styles.pickerContainer}>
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
                onSelectionChange(localSelection); // 🚀 Send string array up
                setModalVisible(false);
              }}
            >
              <Text style={styles.confirmText}>Confirm</Text>
            </TouchableOpacity>
          </Pressable>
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
    paddingHorizontal: wp * 2.5 / 100,
    marginVertical: hp * 0.5 / 100,
  },
  dropsownTextContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '80%',
  },
  dropdownText: {
    fontFamily: Fonts.Regular,
    fontSize: ResponsiveFont(14),
    marginLeft: '2%',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.shadow,
  },
  pickerContainer: {
    width: '90%',
    backgroundColor: Colors.white,
    borderRadius: wp * 3 / 100,
    paddingHorizontal: wp * 2 / 100,
    paddingVertical: wp * 2 / 100,
    maxHeight: '60%',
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
    marginVertical: '0.5%',
    paddingVertical: wp * 3 / 100,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  optionStyle: {
    fontFamily: Fonts.Bold,
    fontSize: ResponsiveFont(18),
    lineHeight: ResponsiveFont(24),
    color: Colors.black,
    marginLeft: 10,
  },
  icon: {
    width: (wp * 5) / 100,
    height: (wp * 5) / 100,
    resizeMode: 'contain',
  },
  icon2: {
    width: (wp * 4) / 100,
    height: (wp * 4) / 100,
    resizeMode: 'contain',
  },
  confirmButton: {
    marginTop: 10,
    backgroundColor: Colors.blue,
    padding: 10,
    borderRadius: 10,
    alignItems: 'center',
  },
  confirmText: {
    fontFamily: Fonts.Bold,
    fontSize: ResponsiveFont(16),
    color: Colors.white,
  },
});
