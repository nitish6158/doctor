import {
    API_METHODS,
    PAYMENT,
    END_POINT,
    ApiHandler,
    BASE_URL,
} from '../config';


export const GetTransactionAction = data => {
    return async (dispatch, getState) => {
        dispatch({ type: PAYMENT.TRANSACTION_REQUEST });
        const reqParam = {
            "pageIndex": data.pageIndex,
            "pageSize": data.pageSize,
            "searchText": data.searchText,
            "direction": data.direction,
            "filterByFieldName": data.filterByFieldName,
            "clinicId": data.clinicId,
            "doctorId": data.doctorId,
            "patientId": data.patientId,
            "userType": data.userType,
            "fromDate": data.fromDate,
            "toDate": data.toDate,
            "languageType": data.appLanguage,

        }
        const method = API_METHODS.POST;
        const endPoint = BASE_URL + END_POINT.transactionHistory;
        try {
            const response = await ApiHandler({ endPoint, method, reqParam });
            if (response?.data?.status === 200) {
                if (response.data?.data) {
                    dispatch({
                        type: PAYMENT.TRANSACTION_SUCCESS,
                        payload: response.data,
                    });
                }
                else {
                    dispatch({ type: PAYMENT.TRANSACTION_FAIL, payload: response.data });
                }
            } else {
                dispatch({ type: PAYMENT.TRANSACTION_FAIL, payload: response.data });
            }
        } catch (err) {
            if (err.response?.status === 401) {
                dispatch({ type: PAYMENT.TRANSACTION_FAIL, payload: err.response.data });
            } else {
                dispatch({ type: PAYMENT.TRANSACTION_FAIL, payload: err });
            }
        }
    };
};
export const GetActiveSubscriptionAction = data => {
    return async (dispatch, getState) => {
        dispatch({ type: PAYMENT.ACTIVE_SUBSCRIPTION_TRANSACTION_REQUEST });
        const reqParam = {

        }
        const method = API_METHODS.POST;
        const endPoint = BASE_URL + END_POINT.activeSubscriptionTransactionHistory;
        try {
            const response = await ApiHandler({ endPoint, method, reqParam });
            if (response?.data?.status === 200) {
                if (response.data?.data) {
                    dispatch({
                        type: PAYMENT.ACTIVE_SUBSCRIPTION_TRANSACTION_SUCCESS,
                        payload: response.data,
                    });
                }
                else {
                    dispatch({ type: PAYMENT.ACTIVE_SUBSCRIPTION_TRANSACTION_FAIL, payload: response.data });
                }
            } else {
                dispatch({ type: PAYMENT.ACTIVE_SUBSCRIPTION_TRANSACTION_FAIL, payload: response.data });
            }
        } catch (err) {
            if (err.response?.status === 401) {
                dispatch({ type: PAYMENT.ACTIVE_SUBSCRIPTION_TRANSACTION_FAIL, payload: err.response.data });
            } else {
                dispatch({ type: PAYMENT.ACTIVE_SUBSCRIPTION_TRANSACTION_FAIL, payload: err });
            }
        }
    };
};

export const PerchaseAction = data => {
    return async (dispatch, getState) => {
        dispatch({ type: PAYMENT.PURCHASE_REQUEST });
        const reqParam = {
            "id": data.doctorId,
            "walletAmountUsed": data.walletAmountUsed,
            "payerEmail": data.payerEmail,
            "subscriptionId": data.subscriptionId,
            "subscriptionDuration": data.subscriptionDuration,
            "userType": data.userType,
            "transactionId": "",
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

export const CreateOrderAction = data => {
    return async (dispatch, getState) => {
        dispatch({ type: PAYMENT.CREATE_ORDER_REQUEST });
        const reqParam = {
            "id": data?.id,
            "amount": data.amount,
            "userType": data.userType,
            "deductAmount": data.deductAmount,
            "orderId": data.orderId,
            "payerEmail": data.payerEmail,
            "paymentMethod": data?.paymentMethod,
            "currency": data.currency
        };
        const method = API_METHODS.POST;
        const endPoint = BASE_URL + END_POINT.createOrder;
        try {
            const response = await ApiHandler({ endPoint, method, reqParam });
            if (response?.data?.status === 200) {
                if (response.data?.data) {
                    console.log("RESPONSE", response)
                    dispatch({
                        type: PAYMENT.CREATE_ORDER_SUCCESS,
                        payload: response.data,
                    });
                }
                else {
                    dispatch({ type: PAYMENT.CREATE_ORDER_FAIL, payload: response.data });
                }
            } else {
                dispatch({ type: PAYMENT.CREATE_ORDER_FAIL, payload: response.data });
            }
        } catch (err) {
            if (err.response?.status === 401) {
                dispatch({ type: PAYMENT.CREATE_ORDER_FAIL, payload: err.response.data });
            } else {
                dispatch({ type: PAYMENT.CREATE_ORDER_FAIL, payload: err });
            }
        }
    };
};

export const CaptureOrderAction = data => {
    return async (dispatch, getState) => {
        dispatch({ type: PAYMENT.CAPTURE_ORDER_REQUEST });
        const reqParam = {
            "id": data.id,
            "amount": data.amount,
            "userType": data.userType,
            "deductAmount": data.deductAmount,
            "orderId": data.orderId,
            "payerEmail": data.payerEmail,
            "paymentMethod": data.paymentMethod,
            "currency": "usd"
        }
        const method = API_METHODS.POST;
        const endPoint = BASE_URL + END_POINT.captureOrder;
        try {
            const response = await ApiHandler({ endPoint, method, reqParam });
            if (response?.data?.status === 200) {
                console.log("Response of the captureorder", response)
                dispatch({
                    type: PAYMENT.CAPTURE_ORDER_SUCCESS,
                    payload: response.data,
                });
            } else {
                dispatch({ type: PAYMENT.CAPTURE_ORDER_FAIL, payload: response.data });
            }
        } catch (err) {
            if (err.response?.status === 401) {
                dispatch({ type: PAYMENT.CAPTURE_ORDER_FAIL, payload: err.response.data });
            } else {
                dispatch({ type: PAYMENT.CAPTURE_ORDER_FAIL, payload: err });
            }
        }
    };
};

export const ClearPaymentStatus = data => {
    return async (dispatch, getState) => {
        dispatch({ type: PAYMENT.CLEAR_PAYMENT_STATUS });
    };
};

