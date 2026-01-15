import {
  API_METHODS,
  AUTH,
  END_POINT,
  ApiHandler,
  BASE_URL,
} from '../../config';

export const VerifyOtpAction = data => {
  return async (dispatch, getState) => {
    dispatch({type: AUTH.VERIFY_OTP_REQUEST});
    const reqParam = {};
    const method = API_METHODS.GET;
    const endPoint = BASE_URL + END_POINT.getDoctorDetail(data);
    try {
      const response = await ApiHandler({endPoint, method, reqParam});
      if (response?.data?.status === 200) {
        if (response?.data?.data) {
          console.log(response?.data?.data);

          dispatch({
            type: AUTH.VERIFY_OTP_SUCCESS,
            payload: response.data,
          });
        } else {
          dispatch({type: AUTH.VERIFY_OTP_FAIL, payload: response.data});
        }
      } else {
        dispatch({type: AUTH.VERIFY_OTP_FAIL, payload: response.data});
      }
    } catch (err) {
      if (err.response?.status === 401) {
        dispatch({type: AUTH.VERIFY_OTP_FAIL, payload: err.response.data});
      } else {
        dispatch({type: AUTH.VERIFY_OTP_FAIL, payload: err});
      }
    }
  };
};

export const ResendOtpAction = data => {
  return async (dispatch, getState) => {
    dispatch({type: AUTH.RESENT_OTP_REQUEST});
    const reqParam = {};
    const method = API_METHODS.GET;
    const endPoint = BASE_URL + END_POINT.getDoctorDetail(data);
    try {
      const response = await ApiHandler({endPoint, method, reqParam});
      if (response?.data?.status === 200) {
        if (response?.data?.data) {
          console.log(response?.data?.data);

          dispatch({
            type: AUTH.RESENT_OTP_SUCCESS,
            payload: response.data,
          });
        } else {
          dispatch({type: AUTH.RESENT_OTP_FAIL, payload: response.data});
        }
      } else {
        dispatch({type: AUTH.RESENT_OTP_FAIL, payload: response.data});
      }
    } catch (err) {
      if (err.response?.status === 401) {
        dispatch({type: AUTH.RESENT_OTP_FAIL, payload: err.response.data});
      } else {
        dispatch({type: AUTH.RESENT_OTP_FAIL, payload: err});
      }
    }
  };
};
