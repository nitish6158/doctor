LanguageScreen;

import React, { useState } from 'react';
import {
  View,
  Text,
  ImageBackground,
  TouchableOpacity,
  Image,
} from 'react-native';
import { I18nManager } from 'react-native';
import { LanguageStyles } from './LanguageStyles';
import {
  Images,
  Colors,
} from '../../../../../assets';
import { FloatingBackgroundCard } from '../../../../../components/card';
import { useTranslation } from '../../../../../components/customhooks';
import {
  LanguageSelectionButton,
  CustomButton,
} from '../../../../../components/button';
import { LanguageAction } from '../../../../../Redux/actions';
import { connect } from 'react-redux';
import AppWrapper from '../../../../../components/AppWrapper';
import { useLanguage } from '../../../../../context/LanguageContext';
const LanguageScreen = props => {
  const t = useTranslation();
  const { appLanguage, changeLanguage } = useLanguage();

  const [selectedLanguage, setSelectedLanguage] = useState(appLanguage);


  const handleLanguage = async () => {
    if (selectedLanguage !== appLanguage) {
      changeLanguage(selectedLanguage);
    }
  };


  return (
    <AppWrapper>
      <ImageBackground
        source={Images.backgroundImage}
        style={LanguageStyles.background}
        resizeMode="cover">

        {/* <View style={LanguageStyles.topView}>
          <TouchableOpacity
            style={LanguageStyles.tabNameContainer1}
            onPress={() => props.navigation.goBack()}>
            <Image source={Images.back_Icon} style={[LanguageStyles.backIcon, {
              transform: [
                {
                  scaleX: I18nManager.isRTL ? -1 : 1
                }]
            }]} />
          </TouchableOpacity>
          <View style={LanguageStyles.tabNameContainer}>
            <Text style={LanguageStyles.tabName}>{t('Language')}</Text>
          </View>
        </View> */}

        <View style={LanguageStyles.header}>
          <View style={LanguageStyles.header5}>
            <TouchableOpacity
              style={LanguageStyles.backIconContainer}
              onPress={() => {
                props.navigation.goBack();
              }}>
              <Image
                source={Images.back_Icon}
                style={[
                  LanguageStyles.backIcon,
                  {
                    transform: [
                      {
                        scaleX: I18nManager.isRTL ? -1 : 1
                      }
                    ]
                  }
                ]}
              />
            </TouchableOpacity>
            <View style={LanguageStyles.centerContainer}>
              <Text style={LanguageStyles.tabName}>{t('Language')}</Text>
            </View>
          </View>
        </View>


        <View style={LanguageStyles.bottomView}>
          <FloatingBackgroundCard>
            <View style={LanguageStyles.textContainer}>
              <Text style={LanguageStyles.heading}>
                {t('ChoosePreferredLanguage')}
              </Text>
            </View>
            <View style={LanguageStyles.bottomView}>
              <LanguageSelectionButton
                placeholder="English"
                selectedValue={selectedLanguage === 'EN' ? 'English' : ''}
                type="english"
                isSelected={selectedLanguage === 'EN'}
                onPress={() => setSelectedLanguage('EN')}
              />

              <LanguageSelectionButton
                placeholder="Langue"
                selectedValue={selectedLanguage === 'FN' ? 'Langue' : ''}
                type="france"
                isSelected={selectedLanguage === 'FN'}
                onPress={() => setSelectedLanguage('FN')}
              />

              <LanguageSelectionButton
                placeholder="لغة"
                selectedValue={selectedLanguage === 'AR' ? 'لغة' : ''}
                type="arabic"
                isSelected={selectedLanguage === 'AR'}
                onPress={() => setSelectedLanguage('AR')}
              />

              <CustomButton
                title={t('ChangeLanguage')}
                onPress={handleLanguage}
                backgroundColor={Colors.blue}
                textColor={Colors.white}
                width="95%"
                marginVertical="5%"
              />
            </View>
          </FloatingBackgroundCard>
        </View>
      </ImageBackground>
    </AppWrapper>
  );
};

const mapStateToProps = state => {
  return {
    loading: state.authReducer.loading,
    errMsg: state.authReducer.errMsg,
    responseCode: state.authReducer.responseCode,
  };
};

const mapDispatchToProps = {
  LanguageAction,
};
export default connect(mapStateToProps, mapDispatchToProps)(LanguageScreen);
