import React from 'react';
import { View, Image, Text, TouchableOpacity } from 'react-native';
import { Calendar } from 'react-native-calendars';
import { AgendaStyles } from '../AgendaStyles';
import { Images, Colors } from '../../../../assets';
import { CustomButton } from '../../../../components/button';
import { ListingCard } from '../../../../components/card';
import { AvailabilityList } from '../AvailabilityList';
import { useTranslation } from '../../../../components/customhooks';
import { formatDateDDMMYYYY } from './calendarHelpers';

const MyAvailability = ({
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

  const renderHeader = (date) => {
    const options = { month: 'long', year: 'numeric' };
    return (
      <Text style={AgendaStyles.monthName}>
        {new Date(date).toLocaleDateString('en-US', options)}
      </Text>
    );
  };

  const renderArrow = (direction) => (
    <Text style={AgendaStyles.arrow}>{direction === 'left' ? '<' : '>'}</Text>
  );

  const showNoAvailabilityView = () => (
    <View style={AgendaStyles.NoAvailabilityContainer}>
      <Image source={Images.NoAvailability} style={AgendaStyles.NoAvailability} />
      <Text style={AgendaStyles.NoAvailabilityText}>{t('NoAvailabilityAdded')}</Text>
    </View>
  );

  return (
    <>
      <View style={{ width: '100%', }}>
        <Calendar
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
                <View style={{flex:1}}>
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
