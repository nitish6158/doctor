import { PAYMENT } from '../config/types';

const initialState = {
  addPaymentResponseCode: null,
  perchasePlanResponseCode: null,
  errMsg: null,
  loading: false,
  addPaymentData: null,
  perchasePlanData: null,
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

    case PAYMENT.PURCHASE_REQUEST:
      return Object.assign({}, state, {
        perchasePlanResponseCode: null,
        errMsg: null,
        loading: true,
        perchasePlanData: null,
      });
    case PAYMENT.PURCHASE_SUCCESS:
      return Object.assign({}, state, {
        perchasePlanResponseCode: action?.payload?.status,
        errMsg: action?.payload?.message,
        loading: false,
        perchasePlanData: action?.payload?.data,
      });
    case PAYMENT.PURCHASE_FAIL:
      return Object.assign({}, state, {
        perchasePlanResponseCode: action?.payload?.status,
        errMsg: action?.payload?.message,
        loading: false,
        perchasePlanData: null,
      });

    case PAYMENT.CLEAR_PAYMENT_STATUS:
      return Object.assign({}, state, {
        addStaffResponseCode: null,
        errMsg: null,
        loading: false,
        addPaymentData: null,
        perchasePlanResponseCode: null,
      });

    default:
      return state;
  }
};

export default paymentReducer;

