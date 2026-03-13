import React, { useState, useEffect } from 'react';
import { FlatList, TouchableOpacity, View, Text } from 'react-native';
import moment from 'moment';
import { Colors, Fonts } from '../../assets';
import {
  fontScale,
  radiusScale,
  verticalScale,
  horizontalScale,
} from '../../utility/DimensionConstant';
import { Dimensions } from 'react-native';

const screenWidth = Dimensions.get('window').width;
const HorizontalCalendar = ({ onDateSelect }) => {
  const ITEM_WIDTH = screenWidth / 7;
  const [daysArray, setDaysArray] = useState([]);
  const [selectedIndex, setSelectedIndex] = useState(0);

  // Generate 7 days (today + next 6)
  useEffect(() => {
    const days = [];
    for (let i = 0; i < 7; i++) {
      const date = moment().add(i, 'days');
      days.push({
        day: date.format('ddd'), // Mon, Tue
        date: date.format('DD'), // 01, 02
        apiDate: date.format('YYYY-MM-DD'), // for API
      });
    }
    setDaysArray(days);
  }, []);

  return (
    <FlatList
      horizontal
      showsHorizontalScrollIndicator={false}
      data={daysArray}
      keyExtractor={(item, index) => index.toString()}
      renderItem={({ item, index }) => {
        const isSelected = index === selectedIndex;
        return (
          <TouchableOpacity
            onPress={() => {
              setSelectedIndex(index);
              onDateSelect(item.apiDate);
            }}
            style={{
              width: ITEM_WIDTH,
              alignItems: 'center',
            }}>
            {/* Day name above the box */}
            <Text
              style={{
                fontFamily: Fonts.Bold,
                fontSize: fontScale(14),
                marginBottom: verticalScale(6),
                color: Colors.black,
              }}>
              {item.day}
            </Text>

            {/* Date box */}
            <View
              style={[
                {
                  width: ITEM_WIDTH - horizontalScale(8),
                  height: verticalScale(45),
                  // borderRadius: radiusScale(10),
                  alignItems: 'center',
                  justifyContent: 'center',
                  // borderWidth: 1,
                },
                isSelected
                  ? {
                    backgroundColor: Colors.font_blue,
                    borderColor: Colors.font_blue,
                    borderWidth: 1,
                    borderRadius: radiusScale(10),
                  }
                  : {
                    backgroundColor: Colors.white,
                    borderColor: Colors.light_gray,
                  },
              ]}>
              <Text
                style={{
                  fontFamily: Fonts.Medium,
                  fontSize: fontScale(16),
                  color: isSelected ? Colors.white : Colors.black,
                }}>
                {item.date}
              </Text>
            </View>
          </TouchableOpacity>
        );
      }}
    />
  );
};

export default HorizontalCalendar;
