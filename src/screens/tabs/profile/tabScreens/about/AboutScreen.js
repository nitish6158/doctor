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

// API types
const types = [
  'Terms and Condition',
  'Privacy and Policy',
  'About Us',
  'Cancellation Policy',
  'Rescheduling Policy',
  'Contact Us',
];

// Translation key mapping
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
  const [allContent, setAllContent] = useState({});

  // Fetch all content types from API
  useEffect(() => {
    const fetchAll = async () => {
      for (const type of types) {
        await props.AboutUsAction(type);
      }
    };
    fetchAll();
  }, []);

  // Store and localize content by language
  useEffect(() => {
    const newContent = {};
    types.forEach((type) => {
      const content = props.data?.[type];
      if (content) {
        newContent[type] =
          props.appLanguage === 'EN'
            ? content.englishContent
            : props.appLanguage === 'FN'
            ? content.franchContent
            : content.arabicContent;
      }
    });
    setAllContent(newContent);
  }, [props.data, props.appLanguage]);

  return (
    <ImageBackground
      source={Images.backgroundImage}
      style={AboutStyles.background}
      resizeMode="cover"
    >
      {/* Header */}
      <View style={AboutStyles.topView}>
        <TouchableOpacity
          style={AboutStyles.tabNameContainer1}
          onPress={() => props.navigation.goBack()}
        >
          <Image
            source={Images.back_Icon}
            style={[
              AboutStyles.backIcon,
              { transform: [{ scaleX: I18nManager.isRTL ? -1 : 1 }] },
            ]}
          />
        </TouchableOpacity>
        <View style={AboutStyles.tabNameContainer}>
          <Text style={AboutStyles.tabName}>{t('About')}</Text>
        </View>
      </View>

      {/* Main Content */}
      <View style={AboutStyles.bottomView}>
        <FloatingBackgroundCard>
          {/* App Title */}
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

          {/* Content Sections */}
          <View style={AboutStyles.part2}>
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 30 }}
            >
              {types.map((type) => (
                <View key={type} style={{ marginBottom: 20 }}>
                  <Text style={AboutStyles.faqQuestion}>
                    {t(typeKeyMap[type])}
                  </Text>
                  <Text style={AboutStyles.descriptionText}>
                    {(allContent[type] || '').replace(htmlparse, '')}
                  </Text>
                </View>
              ))}
            </ScrollView>
          </View>
        </FloatingBackgroundCard>
      </View>

      <Loader visible={props.loading} />
    </ImageBackground>
  );
};

const mapStateToProps = (state) => ({
  userId: state.authReducer.userId,
  loading: state.aboutUsReducer.loading,
  responseCode: state.aboutUsReducer.responseCode,
  errMsg: state.aboutUsReducer.errMsg,
  data: state.aboutUsReducer.data,
  appLanguage: state.authReducer.appLanguage,
  appName: state.authReducer.appName,
});

const mapDispatchToProps = {
  AboutUsAction,
};

export default connect(mapStateToProps, mapDispatchToProps)(AboutScreen);
