import React from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
} from 'react-native';
import { Calendar } from 'react-native-calendars';
import { AgendaStyles } from '../AgendaStyles';
import { Colors, Images } from '../../../../assets';
import { CustomButton } from '../../../../components/button';
import DoctorCard from '../DoctorCard';
import { useTranslation } from '../../../../components/customhooks';
import { CustomDropdown } from '../../../../components/dropdown';
import { LocaleConfig } from 'react-native-calendars';
import { toArabicNumerals } from './calendarHelpers'; // Make sure this is imported
LocaleConfig.locales['EN'] = {
  monthNames: ['January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'],
  dayNames: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  dayNamesShort: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  today: 'Today',
};

LocaleConfig.locales['AR'] = {
  monthNames: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
    'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'],
  dayNames: ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'],
  dayNamesShort: ['أحد', 'اثن', 'ثلث', 'أرب', 'خمس', 'جمع', 'سبت'],
  today: 'اليوم',
};

LocaleConfig.locales['FN'] = LocaleConfig.locales['EN'];

const TeamAvailability = ({
  appLanguage,
  calendarKey,
  clinicForTeam,
  onClinicChange,
  clinicOptions,
  selectedDate,
  onDaySelect,
  isPrevMonthDisabled,
  handleMonthChange,
  calenderTheme,
  teamAvailabilityList
}) => {
  const t = useTranslation();
  LocaleConfig.defaultLocale = appLanguage;

  const renderHeader = (date) => {
    const options = { month: 'long', year: 'numeric' };
    return (
      <Text style={AgendaStyles.monthName}>
        {new Date(date).toLocaleDateString('en-US', options)}
      </Text>
    );
  };

  const renderArrow = (direction) => {
    const isRTL = appLanguage === 'AR';

    const symbol = direction === 'left' ? '<' : '>';
    const visual = isRTL
      ? direction === 'left' ? '>' : '<' // flip the actual symbol for RTL
      : symbol;

    const alignStyle = {
      textAlign: direction === 'left' ? 'left' : 'right',
      paddingHorizontal: 10,
      fontSize: 20,
      transform: [{ scaleX: isRTL ? -1 : 1 }], // optional: flip direction cleanly
    };

    return <Text style={[AgendaStyles.arrow, alignStyle]}>{visual}</Text>;
  };

  const renderDoctor = ({ item }) => <DoctorCard item={item} />;

  return (
    <>
      <View style={{ width: '100%', direction: appLanguage === 'AR' ? 'rtl' : 'ltr', alignItems: 'center', marginVertical: '2%' }}>
        <CustomDropdown
          heading={t('SelectClinic')}
          placeholder={clinicForTeam?.clinicName || t('SelectClinic')}
          selectedValue={clinicForTeam}
          onValueChange={onClinicChange}
          options={clinicOptions}
          width="95%"
          type="clinic"
          key={clinicForTeam?.id || 0}
          // key={calendarKey}
          renderHeader={renderHeader}
          renderArrow={renderArrow}
          minDate={new Date().toISOString().split('T')[0]}
          disableArrowLeft={isPrevMonthDisabled}
        />
      </View>

      <View style={{ width: '100%' }}>
        {/* <Calendar
          renderHeader={renderHeader}
          renderArrow={renderArrow}
          style={AgendaStyles.calenderStyle}
          theme={calenderTheme}
          onMonthChange={handleMonthChange}
          current={selectedDate}
          onDayPress={onDaySelect}
          minDate={new Date().toISOString().split('T')[0]}
          disableArrowLeft={isPrevMonthDisabled}
          markedDates={{
            [selectedDate]: { selected: true, selectedColor: Colors.blue }
          }}
        /> */}
        <Calendar
          key={calendarKey}
          renderHeader={(date) => {
            const locale = appLanguage === 'AR' ? 'ar-EG' : 'en-US';
            const options = { month: 'long', year: 'numeric' };
            return (
              <Text style={AgendaStyles.monthName}>
                {new Date(date).toLocaleDateString(locale, options)}
              </Text>
            );
          }}
          renderArrow={renderArrow}
          style={AgendaStyles.calenderStyle}
          theme={calenderTheme}
          onMonthChange={handleMonthChange}
          current={selectedDate}
          onDayPress={(day) => {
            const today = new Date().toISOString().split('T')[0];
            if (day.dateString >= today) {
              onDaySelect(day);
            }
          }}
          minDate={new Date().toISOString().split('T')[0]}
          disableArrowLeft={isPrevMonthDisabled}
          markedDates={{
            [selectedDate]: { selected: true, selectedColor: Colors.blue }
          }}
          dayComponent={({ date, state }) => {
            const isArabic = appLanguage === 'AR';
            const dayNumber = isArabic ? toArabicNumerals(date.day) : date.day;
            const dateStr = date.dateString;
            const isSelected = selectedDate === dateStr;
            const isToday = dateStr === new Date().toISOString().split('T')[0];
            const isDisabled = state === 'disabled';
            const bgColor = isSelected ? Colors.blue : isToday ? Colors.lightblue6 : 'transparent';
            const textColor = isSelected || isToday ? 'white' : isDisabled ? 'gray' : 'black';

            return (
              <TouchableOpacity
                onPress={() => {
                  if (!isDisabled) onDaySelect(date);
                }}
                style={{
                  backgroundColor: bgColor,
                  borderRadius: 20,
                  padding: 6,
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 40,
                  height: 40,
                }}
              >
                <Text style={{
                  color: textColor,
                  fontWeight: 'bold',
                }}>
                  {dayNumber}
                </Text>
              </TouchableOpacity>
            );
          }}
        />
      </View>

      {teamAvailabilityList && teamAvailabilityList.length > 0 ? (
        <View style={AgendaStyles.listContainer}>
          <FlatList
            data={teamAvailabilityList}
            keyExtractor={(item) => item.id.toString()}
            renderItem={renderDoctor}
            scrollEnabled={false}
            contentContainerStyle={{ paddingBottom: '10%' }}
            showsVerticalScrollIndicator={false}
          />
        </View>
      ) : (
        <View style={AgendaStyles.NoDataFoundContainer}>
          <Image
            source={Images.nodatafound}
            style={AgendaStyles.NoDataFound}
          />
        </View>
      )}
    </>
  );
};

export default TeamAvailability;
