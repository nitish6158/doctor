import { COUNT } from "../config/types";
const initialState = {
    responseCode: null,
    errMsg: null,
    loading: false,
    data: null,
}

const HomeReducer = (state = initialState, action) => {
    switch (action.type) {
        case COUNT.COUNT_REQUEST:
            return Object.assign({}, state, {
                responseCode: null,
                errMsg: null,
                loading: true,
                data: null,
            });
        case COUNT.COUNT_SUCCESS:
            return Object.assign({}, state, {
                responseCode: action?.payload?.status,
                errMsg: action?.payload?.message,
                loading: false,
                data: action?.payload?.data,
            });
        case COUNT.COUNT_FAIL:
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

export default HomeReducer;



