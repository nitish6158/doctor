import {Alert} from 'react-native';
import {
  API_METHODS,
  END_POINT,
  ApiHandler,
  BASE_URL,
  APPOINTMENT,
} from '../config';

export const AppointmentData = reqParam => {
  console.log('check ', reqParam);
  return async (dispatch, getState) => {
    dispatch({type: APPOINTMENT.GET_APPOINTMENT_REQUEST});

    const method = API_METHODS.POST;
    const endPoint = BASE_URL + END_POINT.getAppointment;
    try {
      const response = await ApiHandler({endPoint, method, reqParam});
      console.log('check ', response);
      if (response?.data?.status === 200) {
        if (response.data?.data) {
          dispatch({
            type: APPOINTMENT.GET_APPOINTMENT_SUCCESS,
            payload: response.data,
          });
        } else {
          dispatch({
            type: APPOINTMENT.GET_APPOINTMENT_FAIL,
            payload: response.data,
          });
        }
      } else {
        dispatch({
          type: APPOINTMENT.GET_APPOINTMENT_FAIL,
          payload: response.data,
        });
      }
    } catch (err) {
      if (err.response?.status === 401) {
        dispatch({
          type: APPOINTMENT.GET_APPOINTMENT_FAIL,
          payload: err.response.data,
        });
      } else {
        dispatch({type: APPOINTMENT.GET_APPOINTMENT_FAIL, payload: err});
      }
    }
  };
};
export const AddPrescription = reqParam => {
  console.log('check ', reqParam);
  return async (dispatch, getState) => {
    dispatch({type: APPOINTMENT.ADD_PRESCRIPTION_REQUEST});

    const method = API_METHODS.POST;
    const endPoint = BASE_URL + END_POINT.addPrescription;
    try {
      const response = await ApiHandler({endPoint, method, reqParam});
      console.log('check ', response);
      if (response?.data?.status === 200) {
        if (response.data?.data) {
          dispatch({
            type: APPOINTMENT.ADD_PRESCRIPTION_SUCCESS,
            payload: response.data,
          });
          Alert.alert('Success', response.data?.message);
        } else {
          dispatch({
            type: APPOINTMENT.ADD_PRESCRIPTION_FAIL,
            payload: response.data,
          });
        }
      } else {
        dispatch({
          type: APPOINTMENT.ADD_PRESCRIPTION_FAIL,
          payload: response.data,
        });
      }
    } catch (err) {
      if (err.response?.status === 401) {
        dispatch({
          type: APPOINTMENT.ADD_PRESCRIPTION_FAIL,
          payload: err.response.data,
        });
      } else {
        dispatch({type: APPOINTMENT.ADD_PRESCRIPTION_FAIL, payload: err});
      }
    }
  };
};
export const AppointmentStatusChange = reqParam => {
  console.log('check ', reqParam);
  return async (dispatch, getState) => {
    dispatch({type: APPOINTMENT.STATUS_APPOINTMENT_REQUEST});

    const method = API_METHODS.GET;
    const endPoint = BASE_URL + END_POINT.statusAppointment(reqParam);
    try {
      const response = await ApiHandler({endPoint, method, reqParam: {}});
      console.log('check ', response);
      if (response?.data?.status === 200) {
        console.log('check11 ', response);
        dispatch({
          type: APPOINTMENT.STATUS_APPOINTMENT_SUCCESS,
          payload: response.data?.message,
        });
      } else {
        dispatch({
          type: APPOINTMENT.STATUS_APPOINTMENT_FAIL,
          payload: response.data,
        });
      }
    } catch (err) {
      if (err.response?.status === 401) {
        dispatch({
          type: APPOINTMENT.STATUS_APPOINTMENT_FAIL,
          payload: err.response.data,
        });
      } else {
        dispatch({type: APPOINTMENT.STATUS_APPOINTMENT_FAIL, payload: err});
      }
    }
  };
};
