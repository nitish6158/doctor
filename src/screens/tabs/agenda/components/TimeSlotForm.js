import React from 'react';
import { View, Text, TouchableOpacity, Image } from 'react-native';
import { AgendaStyles } from '../AgendaStyles';
import { Colors,Images } from '../../../../assets';
import { TimePicker } from '../../../../components/input';
import { AddressInput } from '../../../../components/input';
import { useTranslation } from '../../../../components/customhooks';

const TimeSlotForm = ({
  index,
  slot,
  onUpdate,
  onDelete,
  add15Minutes
}) => {
  const t = useTranslation();

  const handleTypeChange = (type) => {
    onUpdate(index, 'type', type);
  };

  const handleFromTimeChange = (time) => {
    onUpdate(index, 'fromTime', time);
    const calculatedToTime = add15Minutes(time);
    onUpdate(index, 'toTime', calculatedToTime);
  };

  const handleToTimeChange = (time) => {
    onUpdate(index, 'toTime', time);
  };

  const handleLocationChange = (text) => {
    onUpdate(index, 'location', text);
  };

  return (
    <View style={AgendaStyles.cardContainer}>
      <View style={AgendaStyles.heading}>
        <Text style={AgendaStyles.slotText}>{`${t('TimeSlot')} ${index + 1}`}</Text>
        <TouchableOpacity onPress={() => onDelete(index)}>
          <Image source={Images.icon_delete} style={AgendaStyles.iconStyle} />
        </TouchableOpacity>
      </View>

      <View style={AgendaStyles.modeContainer}>
        {['online', 'offline'].map((type) => (
          <TouchableOpacity
            key={type}
            style={[
              AgendaStyles.modeButton,
              { backgroundColor: slot.type === type ? Colors.blue : Colors.white }
            ]}
            onPress={() => handleTypeChange(type)}
          >
            <Text
              style={[
                AgendaStyles.modeText,
                { color: slot.type === type ? Colors.white : Colors.blue }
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
          onChange={handleFromTimeChange}
          label={t('FromTime')}
        />

        <TimePicker
          value={slot.toTime}
          onChange={handleToTimeChange}
          label={t('ToTime')}
          minTime={slot.fromTime}
        />
      </View>

      {slot.type === 'offline' && (
        <View style={AgendaStyles.addressContainer4}>
          <CustomTextInput
            heading={t('Address')}
            placeholder={t('EnterAddress')}
            value={slot.location}
            onChangeText={handleLocationChange}
            width="100%"
            icon={false}
            required = {true}
          />
        </View>
      )}
    </View>
  );
};

export default TimeSlotForm;
