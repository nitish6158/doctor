import {
  API_METHODS,
  MATCHING,
  END_POINT,
  ApiHandler,
  BASE_URL,
  AUTH,
} from '../config';

export const addMatchingAction = data => {
  return async (dispatch, getState) => {
    dispatch({ type: MATCHING.ADD_MATCHING_REQUEST });

    // ✅ match API payload schema exactly
    const reqParam = {
      id: data.id || 0,
      country: data.country,
      address: data.address,
      specialization: data.specialization,
      experience: data.experience,
      doctorId: data.doctorId,
      profile: data.profile,
      languageType: data.languageType, // not appLanguage
      contractType: data.contractType,
      lookingFor: data.lookingFor,
      city: data.city || [],
      type: data.type, // online / offline
      availabilityPeriod: Array.isArray(data.availabilityPeriod)
        ? data.availabilityPeriod
        : [data.availabilityPeriod], // ensure array
      slotType: data.slotType,
      availabilityType: data.availabilityType,
    };

    console.log(
      reqParam,
      "reqParam final payload for addMatching"
    );

    const method = API_METHODS.POST;
    const endPoint = BASE_URL + END_POINT.addMatching;

    try {
      const response = await ApiHandler({ endPoint, method, reqParam });

      if (response?.data?.status === 200) {
        if (response.data?.data) {
          dispatch({
            type: MATCHING.ADD_MATCHING_SUCCESS,
            payload: response.data,
          });
          dispatch({
            type: AUTH.UPDATE_JOB_DETAIL,
            payload: 1,
          });
        } else {
          dispatch({
            type: MATCHING.ADD_MATCHING_FAIL,
            payload: response.data,
          });
        }
      } else {
        dispatch({
          type: MATCHING.ADD_MATCHING_FAIL,
          payload: response.data,
        });
      }
    } catch (err) {
      if (err.response?.status === 401) {
        dispatch({
          type: MATCHING.ADD_MATCHING_FAIL,
          payload: err.response.data,
        });
      } else {
        dispatch({ type: MATCHING.ADD_MATCHING_FAIL, payload: err });
      }
    }
  };
};


// export const addMatchingAction = data => {
//   return async (dispatch, getState) => {
//     dispatch({ type: MATCHING.ADD_MATCHING_REQUEST });
//     const reqParam = {
//       id: data.id,
//       country: data.country,
//       address: data.address,
//       specialization: data.specialization,
//       experience: data.experience,
//       // "type": data.type, //online/offline
//       type: 'online', // online/offline
//       doctorId: data.doctorId,
//       profile: data.profile,
//       languageType: data.appLanguage,

//       contractType: data.contractType,
//       availableFromDate: data.availableFromDate,
//       availableToDate: data.availableToDate,
//       lookingFor: data.lookingFor,
//       city: data.city,
//       availabilityPeriod: data.availabilityPeriod,
//       slotType: data.slotType,
//       availabilityType: data.availabilityType,
//     };
//     console.log(reqParam, 'reqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq');
//     const method = API_METHODS.POST;
//     const endPoint = BASE_URL + END_POINT.addMatching;
//     try {
//       const response = await ApiHandler({ endPoint, method, reqParam });
//       if (response?.data?.status === 200) {
//         if (response.data?.data) {
//           dispatch({
//             type: MATCHING.ADD_MATCHING_SUCCESS,
//             payload: response.data,
//           });
//           dispatch({
//             type: AUTH.UPDATE_JOB_DETAIL,
//             payload: 1,
//           });
//         } else {
//           dispatch({type: MATCHING.ADD_MATCHING_FAIL, payload: response.data});
//         }
//       } else {
//         dispatch({type: MATCHING.ADD_MATCHING_FAIL, payload: response.data});
//       }
//     } catch (err) {
//       if (err.response?.status === 401) {
//         dispatch({
//           type: MATCHING.ADD_MATCHING_FAIL,
//           payload: err.response.data,
//         });
//       } else {
//         dispatch({type: MATCHING.ADD_MATCHING_FAIL, payload: err});
//       }
//     }
//   };
// };

export const getMyMatchingAction = data => {
  return async (dispatch, getState) => {
    dispatch({type: MATCHING.MY_MATCHING_REQUEST});
    const reqParam = {
      pageIndex: data.pageIndex,
      pageSize: data.pageSize,
      searchText: data.searchText,
      direction: 'desc',
      filterByFieldName: 'id',
      clinicId: 0,
      status: 1,
      country: data.country,
      address: '',
      specialization: data.specialization,
      experience: data.experience,
      type: data.type,
      profie: data.profile,
      languageType: data?.appLanguage,
      doctorId: data.doctorId,
      city: data.city,
      contractType: data.contractType,
      lookingFor: data.lookingFor,
      availabilityPeriod: data.availabilityPeriod,
      slotType: data.slotType,
      availabilityType: data.availabilityType,
      // "availableFromDate": data.availableFromDate,
      // "availableToDate": data.availableToDate,
    };

    const method = API_METHODS.POST;
    const endPoint = BASE_URL + END_POINT.myMatchings;
    try {
      const response = await ApiHandler({endPoint, method, reqParam});
      if (response?.data?.status === 200) {
        if (response.data?.data) {
          dispatch({
            type: MATCHING.MY_MATCHING_SUCCESS,
            payload: response.data,
          });
        } else {
          dispatch({type: MATCHING.MY_MATCHING_FAIL, payload: response.data});
        }
      } else {
        dispatch({type: MATCHING.MY_MATCHING_FAIL, payload: response.data});
      }
    } catch (err) {
      if (err.response?.status === 401) {
        dispatch({type: MATCHING.MY_MATCHING_FAIL, payload: err.response.data});
      } else {
        dispatch({type: MATCHING.MY_MATCHING_FAIL, payload: err});
      }
    }
  };
};

export const getMyJobData = data => {
  return async (dispatch, getState) => {
    dispatch({type: MATCHING.GET_JOB_DATA_REQUEST});
    const reqParam = {};
    const method = API_METHODS.GET;
    const endPoint = BASE_URL + END_POINT.myJobData(data);
    try {
      const response = await ApiHandler({endPoint, method, reqParam});
      if (response?.data?.status === 200) {
        if (response.data?.data) {
          dispatch({
            type: MATCHING.GET_JOB_DATA_SUCCESS,
            payload: response.data,
          });
        } else {
          dispatch({type: MATCHING.GET_JOB_DATA_FAIL, payload: response.data});
        }
      } else {
        dispatch({type: MATCHING.GET_JOB_DATA_FAIL, payload: response.data});
      }
    } catch (err) {
      if (err.response?.status === 401) {
        dispatch({
          type: MATCHING.GET_JOB_DATA_FAIL,
          payload: err.response.data,
        });
      } else {
        dispatch({type: MATCHING.GET_JOB_DATA_FAIL, payload: err});
      }
    }
  };
};

export const ClearStatusMatching = data => {
  return async (dispatch, getState) => {
    dispatch({type: MATCHING.CLEAR_RESPONSE_STATUS});
  };
};

export const ClearMatchingReducer = data => {
  return async (dispatch, getState) => {
    dispatch({type: MATCHING.CLEAR_REDUCER});
  };
};

export const UpdateIsJobAddedAction = data => {
  return async (dispatch, getState) => {
    dispatch({
      type: AUTH.SET_JOB_ADDED,
      payload: data,
    });
  };
};

export const getAllPlans = data => {
  return async (dispatch, getState) => {
    dispatch({type: MATCHING.GET_PLAN_REQUEST});
    const reqParam = {
      pageIndex: 0,
      pageSize: 500,
      searchText: '',
      direction: '',
      filterByFieldName: '',
      status: 1,
      doctorId: 0,
      languageType: data.appLanguage,
      subscriptionType: data.subscriptionType,
    };

    const method = API_METHODS.POST;
    const endPoint = BASE_URL + END_POINT.getAllSubscription;
    try {
      const response = await ApiHandler({endPoint, method, reqParam});
      if (response?.data?.status === 200) {
        if (response.data?.data) {
          dispatch({
            type: MATCHING.GET_PLAN_SUCCESS,
            payload: response.data,
          });
        } else {
          dispatch({type: MATCHING.GET_PLAN_FAIL, payload: response.data});
        }
      } else {
        dispatch({type: MATCHING.GET_PLAN_FAIL, payload: response.data});
      }
    } catch (err) {
      if (err.response?.status === 401) {
        dispatch({type: MATCHING.GET_PLAN_FAIL, payload: err.response.data});
      } else {
        dispatch({type: MATCHING.GET_PLAN_FAIL, payload: err});
      }
    }
  };
};
