// export const BASE_URL = 'http://151.106.34.159:4000/api/v1';

// export const BASE_URL = 'http://72.167.33.207:4000/api/v1';
// export const FILE_BASE_URL = 'http://72.167.33.207:3030';
// export const SERVER_URL = 'http://72.167.33.207';
export const SERVER_URL = 'https://innovierhealth.com';
export const FILE_BASE_URL = 'https://innovierhealth.com';
export const BASE_URL = 'https://innovierhealth.com:4000/api/v1';


export const TERM_CONDITIONS = '/termsandcondition';
export const PRIVACY_POLICY = '/privacyandpolicy';
export const PAYPAL_URL = 'https://www.paypal.com/signup';
export const STRIPE_URL = 'https://dashboard.stripe.com/register';


export const END_POINT = {
  login: '/authController/login',
  signup: '/doctor/doctorProfileRegister',
  getCitiesByCountry: data =>
    `/doctor/getCitiesByCountryId?countryId=${data.countryId}&type=${data.type}`,
  changePassword: '/authController/changeUserPassword',
  forgotpassword: '/authController/forgotPassword',
  fileUpload: '/authController/uploadPost',
  sendIndividualRequest: id => `/doctor/individualRequest?doctorId=${id}`,
  specilization: lang => `/admin/getSpecializationByType?lang=${lang}`,
  getDoctorProfile: leng => `/doctor/get_doctor_profile?type=${leng}`,
  getCountry: leng => `/doctor/get_country?type=${leng}`,
  getLanguages: '/doctor/getLanguages',
  bankform: '/doctor/addBankDetails',
  getAllPatientByDoctorId:'/doctor/getAllPatientByDoctorId',
  getContractUrl: userId =>
    `/doctor/download_contract?doctorId=${userId}&type=${'DOCTOR'}`,
  // uploadContract: '/doctor/upload_contract_file',
  sendContract: data =>
    `/doctor/send_contract?doctorId=${data.doctorId}&contract=${data.contractURL}&type=${data.type}`,
  getDoctorDetail: data =>
    `/doctor/doctorDetailsById?doctorId=${data.doctorId}&doctorStaffId=${data.doctorStaffId}&languageType=${data.appLanguage}`,
  getClinics: data =>
    `/doctor/findAllClinicByDoctorId?doctorId=${data.doctorId}&languageType=${data.appLanguage}`,
  addAvailability: '/doctor/add_Availability',
  // getAvailability: '/doctor/getAllDoctorAvailability',
  getAvailability: '/doctor/viewAllDoctorAvailabilityIST',
  teamAvailabilityList: '/doctor/teamAvailabilityInClinic',
  editSlot: '/doctor/updateAvailability',
  deleteSlot: '/doctor/deleteAvailability',
  restoreDate: data =>
    `/doctor/restoreIndividualBlockDoctorByDate?doctorId=${data.doctorId}&date=${data.date}`,
  restoreDateById: id =>
    `/doctor/restoreClinicDoctorAvailabilityByDateAndTimeSlot?id=${id}`,
  restoreSlot: data =>
    `/doctor/restoreIndividualBlockDoctorByTimeSlot?timeSlot=${data}`,
  blockByRangeTime: '/doctor/blockDoctorAvailabilityByTimeSlot',
  blockByRangeTimeDate: '/doctor/blockDoctorAvailabilityByDates',
  blockByRangeTimeDateRecurring: '/doctor/blockDoctorAvailabilityByRecurring',

  addMatching: '/clinic/addMatching',
  myJobData: data =>
    `/clinic/getMatchingByDoctorId?doctorId=${data.id}&languageType=${data.appLanguage}`,

  myMatchings: '/clinic/getAllClinicJobPost',
  getAllSubscription: '/admin/getAllSubscription',
  //location api's
  addLocation: '/doctor/location/add',
  addPrescription: '/doctor/addPrescription',
  doctorVerifyingOtp: '/doctor/doctorVerifyingOtp',
  joinAndSubmit: '/doctor/joinAndSubmit',
  getLocation: id => `/doctor/location/list?id=${id}`,
  allCounts: data =>
    `/doctor/getDoctorConsultationCount?doctorId=${data.userId}&clinicId=${data.clinicId}`,
  statusAppointment: '/doctor/statusChangeAppointment',
  deleteLocation: id => `/doctor/location/delete/{id}?id=${id}`,
  callHistory: id => `/doctor/getDoctorAndPatientCallHistory?doctorId=${id}`,
  getPreAppointmentQuestions: data =>
    `/doctor/getPreAppointmentQuestions?doctorId=${data.userId}&patientId=${data.patientId}&languageType=${data.appLanguage}`,
  cancelAppointment: '/doctor/cancelAppointment',
  patientStatusChange: data =>
    `/doctor/patientStatusChange?bookingId=${data.bookingId}&status=${data.status}`,
  //rating
  getAllRating: '/clinic/getAllRating',
  getAppointment: '/doctor/getMyAppointmentList',

  addQuestions: '/doctor/add_pre_appointment_questionNew',
  aboutUs: type => `/doctor/getTermAndCondAndPrivacyAndPolicy?type=${type}`,
  contactUs: '/admin/getContactUs',
  addStaff: '/admin/addDoctorStaff',
  blockStaff: data =>
    `/admin/block_admin?id=${data.userId}&status=${data.status}`,
  getStaff: '/admin/getAllDoctorStaff',
  deleteStaff: 'admin/getAllAdmin',

  createStaff: '/admin/addAdmin',
  createRole: '/admin/role/add_role',
  getcreatedStaff: '/admin/getAllAdmin',
  getcreatedRole: '/admin/role/get_all_role',
  getAllModules: data =>
    `/admin/module/get_all_module?type=doctorModule&languageType=${data}`,
  blockRole: data =>
    `/admin/role/blockRole?id=${data.id}&status=${data.status}`,

  perchasePlan: '/doctor/processPayment',
  transactionHistory: '/doctor/getAllTransactionList',
  activeSubscriptionTransactionHistory: '',
  createOrder: '/doctor/create-order',
  captureOrder: '/doctor/addWalletNew',
  NotificatioHistory: '/doctor/getHistoryNotification',
  deleteNotification: id => `/doctor/clearNotification?id=${id}`,

  addExpertise: '/doctor/addDoctorExpertise',
  getExpertise: data =>
    `/doctor/doctorExpertiseByDoctorId?doctorId=${data.id}&languageType=${data.appLanguage}`,
  appRating: '/clinic/addAppRating',

  onlineConsult: data => `/doctor/send_online_Verification_contract?doctorId=${data.userId}&contract=${data.contract}`
};

// staff add :
// http://72.167.33.207:4001/admin-Service/swagger-ui/index.html#/admin-controller/addAdmin

// get staff:
// http://72.167.33.207:4001/admin-Service/swagger-ui/index.html#/admin-controller/getAllAdmin

// block role:
// http://72.167.33.207:4001/admin-Service/swagger-ui/index.html#/role-controller/blockRole
