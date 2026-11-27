import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Platform,
  StyleSheet,
  Image,
  Modal,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import moment from 'moment';
import {
  Colors,
  Fonts,
  Images,
  WindowWidth as wp,
  ResponsiveFont,
} from '../../assets';
import { useTranslation } from '../customhooks';

export const CustomDateInput = ({
  placeholder = 'DD-MM-YYYY',
  onDateChange,
  value,
  editable = true,
  width = '48%',
  marginVertical,
  icon = 'calender',
  paddingVertical = '0%',
  borderRadius = 10,
  minimumDate,
  maximumDate,
}) => {
  const t = useTranslation();
  const [show, setShow] = useState(false);
  const [iosTempDate, setIosTempDate] = useState(null);
  const parsedDate =
    value && moment(value, 'DD-MM-YYYY').isValid()
      ? moment(value, 'DD-MM-YYYY').toDate()
      : new Date();

  const handleDateSelect = (event, selectedDate) => {
    setShow(false);

    if (event.type === 'dismissed') return;

    if (selectedDate) {
      const formatted = moment(selectedDate).format('DD-MM-YYYY');
      onDateChange && onDateChange(formatted);
    }
  };

  const clearDate = () => {
    onDateChange && onDateChange('');
  };
  const openIOSPicker = () => {
    setIosTempDate(parsedDate);
    setShow(true);
  };
  
  return (
    <View
      style={[
        styles.container,
        { width, marginVertical, paddingVertical, borderRadius },
      ]}>
      <TouchableOpacity
        style={styles.iconWrapper}
        onPress={() =>
          editable &&
          (Platform.OS === 'ios' ? openIOSPicker() : setShow(true))
        }>
        <Image
          source={icon === 'calender' ? Images.icon_celender : Images.time2}
          style={styles.icon}
        />
      </TouchableOpacity>

      <TouchableOpacity
        style={{ flex: 1 }}
        onPress={() =>
          editable &&
          (Platform.OS === 'ios' ? openIOSPicker() : setShow(true))
        }>
        <Text style={styles.input}>{value || placeholder}</Text>
      </TouchableOpacity>

      {value && editable ? (
        <TouchableOpacity onPress={clearDate} style={styles.iconWrapper}>
          <Image source={Images.cross_icon} style={styles.icon} />
        </TouchableOpacity>
      ) : null}

      {/* ANDROID */}
      {show && Platform.OS === 'android' && (
        <DateTimePicker
          value={parsedDate}
          mode="date"
          display="default"
          onChange={handleDateSelect}
          minimumDate={minimumDate}
          maximumDate={maximumDate}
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
            onPress={() => setShow(false)}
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
                  value={iosTempDate || parsedDate}
                  mode="date"
                  display="spinner"
                  minimumDate={minimumDate}
                  maximumDate={maximumDate}
                  onChange={(event, date) => {
                    if (date) {
                      setIosTempDate(date);
                      const formatted = moment(date).format('DD-MM-YYYY');
                      onDateChange && onDateChange(formatted);
                    }
                  }}
                  style={{ alignSelf: 'center' }}
                />

                <TouchableOpacity
                  onPress={() => {
                    const finalDate = iosTempDate || parsedDate;
                    const formatted =
                      moment(finalDate).format('DD-MM-YYYY');
                    onDateChange && onDateChange(formatted);
                    setShow(false);
                  }}
                  style={{
                    marginTop: 16,
                    padding: 14,
                    backgroundColor: Colors.blue,
                    borderRadius: 10,
                    alignItems: 'center',
                  }}
                >
                  <Text style={{ color: Colors.white, fontWeight: '600' }}>{t('Done')}</Text>
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          </TouchableOpacity>
        </Modal>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: Colors.light_blue2,
    borderRadius: 10,
    paddingHorizontal: 10,
    backgroundColor: Colors.white,
  },
  input: {
    fontSize: ResponsiveFont(12),
    color: Colors.black,
    fontFamily: Fonts.Regular,
    paddingVertical: 10,
    textAlign:'left'
  },
  iconWrapper: {
    padding: 2,
    // backgroundColor:'red'
  },
  icon: {
    width: (wp * 5) / 100,
    height: (wp * 5) / 100,
    resizeMode: 'contain',
  },
});
