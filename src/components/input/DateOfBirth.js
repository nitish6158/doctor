import React, { useState, useMemo, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import {
  Colors,
  Fonts,
  ResponsiveFont,
  WindowHeight as hp,
  WindowWidth as wp,
  Images
} from '../../assets';
import { useTranslation } from '../customhooks';

export const DateOfBirth = ({ value, onDateChange }) => {
  const t = useTranslation();

  const today = new Date();
  const maxAllowedDate = new Date(today.getFullYear(), today.getMonth(), today.getDate());

  // Utility: parse DD-MM-YYYY into parts
  const parseInitialDate = (val) => {
    if (!val || typeof val !== 'string') return { d: 'Day', m: 'Month', y: 'Year' };
    const [d, m, y] = val.split('-');
    return {
      d: d.padStart(2, '0'),
      m: m.padStart(2, '0'),
      y
    };
  };

  // Initialize state from value
  const { d: initDay, m: initMonth, y: initYear } = parseInitialDate(value);
  const [day, setDay] = useState(initDay);
  const [month, setMonth] = useState(initMonth);
  const [year, setYear] = useState(initYear);

  // Handle prop changes (if value changes after mount)
  useEffect(() => {
    const { d, m, y } = parseInitialDate(value);
    setDay(d);
    setMonth(m);
    setYear(y);
  }, [value]);

  // Generate year options (past 100 years)
  const years = useMemo(() => {
    const maxYear = maxAllowedDate.getFullYear();
    return Array.from({ length: 100 }, (_, i) => String(maxYear - i));
  }, []);

  // Generate month options based on selected year
  const months = useMemo(() => {
    const selectedYear = parseInt(year);
    if (!selectedYear) return [];

    const maxMonth = selectedYear === maxAllowedDate.getFullYear()
      ? maxAllowedDate.getMonth() + 1
      : 12;

    return Array.from({ length: maxMonth }, (_, i) => String(i + 1).padStart(2, '0'));
  }, [year]);

  // Generate day options based on selected year/month
  const days = useMemo(() => {
    const selectedYear = parseInt(year);
    const selectedMonth = parseInt(month);
    if (!selectedYear || !selectedMonth) return [];

    const daysInMonth = new Date(selectedYear, selectedMonth, 0).getDate();
    let maxDay = daysInMonth;

    if (
      selectedYear === maxAllowedDate.getFullYear() &&
      selectedMonth === maxAllowedDate.getMonth() + 1
    ) {
      maxDay = maxAllowedDate.getDate();
    }

    return Array.from({ length: maxDay }, (_, i) => String(i + 1).padStart(2, '0'));
  }, [year, month]);

  // Emit DD-MM-YYYY
  const updateDate = (d, m, y) => {
    if (d !== 'Day' && m !== 'Month' && y !== 'Year') {
      const formatted = `${d}-${m}-${y}`;
      onDateChange && onDateChange(formatted);
    }
  };

  return (
    <View style={styles.wrapper}>
      <View style={styles.header}>
        <Text style={styles.label}>{t('DateOfBirth')}</Text>
        <TouchableOpacity>
          <Image
            source={Images.editBlack}
            style={styles.editIcon}
            resizeMode='contain'
          />
        </TouchableOpacity>
      </View>

      <View style={styles.pickerRow}>

        {/* Year Picker */}
        <View style={styles.pickerBox}>
          <Picker
            selectedValue={year}
            onValueChange={(val) => {
              setYear(val);
              updateDate(day, month, val);
            }}
            style={styles.picker}
            dropdownIconColor={Colors.black}
          >
            <Picker.Item label="Year" value="Year" />
            {years.map(y => <Picker.Item key={y} label={y} value={y} />)}
          </Picker>
        </View>

        {/* Month Picker */}
        <View style={styles.pickerBox}>
          <Picker
            selectedValue={month}
            onValueChange={(val) => {
              setMonth(val);
              updateDate(day, val, year);
            }}
            style={styles.picker}
            dropdownIconColor={Colors.black}
            enabled={year !== 'Year'}
          >
            <Picker.Item label="Month" value="Month" />
            {months.map(m => <Picker.Item key={m} label={m} value={m} />)}
          </Picker>
        </View>

        {/* Day Picker */}
        <View style={styles.pickerBox}>
          <Picker
            selectedValue={day}
            onValueChange={(val) => {
              setDay(val);
              updateDate(val, month, year);
            }}
            style={styles.picker}
            dropdownIconColor={Colors.black}
            enabled={month !== 'Month' && year !== 'Year'}
          >
            <Picker.Item label="Day" value="Day" />
            {days.map(d => <Picker.Item key={d} label={d} value={d} />)}
          </Picker>
        </View>
      </View>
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
  pickerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  pickerBox: {
    width: '30%',
    borderWidth: 1,
    borderColor: Colors.borderColor2,
    borderRadius: wp * 2 / 100,
    backgroundColor: Colors.white,
    justifyContent: 'center',
  },
  picker: {
    height: wp * 14 / 100,
    width: '100%',
    color: Colors.black,
  },
  editIcon: {
    width: wp * 5 / 100,
    height: wp * 5 / 100
  },
});
