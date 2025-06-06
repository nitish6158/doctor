// ClinicDropdownItem.js

import React from 'react';
import { TouchableOpacity, View, Text, Image } from 'react-native';
import { Colors, Images } from '../../../assets';
import { HomeStyles } from './HomeStyles';

const ClinicDropdownItem = ({
  item,
  selectedClinicId,
  onSelectClinic ,
}) => {
  if (item?.id === selectedClinicId) {
    return null;
  }


  return (
    <TouchableOpacity
      onPress={() => onSelectClinic(item)}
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
