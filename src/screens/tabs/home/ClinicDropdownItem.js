// ClinicDropdownItem.js

import React from 'react';
import { TouchableOpacity, View, Text, Image } from 'react-native';
import { Colors, Images } from '../../../assets';
import { HomeStyles } from './HomeStyles';

const ClinicDropdownItem = ({
  item,
  selectedClinicId,
  setSelectedClinicId,
  setSelectedClinicName,
  setMenuVisible,
  setGlobalClinicId,
}) => {
  if (item?.id === selectedClinicId) {
    return null;
  }

  const handlePress = () => {
    setSelectedClinicId(item?.id);
    setSelectedClinicName(item?.clinicName);
    setMenuVisible(false);
    setGlobalClinicId({
      ClinicId: item?.id,
      ClinicName: item?.clinicName,
    });
  };

  return (
    <TouchableOpacity
      onPress={handlePress}
      style={{
        borderColor: Colors.light_blue,
        paddingHorizontal: "4.5%",
        paddingVertical: "5%",
        width: "100%",
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        backgroundColor: Colors.lightblue4,
      }}
    >
      <View style={HomeStyles.dropdownIMGText}>
        <Image
          source={Images.icon_hospital}
          style={HomeStyles.iconStyle2}
        />
        <Text style={HomeStyles.speciality5}>
          {item?.clinicName}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

export default ClinicDropdownItem;
