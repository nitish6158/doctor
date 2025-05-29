import React from 'react';
import { View, TouchableOpacity, Image, Text } from 'react-native';
import { useTranslation } from '../../../../components/customhooks';
import { AgendaStyles } from '../AgendaStyles';
import { Images } from '../../../../assets';
import { I18nManager } from 'react-native';
const TopBar = ({ onBack, onDiscard, showBack = true }) => {
  const t = useTranslation();

  return (
    <View style={AgendaStyles.topView}>
      {showBack ? (
        <>
          <TouchableOpacity
            style={AgendaStyles.tabNameContainer1}
            onPress={onBack}
          >
            <Image
              source={Images.back_Icon}
              style={[AgendaStyles.backIcon, {
                transform: [
                  {
                    scaleX: I18nManager.isRTL ? -1 : 1
                  }]
              }
              ]}
            />
          </TouchableOpacity>
          <View style={AgendaStyles.tabNameContainer}>
            <Text style={AgendaStyles.tabName}>{t('MyAgenda')}</Text>
          </View>
        </>
      ) : (
        <TouchableOpacity
          style={AgendaStyles.crossButtonContainer}
          onPress={onDiscard}
        >
          <Image
            source={Images.icon_cross}
            style={AgendaStyles.iconStyle}
          />
        </TouchableOpacity>
      )}
    </View>
  );
};

export default TopBar;
