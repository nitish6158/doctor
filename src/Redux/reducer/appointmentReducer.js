import {APPOINTMENT, AVAILABILITY} from '../config/types';

const initialState = {
  errMsg: null,
  loading: false,
  appointmentListData: null,
  appointmentStatusData: null,
  OtpVerify: null,
  callData: null,
  preAppointmentQuestionData: null,
  cancelAppointmentResponse: null,
  responseCodeForPrescription: null,

  getDatapatientStatusChange: null,
  patientStatusChangeResponseCode: null,
};

const appointmentReducer = (state = initialState, action) => {
  switch (action.type) {
    case APPOINTMENT.GET_APPOINTMENT_REQUEST:
      return Object.assign({}, state, {
        appointmentListData: null,
        errMsg: null,
        loading: true,
        data: null,
      });
    case APPOINTMENT.GET_APPOINTMENT_SUCCESS:
      return Object.assign({}, state, {
        appointmentListData: action?.payload?.data?.myAppointmentResponseList,
        errMsg: action?.payload?.message,
        loading: false,
      });
    case APPOINTMENT.GET_APPOINTMENT_FAIL:
      return Object.assign({}, state, {
        appointmentListData: null,
        errMsg: action?.payload?.message,
        loading: false,
      });
    case APPOINTMENT.JOIN_APPOINTMENT_REQUEST:
      return Object.assign({}, state, {
        joinSubmitData: null,
        errMsg: null,
        loading: true,
        data: null,
      });
    case APPOINTMENT.JOIN_APPOINTMENT_SUCCESS:
      return Object.assign({}, state, {
        joinSubmitData: action?.payload,
        errMsg: action?.payload?.message,
        loading: false,
      });
    case APPOINTMENT.JOIN_APPOINTMENT_FAIL:
      return Object.assign({}, state, {
        joinSubmitData: null,
        errMsg: action?.payload?.message,
        loading: false,
      });
    case APPOINTMENT.STATUS_APPOINTMENT_REQUEST:
      return Object.assign({}, state, {
        appointmentStatusData: null,
        errMsg: null,
        loading: true,
      });
    case APPOINTMENT.STATUS_APPOINTMENT_SUCCESS:
      return Object.assign({}, state, {
        appointmentStatusData: action?.payload,
        errMsg: action?.payload?.message,
        loading: false,
      });
    case APPOINTMENT.STATUS_APPOINTMENT_FAIL:
      return Object.assign({}, state, {
        // appointmentStatusData:null,
        errMsg: action?.payload?.message,
        loading: false,
      });
    case APPOINTMENT.ADD_PRESCRIPTION_REQUEST:
      return Object.assign({}, state, {
        loading: true,
        responseCodeForPrescription: null,
      });
    case APPOINTMENT.ADD_PRESCRIPTION_SUCCESS:
      return Object.assign({}, state, {
        loading: false,
        responseCodeForPrescription: action?.payload?.status,
      });
    case APPOINTMENT.ADD_PRESCRIPTION_FAIL:
      return Object.assign({}, state, {
        loading: false,
        responseCodeForPrescription: action?.payload?.status,
      });
    case APPOINTMENT.OTP_VERIFY_REQUEST:
      return Object.assign({}, state, {
        loading: true,
      });
    case APPOINTMENT.OTP_VERIFY_SUCCESS:
      return Object.assign({}, state, {
        loading: false,
        OtpVerify: action?.payload,
      });
    case APPOINTMENT.OTP_VERIFY_FAIL:
      return Object.assign({}, state, {
        loading: false,
      });

    case APPOINTMENT.GET_CALL_HISTORY_REQUEST:
      return Object.assign({}, state, {
        loading: true,
        errMsg: null,
        callData: null,
      });
    case APPOINTMENT.GET_CALL_HISTORY_SUCCESS:
      return Object.assign({}, state, {
        loading: false,
        callData: action?.payload?.data,
        errMsg: action?.payload?.message,
      });
    case APPOINTMENT.GET_CALL_HISTORY_FAIL:
      return Object.assign({}, state, {
        loading: false,
        errMsg: action?.payload?.message,
      });
    case APPOINTMENT.GET_PRE_APPOINTMENT_QUESTIONS_REQUEST:
      return Object.assign({}, state, {
        loading: true,
        errMsg: null,
        preAppointmentQuestionData: null,
      });
    case APPOINTMENT.GET_PRE_APPOINTMENT_QUESTIONS_SUCCESS:
      return Object.assign({}, state, {
        loading: false,
        preAppointmentQuestionData: action?.payload?.data,
        errMsg: action?.payload?.message,
      });
    case APPOINTMENT.GET_PRE_APPOINTMENT_QUESTIONS_FAIL:
      return Object.assign({}, state, {
        loading: false,
        errMsg: action?.payload?.message,
      });
    case APPOINTMENT.CANCEL_APPOINTMENT_REQUEST:
      return Object.assign({}, state, {
        loading: true,
        errMsg: null,
        cancelAppointmentResponse: null,
      });
    case APPOINTMENT.CANCEL_APPOINTMENT_SUCCESS:
      return Object.assign({}, state, {
        loading: false,
        cancelAppointmentResponse: action?.payload?.status,
        errMsg: action?.payload?.message,
      });
    case APPOINTMENT.CANCEL_APPOINTMENT_FAIL:
      return Object.assign({}, state, {
        loading: false,
        errMsg: action?.payload?.message,
        cancelAppointmentResponse: action?.payload?.status,
      });

    case APPOINTMENT.PATIENT_STATUS_CHANGE_REQUEST:
      return Object.assign({}, state, {
        loading: true,
        errMsg: null,
        patientStatusChangeResponseCode: null,
        getDatapatientStatusChange: null,
      });
    case APPOINTMENT.PATIENT_STATUS_CHANGE_SUCCESS:
      return Object.assign({}, state, {
        loading: false,
        patientStatusChangeResponseCode: action?.payload?.status,
        errMsg: action?.payload?.message,
        getDatapatientStatusChange: action?.payload?.status,
      });
    case APPOINTMENT.PATIENT_STATUS_CHANGE_FAIL:
      return Object.assign({}, state, {
        loading: false,
        errMsg: action?.payload?.message,
        patientStatusChangeResponseCode: action?.payload?.status,
        getDatapatientStatusChange: null,
      });

    case APPOINTMENT.STATUS_CLEAR:
      return Object.assign({}, state, {
        appointmentStatusData: null,
        errMsg: null,
        loading: false,
        responseCodeForPrescription: null,
        cancelAppointmentResponse: null,
      });

    default:
      return state;
  }
};

export default appointmentReducer;
