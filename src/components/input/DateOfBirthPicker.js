import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  Platform,
  StyleSheet,
  Image,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import {
  Colors,
  Fonts,
  ResponsiveFont,
  WindowHeight as hp,
  WindowWidth as wp,
  Images,
} from '../../assets'; // Adjust path as needed
import { useTranslation } from '../customhooks';

const parseDateFromString = (dateStr) => {
  if (!dateStr || typeof dateStr !== 'string') return null;
  const [dd, mm, yyyy] = dateStr.split('-').map(Number);
  if (!dd || !mm || !yyyy) return null;
  const date = new Date(yyyy, mm - 1, dd);
  return isNaN(date.getTime()) ? null : date;
};

const formatDateParts = (date) => {
  const d = ('0' + date.getDate()).slice(-2);
  const m = ('0' + (date.getMonth() + 1)).slice(-2);
  const y = date.getFullYear().toString();
  return { d, m, y };
};

const formatDate = ({ d, m, y }) => `${d}-${m}-${y}`;

const DateOfBirthPicker = (
  { value,
    onDateSelected,
    required = false,
    width = '100%',
    customStyles = {},
    editIcon = false,
    editable = true
  }) => {
  const t = useTranslation();
  const today = new Date();
  const maxDate = new Date(today.getFullYear() - 21, today.getMonth(), today.getDate());
  const minDate = new Date(today.getFullYear() - 100, today.getMonth(), today.getDate());

  const parsedInitialDate = parseDateFromString(value);
  const [showPicker, setShowPicker] = useState(false);
  const [tempDate, setTempDate] = useState(parsedInitialDate || maxDate);
  const [selectedDate, setSelectedDate] = useState(parsedInitialDate);

  useEffect(() => {
    const parsed = parseDateFromString(value);
    if (parsed) {
      setSelectedDate(parsed);
      setTempDate(parsed);
    } else {
      setSelectedDate(null);
    }
  }, [value]);

  const openPicker = () => {
    setTempDate(selectedDate || maxDate);
    setShowPicker(true);
  };

  const closePicker = () => setShowPicker(false);

  const handleConfirm = () => {
    setSelectedDate(tempDate);
    onDateSelected(formatDate(formatDateParts(tempDate)));
    closePicker();
  };

  const handleAndroidChange = (event, date) => {
    setShowPicker(false);
    if (event.type === 'set' && date) {
      setSelectedDate(date);
      onDateSelected(formatDate(formatDateParts(date)));
    }
  };

  const isValidDate = selectedDate instanceof Date && !isNaN(selectedDate);
  const parts = isValidDate
    ? formatDateParts(selectedDate)
    : { d: t('Day'), m: t('Month'), y: t('Year') };

  return (
    <View style={[styles.wrapper, { width }, customStyles,]}>
      <View style={styles.header}>
        <Text style={styles.label}>{t('DateOfBirth')}{require && <Text style={styles.heading2}>*</Text>}</Text>
        {editIcon &&
          <TouchableOpacity onPress={openPicker}>
            <Image
              source={Images.editBlack}
              style={styles.editIcon}
              resizeMode='contain'
            />
          </TouchableOpacity>
        }
      </View>

      <TouchableOpacity style={styles.pickerRow}
        onPress={editable ? openPicker : undefined}
        activeOpacity={0.7}>
        <View style={styles.pickerBox}>
          <Text style={styles.pickerText}>{parts.y}</Text>
        </View>
        <View style={styles.pickerBox}>
          <Text style={styles.pickerText}>{parts.m}</Text>
        </View>
        <View style={styles.pickerBox}>
          <Text style={styles.pickerText}>{parts.d}</Text>
        </View>
      </TouchableOpacity>

      {/* iOS Picker */}
      {Platform.OS === 'ios' && (
        <Modal transparent animationType="slide" visible={showPicker} onRequestClose={closePicker}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContainer}>
              <DateTimePicker
                value={tempDate}
                mode="date"
                display="spinner"
                onChange={(event, date) => {
                  if (date) setTempDate(date);
                }}
                maximumDate={maxDate}
                minimumDate={minDate}
                style={{alignSelf:'center'}}
              />
              <TouchableOpacity onPress={handleConfirm} style={styles.doneButton}>
                <Text style={styles.doneButtonText}>{t('Done')}</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={closePicker} style={styles.cancelButton}>
                <Text style={styles.cancelButtonText}>{t('Cancel')}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      )}

      {/* Android Picker */}
      {Platform.OS === 'android' && showPicker && (
        <DateTimePicker
          value={tempDate}
          mode="date"
          display="default"
          onChange={handleAndroidChange}
          maximumDate={maxDate}
          minimumDate={minDate}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: hp * 0.5 / 100,
  },
  label: {
    fontFamily: Fonts.Bold,
    fontSize: ResponsiveFont(13),
    color: Colors.black,
  },
  heading2: {
    fontFamily: Fonts.Bold,
    fontSize: ResponsiveFont(20),
    lineHeight: ResponsiveFont(17.5),
    color: Colors.red2
  },
  editIcon: {
    width: wp * 5 / 100,
    height: wp * 5 / 100,
  },
  pickerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  pickerBox: {
    width: '30%',
    height: wp * 14 / 100,
    borderWidth: 1,
    borderColor: Colors.borderColor2,
    borderRadius: wp * 2 / 100,
    backgroundColor: Colors.white,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pickerText: {
    fontSize: ResponsiveFont(15),
    fontFamily: Fonts.Regular,
    color: Colors.black,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  modalContainer: {
    backgroundColor: Colors.white,
    paddingTop: 20,
    paddingBottom: 30,
    paddingHorizontal: 20,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  doneButton: {
    marginTop: 15,
    backgroundColor: Colors.primary,
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  doneButtonText: {
    color: Colors.white,
    fontSize: 16,
  },
  cancelButton: {
    marginTop: 10,
    backgroundColor: '#6c757d',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: Colors.white,
    fontSize: 16,
  },
});

export default DateOfBirthPicker;
