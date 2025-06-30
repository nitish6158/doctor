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
import { FlatList } from 'react-native-gesture-handler';
import AppWrapper from '../../../../../components/AppWrapper';

const types = [
  'Terms and Condition',
  'Privacy and Policy',
  'Cancellation Policy',
  'Rescheduling Policy',
  'Contact Us',
];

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
  const [expandedCard, setExpandedCard] = useState(types[0]);

  const renderContact = ({ item }) => {
    return (
      <Text style={PolicyStyles.content}>{t('Email')} : {item.email} {t('mobileNo')} : {item.mobileNo}</Text>
    )
  }

  const RenderCards = ({ item }) => {
    const rawContent =
      props?.appLanguage?.toLowerCase() == 'en' ?
        props?.data?.[item]?.englishContent
        :
        props?.appLanguage?.toLowerCase() == 'fn'
          ?
          props?.data?.[item]?.franchContent
          :
          props?.data?.[item]?.arabicContent;

    const content = typeof rawContent === 'string' ? rawContent : '';
    let cleanedContent = content.replace(htmlparse, '');
    cleanedContent = !cleanedContent ? t('NoDataFound') : cleanedContent;

    return (
      <View style={PolicyStyles.card}>
        <View style={PolicyStyles.cardHeader}>
          <TouchableOpacity
            onPress={() => {
              setExpandedCard(prev => (prev === item ? null : item));
            }}
            disabled={item === expandedCard}
          >
            <Text style={PolicyStyles.faqQuestion}>{t(typeKeyMap[item])}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => {
              setExpandedCard(prev => (prev === item ? null : item));
            }}
            disabled={item === expandedCard}
          >
            <Image
              source={Images.icon_dropdown}
              style={[
                PolicyStyles.dropIcon,
                { transform: [{ scaleY: item === expandedCard ? -1 : 1 }] },
              ]}
            />
          </TouchableOpacity>
        </View>
        {item === expandedCard &&
          <>
            {item === 'Contact Us' ?
              <>
                {
                  <FlatList
                    data={props?.data[item]}
                    keyExtractor={(item) => item?.id?.toString()}
                    renderItem={renderContact}
                  />
                }
              </>
              :
              <>
                {item === expandedCard && !props.loading && (
                  <Text style={PolicyStyles.content}>{cleanedContent}</Text>
                )}
              </>
            }
          </>}

      </View>
    );
  };

  useEffect(() => {
    const fetchAll = async () => {
      await props.AboutUsAction(expandedCard);
    };
    fetchAll();
  }, [expandedCard]);

  return (
    <AppWrapper>
      <ImageBackground
        source={Images.backgroundImage}
        style={PolicyStyles.background}
        resizeMode="cover"
      >
        <View style={PolicyStyles.header}>
          <View style={PolicyStyles.header5}>
            <TouchableOpacity
              style={PolicyStyles.backIconContainer}
              onPress={() => {
                props.navigation.goBack();
              }}>
              <Image
                source={Images.back_Icon}
                style={[
                  PolicyStyles.backIcon,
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
            <View style={PolicyStyles.centerContainer}>
              <Text style={PolicyStyles.tabName}>{t('Policy')}</Text>
            </View>
          </View>
        </View>

        <View style={PolicyStyles.bottomView}>
          <FloatingBackgroundCard>
            <FlatList
              data={types}
              renderItem={RenderCards}
              keyExtractor={(item) => item}
              contentContainerStyle={PolicyStyles.contentContainerStyle}
              showsVerticalScrollIndicator={false}
            />
          </FloatingBackgroundCard>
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
  appLanguage: state.authReducer.appLanguage,
  appName: state.authReducer.appName,
});

const mapDispatchToProps = {
  AboutUsAction,
};

export default connect(mapStateToProps, mapDispatchToProps)(PolicyScreen);
