import {STAFF} from '../config/types';

const initialState = {
  addStaffResponseCode: null,
  blockStaffResponseCode: null,
  deleteStaffResponseCode: null,
  getStaffResponseCode: null,
  errMsg: null,
  loading: false,
  addStaffData: null,
  blockStaffData: null,
  getStaffData: null,
  deleteStaffData: null,

  // CREATE ROLE
  createRoleResponseCode: null,
  createRoleData: null,
  // CREATE STAFF
  createStaffResponseCode: null,
  createStaffData: null,
  // GET CREATED ROLE
  getCreatedRoleResponseCode: null,
  getCreatedRoleData: null,
  // GET CREATED STAFF
  getCreatedStaffResponseCode: null,
  getCreatedStaffData: null,

  getModulesResponseCode: null,
  getModulesData: null,

  blockRoleResponseCode: null,
  blockRoleData: null,
};

const staffReducer = (state = initialState, action) => {
  switch (action.type) {
    case STAFF.ADD_STAFF_REQUEST:
      return Object.assign({}, state, {
        addStaffResponseCode: null,
        errMsg: null,
        loading: true,
        addStaffData: null,
      });
    case STAFF.ADD_STAFF_SUCCESS:
      return Object.assign({}, state, {
        addStaffResponseCode: action?.payload?.status,
        errMsg: action?.payload?.message,
        loading: false,
        addStaffData: action?.payload?.data,
      });
    case STAFF.ADD_STAFF_FAIL:
      return Object.assign({}, state, {
        addStaffResponseCode: action?.payload?.status,
        errMsg: action?.payload?.message,
        loading: false,
        addStaffData: null,
      });
    case STAFF.BLOCK_STAFF_REQUEST:
      return Object.assign({}, state, {
        blockStaffResponseCode: null,
        errMsg: null,
        loading: true,
        blockStaffData: null,
      });
    case STAFF.BLOCK_STAFF_SUCCESS:
      return Object.assign({}, state, {
        blockStaffResponseCode: action?.payload?.status,
        errMsg: action?.payload?.message,
        loading: false,
        blockStaffData: action?.payload?.data,
      });
    case STAFF.BLOCK_STAFF_FAIL:
      return Object.assign({}, state, {
        blockStaffResponseCode: action?.payload?.status,
        errMsg: action?.payload?.message,
        loading: false,
        blockStaffData: null,
      });

    case STAFF.GET_STAFF_REQUEST:
      return Object.assign({}, state, {
        getStaffResponseCode: null,
        errMsg: null,
        loading: true,
        getStaffData: null,
      });
    case STAFF.GET_STAFF_SUCCESS:
      return Object.assign({}, state, {
        getStaffResponseCode: action?.payload?.status,
        errMsg: action?.payload?.message,
        loading: false,
        getStaffData: action?.payload?.data,
      });
    case STAFF.GET_STAFF_FAIL:
      return Object.assign({}, state, {
        getStaffResponseCode: action?.payload?.status,
        // errMsg: action?.payload?.message,
        loading: false,
        getStaffData: null,
      });
    case STAFF.DELETE_STAFF_REQUEST:
      return Object.assign({}, state, {
        deleteStaffResponseCode: null,
        errMsg: null,
        loading: true,
        deleteStaffData: null,
      });
    case STAFF.DELETE_STAFF_SUCCESS:
      return Object.assign({}, state, {
        deleteStaffResponseCode: action?.payload?.status,
        errMsg: action?.payload?.message,
        loading: false,
        deleteStaffData: action?.payload?.data,
      });
    case STAFF.DELETE_STAFF_FAIL:
      return Object.assign({}, state, {
        deleteStaffResponseCode: action?.payload?.status,
        errMsg: action?.payload?.message,
        loading: false,
        deleteStaffData: null,
      });

    // CREATE ROLE
    case STAFF.CREATE_ROLE_REQUEST:
      return Object.assign({}, state, {
        createRoleResponseCode: null,
        errMsg: null,
        loading: true,
        createRoleData: null,
      });
    case STAFF.CREATE_ROLE_SUCCESS:
      return Object.assign({}, state, {
        createRoleResponseCode: action?.payload?.status,
        errMsg: action?.payload?.message,
        loading: false,
        createRoleData: action?.payload?.data,
      });
    case STAFF.CREATE_ROLE_FAIL:
      return Object.assign({}, state, {
        createRoleResponseCode: action?.payload?.status,
        errMsg: action?.payload?.message,
        loading: false,
        createRoleData: null,
      });

    // CREATE STAFF
    case STAFF.CREATE_STAFF_REQUEST:
      return Object.assign({}, state, {
        createStaffResponseCode: null,
        errMsg: null,
        loading: true,
        createStaffData: null,
      });
    case STAFF.CREATE_STAFF_SUCCESS:
      return Object.assign({}, state, {
        createStaffResponseCode: action?.payload?.status,
        errMsg: action?.payload?.message,
        loading: false,
        createStaffData: action?.payload?.data,
      });
    case STAFF.CREATE_STAFF_FAIL:
      return Object.assign({}, state, {
        createStaffResponseCode: action?.payload?.status,
        errMsg: action?.payload?.message,
        loading: false,
        createStaffData: null,
      });

    // GET CREATED ROLE
    case STAFF.GET_CREATED_ROLE_REQUEST:
      return Object.assign({}, state, {
        getCreatedRoleResponseCode: null,
        errMsg: null,
        loading: true,
        getCreatedRoleData: null,
      });
    case STAFF.GET_CREATED_ROLE_SUCCESS:
      return Object.assign({}, state, {
        getCreatedRoleResponseCode: action?.payload?.status,
        errMsg: action?.payload?.message,
        loading: false,
        getCreatedRoleData: action?.payload?.data,
      });
    case STAFF.GET_CREATED_ROLE_FAIL:
      return Object.assign({}, state, {
        getCreatedRoleResponseCode: action?.payload?.status,
        errMsg: action?.payload?.message,
        loading: false,
        getCreatedRoleData: null,
      });

    // GET CREATED STAFF
    case STAFF.GET_CREATED_STAFF_REQUEST:
      return Object.assign({}, state, {
        getCreatedStaffResponseCode: null,
        errMsg: null,
        loading: true,
        getCreatedStaffData: null,
      });
    case STAFF.GET_CREATED_STAFF_SUCCESS:
      return Object.assign({}, state, {
        getCreatedStaffResponseCode: action?.payload?.status,
        errMsg: action?.payload?.message,
        loading: false,
        getCreatedStaffData: action?.payload?.data,
      });
    case STAFF.GET_CREATED_STAFF_FAIL:
      return Object.assign({}, state, {
        getCreatedStaffResponseCode: action?.payload?.status,
        errMsg: action?.payload?.message,
        loading: false,
        getCreatedStaffData: null,
      });

    // GET MODULES
    case STAFF.GET_MODULES_REQUEST:
      return Object.assign({}, state, {
        getModulesResponseCode: null,
        errMsg: null,
        loading: true,
        getModulesData: null,
      });
    case STAFF.GET_MODULES_SUCCESS:
      return Object.assign({}, state, {
        getModulesResponseCode: action?.payload?.status,
        errMsg: action?.payload?.message,
        loading: false,
        getModulesData: action?.payload?.data,
      });
    case STAFF.GET_MODULES_FAIL:
      return Object.assign({}, state, {
        getModulesResponseCode: action?.payload?.status,
        errMsg: action?.payload?.message,
        loading: false,
        getModulesData: null,
      });

    // BLOCK ROLE
    case STAFF.BLOCK_ROLE_REQUEST:
      return Object.assign({}, state, {
        blockRoleResponseCode: null,
        errMsg: null,
        loading: true,
        blockRoleData: null,
      });
    case STAFF.BLOCK_ROLE_SUCCESS:
      return Object.assign({}, state, {
        blockRoleResponseCode: action?.payload?.status,
        errMsg: action?.payload?.message,
        loading: false,
        blockRoleData: action?.payload?.data,
      });
    case STAFF.BLOCK_ROLE_FAIL:
      return Object.assign({}, state, {
        blockRoleResponseCode: action?.payload?.status,
        errMsg: action?.payload?.message,
        loading: false,
        blockRoleData: null,
      });

    case STAFF.CLEAR_STAFF_STATUS:
      return Object.assign({}, state, {
        addStaffResponseCode: null,
        deleteStaffResponseCode: null,
        getStaffResponseCode: null,
        errMsg: null,
        loading: false,
        addStaffData: null,
        blockStaffResponseCode: null,
        blockStaffData: null,
        createRoleResponseCode: null,
        createStaffResponseCode: null,
        getCreatedRoleResponseCode: null,
        getCreatedStaffResponseCode: null,
        getModulesResponseCode: null,
        blockRoleResponseCode: null,
      });

    default:
      return state;
  }
};

export default staffReducer;
