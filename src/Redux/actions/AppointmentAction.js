import {
    API_METHODS,
    AVAILABILITY,
    END_POINT,
    ApiHandler,
    BASE_URL,
    APPOINTMENT,
} from '../config';




export const AppointmentData = reqParam => {
    return async (dispatch, getState) => {
        dispatch({ type: APPOINTMENT.GET_APPOINTMENT_REQUEST });
        console.log(data)
      
        const method = API_METHODS.POST;
        const endPoint = BASE_URL + END_POINT.getAppointment;
        try {
            const response = await ApiHandler({ endPoint, method, reqParam });
            console.log("check ", response)
            if (response?.data?.status === 200) {
                if (response.data?.data) {
                    dispatch({
                        type: APPOINTMENT.GET_APPOINTMENT_SUCCESS,
                        payload: response.data,
                    });
                }
                else {
                    dispatch({ type: APPOINTMENT.GET_APPOINTMENT_FAIL, payload: response.data });
                }
            } else {
                dispatch({ type: APPOINTMENT.GET_APPOINTMENT_FAIL, payload: response.data });
            }
        } catch (err) {
            if (err.response?.status === 401) {
                dispatch({ type: APPOINTMENT.GET_APPOINTMENT_FAIL, payload: err.response.data });
            } else {
                dispatch({ type: APPOINTMENT.GET_APPOINTMENT_FAIL, payload: err });
            }
        }
    };
};



