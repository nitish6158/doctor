
import React from 'react';
import { TouchableOpacity, View, Text, Image } from 'react-native';
import { Colors, Images } from '../../../../assets';
import { HomeStyles } from '../HomeStyles';
import { WindowWidth as wp } from '../../../../assets';
const ClinicDropdownItem = ({
  item,
  selectedClinicId,
  onSelectClinic,
}) => {
  if (item?.id === selectedClinicId) {
    return null;
  }


  return (
    <TouchableOpacity
      onPress={() => onSelectClinic(item)}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.lightblue4,
        paddingHorizontal: '5%',
        paddingVertical: '7.2%',
        width: (wp * 55) / 100,
        justifyContent: 'space-between',
        borderRadius: 10,
        borderTopWidth:0.5,
        borderTopColor:Colors.line,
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
