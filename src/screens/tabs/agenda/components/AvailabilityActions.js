import React from 'react';
import { View ,Text} from 'react-native';
import { CustomButton } from '../../../../components/button';
import { AgendaStyles } from '../AgendaStyles';
import { Colors, ResponsiveFont, Fonts } from '../../../../assets';
import { useTranslation } from '../../../../components/customhooks';

const AvailabilityActions = ({
  showBoth = false,
  onAddPress,
  onBlockPress
}) => {
  const t = useTranslation();

  const buttonTextStyle1 = {
    fontFamily: Fonts.Medium,
    fontSize: ResponsiveFont(16),
    color: Colors.blue,
  };

  const buttonTextStyle2 = {
    fontFamily: Fonts.Medium,
    fontSize: ResponsiveFont(16),
    color: Colors.white,
  };

  if (showBoth) {
    return (
      <View style={AgendaStyles.availabilityButton}>
        <CustomButton
          title={t('BlockAvailability')}
          textStyle={buttonTextStyle1}
          width="48%"
          onPress={onBlockPress}
          backgroundColor={Colors.lightblue6}
        />
        <CustomButton
          title={t('AddAvailability')}
          width="48%"
          textStyle={buttonTextStyle2}
          onPress={onAddPress}
        />
      </View>
    );
  }

  return (
    <CustomButton
      title={t('AddAvailability')}
      width="90%"
      textStyle={buttonTextStyle2}
      onPress={onAddPress}
    />
  );
};

export default AvailabilityActions;
