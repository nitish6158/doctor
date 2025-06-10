export interface MyAppointmentInterface {
  JoinSubmit(data: { appointmentId: any; fromTime: any; toTime: any; type: string; }): unknown;
  joinSubmitData: any;
  OtpVerify: any;
  VerifyingOtpDoctor(data: { appointmentId: any; otp: string[]; }): unknown;
  AddPrescription: any;
  appointmentStatusData: any;
  AppointmentStatusChange(data: { id: any; status: number; }): unknown;
  route: any;
  AppointmentData(data: { pageIndex: number; pageSize: number; status: number; doctorId: number; patientId: any; clinicId: number; type: string; }): unknown;
  userId: any;
  loading: any;
  appointmentListData: ArrayLike<{ appointmentTime: any; bookingDate: any; slotStartFrom: any; appointmentDate: string; appointmentType: string; doctorResponse: any; otp: any; adress: string; status: string; date: any; id: string; doctor: string; bookindid: string; time: string; message: string; image: any; Mode: string; }> | null | undefined;
  navigation: any;
}
export interface renderItemInterface {
  item: {
    appointmentStartingTime: string;
    join: boolean;
    reason: any;
    endingTime: any;
    joiningTime: any;
    clinicResponse: any;
    appointmentMode: any;
    patientResponse: any;
    fullName:any;
    appointmentTime: any;
    bookingDate:any;
    slotStartFrom:any;
    appointmentDate: string;
    appointmentType: string;
    doctorResponse: any;
    otp: any;
    adress: string;
    status: string;
    date: any;
    id: string;
doctorJoin:any;
    doctor: string;

    bookindid: string;

    time: string;

    message: string;

    image: any; // Replace `any` with the correct type for `image` if known

    Mode: string;
  };
}
