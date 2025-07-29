import {
    API_METHODS,
    STAFF,
    END_POINT,
    ApiHandler,
    BASE_URL,
} from '../config';

export const AddStaffAction = data => {
    return async (dispatch, getState) => {
        dispatch({ type: STAFF.ADD_STAFF_REQUEST });
        const reqParam =
        {
            "id": data.id,
            "userName": data.userName,
            "password": data?.password,
            "email": data.email,
            "doctorId": data.doctorId,
            "mobileNo": data.mobileNo,
            "profile": data.profile,
            "appointments": data.appointments,
            "agenda": data.agenda,
            "matching": data.matching,
            "account": data.account,
            "bank": data.bank,
            "location": data.location,
            "contract": data.contract,
            "payments": data.payments,
            "notifications": data.notifications,
            "questions": data.questions,
            "access": data.access,
            "security": data.security,
            "chat": data.chat,
            "call": data.call,
            "languageType": data.appLanguage,

        }

        const method = API_METHODS.POST;
        const endPoint = BASE_URL + END_POINT.addStaff;
        try {
            const response = await ApiHandler({ endPoint, method, reqParam });
            if (response?.data?.status === 200) {
                if (response.data?.data) {
                    dispatch({
                        type: STAFF.ADD_STAFF_SUCCESS,
                        payload: response.data,
                    });
                }
                else {
                    dispatch({ type: STAFF.ADD_STAFF_FAIL, payload: response.data });
                }
            } else {
                dispatch({ type: STAFF.ADD_STAFF_FAIL, payload: response.data });
            }
        } catch (err) {
            if (err.response?.status === 401) {
                dispatch({ type: STAFF.ADD_STAFF_FAIL, payload: err.response.data });
            } else {
                dispatch({ type: STAFF.ADD_STAFF_FAIL, payload: err });
            }
        }
    };
};

export const BlockStaffAction = data => {
    return async (dispatch, getState) => {
        dispatch({ type: STAFF.BLOCK_STAFF_REQUEST });
        const reqParam =
        {
            userId: data.id,
            status: data.status,
        }

        const method = API_METHODS.GET;
        const endPoint = BASE_URL + END_POINT.blockStaff(reqParam);
        try {
            const response = await ApiHandler({ endPoint, method, reqParam });
            if (response?.data?.status === 200) {
                if (response.data?.data) {
                    dispatch({
                        type: STAFF.BLOCK_STAFF_SUCCESS,
                        payload: response.data,
                    });
                }
                else {
                    dispatch({ type: STAFF.BLOCK_STAFF_FAIL, payload: response.data });
                }
            } else {
                dispatch({ type: STAFF.BLOCK_STAFF_FAIL, payload: response.data });
            }
        } catch (err) {
            if (err.response?.status === 401) {
                dispatch({ type: STAFF.BLOCK_STAFF_FAIL, payload: err.response.data });
            } else {
                dispatch({ type: STAFF.BLOCK_STAFF_FAIL, payload: err });
            }
        }
    };
};

export const GetStaffAction = data => {
    console.log("dhgduh")
    return async (dispatch, getState) => {
        dispatch({ type: STAFF.GET_STAFF_REQUEST });
        const reqParam = data;

        const method = API_METHODS.POST;
        const endPoint = BASE_URL + END_POINT.getStaff;
        try {
            const response = await ApiHandler({ endPoint, method, reqParam });
            if (response?.data?.status === 200) {
                if (response.data?.data) {
                    dispatch({
                        type: STAFF.GET_STAFF_SUCCESS,
                        payload: response.data,
                    });
                }
                else {
                    dispatch({ type: STAFF.GET_STAFF_FAIL, payload: response.data });
                }
            } else {
                dispatch({ type: STAFF.GET_STAFF_FAIL, payload: response.data });
            }
        } catch (err) {
            if (err.response?.status === 401) {
                dispatch({ type: STAFF.GET_STAFF_FAIL, payload: err.response.data });
            } else {
                dispatch({ type: STAFF.GET_STAFF_FAIL, payload: err });
            }
        }
    };
};

export const DeleteStaffAction = id => {
    return async (dispatch, getState) => {
        dispatch({ type: STAFF.DELETE_STAFF_REQUEST });
        const reqParam = {}

        const method = API_METHODS.DELETE;
        const endPoint = BASE_URL + END_POINT.deleteStaff(id);
        try {
            const response = await ApiHandler({ endPoint, method, reqParam });
            if (response?.data?.status === 200) {
                if (response.data?.data) {
                    dispatch({
                        type: STAFF.DELETE_STAFF_SUCCESS,
                        payload: response.data,
                    });
                }
                else {
                    dispatch({ type: STAFF.DELETE_STAFF_FAIL, payload: response.data });
                }
            } else {
                dispatch({ type: STAFF.DELETE_STAFF_FAIL, payload: response.data });
            }
        } catch (err) {
            if (err.response?.status === 401) {
                dispatch({ type: STAFF.DELETE_STAFF_FAIL, payload: err.response.data });
            } else {
                dispatch({ type: STAFF.DELETE_STAFF_FAIL, payload: err });
            }
        }
    };
};

export const ClearStaffStatus = data => {
    return async (dispatch, getState) => {
        dispatch({ type: STAFF.CLEAR_STAFF_STATUS });
    };
};

