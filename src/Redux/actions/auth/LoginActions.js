import {
  API_METHODS,
  AUTH,
  BANK,
  CONTRACT,
  AVAILABILITY,
  MATCHING,
  LOCATION,
  APPOINTMENT,
  QUESTIONS,
  STAFF,
  PAYMENT,
  END_POINT,
  ApiHandler,
  BASE_URL,
  EXPERTISE,
} from '../../config';

export const LogoutAction = data => {
  return async (dispatch, getState) => {
    dispatch({ type: AUTH.LOGOUT_USER });
    dispatch({ type: BANK.CLEAR_BANK_STATUS });
    dispatch({ type: CONTRACT.CLEAR_CONTRACT_STATUS });
    dispatch({ type: AVAILABILITY.CLEAR_ERROR_STATUS });
    dispatch({ type: MATCHING.CLEAR_REDUCER });
    dispatch({ type: LOCATION.CLEAR_LOCATION_STATUS });
    dispatch({ type: APPOINTMENT.STATUS_CLEAR });
    dispatch({ type: QUESTIONS.CLEAR_RESPONSE_STATUS });
    dispatch({ type: STAFF.CLEAR_STAFF_STATUS });
    dispatch({ type: PAYMENT.CLEAR_PAYMENT_STATUS });
    dispatch({ type: EXPERTISE.CLEAR });
  };
};

export const ClearErrorStatus = data => {
  return async (dispatch, getState) => {
    dispatch({ type: AUTH.CLEAR_ERROR_STATUS });
  };
};

export const LoginAction = data => {
  return async dispatch => {
    dispatch({ type: AUTH.LOGIN_REQUEST });

    const reqParam = {
      email: data.email,
      password: data.password,
      userType: 'DOCTOR',
      deviceToken: data.deviceToken,
      deviceType: data.deviceType,
      languageType: data.appLanguage,
    };

    try {
      const response = await ApiHandler({
        endPoint: BASE_URL + END_POINT.login,
        method: API_METHODS.POST,
        reqParam,
      });

      if (response?.data?.status === 200 && response?.data?.data) {
        const rawUser = response.data.data;

        // ⬇️ 1. Extract permissions from role mapping
        let permissions = null;
        if (
          rawUser?.adminResponsePayload?.roleResponsePayload
            ?.roleModuleMappingResponseList
        ) {
          permissions = {};
          rawUser.adminResponsePayload.roleResponsePayload.roleModuleMappingResponseList.forEach(
            mod => {
              permissions[mod.moduleCode.trim()] = {
                add: mod.addAction === 1,
                update: mod.updateAction === 1,
                delete: mod.deleteAction === 1,
                view: mod.viewAction === 1,
                download: mod.downloadAction === 1,
              };
            },
          );
        }

        // ⬇️ 2. Final clean payload for reducer
        dispatch({
          type: AUTH.LOGIN_SUCCESS,
          payload: {
            ...response.data,
            permissions: permissions,
          },
        });
      } else {
        dispatch({ type: AUTH.LOGIN_FAIL, payload: response.data });
      }
    } catch (err) {
      const errorPayload = err.response?.data || err;
      dispatch({ type: AUTH.LOGIN_FAIL, payload: errorPayload });
    }
  };
};

export const UpdateUserInfo = data => {
  return async (dispatch, getState) => {
    dispatch({ type: AUTH.UPDATE_ACCOUNT_REQUEST });
    const { authReducer } = getState();
    const currentGlobalClinic = authReducer?.globalClinic;
    const id = currentGlobalClinic?.id;
    console.log("TEST",id)
    const reqParam = {};
    const method = API_METHODS.GET;
    const endPoint = BASE_URL + END_POINT.getDoctorDetail(data);
    try {
      const response = await ApiHandler({ endPoint, method, reqParam });
      if (response?.data?.status === 200) {
        if (response?.data?.data) {
          if (id) {
            const clinicList = response.data.data.clinicResponseList || [];
            const selectedClinic = clinicList.find(
              clinic => clinic.id === id
            );
            dispatch({
              type: AUTH.UPDATE_CLINIC_ID,
              payload: selectedClinic,
            });
          }
          dispatch({
            type: AUTH.UPDATE_ACCOUNT_SUCCESS,
            payload: response.data,
          });
        } else {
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
