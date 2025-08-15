import {API_METHODS, STAFF, END_POINT, ApiHandler, BASE_URL} from '../config';

export const AddStaffAction = data => {
  return async (dispatch, getState) => {
    dispatch({type: STAFF.ADD_STAFF_REQUEST});
    const reqParam = {
      id: data.id,
      userName: data.userName,
      password: data?.password,
      email: data.email,
      doctorId: data.doctorId,
      mobileNo: data.mobileNo,
      profile: data.profile,
      appointments: data.appointments,
      agenda: data.agenda,
      matching: data.matching,
      account: data.account,
      bank: data.bank,
      location: data.location,
      contract: data.contract,
      payments: data.payments,
      notifications: data.notifications,
      questions: data.questions,
      access: data.access,
      security: data.security,
      chat: data.chat,
      call: data.call,
      languageType: data.appLanguage,
    };

    const method = API_METHODS.POST;
    const endPoint = BASE_URL + END_POINT.addStaff;
    try {
      const response = await ApiHandler({endPoint, method, reqParam});
      if (response?.data?.status === 200) {
        if (response.data?.data) {
          dispatch({
            type: STAFF.ADD_STAFF_SUCCESS,
            payload: response.data,
          });
        } else {
          dispatch({type: STAFF.ADD_STAFF_FAIL, payload: response.data});
        }
      } else {
        dispatch({type: STAFF.ADD_STAFF_FAIL, payload: response.data});
      }
    } catch (err) {
      if (err.response?.status === 401) {
        dispatch({type: STAFF.ADD_STAFF_FAIL, payload: err.response.data});
      } else {
        dispatch({type: STAFF.ADD_STAFF_FAIL, payload: err});
      }
    }
  };
};

export const BlockStaffAction = data => {
  return async (dispatch, getState) => {
    dispatch({type: STAFF.BLOCK_STAFF_REQUEST});
    const reqParam = {
      userId: data.id,
      status: data.status,
    };

    const method = API_METHODS.GET;
    const endPoint = BASE_URL + END_POINT.blockStaff(reqParam);
    try {
      const response = await ApiHandler({endPoint, method, reqParam});
      if (response?.data?.status === 200) {
        if (response.data?.data) {
          dispatch({
            type: STAFF.BLOCK_STAFF_SUCCESS,
            payload: response.data,
          });
        } else {
          dispatch({type: STAFF.BLOCK_STAFF_FAIL, payload: response.data});
        }
      } else {
        dispatch({type: STAFF.BLOCK_STAFF_FAIL, payload: response.data});
      }
    } catch (err) {
      if (err.response?.status === 401) {
        dispatch({type: STAFF.BLOCK_STAFF_FAIL, payload: err.response.data});
      } else {
        dispatch({type: STAFF.BLOCK_STAFF_FAIL, payload: err});
      }
    }
  };
};

export const GetStaffAction = data => {
  console.log('dhgduh');
  return async (dispatch, getState) => {
    dispatch({type: STAFF.GET_STAFF_REQUEST});
    const reqParam = data;

    const method = API_METHODS.POST;
    const endPoint = BASE_URL + END_POINT.getStaff;
    try {
      const response = await ApiHandler({endPoint, method, reqParam});
      if (response?.data?.status === 200) {
        if (response.data?.data) {
          dispatch({
            type: STAFF.GET_STAFF_SUCCESS,
            payload: response.data,
          });
        } else {
          dispatch({type: STAFF.GET_STAFF_FAIL, payload: response.data});
        }
      } else {
        dispatch({type: STAFF.GET_STAFF_FAIL, payload: response.data});
      }
    } catch (err) {
      if (err.response?.status === 401) {
        dispatch({type: STAFF.GET_STAFF_FAIL, payload: err.response.data});
      } else {
        dispatch({type: STAFF.GET_STAFF_FAIL, payload: err});
      }
    }
  };
};

export const DeleteStaffAction = id => {
  return async (dispatch, getState) => {
    dispatch({type: STAFF.DELETE_STAFF_REQUEST});
    const reqParam = {};

    const method = API_METHODS.DELETE;
    const endPoint = BASE_URL + END_POINT.deleteStaff(id);
    try {
      const response = await ApiHandler({endPoint, method, reqParam});
      if (response?.data?.status === 200) {
        if (response.data?.data) {
          dispatch({
            type: STAFF.DELETE_STAFF_SUCCESS,
            payload: response.data,
          });
        } else {
          dispatch({type: STAFF.DELETE_STAFF_FAIL, payload: response.data});
        }
      } else {
        dispatch({type: STAFF.DELETE_STAFF_FAIL, payload: response.data});
      }
    } catch (err) {
      if (err.response?.status === 401) {
        dispatch({type: STAFF.DELETE_STAFF_FAIL, payload: err.response.data});
      } else {
        dispatch({type: STAFF.DELETE_STAFF_FAIL, payload: err});
      }
    }
  };
};

export const ClearStaffStatus = data => {
  return async (dispatch, getState) => {
    dispatch({type: STAFF.CLEAR_STAFF_STATUS});
  };
};

export const CreateStaffAction = data => {
  return async (dispatch, getState) => {
    dispatch({type: STAFF.CREATE_STAFF_REQUEST});
    const reqParam = {
      id: data.id,
      userName: data.userName,
      password: data?.password,
      email: data.email,
      doctorId: data.doctorId,
      mobileNo: data.mobileNo,
      profile: data.profile,
      languageType: data.appLanguage,
      roleId: data.roleId,
      clinicId: 0,
    };

    const method = API_METHODS.POST;
    const endPoint = BASE_URL + END_POINT.createStaff;
    try {
      const response = await ApiHandler({endPoint, method, reqParam});
      if (response?.data?.status === 200) {
        if (response.data?.data) {
          dispatch({
            type: STAFF.CREATE_STAFF_SUCCESS,
            payload: response.data,
          });
        } else {
          dispatch({type: STAFF.CREATE_STAFF_FAIL, payload: response.data});
        }
      } else {
        dispatch({type: STAFF.CREATE_STAFF_FAIL, payload: response.data});
      }
    } catch (err) {
      if (err.response?.status === 401) {
        dispatch({type: STAFF.CREATE_STAFF_FAIL, payload: err.response.data});
      } else {
        dispatch({type: STAFF.CREATE_STAFF_FAIL, payload: err});
      }
    }
  };
};

export const CreateRoleAction = data => {
  return async (dispatch, getState) => {
    dispatch({type: STAFF.CREATE_ROLE_REQUEST});
    const reqParam = {
      id: data.id,
      clinicId: 0,
      doctorId: data.doctorId,
      roleName: data.roleName,
      roleDescription: data.roleDescription,
      // "moduleRequestList": [
      //   {
      //     "id": 0,
      //     "moduleAction": 0,
      //     "moduleName": "string",
      //     "parentModuleName": "string",
      //     "moduleCode": "string",
      //     "addAction": 0,
      //     "updateAction": 0,
      //     "deleteAction": 0,
      //     "viewAction": 0,
      //     "downloadAction": 0,
      //     "isAllActionSelect": 0
      //   }
      // ],
      moduleRequestList: data.moduleRequestList,
      languageType: data.appLanguage,
      allModuleSelected: data.allModuleSelected,
    };

    const method = API_METHODS.POST;
    const endPoint = BASE_URL + END_POINT.createRole;
    try {
      const response = await ApiHandler({endPoint, method, reqParam});
      if (response?.data?.status === 200) {
        if (response.data?.data) {
          dispatch({
            type: STAFF.CREATE_ROLE_SUCCESS,
            payload: response.data,
          });
        } else {
          dispatch({type: STAFF.CREATE_ROLE_FAIL, payload: response.data});
        }
      } else {
        dispatch({type: STAFF.CREATE_ROLE_FAIL, payload: response.data});
      }
    } catch (err) {
      if (err.response?.status === 401) {
        dispatch({type: STAFF.CREATE_ROLE_FAIL, payload: err.response.data});
      } else {
        dispatch({type: STAFF.CREATE_ROLE_FAIL, payload: err});
      }
    }
  };
};

export const FetchCreatedStaffAction = data => {
  return async (dispatch, getState) => {
    dispatch({type: STAFF.GET_CREATED_STAFF_REQUEST});

    const reqParam = {
      pageIndex: 0,
      pageSize: 500,
      searchText: '',
      direction: '',
      filterByFieldName: '',
      clinicId: 0,
      doctorId: data.doctorId,
      languageType: data.appLanguage,
    };
    const method = API_METHODS.POST;
    const endPoint = BASE_URL + END_POINT.getcreatedStaff;
    try {
      const response = await ApiHandler({endPoint, method, reqParam});
      if (response?.data?.status === 200) {
        if (response.data?.data) {
          dispatch({
            type: STAFF.GET_CREATED_STAFF_SUCCESS,
            payload: response.data,
          });
        } else {
          dispatch({
            type: STAFF.GET_CREATED_STAFF_FAIL,
            payload: response.data,
          });
        }
      } else {
        dispatch({type: STAFF.GET_CREATED_STAFF_FAIL, payload: response.data});
      }
    } catch (err) {
      if (err.response?.status === 401) {
        dispatch({
          type: STAFF.GET_CREATED_STAFF_FAIL,
          payload: err.response.data,
        });
      } else {
        dispatch({type: STAFF.GET_CREATED_STAFF_FAIL, payload: err});
      }
    }
  };
};

export const FetchCreatedRoleAction = data => {
  return async (dispatch, getState) => {
    dispatch({type: STAFF.GET_CREATED_ROLE_REQUEST});

    const reqParam = {
      pageIndex: 0,
      pageSize: 500,
      searchText: '',
      status: 1,
      direction: '',
      filterByFieldName: '',
      clinicId: 0,
      doctorId: data.doctorId,
      languageType: data.appLanguage,
    };

    const method = API_METHODS.POST;
    const endPoint = BASE_URL + END_POINT.getcreatedRole;
    try {
      const response = await ApiHandler({endPoint, method, reqParam});
      if (response?.data?.status === 200) {
        if (response.data?.data) {
          dispatch({
            type: STAFF.GET_CREATED_ROLE_SUCCESS,
            payload: response.data,
          });
        } else {
          dispatch({type: STAFF.GET_CREATED_ROLE_FAIL, payload: response.data});
        }
      } else {
        dispatch({type: STAFF.GET_CREATED_ROLE_FAIL, payload: response.data});
      }
    } catch (err) {
      if (err.response?.status === 401) {
        dispatch({
          type: STAFF.GET_CREATED_ROLE_FAIL,
          payload: err.response.data,
        });
      } else {
        dispatch({type: STAFF.GET_CREATED_ROLE_FAIL, payload: err});
      }
    }
  };
};

export const FetchAllModulesAction = lang => {
  return async (dispatch, getState) => {
    dispatch({type: STAFF.GET_MODULES_REQUEST});
    const reqParam = {};

    const method = API_METHODS.GET;
    const endPoint = BASE_URL + END_POINT.getAllModules(lang);
    try {
      const response = await ApiHandler({endPoint, method, reqParam});
      if (response?.data?.status === 200) {
        if (response.data?.data) {
          dispatch({
            type: STAFF.GET_MODULES_SUCCESS,
            payload: response.data,
          });
        } else {
          dispatch({type: STAFF.GET_MODULES_FAIL, payload: response.data});
        }
      } else {
        dispatch({type: STAFF.GET_MODULES_FAIL, payload: response.data});
      }
    } catch (err) {
      if (err.response?.status === 401) {
        dispatch({
          type: STAFF.GET_MODULES_FAIL,
          payload: err.response.data,
        });
      } else {
        dispatch({type: STAFF.GET_MODULES_FAIL, payload: err});
      }
    }
  };
};

export const BlockRoleAction = data => {
  return async (dispatch, getState) => {
    dispatch({type: STAFF.BLOCK_ROLE_REQUEST});
    const reqParam = {
      userId: data.id,
      status: data.status,
    };

    const method = API_METHODS.GET;
    const endPoint = BASE_URL + END_POINT.blockRole(reqParam);
    try {
      const response = await ApiHandler({endPoint, method, reqParam});
      if (response?.data?.status === 200) {
        if (response.data?.data) {
          dispatch({
            type: STAFF.BLOCK_ROLE_SUCCESS,
            payload: response.data,
          });
        } else {
          dispatch({type: STAFF.BLOCK_ROLE_FAIL, payload: response.data});
        }
      } else {
        dispatch({type: STAFF.BLOCK_ROLE_FAIL, payload: response.data});
      }
    } catch (err) {
      if (err.response?.status === 401) {
        dispatch({type: STAFF.BLOCK_ROLE_FAIL, payload: err.response.data});
      } else {
        dispatch({type: STAFF.BLOCK_ROLE_FAIL, payload: err});
      }
    }
  };
};
