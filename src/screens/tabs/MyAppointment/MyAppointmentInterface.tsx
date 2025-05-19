export interface MyAppointmentInterface {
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
