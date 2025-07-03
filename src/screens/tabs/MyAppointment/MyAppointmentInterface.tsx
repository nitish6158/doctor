export interface MyAppointmentInterface {
  JoinSubmit(data: {
    appointmentId: any;
    fromTime: any;
    toTime: any;
    type: string;
  },item:any,navigation:any): unknown;
  joinSubmitData: any;
  OtpVerify: any;
  VerifyingOtpDoctor(data: {appointmentId: any; otp: any}): unknown;
  AddPrescription: any;
  appointmentStatusData: any;
  AppointmentStatusChange(data: {}): unknown;
  route: any;
  AppointmentData(data: {
    pageIndex: number;
    pageSize: number;
    status: number;
    doctorId: number;
    patientId: any;
    clinicId: number;
    type: string;
    languageType: string;
  }): unknown;
  userId: any;
  loading: any;
  appLanguage:any;
  appointmentListData:
    | ArrayLike<{
        appointmentTime: any;
        bookingDate: any;
        slotStartFrom: any;
        appointmentDate: string;
        appointmentType: string;
        doctorResponse: any;
        otp: any;
        adress: string;
        status: string;
        date: any;
        id: string;
        doctor: string;
        bookindid: string;
        time: string;
        message: string;
        image: any;
        Mode: string;
      }>
    | null
    | undefined;
  navigation: any;
}
export interface renderItemInterface {
  item: {
    doctorToken: any;
    patientToken: any;
    token: any;
    sessionId: any;
    appointmentEndingTime(appointmentEndingTime: any, arg1: string): unknown;
    updatedDate: any;
    appointmentStartingTime: string;
    join: boolean;
    reason: any;
    endingTime: any;
    joiningTime: any;
    clinicResponse: any;
    appointmentMode: any;
    patientResponse: any;
    fullName: any;
    appointmentTime: any;
    bookingDate: any;
    slotStartFrom: any;
    appointmentDate: string;
    appointmentType: string;
    doctorResponse: any;
    otp: any;
    adress: string;
    status: string;
    date: any;
    id: any;
    doctorJoin: any;
    doctor: string;

    bookindid: any;

    time: string;

    message: string;

    image: any; // Replace `any` with the correct type for `image` if known

    Mode: string;
  };
}
