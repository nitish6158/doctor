import { NOTIFICATION } from "../config/types";
const initialState = {
    responseCode: null,
    errMsg: null,
    loading: false,
    data: null,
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
        default:
            return state;
    }
};

export default notificationReducer;
