import {
  API_METHODS,
  ABOUTUS,
  END_POINT,
  ApiHandler,
  BASE_URL,
} from '../config';

export const AboutUsAction = (type) => {
  return async (dispatch) => {
    dispatch({ type: ABOUTUS.ABOUT_US_REQUEST });

    const method = API_METHODS.GET;
    const endPoint = type === 'Contact Us' ? 
    BASE_URL + END_POINT.contactUs:
    BASE_URL + END_POINT.aboutUs(type);

    try {
      const response = await ApiHandler({ endPoint, method });

      if (response?.data?.status === 200 && response?.data?.data) {
        dispatch({
          type: ABOUTUS.ABOUT_US__SUCCESS,
          payload: type === 'Contact Us' ?
          {
            type,
            status: response.data.status,
            message: response.data.message,
            data: [...response.data.data],
          }:{
            type,
            status: response.data.status,
            message: response.data.message,
            data: response.data.data,
          },
        });
      } else {
        dispatch({
          type: ABOUTUS.ABOUT_US_FAIL,
          payload: response.data,
        });
      }
    } catch (err) {
      dispatch({
        type: ABOUTUS.ABOUT_US_FAIL,
        payload: err.response?.data || err,
      });
    }
  };
};
