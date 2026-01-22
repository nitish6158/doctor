import {
  API_METHODS,
  AVAILABILITY,
  END_POINT,
  ApiHandler,
  BASE_URL,
} from '../config';
import { convertSlotToUTC, localToUTC, utcToLocalTime, utcTimeOnlyToLocal } from '../../utility/timezoneUtils';
export const getAvailabilityAction = data => {
  console.log(data);
  return async (dispatch, getState) => {
    dispatch({ type: AVAILABILITY.GET_AVAILABILITY_REQUEST });
    const reqParam = {
      doctorId: data.doctorId,
      date: data.date,
      clinicId: data.clinicId,
      languageType: data.languageType,
      expertise: data?.expertise,
    };
    const method = API_METHODS.POST;
    const endPoint = BASE_URL + END_POINT.getAvailability;
    try {
      const response = await ApiHandler({ endPoint, method, reqParam });
      if (response?.data?.status === 200 && response.data?.data) {
        const apiData = response.data.data;
        const date = apiData.date;

        const updatedOnlineSlots = apiData.onlineSlots.map(slot => ({
          ...slot,
          timeSlots: slot.timeSlots.map(timeSlot => ({
            ...timeSlot,
            startTime: utcToLocalTime(date, timeSlot.startTime),
            endTime: utcToLocalTime(date, timeSlot.endTime),
          })),
        }));

        const updatedResponse = {
          ...response.data,
          data: {
            ...apiData,
            onlineSlots: updatedOnlineSlots,
          },
        };

        dispatch({
          type: AVAILABILITY.GET_AVAILABILITY_SUCCESS,
          payload: updatedResponse,
        });
      }
      else {
        dispatch({
          type: AVAILABILITY.GET_AVAILABILITY_FAIL,
          payload: response.data,
        });
      }
    } catch (err) {
      if (err.response?.status === 401) {
        dispatch({
          type: AVAILABILITY.GET_AVAILABILITY_FAIL,
          payload: err.response.data,
        });
      } else {
        dispatch({ type: AVAILABILITY.GET_AVAILABILITY_FAIL, payload: err });
      }
    }
  };
};

export const AddAvailabilityAction = data => {
  return async (dispatch, getState) => {
    dispatch({ type: AVAILABILITY.ADD_AVAILABILITY_REQUEST });

    const date = data.dateArray?.[0]; // assuming single date per payload

    const utcSlots = data.timeSlots.map(slot =>
      convertSlotToUTC(date, slot),
    );

    const reqParam = {
      clinicId: data.clinicId,
      doctorId: data.doctorId,
      repeatForWeek: data.repeatForWeek,
      // expertise: data.expertise,
      expertiseName: data.expertiseName,
      dateTimeSlotsRequest: {
        date: data.dateArray,
        timeSlots: utcSlots,
      },
      createdByClinic: data.createdByClinic,
      languageType: data.appLanguage,
    };


    console.log(reqParam);

    const method = API_METHODS.POST;
    const endPoint = BASE_URL + END_POINT.addAvailability;
    try {
      const response = await ApiHandler({ endPoint, method, reqParam });
      console.log('check ', response);
      if (response?.data?.status === 200) {
        dispatch({
          type: AVAILABILITY.ADD_AVAILABILITY_SUCCESS,
          payload: response.data,
        });
      } else {
        dispatch({
          type: AVAILABILITY.ADD_AVAILABILITY_FAIL,
          payload: response.data,
        });
      }
    } catch (err) {
      if (err.response?.status === 401) {
        dispatch({
          type: AVAILABILITY.ADD_AVAILABILITY_FAIL,
          payload: err.response.data,
        });
      } else {
        dispatch({ type: AVAILABILITY.ADD_AVAILABILITY_FAIL, payload: err });
      }
    }
  };
};

export const BlockAvailabilityByDateAction = data => {
  return async (dispatch, getState) => {
    dispatch({ type: AVAILABILITY.BLOCK_AVAILABILITY_BY_DATE_REQUEST });
    const reqParam = {
      doctorId: data.doctorId,
      fromDate: data.fromDate,
      toDate: data.toDate,
      reason: data.reason,
      clinicId: data.clinicId,
    };
    const method = API_METHODS.POST;
    const endPoint = data.clinicId
      ? BASE_URL + END_POINT.blockAvailabilityByDateAndClinic
      : BASE_URL + END_POINT.blockAvailabilityByDate;

    try {
      const response = await ApiHandler({ endPoint, method, reqParam });
      console.log('check ', response);
      if (response?.data?.status === 200) {
        if (response.data?.data) {
          dispatch({
            type: AVAILABILITY.BLOCK_AVAILABILITY_BY_DATE_SUCCESS,
            payload: response.data,
          });
        } else {
          dispatch({
            type: AVAILABILITY.BLOCK_AVAILABILITY_BY_DATE_FAIL,
            payload: response.data,
          });
        }
      } else {
        dispatch({
          type: AVAILABILITY.BLOCK_AVAILABILITY_BY_DATE_FAIL,
          payload: response.data,
        });
      }
    } catch (err) {
      if (err.response?.status === 401) {
        dispatch({
          type: AVAILABILITY.BLOCK_AVAILABILITY_BY_DATE_FAIL,
          payload: err.response.data,
        });
      } else {
        dispatch({
          type: AVAILABILITY.BLOCK_AVAILABILITY_BY_DATE_FAIL,
          payload: err,
        });
      }
    }
  };
};

export const BlockAvailabilityByFutureTimeAction = data => {
  return async (dispatch, getState) => {
    dispatch({ type: AVAILABILITY.BLOCK_AVAILABILITY_BY_TIME_REQUEST });
    const reqParam = {
      doctorId: data.doctorId,
      date: data.date,
      fromTime: data.fromTime,
      toTime: data.toTime,
      reason: data.reason,
    };
    const method = API_METHODS.POST;
    const endPoint = BASE_URL + END_POINT.blockAvailabilityByTime;
    try {
      const response = await ApiHandler({ endPoint, method, reqParam });
      console.log('check ', response);
      if (response?.data?.status === 200) {
        if (response.data?.data) {
          dispatch({
            type: AVAILABILITY.BLOCK_AVAILABILITY_BY_TIME_SUCCESS,
            payload: response.data,
          });
        } else {
          dispatch({
            type: AVAILABILITY.BLOCK_AVAILABILITY_BY_TIME_FAIL,
            payload: response.data,
          });
        }
      } else {
        dispatch({
          type: AVAILABILITY.BLOCK_AVAILABILITY_BY_TIME_FAIL,
          payload: response.data,
        });
      }
    } catch (err) {
      if (err.response?.status === 401) {
        dispatch({
          type: AVAILABILITY.BLOCK_AVAILABILITY_BY_TIME_FAIL,
          payload: err.response.data,
        });
      } else {
        dispatch({
          type: AVAILABILITY.BLOCK_AVAILABILITY_BY_TIME_FAIL,
          payload: err,
        });
      }
    }
  };
};

export const BlockAvailabilityByTimeSlotIDAction = data => {
  return async (dispatch, getState) => {
    dispatch({ type: AVAILABILITY.BLOCK_AVAILABILITY_BY_TIME_SLOT_REQUEST });
    const reqParam =
    // {
    //     "date": data.date,
    //     "clinicId": data.clinicId,
    //     "doctorId": data.doctorId,
    //     "timeSlotId": [
    //         data.timeSlotId
    //     ],
    //     "reason": data.reason
    // }

    {
      date: data.date,
      doctorID: data.doctorId,
      timeSlotId: [data.timeSlotId],
    };

    const method = API_METHODS.POST;
    const endPoint = BASE_URL + END_POINT.blockAvailabilityByTimeSlot;
    try {
      const response = await ApiHandler({ endPoint, method, reqParam });
      console.log('check ', response);
      if (response?.data?.status === 200) {
        if (response.data?.data) {
          dispatch({
            type: AVAILABILITY.BLOCK_AVAILABILITY_BY_TIME_SLOT_SUCCESS,
            payload: response.data,
          });
        } else {
          dispatch({
            type: AVAILABILITY.BLOCK_AVAILABILITY_BY_TIME_SLOT_FAIL,
            payload: response.data,
          });
        }
      } else {
        dispatch({
          type: AVAILABILITY.BLOCK_AVAILABILITY_BY_TIME_SLOT_FAIL,
          payload: response.data,
        });
      }
    } catch (err) {
      if (err.response?.status === 401) {
        dispatch({
          type: AVAILABILITY.BLOCK_AVAILABILITY_BY_TIME_SLOT_FAIL,
          payload: err.response.data,
        });
      } else {
        dispatch({
          type: AVAILABILITY.BLOCK_AVAILABILITY_BY_TIME_SLOT_FAIL,
          payload: err,
        });
      }
    }
  };
};

export const TeamAvailabilityListAction = data => {
  return async (dispatch, getState) => {
    dispatch({ type: AVAILABILITY.TEAM_AVAILABILITY_LIST_REQUEST });
    console.log(data);
    const reqParam = {
      clinicId: data.clinicId,
      doctorId: data.doctorId,
      date: data.date,
      languageType: data.appLanguage,
    };
    const method = API_METHODS.POST;
    const endPoint = BASE_URL + END_POINT.teamAvailabilityList;
    try {
      const response = await ApiHandler({ endPoint, method, reqParam });
      console.log('check ', response);
      if (response?.data?.status === 200 && response.data?.data) {
        const updatedData = response.data.data.map(doctor => ({
          ...doctor,
          slotResponseList: doctor.slotResponseList.map(slot => ({
            ...slot,
            fromTime: utcTimeOnlyToLocal(slot.fromTime),
            toTime: utcTimeOnlyToLocal(slot.toTime),
          })),
        }));

        dispatch({
          type: AVAILABILITY.TEAM_AVAILABILITY_LIST_SUCCESS,
          payload: {
            ...response.data,
            data: updatedData,
          },
        });
      }
      else {
        dispatch({
          type: AVAILABILITY.TEAM_AVAILABILITY_LIST_FAIL,
          payload: response.data,
        });
      }
    } catch (err) {
      if (err.response?.status === 401) {
        dispatch({
          type: AVAILABILITY.TEAM_AVAILABILITY_LIST_FAIL,
          payload: err.response.data,
        });
      } else {
        dispatch({
          type: AVAILABILITY.TEAM_AVAILABILITY_LIST_FAIL,
          payload: err,
        });
      }
    }
  };
};

export const EditSlotAction = data => {
  return async (dispatch, getState) => {
    dispatch({ type: AVAILABILITY.EDIT_SLOT_REQUEST });
    console.log(data);
    const reqParam = {
      clinicId: data.clinicId,
      doctorId: data.doctorId,
      timeSlotId: data.timeSlotId,
      date: data.date,
      fromTime: localToUTC(data.date, data.startTime),
      toTime: localToUTC(data.date, data.endTime),
      location: data.location,
      mode: data.mode,
      type: data.mode,
    };

    const method = API_METHODS.POST;
    const endPoint = BASE_URL + END_POINT.editSlot;
    try {
      const response = await ApiHandler({ endPoint, method, reqParam });
      console.log('check ', response);
      if (response?.data?.status === 200) {
        if (response.data?.data) {
          dispatch({
            type: AVAILABILITY.EDIT_SLOT_SUCCESS,
            payload: response.data,
          });
        } else {
          dispatch({ type: AVAILABILITY.EDIT_SLOT_FAIL, payload: response.data });
        }
      } else {
        dispatch({ type: AVAILABILITY.EDIT_SLOT_FAIL, payload: response.data });
      }
    } catch (err) {
      if (err.response?.status === 401) {
        dispatch({
          type: AVAILABILITY.EDIT_SLOT_FAIL,
          payload: err.response.data,
        });
      } else {
        dispatch({ type: AVAILABILITY.EDIT_SLOT_FAIL, payload: err });
      }
    }
  };
};

export const DeleteSlotAction = data => {
  return async (dispatch, getState) => {
    dispatch({ type: AVAILABILITY.DELETE_SLOT_REQUEST });
    console.log(data);
    const reqParam = {
      clinicId: data.clinicId,
      doctorId: data.doctorId,
      date: data.date,
      slotList: [data.timeSlotId],
    };
    const method = API_METHODS.POST;
    const endPoint = BASE_URL + END_POINT.deleteSlot;
    try {
      const response = await ApiHandler({ endPoint, method, reqParam });
      console.log('check ', response);
      if (response?.data?.status === 200) {
        dispatch({
          type: AVAILABILITY.DELETE_SLOT_SUCCESS,
          payload: response.data,
        });
      } else {
        dispatch({ type: AVAILABILITY.DELETE_SLOT_FAIL, payload: response.data });
      }
    } catch (err) {
      if (err.response?.status === 401) {
        dispatch({
          type: AVAILABILITY.DELETE_SLOT_FAIL,
          payload: err.response.data,
        });
      } else {
        dispatch({ type: AVAILABILITY.DELETE_SLOT_FAIL, payload: err });
      }
    }
  };
};

export const RestoreDateAction = data => {
  return async (dispatch, getState) => {
    dispatch({ type: AVAILABILITY.RESTORE_DATE_REQUEST });
    console.log(data);
    const reqParam = {
      doctorId: data.doctorId,
      date: data.date,
    };
    const method = API_METHODS.POST;
    const endPoint = data?.clinicId
      ? BASE_URL + END_POINT.restoreDateById(data?.id)
      : BASE_URL + END_POINT.restoreDate(reqParam);
    try {
      const response = await ApiHandler({ endPoint, method, reqParam });
      if (response?.data?.status === 200) {
        dispatch({
          type: AVAILABILITY.RESTORE_DATE_SUCCESS,
          payload: response.data,
        });
      } else {
        dispatch({
          type: AVAILABILITY.RESTORE_DATE_FAIL,
          payload: response.data,
        });
      }
    } catch (err) {
      if (err.response?.status === 401) {
        dispatch({
          type: AVAILABILITY.RESTORE_DATE_FAIL,
          payload: err.response.data,
        });
      } else {
        dispatch({ type: AVAILABILITY.RESTORE_DATE_FAIL, payload: err });
      }
    }
  };
};

export const RestoreSlotAction = data => {
  return async (dispatch, getState) => {
    dispatch({ type: AVAILABILITY.RESTORE_SLOT_REQUEST });
    console.log(data);
    const reqParam = {};
    const method = API_METHODS.POST;
    const endPoint = BASE_URL + END_POINT.restoreSlot(data);
    try {
      const response = await ApiHandler({ endPoint, method, reqParam });
      console.log('check ', response);
      if (response?.data?.status === 200) {
        dispatch({
          type: AVAILABILITY.RESTORE_SLOT_SUCCESS,
          payload: response.data,
        });
      } else {
        dispatch({
          type: AVAILABILITY.RESTORE_SLOT_FAIL,
          payload: response.data,
        });
      }
    } catch (err) {
      if (err.response?.status === 401) {
        dispatch({
          type: AVAILABILITY.RESTORE_SLOT_FAIL,
          payload: err.response.data,
        });
      } else {
        dispatch({ type: AVAILABILITY.RESTORE_SLOT_FAIL, payload: err });
      }
    }
  };
};

export const BlockByRangeAction = data => {
  return async (dispatch, getState) => {
    dispatch({ type: AVAILABILITY.BLOCK_BY_RANGE_REQUEST });
    console.log(data);
    const reqParam = {
      ...data,
      fromTime: localToUTC(data.date, data.fromTime),
      toTime: localToUTC(data.date, data.toTime),
    };
    const method = API_METHODS.POST;
    let endPoint =
      BASE_URL +
      (reqParam?.clinicId === 0
        ? END_POINT.blockByRange
        : END_POINT.blockByRangeForClinic);
    try {
      const response = await ApiHandler({ endPoint, method, reqParam });
      console.log('check ', response);
      if (response?.data?.status === 200) {
        dispatch({
          type: AVAILABILITY.BLOCK_BY_RANGE_SUCCESS,
          payload: response.data,
        });
      } else {
        dispatch({
          type: AVAILABILITY.BLOCK_BY_RANGE_FAIL,
          payload: response.data,
        });
      }
    } catch (err) {
      if (err.response?.status === 401) {
        dispatch({
          type: AVAILABILITY.BLOCK_BY_RANGE_FAIL,
          payload: err.response.data,
        });
      } else {
        dispatch({ type: AVAILABILITY.BLOCK_BY_RANGE_FAIL, payload: err });
      }
    }
  };
};

export const ClearAgendaStatus = data => {
  return async (dispatch, getState) => {
    dispatch({ type: AVAILABILITY.CLEAR_ERROR_STATUS });
  };
};
