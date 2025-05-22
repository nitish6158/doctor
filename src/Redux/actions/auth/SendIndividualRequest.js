import {
    API_METHODS,
    AUTH,
    END_POINT,
    ApiHandler,
    BASE_URL,
  } from '../../config';
  

export const SendIndividualRequest = id => {
  return async (dispatch, getState) => {
    dispatch({ type: AUTH.INDIVIDUAL_REQUEST_REQUEST });
    const reqParam = {
    };
    const method = API_METHODS.POST;
    const endPoint = BASE_URL + END_POINT.sendIndividualRequest(id);
    try {
      const response = await ApiHandler({ endPoint, method, reqParam });
      if (response?.data?.status === 200) {
        if (response?.data?.data) {
          dispatch({
            type: AUTH.INDIVIDUAL_REQUEST_SUCCESS,
            payload: response.data,
          });
        }
        else {
          dispatch({ type: AUTH.INDIVIDUAL_REQUEST_FAIL, payload: response.data });
        }
      } else {
        dispatch({ type: AUTH.INDIVIDUAL_REQUEST_FAIL, payload: response.data });
      }
    } catch (err) {
      if (err.response?.status === 401) {
        dispatch({ type: AUTH.INDIVIDUAL_REQUEST_FAIL, payload: err.response.data });
      } else {
        dispatch({ type: AUTH.INDIVIDUAL_REQUEST_FAIL, payload: err });
      }
    }
  };
};




export const ClearStatusOfRequestIndividual = data => {
  return async (dispatch, getState) => {
    dispatch({ type: AUTH.CLEAR_REQUEST_STATUS });
  };
};
