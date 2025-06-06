import {
  API_METHODS,
  AUTH,
  END_POINT,
  ApiHandler,
  BASE_URL,
} from '../../config';


export const LogoutAction = data => {
  return async (dispatch, getState) => {
    dispatch({ type: AUTH.LOGOUT_USER });
  };
};

export const ClearErrorStatus = data => {
  return async (dispatch, getState) => {
    dispatch({ type: AUTH.CLEAR_ERROR_STATUS });
  };
};

export const LoginAction = data => {
  return async (dispatch, getState) => {
    dispatch({ type: AUTH.LOGIN_REQUEST });
    const reqParam = {
      "email": data.email,
      "password": data.password,
      "userType": 'DOCTOR',
      "deviceToken": data.deviceToken,
      "deviceType": data.deviceType,
    };
    const method = API_METHODS.POST;
    const endPoint = BASE_URL + END_POINT.login;
    try {
      const response = await ApiHandler({ endPoint, method, reqParam });
      if (response?.data?.status === 200) {
        if (response?.data?.data) {
          console.log(response?.data?.data)
          dispatch({
            type: AUTH.LOGIN_SUCCESS,
            payload: response.data,
          });
        }
        else {
          dispatch({ type: AUTH.LOGIN_FAIL, payload: response.data });
        }
      } else {
        dispatch({ type: AUTH.LOGIN_FAIL, payload: response.data });
      }
    } catch (err) {
      if (err.response?.status === 401) {
        dispatch({ type: AUTH.LOGIN_FAIL, payload: err.response.data });
      } else {
        dispatch({ type: AUTH.LOGIN_FAIL, payload: err });
      }
    }
  };
};

export const UpdateUserInfo = data => {
  return async (dispatch, getState) => {
    dispatch({ type: AUTH.UPDATE_ACCOUNT_REQUEST });
    const reqParam = {
    };
    const method = API_METHODS.GET;
    const endPoint = BASE_URL + END_POINT.getDoctorDetail(data);
    try {
      const response = await ApiHandler({ endPoint, method, reqParam });
      if (response?.data?.status === 200) {
        if (response?.data?.data) {
                    console.log(response?.data?.data)

          dispatch({
            type: AUTH.UPDATE_ACCOUNT_SUCCESS,
            payload: response.data,
          });
        }
        else {
          dispatch({ type: AUTH.UPDATE_ACCOUNT_FAIL, payload: response.data });
        }
      } else {
        dispatch({ type: AUTH.UPDATE_ACCOUNT_FAIL, payload: response.data });
      }
    } catch (err) {
      if (err.response?.status === 401) {
        dispatch({ type: AUTH.UPDATE_ACCOUNT_FAIL, payload: err.response.data });
      } else {
        dispatch({ type: AUTH.UPDATE_ACCOUNT_FAIL, payload: err });
      }
    }
  };
};

