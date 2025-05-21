import { QUESTIONS } from '../config/types';

const initialState = {
  addQuestionerResponseCode: null,
  errMsg: null,
  loading: false,
  addQuestionerData: null,
}

const questionerReducer = (state = initialState, action) => {
  switch (action.type) {
    case QUESTIONS.ADD_QUESTIONS_REQUEST:
      return Object.assign({}, state, {
        addQuestionerResponseCode: null,
        errMsg: null,
        loading: true,
        addQuestionerData: null,
      });
    case QUESTIONS.ADD_QUESTIONS_SUCCESS:
      return Object.assign({}, state, {
        addQuestionerResponseCode: action?.payload?.status,
        errMsg: action?.payload?.message,
        loading: false,
        addQuestionerData: action?.payload?.data,
      });
    case QUESTIONS.ADD_QUESTIONS_FAIL:
      return Object.assign({}, state, {
        addQuestionerResponseCode: action?.payload?.status,
        errMsg: action?.payload?.message,
        loading: false,
        addQuestionerData: null,
      });

    case QUESTIONS.CLEAR_RESPONSE_STATUS:
      return Object.assign({}, state, {
        addQuestionerResponseCode: null,
        errMsg: null,
        loading: false,
        addQuestionerData: null,
      });

    default:
      return state;
  }
};

export default questionerReducer;
