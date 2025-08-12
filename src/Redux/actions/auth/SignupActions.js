import {
  API_METHODS,
  AUTH,
  END_POINT,
  ApiHandler,
  BASE_URL,
} from '../../config';

export const SignupAction = data => {
  return async (dispatch, getState) => {
    dispatch({ type: AUTH.SIGNUP_REQUEST });
    const reqParam = {
      "firstName": data.firstName,
      "lastName": data.lastName,
      "password": data.password,
      "email": data.email,
      "mobileNo": data.mobileNo,
      "profile": data.profile,
      "cv": data.cv,
      "specialization": data.specialization,
      "country": data.country,
      "address": data.address,
      "language": data.language,
      "gender": data.gender,
      "code": data?.code,
      "mrnDoc": data.mrnDoc,
      "mrnImage": data.mrnImage,
      "sector": data.sector,
      "clinicId": 0,
      "id": 0,
      "experience": "",
      "review": "",
      "description": "",
      "image": "",
      "fees": "",
      "clinicFees": "",
      "dateOfBirth": "",
      "knowLanguages": [],
      "languageType": data.appLanguage,
      "doctorClinicProfileCompleted": true,
      "deviceToken": data.deviceToken,
      "deviceType": data.deviceType,
    };




    const method = API_METHODS.POST;
    const endPoint = BASE_URL + END_POINT.signup;
    try {
      const response = await ApiHandler({ endPoint, method, reqParam });
      if (response?.data?.status === 200) {
        if (response?.data?.data) {
          dispatch({
            type: AUTH.SIGNUP_SUCCESS,
            payload: response.data,
          });
        } else {
          dispatch({ type: AUTH.SIGNUP_FAIL, payload: response.data });
        }
      } else {
        dispatch({ type: AUTH.SIGNUP_FAIL, payload: response.data });
      }
    } catch (err) {
      if (err.response?.status === 401) {
        dispatch({ type: AUTH.SIGNUP_FAIL, payload: err.response.data });
      } else {
        dispatch({ type: AUTH.SIGNUP_FAIL, payload: err });
      }
    }
  };
};

export const ClearStatusSignup = data => {
  return async (dispatch, getState) => {
    dispatch({ type: AUTH.CLEAR_RESPONSE_STATUS });
  };
};


export const ClearUpdateUerStatus = data => {
  return async (dispatch, getState) => {
    dispatch({ type: AUTH.CLEAR_UPDATE_ACCOUNT_STATUS });
  };
};



export const UpdateUserProfileAction = data => {
  return async (dispatch, getState) => {
    dispatch({ type: AUTH.UPDATE_USER_REQUEST });
    const reqParam = {
      "id": data.id,
      "firstName": data.firstName,
      "lastName": data.lastName,
      "dateOfBirth": data.dateOfBirth,
      "profile": data.profile,
      "cv": data.cv,
      "specialization": data.specialization,
      "country": data.country,
      "address": data.address,
      "gender": data.gender,
      "experience": data.experience,
      "review": data.review,
      "description": data.description,
      "image": data.image,
      "fees": data.fees,
      "code": data?.code,
      "clinicId": 0,
      "password": "Doctor@gmail.net45",
      "email": data.email,
      "mobileNo": data?.mobileNo,
      "knowLanguages": data.knowLanguages,
      "sector": data.sector,
      "clinicFees": "",
      "mrnDoc": data.mrnDoc,
      "mrnImage": data.mrnImage,
      "language": data.language,
      "languageType": data.appLanguage,
      "doctorClinicProfileCompleted": true
    };

    const method = API_METHODS.POST;
    const endPoint = BASE_URL + END_POINT.signup;
    try {
      const response = await ApiHandler({ endPoint, method, reqParam });
      if (response?.data?.status === 200) {
        if (response?.data?.data) {
          dispatch({
            type: AUTH.UPDATE_USER_SUCCESS,
            payload: response.data,
          });
        } else {
          dispatch({ type: AUTH.UPDATE_USER_FAIL, payload: response.data });
        }
      } else {
        dispatch({ type: AUTH.UPDATE_USER_FAIL, payload: response.data });
      }
    } catch (err) {
      if (err.response?.status === 401) {
        dispatch({ type: AUTH.UPDATE_USER_FAIL, payload: err.response.data });
      } else {
        dispatch({ type: AUTH.UPDATE_USER_FAIL, payload: err });
      }
    }
  };
};
export const GetCitiesByCountry = data => {
  return async (dispatch, getState) => {
    dispatch({ type: AUTH.GET_CITY_BY_COUNTRY_REQUEST });
    const reqParam = {
    };

    const method = API_METHODS.GET;
    const endPoint = BASE_URL + END_POINT.getCitiesByCountry(data);
    try {
      const response = await ApiHandler({ endPoint, method, reqParam });
      if (response?.data?.status === 200) {
        if (response?.data?.data) {
          dispatch({
            type: AUTH.GET_CITY_BY_COUNTRY_SUCCESS,
            payload: response.data,
          });
        } else {
          dispatch({ type: AUTH.GET_CITY_BY_COUNTRY_FAIL, payload: response.data });
        }
      } else {
        dispatch({ type: AUTH.GET_CITY_BY_COUNTRY_FAIL, payload: response.data });
      }
    } catch (err) {
      if (err.response?.status === 401) {
        dispatch({ type: AUTH.GET_CITY_BY_COUNTRY_FAIL, payload: err.response.data });
      } else {
        dispatch({ type: AUTH.GET_CITY_BY_COUNTRY_FAIL, payload: err });
      }
    }
  };
};
