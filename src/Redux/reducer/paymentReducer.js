import { PAYMENT } from '../config/types';
const initialState = {
  transactionResponseCode: null,
  perchasePlanResponseCode: null,
  createOrderResponseCode: null,
  captureOrderResponseCode: null,
  errMsg: null,
  loading: false,
  perchasePlanData: null,
  createOrderData: null,
  captureOrderData: null,
  trasactionData: null,
}
const paymentReducer = (state = initialState, action) => {
  switch (action.type) {

    case PAYMENT.TRANSACTION_REQUEST:
      return Object.assign({}, state, {
        transactionResponseCode: null,
        errMsg: null,
        loading: true,
        trasactionData: null,
      });
    case PAYMENT.TRANSACTION_SUCCESS:
      return Object.assign({}, state, {
        transactionResponseCode: action?.payload?.status,
        errMsg: action?.payload?.message,
        loading: false,
        trasactionData: action?.payload?.data,
      });
    case PAYMENT.TRANSACTION_FAIL:
      return Object.assign({}, state, {
        transactionResponseCode: action?.payload?.status,
        errMsg: action?.payload?.message,
        loading: false,
        trasactionData: null,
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

    case PAYMENT.CREATE_ORDER_REQUEST:
      return Object.assign({}, state, {
        createOrderResponseCode: null,
        errMsg: null,
        loading: true,
        createOrderData: null,
      });
    case PAYMENT.CREATE_ORDER_SUCCESS:
      return Object.assign({}, state, {
        createOrderResponseCode: action?.payload?.status,
        errMsg: action?.payload?.message,
        loading: false,
        createOrderData: action?.payload?.data,
      });
    case PAYMENT.CREATE_ORDER_FAIL:
      return Object.assign({}, state, {
        createOrderResponseCode: action?.payload?.status,
        errMsg: action?.payload?.message,
        loading: false,
        createOrderData: null,
      });

    case PAYMENT.CAPTURE_ORDER_REQUEST:
      return Object.assign({}, state, {
        captureOrderResponseCode: null,
        errMsg: null,
        loading: true,
        captureOrderData: null,
      });
    case PAYMENT.CAPTURE_ORDER_SUCCESS:
      return Object.assign({}, state, {
        captureOrderResponseCode: action?.payload?.status,
        errMsg: action?.payload?.message,
        loading: false,
        captureOrderData: action?.payload?.data,
      });
    case PAYMENT.CAPTURE_ORDER_FAIL:
      return Object.assign({}, state, {
        captureOrderResponseCode: action?.payload?.status,
        errMsg: action?.payload?.message,
        loading: false,
        captureOrderData: null,
      });
    case PAYMENT.CLEAR_PAYMENT_STATUS:
      return Object.assign({}, state, {
        errMsg: null,
        loading: false,
        perchasePlanResponseCode: null,
        createOrderResponseCode: null,
        captureOrderResponseCode: null,
        transactionResponseCode: null,
        perchasePlanData: null,
        createOrderData: null,
        captureOrderData: null,
      });

    default:
      return state;
  }
};

export default paymentReducer;

