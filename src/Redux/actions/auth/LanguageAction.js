import {
  AUTH,
} from '../../config';



export const LanguageAction = (lang) => {
  return dispatch => {
    dispatch({
      type: AUTH.SET_LANGUAGE,
      payload: lang,
    });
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
