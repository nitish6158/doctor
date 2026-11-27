import {
  API_METHODS,
  EXPERTISE,
  END_POINT,
  ApiHandler,
  BASE_URL,
} from '../config';

export const AddExpertiseAction = data => {
  return async (dispatch, getState) => {
    dispatch({type: EXPERTISE.ADD_EXPERTISE_REQUEST});
    const reqParam = {
      id: data.id,
      doctorId: data.doctorId,
      languageType: data.languageType,
      expertiseName: data.expertiseName,
    };

    const method = API_METHODS.POST;
    const endPoint = BASE_URL + END_POINT.addExpertise;
    try {
      const response = await ApiHandler({endPoint, method, reqParam});
      if (response?.data?.status === 200) {
        if (response.data?.data) {
          dispatch({
            type: EXPERTISE.ADD_EXPERTISE_SUCCESS,
            payload: response.data,
          });
        } else {
          dispatch({
            type: EXPERTISE.ADD_EXPERTISE_FAIL,
            payload: response.data,
          });
        }
      } else {
        dispatch({type: EXPERTISE.ADD_EXPERTISE_FAIL, payload: response.data});
      }
    } catch (err) {
      if (err.response?.status === 401) {
        dispatch({
          type: EXPERTISE.ADD_EXPERTISE_FAIL,
          payload: err.response.data,
        });
      } else {
        dispatch({type: EXPERTISE.ADD_EXPERTISE_FAIL, payload: err});
      }
    }
  };
};

export const GetExpertiseAction = data => {
  return async (dispatch, getState) => {
    dispatch({type: EXPERTISE.GET_EXPERTISE_REQUEST});
    const reqParam = {};
    const method = API_METHODS.GET;
    const endPoint = BASE_URL + END_POINT.getExpertise(data);
    try {
      const response = await ApiHandler({endPoint, method, reqParam});
      if (response?.data?.status === 200) {
        if (response?.data?.data) {
          console.log("TESTTTTTT",response.data.data)
          dispatch({
            type: EXPERTISE.GET_EXPERTISE_SUCCESS,
            payload: response?.data,
          });
        } else {
          dispatch({
            type: EXPERTISE.GET_EXPERTISE_FAIL,
            payload: response.data,
          });
        }
      } else {
        dispatch({type: EXPERTISE.GET_EXPERTISE_FAIL, payload: response.data});
      }
    } catch (err) {
      if (err.response?.status === 401) {
        dispatch({
          type: EXPERTISE.GET_EXPERTISE_FAIL,
          payload: err.response.data,
        });
      } else {
        dispatch({type: EXPERTISE.GET_EXPERTISE_FAIL, payload: err});
      }
    }
  };
};

export const ClearExpertieseReducerAction = data => {
  return async (dispatch, getState) => {
    dispatch({ type: EXPERTISE.CLEAR_EXPERTISE_REDUCER });
  };
};
