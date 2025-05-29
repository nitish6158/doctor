import React from 'react';
import {
  View,
  Text,
  FlatList,
  Image
} from 'react-native';
import { Calendar } from 'react-native-calendars';
import { AgendaStyles } from '../AgendaStyles';
import { Colors,Images } from '../../../../assets';
import { CustomButton } from '../../../../components/button';
import DoctorCard from '../DoctorCard';
import { useTranslation } from '../../../../components/customhooks';
import { CustomDropdown } from '../../../../components/dropdown';
const TeamAvailability = ({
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

  const renderDoctor = ({ item }) => <DoctorCard item={item} />;

  return (
    <>
      <View style={{ width: '100%', alignItems: 'center', marginVertical: '2%' }}>
        <CustomDropdown
          heading={t('SelectClinic')}
          placeholder={clinicForTeam?.clinicName || t('SelectClinic')}
          selectedValue={clinicForTeam}
          onValueChange={onClinicChange}
          options={clinicOptions}
          width="95%"
          type="clinic"
          key={clinicForTeam?.id || 0}
        />
      </View>

      <View style={{ width: '100%' }}>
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
