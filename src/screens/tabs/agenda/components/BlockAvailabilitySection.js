import React, { useEffect } from 'react';
import { View, Text, TouchableOpacity, Image } from 'react-native';
import { LocaleConfig } from 'react-native-calendars';
import { Calendar } from 'react-native-calendars';
import { AgendaStyles } from '../AgendaStyles';
import { Colors, WindowWidth as wp } from '../../../../assets';
import { CustomButton, ToggleButton } from '../../../../components/button';
import {
  CustomDateInput,
  CustomTextInput,
  TimePicker,
} from '../../../../components/input';
import { useTranslation } from '../../../../components/customhooks';
import { MultiSelectDropdown } from '../../../../components/dropdown';
import { Languages } from '../../../../utility/constant';
import { toArabicNumerals } from './calendarHelpers';
import moment from 'moment';
import { ToastMsg } from '../../../../components/Toast';
import { MultiStepToggle } from '../../../../components/button';
import { Images } from '../../../../assets';
const BlockAvailabilitySection = ({
  appLanguage,
  calendarKey,
  GlobalSelectedClinicId,
  handleBlockAvailabilityDaySelect,
  handleMonthChange,
  isPrevMonthDisabled,
  calenderTheme,
  markedDates,
  doctorId,
  blockRecurringWithTime,
  setBlockRecurringWithTime,
  reason,
  setReason,
  reasonForDate,
  setReasonForDate,
  reasonForTime,
  setReasonForTime,

  blockByTimeActive,
  setBlockByTimeActive,
  selectedStep,
  setSelectedStep,
  blockDate,
  blockStartTime,
  setBlockStartTime,
  blockEndTime,
  setBlockEndTime,

  selectedWeekDays,
  setSelectedWeekDays,
  blockStartDate,
  setBlockStartDate,
  blockEndDate,
  setBlockEndDate,
  BlockDateToServer = () => { },
}) => {
  const t = useTranslation();
  const localizedDaysType = Languages?.WeekDaysArray?.map(
    item => item[appLanguage],
  );

  const locale =
    appLanguage === 'AR' ? 'ar-EG' : appLanguage === 'FN' ? 'fr-FR' : 'en-US';
  const renderHeader = date => {
    const options = { month: 'long', year: 'numeric' };
    return (
      <Text style={AgendaStyles.monthName}>
        {new Date(date).toLocaleDateString(locale, options)}
      </Text>
    );
  };

  const renderArrow = direction => {
    const isRTL = appLanguage === 'AR';
    const symbol = direction === 'left' ? '<<' : '>>';
    const visual = isRTL ? (direction === 'left' ? '>>' : '<<') : symbol;
    const alignStyle = {
      transform: [{ scaleX: isRTL ? -1 : 1 }],
      fontSize: 20,
      paddingHorizontal: 10,
    };
    return <Text style={[AgendaStyles.arrow, alignStyle]}>{visual}</Text>;
  };

  useEffect(() => {
    LocaleConfig.defaultLocale = appLanguage;
  }, [appLanguage]);

  return (
    <View
      style={{
        width: '100%',
        alignItems: 'center',
      }}>
      {/* <ToggleButton
        isActive={blockByTimeActive}
        onToggle={setBlockByTimeActive}
        leftText={t('BlockByTime')}
        rightText={t('BlockByDate')}
        width="95%"
      /> */}
      <MultiStepToggle
        currentStep={selectedStep}
        onToggle={index => setSelectedStep(index)}
        steps={[t('BlockByTime'), t('BlockByDate'), t('BlockRecurring')]}
        width="91%"
      />
      {selectedStep == t('BlockByTime') && (
        <>
          <View
            style={{
              width: '100%',
              direction: appLanguage === 'AR' ? 'rtl' : 'ltr',
            }}>
            <Calendar
              key={calendarKey}
              style={AgendaStyles.calenderStyle}
              theme={calenderTheme}
              onMonthChange={handleMonthChange}
              current={
                typeof blockDate === 'string'
                  ? blockDate
                  : moment(blockDate).format('YYYY-MM-DD')
              }
              onDayPress={handleBlockAvailabilityDaySelect}
              markedDates={markedDates}
              renderHeader={renderHeader}
              renderArrow={renderArrow}
              minDate={new Date().toISOString().split('T')[0]}
              disableArrowLeft={isPrevMonthDisabled}
              dayComponent={({ date, state }) => {
                const isArabic = appLanguage === 'AR';
                const dayNumber = isArabic
                  ? toArabicNumerals(date.day)
                  : date.day;

                const dateStr = date.dateString;
                const isSelected = blockDate === dateStr;
                const isToday =
                  dateStr === new Date().toISOString().split('T')[0];

                const isDisabled = state === 'disabled';
                const isActiveDay = isSelected
                  ? Colors.blue
                  : isToday
                    ? Colors.lightblue6
                    : 'transparent';
                const textColor =
                  isSelected || isToday
                    ? 'white'
                    : isDisabled
                      ? 'gray'
                      : 'black';

                return (
                  <TouchableOpacity
                    // onPress={() => {
                    //   const today = new Date().toISOString().split('T')[0];
                    //   if (dateStr >= today) {
                    //     handleBlockAvailabilityDaySelect(date);
                    //   }
                    // }}

                    onPress={() => {
                      const today = moment().startOf('day');
                      const selected = moment(dateStr, 'YYYY-MM-DD');
                      if (selected.isSameOrAfter(today)) {
                        handleBlockAvailabilityDaySelect(date);
                      }
                    }}
                    style={{
                      backgroundColor: isActiveDay,
                      borderRadius: 20,
                      padding: 6,
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: 40,
                      height: 40,
                    }}>
                    <Text
                      style={{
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
          <View style={AgendaStyles.startEndDateContainer}>
            <TimePicker
              value={blockStartTime}
              onChange={setBlockStartTime}
              label={t('StartTime')}
            />
            <TimePicker
              value={blockEndTime}
              onChange={setBlockEndTime}
              label={t('EndTime')}
              minTime={blockStartTime}
            />
          </View>
          <View style={AgendaStyles.resonCont}>
            <CustomTextInput
              heading={t('Reason')}
              placeholder={t('EnterReason')}
              value={reasonForTime}
              onChangeText={setReasonForTime}
              width="100%"
              autocapitalize="sentences"
              icon={false}
              required={true}
            />
          </View>
        </>
      )}

      {selectedStep == t('BlockByDate') && (
        <>
          <View style={AgendaStyles.startEndDateContainer}>
            <CustomDateInput
              icon="calender"
              width="45%"
              marginVertical="2%"
              value={blockStartDate}
              onDateChange={setBlockStartDate}
              paddingVertical="1.5%"
              minimumDate={new Date()}
            />
            <CustomDateInput
              icon="calender"
              width="45%"
              marginVertical="2%"
              value={blockEndDate}
              onDateChange={setBlockEndDate}
              paddingVertical="1.5%"
              minimumDate={new Date()}
            />
          </View>

          <View style={AgendaStyles.resonCont}>
            <CustomTextInput
              heading={t('Reason')}
              placeholder={t('EnterReason')}
              value={reasonForDate}
              onChangeText={setReasonForDate}
              width="100%"
              autocapitalize="sentences"
              icon={false}
              required={true}
            />
          </View>
          <MultiSelectDropdown
            heading={t('ChooseWeekdaysToBlock')}
            placeholder={t('Select')}
            options={localizedDaysType || []}
            selectedItems={selectedWeekDays || []}
            onSelectionChange={selectedArray => {
              setSelectedWeekDays(selectedArray);
            }}
            required={false}
            width="95%"
            type="profile"
            containerStyle={{
              marginVertical: '2%',
            }}
          />
        </>
      )}

      {selectedStep == t('BlockRecurring') && (
        <>
          <View style={AgendaStyles.startEndDateContainer}>
            <CustomDateInput
              icon="calender"
              width="45%"
              marginVertical="2%"
              value={blockStartDate}
              onDateChange={setBlockStartDate}
              paddingVertical="1.5%"
              minimumDate={new Date()}
            />
            <CustomDateInput
              icon="calender"
              width="45%"
              marginVertical="2%"
              value={blockEndDate}
              onDateChange={setBlockEndDate}
              paddingVertical="1.5%"
              minimumDate={new Date()}
            />
          </View>

          <View style={AgendaStyles.resonCont}>
            <CustomTextInput
              heading={t('Reason')}
              placeholder={t('EnterReason')}
              value={reasonForDate}
              onChangeText={setReasonForDate}
              width="100%"
              autocapitalize="sentences"
              icon={false}
              required={true}
            />
          </View>
          <MultiSelectDropdown
            heading={t('ChooseWeekdaysToBlock')}
            placeholder={t('Select')}
            options={localizedDaysType || []}
            selectedItems={selectedWeekDays || []}
            onSelectionChange={selectedArray => {
              setSelectedWeekDays(selectedArray);
            }}
            required={false}
            width="95%"
            type="profile"
            containerStyle={{
              marginVertical: '2%',
            }}
          />
          <View
            style={AgendaStyles.iconContainer}>
            <TouchableOpacity
              onPress={() => {
                if (blockRecurringWithTime) {
                  setBlockRecurringWithTime(false)
                  setBlockStartTime('');
                  setBlockEndTime('');
                } else {
                  setBlockRecurringWithTime(true)
                }
              }}>
              <Image
                style={AgendaStyles.iconStyle}
                source={
                  blockRecurringWithTime
                    ? Images.icon_checkbox_enable
                    : Images.icon_checkbox
                }
              />
            </TouchableOpacity>
            <Text style={AgendaStyles.termText}>
              {t('BlockAvailabilityTimeRange')}&nbsp;
            </Text>
          </View>
          {
            blockRecurringWithTime &&
            <View style={[AgendaStyles.startEndDateContainer, { marginTop: '0%', marginBottom: "3%" }]}>
              <TimePicker
                value={blockStartTime}
                onChange={setBlockStartTime}
                label={t('StartTime')}
              />
              <TimePicker
                value={blockEndTime}
                onChange={setBlockEndTime}
                label={t('EndTime')}
                minTime={blockStartTime}
              />
            </View>
          }

        </>
      )}

      <CustomButton
        title={t('BlockAvailability')}
        width="95%"
        textStyle={{
          fontFamily: 'Fonts.Medium',
          fontSize: 16,
          color: Colors.white,
        }}
        onPress={() => {
          let reqParam = {};
          if (selectedStep == t('BlockByTime')) {
            if (!blockStartTime || !blockEndTime) {
              ToastMsg(t('StartEndTimeRequired'), 'bottom');
              return;
            }
            const from = moment(blockStartTime, 'HH:mm');
            const to = moment(blockEndTime, 'HH:mm');

            if (to.isBefore(from)) {
              ToastMsg(t('EndTimeAfterStartTime'), 'bottom');
              return;
            }

            if (!reasonForTime) {
              ToastMsg(t('EnterBlockReason'), 'bottom');
              return;
            }
            const formattedBlockDate = moment(blockDate).format('DD-MM-YYYY');

            reqParam = {
              date: formattedBlockDate,
              clinicId: GlobalSelectedClinicId,
              doctorId: doctorId,
              timeSlotId: [],
              fromDate: '',
              toDate: '',
              weekDay: selectedWeekDays.length > 0 ? selectedWeekDays : [],
              fromTime: blockStartTime,
              toTime: blockEndTime,
              reason: reasonForTime,
              type: 1
            };
          } else if (selectedStep == t('BlockByDate')) {
            if (!blockStartDate) {
              ToastMsg(t('PleaseSelectStartDate'), 'bottom');
              return;
            }

            if (!blockEndDate) {
              ToastMsg(t('PleaseSelectEndDate'), 'bottom');
              return;
            }

            const from = moment(blockStartDate, 'DD-MM-YYYY');
            const to = moment(blockEndDate, 'DD-MM-YYYY');

            if (to.isBefore(from)) {
              ToastMsg(t('EndDateShouldBeAfterStartDate'), 'bottom');
              return;
            }

            if (!reasonForDate) {
              ToastMsg(t('EnterBlockReason'), 'bottom');
              return;
            }

            reqParam = {
              date: '',
              clinicId: GlobalSelectedClinicId,
              doctorId: doctorId,
              timeSlotId: [],
              fromDate: blockStartDate,
              toDate: blockEndDate,
              weekDay: selectedWeekDays.length > 0 ? selectedWeekDays : [],
              fromTime: '',
              toTime: '',
              reason: reasonForDate,
              type: 2
            };
          } else if (selectedStep == t('BlockRecurring')) {
            if (!blockStartDate) {
              ToastMsg(t('PleaseSelectStartDate'), 'bottom');
              return;
            }

            if (!blockEndDate) {
              ToastMsg(t('PleaseSelectEndDate'), 'bottom');
              return;
            }

            if (!reasonForDate) {
              ToastMsg(t('EnterBlockReason'), 'bottom');
              return;
            }

            if (blockRecurringWithTime) {
              const from = moment(blockStartDate, 'DD-MM-YYYY');
              const to = moment(blockEndDate, 'DD-MM-YYYY');

              if (to.isBefore(from)) {
                ToastMsg(t('EndDateShouldBeAfterStartDate'), 'bottom');
                return;
              }

              if (!blockStartTime || !blockEndTime) {
                ToastMsg(t('StartEndTimeRequired'), 'bottom');
                return;
              }
              const fromTimeTemp = moment(blockStartTime, 'HH:mm');
              const toTimeTemp = moment(blockEndTime, 'HH:mm');

              console.log(fromTimeTemp, toTimeTemp, blockStartTime, blockEndTime);

              if (toTimeTemp.isBefore(fromTimeTemp)) {
                ToastMsg(t('EndTimeAfterStartTime'), 'bottom');
                return;
              }
            }

            reqParam = {
              date: '',
              clinicId: GlobalSelectedClinicId,
              doctorId: doctorId,
              timeSlotId: [],
              fromDate: blockStartDate,
              toDate: blockEndDate,
              weekDay: selectedWeekDays.length > 0 ? selectedWeekDays : [],
              fromTime: blockStartTime,
              toTime: blockEndTime,
              reason: reasonForDate,
              type: 3,
            };
          }
          console.log(reqParam);
          BlockDateToServer(reqParam);
        }}
        height={(wp * 13) / 100}
      />
    </View>
  );
};

export default BlockAvailabilitySection;
