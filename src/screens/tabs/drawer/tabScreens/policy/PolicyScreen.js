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
import { PolicyStyles } from './PolicySyles';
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
  'Cancellation Policy',
  'Rescheduling Policy',
  'Contact Us',
];

// Translation key mapping
const typeKeyMap = {
  'Terms and Condition': 'TermsAndConditions',
  'Privacy and Policy': 'PrivacyPolicy',
  'Cancellation Policy': 'CancellationPolicy',
  'Rescheduling Policy': 'ReschedulingPolicy',
  'Contact Us': 'ContactUs',
};

const PolicyScreen = (props) => {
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
      style={PolicyStyles.background}
      resizeMode="cover"
    >
      {/* Header */}
      <View style={PolicyStyles.topView}>
        <TouchableOpacity
          style={PolicyStyles.tabNameContainer1}
          onPress={() => props.navigation.goBack()}
        >
          <Image
            source={Images.back_Icon}
            style={[
              PolicyStyles.backIcon,
              { transform: [{ scaleX: I18nManager.isRTL ? -1 : 1 }] },
            ]}
          />
        </TouchableOpacity>
        <View style={PolicyStyles.tabNameContainer}>
          <Text style={PolicyStyles.tabName}>{t('About')}</Text>
        </View>
      </View>

      {/* Main Content */}
      <View style={PolicyStyles.bottomView}>
        <FloatingBackgroundCard>
          {/* App Title */}
          <View style={PolicyStyles.part1}>
            <View style={PolicyStyles.infoIconContainer}>
              <Image
                source={Images.aboutIcon}
                style={PolicyStyles.aboutIcon}
                resizeMode="contain"
              />
            </View>
            <View>
              <Text style={PolicyStyles.appTitle}>
                {t('Medicine')}
                <Text style={PolicyStyles.appTitleDot}>.</Text>
              </Text>
              <Text style={PolicyStyles.appSubTitle}>{t('Doctor')}</Text>
            </View>
          </View>

          {/* Content Sections */}
          <View style={PolicyStyles.part2}>
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 30 }}
            >
              {types.map((type) => (
                <View key={type} style={{ marginBottom: 20 }}>
                  <Text style={PolicyStyles.faqQuestion}>
                    {t(typeKeyMap[type])}
                  </Text>
                  <Text style={PolicyStyles.descriptionText}>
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

export default connect(mapStateToProps, mapDispatchToProps)(PolicyScreen);
