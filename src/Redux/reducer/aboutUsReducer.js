import { ABOUTUS } from '../config/types';

const initialState = {
  responseCode: null,
  errMsg: null,
  loading: false,
  data: {}, // store content per type
};

const aboutUsReducer = (state = initialState, action) => {
  switch (action.type) {
    case ABOUTUS.ABOUT_US_REQUEST:
      return {
        ...state,
        loading: true,
      };

    case ABOUTUS.ABOUT_US__SUCCESS:
      return {
        ...state,
        loading: false,
        responseCode: action.payload.status,
        errMsg: action.payload.message,
        data: {
          ...state.data,
          [action.payload.type]: action.payload.data,
        },
      };

    case ABOUTUS.ABOUT_US_FAIL:
      return {
        ...state,
        loading: false,
        responseCode: action.payload?.status,
        errMsg: action.payload?.message || 'Something went wrong',
      };

    default:
      return state;
  }
};

export default aboutUsReducer;
