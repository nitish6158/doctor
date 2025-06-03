import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ImageBackground,
  TouchableOpacity,
  Image,
  ScrollView,
} from 'react-native';
import { I18nManager } from 'react-native';
import { AboutStyles } from './AboutStyles';
import {
  Images,
} from '../../../../../assets';
import { FloatingBackgroundCard } from '../../../../../components/card';
import { useTranslation } from '../../../../../components/customhooks';
import { AboutUsAction } from '../../../../../Redux/actions';
import { connect } from 'react-redux';
import { htmlparse } from '../../../../../utility/Validator';
import { Loader } from '../../../../../components/modal';

const AboutScreen = props => {
  const t = useTranslation();
  const [aboutUsData, setAboutUsData] = useState('');

  useEffect(() => {
    getAbout();
  }, []);

  const getAbout = async () => {
    await props.AboutUsAction('Terms and Condition');
  };

  useEffect(() => {
    if (props?.data) {
      props.appLanguage == 'EN'
        ? setAboutUsData(props?.data?.englishContent)
        : props.appLanguage == 'FN'
          ? setAboutUsData(props?.data?.franchContent)
          : setAboutUsData(props?.data?.arabicContent);
    }
  }, [props.data]);
  return (
    <ImageBackground
      source={Images.backgroundImage}
      style={AboutStyles.background}
      resizeMode="cover">
      <View style={AboutStyles.topView}>
        <TouchableOpacity
          style={AboutStyles.tabNameContainer1}
          onPress={() => props.navigation.goBack()}>
          <Image source={Images.back_Icon} style={[AboutStyles.backIcon, {
            transform: [
              {
                scaleX: I18nManager.isRTL ? -1 : 1
              }]
          }]} />
        </TouchableOpacity>
        <View style={AboutStyles.tabNameContainer}>
          <Text style={AboutStyles.tabName}>{t('About')}</Text>
        </View>
      </View>

      <View style={AboutStyles.bottomView}>
        <FloatingBackgroundCard>
          <View style={AboutStyles.part1}>
            <View style={AboutStyles.infoIconContainer}>
              <Image
                source={Images.aboutIcon}
                style={AboutStyles.aboutIcon}
                resizeMode="contain"
              />
            </View>
            <View>
              <Text style={AboutStyles.appTitle}>
                {t('Medicine')}
                <Text style={AboutStyles.appTitleDot}>.</Text>
              </Text>
              <Text style={[AboutStyles.appSubTitle]}>{t('Doctor')}</Text>
            </View>
          </View>


          <View style={AboutStyles.part2}>
            <Text style={AboutStyles.faqQuestion}>About Medicine App</Text>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 30 }}>
              <Text style={AboutStyles.descriptionText}>
                {aboutUsData.replace(htmlparse, '')}
              </Text>
            </ScrollView>
          </View>
        </FloatingBackgroundCard>
      </View>
      <Loader visible={props.loading} />
    </ImageBackground>
  );
};

const mapStateToProps = state => {
  return {
    userId: state.authReducer.userId,
    loading: state.aboutUsReducer.loading,
    responseCode: state.aboutUsReducer.responseCode,
    errMsg: state.aboutUsReducer.errMsg,
    data: state.aboutUsReducer.data,
    appLanguage: state.authReducer.appLanguage,
  };
};

const mapDispatchToProps = {
  AboutUsAction,
};
export default connect(mapStateToProps, mapDispatchToProps)(AboutScreen);
