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

export const PerchaseAction = data => {
    return async (dispatch, getState) => {
        dispatch({ type: PAYMENT.PURCHASE_REQUEST });
        const reqParam = {
            "doctorId": data.doctorId,
            "walletAmountUsed": data.walletAmountUsed,
            "payerEmail": data.payerEmail,
            "subscriptionId": data.subscriptionId,
            "userType": "DOCTOR",
            "subscriptionDuration": data.subscriptionDuration
        };
        const method = API_METHODS.POST;
        const endPoint = BASE_URL + END_POINT.perchasePlan;
        try {
            const response = await ApiHandler({ endPoint, method, reqParam });
            if (response?.data?.status === 200) {
                if (response.data?.data) {
                    dispatch({
                        type: PAYMENT.PURCHASE_SUCCESS,
                        payload: response.data,
                    });
                }
                else {
                    dispatch({ type: PAYMENT.PURCHASE_FAIL, payload: response.data });
                }
            } else {
                dispatch({ type: PAYMENT.PURCHASE_FAIL, payload: response.data });
            }
        } catch (err) {
            if (err.response?.status === 401) {
                dispatch({ type: PAYMENT.PURCHASE_FAIL, payload: err.response.data });
            } else {
                dispatch({ type: PAYMENT.PURCHASE_FAIL, payload: err });
            }
        }
    };
};

export const ClearPaymentStatus = data => {
    return async (dispatch, getState) => {
        dispatch({ type: PAYMENT.CLEAR_PAYMENT_STATUS });
    };
};

