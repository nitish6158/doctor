import { COUNT } from "../config/types";
const initialState = {
    responseCode: null,
    errMsg: null,
    loading: false,
    data: null,
    patientsData: null,
    responseCodeStatus: null,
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
        case COUNT.GET_PATIENT_REQUEST:
            return Object.assign({}, state, {
                errMsg: null,
                loading: true,
                patientsData: null,
            });
        case COUNT.GET_PATIENT_SUCCESS:
            return Object.assign({}, state, {
                errMsg: action?.payload?.message,
                loading: false,
                patientsData: action?.payload?.data,
            });
        case COUNT.GET_PATIENT_FAIL:
            return Object.assign({}, state, {
                errMsg: action?.payload?.message,
                loading: false,
                patientsData: null,
            });
        case COUNT.DOC_REQUEST:
            return Object.assign({}, state, {
                errMsg: null,
                loading: true,
                responseCodeStatus: null,
            });
        case COUNT.DOC_SUCCESS:
            return Object.assign({}, state, {
                errMsg: action?.payload?.message,
                loading: false,
                responseCodeStatus: action?.payload?.status,
            });
        case COUNT.DOC_FAIL:
            return Object.assign({}, state, {
                errMsg: action?.payload?.message,
                loading: false,
                responseCodeStatus: null,
            });
        case COUNT.CLEAR:
            return Object.assign({}, state, {
                responseCodeStatus: null,
                 errMsg: null,
            });
        default:
            return state;
    }
};

export default HomeReducer;

