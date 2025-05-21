export interface MyAppointmentInterface {
  AddPrescription: any;
  appointmentStatusData: unknown;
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

    doctor: string;

    bookindid: string;

    time: string;

    message: string;

    image: any; // Replace `any` with the correct type for `image` if known

    Mode: string;
  };
}
