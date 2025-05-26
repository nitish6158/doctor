import {
  API_METHODS,
  ABOUTUS,
  END_POINT,
  ApiHandler,
  BASE_URL,
} from '../config';


export const AboutUsAction = type => {
  return async (dispatch, getState) => {
    dispatch({ type: ABOUTUS.ABOUT_US_REQUEST });
    const reqParam = {
    };
    const method = API_METHODS.GET;
    const endPoint = BASE_URL + END_POINT.aboutUs(type);
    try {
      const response = await ApiHandler({ endPoint, method, reqParam });
      console.log(response,'vaishnaviiiiiii')
      if (response?.data?.status === 200) {
        if (response?.data?.data) {
          dispatch({
            type: ABOUTUS.ABOUT_US__SUCCESS,
            payload: response?.data,
          });
        }
        else {
          dispatch({ type: ABOUTUS.ABOUT_US_FAIL, payload: response.data });
        }
      } else {
        dispatch({ type: ABOUTUS.ABOUT_US_FAIL, payload: response.data });
      }
    } catch (err) {
      if (err.response?.status === 401) {
        dispatch({ type: ABOUTUS.ABOUT_US_FAIL, payload: err.response.data });
      } else {
        dispatch({ type: ABOUTUS.ABOUT_US_FAIL, payload: err });
      }
    }
  };
};
