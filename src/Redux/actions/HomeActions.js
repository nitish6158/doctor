import {
  API_METHODS,
  COUNT,
  END_POINT,
  ApiHandler,
  BASE_URL,
} from '../config';


export const GetCountsAction = data => {
  return async (dispatch, getState) => {
    dispatch({ type: COUNT.COUNT_REQUEST });
    const reqParam = {}

    const method = API_METHODS.GET;
    const endPoint = BASE_URL + END_POINT.allCounts(data);
    try {
      const response = await ApiHandler({ endPoint, method, reqParam });
      if (response?.data?.status === 200) {
        if (response.data?.data) {
          dispatch({
            type: COUNT.COUNT_SUCCESS,
            payload: response.data,
          });
        }
        else {
          dispatch({ type: COUNT.COUNT_FAIL, payload: response.data });
        }
      } else {
        dispatch({ type: COUNT.COUNT_FAIL, payload: response.data });
      }
    } catch (err) {
      if (err.response?.status === 401) {
        dispatch({ type: COUNT.COUNT_FAIL, payload: err.response.data });
      } else {
        dispatch({ type: COUNT.COUNT_FAIL, payload: err });
      }
    }
  };
};
