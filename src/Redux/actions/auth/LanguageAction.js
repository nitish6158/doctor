import {
  AUTH,
} from '../../config';
import { I18nManager } from 'react-native';
import RNRestart from 'react-native-restart';


export const LanguageAction = (lang) => {
  return async (dispatch, getState) => {
    dispatch({
      type: AUTH.SET_LANGUAGE,
      payload: lang,
    });

    const isArabic = lang === 'AR';
    const isCurrentlyRTL = I18nManager.isRTL;

    if (isArabic !== isCurrentlyRTL) {
      I18nManager.allowRTL(true);
      I18nManager.forceRTL(isArabic);
      RNRestart.restart();
    }
  };
};

export const UpdateIsVerifiedAction = data => {
  return async (dispatch, getState) => {
    dispatch({
        type: AUTH.SET_IS_VERIFIED,
        payload: data,
      });
  };
};
