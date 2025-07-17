import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, Platform, Alert } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import moment from 'moment';
import { Colors } from '../../assets';
import { useTranslation } from '../customhooks';

export const TimePicker = ({
  value,
  onChange,
  label = "Select Time",
  width = '48%',
  minTime = null,
  editable = true,
  disablePastTime = false,
  selectedDate = null,

}) => {
  const [show, setShow] = useState(false);
  const [selectedTime, setSelectedTime] = useState(value ? moment(value, 'HH:mm').toDate() : new Date());
  const t = useTranslation();

  useEffect(() => {
    if (value) {
      const parsed = moment(value, 'HH:mm').toDate();
      setSelectedTime(parsed);
    }
  }, [value]);

  const handleChange = (event, date) => {
    setShow(false);
    if (date) {
      const formattedTime = moment(date).format('HH:mm');

      if (formattedTime === value) return;

      // Prevent same start and end time
      if (minTime && formattedTime === minTime) {
        Alert.alert(t('InvalidTime'), `${t('StartTimeAndEndTimeCannotBeSame')}`);
        return;
      }

      // Prevent selecting time before minTime
      if (minTime && moment(date).isBefore(moment(minTime, 'HH:mm'))) {
        Alert.alert(t('InvalidTime'), `${t('SelectTimeAfter')} ${minTime}`);
        return;
      }

      // ✅ NEW: Prevent selecting past time if flag is true
      if (disablePastTime && selectedDate) {
        const selectedDateTime = moment(`${selectedDate} ${moment(date).format('HH:mm')}`, 'YYYY-MM-DD HH:mm');
        if (selectedDateTime.isBefore(moment())) {
          Alert.alert(t('InvalidTime'), t('CannotSelectPastTime'));
          return;
        }
      }


      setSelectedTime(date);
      onChange && onChange(formattedTime);
    }
  };

  return (
    <View style={{ width }}>
      <Text style={{ marginBottom: 6, color: Colors.black }}>{label}</Text>
      <TouchableOpacity
        onPress={() => setShow(true)}
        style={{
          borderWidth: 1.5,
          borderColor: Colors.light_blue2,
          padding: 12,
          borderRadius: 10,
          backgroundColor: Colors.white
        }}
        disabled={!editable}
      >
        <Text style={{ color: Colors.black }}>
          {value || 'HH:MM'}
        </Text>
      </TouchableOpacity>

      {show && (
        <DateTimePicker
          value={selectedTime}
          mode="time"
          is24Hour={true}
          onChange={handleChange}
          display={Platform.OS === 'ios' ? 'spinner' : 'spinner'}
        />
      )}
    </View>
  );
};
