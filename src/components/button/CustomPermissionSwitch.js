// components/input/CustomPermissionSwitch.js

import React from 'react';
import { View, Text, Switch, StyleSheet } from 'react-native';
import { Colors, Fonts, ResponsiveFont } from '../../assets'; // Update the path as per your project

const CustomPermissionSwitch = ({
  label,
  value,
  onValueChange,
  containerStyle = {},
  disabled = false,
}) => {
  return (
    <View style={[styles.container, containerStyle]}>
      <Text style={styles.label}>{label}</Text>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: Colors.gray2, true: Colors.primary }}
        thumbColor={value ? Colors.white : Colors.light_gray3}
        disabled={disabled}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: '1.5%',
    backgroundColor:'red'
    
  },
  label: {
    fontFamily: Fonts.Regular,
    fontSize: ResponsiveFont(13),
    color: Colors.black,
  },
});

export default CustomPermissionSwitch;
