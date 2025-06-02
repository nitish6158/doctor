import {
    API_METHODS,
    PAYMENT,
    END_POINT,
    ApiHandler,
    BASE_URL,
} from '../config';

export const AddPaymentAction = data => {
    return async (dispatch, getState) => {
        dispatch({ type: PAYMENT.ADD_PAYMENT_REQUEST });
        const reqParam =
        {
            "id": data.id,
            "amount": data.amount,
            "userType": data.userType,
        }

        const method = API_METHODS.POST;
        const endPoint = BASE_URL + END_POINT.addWallet;
        try {
            const response = await ApiHandler({ endPoint, method, reqParam });
            if (response?.data?.status === 200) {
                if (response.data?.data) {
                    dispatch({
                        type: PAYMENT.ADD_PAYMENT_SUCCESS,
                        payload: response.data,
                    });
                }
                else {
                    dispatch({ type: PAYMENT.ADD_PAYMENT_FAIL, payload: response.data });
                }
            } else {
                dispatch({ type: PAYMENT.ADD_PAYMENT_FAIL, payload: response.data });
            }
        } catch (err) {
            if (err.response?.status === 401) {
                dispatch({ type: PAYMENT.ADD_PAYMENT_FAIL, payload: err.response.data });
            } else {
                dispatch({ type: PAYMENT.ADD_PAYMENT_FAIL, payload: err });
            }
        }
    };
};

export const GetPaymentAction = data => {
    return async (dispatch, getState) => {
        dispatch({ type: PAYMENT.GET_PAYMENT_REQUEST });
        const reqParam = data;

        const method = API_METHODS.POST;
        const endPoint = BASE_URL + END_POINT.getStaff;
        try {
            const response = await ApiHandler({ endPoint, method, reqParam });
            if (response?.data?.status === 200) {
                if (response.data?.data) {
                    dispatch({
                        type: PAYMENT.GET_PAYMENT_SUCCESS,
                        payload: response.data,
                    });
                }
                else {
                    dispatch({ type: PAYMENT.GET_PAYMENT_FAIL, payload: response.data });
                }
            } else {
                dispatch({ type: PAYMENT.GET_PAYMENT_FAIL, payload: response.data });
            }
        } catch (err) {
            if (err.response?.status === 401) {
                dispatch({ type: PAYMENT.GET_PAYMENT_FAIL, payload: err.response.data });
            } else {
                dispatch({ type: PAYMENT.GET_PAYMENT_FAIL, payload: err });
            }
        }
    };
};

export const ClearPaymentStatus = data => {
    return async (dispatch, getState) => {
        dispatch({ type: PAYMENT.CLEAR_PAYMENT_STATUS });
    };
};

