export interface MyAppointmentInterface {
  AppointmentData(data: { pageIndex: number; pageSize: number; status: number; doctorId: number; patientId: any; clinicId: number; type: string; }): unknown;
  userId: any;
  loading: any;
  appointmentListData: ArrayLike<{ appointmentTime: any; bookingDate: any; slotStartFrom: any; appointmentDate: string; appointmentType: string; doctorResponse: any; otp: any; adress: string; status: string; date: any; id: string; doctor: string; bookindid: string; time: string; message: string; image: any; Mode: string; }> | null | undefined;
  navigation: any;
}
export interface renderItemInterface {
  item: {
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
