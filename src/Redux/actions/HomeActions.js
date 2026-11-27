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


export const GetPatientAction = data => {
  return async (dispatch, getState) => {
    dispatch({ type: COUNT.GET_PATIENT_REQUEST });
    console.log(data);
    const reqParam = {
      "pageIndex": data.pageIndex,
      "pageSize": data.pageSize,
      "searchText": data.searchText,
      "direction": data.direction,
      "filterByFieldName": data.filterByFieldName,
      "doctorId": data.doctorId,
      "patientId": data.patientId,
      "languageType": data.languageType
    }
    const method = API_METHODS.POST;
    const endPoint = BASE_URL + END_POINT.getAllPatientByDoctorId;
    try {
      const response = await ApiHandler({ endPoint, method, reqParam });
      if (response?.data?.status === 200) {
        dispatch({
          type: COUNT.GET_PATIENT_SUCCESS,
          payload: response.data,
        });
      } else {
        dispatch({ type: COUNT.GET_PATIENT_FAIL, payload: response.data });
      }
    } catch (err) {
      if (err.response?.status === 401) {
        dispatch({
          type: COUNT.GET_PATIENT_FAIL,
          payload: err.response.data,
        });
      } else {
        dispatch({ type: COUNT.GET_PATIENT_FAIL, payload: err });
      }
    }
  };
};


export const UploadDocumentForOnlineAccess = data => {
  return async (dispatch, getState) => {
    dispatch({ type: COUNT.DOC_REQUEST });
    const reqParam = {
      userId:data.userId,
      contract:data.url
    }
    const method = API_METHODS.GET;
    const endPoint = BASE_URL + END_POINT.onlineConsult(reqParam);
    try {
      const response = await ApiHandler({ endPoint, method, reqParam });
      if (response?.data?.status === 200) {
        if (response.data?.data) {
          dispatch({
            type: COUNT.DOC_SUCCESS,
            payload: response.data,
          });
        }
        else {
          dispatch({ type: COUNT.DOC_FAIL, payload: response.data });
        }
      } else {
        dispatch({ type: COUNT.DOC_FAIL, payload: response.data });
      }
    } catch (err) {
      if (err.response?.status === 401) {
        dispatch({ type: COUNT.DOC_FAIL, payload: err.response.data });
      } else {
        dispatch({ type: COUNT.DOC_FAIL, payload: err });
      }
    }
  };
};

export const ClearHomeReducer = data => {
  return async (dispatch, getState) => {
    dispatch({ type: COUNT.CLEAR });
  };
};