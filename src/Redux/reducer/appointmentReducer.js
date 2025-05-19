import { APPOINTMENT, AVAILABILITY } from '../config/types';

const initialState = {

  errMsg: null,
  loading: false,
 appointmentListData:null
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
        data: action?.payload?.data,
      });
    case APPOINTMENT.GET_APPOINTMENT_FAIL:
      return Object.assign({}, state, {
        appointmentListData: action?.payload?.status,
        errMsg: action?.payload?.message,
        loading: false,
        data: null,
      });

    default:
      return state;
  }
};

export default appointmentReducer;
