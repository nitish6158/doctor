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
    {
      "pageIndex": 0,
      "pageSize": 500,
      "doctorId": data.userId,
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

export const DeleteNotification = id => {
  return async (dispatch, getState) => {
    dispatch({ type: NOTIFICATION.DELETE_REQUEST });
    const reqParam = {}
    const method = API_METHODS.POST;
    const endPoint = BASE_URL + END_POINT.deleteNotification(id);
    try {
      const response = await ApiHandler({ endPoint, method, reqParam });
      if (response?.data?.status === 200) {
        if (response.data?.data) {
          dispatch({
            type: NOTIFICATION.DELETE_SUCCESS,
            payload: response.data,
          });
        }
        else {
          dispatch({ type: NOTIFICATION.DELETE_FAIL, payload: response.data });
        }
      } else {
        dispatch({ type: NOTIFICATION.DELETE_FAIL, payload: response.data });
      }
    } catch (err) {
      if (err.response?.status === 401) {
        dispatch({ type: NOTIFICATION.DELETE_FAIL, payload: err.response.data });
      } else {
        dispatch({ type: NOTIFICATION.DELETE_FAIL, payload: err });
      }
    }
  };
};


export const ClearNotificationReducer = data => {
  return async (dispatch, getState) => {
    dispatch({ type: NOTIFICATION.CLEAR });
  };
};
