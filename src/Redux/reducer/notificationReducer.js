import { NOTIFICATION } from "../config/types";
const initialState = {
    responseCode: null,
    responseCodeDelete: null,
    errMsg: null,
    loading: false,
    data: null,
    deleteData: null,
}

const notificationReducer = (state = initialState, action) => {
    switch (action.type) {
        case NOTIFICATION.HISTORY_REQUEST:
            return Object.assign({}, state, {
                responseCode: null,
                errMsg: null,
                loading: true,
                data: null,
            });
        case NOTIFICATION.HISTORY_SUCCESS:
            return Object.assign({}, state, {
                responseCode: action?.payload?.status,
                errMsg: action?.payload?.message,
                loading: false,
                data: action?.payload?.data,
            });
        case NOTIFICATION.HISTORY_FAIL:
            return Object.assign({}, state, {
                responseCode: action?.payload?.status,
                errMsg: action?.payload?.message,
                loading: false,
                data: null,
            });
        case NOTIFICATION.DELETE_REQUEST:
            return Object.assign({}, state, {
                responseCodeDelete: null,
                errMsg: null,
                loading: true,
                deleteData: null,
            });
        case NOTIFICATION.DELETE_SUCCESS:
            return Object.assign({}, state, {
                responseCodeDelete: action?.payload?.status,
                errMsg: action?.payload?.message,
                loading: false,
                deleteData: action?.payload?.data,
            });
        case NOTIFICATION.DELETE_FAIL:
            return Object.assign({}, state, {
                responseCodeDelete: action?.payload?.status,
                errMsg: action?.payload?.message,
                loading: false,
                deleteData: null,
            });
        case NOTIFICATION.CLEAR:
            return Object.assign({}, state, {
                responseCodeDelete: null,
                errMsg: null,
                loading: false,
            });
        default:
            return state;
    }
};

export default notificationReducer;
