import { STAFF } from '../config/types';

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
}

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
      });

    default:
      return state;
  }
};

export default staffReducer;
