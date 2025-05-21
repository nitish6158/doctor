import {
  API_METHODS,
  QUESTIONS,
  END_POINT,
  ApiHandler,
  BASE_URL,
} from '../config';

export const AddQuestionerAction = data => {
  console.log('action tk to aa ge');
  return async (dispatch, getState) => {
    dispatch({ type: QUESTIONS.ADD_QUESTIONS_REQUEST });
    const reqParam = {
      id: data.id,
      doctorId: data.doctorId,
      clinicId: 0,
      appointmentQuestionList: data.appointmentQuestionList,
    };
    //     {
    //   "id": 0,
    //   "doctorId": 1,
    //   "clinicId": 0,
    //   "appointmentQuestionList": [
    //     {
    //       "id": 0,
    //       "questionName": "string",
    //       "questionDescription": "string",
    //       "optionRequestList": [
    //         {
    //           "id": 0,
    //           "description": "string"
    //         }
    //       ]
    //     }
    //   ]
    // }

    const method = API_METHODS.POST;
    const endPoint = BASE_URL + END_POINT.addQuestions;
    try {
      const response = await ApiHandler({ endPoint, method, reqParam });
      console.log('check ', response);
      if (response?.data?.status === 200) {
        if (response.data?.data) {
          dispatch({
            type: QUESTIONS.ADD_QUESTIONS_SUCCESS,
            payload: response.data,
          });
        } else {
          dispatch({
            type: QUESTIONS.ADD_QUESTIONS_FAIL,
            payload: response.data,
          });
        }
      } else {
        dispatch({ type: QUESTIONS.ADD_QUESTIONS_FAIL, payload: response.data });
      }
    } catch (err) {
      if (err.response?.status === 401) {
        dispatch({
          type: QUESTIONS.ADD_QUESTIONS_FAIL,
          payload: err.response.data,
        });
      } else {
        dispatch({ type: QUESTIONS.ADD_QUESTIONS_FAIL, payload: err });
      }
    }
  };
};

export const ClearStatusQuestion = data => {
  return async (dispatch, getState) => {
    dispatch({ type: QUESTIONS.CLEAR_RESPONSE_STATUS });
  };
};
