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
  questionerReducer
});

export default rootReducer;
