import {
  API_METHODS,
  NOTIFICATION,
  END_POINT,
  ApiHandler,
  BASE_URL,
} from '../config';

export const NotificationHistoryAction = data => {
  return async (dispatch, getState) => {
    dispatch({ type: NOTIFICATION.HISTORY_REQUEST });
    const reqParam =
    // {
    //   "clinicId": data.clinicId,
    //   "doctorId": data.doctorId,
    //   "date": data.date,
    // }
    {
      "pageIndex": 0,
      "pageSize": 500,
      "doctorId": data.doctorId,
    }
    const method = API_METHODS.POST;
    const endPoint = BASE_URL + END_POINT.NotificatioHistory;
    try {
      const response = await ApiHandler({ endPoint, method, reqParam });
      if (response?.data?.status === 200) {
        if (response.data?.data) {
          dispatch({
            type: NOTIFICATION.HISTORY_SUCCESS,
            payload: response.data,
          });
        }
        else {
          dispatch({ type: NOTIFICATION.HISTORY_FAIL, payload: response.data });
        }
      } else {
        dispatch({ type: NOTIFICATION.HISTORY_FAIL, payload: response.data });
      }
    } catch (err) {
      if (err.response?.status === 401) {
        dispatch({ type: NOTIFICATION.HISTORY_FAIL, payload: err.response.data });
      } else {
        dispatch({ type: NOTIFICATION.HISTORY_FAIL, payload: err });
      }
    }
  };
};
