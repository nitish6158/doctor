import { MATCHING } from '../config/types';

const initialState = {
  errMsg: null,
  responseCode: null,
  responseCode2: null,
  responseCode3: null,
  responseCodePlan: null,
  loading: false,
  totalMatchingloading: false,
  data: null,
  addMatchingData: null,
  getJobData: null,
  myMatchingData: null,
  planData: null,
}

const matchingReducer = (state = initialState, action) => {
  switch (action.type) {
    case MATCHING.ADD_MATCHING_REQUEST:
      return Object.assign({}, state, {
        responseCode2: null,
        errMsg: null,
        loading: true,
        addMatchingData: null,
      });
    case MATCHING.ADD_MATCHING_SUCCESS:
      return Object.assign({}, state, {
        responseCode2: action?.payload?.status,
        errMsg: action?.payload?.message,
        loading: false,
        addMatchingData: action?.payload?.data,
      });
    case MATCHING.ADD_MATCHING_FAIL:
      return Object.assign({}, state, {
        responseCode2: action?.payload?.status,
        errMsg: action?.payload?.message,
        loading: false,
        addMatchingData: null,
      });
    case MATCHING.GET_JOB_DATA_REQUEST:
      return Object.assign({}, state, {
        responseCode3: null,
        errMsg: null,
        loading: true,
        getJobData: null,
      });
    case MATCHING.GET_JOB_DATA_SUCCESS:
      return Object.assign({}, state, {
        responseCode3: action?.payload?.status,
        errMsg: action?.payload?.message,
        loading: false,
        getJobData: action?.payload?.data,
      });
    case MATCHING.GET_JOB_DATA_FAIL:
      return Object.assign({}, state, {
        responseCode3: action?.payload?.status,
        errMsg: action?.payload?.message,
        loading: false,
        getJobData: null,
      });
    case MATCHING.MY_MATCHING_REQUEST:
      return Object.assign({}, state, {
        responseCode: null,
        errMsg: null,
        totalMatchingloading: true,
        myMatchingData: null,
        loading: true,

      });
    case MATCHING.MY_MATCHING_SUCCESS:
      return Object.assign({}, state, {
        responseCode: action?.payload?.status,
        errMsg: action?.payload?.message,
        totalMatchingloading: false,
        myMatchingData: action?.payload?.data,
        loading: false,

      });
    case MATCHING.MY_MATCHING_FAIL:
      return Object.assign({}, state, {
        responseCode: action?.payload?.status,
        errMsg: action?.payload?.message,
        totalMatchingloading: false,
        myMatchingData: null,
        loading: false,

      });
    case MATCHING.GET_PLAN_REQUEST:
      return Object.assign({}, state, {
        responseCodePlan: null,
        errMsg: null,
        loading: true,
        planData: null,
      });
    case MATCHING.GET_PLAN_SUCCESS:
      return Object.assign({}, state, {
        responseCodePlan: action?.payload?.status,
        errMsg: action?.payload?.message,
        loading: false,
        planData: action?.payload?.data,
      });
    case MATCHING.GET_PLAN_FAIL:
      return Object.assign({}, state, {
        responseCodePlan: action?.payload?.status,
        errMsg: action?.payload?.message,
        loading: false,
        planData: null,
      });
    case MATCHING.CLEAR_RESPONSE_STATUS:
      return Object.assign({}, state, {
        errMsg: null,
        responseCode2: null,
        responseCode3: null,
        responseCodePlan: null,
        responseCode: null,
      });

    case MATCHING.CLEAR_REDUCER:
      return Object.assign({}, state, {
        errMsg: null,
        responseCode: null,
        responseCode2: null,
        loading: false,
        data: null,
        addMatchingData: null,
        getJobData: null,
        myMatchingData: null,
        responseCode3: null,
        responseCodePlan: null,
        totalMatchingloading: null,
      })


    default:
      return state;
  }
};

export default matchingReducer;
