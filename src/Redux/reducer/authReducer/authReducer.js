import { AUTH } from '../../config/types';
import { I18nManager } from 'react-native';
import {
  setCalendarLocale,
  configureCalendarLocales,
} from '../../../utility/constant';
configureCalendarLocales(); // ensure all locales are available early
const initialState = {
  appLanguage: 'EN',
  isAppBooting: false,
  appName: 'Medicine',
  profileImageUrl: null,
  loginStatus: false,
  permissions: null,
  globalClinic: {
    id: 0,
    clinicName: 'self',
  },
  selectedClinicId: 0,
  selectedClinicName: 'self',
  isJobAdded: null,
  responseCode: null,
  updateUseResponseCode: null,
  getCitiesByCountryResponseCode: null,
  responseCodeLogin: null,
  changePasswordResponseCode: null,
  errMsg: null,
  loading: false,
  tempLoad: false,
  authToken: null,
  isVerified: null,
  status: null,

  individual: null,

  updateLoading: false,

  userData: null,
  getCitiesByCountryData: [],
  userId: null,
  userName: null,
  email: null,
  mobileNumber: null,
  country: null,
  address: null,
  firstName: null,
  lastName: null,
  specialization: null,
  cv: null,
  country: null,
  address: null,
  userType: null,

  individualRequestLoading: false,
  individualRequestData: null,
  individualRequestStatus: null,
};

const authReducer = (state = initialState, action) => {
  switch (action.type) {
    case AUTH.SET_LANGUAGE:
      setCalendarLocale(action.payload);
      return {
        ...state,
        appLanguage: action.payload,
      };
    case AUTH.APP_BOOT_START:
      return {
        ...state,
        isAppBooting: true,
      };

    case AUTH.APP_BOOT_END:
      return {
        ...state,
        isAppBooting: false,
      };
    case AUTH.SET_IMAGE:
      return Object.assign({}, state, {
        profileImageUrl: action.payload,
      });
    case AUTH.SET_JOB_ADDED:
      return Object.assign({}, state, {
        isJobAdded: action.payload,
      });

    case AUTH.SET_IS_VERIFIED:
      return Object.assign({}, state, {
        isVerified: action.payload,
      });

    case AUTH.UPDATE_CLINIC_ID:
      return Object.assign({}, state, {
        ...state,
        selectedClinicId: action.payload.id,
        selectedClinicName: action.payload.clinicName,
        globalClinic: action.payload,
      });
    case AUTH.UPDATE_JOB_DETAIL:
      return Object.assign({}, state, {
        isJobAdded: action.payload,
      });

    case AUTH.UPDATE_ACCOUNT_REQUEST:
      return Object.assign({}, state, {
        updateLoading: false,
        tempLoad: true,
      });

    case AUTH.UPDATE_ACCOUNT_SUCCESS:
      return Object.assign({}, state, {
        isVerified: action?.payload?.data?.isVerified,
        updateLoading: false,
        individual: action?.payload?.data?.individual,
        userData: action?.payload?.data,
        status: action?.payload?.data?.status,
        userName: action?.payload?.data?.userName,
        email: action?.payload?.data?.email,
        mobileNumber: action?.payload?.data?.mobileNo,
        country: action?.payload?.data?.country,
        address: action?.payload?.data?.address,
        firstName: action?.payload?.data?.firstName,
        lastName: action?.payload?.data?.lastName,
        specialization: action?.payload?.data?.specialization,
        cv: action?.payload?.data?.cv,
        userType: action?.payload?.data?.userType,
        isJobAdded: action?.payload?.data?.isJobAdded,
        profileImageUrl: action?.payload?.data?.image,
        tempLoad: false,
      });
    case AUTH.UPDATE_ACCOUNT_FAIL:
      return Object.assign({}, state, {
        updateLoading: false,
        tempLoad: false,
      });

    case AUTH.LOGIN_REQUEST:
      return Object.assign({}, state, {
        responseCodeLogin: null,
        errMsg: null,
        loading: true,
        authToken: null,
      });
    case AUTH.LOGIN_SUCCESS:
      return Object.assign({}, state, {
        responseCodeLogin: action?.payload?.status,
        errMsg: action?.payload?.message,
        loading: false,
        loginStatus: true,
        userData: action?.payload?.data,
        individual: action?.payload?.data?.individual,
        isVerified: action?.payload?.data?.isVerified,
        status: action?.payload?.data?.status,
        authToken: action?.payload?.data?.token,
        userId: action?.payload?.data?.id,
        permissions: action.payload.permissions,
        userName: action?.payload?.data?.userName,
        email: action?.payload?.data?.email,
        mobileNumber: action?.payload?.data?.mobileNo,
        country: action?.payload?.data?.country,
        address: action?.payload?.data?.address,
        firstName: action?.payload?.data?.firstName,
        lastName: action?.payload?.data?.lastName,
        specialization: action?.payload?.data?.specialization,
        cv: action?.payload?.data?.cv,
        userType: action?.payload?.data?.userType,
        isJobAdded: action?.payload?.data?.isJobAdded,

        profileImageUrl: action?.payload?.data?.image,
      });
    case AUTH.LOGIN_FAIL:
      return Object.assign({}, state, {
        responseCodeLogin: action?.payload?.status,
        errMsg: action?.payload?.message,
        loading: false,
      });

    case AUTH.SIGNUP_REQUEST:
      return Object.assign({}, state, {
        responseCode: null,
        errMsg: null,
        loading: true,
        authToken: null,
      });
    case AUTH.SIGNUP_SUCCESS:
      return Object.assign({}, state, {
        responseCode: action?.payload?.status,
        errMsg: action?.payload?.message,
        loading: false,
        isJobAdded: action?.payload?.data?.isJobAdded,
        loginStatus: true,
        isVerified: action?.payload?.data?.isVerified,
        status: action?.payload?.data?.status,
        userData: action?.payload?.data,
        individual: action?.payload?.data?.individual,
        authToken: action?.payload?.data?.token,
        userId: action?.payload?.data?.id,
        userName: action?.payload?.data?.userName,
        email: action?.payload?.data?.email,
        mobileNumber: action?.payload?.data?.mobileNo,
        country: action?.payload?.data?.country,
        address: action?.payload?.data?.address,
        firstName: action?.payload?.data?.firstName,
        lastName: action?.payload?.data?.lastName,
        specialization: action?.payload?.data?.specialization,
        cv: action?.payload?.data?.cv,
        userType: action?.payload?.data?.userType,
        profileImageUrl: action?.payload?.data?.image,
      });
    case AUTH.SIGNUP_FAIL:
      return Object.assign({}, state, {
        responseCode: action?.payload?.status,
        errMsg: action?.payload?.message,
        loading: false,
      });

    case AUTH.LOGOUT_USER:
      return Object.assign({}, state, {
        loginStatus: false,
        isVerified: null,
        updateLoading: false,
        status: null,
        responseCode: null,
        responseCodeLogin: null,
        updateUseResponseCode: null,
        errMsg: null,
        loading: false,
        authToken: null,
        userData: null,
        userId: null,
        permissions: null,
        userName: null,
        individual: null,
        email: null,
        mobileNumber: null,
        country: null,
        address: null,
        firstName: null,
        lastName: null,
        specialization: null,
        cv: null,
        country: null,
        address: null,
        userType: null,
        isJobAdded: null,
        globalClinic: {
          id: 0,
          clinicName: 'self',
        },
        selectedClinicId: 0,
        selectedClinicName: 'self',
        profileImageUrl: null,
        individualRequestStatus: null,
      });

    case AUTH.UPDATE_USER_REQUEST:
      return Object.assign({}, state, {
        updateUseResponseCode: null,
        errMsg: null,
        loading: true,
      });

    case AUTH.CLEAR_REQUEST_STATUS:
      return Object.assign({}, state, {
        individualRequestLoading: false,
        individualRequestData: null,
        individualRequestStatus: null,
      });
    case AUTH.UPDATE_USER_SUCCESS:
      return Object.assign({}, state, {
        updateUseResponseCode: action?.payload?.status,
        errMsg: action?.payload?.message,
        loading: false,
        isJobAdded: action?.payload?.data?.isJobAdded,
        loginStatus: true,
        isVerified: action?.payload?.data?.isVerified,
        status: action?.payload?.data?.status,
        userData: action?.payload?.data,
        individual: action?.payload?.data?.individual,
        userName: action?.payload?.data?.userName,
        country: action?.payload?.data?.country,
        address: action?.payload?.data?.address,
        firstName: action?.payload?.data?.firstName,
        lastName: action?.payload?.data?.lastName,
        specialization: action?.payload?.data?.specialization,
        cv: action?.payload?.data?.cv,
        userType: action?.payload?.data?.userType,
        profileImageUrl: action?.payload?.data?.image,
      });
    case AUTH.UPDATE_USER_FAIL:
      return Object.assign({}, state, {
        updateUseResponseCode: action?.payload?.status,
        errMsg: action?.payload?.message,
        loading: false,
      });

    case AUTH.GET_CITY_BY_COUNTRY_REQUEST:
      return Object.assign({}, state, {
        // getCitiesByCountryResponseCode: null,
        errMsg: null,
        loading: true,
        getCitiesByCountryData: [],
      });
    case AUTH.GET_CITY_BY_COUNTRY_SUCCESS:
      return Object.assign({}, state, {
        // getCitiesByCountryResponseCode: action?.payload?.status,
        // errMsg: action?.payload?.message,
        loading: false,
        getCitiesByCountryData: action?.payload?.data,
      });
    case AUTH.GET_CITY_BY_COUNTRY_FAIL:
      return Object.assign({}, state, {
        // getCitiesByCountryResponseCode: action?.payload?.status,
        // errMsg: action?.payload?.message,
        loading: false,
        getCitiesByCountryData: [],
      });

    case AUTH.CHANGE_PASSWORD_REQUEST:
      return Object.assign({}, state, {
        changePasswordResponseCode: null,
        errMsg: null,
        loading: true,
        authToken: null,
      });
    case AUTH.CHANGE_PASSWORD_SUCCESS:
      return Object.assign({}, state, {
        changePasswordResponseCode: action?.payload?.status,
        errMsg: action?.payload?.message,
        loading: false,
        userData: action?.payload?.data,
        authToken: action?.payload?.data?.token,
        userId: action?.payload?.data?.id,
        email: action?.payload?.data?.email,
        userType: action?.payload?.data?.userType,
      });
    case AUTH.CHANGE_PASSWORD_FAIL:
      return Object.assign({}, state, {
        changePasswordResponseCode: action?.payload?.status,
        errMsg: action?.payload?.message,
        loading: false,
      });

    case AUTH.INDIVIDUAL_REQUEST_REQUEST:
      return Object.assign({}, state, {
        errMsg: null,
        individualRequestLoading: true,
        individualRequestData: null,
        individualRequestStatus: null,
      });
    case AUTH.INDIVIDUAL_REQUEST_SUCCESS:
      return Object.assign({}, state, {
        individualRequestLoading: false,
        individualRequestData: action?.payload?.data,
        individualRequestStatus: action?.payload?.status,
      });
    case AUTH.INDIVIDUAL_REQUEST_FAIL:
      return Object.assign({}, state, {
        individualRequestLoading: false,
        individualRequestData: action?.payload?.data,
        individualRequestStatus: action?.payload?.status,
      });

    case AUTH.CLEAR_RESPONSE_STATUS_CHANGE_PASSWORD:
      return Object.assign({}, state, {
        changePasswordResponseCode: null,
        errMsg: null,
      });

    case AUTH.CLEAR_UPDATE_ACCOUNT_STATUS:
      return Object.assign({}, state, {
        updateUseResponseCode: null,
        errMsg: null,
      });
    case AUTH.CLEAR_ERROR_STATUS:
      return Object.assign({}, state, {
        responseCodeLogin: null,
        errMsg: null,
        loading: false,
      });

    case AUTH.CLEAR_RESPONSE_STATUS:
      return Object.assign({}, state, {
        responseCode: null,
        errMsg: null,
      });

    default:
      return state;
  }
};

export default authReducer;
