import {combineReducers} from 'redux';

import bankReducer from './bankReducer';
import authReducer from './authReducer/authReducer';
import forgotPasswordReducer from './authReducer/forgotPasswordReducer';
import ContractReducer from './contractReducer';
import getAllClinicReducer from './getAllClinicReducer';
import availabilityReducer from './availabilityReducer';
import matchingReducer from './matchingReducer';
import locationReducer from './locationReducer';
import getAllRatingReducer from './getAllRatingReducer';
import questionerReducer from './questionerReducer';
import HomeReducer from './HomeReducer';
import appointmentReducer from './appointmentReducer';
import aboutUsReducer from './aboutUsReducer';
import staffReducer from './staffReducer';
import paymentReducer from './paymentReducer';
import notificationReducer from './notificationReducer';
import expertiseReducer from './expertiseReducer';
import appRatingReducer from './appRatingReducer';
const rootReducer = combineReducers({
  authReducer, 
  bankReducer,
  forgotPasswordReducer,
  ContractReducer,
  getAllClinicReducer,
  availabilityReducer,
  matchingReducer,
  locationReducer,
  getAllRatingReducer,
  questionerReducer,
  HomeReducer,
  appointmentReducer,
  aboutUsReducer,
  staffReducer,
  paymentReducer,
  notificationReducer,
  expertiseReducer,
  appRatingReducer
});

export default rootReducer;
