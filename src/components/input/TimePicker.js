import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Platform,
  Alert,
  Modal,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import moment from 'moment';
import { Colors } from '../../assets';
import { useTranslation } from '../customhooks';
import { useSelector } from 'react-redux';
import { useLanguage } from '../../context/LanguageContext';
export const TimePicker = ({
  value,
  onChange,
  label = 'Select Time',
  width = '48%',
  minTime = null,
  editable = true,
  disablePastTime = false,
  selectedDate = null,
}) => {
  const t = useTranslation();
  const { appLanguage } = useLanguage();
  const iosLocale =
    appLanguage === 'AR' ? 'ar_EG' :
      appLanguage === 'FN' ? 'fr_FR' :
        'en_GB';

  const [show, setShow] = useState(false);
  const [tempTime, setTempTime] = useState(
    value ? moment(value, 'HH:mm').toDate() : new Date()
  );
  const handleCancel = () => {
    // Reset tempTime back to original value
    if (value) {
      setTempTime(moment(value, 'HH:mm').toDate());
    } else {
      setTempTime(new Date());
    }
    setShow(false);
  };

  useEffect(() => {
    if (value) {
      setTempTime(moment(value, 'HH:mm').toDate());
    }
  }, [value]);

  const validateAndConfirm = date => {
    const formattedTime = moment(date).format('HH:mm');

    if (minTime && formattedTime === minTime) {
      Alert.alert(t('InvalidTime'), t('StartTimeAndEndTimeCannotBeSame'));
      return;
    }

    if (minTime && moment(date).isBefore(moment(minTime, 'HH:mm'))) {
      Alert.alert(t('InvalidTime'), `${t('SelectTimeAfter')} ${minTime}`);
      return;
    }

    if (disablePastTime && selectedDate) {
      const selectedDateTime = moment(
        `${selectedDate} ${formattedTime}`,
        'YYYY-MM-DD HH:mm'
      );
      if (selectedDateTime.isBefore(moment())) {
        Alert.alert(t('InvalidTime'), t('CannotSelectPastTime'));
        return;
      }
    }

    onChange && onChange(formattedTime);
    setShow(false);
  };

  return (
    <View style={{ width }}>
      <Text style={{ marginBottom: 6, color: Colors.black ,textAlign:'left'}}>{label}</Text>

      <TouchableOpacity
        onPress={() => editable && setShow(true)}
        disabled={!editable}
        style={{
          borderWidth: 1.5,
          borderColor: Colors.light_blue2,
          padding: 12,
          borderRadius: 10,
          backgroundColor: Colors.white,
        }}
      >
        <Text style={{ color: Colors.black }}>
          {value || 'HH:MM'}
        </Text>
      </TouchableOpacity>

      {/* ANDROID */}
      {show && Platform.OS === 'android' && (
        <DateTimePicker
          value={tempTime}
          mode="time"
          is24Hour={true}
          display="spinner"
          onChange={(event, date) => {
            setShow(false);
            if (date) validateAndConfirm(date);
          }}
        />
      )}

      {/* IOS */}
      {Platform.OS === 'ios' && (
        <Modal
          transparent
          animationType="slide"
          visible={show}
          onRequestClose={() => setShow(false)}
        >
          <TouchableOpacity
            activeOpacity={1}
            onPress={handleCancel}
            style={{
              flex: 1,
              justifyContent: 'flex-end',
              backgroundColor: 'rgba(0,0,0,0.4)',
            }}
          >

            <TouchableOpacity activeOpacity={1}>
              <View
                style={{
                  backgroundColor: '#fff',
                  padding: 20,
                  borderTopLeftRadius: 16,
                  borderTopRightRadius: 16,
                }}
              >
                <DateTimePicker
                  value={tempTime}
                  mode="time"
                  display="spinner"
                  is24Hour={true}
                  locale={iosLocale}
                  onChange={(event, date) => {
                    if (date) setTempTime(date);
                  }}
                />



                <View style={{ flexDirection: 'row', marginTop: 16 }}>
                  <TouchableOpacity
                    onPress={handleCancel}
                    style={{
                      flex: 1,
                      padding: 14,
                      marginRight: 8,
                      borderRadius: 10,
                      borderWidth: 1,
                      borderColor: Colors.blue,
                      alignItems: 'center',
                    }}
                  >
                    <Text style={{ color: Colors.blue, fontWeight: '600' }}>
                      {t('Cancel')}
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={() => validateAndConfirm(tempTime)}
                    style={{
                      flex: 1,
                      padding: 14,
                      backgroundColor: Colors.blue,
                      borderRadius: 10,
                      alignItems: 'center',
                    }}
                  >
                    <Text style={{ color: Colors.white, fontWeight: '600' }}>
                      {t('Done')}
                    </Text>
                  </TouchableOpacity>
                </View>


              </View>
            </TouchableOpacity>

          </TouchableOpacity>
        </Modal>
      )}
    </View>
  );
};
