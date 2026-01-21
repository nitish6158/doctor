import React, { createContext, useContext, useEffect, useState } from 'react';
import { I18nManager, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import RNRestart from 'react-native-restart';
import { setCalendarLocale, configureCalendarLocales } from '../utility/constant';

const LanguageContext = createContext();

export const LanguageProvider = ({ children }) => {
  const [appLanguage, setAppLanguage] = useState('EN');
  const [isReady, setIsReady] = useState(false);
  // RTL / LTR handling
  useEffect(() => {
    if (!isReady) return;

    const shouldBeRTL = appLanguage === 'AR';

    AsyncStorage.setItem('app-language', appLanguage);
    setCalendarLocale(appLanguage);

    if (I18nManager.isRTL !== shouldBeRTL) {
      I18nManager.allowRTL(shouldBeRTL);
      I18nManager.forceRTL(shouldBeRTL);
      RNRestart.restart();
    }
  }, [appLanguage, isReady]);

  // Load saved language
  useEffect(() => {
    (async () => {
      configureCalendarLocales();

      const saved = await AsyncStorage.getItem('app-language');
      if (saved) {
        setAppLanguage(saved);
        setCalendarLocale(saved);
      }
      setIsReady(true);
    })();
  }, []);


  const changeLanguage = (lang) => {
    if (lang !== appLanguage) {
      setAppLanguage(lang);
    }
  };

  if (!isReady) return null;

  return (
    <LanguageContext.Provider value={{ appLanguage, changeLanguage, isReady }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used inside LanguageProvider');
  }
  return ctx;
};
