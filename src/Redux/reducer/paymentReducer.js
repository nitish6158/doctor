import { PAYMENT } from '../config/types';

const initialState = {
  addPaymentResponseCode: null,
  getPaymentResponseCode: null,
  errMsg: null,
  loading: false,
  addPaymentData: null,
  getPaymentData: null,
}

const paymentReducer = (state = initialState, action) => {
  switch (action.type) {
    case PAYMENT.ADD_PAYMENT_REQUEST:
      return Object.assign({}, state, {
        addStaffResponseCode: null,
        errMsg: null,
        loading: true,
        addPaymentData: null,
      });
    case PAYMENT.ADD_PAYMENT_SUCCESS:
      return Object.assign({}, state, {
        addStaffResponseCode: action?.payload?.status,
        errMsg: action?.payload?.message,
        loading: false,
        addPaymentData: action?.payload?.data,
      });
    case PAYMENT.ADD_PAYMENT_FAIL:
      return Object.assign({}, state, {
        addStaffResponseCode: action?.payload?.status,
        errMsg: action?.payload?.message,
        loading: false,
        addPaymentData: null,
      });


    case PAYMENT.GET_PAYMENT_REQUEST:
      return Object.assign({}, state, {
        getPaymentResponseCode: null,
        errMsg: null,
        loading: true,
        getPaymentData: null,
      });
    case PAYMENT.GET_PAYMENT_SUCCESS:
      return Object.assign({}, state, {
        getPaymentResponseCode: action?.payload?.status,
        errMsg: action?.payload?.message,
        loading: false,
        getPaymentData: action?.payload?.data,
      });
    case PAYMENT.GET_PAYMENT_FAIL:
      return Object.assign({}, state, {
        getPaymentResponseCode: action?.payload?.status,
        // errMsg: action?.payload?.message,
        loading: false,
        getPaymentData: null,
      });

    case PAYMENT.CLEAR_PAYMENT_STATUS:
      return Object.assign({}, state, {
        addStaffResponseCode: null,
        getPaymentResponseCode: null,
        errMsg: null,
        loading: false,
        addPaymentData: null,
      });

    default:
      return state;
  }
};

export default paymentReducer;

