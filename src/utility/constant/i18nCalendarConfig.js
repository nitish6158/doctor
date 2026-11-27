// src/i18n/i18nCalendarConfig.js
import { LocaleConfig } from 'react-native-calendars';

export const configureCalendarLocales = () => {
  LocaleConfig.locales['EN'] = {
    monthNames: [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December',
    ],
    dayNames: [
      'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'
    ],
    dayNamesShort: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    today: 'Today',
  };

  LocaleConfig.locales['AR'] = {
    monthNames: [
      'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
      'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر',
    ],
    dayNames: [
      'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت',
    ],
    dayNamesShort: ['أحد', 'اثن', 'ثلث', 'أرب', 'خمس', 'جمع', 'سبت'],
    today: 'اليوم',
  };

  LocaleConfig.locales['FN'] = LocaleConfig.locales['EN']; // fallback to EN
};

export const setCalendarLocale = (lang) => {
  LocaleConfig.defaultLocale = lang;
};
