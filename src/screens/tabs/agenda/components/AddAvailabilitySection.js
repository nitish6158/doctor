import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
} from 'react-native';
import { Calendar } from 'react-native-calendars';
import { AgendaStyles } from '../AgendaStyles';
import { Images, Colors } from '../../../../assets';
import { CustomButton } from '../../../../components/button';
import { ListingCard } from '../../../../components/card';
import { AddressInput } from '../../../../components/input';
import { TimePicker } from '../../../../components/input';
import { useTranslation } from '../../../../components/customhooks';
import { CustomDropdown } from '../../../../components/dropdown';

const AddAvailabilitySection = ({
  locationArr,
  setIsLocationModalVisible,
  GlobalSelectedClinicId,
  GlobalClinic,
  addAvailabilitySelectedDate,
  markedDates,
  isRepeat,
  onRepeatChange,
  handleAddAvailabilityDaySelect,
  handleMonthChange,
  isPrevMonthDisabled,
  calenderTheme,
  clinicName,
  slots,
  setSlots,
  updateSlot,
  add15Minutes,
  handleAddAvailability,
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

  return (
    <>
      <View style={{ width: '100%' }}>
        <Calendar
          renderHeader={renderHeader}
          renderArrow={renderArrow}
          style={AgendaStyles.calenderStyle}
          theme={calenderTheme}
          onMonthChange={handleMonthChange}
          current={addAvailabilitySelectedDate}
          onDayPress={handleAddAvailabilityDaySelect}
          minDate={new Date().toISOString().split('T')[0]}
          disableArrowLeft={isPrevMonthDisabled}
          markedDates={markedDates}

        />
      </View>

      <View style={AgendaStyles.dropdownButton}>
        <View style={AgendaStyles.dropsownTextContainer}>
          <Image source={Images.icon_select_contry_deactive} style={AgendaStyles.icon} />
          <Text style={AgendaStyles.dropdownText}>{clinicName}</Text>
        </View>
      </View>

      <View style={AgendaStyles.heading3}>
        <Text style={AgendaStyles.slotText2}>{t('SelectRepeat')}</Text>
        <View style={AgendaStyles.modeContainer}>
          {['NoRepeat', 'Date', 'Week'].map((label, index) => {
            const repeatValue = index + 1;
            return (
              <TouchableOpacity
                key={label}
                style={[
                  AgendaStyles.modeButton2,
                  {
                    backgroundColor: isRepeat === repeatValue ? Colors.blue : Colors.white,
                    marginLeft: index === 0 ? 0 : '2%',
                  }
                ]}
                onPress={() => onRepeatChange(repeatValue)}
              >
                <Text
                  style={[
                    AgendaStyles.modeText2,
                    {
                      color: isRepeat === repeatValue ? Colors.white : Colors.blue
                    }
                  ]}
                >
                  {t(label)}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <View style={AgendaStyles.heading2}>
        <Text style={AgendaStyles.slotText2}>{t('TimeSlot')}</Text>
        <TouchableOpacity
          onPress={() => {
            setSlots([...slots, {
              fromTime: '',
              toTime: '',
              type: 'online',
              location: '',
              locationId: 0,
            }]);
          }}
        >
          <Image source={Images.icon_plus} style={AgendaStyles.iconStyle} />
        </TouchableOpacity>
      </View>

      <View style={{ width: '100%', alignItems: 'center' }}>
        {slots.map((slot, index) => (
          <ListingCard key={index} customStyles={{ width: '95%' }}>
            <View style={AgendaStyles.cardContainer}>
              <View style={AgendaStyles.heading}>
                <Text style={AgendaStyles.slotText}>{`${t('TimeSlot')} ${index + 1}`}</Text>
                <TouchableOpacity onPress={() => {
                  const updated = [...slots];
                  updated.splice(index, 1);
                  setSlots(updated);
                }}>
                  <Image source={Images.icon_delete} style={AgendaStyles.iconStyle} />
                </TouchableOpacity>
              </View>

              <View style={AgendaStyles.modeContainer}>
                {['online', 'offline'].map((type) => (
                  <TouchableOpacity
                    key={type}
                    style={[
                      AgendaStyles.modeButton,
                      {
                        backgroundColor: slot.type === type ? Colors.blue : Colors.white
                      }
                    ]}
                    onPress={() => {
                      if (
                        type == 'offline'
                        &&
                        GlobalSelectedClinicId == 0
                        &&
                        (!locationArr || locationArr?.length == 0)
                      ) {
                        setIsLocationModalVisible(true)
                        return;
                      } else if (
                        type == 'offline'
                        &&
                        GlobalSelectedClinicId !== 0
                      ) {
                        updateSlot(index, 'type', type)
                        updateSlot(index, 'location', {
                          id: 0,
                          locationName: "",
                          buildingName: "",
                          address: GlobalClinic?.address,
                        })
                        return;
                      }
                      updateSlot(index, 'type', type)
                    }}
                  >
                    <Text
                      style={[
                        AgendaStyles.modeText,
                        {
                          color: slot.type === type ? Colors.white : Colors.blue
                        }
                      ]}
                    >
                      {t(type.charAt(0).toUpperCase() + type.slice(1))}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <View style={AgendaStyles.slotContainer}>
                <TimePicker
                  value={slot.fromTime}
                  onChange={(time) => {
                    updateSlot(index, 'fromTime', time);
                    const calculatedToTime = add15Minutes(time);
                    updateSlot(index, 'toTime', calculatedToTime);
                  }}
                  label={t('FromTime')}
                />

                <TimePicker
                  value={slot.toTime}
                  onChange={(time) => updateSlot(index, 'toTime', time)}
                  label={t('ToTime')}
                  minTime={slot.fromTime}
                />
              </View>

              {(slot.type === 'offline' && GlobalSelectedClinicId == 0) && (
                <View style={AgendaStyles.addressContainer4}>
                  <CustomDropdown
                    heading={t('Address')}
                    placeholder={t('Select')}
                    selectedValue={slot.location}
                    onValueChange={(item) => updateSlot(index, 'location', item)}
                    options={locationArr}
                    width='100%'
                    type="location"
                    required={true}
                  />
                </View>
              )}
            </View>
          </ListingCard>
        ))}
      </View >

      <View style={AgendaStyles.availabilityButton2}>
        <CustomButton
          title={t('AddAvailability')}
          width="95%"
          onPress={handleAddAvailability}
        />
      </View>
    </>
  );
};

export default AddAvailabilitySection;
