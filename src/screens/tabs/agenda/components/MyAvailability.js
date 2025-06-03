import React from 'react';
import { View, Image, Text, TouchableOpacity } from 'react-native';
import { Calendar } from 'react-native-calendars';
import { AgendaStyles } from '../AgendaStyles';
import { Images, Colors } from '../../../../assets';
import { ListingCard } from '../../../../components/card';
import { AvailabilityList } from '../AvailabilityList';
import { useTranslation } from '../../../../components/customhooks';
import { formatDateDDMMYYYY, toArabicNumerals, } from './calendarHelpers';
import { LocaleConfig } from 'react-native-calendars';
import { I18nManager } from 'react-native';

LocaleConfig.locales['EN'] = {
  monthNames: [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ],
  dayNames: [
    'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'
  ],
  dayNamesShort: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  today: "Today"
};

LocaleConfig.locales['AR'] = {
  monthNames: [
    'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
    'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'
  ],
  dayNames: [
    'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'
  ],
  dayNamesShort: ['أحد', 'اثن', 'ثلث', 'أرب', 'خمس', 'جمع', 'سبت'],
  today: "اليوم"
};

LocaleConfig.locales['FN'] = LocaleConfig.locales['EN'];
const MyAvailability = ({
  calendarKey,
  userId,
  appLanguage,
  selectedDate,
  onDaySelect,
  isPrevMonthDisabled,
  handleMonthChange,
  calenderTheme,
  myAvailabilityData,
  onPressRestoreByDate,
  onDeletePress,
  onBlockPress,
  onEditPress,
  onRestorePress,
  selectedSlot,
  setSelectedSlot,
  onPressAddAvailability,
  onPressBlockAvailability
}) => {
  const t = useTranslation();
  const markedDates = {
    [selectedDate]: {
      selected: true,
      selectedColor: Colors.blue,
    },
  };


  LocaleConfig.defaultLocale = appLanguage;

  const renderHeader = (date) => {
    const options = { month: 'long', year: 'numeric' };
    const locale = appLanguage === 'AR' ? 'ar-EG' : 'en-US';
    return (
      <Text style={AgendaStyles.monthName}>
        {new Date(date).toLocaleDateString(locale, options)}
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

  const showNoAvailabilityView = () => (
    <View style={AgendaStyles.NoAvailabilityContainer}>
      <Image source={Images.NoAvailability} style={AgendaStyles.NoAvailability} />
      <Text style={AgendaStyles.NoAvailabilityText}>{t('NoAvailabilityAdded')}</Text>
    </View>
  );

  return (
    <>
      <View style={{ width: '100%', direction: appLanguage === 'AR' ? 'rtl' : 'ltr' }}>

        <Calendar
          key={calendarKey}
          renderHeader={renderHeader}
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
          markedDates={markedDates}
          dayComponent={({ date, state }) => {
            const isArabic = appLanguage === 'AR';
            const dayNumber = isArabic ? toArabicNumerals(date.day) : date.day;

            const dateStr = date.dateString;
            const isSelected = selectedDate === dateStr;
            const isToday = dateStr === new Date().toISOString().split('T')[0];

            const isDisabled = state === 'disabled';
            const isActiveDay = isSelected ? Colors.blue : isToday ? Colors.lightblue6 : 'transparent';
            const textColor = isSelected || isToday ? 'white' : isDisabled ? 'gray' : 'black';

            return (
              <TouchableOpacity
                onPress={() => {
                  onDaySelect(date); // This should update selectedDate in parent!
                }}
                style={{
                  backgroundColor: isActiveDay,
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
      <View style={AgendaStyles.componentContainer}>
        {myAvailabilityData ? (
          myAvailabilityData?.isBlockedByDay ? (
            <ListingCard customStyles={AgendaStyles.BlockedContainer}>
              <Image
                source={Images.AvailabilityTimeBlocked}
                style={AgendaStyles.BlockAvailabiltyIcon}
              />
              <Text style={AgendaStyles.TextBlockAvailability}>
                {t('BlockedAvailabilityForDate')}
              </Text>
              <TouchableOpacity
                // onPress={()=>onPressRestoreByDate({})}
                onPress={() => {
                  const formatDate = formatDateDDMMYYYY(selectedDate);
                  onPressRestoreByDate({
                    doctorId: userId,
                    date: formatDate,
                    isBlockedByIndividual: myAvailabilityData?.isBlockedByIndividual,
                    id: myAvailabilityData?.id,
                    clinicId: myAvailabilityData?.clinicId,
                  });
                }}

                style={AgendaStyles.restoreDate}
              >
                <Text style={AgendaStyles.restoreTextdate}>{t('Restore')}</Text>
              </TouchableOpacity>
            </ListingCard>
          ) : (
            <>
              {myAvailabilityData?.onlineSlots?.length === 0 &&
                myAvailabilityData?.offlineSlots?.length === 0 ? (
                showNoAvailabilityView()
              ) : (
                <View style={{ flex: 1 }}>
                  {myAvailabilityData?.onlineSlots?.length > 0 && (
                    <AvailabilityList
                      type="online"
                      slots={myAvailabilityData.onlineSlots}
                      date={myAvailabilityData.date}
                      selectedSlot={selectedSlot}
                      setSelectedSlot={setSelectedSlot}
                      onDeletePress={onDeletePress}
                      onEditPress={onEditPress}
                      onRestorePress={onRestorePress}
                      onBlockPress={onBlockPress}
                    />
                  )}
                  {myAvailabilityData?.offlineSlots?.length > 0 && (
                    <AvailabilityList
                      type="offline"
                      slots={myAvailabilityData.offlineSlots}
                      date={myAvailabilityData.date}
                      selectedSlot={selectedSlot}
                      setSelectedSlot={setSelectedSlot}
                      onDeletePress={onDeletePress}
                      onEditPress={onEditPress}
                      onRestorePress={onRestorePress}
                      onBlockPress={onBlockPress}
                    />
                  )}
                </View>
              )}
            </>
          )
        ) : (
          showNoAvailabilityView()
        )}
      </View>
    </>
  );
};

export default MyAvailability;
