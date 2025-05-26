import { ABOUTUS } from '../config/types';

const initialState = {
  responseCode: null,
  errMsg: null,
  loading: false,
  data:null,
}

const aboutUsReducer = (state = initialState, action) => {
  switch (action.type) {
    case ABOUTUS.ABOUT_US_REQUEST:
      return Object.assign({}, state, {
        responseCode: null,
        errMsg: null,
        loading: true,
        data:null,
      });
    case ABOUTUS.ABOUT_US__SUCCESS:
      return Object.assign({}, state, {
        responseCode: action?.payload?.status,
        errMsg: action?.payload?.message,
        loading: false,
        data:action?.payload?.data,
      });
    case ABOUTUS.ABOUT_US_FAIL:
      return Object.assign({}, state, {
        responseCode: action?.payload?.status,
        errMsg: action?.payload?.message,
        loading: false,
        data:null,
      });

    default:
      return state;
  }
};

export default aboutUsReducer;
