import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ImageBackground,
  TouchableOpacity,
  Image,
  ScrollView,
  I18nManager,
} from 'react-native';
import { connect } from 'react-redux';
import { AboutStyles } from './AboutStyles';
import { Images } from '../../../../../assets';
import { FloatingBackgroundCard } from '../../../../../components/card';
import { useTranslation } from '../../../../../components/customhooks';
import { AboutUsAction } from '../../../../../Redux/actions';
import { htmlparse } from '../../../../../utility/Validator';
import { Loader } from '../../../../../components/modal';
import AppWrapper from '../../../../../components/AppWrapper';
import { useLanguage } from '../../../../../context/LanguageContext';
const types = [
  'Terms and Condition',
  'Privacy and Policy',
  'About Us',
  'Cancellation Policy',
  'Rescheduling Policy',
  'Contact Us',
];

const typeKeyMap = {
  'Terms and Condition': 'TermsAndConditions',
  'Privacy and Policy': 'PrivacyPolicy',
  'About Us': 'AboutUs',
  'Cancellation Policy': 'CancellationPolicy',
  'Rescheduling Policy': 'ReschedulingPolicy',
  'Contact Us': 'ContactUs',
};

const AboutScreen = (props) => {
  const t = useTranslation();
    const { appLanguage } = useLanguage();

  const [cleanedContent, setCleanedContent] = useState(t('NoDataFound'))

  useEffect(() => {
    const fetchAll = async () => {
      await props.AboutUsAction('About Us');
    };
    fetchAll();
  }, []);

  useEffect(() => {
    if (props.responseCode === 200) {
      let rawContent =
        appLanguage?.toLowerCase() == 'en' ?
          props?.data?.[types[2]]?.englishContent
          :
          appLanguage?.toLowerCase() == 'fn'
            ?
            props?.data?.[types[2]]?.franchContent
            :
            props?.data?.[types[2]]?.arabicContent;
      rawContent = typeof rawContent === 'string' ? rawContent : '';
      rawContent = rawContent.replace(htmlparse, '');
      setCleanedContent(!rawContent ? t('NoDataFound') : rawContent)
    }
  }, [props.responseCode, props.data])

  return (
    <AppWrapper>
      <ImageBackground
        source={Images.backgroundImage}
        style={AboutStyles.background}
        resizeMode="cover"
      >
        <View style={AboutStyles.header}>
          <View style={AboutStyles.header5}>
            <TouchableOpacity
              style={AboutStyles.backIconContainer}
              onPress={() => {
                props.navigation.goBack();
              }}>
              <Image
                source={Images.back_Icon}
                style={[
                  AboutStyles.backIcon,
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
            <View style={AboutStyles.centerContainer}>
              <Text style={AboutStyles.tabName}>{t('About')}</Text>
            </View>
          </View>
        </View>

        <View style={AboutStyles.bottomView}>
          <View style={AboutStyles.whiteCard}>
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
                <Text style={AboutStyles.appSubTitle}>{t('Doctor')}</Text>
              </View>
            </View>
            <Text style={AboutStyles.faqQuestion}>{t('About')} {props.appName} {t('App')}</Text>
            {!props.loading &&
              <Text style={AboutStyles.content}>{cleanedContent}</Text>
            }
          </View>
        </View>

        <Loader visible={props.loading} />
      </ImageBackground>
    </AppWrapper>
  );
};

const mapStateToProps = (state) => ({
  userId: state.authReducer.userId,
  loading: state.aboutUsReducer.loading,
  responseCode: state.aboutUsReducer.responseCode,
  errMsg: state.aboutUsReducer.errMsg,
  data: state.aboutUsReducer.data,
  appName: state.authReducer.appName,
});

const mapDispatchToProps = {
  AboutUsAction,
};

export default connect(mapStateToProps, mapDispatchToProps)(AboutScreen);
