import moment from 'moment';
import { Colors } from '../../../../assets';
import { LocaleConfig } from 'react-native-calendars';

/**
 * Formats a date to 'DD-MM-YYYY'
 */
export const formatDateDDMMYYYY = (date = new Date()) => {
  return moment(date).format('DD-MM-YYYY');
};

export const formatDateYYYYMMDD = (date = new Date()) => {
  return moment(date).format('YYYY-MM-DD');
};

/**
 * Formats a date string to locale month-year string (e.g., "May 2025")
 */
export const formatMonthYear = (date) => {
  if (!date) return '';
  const options = { month: 'long', year: 'numeric' };
  return new Date(date).toLocaleDateString('en-US', options);
};

/**
 * Updates marked dates object for the calendar
 */
export const updateMarkedDates = (datesArray = []) => {
  return datesArray.reduce((acc, date) => {
    acc[date] = {
      selected: true,
      selectedColor: Colors.blue, 
    };
    return acc;
  }, {});
};
/**
 * Adds 15 minutes to a given time string ('HH:mm') and returns new time string
 */
export const add15Minutes = (time) => {
  if (!time || !time.includes(':')) return '';

  const [hour, minute] = time.split(':').map(Number);
  if (isNaN(hour) || isNaN(minute)) return '';

  const date = new Date();
  date.setHours(hour, minute + 15, 0, 0);

  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');

  return `${hh}:${mm}`;
};

/**
 * Generates an array of 7 dates starting from a given date for a full week
 */
export const generateWeekDates = (startDateStr) => {
  const startDate = new Date(startDateStr);
  const startOfWeek = new Date(startDate);
  startOfWeek.setDate(startDate.getDate() - startDate.getDay()); // Sunday

  const weekDates = [];
  for (let i = 0; i < 7; i++) {
    const date = new Date(startOfWeek);
    date.setDate(startOfWeek.getDate() + i);
    weekDates.push(date.toISOString().split('T')[0]);
  }
  return weekDates;
};


/**
 * Converts a date string to calendar marked object
 */
export const getMarkedObject = (datesArray) => {
  return updateMarkedDates(datesArray);
};

/**
 * Formats date safely for use as fallback
 */
export const safeFormat = (date) => {
  try {
    return moment(date).format('DD-MM-YYYY');
  } catch {
    return '';
  }
};

export const toArabicNumerals = (input) => {
  const arabicNumbers = ['٠','١','٢','٣','٤','٥','٦','٧','٨','٩'];
  return input.toString().replace(/\d/g, d => arabicNumbers[d]);
};

export const useNumerals = (lang) => {
  return (num) => {
    if (lang === 'AR') {
      return num.toString().replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
    }
    return num;
  };
};

