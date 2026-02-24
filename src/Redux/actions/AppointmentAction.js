import { Alert } from 'react-native';
import {
  API_METHODS,
  END_POINT,
  ApiHandler,
  BASE_URL,
  APPOINTMENT,
} from '../config';
import { utcToLocalTime } from '../../utility/timezoneUtils';
export const AppointmentData = reqParam => {
  console.log('check ', reqParam);
  return async (dispatch, getState) => {
    dispatch({ type: APPOINTMENT.GET_APPOINTMENT_REQUEST });

    const method = API_METHODS.POST;
    const endPoint = BASE_URL + END_POINT.getAppointment;
    try {
      const response = await ApiHandler({ endPoint, method, reqParam });
      console.log('check ', response);
      if (response?.data?.status === 200) {

        if (response?.data?.status === 200 && response.data?.data) {
          const apiData = response.data.data;

          const updatedAppointmentList =
            apiData.myAppointmentResponseList.map(appointment => ({
              ...appointment,
              appointmentStartingTime: utcToLocalTime(
                appointment.appointmentDate,
                appointment.appointmentStartingTime
              ),
              appointmentEndingTime: utcToLocalTime(
                appointment.appointmentDate,
                appointment.appointmentEndingTime
              ),
            }));

          dispatch({
            type: APPOINTMENT.GET_APPOINTMENT_SUCCESS,
            payload: {
              ...response.data,
              data: {
                ...apiData,
                myAppointmentResponseList: updatedAppointmentList,
              },
            },
          });
        }
        else {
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
        dispatch({ type: APPOINTMENT.GET_APPOINTMENT_FAIL, payload: err });
      }
    }
  };
};
export const AddPrescription = reqParam => {
  console.log('check ', reqParam);
  return async (dispatch, getState) => {
    dispatch({ type: APPOINTMENT.ADD_PRESCRIPTION_REQUEST });

    const method = API_METHODS.POST;
    const endPoint = BASE_URL + END_POINT.addPrescription;
    try {
      const response = await ApiHandler({ endPoint, method, reqParam });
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
        dispatch({ type: APPOINTMENT.ADD_PRESCRIPTION_FAIL, payload: err });
      }
    }
  };
};
export const VerifyingOtpDoctor = reqParam => {
  console.log('reqParam ', reqParam);
  return async (dispatch, getState) => {
    dispatch({ type: APPOINTMENT.OTP_VERIFY_REQUEST });

    const method = API_METHODS.POST;
    const endPoint = BASE_URL + END_POINT.doctorVerifyingOtp;
    try {
      const response = await ApiHandler({ endPoint, method, reqParam });
      console.log('check ', response);
      if (response?.data?.status == 200) {
        dispatch({
          type: APPOINTMENT.OTP_VERIFY_SUCCESS,
          payload: response.data,
        });
        Alert.alert('Success', response.data?.message);
      } else {
        dispatch({
          type: APPOINTMENT.OTP_VERIFY_FAIL,
          payload: response.data,
        });
        Alert.alert('Invalid code. Please try again', response.data?.message);
      }
    } catch (err) {
      if (err.response?.status === 401) {
        dispatch({
          type: APPOINTMENT.OTP_VERIFY_FAIL,
          payload: err.response.data,
        });
        Alert.alert('Error4', err?.message);
      } else {
        dispatch({ type: APPOINTMENT.OTP_VERIFY_FAIL, payload: err });
        Alert.alert('Error5', err?.message);
      }
    }
  };
};
export const JoinSubmit = (
  reqParam,
  data,
  navigation,
  mode = 'online',
  completeAppointment = () => { },
  setIsSessionCompleted = () => { }, // default no-op
) => {
  return async (dispatch, getState) => {
    dispatch({ type: APPOINTMENT.JOIN_APPOINTMENT_REQUEST });

    const method = API_METHODS.POST;
    const endPoint = BASE_URL + END_POINT.joinAndSubmit;
    try {
      const response = await ApiHandler({ endPoint, method, reqParam });
      console.log('check ', response);
      if (response?.data?.status == 200) {
        dispatch({
          type: APPOINTMENT.JOIN_APPOINTMENT_SUCCESS,
          payload: response?.data,
        });
        if (mode == 'online') {
          const session = {
            sessionIdTokBox: data?.sessionId,
            tokBoxTokenPublisher: data?.doctorToken,
            sessionRemainingTime: null,
            appointmentId: data?.id,
            currentUserId: data?.doctorResponse?.id,
            currentUserName: data?.doctorResponse?.firstName,
            otherUserId: data?.patientResponse?.id,
            otherUserName: data?.patientResponse?.fullName,
            appointmentData: data,
          };
          if (data?.appointmentMode?.toLowerCase() == 'chat') {
            navigation.navigate('ChatHistory', {
              appointmentId: data?.id,
              currentUserId: data?.doctorResponse?.id,
              image: data?.doctorResponse?.image,
              currentUserName: data?.doctorResponse?.firstName,
              otherUserId: data?.patientResponse?.id,
              otherUserName: data?.patientResponse?.fullName,
              appointmentData: data,
              setIsSessionCompleted,
              completeAppointment,
            });
            return;
          } else if (data?.appointmentMode?.toLowerCase() == 'video') {
            navigation.navigate('VideoCall', {
              session,
              completeAppointment,
              appointmentData: data,
            });
          } else {
            if (session && data) {
              navigation.navigate('VoiceCall', {
                session,
                completeAppointment,
                appointmentData: data,
              });
            } else {
              Alert.alert('Error', 'error while joining')
            }
          }
        }
      } else {
        dispatch({
          type: APPOINTMENT.JOIN_APPOINTMENT_FAIL,
          payload: response.data,
        });
        Alert.alert('Errorrrrr', response.data?.message);
      }
    } catch (err) {
      if (err.response?.status === 401) {
        dispatch({
          type: APPOINTMENT.JOIN_APPOINTMENT_FAIL,
          payload: err.response.data,
        });
        Alert.alert('Error', err?.message);
      } else {
        dispatch({ type: APPOINTMENT.JOIN_APPOINTMENT_FAIL, payload: err });
        Alert.alert('Error', err?.message);
      }
    }
  };
};
export const AppointmentStatusChange = reqParam => {
  console.log('check ', reqParam);
  return async (dispatch, getState) => {
    dispatch({ type: APPOINTMENT.STATUS_APPOINTMENT_REQUEST });

    const method = API_METHODS.POST;
    const endPoint = BASE_URL + END_POINT.statusAppointment;
    try {
      const response = await ApiHandler({ endPoint, method, reqParam });
      console.log('check ', response);
      if (response?.data?.status === 200) {
        console.log('check11 ', response);
        dispatch({
          type: APPOINTMENT.STATUS_APPOINTMENT_SUCCESS,
          payload: response,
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
        dispatch({ type: APPOINTMENT.STATUS_APPOINTMENT_FAIL, payload: err });
      }
    }
  };
};

export const CallHistoryAction = data => {
  return async (dispatch, getState) => {
    dispatch({ type: APPOINTMENT.GET_CALL_HISTORY_REQUEST });
    const reqParam = {};
    const method = API_METHODS.GET;
    const endPoint = BASE_URL + END_POINT.callHistory(data);
    try {
      const response = await ApiHandler({ endPoint, method, reqParam });
      if (response?.data?.status === 200) {
        if (response.data?.data) {
          dispatch({
            type: APPOINTMENT.GET_CALL_HISTORY_SUCCESS,
            payload: response.data,
          });
        } else {
          dispatch({
            type: APPOINTMENT.GET_CALL_HISTORY_FAIL,
            payload: response.data,
          });
        }
      } else {
        dispatch({
          type: APPOINTMENT.GET_CALL_HISTORY_FAIL,
          payload: response.data,
        });
      }
    } catch (err) {
      if (err.response?.status === 401) {
        dispatch({
          type: APPOINTMENT.GET_CALL_HISTORY_FAIL,
          payload: err.response.data,
        });
      } else {
        dispatch({ type: APPOINTMENT.GET_CALL_HISTORY_FAIL, payload: err });
      }
    }
  };
};

export const GetPreAppointmentQuestions = data => {
  return async (dispatch, getState) => {
    dispatch({ type: APPOINTMENT.GET_PRE_APPOINTMENT_QUESTIONS_REQUEST });
    const reqParam = {};
    const method = API_METHODS.GET;
    const endPoint = BASE_URL + END_POINT.getPreAppointmentQuestions(data);
    try {
      const response = await ApiHandler({ endPoint, method, reqParam });
      if (response?.data?.status === 200) {
        if (response.data?.data) {
          dispatch({
            type: APPOINTMENT.GET_PRE_APPOINTMENT_QUESTIONS_SUCCESS,
            payload: response.data,
          });
        } else {
          dispatch({
            type: APPOINTMENT.GET_PRE_APPOINTMENT_QUESTIONS_FAIL,
            payload: response.data,
          });
        }
      } else {
        dispatch({
          type: APPOINTMENT.GET_PRE_APPOINTMENT_QUESTIONS_FAIL,
          payload: response.data,
        });
      }
    } catch (err) {
      if (err.response?.status === 401) {
        dispatch({
          type: APPOINTMENT.GET_PRE_APPOINTMENT_QUESTIONS_FAIL,
          payload: err.response.data,
        });
      } else {
        dispatch({
          type: APPOINTMENT.GET_PRE_APPOINTMENT_QUESTIONS_FAIL,
          payload: err,
        });
      }
    }
  };
};

export const CancelAppointmentFromDoctor = data => {
  return async (dispatch, getState) => {
    dispatch({ type: APPOINTMENT.CANCEL_APPOINTMENT_REQUEST });
    const reqParam = {
      id: data.id,
      doctorId: data.doctorId,
      clinicId: data.clinicId,
      patientId: data.patientId,
      reason: data.reason,
      status: 5,
      languageType: data.languageType,
    };
    const method = API_METHODS.POST;
    const endPoint = BASE_URL + END_POINT.cancelAppointment;
    try {
      const response = await ApiHandler({ endPoint, method, reqParam });
      if (response?.data?.status === 200) {
        if (response.data?.data) {
          dispatch({
            type: APPOINTMENT.CANCEL_APPOINTMENT_SUCCESS,
            payload: response.data,
          });
        } else {
          dispatch({
            type: APPOINTMENT.CANCEL_APPOINTMENT_FAIL,
            payload: response.data,
          });
        }
      } else {
        dispatch({
          type: APPOINTMENT.CANCEL_APPOINTMENT_FAIL,
          payload: response.data,
        });
      }
    } catch (err) {
      if (err.response?.status === 401) {
        dispatch({
          type: APPOINTMENT.CANCEL_APPOINTMENT_FAIL,
          payload: err.response.data,
        });
      } else {
        dispatch({ type: APPOINTMENT.CANCEL_APPOINTMENT_FAIL, payload: err });
      }
    }
  };
};

export const ClearAppointmentReducer = data => {
  return async (dispatch, getState) => {
    dispatch({ type: APPOINTMENT.STATUS_CLEAR });
  };
};

export const PatientStatusChangeAction = data => {
  return async (dispatch, getState) => {
    dispatch({ type: APPOINTMENT.PATIENT_STATUS_CHANGE_REQUEST });
    const reqParam = {};
    const method = API_METHODS.GET;
    const endPoint = BASE_URL + END_POINT.patientStatusChange(data);
    try {
      const response = await ApiHandler({ endPoint, method, reqParam });
      if (response?.data?.status === 200) {
        if (response.data?.data) {
          dispatch({
            type: APPOINTMENT.PATIENT_STATUS_CHANGE_SUCCESS,
            payload: response.data,
          });
        } else {
          dispatch({
            type: APPOINTMENT.PATIENT_STATUS_CHANGE_FAIL,
            payload: response.data,
          });
        }
      } else {
        dispatch({
          type: APPOINTMENT.PATIENT_STATUS_CHANGE_FAIL,
          payload: response.data,
        });
      }
    } catch (err) {
      if (err.response?.status === 401) {
        dispatch({
          type: APPOINTMENT.PATIENT_STATUS_CHANGE_FAIL,
          payload: err.response.data,
        });
      } else {
        dispatch({ type: APPOINTMENT.PATIENT_STATUS_CHANGE_FAIL, payload: err });
      }
    }
  };
};