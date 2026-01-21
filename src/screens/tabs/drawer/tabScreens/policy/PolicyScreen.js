import React, { useEffect, useState, useCallback, useMemo, useRef } from 'react';
import {
  View,
  Text,
  ImageBackground,
  Image,
  I18nManager,
  FlatList,
  Pressable,
} from 'react-native';
import { connect } from 'react-redux';
import { PolicyStyles } from './PolicySyles';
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
  const [expandedCard, setExpandedCard] = useState(types[0]);
  const fetchedCards = useRef(new Set());
  const { appLanguage } = useLanguage();

  const {  data, loading } = props;

  const languageKey = useMemo(() => {
    switch (appLanguage?.toLowerCase()) {
      case 'en':
        return 'englishContent';
      case 'fn':
        return 'franchContent';
      default:
        return 'arabicContent';
    }
  }, [appLanguage]);

  // Fetch on mount for initial card
  useEffect(() => {
    if (!fetchedCards.current.has(types[0])) {
      props.AboutUsAction(types[0]);
      fetchedCards.current.add(types[0]);
    }
  }, []);

  // Fetch when expandedCard changes to a new one
  useEffect(() => {
    if (expandedCard && !fetchedCards.current.has(expandedCard)) {
      props.AboutUsAction(expandedCard);
      fetchedCards.current.add(expandedCard);
    }
  }, [expandedCard, props]);

  const handleCardToggle = useCallback((item) => {
    if (item !== expandedCard) {
      setExpandedCard(item);
    }
  }, [expandedCard]);

  const renderContact = useCallback(({ item }) => (
    <Text style={PolicyStyles.content}>
      {`${t('Email')} : ${item.email}   ${t('mobileNo')} : ${item.mobileNo}`}
    </Text>
  ), [t]);

  const RenderCards = useCallback(({ item }) => {
    const rawContent = data?.[item]?.[languageKey] ?? '';
    const content = typeof rawContent === 'string' ? rawContent.replace(htmlparse, '') : '';
    const cleanedContent = content.trim();
    const isExpanded = expandedCard === item;

    const showNoData = !loading && !cleanedContent && item !== 'Contact Us';

    return (
      <Pressable
        style={PolicyStyles.card}
        onPress={() => handleCardToggle(item)}
        accessibilityRole="button"
        accessibilityLabel={t(typeKeyMap[item])}
      >
        <View style={PolicyStyles.cardHeader}>
          <Text style={PolicyStyles.faqQuestion}>{t(typeKeyMap[item])}</Text>
          {!isExpanded && <Image
            source={Images.icon_dropdown}
            style={[
              PolicyStyles.dropIcon,
              { transform: [{ scaleY: isExpanded ? -1 : 1 }] },
            ]}
          />
          }
        </View>

        {isExpanded && (
          <>
            {item === 'Contact Us' ? (
              <FlatList
                data={data?.[item] ?? []}
                keyExtractor={(contactItem) => contactItem?.id?.toString()}
                renderItem={renderContact}
                scrollEnabled={false}
              />
            ) : (
              <>
                {loading ? null : (
                  <Text style={PolicyStyles.content}>
                    {showNoData ? t('NoDataFound') : cleanedContent}
                  </Text>
                )}
              </>
            )}
          </>
        )}
      </Pressable>
    );
  }, [expandedCard, data, languageKey, renderContact, loading, t]);

  const renderKey = useCallback((item) => item, []);

  return (
    <AppWrapper>
      <ImageBackground
        source={Images.backgroundImage}
        style={PolicyStyles.background}
        resizeMode="cover"
      >
        <View style={PolicyStyles.header}>
          <View style={PolicyStyles.header5}>
            <Pressable
              style={PolicyStyles.backIconContainer}
              onPress={() => props.navigation.goBack()}
              accessibilityRole="button"
              accessibilityLabel={t('GoBack')}
            >
              <Image
                source={Images.back_Icon}
                style={[
                  PolicyStyles.backIcon,
                  { transform: [{ scaleX: I18nManager.isRTL ? -1 : 1 }] },
                ]}
              />
            </Pressable>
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
              keyExtractor={renderKey}
              contentContainerStyle={PolicyStyles.contentContainerStyle}
              showsVerticalScrollIndicator={false}
              removeClippedSubviews
              initialNumToRender={2}
            />
          </FloatingBackgroundCard>
        </View>

        <Loader visible={loading} />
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

export default connect(mapStateToProps, mapDispatchToProps)(PolicyScreen);
