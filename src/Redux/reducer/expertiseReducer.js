import { EXPERTISE } from '../config/types';

const initialState = {
  addExpertiseResponseCode: null,
  getExpertiseResponseCode: null,
  errMsg: null,
  loading: false,
  addExpertiseData: null,
  getExpertiseData: null,
}

const expertiseReducer = (state = initialState, action) => {
  switch (action.type) {
    case EXPERTISE.ADD_EXPERTISE_REQUEST:
      return Object.assign({}, state, {
        addExpertiseResponseCode: null,
        errMsg: null,
        loading: true,
        addExpertiseData: null,
      });
    case EXPERTISE.ADD_EXPERTISE_SUCCESS:
      return Object.assign({}, state, {
        addExpertiseResponseCode: action?.payload?.status,
        errMsg: action?.payload?.message,
        loading: false,
        addExpertiseData: action?.payload?.data,
      });
    case EXPERTISE.ADD_EXPERTISE_FAIL:
      return Object.assign({}, state, {
        addExpertiseResponseCode: action?.payload?.status,
        errMsg: action?.payload?.message,
        loading: false,
        addExpertiseData: null,
      });
    case EXPERTISE.GET_EXPERTISE_REQUEST:
      return Object.assign({}, state, {
        getExpertiseResponseCode: null,
        errMsg: null,
        loading: true,
      });
    case EXPERTISE.GET_EXPERTISE_SUCCESS:
      return Object.assign({}, state, {
        getExpertiseResponseCode: action?.payload?.status,
        errMsg: action?.payload?.message,
        loading: false,
        getExpertiseData: action?.payload?.data,
      });
    case EXPERTISE.GET_EXPERTISE_FAIL:
      return Object.assign({}, state, {
        getExpertiseResponseCode: action?.payload?.status,
        errMsg: action?.payload?.message,
        loading: false,
        getExpertiseData: null,
      });
    case EXPERTISE.CLEAR_EXPERTISE_REDUCER:
      return Object.assign({}, state, {
        addExpertiseResponseCode: null,
        getExpertiseResponseCode: null,
        errMsg: null,
        loading: false,
        addExpertiseData: null,
      });
    case EXPERTISE.CLEAR:
      return Object.assign({}, state, {
        addExpertiseResponseCode: null,
        getExpertiseResponseCode: null,
        errMsg: null,
        loading: false,
        addExpertiseData: null,
        getExpertiseData: null,
      });


    default:
      return state;
  }
};

export default expertiseReducer;
