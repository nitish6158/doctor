import { APPOINTMENT, AVAILABILITY } from '../config/types';

const initialState = {

  errMsg: null,
  loading: false,
 appointmentListData:null,
 appointmentStatusData:null,
 OtpVerify:null
}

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
        appointmentStatusData:null,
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
         
        });
      case APPOINTMENT.ADD_PRESCRIPTION_SUCCESS:
        return Object.assign({}, state, {
        
          loading: false,
         
        });
      case APPOINTMENT.ADD_PRESCRIPTION_FAIL:
        return Object.assign({}, state, {
          
          loading: false,
        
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
    case APPOINTMENT.STATUS_CLEAR:
      return Object.assign({}, state, {
        
         appointmentStatusData:null,
         errMsg: null,
         loading: false,
      
      });

    default:
      return state;
  }
};

export default appointmentReducer;
