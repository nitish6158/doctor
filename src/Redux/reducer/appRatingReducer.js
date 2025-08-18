import { APP_RATING } from '../config/types';

const initialState = {
  addRatingResponseCode: null,
  errMsg: null,
  loading: false,
  addRatingData: null,
};

const appRatingReducer = (state = initialState, action) => {
  switch (action.type) {
    case APP_RATING.ADD_APP_RATING_REQUEST:
      return Object.assign({}, state, {
        addRatingResponseCode: null,
        errMsg: null,
        loading: true,
        addRatingData: null,
      });
    case APP_RATING.ADD_APP_RATING_SUCCESS:
      return Object.assign({}, state, {
        addRatingResponseCode: action?.payload?.status,
        errMsg: action?.payload?.message,
        loading: false,
        addRatingData: action?.payload?.data,
      });
    case APP_RATING.ADD_APP_RATING_FAIL:
      return Object.assign({}, state, {
        addRatingResponseCode: action?.payload?.status,
        errMsg: action?.payload?.message,
        loading: false,
        addRatingData: null,
      });

    default:
      return state;
  }
};

export default appRatingReducer;
