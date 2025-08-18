import {
  API_METHODS,
  APP_RATING,
  END_POINT,
  ApiHandler,
  BASE_URL,
} from '../config';

export const AppRatingAction = data => {
  return async (dispatch, getState) => {
    dispatch({type: APP_RATING.ADD_APP_RATING_REQUEST});
    const reqParam = {
      id: data.id,
      userId: data.userId,
      userType: 'DOCTOR',
      rating: data.rating,
    };
    const method = API_METHODS.POST;
    const endPoint = BASE_URL + END_POINT.appRating;
    try {
      const response = await ApiHandler({endPoint, method, reqParam});
      if (response?.data?.status === 200) {
        if (response.data?.data) {
          dispatch({
            type: APP_RATING.ADD_APP_RATING_SUCCESS,
            payload: response.data,
          });
        } else {
          dispatch({type: APP_RATING.ADD_APP_RATING_FAIL, payload: response.data});
        }
      } else {
        dispatch({type: APP_RATING.ADD_APP_RATING_FAIL, payload: response.data});
      }
    } catch (err) {
      if (err.response?.status === 401) {
        dispatch({
          type: APP_RATING.ADD_APP_RATING_FAIL,
          payload: err.response.data,
        });
      } else {
        dispatch({type: APP_RATING.ADD_APP_RATING_FAIL, payload: err});
      }
    }
  };
};
